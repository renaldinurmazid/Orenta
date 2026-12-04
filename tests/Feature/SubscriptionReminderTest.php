<?php

namespace Tests\Feature;

use App\Jobs\SendWhatsappMessage;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\User;
use App\Models\WhatsappMessage;
use App\Services\SubscriptionService;
use App\Services\Whatsapp\FonnteClient;
use App\Services\Whatsapp\WhatsappService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class SubscriptionReminderTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Queue::fake();
        Storage::fake('local');
        // 10:00 in Jakarta; the 14-day trial ends on 31 January.
        $this->travelTo($this->at('2030-01-17 03:00:00'));
    }

    public function test_a_trial_store_owner_is_reminded_once_per_step_and_once_after_suspension(): void
    {
        [$tenant, $owner] = $this->trialStore();

        $this->syncAt('2030-01-23 03:00:00', 0);
        // 00:30 in Jakarta: nobody is messaged at night.
        $this->syncAt('2030-01-23 17:30:00', 0);
        $this->syncAt('2030-01-24 03:00:00', 1);
        $this->syncAt('2030-01-24 05:00:00', 1);
        $this->syncAt('2030-01-26 03:00:00', 1);
        $this->syncAt('2030-01-28 03:00:00', 2);
        $this->syncAt('2030-01-30 03:00:00', 3);
        $this->syncAt('2030-01-31 03:00:00', 4);
        $this->syncAt('2030-02-01 03:00:00', 5);
        $this->syncAt('2030-02-02 03:00:00', 5);

        $messages = WhatsappMessage::query()->orderBy('id')->get();
        $this->assertSame(WhatsappService::normalizePhone($owner->phone), $messages[0]->recipient);
        $this->assertStringContainsString('berakhir 7 hari lagi (31 Januari 2030)', $messages[0]->message);
        $this->assertStringContainsString('Rp 110.000', $messages[0]->message);
        $this->assertStringContainsString('berakhir besok', $messages[2]->message);
        $this->assertStringContainsString('berakhir hari ini', $messages[3]->message);
        $this->assertSame('subscription_suspended', $messages[4]->template);
        $this->assertTrue($tenant->fresh()->isSuspendedForBilling());
    }

    public function test_nothing_is_sent_while_a_proof_waits_for_verification(): void
    {
        [, $owner] = $this->trialStore();
        $this->payFor($owner);

        $this->syncAt('2030-01-30 03:00:00', 0);
    }

    public function test_the_monthly_invoice_is_announced_when_it_is_issued(): void
    {
        [, $owner] = $this->trialStore();
        $invoice = $this->payFor($owner);
        app(SubscriptionService::class)->approve($invoice, User::factory()->create(['is_super_admin' => true]));

        // Paid until 28 February.
        $this->syncAt('2030-02-20 03:00:00', 0);
        $this->syncAt('2030-02-21 03:00:00', 1);

        $renewal = SubscriptionInvoice::query()->latest('id')->firstOrFail();
        $message = WhatsappMessage::query()->sole();
        $this->assertSame('subscription_due', $message->template);
        $this->assertStringContainsString($renewal->number, $message->message);
        $this->assertStringContainsString('jatuh tempo 7 hari lagi (28 Februari 2030)', $message->message);
    }

    public function test_the_super_admin_can_remind_by_hand(): void
    {
        [$tenant, $owner] = $this->trialStore();
        $legacy = $this->makeTenant('tokolama');
        $this->makeMember($legacy);

        $this->actingAs($owner)->post(route('admin.tenants.remind', $tenant))->assertForbidden();

        $this->actingAs(User::factory()->create(['is_super_admin' => true]));
        $this->post(route('admin.tenants.remind', $tenant));
        $this->post(route('admin.tenants.remind', $tenant));
        $this->post(route('admin.tenants.remind', $legacy));

        $this->assertSame([$tenant->id], WhatsappMessage::query()->pluck('tenant_id')->all());
        Queue::assertPushed(SendWhatsappMessage::class, 1);
        $this->get(route('admin.tenants.index'))->assertInertia(fn ($page) => $page
            ->where('tenants.data.1.can_remind', true)->where('tenants.data.1.last_reminder.status', 'Antre')
            ->where('tenants.data.0.can_remind', false));
    }

    public function test_reminders_leave_from_the_platform_number_not_the_stores_own(): void
    {
        config(['services.fonnte.token' => 'platform-token']);
        Http::fake(['*' => Http::response(['status' => true, 'id' => ['1']])]);
        [$tenant] = $this->trialStore();
        $tenant->update(['fonnte_token' => 'store-token']);
        $this->syncAt('2030-01-24 03:00:00', 1);

        (new SendWhatsappMessage(WhatsappMessage::query()->sole()->id))->handle(app(FonnteClient::class));

        Http::assertSent(fn (Request $request) => $request->header('Authorization') === ['platform-token']);
    }

    /**
     * @return array{Tenant, User}
     */
    private function trialStore(): array
    {
        $tenant = $this->makeTenant('toko-uji', ['timezone' => 'Asia/Jakarta', ...app(SubscriptionService::class)->trialAttributes()]);

        return [$tenant, $this->makeMember($tenant)];
    }

    private function payFor(User $owner): SubscriptionInvoice
    {
        $this->actingAs($owner)->post(route('billing.invoices.store'));
        $invoice = SubscriptionInvoice::query()->latest('id')->firstOrFail();
        $this->post(route('billing.invoices.proof.store', $invoice), ['proof' => UploadedFile::fake()->image('bukti.jpg')])->assertSessionHasNoErrors();

        return $invoice->fresh();
    }

    private function syncAt(string $utc, int $expectedMessages): void
    {
        $this->travelTo($this->at($utc));
        $this->artisan('subscriptions:sync')->assertSuccessful();
        $this->assertSame($expectedMessages, WhatsappMessage::query()->count(), "Messages after {$utc}");
    }
}
