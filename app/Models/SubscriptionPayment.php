<?php

namespace App\Models;

use App\Enums\SubscriptionPaymentStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One attempt to pay a subscription invoice through Midtrans.
 *
 * @property int $id
 * @property int $tenant_id
 * @property int $subscription_invoice_id
 * @property string $order_id
 * @property int $amount
 * @property SubscriptionPaymentStatus $status
 * @property string|null $snap_token
 * @property string|null $redirect_url
 * @property string|null $transaction_id
 * @property string|null $transaction_status
 * @property string|null $payment_type
 * @property Carbon $expires_at
 * @property Carbon|null $paid_at
 */
#[Unguarded]
class SubscriptionPayment extends Model
{
    use BelongsToTenant;

    protected $attributes = ['status' => 'pending'];

    protected $hidden = ['snap_token'];

    protected function casts(): array
    {
        return [
            'status' => SubscriptionPaymentStatus::class,
            'amount' => 'integer',
            'expires_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<SubscriptionInvoice, $this>
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(SubscriptionInvoice::class, 'subscription_invoice_id');
    }
}
