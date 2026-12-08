<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\MessageStatus;
use App\Jobs\SendWhatsappMessage;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Models\WhatsappMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class AdminInsightTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Queue::fake();
        $this->travelTo($this->at('2030-03-15 03:00:00'));
    }

    public function test_every_menu_is_closed_to_merchants(): void
    {
        $tenant = $this->makeTenant();
        $this->actingAs($this->makeMember($tenant));

        foreach (['dashboard', 'users.index', 'whatsapp.index', 'audit-logs.index'] as $name) {
            $this->getJson(route("api.admin.{$name}"))->assertUnauthorized();
        }

        $this->getJson(route('api.admin.tenants.show', $tenant))->assertUnauthorized();
    }

    public function test_the_dashboard_buckets_months_in_the_platform_timezone(): void
    {
        $tenant = $this->makeTenant('tokoa', ['status' => 'active', 'subscription_ends_at' => $this->at('2030-04-01 00:00:00')]);
        // 28 Feb 18:00 UTC is already 1 March in Jakarta.
        $this->invoice($tenant->id, 'A-1', '2030-02-28 18:00:00');
        $this->invoice($tenant->id, 'A-2', '2030-02-28 10:00:00');
        $vehicle = $this->makeVehicle($tenant);
        $this->makeBooking($tenant, $vehicle, '2030-03-20 00:00:00', '2030-03-21 00:00:00', BookingStatus::Confirmed);
        $this->makeBooking($tenant, $vehicle, '2030-03-25 00:00:00', '2030-03-26 00:00:00', BookingStatus::Confirmed)['booking']
            ->update(['status' => BookingStatus::Cancelled]);
        $this->actingAsAdmin();

        $this->getJson(route('api.admin.dashboard', ['months' => 3]))->assertOk()
            ->assertJsonCount(3, 'series')
            ->assertJsonPath('series.2.month', '2030-03')
            ->assertJsonPath('series.2.revenue', 110_000)
            ->assertJsonPath('series.1.revenue', 110_000)
            ->assertJsonPath('series.2.bookings', 2)
            ->assertJsonPath('series.2.booking_value', 500_000)
            ->assertJsonPath('tenants.paying', 1)
            ->assertJsonPath('mrr', 110_000)
            // 1 March so far against 1–15 February: the 28 February payment is outside that stretch.
            ->assertJsonPath('compare.current.revenue', 110_000)
            ->assertJsonPath('compare.previous.revenue', 0)
            ->assertJsonPath('top.0.bookings', 1);
    }

    public function test_tenants_can_be_searched_filtered_and_opened(): void
    {
        $tenant = $this->makeTenant('tokoa', ['fonnte_token' => 'rahasia-sekali']);
        $owner = $this->makeMember($tenant);
        $this->makeTenant('tokob', ['status' => 'inactive']);
        $this->actingAsAdmin();

        $this->getJson(route('api.admin.tenants.index', ['q' => $owner->phone]))->assertJsonCount(1, 'tenants.data');
        $this->getJson(route('api.admin.tenants.index', ['status' => 'inactive']))->assertJsonPath('tenants.data.0.store_code', 'tokob');

        $this->getJson(route('api.admin.tenants.show', $tenant))->assertOk()
            ->assertJsonPath('members.0.role', 'owner')
            ->assertJsonPath('tenant.own_whatsapp_token', true)
            ->assertDontSee('rahasia-sekali');
    }

    public function test_users_without_a_store_can_be_listed(): void
    {
        $this->makeMember($this->makeTenant());
        $stalled = User::factory()->create();
        $this->actingAsAdmin();

        $this->getJson(route('api.admin.users.index', ['type' => 'without_store']))
            ->assertJsonCount(1, 'users.data')->assertJsonPath('users.data.0.id', $stalled->id);
    }

    public function test_only_failed_messages_are_retried_and_content_stays_private(): void
    {
        $tenant = $this->makeTenant();
        $message = WhatsappMessage::create([
            'tenant_id' => $tenant->id, 'idempotency_key' => 'k1', 'recipient' => '6281234567890',
            'template' => 'booking_created', 'message' => 'tautan-pribadi', 'status' => MessageStatus::Failed,
        ]);
        $this->actingAsAdmin();

        $this->getJson(route('api.admin.whatsapp.index', ['status' => 'failed']))->assertOk()
            ->assertJsonPath('messages.data.0.recipient', '6281••••890')
            ->assertDontSee('tautan-pribadi')->assertDontSee('6281234567890');

        $this->postJson(route('api.admin.whatsapp.retry', $message))->assertOk();
        $this->postJson(route('api.admin.whatsapp.retry', $message))->assertUnprocessable();

        Queue::assertPushed(SendWhatsappMessage::class, 1);
        $this->getJson(route('api.admin.audit-logs.index', ['category' => 'whatsapp']))
            ->assertJsonCount(1, 'logs.data')->assertJsonPath('logs.data.0.action', 'whatsapp.retried');
    }

    private function actingAsAdmin(): void
    {
        Sanctum::actingAs($this->makeAdmin(), guard: 'admin');
    }

    private function invoice(int $tenantId, string $number, string $paidAt): void
    {
        SubscriptionInvoice::create([
            'tenant_id' => $tenantId, 'number' => $number, 'amount' => 110_000, 'status' => 'paid',
            'due_at' => $this->at($paidAt), 'paid_at' => $this->at($paidAt),
        ]);
    }
}
