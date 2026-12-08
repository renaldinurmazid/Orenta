<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\MemberRole;
use App\Models\Addon;
use App\Models\Booking;
use App\Models\Expense;
use App\Models\Inspection;
use App\Models\MaintenanceRecord;
use App\Models\Payment;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class MerchantFlowTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        Storage::fake('public');
        $this->travelTo($this->at('2030-01-01 00:00:00'));
    }

    public function test_every_merchant_page_renders(): void
    {
        $tenant = $this->makeTenant(attributes: ['timezone' => 'Asia/Jakarta']);
        $owner = $this->makeMember($tenant);
        $vehicle = $this->makeVehicle($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $vehicle, '2030-01-05 10:00', '2030-01-06 10:00');
        $this->actingAs($owner);

        $pages = [
            [route('dashboard'), 'dashboard'],
            [route('calendar', ['from' => '2030-01-01', 'days' => 14]), 'calendar'],
            [route('vehicles.index'), 'vehicles/index'],
            [route('vehicles.create'), 'vehicles/form'],
            [route('vehicles.edit', $vehicle), 'vehicles/form'],
            [route('bookings.index', ['status' => 'awaiting_payment', 'q' => 'Budi']), 'bookings/index'],
            [route('bookings.create'), 'bookings/create'],
            [route('bookings.create', ['start_at' => '2030-02-01T10:00', 'end_at' => '2030-02-02T10:00', 'vehicle_id' => $vehicle->id]), 'bookings/create'],
            [route('bookings.show', $booking), 'bookings/show'],
            [route('bookings.invoice', $booking), 'invoice'],
            [route('finance', ['month' => '2030-01']), 'finance'],
            [route('maintenance.index'), 'maintenance'],
            [route('addons.index'), 'addons'],
            [route('payment-methods.index'), 'payment-methods'],
            [route('store.edit'), 'store-settings'],
        ];

        foreach ($pages as [$url, $component]) {
            $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_sidebar_data_is_shared_on_settings_pages_too(): void
    {
        $owner = $this->makeMember($this->makeTenant());

        $this->actingAs($owner)->get(route('profile.edit'))->assertInertia(fn (Assert $page) => $page
            ->where('merchant.role', 'owner')
            ->where('merchant.can_manage', true));

        $this->actingAs(User::factory()->create())->get(route('profile.edit'))
            ->assertInertia(fn (Assert $page) => $page->where('merchant', null));
    }

    public function test_vehicle_list_can_be_searched_and_filtered_within_the_own_store_only(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $this->makeVehicle($tenant, ['name' => 'Toyota Avanza', 'brand' => 'Toyota', 'registration_number' => 'B 1 AAA', 'category' => 'MPV', 'transmission' => 'manual']);
        $this->makeVehicle($tenant, ['name' => 'Honda Brio', 'brand' => 'Honda', 'registration_number' => 'B 2 BBB', 'category' => 'Hatchback', 'fuel_type' => 'electric', 'status' => 'inactive']);
        $this->makeVehicle($this->makeTenant('TOKOLAIN'), ['name' => 'Toyota Rush', 'registration_number' => 'B 3 CCC']);

        $names = fn (array $query) => $this->actingAs($owner)->get(route('vehicles.index', $query))
            ->viewData('page')['props']['vehicles']['data'];

        $this->assertCount(2, $names([]));
        $this->assertSame(['Toyota Avanza'], array_column($names(['q' => 'toyota']), 'name'));
        $this->assertSame(['Honda Brio'], array_column($names(['q' => 'b 2 bbb']), 'name'));
        $this->assertSame(['Honda Brio'], array_column($names(['status' => 'inactive']), 'name'));
        $this->assertSame(['Toyota Avanza'], array_column($names(['category' => 'MPV']), 'name'));
        $this->assertSame(['Toyota Avanza'], array_column($names(['transmission' => 'manual']), 'name'));
        $this->assertSame(['Honda Brio'], array_column($names(['fuel_type' => 'electric']), 'name'));
        $this->assertSame([], $names(['q' => 'tidak ada']));
        $this->assertCount(2, $names(['status' => 'bogus', 'fuel_type' => 'bogus']), 'Unknown filter values are ignored.');
    }

    public function test_calendar_shows_bookings_maintenance_and_holds_per_vehicle(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $vehicle = $this->makeVehicle($tenant);
        $this->makeBooking($tenant, $vehicle, '2030-01-05 10:00', '2030-01-06 10:00');
        MaintenanceRecord::create(['tenant_id' => $tenant->id, 'vehicle_id' => $vehicle->id, 'maintenance_type' => 'service', 'starts_at' => $this->at('2030-01-10 08:00'), 'ends_at' => $this->at('2030-01-11 08:00'), 'status' => 'scheduled']);

        $this->actingAs($owner)->get(route('calendar', ['from' => '2030-01-01', 'days' => 14]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('rows', 1)
                ->has('rows.0.items', 2)
                ->where('rows.0.items.0.tone', 'pending')
                ->where('rows.0.items.1.tone', 'blocked'));
    }

    public function test_vehicle_list_is_paginated_five_per_page(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        foreach (range(1, 7) as $n) {
            $this->makeVehicle($tenant, ['name' => sprintf('Unit %02d', $n)]);
        }

        $this->actingAs($owner)->get(route('vehicles.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('vehicles.data', 5)
                ->where('vehicles.total', 7)
                ->where('total', 7));

        $this->get(route('vehicles.index', ['page' => 2, 'q' => 'unit']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('vehicles.data', 2)
                ->where('vehicles.data.0.name', 'Unit 06'));
    }

    public function test_calendar_opens_as_a_month_grid_covering_whole_weeks(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-01-05 10:00', '2030-01-06 10:00');

        // January 2030 starts on a Tuesday, so the grid starts on Monday 31 Dec and spans 5 weeks.
        $this->actingAs($owner)->get(route('calendar', ['month' => '2030-01']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('range.view', 'month')
                ->where('range.month', '2030-01')
                ->where('range.from', '2029-12-31')
                ->where('range.days', 35)
                ->where('range.prev_month', '2029-12')
                ->where('range.next_month', '2030-02')
                ->has('rows.0.items', 1));

        $this->get(route('calendar', ['month' => 'bogus']))->assertSessionHasErrors('month');
    }

    public function test_owner_manages_vehicles_and_staff_cannot(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);

        $payload = [
            'name' => 'Brio', 'registration_number' => 'b 9999 xx', 'transmission' => 'automatic', 'fuel_type' => 'petrol',
            'seats' => 5, 'price_per_day' => 350000, 'buffer_minutes' => 60, 'status' => 'active', 'features' => ['AC'],
        ];

        $this->actingAs($owner)->post(route('vehicles.store'), $payload)->assertRedirect();
        $vehicle = Vehicle::query()->firstOrFail();
        $this->assertSame('B 9999 XX', $vehicle->registration_number);
        $this->assertSame($tenant->id, $vehicle->tenant_id);

        // Registration numbers are unique per tenant only.
        $this->post(route('vehicles.store'), $payload)->assertSessionHasErrors('registration_number');
        $other = $this->makeTenant('TOKOB');
        $this->makeVehicle($other, ['registration_number' => 'D 1 AA']);
        $this->put(route('vehicles.update', $vehicle), [...$payload, 'registration_number' => 'D 1 AA'])->assertSessionHasNoErrors();

        $photo = UploadedFile::fake()->image('front.jpg');
        $this->post(route('vehicles.photos.store', $vehicle), ['photos' => [$photo]])->assertRedirect();
        $this->assertSame(1, $vehicle->photos()->count());
        Storage::disk('public')->assertExists($vehicle->photos()->firstOrFail()->storage_key);

        $this->makeBooking($tenant, $vehicle, '2030-04-01 10:00', '2030-04-02 10:00');
        $this->delete(route('vehicles.destroy', $vehicle))->assertRedirect();
        $this->assertSame('inactive', $vehicle->fresh()->status->value, 'A vehicle with history is deactivated, not deleted.');

        $staff = $this->makeMember($tenant, MemberRole::Staff);
        $this->actingAs($staff)->post(route('vehicles.store'), $payload)->assertForbidden();
    }

    public function test_manual_booking_blocks_conflicts_and_records_initial_payment(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $owner = $this->makeMember($tenant);
        $vehicle = $this->makeVehicle($tenant);
        $addon = Addon::create(['tenant_id' => $tenant->id, 'name' => 'Kursi bayi', 'price' => 50_000, 'pricing_type' => 'per_day', 'is_active' => true]);

        $payload = [
            'vehicle_id' => $vehicle->id, 'start_at' => '2030-03-01T10:00', 'end_at' => '2030-03-03T10:00',
            'name' => 'Siti', 'phone' => '081355550000', 'pickup_type' => 'pool',
            'addons' => [$addon->id => 1], 'discount' => 10_000, 'initial_payment' => 1_090_000, 'payment_method' => 'cash',
        ];

        $this->actingAs($owner)->post(route('bookings.store'), $payload)->assertRedirect();

        $booking = Booking::query()->firstOrFail();
        $this->assertSame(1_090_000, $booking->total_amount, '2 days x 500k + 2 days x 50k add-on - 10k discount');
        $this->assertSame(BookingStatus::Confirmed, $booking->status, 'Fully paid and no KYC required: confirmed automatically.');
        $this->assertSame('paid', $booking->invoice()->value('status'));

        $this->post(route('bookings.store'), [...$payload, 'phone' => '081399990000', 'initial_payment' => null])
            ->assertSessionHasErrors('vehicle_id');
        $this->assertSame(1, Booking::query()->count());
    }

    public function test_staff_can_progress_a_booking_through_pickup_return_and_deposit(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $staff = $this->makeMember($tenant, MemberRole::Staff);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-01-01 02:00', '2030-01-02 02:00');
        $this->actingAs($staff);

        $this->post(route('payments.store', $booking), ['amount' => $booking->total_amount, 'method' => 'transfer'])->assertRedirect();
        $this->assertSame(BookingStatus::Confirmed, $booking->fresh()->status);

        $this->post(route('deposits.receive', $booking))->assertRedirect();

        $inspection = [
            'phase' => 'pickup', 'odometer' => 12000, 'fuel_level' => 80, 'accessories' => ['Ban serep', 'STNK'],
            'signed_by_name' => 'Budi', 'agree' => true, 'photos' => [UploadedFile::fake()->image('car.jpg')],
        ];
        $this->post(route('inspections.store', $booking), $inspection)->assertSessionHasNoErrors();
        $this->post(route('inspections.store', $booking), [...$inspection, 'agree' => false])->assertSessionHasErrors('agree');
        $this->assertSame(1, Inspection::query()->count());

        $this->patch(route('bookings.status', $booking), ['action' => 'start'])->assertSessionHasNoErrors();
        $this->assertSame(BookingStatus::InProgress, $booking->fresh()->status);

        $this->post(route('inspections.store', $booking), [...$inspection, 'phase' => 'return', 'odometer' => 12300, 'damage_notes' => 'Goresan bumper', 'damage_cost_estimate' => 150000, 'photos' => []])
            ->assertSessionHasNoErrors();

        $this->patch(route('bookings.status', $booking), ['action' => 'complete']);
        $this->assertSame(BookingStatus::AwaitingDepositRefund, $booking->fresh()->status);

        $this->post(route('deposits.settle', $booking), ['deducted_amount' => 150000, 'note' => 'Goresan bumper'])->assertSessionHasNoErrors();
        $this->assertSame(BookingStatus::Completed, $booking->fresh()->status);

        $photo = Inspection::query()->firstOrFail()->photos()->firstOrFail();
        $this->get(route('inspections.photo', $photo))->assertOk();
    }

    public function test_invalid_status_action_is_rejected(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');

        $this->actingAs($owner)->patch(route('bookings.status', $booking), ['action' => 'start'])->assertSessionHasErrors('status');
        $this->patch(route('bookings.status', $booking), ['action' => 'explode'])->assertSessionHasErrors('action');
        $this->assertSame(BookingStatus::AwaitingPayment, $booking->fresh()->status);
    }

    public function test_owner_can_upload_replace_and_remove_the_store_logo(): void
    {
        Storage::fake('public');
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $payload = ['name' => 'Rental Jaya', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 15, 'payment_deadline_minutes' => 120];

        $this->actingAs($owner)->put(route('store.update'), [...$payload, 'logo' => UploadedFile::fake()->image('logo.png', 200, 200)])
            ->assertSessionHasNoErrors();
        $first = $tenant->fresh()->logo_path;
        $this->assertStringStartsWith("tenants/{$tenant->id}/logo/", $first);
        Storage::disk('public')->assertExists($first);

        $this->put(route('store.update'), [...$payload, 'logo' => UploadedFile::fake()->image('baru.jpg')])->assertSessionHasNoErrors();
        $second = $tenant->fresh()->logo_path;
        $this->assertNotSame($first, $second);
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->put(route('store.update'), $payload)->assertSessionHasNoErrors();
        $this->assertSame($second, $tenant->fresh()->logo_path, 'Saving without a file keeps the logo.');

        $this->put(route('store.update'), [...$payload, 'remove_logo' => true])->assertSessionHasNoErrors();
        $this->assertNull($tenant->fresh()->logo_path);
        Storage::disk('public')->assertMissing($second);
    }

    public function test_store_logo_must_be_a_small_raster_image(): void
    {
        Storage::fake('public');
        $owner = $this->makeMember($this->makeTenant());
        $payload = ['name' => 'Rental Jaya', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 15, 'payment_deadline_minutes' => 120];

        $this->actingAs($owner);
        $this->put(route('store.update'), [...$payload, 'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml')])->assertSessionHasErrors('logo');
        $this->put(route('store.update'), [...$payload, 'logo' => UploadedFile::fake()->create('logo.pdf', 10, 'application/pdf')])->assertSessionHasErrors('logo');
        $this->put(route('store.update'), [...$payload, 'logo' => UploadedFile::fake()->image('besar.png')->size(3000)])->assertSessionHasErrors('logo');
    }

    public function test_customer_payment_proof_is_confirmed_by_staff_and_proof_stays_private(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');

        $this->post("/booking/status/payment?store=RENTALJAYA&code={$booking->booking_code}&token={$token}", [
            'amount' => $booking->total_amount, 'method' => 'transfer', 'proof' => UploadedFile::fake()->image('bukti.jpg'),
        ])->assertSessionHasNoErrors();

        $payment = Payment::query()->firstOrFail();
        $this->assertSame('pending', $payment->status->value);
        $this->assertStringStartsWith("tenants/{$tenant->id}/payment-proofs/", $payment->proof_key);

        $this->get(route('payments.proof', $payment))->assertRedirect(route('login'));
        $other = $this->makeMember($this->makeTenant('TOKOB'));
        $this->actingAs($other)->get(route('payments.proof', $payment))->assertNotFound();

        $this->actingAs($owner)->get(route('payments.proof', $payment))->assertOk();
        $this->post(route('payments.confirm', $payment))->assertSessionHasNoErrors();
        $this->assertSame(BookingStatus::Confirmed, $booking->fresh()->status);
    }

    public function test_finance_report_separates_revenue_cash_expenses_and_deposits(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant, ['deposit_amount' => 300_000]), '2030-01-10 10:00', '2030-01-11 10:00');
        $this->actingAs($owner);

        $this->post(route('payments.store', $booking), ['amount' => 200_000, 'method' => 'cash']);
        $this->post(route('deposits.receive', $booking));
        $this->post(route('expenses.store'), ['category' => 'fuel', 'amount' => 50_000, 'occurred_at' => '2030-01-01']);

        $this->get(route('finance', ['month' => '2030-01']))->assertInertia(fn (Assert $page) => $page
            ->where('summary.omzet', 0)
            ->where('summary.cash_in', 200_000)
            ->where('summary.expenses', 50_000)
            ->where('summary.cash_flow', 150_000)
            ->where('summary.receivable', 300_000)
            ->where('summary.deposits_held', 300_000));

        $this->assertSame(1, Expense::query()->count());
    }

    public function test_maintenance_block_cannot_overlap_a_booking_and_then_blocks_the_portal(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $vehicle = $this->makeVehicle($tenant);
        $this->makeBooking($tenant, $vehicle, '2030-05-01 10:00', '2030-05-03 10:00');

        $this->actingAs($owner)->post(route('maintenance.store'), [
            'vehicle_id' => $vehicle->id, 'maintenance_type' => 'service', 'starts_at' => '2030-05-02T08:00', 'ends_at' => '2030-05-02T18:00',
        ])->assertSessionHasErrors('starts_at');

        $this->post(route('maintenance.store'), [
            'vehicle_id' => $vehicle->id, 'maintenance_type' => 'service', 'starts_at' => '2030-06-02T08:00', 'ends_at' => '2030-06-02T18:00',
        ])->assertSessionHasNoErrors();

        $this->get('/booking?store=RENTALJAYA&start_at=2030-06-02T10:00&end_at=2030-06-02T12:00')
            ->assertInertia(fn (Assert $page) => $page->has('vehicles.data', 0));

        $record = MaintenanceRecord::query()->firstOrFail();
        $this->patch(route('maintenance.update', $record), ['status' => 'done'])->assertRedirect();
        $this->get('/booking?store=RENTALJAYA&start_at=2030-06-02T10:00&end_at=2030-06-02T12:00')
            ->assertInertia(fn (Assert $page) => $page->has('vehicles.data', 1));
    }

    public function test_settings_addons_and_super_admin_tenant_controls(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);

        $this->actingAs($owner)->put(route('store.update'), [
            'name' => 'Rental Baru', 'timezone' => 'Asia/Makassar', 'hold_minutes' => 20, 'payment_deadline_minutes' => 60,
            'dp_percent' => 30, 'kyc_required' => false, 'whatsapp_number' => '628111222333', 'store_code' => 'HACKED',
        ])->assertSessionHasNoErrors();
        $tenant->refresh();
        $this->assertSame('Rental Baru', $tenant->name);
        $this->assertSame('rental-baru', $tenant->store_code, 'The store code follows the new name, not the submitted value.');

        $this->post(route('addons.store'), ['name' => 'Kursi bayi', 'price' => 50000, 'pricing_type' => 'per_day'])->assertSessionHasNoErrors();
        $addon = Addon::query()->firstOrFail();
        $this->put(route('addons.update', $addon), ['name' => 'Kursi bayi', 'price' => 50000, 'pricing_type' => 'per_day', 'is_active' => false]);
        $this->assertFalse($addon->fresh()->is_active);

        $admin = $this->makeAdmin();
        $this->makeTenant('TOKOB');
        Sanctum::actingAs($admin, guard: 'admin');
        $this->patchJson(route('api.admin.tenants.update', $tenant), ['status' => 'suspended', 'store_code' => 'newcode'])->assertOk();
        $this->assertSame('newcode', $tenant->fresh()->store_code);
        $this->patchJson(route('api.admin.tenants.update', $tenant), ['status' => 'active', 'store_code' => 'TOKOB'])->assertJsonValidationErrors('store_code');

        $this->get('/booking?store=NEWCODE')->assertNotFound();
        $this->get('/booking?store=RENTALJAYA')->assertRedirect(url('/booking').'?store=newcode');
    }
}
