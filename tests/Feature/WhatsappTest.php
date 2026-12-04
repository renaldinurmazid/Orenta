<?php

namespace Tests\Feature;

use App\Enums\MessageStatus;
use App\Exceptions\FonnteException;
use App\Jobs\SendWhatsappMessage;
use App\Models\AuditLog;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use App\Services\Whatsapp\FonnteClient;
use App\Services\Whatsapp\WhatsappService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use InvalidArgumentException;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class WhatsappTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private const URL = 'https://api.fonnte.com/send';

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.fonnte.token' => 'platform-token']);
    }

    private function vars(): array
    {
        return ['store' => 'Rental Jaya'];
    }

    private function runJob(WhatsappMessage $message): void
    {
        (new SendWhatsappMessage($message->id))->handle(app(FonnteClient::class));
    }

    public function test_phone_numbers_are_normalized_to_62_format(): void
    {
        foreach (['08123456789', '+62 812-3456-789', '628123456789', '8123456789'] as $raw) {
            $this->assertSame('628123456789', WhatsappService::normalizePhone($raw), $raw);
        }

        foreach (['', 'abc', '0812', '12345678901234567890'] as $bad) {
            $this->assertNull(WhatsappService::normalizePhone($bad), $bad);
        }
    }

    public function test_send_stores_the_message_and_queues_one_job(): void
    {
        Queue::fake();
        $tenant = $this->makeTenant();

        $message = app(WhatsappService::class)->send($tenant, '0812-3456-789', 'test', $this->vars(), 'event:1');

        $this->assertSame(MessageStatus::Queued, $message->status);
        $this->assertSame('628123456789', $message->recipient);
        $this->assertSame($tenant->id, $message->tenant_id);
        $this->assertStringContainsString('Rental Jaya', $message->message);
        Queue::assertPushed(SendWhatsappMessage::class, fn ($job) => $job->messageId === $message->id);
    }

    public function test_same_idempotency_key_never_queues_a_second_message(): void
    {
        Queue::fake();
        $tenant = $this->makeTenant();
        $service = app(WhatsappService::class);

        $first = $service->send($tenant, '08123456789', 'test', $this->vars(), 'booking:1:created');
        $second = $service->send($tenant, '08123456789', 'test', $this->vars(), 'booking:1:created');
        $other = $service->send($this->makeTenant('TOKOB'), '08123456789', 'test', $this->vars(), 'booking:1:created');

        $this->assertSame($first->id, $second->id);
        $this->assertNotSame($first->id, $other->id, 'Keys are scoped per tenant.');
        $this->assertSame(2, WhatsappMessage::query()->withoutGlobalScopes()->count());
        Queue::assertPushed(SendWhatsappMessage::class, 2);
    }

    public function test_unknown_template_missing_variable_and_bad_number_are_rejected_before_queueing(): void
    {
        Queue::fake();
        $tenant = $this->makeTenant();
        $service = app(WhatsappService::class);

        foreach ([
            fn () => $service->send($tenant, '08123456789', 'nope', [], 'k1'),
            fn () => $service->send($tenant, '08123456789', 'booking_created', ['name' => 'Budi'], 'k2'),
            fn () => $service->send($tenant, '123', 'test', $this->vars(), 'k3'),
        ] as $call) {
            try {
                $call();
                $this->fail('Expected InvalidArgumentException');
            } catch (InvalidArgumentException) {
                // expected
            }
        }

        $this->assertSame(0, WhatsappMessage::query()->withoutGlobalScopes()->count());
        Queue::assertNothingPushed();
    }

    public function test_braces_in_customer_supplied_values_are_stripped(): void
    {
        Queue::fake();

        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', ['store' => 'Evil {name} {var1}'], 'k');

        $this->assertStringNotContainsString('{', $message->message);
    }

    public function test_job_sends_to_fonnte_with_platform_token_and_marks_sent(): void
    {
        Queue::fake();
        Http::fake([self::URL => Http::response(['status' => true, 'id' => ['80367170'], 'detail' => 'success! message in queue'])]);
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        $this->runJob($message);

        Http::assertSent(fn (Request $r) => $r->url() === self::URL
            && $r->hasHeader('Authorization', 'platform-token')
            && $r['target'] === '628123456789'
            && $r['countryCode'] === '62'
            && str_contains($r['message'], 'Rental Jaya'));
        $message->refresh();
        $this->assertSame(MessageStatus::Sent, $message->status);
        $this->assertSame('80367170', $message->provider_message_id);
        $this->assertSame(1, $message->attempts);
        $this->assertNotNull($message->sent_at);
    }

    public function test_tenant_token_wins_and_is_encrypted_at_rest(): void
    {
        Queue::fake();
        Http::fake([self::URL => Http::response(['status' => true, 'id' => ['1']])]);
        $tenant = $this->makeTenant();
        $tenant->update(['fonnte_token' => 'merchant-secret']);

        $this->assertNotSame('merchant-secret', DB::table('tenants')->where('id', $tenant->id)->value('fonnte_token'));
        $this->assertArrayNotHasKey('fonnte_token', $tenant->toArray());

        $this->runJob(app(WhatsappService::class)->send($tenant, '08123456789', 'test', $this->vars(), 'k'));

        Http::assertSent(fn (Request $r) => $r->hasHeader('Authorization', 'merchant-secret'));
    }

    public function test_provider_rejection_is_permanent_and_not_retried(): void
    {
        Queue::fake();
        Http::fake([self::URL => Http::response(['status' => false, 'reason' => 'device disconnected'])]);
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        $this->runJob($message); // must not throw, otherwise the queue would retry

        $message->refresh();
        $this->assertSame(MessageStatus::Failed, $message->status);
        $this->assertStringContainsString('device disconnected', $message->last_error);
    }

    public function test_server_errors_are_retried_then_marked_failed_when_exhausted(): void
    {
        Queue::fake();
        Http::fake([self::URL => Http::response('Bad gateway', 502)]);
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        try {
            $this->runJob($message);
            $this->fail('A transient failure must throw so the queue retries.');
        } catch (FonnteException $e) {
            $this->assertFalse($e->permanent);
        }

        $message->refresh();
        $this->assertSame(MessageStatus::Sending, $message->status);
        $this->assertSame(1, $message->attempts);

        (new SendWhatsappMessage($message->id))->failed(new \RuntimeException('gave up'));
        $this->assertSame(MessageStatus::Failed, $message->fresh()->status);
    }

    public function test_job_without_any_token_fails_without_calling_the_provider(): void
    {
        Queue::fake();
        Http::fake();
        config(['services.fonnte.token' => null]);
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        $this->runJob($message);

        Http::assertNothingSent();
        $this->assertSame(MessageStatus::Failed, $message->fresh()->status);
    }

    public function test_an_already_sent_message_is_never_sent_again(): void
    {
        Queue::fake();
        Http::fake([self::URL => Http::response(['status' => true, 'id' => ['1']])]);
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        $this->runJob($message);
        $this->runJob($message);

        Http::assertSentCount(1);
    }

    public function test_failed_messages_can_be_requeued_manually(): void
    {
        Queue::fake();
        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');
        $message->update(['status' => MessageStatus::Failed, 'attempts' => 4, 'last_error' => 'x']);

        app(WhatsappService::class)->retry($message);

        $this->assertSame(MessageStatus::Queued, $message->fresh()->status);
        $this->assertSame(0, $message->fresh()->attempts);
        Queue::assertPushed(SendWhatsappMessage::class, 2);
    }

    public function test_real_queue_pipeline_delivers_via_the_sync_driver(): void
    {
        config(['queue.default' => 'sync']);
        Http::fake([self::URL => Http::response(['status' => true, 'id' => ['9']])]);

        $message = app(WhatsappService::class)->send($this->makeTenant(), '08123456789', 'test', $this->vars(), 'k');

        $this->assertSame(MessageStatus::Sent, $message->fresh()->status);
    }

    public function test_settings_token_is_write_only_and_can_be_cleared(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $base = ['name' => 'Rental', 'timezone' => 'Asia/Jakarta', 'hold_minutes' => 15, 'payment_deadline_minutes' => 120, 'kyc_required' => true];

        $this->actingAs($owner)->put(route('store.update'), [...$base, 'fonnte_token' => 'abc123'])->assertSessionHasNoErrors();
        $this->assertSame('abc123', $tenant->fresh()->fonnte_token);

        // Leaving the field empty keeps the stored token.
        $this->put(route('store.update'), [...$base, 'fonnte_token' => ''])->assertSessionHasNoErrors();
        $this->assertSame('abc123', $tenant->fresh()->fonnte_token);

        $this->get(route('store.edit'))->assertInertia(fn ($page) => $page
            ->where('tenant.has_fonnte_token', true)->missing('tenant.fonnte_token'));

        $this->put(route('store.update'), [...$base, 'clear_fonnte_token' => true])->assertSessionHasNoErrors();
        $this->assertNull($tenant->fresh()->fonnte_token);

        $log = AuditLog::query()->where('action', 'tenant.settings_updated')->get()->pluck('changes')->toJson();
        $this->assertStringNotContainsString('abc123', $log);
    }

    public function test_test_command_queues_a_message_for_a_store(): void
    {
        Queue::fake();
        $this->makeTenant('RENTALJAYA');

        $this->artisan('whatsapp:test', ['phone' => '08123456789', '--store' => 'rentaljaya'])->assertSuccessful();
        $this->artisan('whatsapp:test', ['phone' => '08123456789', '--store' => 'nope'])->assertFailed();

        Queue::assertPushed(SendWhatsappMessage::class, 1);
        $this->assertInstanceOf(Tenant::class, Tenant::query()->first());
    }
}
