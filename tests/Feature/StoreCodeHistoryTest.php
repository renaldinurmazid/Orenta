<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\TenantStoreCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class StoreCodeHistoryTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo($this->at('2030-01-01 00:00:00'));
    }

    public function test_every_earlier_code_redirects_to_the_current_one_keeping_the_query(): void
    {
        $tenant = $this->makeTenant('toko-satu');
        $tenant->update(['store_code' => 'toko-dua']);
        $tenant->update(['store_code' => 'toko-tiga']);

        foreach (['TOKO-SATU', 'toko-dua'] as $old) {
            $this->get("/booking/status?store={$old}&code=SR-ABC123")
                ->assertStatus(302)
                ->assertRedirect(url('/booking/status').'?store=toko-tiga&code=SR-ABC123');
        }
    }

    public function test_a_form_sent_to_an_old_code_keeps_its_method(): void
    {
        $this->makeTenant('toko-satu')->update(['store_code' => 'toko-dua']);

        $this->post('/booking/status/verify?store=toko-satu', ['code' => 'SR-ABC123', 'phone' => '0812'])
            ->assertStatus(307)
            ->assertRedirect(url('/booking/status/verify').'?store=toko-dua');
    }

    public function test_an_earlier_code_cannot_be_taken_by_another_store(): void
    {
        $this->makeTenant('toko-satu')->update(['store_code' => 'toko-dua']);
        $other = $this->makeTenant('toko-lain');
        $settings = ['name' => 'Toko Satu', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 20, 'payment_deadline_minutes' => 60];

        $this->actingAs(User::factory()->create())
            ->post(route('onboarding.store'), ['business_name' => 'Toko Satu'])
            ->assertSessionHasErrors('store_code');

        $this->actingAs($this->makeMember($other))->put(route('store.update'), $settings)
            ->assertSessionHasErrors('name');

        Sanctum::actingAs($this->makeAdmin(), guard: 'admin');
        $this->patchJson(route('api.admin.tenants.update', $other), ['status' => 'active', 'store_code' => 'toko-satu'])
            ->assertJsonValidationErrors('store_code');

        $this->assertSame('toko-lain', $other->fresh()->store_code);
    }

    public function test_a_store_can_take_its_own_earlier_code_back(): void
    {
        $tenant = $this->makeTenant('toko-satu', ['name' => 'Toko Dua']);
        $tenant->update(['store_code' => 'toko-dua']);

        $this->actingAs($this->makeMember($tenant))->put(route('store.update'), [
            'name' => 'Toko Satu', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 20, 'payment_deadline_minutes' => 60,
        ])->assertSessionHasNoErrors();

        $this->assertSame(['toko-dua'], TenantStoreCode::query()->pluck('code')->all());
        $this->get('/booking?store=toko-satu')->assertOk();
        $this->get('/booking?store=toko-dua')->assertRedirect(url('/booking').'?store=toko-satu');
    }

    public function test_a_signed_invoice_link_survives_a_rename(): void
    {
        [$tenant, $link] = $this->invoiceLink();
        $tenant->update(['store_code' => 'toko-baru']);

        $location = $this->get($link)->assertRedirect()->headers->get('Location');

        $this->assertStringContainsString('store=toko-baru', $location);
        $this->get($location)->assertOk();

        // The original expiry is carried over, not extended.
        $this->travel(2)->days();
        $this->get($location)->assertForbidden();
    }

    public function test_a_rename_never_makes_a_tampered_or_expired_invoice_link_valid(): void
    {
        [$tenant, $link] = $this->invoiceLink();
        $tenant->update(['store_code' => 'toko-baru']);

        $tampered = preg_replace('/code=[^&]+/', 'code=SR-OTHER', $link);
        $this->get($this->get($tampered)->headers->get('Location'))->assertForbidden();

        $this->travel(2)->days();
        $this->get($this->get($link)->headers->get('Location'))->assertForbidden();
    }

    /**
     * @return array{Tenant, string}
     */
    private function invoiceLink(): array
    {
        $tenant = $this->makeTenant('toko-lama');
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-02-01 10:00', '2030-02-02 10:00');

        return [$tenant, URL::temporarySignedRoute('booking.invoice', now()->addDay(), ['store' => 'toko-lama', 'code' => $booking->booking_code])];
    }
}
