<?php

namespace App\Services\Whatsapp;

use App\Enums\MessageStatus;
use App\Jobs\SendWhatsappMessage;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\UniqueConstraintViolationException;
use InvalidArgumentException;

/**
 * Entry point for sending WhatsApp messages. It never calls the provider
 * directly: it records the message and queues a job, so a slow or failing
 * provider can not block a request.
 */
class WhatsappService
{
    public function __construct(private readonly WhatsappTemplates $templates) {}

    /**
     * Queue a templated message.
     *
     * The idempotency key identifies the business event (for example
     * "booking:42:created"). Calling again with the same key for the same
     * tenant returns the existing message and does not send a second one.
     *
     * @param  array<string, scalar|null>  $vars
     */
    public function send(
        Tenant $tenant,
        string $recipient,
        string $template,
        array $vars,
        string $idempotencyKey,
        ?Model $related = null,
    ): WhatsappMessage {
        $phone = self::normalizePhone($recipient)
            ?? throw new InvalidArgumentException('Nomor WhatsApp tujuan tidak valid.');

        $attributes = ['tenant_id' => $tenant->id, 'idempotency_key' => $idempotencyKey];

        try {
            $message = WhatsappMessage::query()->firstOrCreate($attributes, [
                'recipient' => $phone,
                'template' => $template,
                'message' => $this->templates->render($template, $vars),
                'status' => MessageStatus::Queued,
                'related_type' => $related ? class_basename($related) : null,
                'related_id' => $related?->getKey(),
            ]);
        } catch (UniqueConstraintViolationException) {
            // A concurrent request created it between the lookup and the insert.
            return WhatsappMessage::query()->where($attributes)->firstOrFail();
        }

        if ($message->wasRecentlyCreated) {
            SendWhatsappMessage::dispatch($message->id)->afterCommit();
        }

        return $message;
    }

    /** Shape of a number after {@see self::normalizePhone()}. */
    public const PHONE_PATTERN = '/^62\d{8,13}$/';

    /**
     * Manually re-queue a message that exhausted its retries.
     */
    public function retry(WhatsappMessage $message): WhatsappMessage
    {
        if ($message->status !== MessageStatus::Failed) {
            return $message;
        }

        $message->update(['status' => MessageStatus::Queued, 'attempts' => 0, 'last_error' => null]);

        SendWhatsappMessage::dispatch($message->id)->afterCommit();

        return $message;
    }

    /**
     * Normalise Indonesian numbers to the 62xxxxxxxxxx form; null when implausible.
     */
    public static function normalizePhone(string $raw): ?string
    {
        $digits = preg_replace('/\D+/', '', $raw) ?? '';

        $digits = match (true) {
            str_starts_with($digits, '62') => $digits,
            str_starts_with($digits, '0') => '62'.substr($digits, 1),
            str_starts_with($digits, '8') => '62'.$digits,
            default => $digits,
        };

        return preg_match(self::PHONE_PATTERN, $digits) === 1 ? $digits : null;
    }
}
