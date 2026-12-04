<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\BookingStatus;
use App\Enums\InspectionPhase;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Inspection;
use App\Models\InspectionPhoto;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InspectionController extends Controller
{
    public function __construct(private readonly AuditLogger $audit) {}

    public function store(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'phase' => ['required', Rule::enum(InspectionPhase::class)],
            'odometer' => ['nullable', 'integer', 'min:0'],
            'fuel_level' => ['nullable', 'integer', 'between:0,100'],
            'accessories' => ['nullable', 'array'],
            'accessories.*' => ['string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'damage_notes' => ['nullable', 'string', 'max:2000'],
            'damage_cost_estimate' => ['nullable', 'integer', 'min:0'],
            'followup_status' => ['nullable', 'in:none,pending,charged,resolved'],
            'signed_by_name' => ['required', 'string', 'max:255'],
            'agree' => ['accepted'],
            'photos' => ['nullable', 'array', 'max:10'],
            'photos.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], ['agree.accepted' => 'Penandatangan harus menyetujui hasil inspeksi.']);

        $phase = InspectionPhase::from($data['phase']);

        $allowed = $phase === InspectionPhase::Pickup
            ? [BookingStatus::Confirmed, BookingStatus::InProgress]
            : [BookingStatus::InProgress, BookingStatus::AwaitingDepositRefund, BookingStatus::Completed];

        if (! in_array($booking->status, $allowed, true)) {
            throw ValidationException::withMessages(['phase' => 'Inspeksi ini belum dapat dicatat pada status booking saat ini.']);
        }

        $inspection = Inspection::updateOrCreate(
            ['tenant_id' => $booking->tenant_id, 'booking_id' => $booking->id, 'phase' => $phase],
            [
                'odometer' => $data['odometer'] ?? null,
                'fuel_level' => $data['fuel_level'] ?? null,
                'accessories' => $data['accessories'] ?? [],
                'notes' => $data['notes'] ?? null,
                'damage_notes' => $data['damage_notes'] ?? null,
                'damage_cost_estimate' => $data['damage_cost_estimate'] ?? 0,
                'followup_status' => $data['followup_status'] ?? null,
                'signed_by_name' => $data['signed_by_name'],
                'signed_at' => now(),
                'signed_ip' => $request->ip(),
                'inspected_by' => $request->user()->id,
            ],
        );

        foreach ($request->file('photos', []) as $file) {
            InspectionPhoto::create([
                'tenant_id' => $booking->tenant_id,
                'inspection_id' => $inspection->id,
                'storage_key' => $file->storeAs("tenants/{$booking->tenant_id}/inspections/{$booking->id}", Str::uuid().'.'.$file->extension(), 'local'),
            ]);
        }

        $this->audit->record('inspection.saved', $inspection, [
            'booking_id' => $booking->id,
            'phase' => $phase->value,
            'odometer' => $inspection->odometer,
            'damage_cost_estimate' => $inspection->damage_cost_estimate,
        ], $request->user());

        $this->flash('success', 'Inspeksi disimpan.');

        return back();
    }

    public function photo(InspectionPhoto $photo): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($photo->storage_key), 404);

        return Storage::disk('local')->response($photo->storage_key, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
