<?php

namespace App\Enums;

enum DocumentType: string
{
    case Ktp = 'ktp';
    case Sim = 'sim_a';
    case Selfie = 'selfie';

    /**
     * Documents a customer must submit for verification. SIM and selfie stay
     * defined (existing uploads keep working) but are not requested for now.
     *
     * @return list<self>
     */
    public static function required(): array
    {
        return [self::Ktp];
    }

    public function label(): string
    {
        return match ($this) {
            self::Ktp => 'KTP',
            self::Sim => 'SIM A',
            self::Selfie => 'Selfie dengan KTP',
        };
    }
}
