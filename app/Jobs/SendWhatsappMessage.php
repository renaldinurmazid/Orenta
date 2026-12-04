<?php

namespace App\Jobs;

use App\Enums\MessageStatus;
use App\Exceptions\FonnteException;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use App\Services\Whatsapp\FonnteClient;
use App\Services\Whatsapp\WhatsappTemplates;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;
use Throwable;

class SendWhatsappMessage implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /** Capped retries: 1 attempt + 3 retries, then the message is marked failed. */
    public int $tries = 4;

    public int $timeout = 30;

    public function __construct(public readonly int $messageId) {}

    /**
     * @return list<int>
     */
    public function backoff(): array
    {
        return [30, 120, 600];
    }

    public function handle(FonnteClient $client): void
    {
        // Tenant scope is not active in a worker, so look the message up explicitly.
        $message = WhatsappMessage::withoutGlobalScopes()->find($this->messageId);

        // Already sent/failed (e.g. duplicate delivery of this job): never send twice.
        if ($message === null || ! in_array($message->status, [MessageStatus::Queued, MessageStatus::Sending], true)) {
            return;
        }

        $token = $this->tokenFor($message);

        if ($token === null) {
            $this->markFailed($message, 'Token Fonnte belum dikonfigurasi.');

            return;
        }

        $message->update(['status' => MessageStatus::Sending, 'attempts' => $message->attempts + 1]);

        try {
            $result = $client->send($token, $message->recipient, $message->message);
        } catch (FonnteException $e) {
            if ($e->permanent) {
                $this->markFailed($message, $e->getMessage());

                return;
            }

            $message->update(['last_error' => Str::limit($e->getMessage(), 250, '')]);

            throw $e; // let the queue retry with backoff
        }

        $message->update([
            'status' => MessageStatus::Sent,
            'sent_at' => now(),
            'provider_message_id' => $result['id'] ?: null,
            'last_error' => null,
        ]);
    }

    /**
     * Called by the queue once all retries are exhausted.
     */
    public function failed(Throwable $exception): void
    {
        $message = WhatsappMessage::withoutGlobalScopes()->find($this->messageId);

        if ($message !== null && $message->status !== MessageStatus::Sent) {
            $this->markFailed($message, $exception->getMessage());
        }
    }

    private function markFailed(WhatsappMessage $message, string $error): void
    {
        $message->update(['status' => MessageStatus::Failed, 'last_error' => Str::limit($error, 250, '')]);
    }

    /**
     * The tenant's own token wins so messages leave from the merchant's number,
     * except for messages Orenta sends to the store itself.
     */
    private function tokenFor(WhatsappMessage $message): ?string
    {
        if (WhatsappTemplates::isFromPlatform($message->template)) {
            return config('services.fonnte.token') ?: null;
        }

        $tenant = Tenant::query()->find($message->tenant_id);

        return $tenant?->fonnte_token ?: (config('services.fonnte.token') ?: null);
    }
}
