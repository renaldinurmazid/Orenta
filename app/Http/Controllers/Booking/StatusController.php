<?php

namespace App\Http\Controllers\Booking;

use App\Enums\DocumentType;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\PaymentMethod;
use App\Models\Tenant;
use App\Services\DocumentService;
use App\Services\PaymentService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Customer-facing order status. Access requires the unguessable token issued at
 * booking time, or a phone-number check that is remembered in the session.
 */
class StatusController extends Controller
{
    public function __construct(
        private readonly DocumentService $documents,
        private readonly PaymentService $payments,
    ) {}

    public function show(Request $request): Response
    {
        $tenant = $this->tenant($request);
        $code = strtoupper(trim((string) $request->query('code')));
        $booking = $this->authorizedBooking($request, $code);

        if ($booking === null) {
            return Inertia::render('booking/status', ['booking' => null, 'code' => $code]);
        }

        $booking->load(['vehicle.photos', 'customer', 'addons']);

        $latest = $booking->documents()->orderBy('id')->get()->keyBy(fn ($d) => $d->document_type->value);

        return Inertia::render('booking/status', [
            'code' => $code,
            'token' => $request->query('token'),
            'booking' => Present::bookingForCustomer($booking, $tenant),
            'vehicle_photo' => $booking->vehicle?->photos->first()?->url(),
            'documents' => collect(DocumentType::required())->map(fn (DocumentType $type) => [
                'type' => $type->value,
                'label' => $type->label(),
                'status' => $latest[$type->value]->review_status->value ?? 'not_submitted',
                'status_label' => isset($latest[$type->value]) ? $latest[$type->value]->review_status->label() : 'Belum dikirim',
                'note' => $latest[$type->value]->review_note ?? null,
            ])->all(),
            'kyc_required' => $tenant->kyc_required,
            'payment_instructions' => $tenant->payment_instructions,
            'payment_methods' => Present::activePaymentMethods(),
            'pending_payment' => $booking->payments()->where('status', 'pending')->exists(),
        ]);
    }

    public function verify(Request $request): RedirectResponse
    {
        $tenant = $this->tenant($request);
        $data = $request->validate([
            'code' => ['required', 'string', 'max:20'],
            'phone' => ['required', 'string', 'max:30'],
        ]);

        $booking = Booking::query()->with('customer')->where('booking_code', strtoupper(trim($data['code'])))->first();

        // Same generic error for unknown codes and wrong phones to avoid code enumeration.
        if ($booking === null || ! $this->phonesMatch($booking->customer->phone, $data['phone'])) {
            throw ValidationException::withMessages(['phone' => 'Kode booking atau nomor telepon tidak cocok.']);
        }

        $request->session()->push('verified_bookings', $booking->booking_code);

        return redirect($tenant->portalUrl('/booking/status', ['code' => $booking->booking_code]));
    }

    public function uploadDocuments(Request $request): RedirectResponse
    {
        $tenant = $this->tenant($request);
        $booking = $this->authorizedBooking($request, strtoupper(trim((string) $request->query('code'))));
        abort_if($booking === null, 403);

        $rules = ['consent' => ['accepted']];
        foreach (DocumentType::required() as $type) {
            $rules[$type->value] = ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'];
        }

        $request->validate($rules, ['consent.accepted' => 'Anda harus menyetujui pemrosesan dokumen identitas.']);

        $stored = 0;

        foreach (DocumentType::required() as $type) {
            if ($request->hasFile($type->value)) {
                $this->documents->store($booking, $type, $request->file($type->value));
                $stored++;
            }
        }

        if ($stored === 0) {
            throw ValidationException::withMessages(['consent' => 'Pilih minimal satu berkas untuk diunggah.']);
        }

        $this->flash('success', 'Dokumen terkirim dan menunggu review.');

        return redirect()->back();
    }

    public function submitPayment(Request $request): RedirectResponse
    {
        $booking = $this->authorizedBooking($request, strtoupper(trim((string) $request->query('code'))));
        abort_if($booking === null, 403);

        if ($booking->payments()->where('status', 'pending')->exists()) {
            throw ValidationException::withMessages(['proof' => 'Bukti pembayaran Anda sedang diperiksa merchant.']);
        }

        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:1'],
            'payment_method_id' => ['nullable', 'integer'],
            'method' => ['nullable', Rule::in(['transfer', 'qris'])],
            'reference' => ['nullable', 'string', 'max:100'],
            'proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        if (filled($data['payment_method_id'] ?? null)) {
            // Looked up through the tenant scope, so another store's account can never be chosen.
            $method = PaymentMethod::query()->where('is_active', true)->whereKey($data['payment_method_id'])->first();

            if ($method === null) {
                throw ValidationException::withMessages(['payment_method_id' => 'Metode pembayaran tidak tersedia.']);
            }

            $data['method'] = $method->paymentType();
        } elseif (blank($data['method'] ?? null)) {
            throw ValidationException::withMessages(['payment_method_id' => 'Pilih metode pembayaran.']);
        }

        $this->payments->record($booking, $data, null, confirmed: false, proof: $request->file('proof'));

        $this->flash('success', 'Bukti pembayaran terkirim. Menunggu konfirmasi merchant.');

        return redirect()->back();
    }

    private function authorizedBooking(Request $request, string $code): ?Booking
    {
        if ($code === '') {
            return null;
        }

        $booking = Booking::query()->where('booking_code', $code)->first();

        if ($booking === null) {
            return null;
        }

        $token = $request->query('token');

        if (is_string($token) && $booking->access_token_hash && hash_equals($booking->access_token_hash, hash('sha256', $token))) {
            return $booking;
        }

        return in_array($booking->booking_code, $request->session()->get('verified_bookings', []), true) ? $booking : null;
    }

    private function phonesMatch(string $stored, string $given): bool
    {
        $normalize = fn (string $p) => preg_replace('/^(\+?62|0)/', '', preg_replace('/[^\d+]/', '', $p));

        return $normalize($stored) !== '' && hash_equals($normalize($stored), $normalize($given));
    }

    private function tenant(Request $request): Tenant
    {
        return $request->attributes->get('tenant');
    }
}
