<?php

namespace Tests\Feature;

use App\Enums\MemberRole;
use App\Enums\ReviewStatus;
use App\Models\CustomerDocument;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class MerchantIsolationTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_merchant_cannot_read_or_change_another_tenants_data(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        $ownerA = $this->makeMember($a);
        $vehicleB = $this->makeVehicle($b);
        ['booking' => $bookingB] = $this->makeBooking($b, $vehicleB, '2030-04-01 10:00', '2030-04-02 10:00');

        $this->actingAs($ownerA)->get(route('bookings.show', $bookingB))->assertNotFound();
        $this->actingAs($ownerA)->patch(route('bookings.status', $bookingB), ['action' => 'cancel'])->assertNotFound();
        $this->actingAs($ownerA)->get(route('vehicles.edit', $vehicleB))->assertNotFound();
        $this->actingAs($ownerA)->put(route('vehicles.update', $vehicleB), ['name' => 'Hacked'])->assertNotFound();
        $this->actingAs($ownerA)->post(route('payments.store', $bookingB), ['amount' => 1000, 'method' => 'cash'])->assertNotFound();
        $this->assertNotSame('Hacked', $vehicleB->fresh()->name);
    }

    public function test_merchant_cannot_assign_a_booking_to_another_tenants_vehicle(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        $ownerA = $this->makeMember($a);
        ['booking' => $bookingA] = $this->makeBooking($a, $this->makeVehicle($a), '2030-04-01 10:00', '2030-04-02 10:00');
        $foreign = $this->makeVehicle($b);

        $this->actingAs($ownerA)->post(route('bookings.assign-vehicle', $bookingA), ['vehicle_id' => $foreign->id])
            ->assertSessionHasErrors('vehicle_id');
        $this->assertNotSame($foreign->id, $bookingA->fresh()->vehicle_id);
    }

    public function test_user_without_membership_is_sent_to_create_a_store(): void
    {
        $this->actingAs(User::factory()->create())->get(route('dashboard'))->assertRedirect(route('onboarding.create'));
    }

    public function test_staff_cannot_use_owner_only_areas(): void
    {
        $tenant = $this->makeTenant();
        $staff = $this->makeMember($tenant, MemberRole::Staff);

        $this->actingAs($staff)->get(route('dashboard'))->assertOk();
        $this->actingAs($staff)->get(route('finance'))->assertForbidden();
        $this->actingAs($staff)->get(route('store.edit'))->assertForbidden();
        $this->actingAs($staff)->get(route('vehicles.create'))->assertForbidden();
    }

    public function test_suspended_tenant_is_locked_out_of_the_dashboard(): void
    {
        $tenant = $this->makeTenant(attributes: ['status' => 'suspended']);

        $this->actingAs($this->makeMember($tenant))->get(route('dashboard'))->assertForbidden();
    }

    public function test_super_admin_routes_are_closed_to_merchants(): void
    {
        $owner = $this->makeMember($this->makeTenant());

        $this->actingAs($owner)->getJson(route('api.admin.tenants.index'))->assertUnauthorized();

        Sanctum::actingAs($this->makeAdmin(), guard: 'admin');
        $this->getJson(route('api.admin.tenants.index'))->assertOk();
    }

    public function test_kyc_documents_are_private_and_tenant_scoped(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($a, $this->makeVehicle($a), '2030-04-01 10:00', '2030-04-02 10:00');

        $this->post("/booking/status/documents?store=TOKOA&code={$booking->booking_code}&token={$token}", [
            'consent' => true,
            'ktp' => UploadedFile::fake()->image('ktp.jpg'),
        ])->assertRedirect();

        $document = CustomerDocument::query()->withoutGlobalScopes()->firstOrFail();
        $this->assertSame(ReviewStatus::Pending, $document->review_status);
        $this->assertStringStartsWith("tenants/{$a->id}/kyc/", $document->storage_key);
        Storage::disk('local')->assertExists($document->storage_key);
        $this->assertEmpty(Storage::disk('public')->allFiles(), 'KYC must never be written to the public disk.');

        $this->get(route('documents.show', $document))->assertRedirect(route('login'));
        $this->actingAs($this->makeMember($b))->get(route('documents.show', $document))->assertNotFound();
        $this->actingAs($this->makeMember($a))->get(route('documents.show', $document))->assertOk();
    }

    public function test_document_upload_without_a_valid_token_is_refused_and_rejects_bad_files(): void
    {
        Storage::fake('local');

        $tenant = $this->makeTenant();
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');
        $url = "/booking/status/documents?store=RENTALJAYA&code={$booking->booking_code}";

        $this->post($url.'&token=bad', ['consent' => true, 'ktp' => UploadedFile::fake()->image('a.jpg')])->assertForbidden();
        $this->post($url.'&token='.$token, ['consent' => true, 'ktp' => UploadedFile::fake()->create('virus.php', 10, 'text/x-php')])
            ->assertSessionHasErrors('ktp');
        $this->post($url.'&token='.$token, ['ktp' => UploadedFile::fake()->image('a.jpg')])->assertSessionHasErrors('consent');
        $this->assertSame(0, CustomerDocument::query()->withoutGlobalScopes()->count());
    }
}
