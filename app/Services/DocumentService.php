<?php

namespace App\Services;

use App\Enums\DocumentType;
use App\Enums\ReviewStatus;
use App\Models\Booking;
use App\Models\CustomerDocument;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * KYC files live on the private (local) disk and are only ever streamed
 * through an authenticated, tenant-checked route.
 */
class DocumentService
{
    public const DISK = 'local';

    public function __construct(
        private readonly BookingService $bookings,
        private readonly AuditLogger $audit,
    ) {}

    public function store(Booking $booking, DocumentType $type, UploadedFile $file): CustomerDocument
    {
        $key = $file->storeAs(
            "tenants/{$booking->tenant_id}/kyc/{$booking->customer_id}",
            Str::uuid().'.'.$file->extension(),
            self::DISK,
        );

        $document = CustomerDocument::create([
            'tenant_id' => $booking->tenant_id,
            'customer_id' => $booking->customer_id,
            'booking_id' => $booking->id,
            'document_type' => $type,
            'storage_key' => $key,
            'original_name' => Str::limit($file->getClientOriginalName(), 200, ''),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'review_status' => ReviewStatus::Pending,
            'consented_at' => now(),
        ]);

        $this->audit->record('document.uploaded', $document, ['booking_id' => $booking->id, 'type' => $type->value], null, 'customer');

        return $document;
    }

    public function review(CustomerDocument $document, ReviewStatus $status, ?string $note, User $actor): CustomerDocument
    {
        $document->update([
            'review_status' => $status,
            'review_note' => $note,
            'reviewed_by' => $actor->id,
            'reviewed_at' => now(),
        ]);

        $this->audit->record('document.reviewed', $document, ['type' => $document->document_type->value, 'status' => $status->value], $actor);

        if ($document->booking_id) {
            $this->bookings->syncStatus(Booking::query()->findOrFail($document->booking_id), $actor);
        }

        return $document;
    }

    public function stream(CustomerDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk(self::DISK)->exists($document->storage_key), 404);

        return Storage::disk(self::DISK)->response($document->storage_key, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
