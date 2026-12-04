<?php

namespace App\Services\Whatsapp;

use App\Exceptions\FonnteException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

/**
 * Thin HTTP wrapper around https://api.fonnte.com/send. Knows nothing about
 * tenants, queues, or templates.
 */
class FonnteClient
{
    /**
     * Send one text message. Fonnte answers HTTP 200 with `status: false` for
     * business errors (invalid token, device disconnected), so the body decides.
     *
     * @return array{id: string|null, raw: array<string, mixed>}
     *
     * @throws FonnteException
     */
    public function send(string $token, string $target, string $message): array
    {
        try {
            $response = Http::asForm()
                ->withHeaders(['Authorization' => $token])
                ->timeout((int) config('services.fonnte.timeout', 15))
                ->post((string) config('services.fonnte.url'), [
                    'target' => $target,
                    'message' => $message,
                    'countryCode' => '62',
                ]);
        } catch (ConnectionException $e) {
            throw FonnteException::transient('Koneksi ke Fonnte gagal: '.$e->getMessage());
        }

        if ($response->status() === 429 || $response->serverError()) {
            throw FonnteException::transient("Fonnte tidak tersedia (HTTP {$response->status()}).");
        }

        $body = $response->json();

        if (! is_array($body)) {
            throw FonnteException::transient("Respons Fonnte tidak dikenali (HTTP {$response->status()}).");
        }

        if (($body['status'] ?? false) !== true) {
            throw FonnteException::permanent('Fonnte menolak pesan: '.($body['reason'] ?? 'alasan tidak diketahui'));
        }

        $id = $body['id'] ?? null;

        return [
            'id' => is_array($id) ? (string) ($id[0] ?? '') : ($id !== null ? (string) $id : null),
            'raw' => $body,
        ];
    }
}
