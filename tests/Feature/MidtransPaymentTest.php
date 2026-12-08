<?php

namespace Tests\Feature;

use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\SubscriptionPaymentStatus;
use App\Enums\TenantStatus;
use App\Exceptions\MidtransException;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Models\Tenant;
use App\Models\User;
use App\Services\Midtrans\MidtransService;
use App\Services\SubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Mockery\MockInterface;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class MidtransPaymentTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private const KEY = 'SB-Mid-server-test';

    private MockInterface $midtrans;

    /** @var array<string, array<string, mixed>> what the fake status API answers, per order */
    private array $remote = [];

    /** @var list<array<string, mixed>> */
    private array $sent = [];

    protected function setUp(): void
    {
        parent::setUp();

        Queue::fake();
        config(['midtrans.server_key' => self::KEY]);
        $this->travelTo($this->at('2030-01-17 03:00:00'));

        // Signature checking stays real; only the two calls that leave the server are replaced.
        $this->midtrans = $this->partialMock(MidtransService::class);
        $this->midtrans->shouldReceive('createSnapTransaction')->andReturnUsing(function (array $params) {
            $this->sent[] = $params;

            return ['token' => 'tok', 'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v4/redirection/'.count($this->sent)];
        })->byDefault();
        $this->midtrans->shouldReceive('status')->andReturnUsing(fn (string $id) => $this->remote[$id] ?? null)->byDefault();
    }

    public function test_paying_opens_a_snap_page_and_reuses_it_until_it_ends(): void
    {
        [, $owner, $invoice] = $this->unpaidStore();

        $this->pay($owner, $invoice)->assertRedirect('https://app.sandbox.midtrans.com/snap/v4/redirection/1');
        $this->pay($owner, $invoice)->assertRedirect('https://app.sandbox.midtrans.com/snap/v4/redirection/1');

        $this->assertCount(1, $this->sent);
        $this->assertSame(110000, $this->sent[0]['transaction_details']['gross_amount']);
        $this->assertSame(route('billing.index'), $this->sent[0]['callbacks']['finish']);

        $this->travel(25)->hours();
        $this->pay($owner, $invoice)->assertRedirect('https://app.sandbox.midtrans.com/snap/v4/redirection/2');
        $this->artisan('subscriptions:sync')->assertSuccessful();
        $this->assertSame(SubscriptionPaymentStatus::Expired, SubscriptionPayment::query()->oldest('id')->first()->status);
    }

    public function test_a_settlement_notification_extends_the_subscription_exactly_once(): void
    {
        [$tenant, $owner, $invoice] = $this->unpaidStore();
        $this->pay($owner, $invoice);
        $order = SubscriptionPayment::query()->sole()->order_id;
        $this->remote[$order] = $this->answer($order, 'settlement');

        auth()->logout();
        $this->notify($order)->assertOk();
        $this->notify($order)->assertOk();

        $this->assertSame(SubscriptionInvoiceStatus::Paid, $invoice->fresh()->status);
        $tenant->refresh();
        $this->assertSame(TenantStatus::Active, $tenant->status);
        $this->assertSame(1, $tenant->subscription_cycles);
        $this->assertSame('2030-02-28 23:59:59', $tenant->subscription_ends_at->setTimezone('Asia/Jakarta')->toDateTimeString());
    }

    public function test_a_forged_or_unconfigured_notification_changes_nothing(): void
    {
        [, $owner, $invoice] = $this->unpaidStore();
        $this->pay($owner, $invoice);
        $order = SubscriptionPayment::query()->sole()->order_id;
        $this->remote[$order] = $this->answer($order, 'settlement');

        $this->notify($order, 'wrong-key')->assertForbidden();
        $this->postJson(route('midtrans.notification'), ['order_id' => $order])->assertForbidden();

        config(['midtrans.server_key' => null]);
        $this->notify($order, '')->assertForbidden();

        $this->assertSame(SubscriptionInvoiceStatus::Unpaid, $invoice->fresh()->status);
    }

    public function test_the_status_api_decides_not_the_notification_body(): void
    {
        [, $owner, $invoice] = $this->unpaidStore();
        $this->pay($owner, $invoice);
        $order = SubscriptionPayment::query()->sole()->order_id;

        // The body claims settlement, Midtrans says pending, then an amount that is not ours.
        $this->remote[$order] = $this->answer($order, 'pending');
        $this->notify($order)->assertOk();
        $this->remote[$order] = $this->answer($order, 'settlement', ['gross_amount' => '1000.00']);
        $this->notify($order)->assertOk();
        $this->remote[$order] = $this->answer($order, 'capture', ['fraud_status' => 'challenge']);
        $this->notify($order)->assertOk();

        $this->assertSame(SubscriptionInvoiceStatus::Unpaid, $invoice->fresh()->status);
        $this->notify('payment_notif_test_unknown')->assertOk();
    }

    public function test_midtrans_is_asked_to_retry_when_the_status_cannot_be_read(): void
    {
        [, $owner, $invoice] = $this->unpaidStore();
        $this->pay($owner, $invoice);
        $this->midtrans->shouldReceive('status')->andThrow(new MidtransException('down'));

        $this->notify(SubscriptionPayment::query()->sole()->order_id)->assertServerError();
    }

    public function test_a_suspended_store_is_reopened_when_it_returns_from_midtrans(): void
    {
        [$tenant, $owner, $invoice] = $this->unpaidStore();
        $this->travelTo($this->at('2030-03-10 03:00:00'));
        $this->pay($owner, $invoice);
        $order = SubscriptionPayment::query()->sole()->order_id;
        $this->remote[$order] = $this->answer($order, 'settlement', ['settlement_time' => '2030-03-10 10:00:00']);

        // The query string claims nothing: only the order id is read.
        $this->actingAs($owner)->get(route('billing.index', ['order_id' => $order, 'transaction_status' => 'deny']))
            ->assertRedirect(route('billing.index'));

        $this->assertSame(TenantStatus::Active, $tenant->fresh()->status);
        $this->assertSame('2030-04-10 23:59:59', $tenant->fresh()->subscription_ends_at->setTimezone('Asia/Jakarta')->toDateTimeString());
        $this->get(route('dashboard'))->assertOk();
    }

    public function test_the_scheduler_catches_a_lost_notification_before_suspending(): void
    {
        [$tenant, $owner, $invoice] = $this->unpaidStore();
        $this->travelTo($this->at('2030-01-31 15:00:00'));
        $this->pay($owner, $invoice);
        $order = SubscriptionPayment::query()->sole()->order_id;
        // Paid at 22:30 WIB on the last day; noticed only the next morning.
        $this->remote[$order] = $this->answer($order, 'settlement', ['settlement_time' => '2030-01-31 22:30:00']);
        $this->travelTo($this->at('2030-02-01 03:00:00'));

        $this->artisan('subscriptions:sync')->assertSuccessful();

        $this->assertSame(TenantStatus::Active, $tenant->fresh()->status);
        $this->assertSame('2030-02-28 23:59:59', $tenant->fresh()->subscription_ends_at->setTimezone('Asia/Jakarta')->toDateTimeString());
    }

    public function test_a_second_payment_for_the_same_invoice_is_flagged_and_adds_no_time(): void
    {
        [$tenant, $owner, $invoice] = $this->unpaidStore();
        $this->pay($owner, $invoice);
        $first = SubscriptionPayment::query()->sole();
        $first->update(['expires_at' => now()->subMinute()]);
        $this->pay($owner, $invoice);

        foreach (SubscriptionPayment::query()->oldest('id')->pluck('order_id') as $order) {
            $this->remote[$order] = $this->answer($order, 'settlement');
            $this->notify($order)->assertOk();
        }

        $this->assertSame(
            [SubscriptionPaymentStatus::Paid, SubscriptionPaymentStatus::Duplicate],
            SubscriptionPayment::query()->oldest('id')->get()->pluck('status')->all(),
        );
        $this->assertSame(1, $tenant->fresh()->subscription_cycles);
        Sanctum::actingAs($this->makeAdmin(), guard: 'admin');
        $this->getJson(route('api.admin.subscriptions.index'))->assertJsonCount(1, 'attention');
    }

    public function test_a_failure_to_open_the_page_is_reported_to_the_owner(): void
    {
        [, $owner, $invoice] = $this->unpaidStore();
        $this->midtrans->shouldReceive('createSnapTransaction')->andThrow(new MidtransException('ditolak'));

        $this->pay($owner, $invoice)->assertSessionHasErrors('payment');
        $this->assertSame(SubscriptionPaymentStatus::Failed, SubscriptionPayment::query()->sole()->status);
    }

    /**
     * @return array{Tenant, User, SubscriptionInvoice}
     */
    private function unpaidStore(): array
    {
        $tenant = $this->makeTenant('toko-uji', ['timezone' => 'Asia/Jakarta', ...app(SubscriptionService::class)->trialAttributes()]);
        $owner = $this->makeMember($tenant);

        return [$tenant, $owner, app(SubscriptionService::class)->issueInvoice($tenant)];
    }

    private function pay(User $owner, SubscriptionInvoice $invoice): TestResponse
    {
        return $this->actingAs($owner)->post(route('billing.invoices.pay', $invoice));
    }

    private function notify(string $order, string $key = self::KEY): TestResponse
    {
        return $this->postJson(route('midtrans.notification'), [
            'order_id' => $order, 'status_code' => '200', 'gross_amount' => '110000.00', 'transaction_status' => 'settlement',
            'signature_key' => hash('sha512', $order.'200'.'110000.00'.$key),
        ]);
    }

    /**
     * @param  array<string, string>  $overrides
     * @return array<string, string>
     */
    private function answer(string $order, string $status, array $overrides = []): array
    {
        return ['order_id' => $order, 'gross_amount' => '110000.00', 'transaction_status' => $status, 'fraud_status' => 'accept', 'payment_type' => 'qris', ...$overrides];
    }
}
