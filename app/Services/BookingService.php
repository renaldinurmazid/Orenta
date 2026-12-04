<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\DepositStatus;
use App\Enums\DocumentType;
use App\Enums\PaymentStatus;
use App\Enums\ReviewStatus;
use App\Models\Booking;
use App\Models\BookingHold;
use App\Models\Customer;
use App\Models\Deposit;
use App\Models\Invoice;
use App\Models\Tenant;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(
        private readonly AvailabilityService $availability,
        private readonly PricingService $pricing,
        private readonly AuditLogger $audit,
    ) {}

    public function createHold(Tenant $tenant, Vehicle $vehicle, CarbonInterface $start, CarbonInterface $end): BookingHold
    {
        $this->assertValidInterval($start, $end, allowPast: false);

        return $this->availability->withVehicleLock($vehicle->id, $tenant->id, function (Vehicle $locked) use ($tenant, $start, $end) {
            $this->availability->assertAvailable($locked, $start, $end, field: 'start_at');

            return BookingHold::create([
                'tenant_id' => $tenant->id,
                'vehicle_id' => $locked->id,
                'token' => Str::random(40),
                'start_at' => $start,
                'end_at' => $end,
                'expires_at' => now()->addMinutes($tenant->hold_minutes),
                'status' => 'active',
            ]);
        });
    }

    /**
     * Create a booking. The caller must pass an already validated payload.
     *
     * @param  array{
     *     customer: array{name: string, phone: string, email?: ?string, social_media?: ?string},
     *     with_driver?: bool, pickup_type?: string, pickup_location?: ?string, notes?: ?string,
     *     addons?: array<int, int>, delivery_fee?: int, discount?: int, terms_accepted?: bool
     * }  $data
     * @return array{booking: Booking, token: string} token is the plain access token; only its hash is stored
     */
    public function create(
        Tenant $tenant,
        Vehicle $vehicle,
        CarbonInterface $start,
        CarbonInterface $end,
        array $data,
        string $source = 'public',
        ?BookingHold $hold = null,
        ?User $actor = null,
        BookingStatus $initialStatus = BookingStatus::AwaitingPayment,
    ): array {
        $this->assertValidInterval($start, $end, allowPast: $source === 'manual');

        if ($hold !== null && ($hold->status === 'consumed' || $hold->vehicle_id !== $vehicle->id)) {
            throw ValidationException::withMessages(['hold' => 'Penahanan unit tidak valid. Silakan ulangi pemesanan.']);
        }

        $token = Str::random(40);

        $booking = $this->availability->withVehicleLock($vehicle->id, $tenant->id, function (Vehicle $locked) use ($tenant, $start, $end, $data, $source, $hold, $actor, $initialStatus, $token) {
            $this->availability->assertAvailable($locked, $start, $end, ignoreHoldId: $hold?->id);

            if ($data['with_driver'] ?? false) {
                $locked->driver_price_per_day ?: throw ValidationException::withMessages(['with_driver' => 'Unit ini tidak menyediakan layanan dengan sopir.']);
            } elseif (! $locked->self_drive_allowed) {
                throw ValidationException::withMessages(['with_driver' => 'Unit ini hanya tersedia dengan sopir.']);
            }

            $quote = $this->pricing->quote(
                $tenant, $locked, $start, $end,
                (bool) ($data['with_driver'] ?? false),
                $data['addons'] ?? [],
                (int) ($data['delivery_fee'] ?? 0),
                (int) ($data['discount'] ?? 0),
            );

            $customer = $this->resolveCustomer($tenant, $data['customer']);
            $confirmed = $initialStatus === BookingStatus::Confirmed;

            $booking = Booking::create([
                'tenant_id' => $tenant->id,
                'booking_code' => Booking::generateCode(),
                'access_token_hash' => hash('sha256', $token),
                'customer_id' => $customer->id,
                'vehicle_id' => $locked->id,
                'start_at' => $start,
                'end_at' => $end,
                'status' => $initialStatus,
                'expires_at' => $confirmed ? null : now()->addMinutes($tenant->payment_deadline_minutes),
                'with_driver' => (bool) ($data['with_driver'] ?? false),
                'pickup_type' => $data['pickup_type'] ?? 'pool',
                'pickup_location' => $data['pickup_location'] ?? null,
                'notes' => $data['notes'] ?? null,
                'source' => $source,
                'rental_days' => $quote['days'],
                'rent_amount' => $quote['rent_amount'],
                'addons_amount' => $quote['addons_amount'],
                'delivery_fee' => $quote['delivery_fee'],
                'discount' => $quote['discount'],
                'total_amount' => $quote['total_amount'],
                'required_payment' => $quote['required_payment'],
                'deposit_amount' => $quote['deposit_amount'],
                'terms_accepted_at' => ($data['terms_accepted'] ?? false) ? now() : null,
            ]);

            foreach ($quote['addons'] as $line) {
                $booking->addons()->create(['tenant_id' => $tenant->id, ...$line]);
            }

            Invoice::create([
                'tenant_id' => $tenant->id,
                'booking_id' => $booking->id,
                'invoice_number' => 'INV-'.$booking->booking_code,
                'total' => $booking->total_amount,
                'status' => 'unpaid',
                'issued_at' => now(),
            ]);

            if ($booking->deposit_amount > 0) {
                Deposit::create([
                    'tenant_id' => $tenant->id,
                    'booking_id' => $booking->id,
                    'amount' => $booking->deposit_amount,
                    'status' => DepositStatus::Pending,
                ]);
            }

            $hold?->update(['status' => 'consumed', 'booking_id' => $booking->id]);

            $this->audit->record('booking.created', $booking, [
                'status' => $booking->status->value,
                'source' => $source,
                'vehicle_id' => $locked->id,
                'start_at' => $start->toIso8601String(),
                'end_at' => $end->toIso8601String(),
                'total_amount' => $booking->total_amount,
            ], $actor, $actor ? null : 'customer');

            return $booking;
        });

        return ['booking' => $booking, 'token' => $token];
    }

    public function transition(Booking $booking, BookingStatus $to, ?User $actor = null, ?string $reason = null): Booking
    {
        return DB::transaction(function () use ($booking, $to, $actor, $reason) {
            $booking = Booking::query()->where('tenant_id', $booking->tenant_id)->lockForUpdate()->findOrFail($booking->id);
            $from = $booking->status;

            if (! $from->canTransitionTo($to)) {
                throw ValidationException::withMessages([
                    'status' => "Status tidak dapat diubah dari \"{$from->label()}\" ke \"{$to->label()}\".",
                ]);
            }

            $attributes = ['status' => $to];

            if (in_array($to, [BookingStatus::Cancelled, BookingStatus::Rejected], true)) {
                $attributes += ['cancelled_at' => now(), 'cancellation_reason' => $reason];
            }

            if (in_array($to, [BookingStatus::Confirmed, BookingStatus::InProgress, BookingStatus::Completed, BookingStatus::AwaitingDepositRefund], true)) {
                $attributes['expires_at'] = null;
            }

            $booking->update($attributes);

            if (in_array($to, [BookingStatus::Cancelled, BookingStatus::Rejected, BookingStatus::Expired], true) && $booking->paidAmount() === 0) {
                Invoice::query()->where('booking_id', $booking->id)->update(['status' => 'void']);
            }

            $this->audit->record('booking.status_changed', $booking, [
                'from' => $from->value,
                'to' => $to->value,
                'reason' => $reason,
            ], $actor, $actor ? null : 'system');

            return $booking;
        });
    }

    /**
     * Hand the vehicle over to the customer.
     */
    public function startRental(Booking $booking, ?User $actor = null): Booking
    {
        return $this->transition($booking, BookingStatus::InProgress, $actor);
    }

    /**
     * Close the rental; a still-held security deposit keeps the booking open until it is settled.
     */
    public function finishRental(Booking $booking, ?User $actor = null): Booking
    {
        $depositHeld = Deposit::query()
            ->where('booking_id', $booking->id)
            ->where('status', DepositStatus::Held->value)
            ->exists();

        return $this->transition(
            $booking,
            $depositHeld ? BookingStatus::AwaitingDepositRefund : BookingStatus::Completed,
            $actor,
        );
    }

    public function assignVehicle(Booking $booking, Vehicle $target, ?User $actor = null): Booking
    {
        if (! in_array($booking->status, [BookingStatus::AwaitingPayment, BookingStatus::AwaitingReview, BookingStatus::Confirmed], true)) {
            throw ValidationException::withMessages(['vehicle_id' => 'Unit hanya dapat dipindahkan sebelum sewa berjalan.']);
        }

        return $this->availability->withVehicleLock($target->id, $booking->tenant_id, function (Vehicle $locked) use ($booking, $actor) {
            $this->availability->assertAvailable($locked, $booking->start_at, $booking->end_at, ignoreBookingId: $booking->id);

            $fresh = Booking::query()->where('tenant_id', $booking->tenant_id)->lockForUpdate()->findOrFail($booking->id);
            $previous = $fresh->vehicle_id;
            $fresh->update(['vehicle_id' => $locked->id]);

            $this->audit->record('booking.vehicle_reassigned', $fresh, ['from_vehicle_id' => $previous, 'to_vehicle_id' => $locked->id], $actor);

            return $fresh;
        });
    }

    /**
     * Move a booking to the next stage once its payment and KYC requirements are met.
     */
    public function syncStatus(Booking $booking, ?User $actor = null): Booking
    {
        $booking->refresh();

        if (! in_array($booking->status, [BookingStatus::AwaitingPayment, BookingStatus::AwaitingReview], true)) {
            return $booking;
        }

        if ($booking->paidAmount() < $booking->required_payment) {
            return $booking;
        }

        $target = $this->kycSatisfied($booking) ? BookingStatus::Confirmed : BookingStatus::AwaitingReview;

        return $booking->status === $target ? $booking : $this->transition($booking, $target, $actor);
    }

    public function kycSatisfied(Booking $booking): bool
    {
        $tenant = $booking->relationLoaded('tenant') ? $booking->tenant : Tenant::query()->findOrFail($booking->tenant_id);

        if (! $tenant->kyc_required) {
            return true;
        }

        $latest = $booking->documents()->orderBy('id')->get()->keyBy(fn ($d) => $d->document_type->value);

        foreach (DocumentType::required() as $type) {
            if (($latest[$type->value]->review_status ?? null) !== ReviewStatus::Approved) {
                return false;
            }
        }

        return true;
    }

    /**
     * Release lapsed holds and expire unpaid bookings (scheduled every minute).
     *
     * @return array{holds: int, bookings: int}
     */
    public function expireStale(): array
    {
        $holds = BookingHold::withoutGlobalScopes()
            ->where('status', 'active')
            ->where('expires_at', '<=', now())
            ->update(['status' => 'expired']);

        $expired = 0;

        Booking::withoutGlobalScopes()
            ->where('status', BookingStatus::AwaitingPayment->value)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->whereDoesntHave('payments', fn ($q) => $q->where('status', PaymentStatus::Pending->value))
            ->get()
            ->each(function (Booking $booking) use (&$expired) {
                $this->transition($booking, BookingStatus::Expired, null, 'Batas waktu pembayaran terlewati');
                $expired++;
            });

        return ['holds' => $holds, 'bookings' => $expired];
    }

    private function assertValidInterval(CarbonInterface $start, CarbonInterface $end, bool $allowPast): void
    {
        if ($end <= $start) {
            throw ValidationException::withMessages(['end_at' => 'Waktu selesai harus setelah waktu mulai.']);
        }

        if (! $allowPast && $start < now()->subMinutes(5)) {
            throw ValidationException::withMessages(['start_at' => 'Waktu mulai tidak boleh di masa lalu.']);
        }
    }

    /**
     * @param  array{name: string, phone: string, email?: ?string, social_media?: ?string}  $data
     */
    private function resolveCustomer(Tenant $tenant, array $data): Customer
    {
        return Customer::updateOrCreate(
            ['tenant_id' => $tenant->id, 'phone' => preg_replace('/[^\d+]/', '', $data['phone'])],
            [
                'name' => $data['name'],
                'email' => $data['email'] ?? null,
                'social_media' => $data['social_media'] ?? null,
            ],
        );
    }
}
