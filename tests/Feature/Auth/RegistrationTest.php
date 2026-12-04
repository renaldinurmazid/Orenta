<?php

namespace Tests\Feature\Auth;

use App\Models\Tenant;
use App\Models\User;
use App\Services\PhoneVerificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::registration());

        config(['services.fonnte.token' => 'platform-token']);
        Http::fake(['api.fonnte.com/*' => Http::response(['status' => true, 'id' => ['1']])]);
    }

    public function test_registration_screen_can_be_rendered()
    {
        $this->get(route('register'))->assertOk();
    }

    public function test_registering_needs_only_name_phone_and_password_and_sends_an_otp()
    {
        $response = $this->post(route('register.store'), $this->payload());

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));

        $user = User::query()->where('phone', '6281234567890')->firstOrFail();
        $this->assertNull($user->email);
        $this->assertNull($user->phone_verified_at);
        $this->assertSame(0, Tenant::query()->count(), 'The store is created only after verification.');

        Http::assertSent(fn ($request) => $request['target'] === '6281234567890'
            && preg_match('/\b\d{'.PhoneVerificationService::CODE_LENGTH.'}\b/', $request['message']) === 1);
    }

    public function test_unverified_user_is_sent_to_the_verification_screen_from_the_dashboard()
    {
        $this->post(route('register.store'), $this->payload());

        $this->get(route('dashboard'))->assertRedirect(route('phone.verify'));
    }

    public function test_phone_must_be_valid_and_unique()
    {
        $this->post(route('register.store'), $this->payload());
        auth()->logout();

        foreach (['123', 'abcdef', '081234567890', '+62 812-3456-7890'] as $phone) {
            $this->post(route('register.store'), $this->payload(['phone' => $phone]))
                ->assertSessionHasErrors('phone');
        }

        $this->assertSame(1, User::query()->count());
    }

    public function test_registration_still_succeeds_when_the_otp_cannot_be_delivered()
    {
        Http::fake(['api.fonnte.com/*' => Http::response(['status' => false, 'reason' => 'device disconnect'])]);

        $this->post(route('register.store'), $this->payload())->assertRedirect();

        $this->assertAuthenticated();
        $this->assertSame(1, User::query()->count());
    }

    private function payload(array $overrides = []): array
    {
        return [
            'name' => 'Test User',
            'phone' => '081234567890',
            'password' => 'password',
            'password_confirmation' => 'password',
            ...$overrides,
        ];
    }
}
