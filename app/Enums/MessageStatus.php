<?php

namespace App\Enums;

enum MessageStatus: string
{
    case Queued = 'queued';
    case Sending = 'sending';
    case Sent = 'sent';
    case Failed = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::Queued => 'Antre',
            self::Sending => 'Mengirim',
            self::Sent => 'Terkirim',
            self::Failed => 'Gagal',
        };
    }
}
