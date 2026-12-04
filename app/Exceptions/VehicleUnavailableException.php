<?php

namespace App\Exceptions;

use Illuminate\Validation\ValidationException;

/**
 * Thrown when a vehicle cannot be reserved for the requested interval.
 * Extends ValidationException so controllers surface it as a form error.
 */
class VehicleUnavailableException extends ValidationException
{
    public static function forVehicle(string $field = 'vehicle_id'): static
    {
        return static::withMessages([
            $field => 'Unit tidak tersedia pada rentang waktu tersebut (bentrok dengan booking, penahanan sementara, atau jadwal perawatan).',
        ]);
    }
}
