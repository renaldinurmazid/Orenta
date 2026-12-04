<?php

namespace App\Services\Whatsapp;

use InvalidArgumentException;

/**
 * Message templates. Only whitelisted placeholders exist, which keeps identity
 * documents and other sensitive data out of WhatsApp messages by construction.
 */
class WhatsappTemplates
{
    /** @var array<string, string> */
    private const TEMPLATES = [
        'test' => 'Halo, ini pesan uji dari {store}. Abaikan jika Anda tidak mengharapkannya.',
        'merchant_new_order' => "Order baru masuk di {store}!\nKode: {code}\nPelanggan: {customer} ({phone})\nUnit: {vehicle}\nSewa: {start} - {end}\nTotal: {total}\nLihat detail: {link}",
        'booking_created' => "Halo {name}, pesanan {code} di {store} untuk {vehicle} ({start}) sudah kami terima.\nTotal sewa {total}. Selesaikan pembayaran sebelum {deadline}.\nCek status: {link}",
        'payment_received' => "Halo {name}, pembayaran {amount} untuk pesanan {code} telah kami terima. Terima kasih!\nCek status: {link}",
        'booking_confirmed' => "Halo {name}, pesanan {code} ({vehicle}) telah dikonfirmasi. Sampai jumpa pada {start}.\nDetail: {link}",
        'status_changed' => "Halo {name}, status pesanan {code} berubah menjadi: {status}.\nDetail: {link}",
        'invoice_link' => "Halo {name}, berikut invoice {invoice} untuk pesanan {code} di {store}.\nTotal sewa {total}, sisa tagihan {balance}.\nLihat atau cetak invoice: {link}",
        'reminder_h1' => 'Halo {name}, pengingat: sewa {vehicle} ({code}) dimulai besok, {start}. Siapkan KTP dan SIM A asli.',
        'payment_reminder' => 'Halo {name}, pesanan {code} masih memiliki sisa tagihan {amount}. Mohon dilunasi. Detail: {link}',
        'subscription_trial_ending' => "Halo {name}, masa uji coba Orenta untuk {store} berakhir {when} ({date}).\nAgar toko tetap aktif, berlangganan {amount}/bulan di: {link}",
        'subscription_due' => "Halo {name}, tagihan Orenta {invoice} untuk {store} sebesar {amount} jatuh tempo {when} ({date}).\nBayar lewat QRIS lalu unggah buktinya di: {link}",
        'subscription_suspended' => "Halo {name}, toko {store} ditangguhkan karena masa aktif habis pada {date}.\nBayar {amount} untuk mengaktifkannya kembali: {link}",
    ];

    /**
     * Messages from Orenta to a store about its own account. They must leave
     * from the platform number, never from the store's own device.
     */
    public static function isFromPlatform(string $template): bool
    {
        return str_starts_with($template, 'subscription_');
    }

    /**
     * @param  array<string, scalar|null>  $vars
     */
    public function render(string $template, array $vars): string
    {
        $body = self::TEMPLATES[$template] ?? throw new InvalidArgumentException("Template WhatsApp \"{$template}\" tidak dikenal.");

        $text = preg_replace_callback('/\{(\w+)\}/', function (array $m) use ($vars, $template) {
            if (! array_key_exists($m[1], $vars)) {
                throw new InvalidArgumentException("Variabel \"{$m[1]}\" wajib diisi untuk template \"{$template}\".");
            }

            // Braces in user-supplied values could be re-interpreted as placeholders by the provider.
            return str_replace(['{', '}'], '', (string) $vars[$m[1]]);
        }, $body);

        return (string) $text;
    }

    /**
     * @return list<string>
     */
    public function names(): array
    {
        return array_keys(self::TEMPLATES);
    }
}
