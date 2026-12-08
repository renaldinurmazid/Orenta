<?php

namespace Tests\Concerns;

use App\Enums\BookingStatus;
use App\Enums\MemberRole;
use App\Models\Admin;
use App\Models\Booking;
use App\Models\Tenant;
use App\Models\TenantMember;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\BookingService;
use Carbon\CarbonImmutable;

trait CreatesTenants
{
    protected function makeTenant(string $code = 'RENTALJAYA', array $attributes = []): Tenant
    {
        return Tenant::create([
            'name' => 'Rental '.$code,
            'store_code' => $code,
            'timezone' => 'UTC',
            'kyc_required' => true,
            ...$attributes,
        ]);
    }

    protected function makeMember(Tenant $tenant, MemberRole $role = MemberRole::Owner): User
    {
        $user = User::factory()->create();
        TenantMember::create(['tenant_id' => $tenant->id, 'user_id' => $user->id, 'role' => $role]);

        return $user;
    }

    protected function makeAdmin(string $email = 'admin@orenta.test'): Admin
    {
        return Admin::create(['name' => 'Admin Platform', 'email' => $email, 'password' => 'password']);
    }

    protected function makeVehicle(Tenant $tenant, array $attributes = []): Vehicle
    {
        static $n = 0;
        $n++;

        return Vehicle::create([
            'tenant_id' => $tenant->id,
            'name' => 'Avanza '.$n,
            'registration_number' => 'B '.(1000 + $n).' XYZ',
            'transmission' => 'automatic',
            'fuel_type' => 'petrol',
            'seats' => 7,
            'price_per_day' => 500_000,
            'deposit_amount' => 300_000,
            'buffer_minutes' => 60,
            'status' => 'active',
            ...$attributes,
        ]);
    }

    protected function at(string $time): CarbonImmutable
    {
        return CarbonImmutable::parse($time, 'UTC');
    }

    /**
     * @return array{booking: Booking, token: string}
     */
    protected function makeBooking(Tenant $tenant, Vehicle $vehicle, string $start, string $end, BookingStatus $status = BookingStatus::AwaitingPayment, string $phone = '081234567890'): array
    {
        return app(BookingService::class)->create(
            $tenant, $vehicle, $this->at($start), $this->at($end),
            ['customer' => ['name' => 'Budi', 'phone' => $phone], 'terms_accepted' => true],
            source: 'manual',
            initialStatus: $status,
        );
    }
}
