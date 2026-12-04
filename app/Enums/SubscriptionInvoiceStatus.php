<?php

namespace App\Enums;

enum SubscriptionInvoiceStatus: string
{
    case Unpaid = 'unpaid';
    case Pending = 'pending';
    case Paid = 'paid';

    public function label(): string
    {
        return match ($this) {
            self::Unpaid => 'Belum dibayar',
            self::Pending => 'Menunggu verifikasi',
            self::Paid => 'Lunas',
        };
    }
}
