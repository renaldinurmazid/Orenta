<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $booking_code
 * @property string|null $access_token_hash
 * @property int $customer_id
 * @property int $vehicle_id
 * @property Carbon $start_at
 * @property Carbon $end_at
 * @property BookingStatus $status
 * @property Carbon|null $expires_at
 * @property bool $with_driver
 * @property string $pickup_type
 * @property string|null $pickup_location
 * @property string|null $notes
 * @property string $source
 * @property int $rental_days
 * @property int $rent_amount
 * @property int $addons_amount
 * @property int $delivery_fee
 * @property int $discount
 * @property int $total_amount
 * @property int $required_payment
 * @property int $deposit_amount
 * @property Carbon|null $terms_accepted_at
 * @property Carbon|null $cancelled_at
 * @property string|null $cancellation_reason
 */
#[Unguarded]
class Booking extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'status' => BookingStatus::class,
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'expires_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'with_driver' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return BelongsTo<Vehicle, $this>
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * @return HasMany<BookingAddon, $this>
     */
    public function addons(): HasMany
    {
        return $this->hasMany(BookingAddon::class);
    }

    /**
     * @return HasMany<CustomerDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(CustomerDocument::class);
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->latest('id');
    }

    /**
     * @return HasOne<Deposit, $this>
     */
    public function deposit(): HasOne
    {
        return $this->hasOne(Deposit::class);
    }

    /**
     * @return HasOne<Invoice, $this>
     */
    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }

    /**
     * @return HasMany<Inspection, $this>
     */
    public function inspections(): HasMany
    {
        return $this->hasMany(Inspection::class);
    }

    /**
     * Confirmed payments minus confirmed refunds, rent only (deposit is tracked separately).
     */
    public function paidAmount(): int
    {
        $confirmed = $this->payments()->where('status', PaymentStatus::Confirmed->value)->get();

        return (int) ($confirmed->where('type', 'payment')->sum('amount') - $confirmed->where('type', 'refund')->sum('amount'));
    }

    public function balanceDue(): int
    {
        return max(0, $this->total_amount - $this->paidAmount());
    }

    public static function generateCode(): string
    {
        do {
            $code = 'SR-'.strtoupper(Str::random(6));
        } while (static::withoutGlobalScopes()->where('booking_code', $code)->exists());

        return $code;
    }
}
