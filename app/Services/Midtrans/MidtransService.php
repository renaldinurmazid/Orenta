<?php

namespace App\Services\Midtrans;

use App\Exceptions\MidtransException;
use Exception;
use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Transaction;

/**
 * The only place that talks to the midtrans/midtrans-php library. It knows
 * nothing about subscriptions.
 */
class MidtransService
{
    public function isConfigured(): bool
    {
        return filled(config('midtrans.server_key'));
    }

    /**
     * Open a Snap payment page.
     *
     * @param  array<string, mixed>  $params
     * @return array{token: string, redirect_url: string}
     *
     * @throws MidtransException
     */
    public function createSnapTransaction(array $params): array
    {
        $this->configure();

        if ($enabled = config('midtrans.enabled_payments')) {
            $params['enabled_payments'] = $enabled;
        }

        try {
            $response = Snap::createTransaction($params);
        } catch (Exception $e) {
            throw new MidtransException($e->getMessage(), (int) $e->getCode(), $e);
        }

        if (empty($response->token) || empty($response->redirect_url)) {
            throw new MidtransException('Respons Snap tidak berisi token.');
        }

        return ['token' => (string) $response->token, 'redirect_url' => (string) $response->redirect_url];
    }

    /**
     * The current state of an order according to Midtrans; null while the
     * customer has not chosen a payment method yet.
     *
     * @return array<string, mixed>|null
     *
     * @throws MidtransException
     */
    public function status(string $orderId): ?array
    {
        $this->configure();

        try {
            $response = Transaction::status($orderId);
        } catch (Exception $e) {
            if ((int) $e->getCode() === 404) {
                return null;
            }

            throw new MidtransException($e->getMessage(), (int) $e->getCode(), $e);
        }

        return json_decode((string) json_encode($response), true);
    }

    /**
     * Check that a notification was signed with our server key.
     *
     * @param  array<string, mixed>  $payload
     */
    public function hasValidSignature(array $payload): bool
    {
        $fields = [$payload['order_id'] ?? null, $payload['status_code'] ?? null, $payload['gross_amount'] ?? null];
        $signature = $payload['signature_key'] ?? null;

        // Without a key anybody could compute the signature.
        if (! $this->isConfigured() || ! is_string($signature) || array_filter($fields, 'is_string') !== $fields) {
            return false;
        }

        return hash_equals(hash('sha512', implode('', $fields).config('midtrans.server_key')), $signature);
    }

    private function configure(): void
    {
        if (! $this->isConfigured()) {
            throw new MidtransException('MIDTRANS_SERVER_KEY belum diisi.');
        }

        Config::$serverKey = (string) config('midtrans.server_key');
        Config::$isProduction = (bool) config('midtrans.is_production');
        Config::$isSanitized = true;
        Config::$is3ds = true;
        Config::$curlOptions = [
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => (int) config('midtrans.timeout'),
            // The library reads this key whenever custom curl options are set.
            CURLOPT_HTTPHEADER => [],
        ];
    }
}
