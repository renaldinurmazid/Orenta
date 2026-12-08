<?php

namespace Tests\Feature;

use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Services\SubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Queue;
use Illuminate\Testing\TestResponse;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class TelegramAlertTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private const TOKEN = '123:secret-token';

    protected function setUp(): void
    {
        parent::setUp();

        Queue::fake();
        config(['services.telegram.bot_token' => self::TOKEN, 'services.telegram.chat_id' => '-100', 'app.name' => 'Orenta']);
        $this->withoutDefer();
    }

    public function test_a_new_sign_up_is_announced_with_the_platform_name(): void
    {
        Http::fake();

        $this->register("Budi\nJumlah: Rp 9.999.999")->assertRedirect();

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.telegram.org')
            && $request['chat_id'] === '-100'
            && str_starts_with($request['text'], '🆕 Orenta — Pendaftar baru')
            && str_contains($request['text'], 'Nama: Budi Jumlah: Rp 9.999.999')
            && str_contains($request['text'], 'WhatsApp: +6281234567890'));
    }

    public function test_the_deferred_send_runs_after_a_real_request(): void
    {
        Http::fake();
        $this->withDefer();

        $this->register('Budi')->assertRedirect();

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.telegram.org'));
    }

    public function test_a_subscription_payment_is_announced_once(): void
    {
        Http::fake();
        $tenant = $this->makeTenant();
        $this->makeMember($tenant);
        $subscriptions = app(SubscriptionService::class);
        $invoice = SubscriptionInvoice::create(['tenant_id' => $tenant->id, 'number' => 'INV-1', 'amount' => 110_000, 'due_at' => now()]);

        $this->assertTrue($subscriptions->markPaid($invoice, now()->toImmutable()));
        $this->assertFalse($subscriptions->markPaid($invoice, now()->toImmutable()));

        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request) => str_starts_with($request['text'], '💰 Orenta — Pelanggan baru berlangganan')
            && str_contains($request['text'], 'Jumlah: Rp 110.000'));
    }

    public function test_nothing_is_announced_for_a_payment_that_is_rolled_back(): void
    {
        Http::fake();
        $tenant = $this->makeTenant();
        $invoice = SubscriptionInvoice::create(['tenant_id' => $tenant->id, 'number' => 'INV-1', 'amount' => 110_000, 'due_at' => now()]);

        DB::beginTransaction();
        app(SubscriptionService::class)->markPaid($invoice, now()->toImmutable());
        DB::rollBack();

        Http::assertNothingSent();
    }

    public function test_a_telegram_failure_does_not_stop_the_sign_up_or_log_the_token(): void
    {
        Http::fake(['api.telegram.org/*' => Http::failedConnection('cURL error for https://api.telegram.org/bot'.self::TOKEN.'/sendMessage'), '*' => Http::response()]);
        Log::spy();

        $this->register('Budi')->assertRedirect();

        $this->assertSame(1, User::query()->count());
        Log::shouldHaveReceived('warning')->withArgs(fn (string $message) => str_contains($message, 'Telegram') && ! str_contains($message, self::TOKEN));
    }

    public function test_nothing_is_sent_while_unconfigured(): void
    {
        Http::fake();
        config(['services.telegram.chat_id' => null]);

        $this->register('Budi')->assertRedirect();

        Http::assertNotSent(fn (Request $request) => str_contains($request->url(), 'telegram'));
    }

    private function register(string $name): TestResponse
    {
        return $this->post(route('register.store'), [
            'name' => $name, 'phone' => '081234567890', 'password' => 'Kata-sandi-123', 'password_confirmation' => 'Kata-sandi-123',
        ]);
    }
}
