<?php

namespace App\Console\Commands;

use App\Services\Telegram\TelegramNotifier;
use Illuminate\Console\Command;

class TelegramTestCommand extends Command
{
    protected $signature = 'telegram:test';

    protected $description = 'Send a test message to the platform Telegram chat (BOT_TOKEN, CHAT_ID)';

    public function handle(TelegramNotifier $telegram): int
    {
        if (! $telegram->isConfigured()) {
            $this->error('BOT_TOKEN atau CHAT_ID belum diisi di .env.');

            return self::FAILURE;
        }

        if (! $telegram->send($telegram->compose('✅', 'Pesan uji', ['Status' => 'Notifikasi Telegram aktif.']))) {
            $this->error('Gagal mengirim. Lihat storage/logs/laravel.log.');

            return self::FAILURE;
        }

        $this->info('Pesan uji terkirim.');

        return self::SUCCESS;
    }
}
