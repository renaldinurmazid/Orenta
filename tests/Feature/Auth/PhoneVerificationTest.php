<?php

namespace Tests\Feature\Auth;

use App\Enums\MemberRole;
use App\Models\PhoneVerification;
use App\Models\Tenant;
use App\Models\User;
use App\Services\PhoneVerificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PhoneVerificationTest extends TestCase
{
    use RefreshDatabase;

    private ?string $sentCode = null;

    private bool $deliveryFails = false;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.fonnte.token' => 'platform-token']);

        Http::fake(function ($request) {
            preg_match('/\b(\d{6})\b/', $request['message'], $m);
            $this->sentCode = $m[1] ?? null;

            return Http::response($this->deliveryFails ? ['status' => false, 'reason' => 'device disconnect'] : ['status' => true, 'id' => ['1']]);
        });
    }

    public function test_verification_screen_needs_login_and_an_unverified_phone()
    {
        $this->get(route('phone.verify'))->assertRedirect(route('login'));

        $verified = User::factory()->create();
        $this->actingAs($verified)->get(route('phone.verify'))->assertRedirect(route('onboarding.create'));

        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->get(route('phone.verify'))->assertOk();
    }

    public function test_correct_code_verifies_the_phone_and_leads_to_onboarding()
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->post(route('phone.verify.resend'))->assertSessionHasNoErrors();

        $this->post(route('phone.verify.store'), ['code' => $this->sentCode])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('onboarding.create'));

        $this->assertTrue($user->fresh()->hasVerifiedPhone());
        $this->assertSame(0, PhoneVerification::query()->count());
    }

    public function test_the_code_is_not_stored_in_plain_text()
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->post(route('phone.verify.resend'));

        $this->assertNotSame($this->sentCode, PhoneVerification::query()->firstOrFail()->code_hash);
    }

    public function test_wrong_code_is_rejected_and_locks_after_too_many_attempts()
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->post(route('phone.verify.resend'));
        $wrong = $this->sentCode === '000000' ? '111111' : '000000';

        for ($i = 0; $i < PhoneVerificationService::MAX_ATTEMPTS; $i++) {
            $this->post(route('phone.verify.store'), ['code' => $wrong])->assertSessionHasErrors('code');
        }

        // Even the right code no longer works once the attempts are used up.
        $this->post(route('phone.verify.store'), ['code' => $this->sentCode])->assertSessionHasErrors('code');
        $this->assertFalse($user->fresh()->hasVerifiedPhone());
    }

    public function test_expired_code_is_rejected()
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->post(route('phone.verify.resend'));

        $this->travel(PhoneVerificationService::TTL_MINUTES + 1)->minutes();

        $this->post(route('phone.verify.store'), ['code' => $this->sentCode])->assertSessionHasErrors('code');
        $this->assertFalse($user->fresh()->hasVerifiedPhone());
    }

    public function test_resend_is_throttled_and_replaces_the_old_code()
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user)->post(route('phone.verify.resend'))->assertSessionHasNoErrors();
        $first = $this->sentCode;

        $this->post(route('phone.verify.resend'))->assertSessionHasErrors('code');

        $this->travel(PhoneVerificationService::RESEND_AFTER_SECONDS + 1)->seconds();
        $this->post(route('phone.verify.resend'))->assertSessionHasNoErrors();

        if ($first !== $this->sentCode) {
            $this->post(route('phone.verify.store'), ['code' => $first])->assertSessionHasErrors('code');
        }

        $this->post(route('phone.verify.store'), ['code' => $this->sentCode])->assertSessionHasNoErrors();
    }

    public function test_a_failed_delivery_can_be_retried_immediately()
    {
        $this->deliveryFails = true;
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->post(route('phone.verify.resend'))->assertSessionHasErrors('code');
        $this->assertSame(0, app(PhoneVerificationService::class)->secondsUntilResend($user));
    }

    public function test_a_mistyped_number_can_be_changed_before_verification()
    {
        $user = User::factory()->unverified()->create(['phone' => '6281111111111']);
        $other = User::factory()->create(['phone' => '6282222222222']);

        $this->actingAs($user)->patch(route('phone.verify.update'), ['phone' => '082222222222'])->assertSessionHasErrors('phone');

        $this->patch(route('phone.verify.update'), ['phone' => '083333333333'])->assertSessionHasNoErrors();
        $this->assertSame('6283333333333', $user->fresh()->phone);
        $this->assertNotNull($this->sentCode);

        $this->actingAs($other)->patch(route('phone.verify.update'), ['phone' => '084444444444'])->assertForbidden();
    }

    public function test_unverified_users_cannot_use_the_merchant_or_admin_areas()
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('phone.verify'));
        $this->get(route('onboarding.create'))->assertRedirect(route('phone.verify'));
    }

    public function test_complete_flow_register_verify_create_store_dashboard()
    {
        $this->post(route('register.store'), [
            'name' => 'Budi', 'phone' => '081234567890', 'password' => 'password', 'password_confirmation' => 'password',
        ]);
        $this->assertNotNull($this->sentCode);

        $this->post(route('phone.verify.store'), ['code' => $this->sentCode])->assertRedirect(route('onboarding.create'));
        $this->get(route('dashboard'))->assertRedirect(route('onboarding.create'));

        $this->post(route('onboarding.store'), ['business_name' => 'Rental Jaya', 'store_code' => 'rental-jaya'])
            ->assertRedirect(route('dashboard'));

        $tenant = Tenant::query()->where('store_code', 'rental-jaya')->firstOrFail();
        $this->assertSame('Rental Jaya', $tenant->name);
        $this->assertSame('6281234567890', $tenant->whatsapp_number);
        $this->assertSame(MemberRole::Owner, $tenant->members()->firstOrFail()->role);

        $this->get(route('dashboard'))->assertOk();
        $this->get(route('onboarding.create'))->assertRedirect(route('dashboard'));
    }
}
