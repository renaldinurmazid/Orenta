<?php

namespace Tests\Feature;

use App\Enums\MemberRole;
use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\TenantStatus;
use App\Models\Admin;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\User;
use App\Services\SubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class SubscriptionTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private Admin $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Queue::fake();
        // 10:00 in Jakarta on 17 January, so the 14-day trial ends on the 31st.
        $this->travelTo($this->at('2030-01-17 03:00:00'));
        $this->admin = $this->makeAdmin();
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

        $invoice = $this->subscribe($owner);
        $this->assertSame(110000, $invoice->amount);
        $this->settle($invoice);

        $tenant->refresh();
        $this->assertSame(TenantStatus::Active, $tenant->status);
        // Anchored on the 31st: February is shortened, March returns to the 31st.
        $this->assertSame('2030-02-28 23:59:59', $this->local($tenant, 'subscription_ends_at'));

        $this->travelTo($this->at('2030-02-22 03:00:00'));
        $this->artisan('subscriptions:sync')->assertSuccessful();
        $this->artisan('subscriptions:sync')->assertSuccessful();

        $renewal = SubscriptionInvoice::query()->where('status', SubscriptionInvoiceStatus::Unpaid)->sole();
        $this->assertSame('2030-02-28 23:59:59', $renewal->due_at->setTimezone($tenant->timezone)->toDateTimeString());

        $this->settle($renewal);
        $this->assertSame('2030-03-31 23:59:59', $this->local($tenant->refresh(), 'subscription_ends_at'));
    }

    public function test_no_invoice_is_issued_long_before_the_period_ends(): void
    {
        [, $owner] = $this->trialStore();
        $this->settle($this->subscribe($owner));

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

        $invoice = $this->subscribe($owner);
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling(), 'An invoice alone does not unlock.');
        $this->settle($invoice);

        $tenant->refresh();
        $this->assertSame(TenantStatus::Active, $tenant->status);
        $this->assertNull($tenant->suspension_reason);
        $this->assertSame('2030-04-10 23:59:59', $this->local($tenant, 'subscription_ends_at'));
        $this->actingAs($owner)->get(route('dashboard'))->assertOk();
    }

    public function test_stores_cannot_touch_each_others_invoices(): void
    {
        [, $owner] = $this->trialStore();
        $this->actingAs($owner)->post(route('billing.invoices.store'));
        $invoice = SubscriptionInvoice::query()->sole();
        $stranger = $this->makeMember($this->makeTenant('tokolain'));

        $this->actingAs($stranger)->post(route('billing.invoices.pay', $invoice))->assertNotFound();
        $this->post(route('billing.invoices.refresh', $invoice))->assertNotFound();
        $this->postJson(route('api.admin.subscriptions.refresh', $invoice))->assertUnauthorized();
    }

    public function test_reopening_never_grants_free_time(): void
    {
        [$tenant] = $this->trialStore();
        Sanctum::actingAs($this->admin, guard: 'admin');
        $this->getJson(route('api.admin.subscriptions.index'))->assertOk();

        $this->travelTo($this->at('2030-03-10 03:00:00'));
        $this->artisan('subscriptions:sync');
        $this->patchJson(route('api.admin.tenants.update', $tenant), ['status' => 'inactive', 'store_code' => $tenant->store_code]);
        $this->patchJson(route('api.admin.tenants.update', $tenant), ['status' => 'active', 'store_code' => $tenant->store_code]);

        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());
    }

    /**
     * @return array{Tenant, User}
     */
    private function trialStore(): array
    {
        $tenant = $this->makeTenant('toko-uji', ['timezone' => 'Asia/Jakarta', ...app(SubscriptionService::class)->trialAttributes()]);

        return [$tenant, $this->makeMember($tenant)];
    }

    private function subscribe(User $owner): SubscriptionInvoice
    {
        $this->actingAs($owner)->post(route('billing.invoices.store'))->assertSessionHasNoErrors();

        return SubscriptionInvoice::query()->latest('id')->firstOrFail();
    }

    private function settle(SubscriptionInvoice $invoice): void
    {
        $this->assertTrue(app(SubscriptionService::class)->markPaid($invoice, now()));
    }

    private function local(Tenant $tenant, string $attribute): string
    {
        return $tenant->{$attribute}->setTimezone($tenant->timezone)->toDateTimeString();
    }
}
