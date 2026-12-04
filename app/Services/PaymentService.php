<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\DepositStatus;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Deposit;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Rent payments, refunds, and the security deposit are kept apart: the
 * deposit never counts towards rental revenue.
 */
class PaymentService
{
    public function __construct(
        private readonly BookingService $bookings,
        private readonly AuditLogger $audit,
    ) {}

    /**
     * @param  array{amount: int, method: string, payment_method_id?: ?int, reference?: ?string, note?: ?string, paid_at?: mixed}  $data
     */
    public function record(Booking $booking, array $data, ?User $actor, bool $confirmed, ?UploadedFile $proof = null): Payment
    {
        return DB::transaction(function () use ($booking, $data, $actor, $confirmed, $proof) {
            $locked = Booking::query()->where('tenant_id', $booking->tenant_id)->lockForUpdate()->findOrFail($booking->id);

            if (in_array($locked->status, [BookingStatus::Cancelled, BookingStatus::Rejected, BookingStatus::Expired], true)) {
                throw ValidationException::withMessages(['amount' => 'Booking ini sudah tidak aktif.']);
            }

            if ($data['amount'] > $locked->balanceDue()) {
                throw ValidationException::withMessages(['amount' => 'Nominal melebihi sisa tagihan.']);
            }

            $payment = Payment::create([
                'tenant_id' => $locked->tenant_id,
                'booking_id' => $locked->id,
                'type' => 'payment',
                'amount' => $data['amount'],
                'method' => $data['method'],
                'payment_method_id' => $data['payment_method_id'] ?? null,
                'status' => $confirmed ? PaymentStatus::Confirmed : PaymentStatus::Pending,
                'provider_reference' => $data['reference'] ?? null,
                'proof_key' => $proof ? $this->storeProof($locked, $proof) : null,
                'note' => $data['note'] ?? null,
                'paid_at' => $data['paid_at'] ?? now(),
                'confirmed_by' => $confirmed ? $actor?->id : null,
                'confirmed_at' => $confirmed ? now() : null,
            ]);

            $this->audit->record('payment.recorded', $payment, [
                'booking_id' => $locked->id,
                'amount' => $payment->amount,
                'method' => $payment->method,
                'status' => $payment->status->value,
            ], $actor, $actor ? null : 'customer');

            if ($confirmed) {
                $this->afterConfirmation($locked, $actor);
            }

            return $payment;
        });
    }

    public function confirm(Payment $payment, User $actor): Payment
    {
        return DB::transaction(function () use ($payment, $actor) {
            $locked = Payment::query()->where('tenant_id', $payment->tenant_id)->lockForUpdate()->findOrFail($payment->id);

            if ($locked->status !== PaymentStatus::Pending) {
                throw ValidationException::withMessages(['payment' => 'Pembayaran ini sudah diproses.']);
            }

            $locked->update(['status' => PaymentStatus::Confirmed, 'confirmed_by' => $actor->id, 'confirmed_at' => now()]);
            $this->audit->record('payment.confirmed', $locked, ['amount' => $locked->amount], $actor);

            $this->afterConfirmation(Booking::query()->findOrFail($locked->booking_id), $actor);

            return $locked;
        });
    }

    public function reject(Payment $payment, User $actor, ?string $note = null): Payment
    {
        if ($payment->status !== PaymentStatus::Pending) {
            throw ValidationException::withMessages(['payment' => 'Pembayaran ini sudah diproses.']);
        }

        $payment->update(['status' => PaymentStatus::Rejected, 'confirmed_by' => $actor->id, 'confirmed_at' => now(), 'note' => $note ?? $payment->note]);
        $this->audit->record('payment.rejected', $payment, ['amount' => $payment->amount, 'note' => $note], $actor);

        return $payment;
    }

    public function refund(Booking $booking, int $amount, string $method, ?string $note, User $actor): Payment
    {
        return DB::transaction(function () use ($booking, $amount, $method, $note, $actor) {
            $locked = Booking::query()->where('tenant_id', $booking->tenant_id)->lockForUpdate()->findOrFail($booking->id);

            if ($amount > $locked->paidAmount()) {
                throw ValidationException::withMessages(['amount' => 'Nominal pengembalian melebihi total pembayaran yang diterima.']);
            }

            $refund = Payment::create([
                'tenant_id' => $locked->tenant_id,
                'booking_id' => $locked->id,
                'type' => 'refund',
                'amount' => $amount,
                'method' => $method,
                'status' => PaymentStatus::Confirmed,
                'note' => $note,
                'paid_at' => now(),
                'confirmed_by' => $actor->id,
                'confirmed_at' => now(),
            ]);

            $this->audit->record('payment.refunded', $refund, ['booking_id' => $locked->id, 'amount' => $amount], $actor);
            $this->refreshInvoice($locked);

            return $refund;
        });
    }

    public function receiveDeposit(Booking $booking, User $actor): Deposit
    {
        $deposit = Deposit::query()->where('booking_id', $booking->id)->first()
            ?? throw ValidationException::withMessages(['deposit' => 'Booking ini tidak memiliki deposit.']);

        if ($deposit->status !== DepositStatus::Pending) {
            throw ValidationException::withMessages(['deposit' => 'Deposit sudah diterima.']);
        }

        $deposit->update(['status' => DepositStatus::Held, 'received_at' => now()]);
        $this->audit->record('deposit.received', $deposit, ['amount' => $deposit->amount], $actor);

        return $deposit;
    }

    /**
     * Settle a held deposit: return it, minus any deduction for damage/fines.
     */
    public function settleDeposit(Booking $booking, int $deducted, ?string $note, User $actor): Deposit
    {
        return DB::transaction(function () use ($booking, $deducted, $note, $actor) {
            $deposit = Deposit::query()->where('booking_id', $booking->id)->lockForUpdate()->first()
                ?? throw ValidationException::withMessages(['deposit' => 'Booking ini tidak memiliki deposit.']);

            if ($deposit->status !== DepositStatus::Held) {
                throw ValidationException::withMessages(['deposit' => 'Deposit belum diterima atau sudah diselesaikan.']);
            }

            if ($deducted > $deposit->amount) {
                throw ValidationException::withMessages(['deducted_amount' => 'Potongan melebihi nilai deposit.']);
            }

            $deposit->update([
                'status' => $deducted >= $deposit->amount ? DepositStatus::Forfeited : DepositStatus::Returned,
                'deducted_amount' => $deducted,
                'returned_at' => now(),
                'note' => $note,
            ]);

            $this->audit->record('deposit.settled', $deposit, [
                'amount' => $deposit->amount,
                'deducted_amount' => $deducted,
                'status' => $deposit->status->value,
            ], $actor);

            $fresh = Booking::query()->findOrFail($booking->id);

            if ($fresh->status === BookingStatus::AwaitingDepositRefund) {
                $this->bookings->transition($fresh, BookingStatus::Completed, $actor);
            }

            return $deposit;
        });
    }

    private function afterConfirmation(Booking $booking, ?User $actor): void
    {
        $this->refreshInvoice($booking);
        $this->bookings->syncStatus($booking, $actor);
    }

    private function refreshInvoice(Booking $booking): void
    {
        $paid = $booking->paidAmount();

        Invoice::query()->where('booking_id', $booking->id)->update([
            'status' => $paid >= $booking->total_amount ? 'paid' : ($paid > 0 ? 'partial' : 'unpaid'),
        ]);
    }

    private function storeProof(Booking $booking, UploadedFile $file): string
    {
        return $file->storeAs(
            "tenants/{$booking->tenant_id}/payment-proofs/{$booking->id}",
            Str::uuid().'.'.$file->extension(),
            'local',
        ) ?: throw new \RuntimeException('Gagal menyimpan bukti pembayaran.');
    }
}
