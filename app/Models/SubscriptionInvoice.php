<?php

namespace App\Models;

use App\Enums\SubscriptionInvoiceStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * One month of the Orenta subscription, billed to a store.
 *
 * @property int $id
 * @property int $tenant_id
 * @property string $number
 * @property int $amount
 * @property SubscriptionInvoiceStatus $status
 * @property Carbon $due_at
 * @property Carbon|null $period_start
 * @property Carbon|null $period_end
 * @property Carbon|null $paid_at
 */
#[Unguarded]
class SubscriptionInvoice extends Model
{
    use BelongsToTenant;

    protected $attributes = ['status' => 'unpaid'];

    protected function casts(): array
    {
        return [
            'status' => SubscriptionInvoiceStatus::class,
            'amount' => 'integer',
            'due_at' => 'datetime',
            'period_start' => 'datetime',
            'period_end' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<SubscriptionPayment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class);
    }

    /**
     * @return HasOne<SubscriptionPayment, $this>
     */
    public function latestPayment(): HasOne
    {
        return $this->hasOne(SubscriptionPayment::class)->latestOfMany();
    }
}
