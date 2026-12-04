<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\DepositStatus;
use App\Enums\DocumentType;
use App\Enums\ReviewStatus;
use App\Models\AuditLog;
use App\Models\Deposit;
use App\Models\Payment;
use App\Services\BookingService;
use App\Services\DocumentService;
use App\Services\PaymentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class BookingWorkflowTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->travelTo($this->at('2030-01-01 00:00:00'));
    }

    public function test_payment_without_approved_kyc_waits_for_review_then_confirms(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');
        $payments = app(PaymentService::class);

        $payments->record($booking, ['amount' => $booking->required_payment, 'method' => 'transfer'], $owner, confirmed: true);
        $this->assertSame(BookingStatus::AwaitingReview, $booking->fresh()->status);

        foreach (DocumentType::cases() as $type) {
            $document = app(DocumentService::class)->store($booking->fresh(), $type, UploadedFile::fake()->image("{$type->value}.jpg"));
            app(DocumentService::class)->review($document, ReviewStatus::Approved, null, $owner);
        }

        $this->assertSame(BookingStatus::Confirmed, $booking->fresh()->status);
        $this->assertSame('paid', $booking->invoice()->value('status'));
    }

    public function test_without_kyc_requirement_full_payment_confirms_immediately_and_dp_is_enough(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false, 'dp_percent' => 30]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');

        $this->assertSame(150_000, $booking->required_payment);

        app(PaymentService::class)->record($booking, ['amount' => 149_999, 'method' => 'cash'], $owner, confirmed: true);
        $this->assertSame(BookingStatus::AwaitingPayment, $booking->fresh()->status);

        app(PaymentService::class)->record($booking, ['amount' => 1, 'method' => 'cash'], $owner, confirmed: true);
        $this->assertSame(BookingStatus::Confirmed, $booking->fresh()->status);
        $this->assertSame('partial', $booking->invoice()->value('status'));
    }

    public function test_pending_customer_payment_does_not_count_until_confirmed_and_blocks_expiry(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false, 'payment_deadline_minutes' => 30]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');
        $payments = app(PaymentService::class);

        $payment = $payments->record($booking, ['amount' => $booking->total_amount, 'method' => 'transfer'], null, confirmed: false);
        $this->assertSame(0, $booking->paidAmount());

        $this->travel(2)->hours();
        app(BookingService::class)->expireStale();
        $this->assertSame(BookingStatus::AwaitingPayment, $booking->fresh()->status, 'A booking with a proof awaiting confirmation must not be expired.');

        $payments->confirm($payment, $owner);
        $this->assertSame(BookingStatus::Confirmed, $booking->fresh()->status);
    }

    public function test_overpayment_and_refund_beyond_paid_are_rejected(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');
        $payments = app(PaymentService::class);

        try {
            $payments->record($booking, ['amount' => $booking->total_amount + 1, 'method' => 'cash'], $owner, confirmed: true);
            $this->fail('Overpayment must be rejected.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('amount', $e->errors());
        }

        $payments->record($booking, ['amount' => 100_000, 'method' => 'cash'], $owner, confirmed: true);
        $this->expectException(ValidationException::class);
        $payments->refund($booking, 100_001, 'cash', null, $owner);
    }

    public function test_deposit_is_tracked_separately_and_holds_the_booking_open_until_settled(): void
    {
        $tenant = $this->makeTenant(attributes: ['kyc_required' => false]);
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant, ['deposit_amount' => 300_000]), '2030-04-01 10:00', '2030-04-02 10:00');
        $payments = app(PaymentService::class);
        $bookings = app(BookingService::class);

        $payments->record($booking, ['amount' => $booking->total_amount, 'method' => 'transfer'], $owner, confirmed: true);
        $this->assertSame(500_000, $booking->fresh()->paidAmount(), 'Deposit is not rental revenue.');
        $this->assertSame(0, Payment::query()->where('amount', 300_000)->count());

        $payments->receiveDeposit($booking, $owner);
        $bookings->startRental($booking->fresh(), $owner);
        $bookings->finishRental($booking->fresh(), $owner);
        $this->assertSame(BookingStatus::AwaitingDepositRefund, $booking->fresh()->status);

        $payments->settleDeposit($booking, 50_000, 'Goresan bumper', $owner);

        $this->assertSame(BookingStatus::Completed, $booking->fresh()->status);
        $deposit = Deposit::query()->where('booking_id', $booking->id)->firstOrFail();
        $this->assertSame(DepositStatus::Returned, $deposit->status);
        $this->assertSame(50_000, $deposit->deducted_amount);
        $this->assertSame(500_000, $booking->fresh()->paidAmount());
    }

    public function test_invalid_status_transitions_are_rejected_and_changes_are_audited(): void
    {
        $tenant = $this->makeTenant();
        $owner = $this->makeMember($tenant);
        ['booking' => $booking] = $this->makeBooking($tenant, $this->makeVehicle($tenant), '2030-04-01 10:00', '2030-04-02 10:00');
        $bookings = app(BookingService::class);

        try {
            $bookings->startRental($booking, $owner);
            $this->fail('Cannot start a rental that was never confirmed.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('status', $e->errors());
        }

        $bookings->transition($booking, BookingStatus::Cancelled, $owner, 'Pelanggan batal');

        $this->assertSame('void', $booking->invoice()->value('status'));
        $this->assertTrue(AuditLog::query()->where('action', 'booking.created')->where('entity_id', $booking->id)->exists());
        $log = AuditLog::query()->where('action', 'booking.status_changed')->firstOrFail();
        $this->assertSame(['from' => 'awaiting_payment', 'to' => 'cancelled', 'reason' => 'Pelanggan batal'], $log->changes);
        $this->assertSame($owner->id, $log->actor_user_id);

        $this->expectException(ValidationException::class);
        $bookings->transition($booking->fresh(), BookingStatus::Confirmed, $owner);
    }
}
