<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Exceptions\VehicleUnavailableException;
use App\Models\BookingHold;
use App\Models\MaintenanceRecord;
use App\Services\AvailabilityService;
use App\Services\BookingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class AvailabilityTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo($this->at('2030-01-01 00:00:00'));
    }

    public function test_overlapping_interval_is_a_conflict_but_touching_after_buffer_is_not(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant, ['buffer_minutes' => 60]);
        $this->makeBooking($tenant, $vehicle, '2030-01-10 10:00', '2030-01-12 10:00');
        $availability = app(AvailabilityService::class);

        // Overlaps the middle of the existing booking.
        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-01-11 00:00'), $this->at('2030-01-11 06:00')));
        // Starts inside the buffer after the existing booking ends (11:00 > 10:00 but < 11:00 buffer end is 11:00).
        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-01-12 10:30'), $this->at('2030-01-13 10:00')));
        // Starts exactly when the buffer ends: [start, end) semantics make this free.
        $this->assertTrue($availability->isAvailable($vehicle, $this->at('2030-01-12 11:00'), $this->at('2030-01-13 10:00')));
        // Ends exactly when the existing booking's buffer-adjusted start is reached.
        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-01-09 00:00'), $this->at('2030-01-10 09:30')));
        $this->assertTrue($availability->isAvailable($vehicle, $this->at('2030-01-09 00:00'), $this->at('2030-01-10 09:00')));
    }

    public function test_active_hold_blocks_but_expired_hold_does_not(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant);
        $availability = app(AvailabilityService::class);

        $hold = app(BookingService::class)->createHold($tenant, $vehicle, $this->at('2030-02-01 10:00'), $this->at('2030-02-03 10:00'));
        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-02-02 10:00'), $this->at('2030-02-02 12:00')));

        $this->travel($tenant->hold_minutes + 1)->minutes();

        $this->assertTrue($availability->isAvailable($vehicle, $this->at('2030-02-02 10:00'), $this->at('2030-02-02 12:00')));
        $this->assertSame('active', $hold->fresh()->status, 'The job has not run yet, yet the calendar must already be free.');
    }

    public function test_unpaid_booking_past_its_payment_deadline_no_longer_blocks(): void
    {
        $tenant = $this->makeTenant(attributes: ['payment_deadline_minutes' => 30]);
        $vehicle = $this->makeVehicle($tenant);
        $this->makeBooking($tenant, $vehicle, '2030-03-01 10:00', '2030-03-02 10:00');
        $availability = app(AvailabilityService::class);

        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-03-01 12:00'), $this->at('2030-03-01 14:00')));

        $this->travel(31)->minutes();

        $this->assertTrue($availability->isAvailable($vehicle, $this->at('2030-03-01 12:00'), $this->at('2030-03-01 14:00')));
    }

    public function test_maintenance_blocks_the_vehicle_and_cancelled_bookings_do_not(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant);
        $availability = app(AvailabilityService::class);

        MaintenanceRecord::create([
            'tenant_id' => $tenant->id, 'vehicle_id' => $vehicle->id, 'maintenance_type' => 'service',
            'starts_at' => $this->at('2030-04-05 08:00'), 'ends_at' => $this->at('2030-04-06 08:00'), 'status' => 'scheduled',
        ]);
        $this->assertFalse($availability->isAvailable($vehicle, $this->at('2030-04-05 12:00'), $this->at('2030-04-05 14:00')));

        ['booking' => $booking] = $this->makeBooking($tenant, $vehicle, '2030-04-10 10:00', '2030-04-11 10:00');
        app(BookingService::class)->transition($booking, BookingStatus::Cancelled);
        $this->assertTrue($availability->isAvailable($vehicle, $this->at('2030-04-10 10:00'), $this->at('2030-04-11 10:00')));
    }

    public function test_second_booking_for_the_same_unit_and_time_is_rejected(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant);

        $this->makeBooking($tenant, $vehicle, '2030-05-01 10:00', '2030-05-03 10:00');

        $this->expectException(VehicleUnavailableException::class);
        $this->makeBooking($tenant, $vehicle, '2030-05-02 10:00', '2030-05-04 10:00', phone: '089999999999');
    }

    public function test_a_hold_cannot_be_created_over_an_existing_booking_and_vice_versa(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant);
        $bookings = app(BookingService::class);

        $hold = $bookings->createHold($tenant, $vehicle, $this->at('2030-06-01 10:00'), $this->at('2030-06-02 10:00'));

        try {
            $bookings->createHold($tenant, $vehicle, $this->at('2030-06-01 12:00'), $this->at('2030-06-02 12:00'));
            $this->fail('A second hold on the same unit/time must be rejected.');
        } catch (VehicleUnavailableException) {
            // expected
        }

        // The holder itself can still convert its hold into a booking.
        $result = $bookings->create(
            $tenant, $vehicle, $hold->start_at, $hold->end_at,
            ['customer' => ['name' => 'Siti', 'phone' => '081111111111'], 'terms_accepted' => true],
            hold: $hold,
        );

        $this->assertSame('consumed', $hold->fresh()->status);
        $this->assertSame($hold->id, BookingHold::query()->where('booking_id', $result['booking']->id)->value('id'));
    }

    public function test_moving_a_booking_to_a_busy_unit_fails_and_leaves_it_unchanged(): void
    {
        $tenant = $this->makeTenant();
        $a = $this->makeVehicle($tenant);
        $b = $this->makeVehicle($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $a, '2030-07-01 10:00', '2030-07-02 10:00');
        $this->makeBooking($tenant, $b, '2030-07-01 12:00', '2030-07-03 12:00', phone: '082222222222');

        try {
            app(BookingService::class)->assignVehicle($booking, $b);
            $this->fail('Move onto a busy unit must fail.');
        } catch (VehicleUnavailableException) {
            $this->assertSame($a->id, $booking->fresh()->vehicle_id);
        }
    }

    public function test_expire_command_releases_holds_and_expires_unpaid_bookings(): void
    {
        $tenant = $this->makeTenant(attributes: ['payment_deadline_minutes' => 30]);
        $vehicle = $this->makeVehicle($tenant);
        $bookings = app(BookingService::class);

        $hold = $bookings->createHold($tenant, $vehicle, $this->at('2030-08-01 10:00'), $this->at('2030-08-02 10:00'));
        ['booking' => $booking] = $this->makeBooking($tenant, $vehicle, '2030-08-10 10:00', '2030-08-11 10:00');

        $this->travel(2)->hours();
        $this->artisan('bookings:expire')->assertSuccessful();

        $this->assertSame('expired', $hold->fresh()->status);
        $this->assertSame(BookingStatus::Expired, $booking->fresh()->status);
    }
}
