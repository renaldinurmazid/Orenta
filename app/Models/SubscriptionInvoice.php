<?php

namespace App\Models;

use App\Enums\SubscriptionInvoiceStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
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
 * @property string|null $proof_key
 * @property Carbon|null $submitted_at
 * @property int|null $verified_by
 * @property Carbon|null $verified_at
 * @property string|null $rejection_note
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
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }
}
