<?php

namespace App\Enums;

enum InspectionPhase: string
{
    case Pickup = 'pickup';
    case Return = 'return';

    public function label(): string
    {
        return match ($this) {
            self::Pickup => 'Serah terima (keluar)',
            self::Return => 'Pengembalian (masuk)',
        };
    }
}
