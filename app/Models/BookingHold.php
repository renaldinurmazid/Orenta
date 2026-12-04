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
 * @property string $token
 * @property Carbon $start_at
 * @property Carbon $end_at
 * @property Carbon $expires_at
 * @property string $status
 * @property int|null $booking_id
 */
#[Unguarded]
class BookingHold extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Vehicle, $this>
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function isUsable(): bool
    {
        return $this->status === 'active' && $this->expires_at->isFuture();
    }
}
