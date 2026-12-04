<?php

namespace App\Models;

use App\Enums\DepositStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $booking_id
 * @property int $amount
 * @property int $deducted_amount
 * @property DepositStatus $status
 * @property Carbon|null $received_at
 * @property Carbon|null $returned_at
 * @property string|null $note
 */
#[Unguarded]
class Deposit extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'status' => DepositStatus::class,
            'amount' => 'integer',
            'deducted_amount' => 'integer',
            'received_at' => 'datetime',
            'returned_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
