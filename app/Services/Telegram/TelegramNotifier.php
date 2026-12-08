<?php

namespace App\Services\Telegram;

use App\Enums\MemberRole;
use App\Enums\SubscriptionInvoiceStatus;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

use function Illuminate\Support\defer;

/**
 * Alerts for the platform team's Telegram chat. Best effort: a Telegram problem
 * is logged and never affects the registration or payment that triggered it.
 * Messages are plain text, so names typed by users cannot inject formatting.
 */
class TelegramNotifier
{
    public function isConfigured(): bool
    {
        return filled(config('services.telegram.bot_token')) && filled(config('services.telegram.chat_id'));
    }

    public function newRegistration(User $user): void
    {
        $at = now();

        $this->later(fn () => $this->compose('🆕', 'Pendaftar baru', [
            'Nama' => $user->name,
            'WhatsApp' => $user->phone ? '+'.$user->phone : '-',
            'Waktu' => $this->time($at),
        ]));
    }

    public function subscriptionPaid(SubscriptionInvoice $invoice): void
    {
        $this->later(function () use ($invoice) {
            $invoice = $invoice->fresh() ?? $invoice;
            $tenant = Tenant::query()->findOrFail($invoice->tenant_id);
            $owner = $tenant->members()->where('role', MemberRole::Owner)->with('user')->first()?->user;
            $paidCount = SubscriptionInvoice::query()->where('tenant_id', $tenant->id)->where('status', SubscriptionInvoiceStatus::Paid)->count();

            return $this->compose('💰', $paidCount === 1 ? 'Pelanggan baru berlangganan' : 'Langganan diperpanjang', [
                'Toko' => "{$tenant->name} ({$tenant->store_code})",
                'Pemilik' => $owner->name ?? '-',
                'WhatsApp' => $owner?->phone ? '+'.$owner->phone : '-',
                'Tagihan' => $invoice->number,
                'Jumlah' => 'Rp '.number_format($invoice->amount, 0, ',', '.'),
                'Dibayar' => $invoice->paid_at ? $this->time($invoice->paid_at) : '-',
                'Aktif sampai' => $invoice->period_end ? $this->date($invoice->period_end, $tenant->timezone, 'j M Y') : '-',
            ]);
        });
    }

    /**
     * Send right away. Returns false instead of throwing.
     */
    public function send(string $text): bool
    {
        if (! $this->isConfigured()) {
            return false;
        }

        $token = (string) config('services.telegram.bot_token');

        try {
            $response = Http::asForm()->timeout(5)
                ->retry(3, 500, fn (Throwable $e) => $e instanceof ConnectionException
                    || ($e instanceof RequestException && ($e->response->serverError() || $e->response->status() === 429)), throw: false)
                ->post("https://api.telegram.org/bot{$token}/sendMessage", [
                    'chat_id' => config('services.telegram.chat_id'),
                    'text' => $text,
                    'disable_web_page_preview' => 'true',
                ]);

            if ($response->successful()) {
                return true;
            }

            Log::warning('Telegram menolak pesan.', ['status' => $response->status(), 'description' => $response->json('description')]);
        } catch (Throwable $e) {
            // Connection errors quote the URL, which contains the bot token.
            Log::warning('Telegram tidak bisa dihubungi: '.str_replace($token, '***', $e->getMessage()));
        }

        return false;
    }

    /**
     * @param  array<string, string|null>  $fields
     */
    public function compose(string $icon, string $title, array $fields = []): string
    {
        $lines = [$icon.' '.config('app.name').' — '.$title, ''];

        foreach ($fields as $label => $value) {
            // One line per field, whatever the user typed.
            $lines[] = $label.': '.Str::limit(Str::squish((string) $value), 200);
        }

        return trim(implode("\n", $lines));
    }

    /**
     * Send once the data is committed and the user already has their response,
     * so no queue worker is needed and nobody waits for Telegram.
     *
     * @param  callable(): string  $message
     */
    private function later(callable $message): void
    {
        if (! $this->isConfigured()) {
            return;
        }

        DB::afterCommit(fn () => defer(function () use ($message) {
            try {
                $this->send($message());
            } catch (Throwable $e) {
                report($e);
            }
        }, always: true));
    }

    private function time(CarbonInterface $value): string
    {
        return $this->date($value, config('app.admin_timezone'), 'j M Y, H.i').' WIB';
    }

    private function date(CarbonInterface $value, string $timezone, string $format): string
    {
        return $value->copy()->setTimezone($timezone)->locale('id')->translatedFormat($format);
    }
}
