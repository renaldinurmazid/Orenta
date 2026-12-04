<?php

namespace App\Enums;

enum BookingStatus: string
{
    case AwaitingPayment = 'awaiting_payment';
    case AwaitingReview = 'awaiting_review';
    case Confirmed = 'confirmed';
    case InProgress = 'in_progress';
    case AwaitingDepositRefund = 'awaiting_deposit_refund';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case Rejected = 'rejected';
    case Expired = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::AwaitingPayment => 'Menunggu Pembayaran',
            self::AwaitingReview => 'Menunggu Review Berkas',
            self::Confirmed => 'Terkonfirmasi',
            self::InProgress => 'Sedang Berjalan',
            self::AwaitingDepositRefund => 'Menunggu Pengembalian Deposit',
            self::Completed => 'Selesai',
            self::Cancelled => 'Dibatalkan',
            self::Rejected => 'Ditolak',
            self::Expired => 'Kedaluwarsa',
        };
    }

    /**
     * Statuses that keep the vehicle reserved for the booking interval.
     *
     * @return list<self>
     */
    public static function blocking(): array
    {
        return [
            self::AwaitingPayment,
            self::AwaitingReview,
            self::Confirmed,
            self::InProgress,
        ];
    }

    /**
     * @return list<self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::AwaitingPayment => [self::AwaitingReview, self::Confirmed, self::Cancelled, self::Rejected, self::Expired],
            self::AwaitingReview => [self::AwaitingPayment, self::Confirmed, self::Cancelled, self::Rejected],
            self::Confirmed => [self::InProgress, self::Cancelled],
            self::InProgress => [self::AwaitingDepositRefund, self::Completed],
            self::AwaitingDepositRefund => [self::Completed],
            default => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }
}
