<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $vehicle_id
 * @property string $maintenance_type
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property int|null $odometer
 * @property int $cost
 * @property string $status
 * @property string|null $notes
 */
#[Unguarded]
class MaintenanceRecord extends Model
{
    use BelongsToTenant;

    /** Statuses that keep the vehicle blocked for the interval. */
    public const BLOCKING_STATUSES = ['scheduled', 'in_progress'];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'cost' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Vehicle, $this>
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
