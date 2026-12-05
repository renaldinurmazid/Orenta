<?php

namespace App\Services;

use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\SubscriptionPaymentStatus;
use App\Exceptions\MidtransException;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Models\User;
use App\Services\Midtrans\MidtransService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Pays subscription invoices through Midtrans. The state of a payment is only
 * ever taken from the Midtrans status API, never from the browser.
 */
class SubscriptionPaymentService
{
    public function __construct(
        private readonly MidtransService $midtrans,
        private readonly SubscriptionService $subscriptions,
        private readonly AuditLogger $audit,
    ) {}

    /**
     * Return the address of the payment page for an invoice, reusing the open one.
     *
     * @throws ValidationException
     */
    public function start(SubscriptionInvoice $invoice, User $payer): string
    {
        if (! $this->midtrans->isConfigured()) {
            throw ValidationException::withMessages(['payment' => 'Pembayaran online belum dikonfigurasi. Hubungi tim Orenta.']);
        }

        // Serialised per invoice, so a double click cannot open two orders.
        return Cache::lock("subscription-pay:{$invoice->id}", 40)->block(20, function () use ($invoice, $payer) {
            $open = $invoice->payments()->where('status', SubscriptionPaymentStatus::Pending)->where('expires_at', '>', now())->latest('id')->first();

            if ($open !== null) {
                try {
                    $this->sync($open);
                } catch (MidtransException $e) {
                    report($e);
                }
            }

            if ($invoice->refresh()->status === SubscriptionInvoiceStatus::Paid) {
                throw ValidationException::withMessages(['payment' => 'Tagihan ini sudah lunas.']);
            }

            if ($open !== null && $open->status === SubscriptionPaymentStatus::Pending && $open->redirect_url !== null) {
                return $open->redirect_url;
            }

            return $this->open($invoice, $payer);
        });
    }

    /**
     * Handle a Midtrans HTTP notification. Returns false when it is not ours to
     * trust. Unknown orders (such as the dashboard's test notification) are ignored.
     *
     * @param  array<string, mixed>  $payload
     *
     * @throws MidtransException so that Midtrans retries later
     */
    public function handleNotification(array $payload): bool
    {
        if (! $this->midtrans->hasValidSignature($payload)) {
            return false;
        }

        $payment = SubscriptionPayment::query()->where('order_id', $payload['order_id'])->first();

        if ($payment !== null) {
            $this->sync($payment);
        }

        return true;
    }

    /**
     * Ask Midtrans what happened to one order and apply it. Safe to repeat.
     *
     * @throws MidtransException
     */
    public function sync(SubscriptionPayment $payment): void
    {
        $data = $this->midtrans->status($payment->order_id);

        if ($data === null) {
            if ($payment->status === SubscriptionPaymentStatus::Pending && $payment->expires_at->isPast()) {
                $payment->update(['status' => SubscriptionPaymentStatus::Expired]);
            }

            return;
        }

        $this->apply($payment, $data);
        $payment->refresh();
    }

    /**
     * Check every recent unfinished order, for notifications that never arrived.
     */
    public function syncPending(): void
    {
        if (! $this->midtrans->isConfigured()) {
            return;
        }

        SubscriptionPayment::query()
            ->where('status', SubscriptionPaymentStatus::Pending)
            ->where('created_at', '>=', now()->subDays(7))
            ->eachById(function (SubscriptionPayment $payment) {
                try {
                    $this->sync($payment);
                } catch (Throwable $e) {
                    report($e);
                }
            });
    }

    private function open(SubscriptionInvoice $invoice, User $payer): string
    {
        $hours = (int) config('midtrans.expiry_hours');

        // Stored before calling out, so a notification can never arrive for an order we do not know.
        $payment = SubscriptionPayment::create([
            'tenant_id' => $invoice->tenant_id,
            'subscription_invoice_id' => $invoice->id,
            'order_id' => $invoice->number.'-'.strtoupper(Str::random(6)),
            'amount' => $invoice->amount,
            'expires_at' => now()->addHours($hours),
        ]);

        try {
            $snap = $this->midtrans->createSnapTransaction([
                'transaction_details' => ['order_id' => $payment->order_id, 'gross_amount' => $payment->amount],
                'item_details' => [['id' => 'ORENTA-BULANAN', 'price' => $payment->amount, 'quantity' => 1, 'name' => 'Langganan Orenta 1 bulan']],
                'customer_details' => array_filter(['first_name' => $payer->name, 'phone' => $payer->phone, 'email' => $payer->email]),
                'expiry' => ['unit' => 'hour', 'duration' => $hours],
                'callbacks' => ['finish' => route('billing.index')],
            ]);
        } catch (MidtransException $e) {
            $payment->update(['status' => SubscriptionPaymentStatus::Failed]);
            report($e);

            throw ValidationException::withMessages(['payment' => 'Halaman pembayaran gagal dibuka. Coba lagi beberapa saat.']);
        }

        $payment->update(['snap_token' => $snap['token'], 'redirect_url' => $snap['redirect_url']]);
        $this->audit->record('subscription.payment_started', $payment, ['order_id' => $payment->order_id, 'amount' => $payment->amount], $payer);

        return $snap['redirect_url'];
    }

    /**
     * @param  array<string, mixed>  $data  a Midtrans transaction status response
     */
    private function apply(SubscriptionPayment $payment, array $data): void
    {
        DB::transaction(function () use ($payment, $data) {
            $locked = SubscriptionPayment::query()->lockForUpdate()->findOrFail($payment->id);

            if (($data['order_id'] ?? null) !== $locked->order_id || (int) round((float) ($data['gross_amount'] ?? 0)) !== $locked->amount) {
                Log::warning('Midtrans status does not match the order.', ['order_id' => $locked->order_id]);

                return;
            }

            $status = $this->translate((string) ($data['transaction_status'] ?? ''), (string) ($data['fraud_status'] ?? 'accept'));

            $locked->fill([
                'transaction_id' => $data['transaction_id'] ?? $locked->transaction_id,
                'transaction_status' => $data['transaction_status'] ?? $locked->transaction_status,
                'payment_type' => $data['payment_type'] ?? $locked->payment_type,
            ]);

            if ($status === SubscriptionPaymentStatus::Paid && ! $locked->status->isSettled()) {
                $paidAt = $this->paidAt($data);
                $applied = $this->subscriptions->markPaid($locked->invoice()->firstOrFail(), $paidAt);

                $locked->fill(['status' => $applied ? $status : SubscriptionPaymentStatus::Duplicate, 'paid_at' => $paidAt])->save();

                if (! $applied) {
                    $this->audit->record('subscription.duplicate_payment', $locked, ['order_id' => $locked->order_id], actorLabel: 'midtrans');
                }

                return;
            }

            if ($status === SubscriptionPaymentStatus::Refunded && $locked->status !== $status) {
                // Access already granted is not withdrawn automatically; the Super Admin decides.
                $locked->status = $status;
                $this->audit->record('subscription.payment_refunded', $locked, ['order_id' => $locked->order_id], actorLabel: 'midtrans');
            } elseif ($status !== null && ! $locked->status->isSettled()) {
                $locked->status = $status;
            }

            $locked->save();
        });
    }

    private function translate(string $transaction, string $fraud): ?SubscriptionPaymentStatus
    {
        return match ($transaction) {
            'settlement', 'capture' => match ($fraud) {
                'accept' => SubscriptionPaymentStatus::Paid,
                'deny' => SubscriptionPaymentStatus::Failed,
                default => SubscriptionPaymentStatus::Pending,
            },
            'pending', 'authorize' => SubscriptionPaymentStatus::Pending,
            'deny', 'cancel', 'failure' => SubscriptionPaymentStatus::Failed,
            'expire' => SubscriptionPaymentStatus::Expired,
            'refund', 'partial_refund', 'chargeback', 'partial_chargeback' => SubscriptionPaymentStatus::Refunded,
            default => null,
        };
    }

    /**
     * When the customer paid, so a late notification does not cost them days.
     * Midtrans reports times in WIB.
     *
     * @param  array<string, mixed>  $data
     */
    private function paidAt(array $data): CarbonImmutable
    {
        $value = $data['settlement_time'] ?? $data['transaction_time'] ?? null;
        $paidAt = is_string($value) ? CarbonImmutable::parse($value, 'Asia/Jakarta')->utc() : null;

        return $paidAt !== null && $paidAt->isPast() ? $paidAt : now();
    }
}
