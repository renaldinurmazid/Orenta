<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\SubscriptionInvoiceStatus;
use App\Exceptions\MidtransException;
use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Services\SubscriptionPaymentService;
use App\Services\SubscriptionService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/**
 * The store's own subscription page. It stays reachable while the store is
 * suspended for billing, because that is where it pays.
 */
class SubscriptionController extends Controller
{
    public function __construct(
        private readonly SubscriptionService $subscriptions,
        private readonly SubscriptionPaymentService $payments,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');

        // Midtrans sends the customer back with the order id. Only the id is used: the result is asked from Midtrans.
        if (is_string($orderId = $request->query('order_id'))) {
            $payment = SubscriptionPayment::query()->where('order_id', $orderId)->first();
            $payment && $this->check($payment);

            return redirect()->route('billing.index');
        }

        $this->subscriptions->issueRenewalIfDue($tenant);
        $open = $this->subscriptions->openInvoice($tenant);

        return Inertia::render('billing', [
            'subscription' => [
                'status' => $tenant->status->value,
                'locked' => $tenant->isSuspendedForBilling(),
                'trial_ends_at' => Present::time($tenant, $tenant->trial_ends_at),
                'started_at' => Present::time($tenant, $tenant->subscription_anchor_at),
                'ends_at' => Present::time($tenant, $tenant->subscription_ends_at),
                'can_subscribe' => $open === null && $this->subscriptions->canSubscribe($tenant),
            ],
            'price' => config('billing.price'),
            'invoice' => $open ? Present::subscriptionInvoice($tenant, $open) : null,
            'history' => $tenant->subscriptionInvoices()->with('latestPayment')->where('status', SubscriptionInvoiceStatus::Paid)->latest('id')->limit(24)->get()
                ->map(fn (SubscriptionInvoice $i) => Present::subscriptionInvoice($tenant, $i))->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');
        abort_unless($this->subscriptions->canSubscribe($tenant), 403, 'Tagihan bulan berikutnya dibuat otomatis.');

        $this->subscriptions->issueInvoice($tenant);
        $this->flash('success', 'Tagihan dibuat. Lanjutkan ke pembayaran.');

        return back();
    }

    public function pay(Request $request, SubscriptionInvoice $invoice): HttpResponse
    {
        return Inertia::location($this->payments->start($invoice, $request->user()));
    }

    public function refresh(SubscriptionInvoice $invoice): RedirectResponse
    {
        $payment = $invoice->latestPayment()->first();
        $payment && $this->check($payment);

        return back();
    }

    private function check(SubscriptionPayment $payment): void
    {
        try {
            $this->payments->sync($payment);
        } catch (MidtransException $e) {
            report($e);
            $this->flash('error', 'Status pembayaran belum bisa dicek. Coba lagi beberapa saat.');

            return;
        }

        if ($payment->invoice()->first()?->status === SubscriptionInvoiceStatus::Paid) {
            $this->flash('success', 'Pembayaran diterima. Masa aktif toko sudah diperpanjang.');
        } else {
            $this->flash('info', 'Pembayaran belum diterima.');
        }
    }
}
