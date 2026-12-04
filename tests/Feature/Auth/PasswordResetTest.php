<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private ?string $sentTo = null;

    private ?string $sentMessage = null;

    private bool $deliveryFails = false;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.fonnte.token' => 'platform-token']);

        Http::fake(function ($request) {
            $this->sentTo = $request['target'];
            $this->sentMessage = $request['message'];

            return Http::response($this->deliveryFails ? ['status' => false, 'reason' => 'device disconnect'] : ['status' => true, 'id' => ['1']]);
        });
    }

    /** @return array{0: string, 1: string} token and phone parsed from the WhatsApp message */
    private function linkFromMessage(): array
    {
        preg_match('#/reset-password/([^?\s]+)\?phone=(\d+)#', (string) $this->sentMessage, $m);

        return [$m[1], $m[2]];
    }

    public function test_forgot_password_screen_can_be_rendered()
    {
        $this->get(route('password.request'))->assertOk();
    }

    public function test_reset_link_is_sent_over_whatsapp_not_email()
    {
        Notification::fake();
        $user = User::factory()->create(['phone' => '6281234567890']);

        $this->post(route('password.email'), ['phone' => '081234567890'])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('status');

        $this->assertSame('6281234567890', $this->sentTo);
        $this->assertStringContainsString('/reset-password/', (string) $this->sentMessage);
        Notification::assertNothingSent();
    }

    public function test_unknown_numbers_get_the_same_answer_and_no_message()
    {
        $this->post(route('password.email'), ['phone' => '081200000000'])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('status');

        $this->assertNull($this->sentTo);
    }

    public function test_invalid_numbers_are_rejected()
    {
        $this->post(route('password.email'), ['phone' => 'budi@example.com'])
            ->assertSessionHasErrors('phone');

        $this->assertNull($this->sentTo);
    }

    public function test_reset_password_screen_can_be_rendered_from_the_link()
    {
        User::factory()->create(['phone' => '6281234567890']);
        $this->post(route('password.email'), ['phone' => '6281234567890']);

        [$token, $phone] = $this->linkFromMessage();

        $this->get(route('password.reset', ['token' => $token, 'phone' => $phone]))->assertOk();
    }

    public function test_password_can_be_reset_with_the_whatsapp_link()
    {
        $user = User::factory()->create(['phone' => '6281234567890']);
        $this->post(route('password.email'), ['phone' => '6281234567890']);

        [$token, $phone] = $this->linkFromMessage();

        $this->post(route('password.update'), [
            'token' => $token,
            'phone' => $phone,
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertSessionHasNoErrors()->assertRedirect(route('login'));

        $this->post(route('login.store'), ['login' => '081234567890', 'password' => 'new-password-123']);
        $this->assertAuthenticatedAs($user);
    }

    public function test_the_link_works_only_once()
    {
        User::factory()->create(['phone' => '6281234567890']);
        $this->post(route('password.email'), ['phone' => '6281234567890']);

        [$token, $phone] = $this->linkFromMessage();
        $payload = ['token' => $token, 'phone' => $phone, 'password' => 'new-password-123', 'password_confirmation' => 'new-password-123'];

        $this->post(route('password.update'), $payload)->assertSessionHasNoErrors();
        $this->post(route('password.update'), $payload)->assertSessionHasErrors('phone');
    }

    public function test_password_cannot_be_reset_with_invalid_token(): void
    {
        $user = User::factory()->create(['phone' => '6281234567890']);

        $this->post(route('password.update'), [
            'token' => 'invalid-token',
            'phone' => $user->phone,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertSessionHasErrors('phone');
    }

    public function test_delivery_failure_is_reported()
    {
        User::factory()->create(['phone' => '6281234567890']);
        $this->deliveryFails = true;

        $this->post(route('password.email'), ['phone' => '6281234567890'])
            ->assertSessionHasErrors('phone');
    }
}
