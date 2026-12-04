<?php

namespace App\Models;

use App\Enums\TenantStatus;
use App\Support\StoreCode;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $name
 * @property string $store_code
 * @property TenantStatus $status
 * @property string|null $suspension_reason
 * @property CarbonImmutable|null $trial_ends_at
 * @property CarbonImmutable|null $subscription_anchor_at
 * @property CarbonImmutable|null $subscription_ends_at
 * @property int $subscription_cycles
 * @property string|null $logo_path
 * @property string|null $contact_phone
 * @property string|null $whatsapp_number
 * @property string|null $fonnte_token
 * @property string|null $address
 * @property string $timezone
 * @property int $hold_minutes
 * @property int $payment_deadline_minutes
 * @property int|null $dp_percent
 * @property bool $kyc_required
 * @property string|null $payment_instructions
 * @property string|null $rental_terms
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Unguarded]
class Tenant extends Model
{
    public const SUSPENDED_FOR_BILLING = 'billing';

    /**
     * Mirror the column defaults so a freshly created, not yet reloaded tenant behaves the same.
     */
    /**
     * @var list<string>
     */
    protected $hidden = ['fonnte_token'];

    protected $attributes = [
        'status' => 'active',
        'timezone' => 'Asia/Jakarta',
        'hold_minutes' => 15,
        'payment_deadline_minutes' => 120,
        'kyc_required' => true,
        'subscription_cycles' => 0,
    ];

    protected static function booted(): void
    {
        static::updated(function (Tenant $tenant) {
            if (! $tenant->wasChanged('store_code')) {
                return;
            }

            $old = StoreCode::normalize($tenant->getRawOriginal('store_code'));

            // A store may go back to one of its earlier codes, which is then current again.
            TenantStoreCode::query()->where('code', $tenant->store_code)->delete();

            if ($old !== $tenant->store_code) {
                TenantStoreCode::query()->updateOrCreate(['code' => $old], ['tenant_id' => $tenant->id]);
            }
        });
    }

    protected function casts(): array
    {
        return [
            'status' => TenantStatus::class,
            'fonnte_token' => 'encrypted',
            'kyc_required' => 'boolean',
            'hold_minutes' => 'integer',
            'payment_deadline_minutes' => 'integer',
            'dp_percent' => 'integer',
            'trial_ends_at' => 'datetime',
            'subscription_anchor_at' => 'datetime',
            'subscription_ends_at' => 'datetime',
            'subscription_cycles' => 'integer',
        ];
    }

    /**
     * @return Attribute<string, string>
     */
    protected function storeCode(): Attribute
    {
        return Attribute::set(fn (string $value) => StoreCode::normalize($value));
    }

    /**
     * @return HasMany<TenantMember, $this>
     */
    public function members(): HasMany
    {
        return $this->hasMany(TenantMember::class);
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'tenant_members')->withPivot('role');
    }

    /**
     * The logo is public marketing material, so it lives on the public disk.
     */
    public function logoUrl(): ?string
    {
        return $this->logo_path ? Storage::disk('public')->url($this->logo_path) : null;
    }

    /**
     * Open for business: on trial or subscribed.
     */
    public function isActive(): bool
    {
        return in_array($this->status, [TenantStatus::Trial, TenantStatus::Active], true);
    }

    public function isSuspendedForBilling(): bool
    {
        return $this->status === TenantStatus::Suspended && $this->suspension_reason === self::SUSPENDED_FOR_BILLING;
    }

    /**
     * When the current trial or paid period ends; null when there is no expiry.
     */
    public function accessEndsAt(): ?CarbonImmutable
    {
        return match ($this->status) {
            TenantStatus::Trial => $this->trial_ends_at,
            TenantStatus::Active => $this->subscription_ends_at,
            default => null,
        };
    }

    /**
     * Calendar days from today to a moment, in the store's timezone.
     */
    public function daysUntil(CarbonImmutable $moment): int
    {
        return (int) $this->toLocal(now())->startOfDay()->diffInDays($this->toLocal($moment)->startOfDay());
    }

    /**
     * @return HasMany<SubscriptionInvoice, $this>
     */
    public function subscriptionInvoices(): HasMany
    {
        return $this->hasMany(SubscriptionInvoice::class);
    }

    /**
     * Interpret a local wall-clock string in the tenant timezone and return it in UTC.
     */
    public function parseLocal(string $value): CarbonImmutable
    {
        return CarbonImmutable::parse($value, $this->timezone)->utc();
    }

    public function toLocal(CarbonImmutable|\DateTimeInterface|null $value): ?CarbonImmutable
    {
        return $value === null ? null : CarbonImmutable::instance($value)->setTimezone($this->timezone);
    }

    /**
     * @param  array<string, scalar|null>  $query
     */
    public function portalUrl(string $path = '/booking', array $query = []): string
    {
        return url($path).'?'.http_build_query(['store' => $this->store_code, ...$query]);
    }
}
