<?php

namespace App\Enums;

enum DepositStatus: string
{
    case Pending = 'pending';
    case Held = 'held';
    case Returned = 'returned';
    case Forfeited = 'forfeited';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Belum diterima',
            self::Held => 'Ditahan',
            self::Returned => 'Dikembalikan',
            self::Forfeited => 'Dipotong',
        };
    }
}
