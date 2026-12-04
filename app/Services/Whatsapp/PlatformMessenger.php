<?php

namespace App\Services\Whatsapp;

use App\Exceptions\FonnteException;
use Illuminate\Support\Facades\Log;

/**
 * Sends account messages (password reset links) straight through Fonnte with
 * the platform token. There is no tenant context for these messages and
 * nothing is stored in the message log, because they carry secrets.
 */
class PlatformMessenger
{
    public function __construct(private readonly FonnteClient $client) {}

    /**
     * @throws FonnteException when the platform is not configured or delivery fails
     */
    public function send(string $phone, string $message): void
    {
        $token = config('services.fonnte.token');

        if (! $token) {
            if (! app()->isLocal()) {
                throw FonnteException::permanent('Token Fonnte platform belum dikonfigurasi.');
            }

            Log::info("[WA] {$phone}: {$message}");

            return;
        }

        $this->client->send($token, $phone, $message);
    }
}
