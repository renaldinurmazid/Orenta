<?php

namespace App\Models;

use App\Enums\MessageStatus;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $idempotency_key
 * @property string $recipient
 * @property string $template
 * @property string $message
 * @property MessageStatus $status
 * @property int $attempts
 * @property string|null $related_type
 * @property int|null $related_id
 * @property string|null $provider_message_id
 * @property string|null $last_error
 * @property Carbon|null $sent_at
 */
#[Unguarded]
class WhatsappMessage extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return [
            'status' => MessageStatus::class,
            'attempts' => 'integer',
            'sent_at' => 'datetime',
        ];
    }
}
