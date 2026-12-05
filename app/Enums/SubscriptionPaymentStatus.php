<?php

namespace App\Enums;

enum SubscriptionPaymentStatus: string
{
    case Pending = 'pending';
    case Paid = 'paid';
    case Failed = 'failed';
    case Expired = 'expired';
    // Money arrived for an invoice that was already settled: it has to be refunded.
    case Duplicate = 'duplicate';
    case Refunded = 'refunded';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu pembayaran',
            self::Paid => 'Berhasil',
            self::Failed => 'Gagal',
            self::Expired => 'Kedaluwarsa',
            self::Duplicate => 'Pembayaran ganda',
            self::Refunded => 'Dikembalikan',
        };
    }

    /**
     * Money was received, so later "pending" or "expired" news cannot undo it.
     */
    public function isSettled(): bool
    {
        return in_array($this, [self::Paid, self::Duplicate, self::Refunded], true);
    }
}
