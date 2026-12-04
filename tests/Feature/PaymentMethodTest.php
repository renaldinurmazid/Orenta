<?php

namespace Tests\Feature;

use App\Enums\MemberRole;
use App\Models\Payment;
use App\Models\PaymentMethod;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class PaymentMethodTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        Storage::fake('local');
    }

    private function bank(int $tenantId, array $attributes = []): PaymentMethod
    {
        return PaymentMethod::create([
            'tenant_id' => $tenantId, 'type' => 'bank_transfer', 'name' => 'BCA',
            'account_number' => '1234567890', 'account_name' => 'Rental Jaya', ...$attributes,
        ]);
    }

    public function test_owner_adds_a_bank_account_and_a_qris_image(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        $this->actingAs($owner);

        $this->post(route('payment-methods.store'), [
            'type' => 'bank_transfer', 'name' => 'BCA', 'account_number' => '123 4567-890', 'account_name' => 'Rental Jaya',
        ])->assertSessionHasNoErrors();

        $this->post(route('payment-methods.store'), [
            'type' => 'qris', 'name' => 'QRIS Toko', 'qr' => UploadedFile::fake()->image('qris.png', 400, 400),
        ])->assertSessionHasNoErrors();

        $bank = PaymentMethod::query()->where('type', 'bank_transfer')->firstOrFail();
        $qris = PaymentMethod::query()->where('type', 'qris')->firstOrFail();
        $this->assertSame($tenant->id, $bank->tenant_id);
        $this->assertTrue($bank->is_active);
        $this->assertLessThan($qris->sort_order, $bank->sort_order);
        $this->assertStringStartsWith("tenants/{$tenant->id}/payment-methods/", $qris->qr_path);
        Storage::disk('public')->assertExists($qris->qr_path);

        $this->get(route('payment-methods.index'))->assertInertia(fn (Assert $page) => $page
            ->component('payment-methods')->has('methods', 2)->where('methods.1.qr_url', fn ($url) => str_starts_with($url, '/storage/tenants/')));
    }

    public function test_the_fields_required_depend_on_the_type(): void
    {
        $this->actingAs($this->makeMember($this->makeTenant()));

        $this->post(route('payment-methods.store'), ['type' => 'bank_transfer', 'name' => 'BCA'])
            ->assertSessionHasErrors(['account_number', 'account_name']);
        $this->post(route('payment-methods.store'), ['type' => 'bank_transfer', 'name' => 'BCA', 'account_number' => 'abc', 'account_name' => 'X'])
            ->assertSessionHasErrors('account_number');
        $this->post(route('payment-methods.store'), ['type' => 'qris', 'name' => 'QRIS'])->assertSessionHasErrors('qr');
        $this->post(route('payment-methods.store'), ['type' => 'qris', 'name' => 'QRIS', 'qr' => UploadedFile::fake()->create('qr.svg', 5, 'image/svg+xml')])
            ->assertSessionHasErrors('qr');
        $this->post(route('payment-methods.store'), ['type' => 'wallet', 'name' => 'X'])->assertSessionHasErrors('type');

        $this->assertSame(0, PaymentMethod::query()->count());
    }

    public function test_updating_replaces_the_qr_and_switching_type_drops_the_old_fields(): void
    {
        $tenant = $this->makeTenant();
        $this->actingAs($this->makeMember($tenant));
        $this->post(route('payment-methods.store'), ['type' => 'qris', 'name' => 'QRIS', 'qr' => UploadedFile::fake()->image('a.png')]);
        $method = PaymentMethod::query()->firstOrFail();
        $first = $method->qr_path;

        // Keeping the current image needs no new upload.
        $this->put(route('payment-methods.update', $method), ['type' => 'qris', 'name' => 'QRIS Baru'])->assertSessionHasNoErrors();
        $this->assertSame($first, $method->fresh()->qr_path);

        $this->put(route('payment-methods.update', $method), ['type' => 'qris', 'name' => 'QRIS', 'qr' => UploadedFile::fake()->image('b.jpg')])->assertSessionHasNoErrors();
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($method->fresh()->qr_path);

        $this->put(route('payment-methods.update', $method), ['type' => 'bank_transfer', 'name' => 'BNI', 'account_number' => '999', 'account_name' => 'Budi'])->assertSessionHasNoErrors();
        $this->assertNull($method->fresh()->qr_path);
        $this->assertSame('999', $method->fresh()->account_number);
    }

    public function test_a_method_used_by_a_payment_is_deactivated_and_an_unused_one_is_deleted(): void
    {
        $tenant = $this->makeTenant();
        $this->actingAs($this->makeMember($tenant));
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-06-01 10:00', '2030-06-02 10:00');
        $used = $this->bank($tenant->id);
        $unused = $this->bank($tenant->id, ['name' => 'BNI']);
        Payment::create(['tenant_id' => $tenant->id, 'booking_id' => $booking->id, 'amount' => 1000, 'method' => 'transfer', 'payment_method_id' => $used->id, 'status' => 'pending']);

        $this->delete(route('payment-methods.destroy', $used))->assertSessionHasNoErrors();
        $this->assertFalse($used->fresh()->is_active);

        $this->delete(route('payment-methods.destroy', $unused));
        $this->assertNull(PaymentMethod::query()->find($unused->id));
    }

    public function test_methods_are_private_to_their_store_and_staff_cannot_manage_them(): void
    {
        $a = $this->makeTenant('TOKOA');
        $b = $this->makeTenant('TOKOB');
        $foreign = $this->bank($b->id);

        $this->actingAs($this->makeMember($a));
        $this->put(route('payment-methods.update', $foreign), ['type' => 'bank_transfer', 'name' => 'X', 'account_number' => '1', 'account_name' => 'Y'])->assertNotFound();
        $this->delete(route('payment-methods.destroy', $foreign))->assertNotFound();
        $this->get(route('payment-methods.index'))->assertInertia(fn (Assert $page) => $page->has('methods', 0));

        $this->actingAs($this->makeMember($a, MemberRole::Staff));
        $this->get(route('payment-methods.index'))->assertForbidden();
        $this->post(route('payment-methods.store'), ['type' => 'bank_transfer', 'name' => 'X', 'account_number' => '1', 'account_name' => 'Y'])->assertForbidden();
    }

    public function test_customers_see_only_active_methods_of_the_store_and_pay_to_one_of_them(): void
    {
        $tenant = $this->makeTenant('RENTALJAYA', ['kyc_required' => false]);
        $other = $this->makeTenant('TOKOLAIN');
        $active = $this->bank($tenant->id);
        $this->bank($tenant->id, ['name' => 'Mati', 'is_active' => false]);
        $foreign = $this->bank($other->id, ['name' => 'Asing']);
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-06-01 10:00', '2030-06-02 10:00');
        $url = "/booking/status?store=RENTALJAYA&code={$booking->booking_code}&token={$token}";

        $this->get($url)->assertInertia(fn (Assert $page) => $page
            ->has('payment_methods', 1)->where('payment_methods.0.name', 'BCA'));

        $pay = fn (array $extra) => $this->post("/booking/status/payment?store=RENTALJAYA&code={$booking->booking_code}&token={$token}", [
            'amount' => 1000, 'proof' => UploadedFile::fake()->image('bukti.jpg'), ...$extra,
        ]);

        $pay(['payment_method_id' => $foreign->id])->assertSessionHasErrors('payment_method_id');
        $pay([])->assertSessionHasErrors('payment_method_id');
        $this->assertSame(0, Payment::query()->count());

        $pay(['payment_method_id' => $active->id])->assertSessionHasNoErrors();
        $payment = Payment::query()->firstOrFail();
        $this->assertSame($active->id, $payment->payment_method_id);
        $this->assertSame('transfer', $payment->method);

        // A proof that is still being reviewed blocks another upload.
        $pay(['payment_method_id' => $active->id])->assertSessionHasErrors('proof');
        $this->assertSame(1, Payment::query()->count());

        $payment->update(['status' => 'rejected']);

        $qris = PaymentMethod::create(['tenant_id' => $tenant->id, 'type' => 'qris', 'name' => 'QRIS', 'qr_path' => 'x.png']);
        $pay(['payment_method_id' => $qris->id, 'amount' => 500])->assertSessionHasNoErrors();
        $this->assertSame('qris', Payment::query()->latest('id')->first()->method);
    }

    public function test_a_store_without_methods_still_accepts_the_plain_method_field(): void
    {
        $tenant = $this->makeTenant('RENTALJAYA', ['kyc_required' => false]);
        ['booking' => $booking, 'token' => $token] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-06-01 10:00', '2030-06-02 10:00');

        $this->post("/booking/status/payment?store=RENTALJAYA&code={$booking->booking_code}&token={$token}", [
            'amount' => 1000, 'method' => 'qris', 'proof' => UploadedFile::fake()->image('bukti.jpg'),
        ])->assertSessionHasNoErrors();

        $this->assertSame('qris', Payment::query()->firstOrFail()->method);
    }

    public function test_the_customer_invoice_lists_where_to_pay(): void
    {
        $tenant = $this->makeTenant();
        $this->bank($tenant->id);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-06-01 10:00', '2030-06-02 10:00');

        $link = URL::temporarySignedRoute('booking.invoice', now()->addDay(), ['store' => $tenant->store_code, 'code' => $booking->booking_code]);

        $this->get($link)->assertInertia(fn (Assert $page) => $page->has('payment_methods', 1)->where('payment_methods.0.account_number', '1234567890'));
    }
}
