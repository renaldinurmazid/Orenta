<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * @property string $key
 * @property string|null $value
 */
#[Unguarded]
class PlatformSetting extends Model
{
    public const QRIS_PATH = 'subscription_qris_path';

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    public static function read(string $key): ?string
    {
        return self::query()->find($key)?->value;
    }

    public static function write(string $key, ?string $value): void
    {
        self::query()->updateOrCreate(['key' => $key], ['value' => $value]);
    }

    /**
     * The QRIS that stores pay their subscription to.
     */
    public static function qrisUrl(): ?string
    {
        $path = self::read(self::QRIS_PATH);

        return $path ? Storage::disk('public')->url($path) : null;
    }
}
