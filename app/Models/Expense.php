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
 * @property int|null $vehicle_id
 * @property int|null $booking_id
 * @property string $category
 * @property int $amount
 * @property Carbon $occurred_at
 * @property string|null $description
 * @property int|null $created_by
 */
#[Unguarded]
class Expense extends Model
{
    use BelongsToTenant;

    public const CATEGORIES = [
        'fuel' => 'Bahan bakar',
        'toll' => 'Tol & parkir',
        'maintenance' => 'Perawatan',
        'commission' => 'Komisi',
        'operational' => 'Operasional',
        'other' => 'Lainnya',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'occurred_at' => 'date',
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
