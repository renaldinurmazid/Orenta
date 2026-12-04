<?php

namespace App\Services;

use App\Exceptions\FonnteException;
use App\Models\PhoneVerification;
use App\Models\User;
use App\Services\Whatsapp\FonnteClient;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

/**
 * One-time codes that prove a user owns the WhatsApp number they registered with.
 *
 * Codes are sent straight through Fonnte with the platform token (there is no
 * tenant yet at registration) and only a keyed hash is stored, so neither the
 * database nor the message log ever holds a usable code.
 */
class PhoneVerificationService
{
    public const CODE_LENGTH = 6;

    public const TTL_MINUTES = 5;

    public const RESEND_AFTER_SECONDS = 60;

    public const MAX_ATTEMPTS = 5;

    public function __construct(private readonly FonnteClient $client) {}

    /**
     * Issue a fresh code and deliver it, replacing any earlier one.
     *
     * @throws ValidationException when resent too soon or when delivery fails
     */
    public function send(User $user): void
    {
        $wait = $this->secondsUntilResend($user);

        if ($wait > 0) {
            throw ValidationException::withMessages(['code' => "Tunggu {$wait} detik sebelum meminta kode baru."]);
        }

        $code = str_pad((string) random_int(0, 10 ** self::CODE_LENGTH - 1), self::CODE_LENGTH, '0', STR_PAD_LEFT);

        PhoneVerification::query()->updateOrCreate(['user_id' => $user->id], [
            'code_hash' => $this->hash($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::TTL_MINUTES),
            'sent_at' => now(),
        ]);

        $message = "Kode verifikasi Orenta Anda: {$code}. Berlaku ".self::TTL_MINUTES.' menit. Jangan bagikan kode ini kepada siapa pun.';

        $token = config('services.fonnte.token');

        if (! $token) {
            if (! app()->isLocal()) {
                throw ValidationException::withMessages(['code' => 'Layanan WhatsApp belum dikonfigurasi. Hubungi admin Orenta.']);
            }

            Log::info("[OTP] {$user->phone}: {$code}");

            return;
        }

        try {
            $this->client->send($token, (string) $user->phone, $message);
        } catch (FonnteException $e) {
            // Let the user retry immediately instead of waiting out the cooldown for a code they never got.
            PhoneVerification::query()->where('user_id', $user->id)->update(['sent_at' => now()->subSeconds(self::RESEND_AFTER_SECONDS)]);
            Log::warning('OTP delivery failed: '.$e->getMessage(), ['user_id' => $user->id]);

            throw ValidationException::withMessages(['code' => 'Kode gagal dikirim ke WhatsApp. Periksa nomor Anda lalu coba lagi.']);
        }
    }

    /**
     * Check a submitted code and mark the phone verified when it matches.
     *
     * @throws ValidationException
     */
    public function verify(User $user, string $code): void
    {
        $error = DB::transaction(function () use ($user, $code): ?string {
            $record = PhoneVerification::query()->where('user_id', $user->id)->lockForUpdate()->first();

            if ($record === null) {
                return 'Belum ada kode. Minta kode baru terlebih dahulu.';
            }

            if ($record->expires_at->isPast()) {
                return 'Kode sudah kedaluwarsa. Minta kode baru.';
            }

            if ($record->attempts >= self::MAX_ATTEMPTS) {
                return 'Terlalu banyak percobaan salah. Minta kode baru.';
            }

            if (! hash_equals($record->code_hash, $this->hash($code))) {
                $record->increment('attempts');

                return 'Kode tidak sesuai.';
            }

            $user->forceFill(['phone_verified_at' => now()])->save();
            $record->delete();

            return null;
        });

        if ($error !== null) {
            throw ValidationException::withMessages(['code' => $error]);
        }
    }

    public function secondsUntilResend(User $user): int
    {
        $sentAt = PhoneVerification::query()->where('user_id', $user->id)->value('sent_at');

        if ($sentAt === null) {
            return 0;
        }

        return max(0, (int) ceil(self::RESEND_AFTER_SECONDS - now()->diffInSeconds($sentAt, true)));
    }

    private function hash(string $code): string
    {
        return hash_hmac('sha256', $code, (string) config('app.key'));
    }
}
