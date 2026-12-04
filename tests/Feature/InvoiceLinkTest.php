<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Tenant;
use App\Models\User;
use App\Models\WhatsappMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class InvoiceLinkTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    /** @return array{0: Tenant, 1: User, 2: Booking} */
    private function setUpBooking(array $tenantAttributes = []): array
    {
        $tenant = $this->makeTenant(attributes: $tenantAttributes);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-05-01 10:00', '2030-05-02 10:00');

        return [$tenant, $owner, $booking];
    }

    public function test_sending_queues_a_whatsapp_message_with_a_signed_link_that_opens_the_invoice(): void
    {
        Queue::fake();
        [$tenant, $owner, $booking] = $this->setUpBooking();

        $this->actingAs($owner)->post(route('bookings.send-invoice', $booking))->assertSessionHasNoErrors();

        $message = WhatsappMessage::query()->where('template', 'invoice_link')->firstOrFail();
        $this->assertSame('6281234567890', $message->recipient);
        $this->assertStringContainsString($booking->booking_code, $message->message);
        $this->assertStringContainsString('Rp ', $message->message);

        preg_match('#https?://\S+#', $message->message, $m);
        $this->assertNotEmpty($m, 'The message carries a link.');

        // The customer is not logged in: the signature alone grants access.
        auth()->logout();
        $this->get($m[0])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('invoice')
            ->where('viewer', 'customer')
            ->where('booking.code', $booking->booking_code));

        $this->assertSame(1, AuditLog::query()->where('action', 'invoice.link_sent')->count());
        $this->assertStringNotContainsString('signature', json_encode(AuditLog::query()->where('action', 'invoice.link_sent')->value('changes')));
    }

    public function test_a_double_click_sends_one_message_but_a_later_resend_is_allowed(): void
    {
        Queue::fake();
        [, $owner, $booking] = $this->setUpBooking();

        $this->actingAs($owner)->post(route('bookings.send-invoice', $booking));
        $this->post(route('bookings.send-invoice', $booking));
        $this->assertSame(1, WhatsappMessage::query()->count());

        $this->travel(2)->minutes();
        $this->post(route('bookings.send-invoice', $booking));
        $this->assertSame(2, WhatsappMessage::query()->count());
    }

    public function test_the_public_invoice_rejects_unsigned_tampered_and_expired_links(): void
    {
        [$tenant, , $booking] = $this->setUpBooking();
        $params = ['store' => $tenant->store_code, 'code' => $booking->booking_code];

        $this->get(route('booking.invoice', $params))->assertForbidden();

        $signed = URL::temporarySignedRoute('booking.invoice', now()->addDay(), $params);
        $this->get($signed)->assertOk();
        $this->get(str_replace($booking->booking_code, 'SR-OTHER', $signed))->assertForbidden();

        $this->travel(2)->days();
        $this->get($signed)->assertForbidden();
    }

    public function test_a_signed_link_cannot_open_an_invoice_of_another_store(): void
    {
        [, , $booking] = $this->setUpBooking();
        $other = $this->makeTenant('TOKOLAIN');

        $link = URL::temporarySignedRoute('booking.invoice', now()->addDay(), ['store' => $other->store_code, 'code' => $booking->booking_code]);

        $this->get($link)->assertNotFound();
    }

    public function test_the_invoice_shows_the_store_logo_for_the_merchant_and_the_customer(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tenants/1/logo/logo.png', 'x');
        [$tenant, $owner, $booking] = $this->setUpBooking();
        $tenant->update(['logo_path' => 'tenants/1/logo/logo.png']);

        $this->actingAs($owner)->get(route('bookings.invoice', $booking))
            ->assertInertia(fn (Assert $page) => $page->where('merchant.logo', '/storage/tenants/1/logo/logo.png')->where('viewer', 'merchant'));

        auth()->logout();
        $link = URL::temporarySignedRoute('booking.invoice', now()->addDay(), ['store' => $tenant->store_code, 'code' => $booking->booking_code]);
        $this->get($link)->assertInertia(fn (Assert $page) => $page->where('merchant.logo', '/storage/tenants/1/logo/logo.png'));
    }

    public function test_only_the_own_store_can_send_an_invoice(): void
    {
        Queue::fake();
        [, , $booking] = $this->setUpBooking();
        $stranger = $this->makeMember($this->makeTenant('TOKOLAIN'));

        $this->actingAs($stranger)->post(route('bookings.send-invoice', $booking))->assertNotFound();
        $this->assertSame(0, WhatsappMessage::query()->count());
    }
}
