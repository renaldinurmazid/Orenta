<?php

namespace App\Models;

use App\Enums\VehicleStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $name
 * @property string|null $brand
 * @property string|null $model
 * @property int|null $year
 * @property string $registration_number
 * @property string|null $category
 * @property string $transmission
 * @property string $fuel_type
 * @property int $seats
 * @property int $luggage
 * @property list<string>|null $features
 * @property string|null $description
 * @property int $price_per_day
 * @property int|null $driver_price_per_day
 * @property int $deposit_amount
 * @property bool $self_drive_allowed
 * @property int $buffer_minutes
 * @property VehicleStatus $status
 */
#[Unguarded]
class Vehicle extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'status' => VehicleStatus::class,
            'features' => 'array',
            'self_drive_allowed' => 'boolean',
            'price_per_day' => 'integer',
            'driver_price_per_day' => 'integer',
            'deposit_amount' => 'integer',
            'buffer_minutes' => 'integer',
        ];
    }

    /**
     * @return HasMany<VehiclePhoto, $this>
     */
    public function photos(): HasMany
    {
        return $this->hasMany(VehiclePhoto::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasMany<Booking, $this>
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * @return HasMany<MaintenanceRecord, $this>
     */
    public function maintenanceRecords(): HasMany
    {
        return $this->hasMany(MaintenanceRecord::class);
    }

    public function isBookable(): bool
    {
        return $this->status === VehicleStatus::Active;
    }
}
