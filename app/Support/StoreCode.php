<?php

namespace App\Support;

use App\Models\Tenant;
use App\Models\TenantStoreCode;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

/**
 * The public code of a store (`?store=kode`). It is derived from the store name
 * and always lowercase.
 */
class StoreCode
{
    public const PATTERN = '/^[a-z0-9-]{3,30}$/';

    /**
     * Words that would be confusing or misleading as a public store code.
     *
     * @var list<string>
     */
    public const RESERVED = ['admin', 'api', 'booking', 'orenta', 'sewarapi', 'support', 'www'];

    public static function normalize(?string $code): string
    {
        return strtolower(trim((string) $code));
    }

    /**
     * "Rental Jaya" becomes "rental-jaya". Keep in step with resources/js/lib/store-code.ts.
     */
    public static function fromName(?string $name): string
    {
        $slug = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower(Str::ascii((string) $name))), '-');

        return rtrim(substr($slug, 0, 30), '-');
    }

    /**
     * Rules for a code derived from a store name.
     *
     * @return array<mixed>
     */
    public static function rules(?int $ignoreTenantId = null): array
    {
        return [
            'required',
            'regex:'.self::PATTERN,
            Rule::notIn(self::RESERVED),
            ...self::availableRules($ignoreTenantId),
        ];
    }

    /**
     * A code is taken while another store uses it, or has ever used it.
     *
     * @return list<Unique>
     */
    public static function availableRules(?int $tenantId = null): array
    {
        $earlier = Rule::unique(TenantStoreCode::class, 'code');

        if ($tenantId !== null) {
            $earlier->where(fn ($query) => $query->where('tenant_id', '!=', $tenantId));
        }

        return [Rule::unique(Tenant::class, 'store_code')->ignore($tenantId), $earlier];
    }

    /**
     * @return array<string, string>
     */
    public static function messages(string $attribute): array
    {
        return [
            "{$attribute}.required" => 'Nama toko harus berisi huruf atau angka.',
            "{$attribute}.regex" => 'Nama toko harus menghasilkan kode toko minimal 3 huruf atau angka.',
            "{$attribute}.unique" => 'Nama toko ini sudah dipakai merchant lain.',
            "{$attribute}.not_in" => 'Nama toko ini tidak diperbolehkan.',
        ];
    }

    public static function isValid(?string $code): bool
    {
        return preg_match(self::PATTERN, self::normalize($code)) === 1;
    }
}
