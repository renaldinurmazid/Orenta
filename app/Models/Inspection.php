<?php

namespace App\Models;

use App\Enums\InspectionPhase;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $booking_id
 * @property InspectionPhase $phase
 * @property int|null $odometer
 * @property int|null $fuel_level
 * @property list<string>|null $accessories
 * @property string|null $notes
 * @property string|null $damage_notes
 * @property int $damage_cost_estimate
 * @property string|null $followup_status
 * @property string|null $signed_by_name
 * @property Carbon|null $signed_at
 * @property string|null $signed_ip
 * @property int|null $inspected_by
 */
#[Unguarded]
class Inspection extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'phase' => InspectionPhase::class,
            'accessories' => 'array',
            'signed_at' => 'datetime',
            'damage_cost_estimate' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return HasMany<InspectionPhoto, $this>
     */
    public function photos(): HasMany
    {
        return $this->hasMany(InspectionPhoto::class);
    }
}
