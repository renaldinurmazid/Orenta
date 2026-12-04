<?php

namespace App\Models;

use App\Enums\DocumentType;
use App\Enums\ReviewStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $customer_id
 * @property int|null $booking_id
 * @property DocumentType $document_type
 * @property string $storage_key
 * @property string|null $original_name
 * @property string|null $mime_type
 * @property int $size
 * @property ReviewStatus $review_status
 * @property string|null $review_note
 * @property int|null $reviewed_by
 * @property Carbon|null $reviewed_at
 * @property Carbon|null $consented_at
 */
#[Unguarded]
class CustomerDocument extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'document_type' => DocumentType::class,
            'review_status' => ReviewStatus::class,
            'reviewed_at' => 'datetime',
            'consented_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
