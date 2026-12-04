<?php

namespace Tests\Feature\Auth;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class OnboardingTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_verified_user_without_a_store_sees_the_form()
    {
        $this->actingAs(User::factory()->create())->get(route('onboarding.create'))->assertOk();
    }

    public function test_user_who_already_has_a_store_cannot_create_a_second_one()
    {
        $owner = $this->makeMember($this->makeTenant());

        $this->actingAs($owner)->get(route('onboarding.create'))->assertRedirect(route('dashboard'));
        $this->post(route('onboarding.store'), ['business_name' => 'Lagi', 'store_code' => 'LAGI'])
            ->assertRedirect(route('dashboard'));

        $this->assertSame(1, Tenant::query()->count());
    }

    public function test_store_code_is_generated_from_the_business_name_in_lowercase()
    {
        $this->actingAs(User::factory()->create());

        $this->post(route('onboarding.store'), ['business_name' => 'Rental Maju Jaya!', 'store_code' => 'SOMETHING-ELSE'])
            ->assertSessionHasNoErrors();

        $this->assertSame('rental-maju-jaya', Tenant::query()->firstOrFail()->store_code);
    }

    public function test_business_name_must_give_a_unique_well_formed_and_not_reserved_code()
    {
        $this->makeTenant('rental-jaya');
        $this->actingAs(User::factory()->create());

        foreach (['Rental  JAYA', 'ab', '!!!', 'Admin'] as $name) {
            $this->post(route('onboarding.store'), ['business_name' => $name])
                ->assertSessionHasErrors('store_code');
        }

        $this->post(route('onboarding.store'), ['business_name' => ''])
            ->assertSessionHasErrors('business_name');

        $this->assertSame(1, Tenant::query()->count());
    }

    public function test_renaming_a_store_changes_its_code_but_other_edits_do_not()
    {
        $tenant = $this->makeTenant('custom-code', ['name' => 'Rental Jaya']);
        $this->makeTenant('toko-lain');
        $this->actingAs($this->makeMember($tenant));
        $settings = ['name' => 'Rental Jaya', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 20, 'payment_deadline_minutes' => 60];

        $this->put(route('store.update'), $settings)->assertSessionHasNoErrors();
        $this->assertSame('custom-code', $tenant->fresh()->store_code);

        $this->put(route('store.update'), [...$settings, 'name' => 'Toko Lain'])->assertSessionHasErrors('name');
        $this->assertSame('Rental Jaya', $tenant->fresh()->name);

        $this->put(route('store.update'), [...$settings, 'name' => 'Maju Bersama'])->assertSessionHasNoErrors();
        $this->assertSame('maju-bersama', $tenant->fresh()->store_code);
        $this->get('/booking?store=Maju-Bersama')->assertOk();
        $this->get('/booking?store=custom-code')->assertRedirect(url('/booking').'?store=maju-bersama');
    }

    public function test_guests_cannot_reach_onboarding()
    {
        $this->get(route('onboarding.create'))->assertRedirect(route('login'));
    }
}
