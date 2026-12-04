<?php

namespace Tests\Feature;

use App\Enums\MemberRole;
use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\TenantStatus;
use App\Models\PlatformSetting;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\User;
use App\Services\SubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class SubscriptionTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Queue::fake();
        Storage::fake('local');
        Storage::fake('public');
        // 10:00 in Jakarta on 17 January, so the 14-day trial ends on the 31st.
        $this->travelTo($this->at('2030-01-17 03:00:00'));
        $this->admin = User::factory()->create(['is_super_admin' => true]);
    }

    public function test_a_new_store_starts_on_a_14_day_trial(): void
    {
        $this->actingAs(User::factory()->create())->post(route('onboarding.store'), ['business_name' => 'Rental Baru']);

        $tenant = Tenant::query()->firstOrFail();
        $this->assertSame(TenantStatus::Trial, $tenant->status);
        $this->assertSame('2030-01-31 23:59:59', $this->local($tenant, 'trial_ends_at'));
        $this->get(route('dashboard'))->assertOk();
    }

    public function test_an_expired_trial_locks_the_dashboard_and_portal_but_not_the_payment_page(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $staff = $this->makeMember($tenant, MemberRole::Staff);
        $this->travelTo($this->at('2030-01-31 17:00:01'));

        $this->actingAs($owner)->get(route('dashboard'))->assertRedirect(route('billing.index'));
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());
        $this->get(route('billing.index'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('billing')->where('subscription.locked', true)->where('merchant.locked', true)->where('price', 110000));
        $this->get('/booking?store='.$tenant->store_code)->assertNotFound();

        $this->actingAs($staff)->get(route('dashboard'))->assertForbidden();
        $this->get(route('billing.index'))->assertForbidden();
    }

    public function test_a_store_suspended_by_the_super_admin_cannot_pay_its_way_back(): void
    {
        $tenant = $this->makeTenant(attributes: ['status' => TenantStatus::Suspended]);

        $this->actingAs($this->makeMember($tenant))->get(route('billing.index'))->assertForbidden();
        $this->post(route('billing.invoices.store'))->assertForbidden();
    }

    public function test_paying_during_the_trial_keeps_the_remaining_days_and_the_billing_date(): void
    {
        [$tenant, $owner] = $this->trialStore();

        $invoice = $this->subscribeAndPay($owner);
        $this->assertSame(110000, $invoice->amount);
        $this->approve($invoice);

        $tenant->refresh();
        $this->assertSame(TenantStatus::Active, $tenant->status);
        // Anchored on the 31st: February is shortened, March returns to the 31st.
        $this->assertSame('2030-02-28 23:59:59', $this->local($tenant, 'subscription_ends_at'));

        $this->travelTo($this->at('2030-02-22 03:00:00'));
        $this->artisan('subscriptions:sync')->assertSuccessful();
        $this->artisan('subscriptions:sync')->assertSuccessful();

        $renewal = SubscriptionInvoice::query()->where('status', SubscriptionInvoiceStatus::Unpaid)->sole();
        $this->assertSame('2030-02-28 23:59:59', $renewal->due_at->setTimezone($tenant->timezone)->toDateTimeString());

        $this->pay($owner, $renewal);
        $this->approve($renewal);
        $this->assertSame('2030-03-31 23:59:59', $this->local($tenant->refresh(), 'subscription_ends_at'));
    }

    public function test_no_invoice_is_issued_long_before_the_period_ends(): void
    {
        [, $owner] = $this->trialStore();
        $this->approve($this->subscribeAndPay($owner));

        $this->travelTo($this->at('2030-02-10 03:00:00'));
        $this->artisan('subscriptions:sync');

        $this->assertSame(1, SubscriptionInvoice::query()->count());
    }

    public function test_paying_after_suspension_starts_a_new_billing_date(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $this->travelTo($this->at('2030-03-10 03:00:00'));
        $this->artisan('subscriptions:sync');
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());

        $invoice = $this->subscribeAndPay($owner);
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling(), 'Uploading a proof alone does not unlock.');
        $this->approve($invoice);

        $tenant->refresh();
        $this->assertSame(TenantStatus::Active, $tenant->status);
        $this->assertNull($tenant->suspension_reason);
        $this->assertSame('2030-04-10 23:59:59', $this->local($tenant, 'subscription_ends_at'));
        $this->actingAs($owner)->get(route('dashboard'))->assertOk();
    }

    public function test_a_proof_sent_in_time_waits_a_limited_time_for_verification(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $this->subscribeAndPay($owner);
        $service = app(SubscriptionService::class);

        $this->travelTo($this->at('2030-02-02 03:00:00'));
        $this->assertTrue($service->enforce($tenant->fresh())->isActive());

        $this->travelTo($this->at('2030-02-02 17:00:01'));
        $this->assertTrue($service->enforce($tenant->fresh())->isSuspendedForBilling());
    }

    public function test_rejecting_a_proof_keeps_the_invoice_open_and_ends_the_waiting_period(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $invoice = $this->subscribeAndPay($owner);
        $this->travelTo($this->at('2030-02-01 03:00:00'));

        $this->actingAs($this->admin)->post(route('admin.subscriptions.reject', $invoice), ['note' => 'Nominal tidak sesuai'])->assertSessionHasNoErrors();

        $this->assertSame(SubscriptionInvoiceStatus::Unpaid, $invoice->fresh()->status);
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());
        $this->pay($owner, $invoice);
        $this->assertSame(SubscriptionInvoiceStatus::Pending, $invoice->fresh()->status);
    }

    public function test_an_invoice_cannot_be_approved_twice_or_without_a_proof(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $this->actingAs($owner)->post(route('billing.invoices.store'));
        $invoice = SubscriptionInvoice::query()->sole();

        $this->actingAs($this->admin)->post(route('admin.subscriptions.approve', $invoice))->assertSessionHasErrors('invoice');
        $this->pay($owner, $invoice);
        $this->approve($invoice);
        $this->post(route('admin.subscriptions.approve', $invoice))->assertSessionHasErrors('invoice');

        $this->assertSame(1, $tenant->fresh()->subscription_cycles);
    }

    public function test_stores_cannot_touch_each_others_invoices_or_verify_their_own(): void
    {
        [, $owner] = $this->trialStore();
        $invoice = $this->subscribeAndPay($owner);
        $stranger = $this->makeMember($this->makeTenant('tokolain'));

        $this->actingAs($stranger)->get(route('billing.invoices.proof', $invoice))->assertNotFound();
        $this->post(route('billing.invoices.proof.store', $invoice), ['proof' => UploadedFile::fake()->image('x.png')])->assertNotFound();
        $this->actingAs($owner)->post(route('admin.subscriptions.approve', $invoice))->assertForbidden();
        $this->get(route('billing.invoices.proof', $invoice))->assertOk();
    }

    public function test_the_super_admin_uploads_the_qris_and_reopening_never_grants_free_time(): void
    {
        [$tenant, $owner] = $this->trialStore();

        $this->actingAs($this->admin)->post(route('admin.subscriptions.qris'), ['qris' => UploadedFile::fake()->image('qris.png')])->assertSessionHasNoErrors();
        Storage::disk('public')->assertExists(PlatformSetting::read(PlatformSetting::QRIS_PATH));
        $this->get(route('admin.subscriptions.index'))->assertOk();

        $this->travelTo($this->at('2030-03-10 03:00:00'));
        $this->artisan('subscriptions:sync');
        $this->patch(route('admin.tenants.update', $tenant), ['status' => 'inactive', 'store_code' => $tenant->store_code]);
        $this->patch(route('admin.tenants.update', $tenant), ['status' => 'active', 'store_code' => $tenant->store_code]);

        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());
        $this->actingAs($owner)->get(route('billing.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->where('qris_url', fn ($url) => str_starts_with($url, '/storage/platform/qris/')));
    }

    /**
     * @return array{Tenant, User}
     */
    private function trialStore(): array
    {
        $tenant = $this->makeTenant('toko-uji', ['timezone' => 'Asia/Jakarta', ...app(SubscriptionService::class)->trialAttributes()]);

        return [$tenant, $this->makeMember($tenant)];
    }

    private function subscribeAndPay(User $owner): SubscriptionInvoice
    {
        $this->actingAs($owner)->post(route('billing.invoices.store'))->assertSessionHasNoErrors();
        $invoice = SubscriptionInvoice::query()->latest('id')->firstOrFail();
        $this->pay($owner, $invoice);

        return $invoice;
    }

    private function pay(User $owner, SubscriptionInvoice $invoice): void
    {
        $this->actingAs($owner)->post(route('billing.invoices.proof.store', $invoice), ['proof' => UploadedFile::fake()->image('bukti.jpg')])
            ->assertSessionHasNoErrors();
    }

    private function approve(SubscriptionInvoice $invoice): void
    {
        $this->actingAs($this->admin)->post(route('admin.subscriptions.approve', $invoice))->assertSessionHasNoErrors();
    }

    private function local(Tenant $tenant, string $attribute): string
    {
        return $tenant->{$attribute}->setTimezone($tenant->timezone)->toDateTimeString();
    }
}
