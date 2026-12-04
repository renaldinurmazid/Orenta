<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $vehicle_id
 * @property string $storage_key
 * @property int $sort_order
 */
#[Unguarded]
class VehiclePhoto extends Model
{
    use BelongsToTenant;

    /**
     * @return BelongsTo<Vehicle, $this>
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * Vehicle photos are marketing material and live on the public disk.
     */
    public function url(): string
    {
        return Storage::disk('public')->url($this->storage_key);
    }
}
