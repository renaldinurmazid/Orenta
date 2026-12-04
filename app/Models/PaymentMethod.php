<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/**
 * A way for customers to pay this tenant: a bank account or a QRIS image.
 *
 * @property int $id
 * @property int $tenant_id
 * @property string $type
 * @property string $name
 * @property string|null $account_number
 * @property string|null $account_name
 * @property string|null $qr_path
 * @property string|null $notes
 * @property bool $is_active
 * @property int $sort_order
 */
#[Unguarded]
class PaymentMethod extends Model
{
    use BelongsToTenant;

    public const BANK = 'bank_transfer';

    public const QRIS = 'qris';

    public const TYPES = [self::BANK => 'Rekening bank', self::QRIS => 'QRIS'];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * The payment `method` this maps to when a customer pays through it.
     */
    public function paymentType(): string
    {
        return $this->type === self::QRIS ? 'qris' : 'transfer';
    }

    /**
     * QR images are shown to every customer, so they live on the public disk.
     */
    public function qrUrl(): ?string
    {
        return $this->qr_path ? Storage::disk('public')->url($this->qr_path) : null;
    }
}
