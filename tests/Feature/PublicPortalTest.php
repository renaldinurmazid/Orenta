<?php

namespace Tests\Feature;

use App\Enums\TenantStatus;
use App\Jobs\SendWhatsappMessage;
use App\Models\Booking;
use App\Models\WhatsappMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class PublicPortalTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo($this->at('2030-01-01 00:00:00'));
    }

    public function test_valid_store_code_opens_the_portal_case_insensitively(): void
    {
        $tenant = $this->makeTenant('RENTALJAYA');
        $this->makeVehicle($tenant, ['name' => 'Innova']);

        $this->get('/booking?store=rentaljaya')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('booking/index')
                ->where('store.code', 'rentaljaya')
                ->has('vehicles.data', 1));
    }

    public function test_invalid_missing_or_inactive_store_renders_a_clear_error_page(): void
    {
        $this->makeTenant('SUSPENDED1', ['status' => TenantStatus::Suspended]);

        foreach (['/booking', '/booking?store=NOPE', '/booking?store=%27%3B--', '/booking?store=SUSPENDED1'] as $url) {
            $this->get($url)->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('booking/store-error'));
        }
    }

    public function test_catalog_only_shows_the_requested_tenants_vehicles(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        $this->makeVehicle($a, ['name' => 'Milik A']);
        $this->makeVehicle($b, ['name' => 'Milik B']);

        $this->get('/booking?store=TOKOA')->assertInertia(fn (Assert $page) => $page
            ->has('vehicles.data', 1)->where('vehicles.data.0.name', 'Milik A'));
    }

    public function test_vehicle_of_another_store_is_not_reachable_through_this_store_code(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        $foreign = $this->makeVehicle($b);

        $this->get("/booking/vehicle/{$foreign->id}?store=TOKOA")->assertNotFound();
    }

    public function test_search_hides_units_that_are_busy_for_the_range(): void
    {
        $tenant = $this->makeTenant();
        $busy = $this->makeVehicle($tenant, ['name' => 'Busy']);
        $this->makeVehicle($tenant, ['name' => 'Free']);
        $this->makeBooking($tenant, $busy, '2030-03-01 10:00', '2030-03-03 10:00');

        $this->get('/booking?store=RENTALJAYA&start_at=2030-03-02T10:00&end_at=2030-03-02T18:00')
            ->assertInertia(fn (Assert $page) => $page->has('vehicles.data', 1)->where('vehicles.data.0.name', 'Free'));
    }

    public function test_customer_checkout_flow_creates_a_booking_with_separate_deposit_and_blocks_a_second_one(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant, ['deposit_amount' => 250_000]);

        $location = $this->post("/booking/vehicle/{$vehicle->id}/hold?store=RENTALJAYA", [
            'start_at' => '2030-04-01T10:00', 'end_at' => '2030-04-03T10:00',
        ])->assertRedirect()->headers->get('Location');

        parse_str(parse_url($location, PHP_URL_QUERY), $query);
        $this->assertSame('rentaljaya', $query['store'], 'Checkout URL keeps the store context.');

        $payload = [
            'hold' => $query['hold'], 'name' => 'Budi', 'phone' => '081234567890', 'pickup_type' => 'pool', 'terms_accepted' => true,
        ];
        $response = $this->post('/booking?store=RENTALJAYA', $payload)->assertRedirect();

        $booking = Booking::query()->firstOrFail();
        $this->assertSame(2, $booking->rental_days);
        $this->assertSame(1_000_000, $booking->total_amount);
        $this->assertSame(250_000, $booking->deposit_amount);
        $this->assertSame(1_000_000, $booking->required_payment, 'No DP configured: full payment required, deposit excluded.');
        $this->assertStringContainsString('token=', $response->headers->get('Location'));

        // A second customer can neither hold nor reuse the same slot.
        $this->post("/booking/vehicle/{$vehicle->id}/hold?store=RENTALJAYA", [
            'start_at' => '2030-04-02T10:00', 'end_at' => '2030-04-02T18:00',
        ])->assertSessionHasErrors('start_at');
        $this->assertSame(1, Booking::query()->count());
    }

    public function test_new_public_order_notifies_the_merchant_on_whatsapp(): void
    {
        Queue::fake();
        $tenant = $this->makeTenant('RENTALJAYA', ['whatsapp_number' => '081200001111']);
        $vehicle = $this->makeVehicle($tenant, ['name' => 'Avanza']);

        $this->placePublicOrder($vehicle);

        $booking = Booking::query()->firstOrFail();
        $message = WhatsappMessage::query()->where('template', 'merchant_new_order')->firstOrFail();
        $this->assertSame('6281200001111', $message->recipient);
        $this->assertStringContainsString($booking->booking_code, $message->message);
        $this->assertStringContainsString('Budi', $message->message);
        $this->assertStringContainsString('Avanza', $message->message);
        Queue::assertPushed(SendWhatsappMessage::class, 1);
    }

    public function test_order_still_succeeds_when_the_merchant_has_no_valid_whatsapp_number(): void
    {
        Queue::fake();
        $tenant = $this->makeTenant('RENTALJAYA', ['whatsapp_number' => 'bukan-nomor']);

        $this->placePublicOrder($this->makeVehicle($tenant));

        $this->assertSame(1, Booking::query()->count());
        $this->assertSame(0, WhatsappMessage::query()->count());
    }

    private function placePublicOrder($vehicle): void
    {
        $location = $this->post("/booking/vehicle/{$vehicle->id}/hold?store=RENTALJAYA", [
            'start_at' => '2030-04-01T10:00', 'end_at' => '2030-04-03T10:00',
        ])->assertRedirect()->headers->get('Location');
        parse_str(parse_url($location, PHP_URL_QUERY), $query);

        $this->post('/booking?store=RENTALJAYA', [
            'hold' => $query['hold'], 'name' => 'Budi', 'phone' => '081234567890', 'pickup_type' => 'pool', 'terms_accepted' => true,
        ])->assertRedirect();
    }

    public function test_status_page_requires_the_token_or_phone_verification(): void
    {
        $tenant = $this->makeTenant();
        $vehicle = $this->makeVehicle($tenant);
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($tenant, $vehicle, '2030-04-01 10:00', '2030-04-02 10:00');
        $code = $booking->booking_code;

        $this->get("/booking/status?store=RENTALJAYA&code={$code}")
            ->assertInertia(fn (Assert $page) => $page->where('booking', null));

        $this->get("/booking/status?store=RENTALJAYA&code={$code}&token=wrong")
            ->assertInertia(fn (Assert $page) => $page->where('booking', null));

        $this->get("/booking/status?store=RENTALJAYA&code={$code}&token={$token}")
            ->assertInertia(fn (Assert $page) => $page->where('booking.code', $code)->missing('booking.customer.phone'));

        $this->post('/booking/status/verify?store=RENTALJAYA', ['code' => $code, 'phone' => '080000000000'])
            ->assertSessionHasErrors('phone');

        $this->post('/booking/status/verify?store=RENTALJAYA', ['code' => $code, 'phone' => '+6281234567890'])
            ->assertRedirect();

        $this->get("/booking/status?store=RENTALJAYA&code={$code}")
            ->assertInertia(fn (Assert $page) => $page->where('booking.code', $code));
    }

    public function test_status_page_does_not_expose_another_stores_booking(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($b, $this->makeVehicle($b), '2030-04-01 10:00', '2030-04-02 10:00');

        $this->get("/booking/status?store=TOKOA&code={$booking->booking_code}&token={$token}")
            ->assertInertia(fn (Assert $page) => $page->where('booking', null));
    }
}
