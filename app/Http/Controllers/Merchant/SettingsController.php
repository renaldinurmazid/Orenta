<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Services\AuditLogger;
use App\Support\StoreCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        return Inertia::render('store-settings', [
            'tenant' => [
                ...$tenant->only([
                    'name', 'store_code', 'contact_phone', 'whatsapp_number', 'address', 'timezone',
                    'hold_minutes', 'payment_deadline_minutes', 'dp_percent', 'kyc_required',
                    'payment_instructions', 'rental_terms',
                ]),
                'portal_url' => $tenant->portalUrl(),
                'logo_url' => $tenant->logoUrl(),
                // Write-only: the token itself is never sent back to the browser.
                'has_fonnte_token' => filled($tenant->fonnte_token),
            ],
            'timezones' => ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'],
        ]);
    }

    /**
     * The store code cannot be typed here, but renaming the store regenerates it.
     * The old code is remembered, so links already shared are redirected.
     */
    public function update(Request $request, AuditLogger $audit): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^\+?[0-9]{8,20}$/'],
            'address' => ['nullable', 'string', 'max:500'],
            'timezone' => ['required', 'in:Asia/Jakarta,Asia/Makassar,Asia/Jayapura'],
            'hold_minutes' => ['required', 'integer', 'between:5,120'],
            'payment_deadline_minutes' => ['required', 'integer', 'between:15,10080'],
            'dp_percent' => ['nullable', 'integer', 'between:1,99'],
            'kyc_required' => ['boolean'],
            'payment_instructions' => ['nullable', 'string', 'max:2000'],
            'rental_terms' => ['nullable', 'string', 'max:5000'],
            'fonnte_token' => ['nullable', 'string', 'max:255'],
            'clear_fonnte_token' => ['boolean'],
            // No SVG: it can carry scripts and this file is served from our own origin.
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['boolean'],
        ], [
            'whatsapp_number.regex' => 'Gunakan format angka, contoh 628123456789.',
            'logo.image' => 'Logo harus berupa gambar.',
            'logo.mimes' => 'Logo harus berformat JPG, PNG, atau WebP.',
            'logo.max' => 'Ukuran logo maksimal 2 MB.',
        ]);

        $oldCode = $tenant->store_code;

        // Only on a rename, so saving other settings never moves the portal address.
        if ($data['name'] !== $tenant->name) {
            $data['store_code'] = StoreCode::fromName($data['name']);
            // Reported on `name`, the field the merchant can actually change.
            Validator::make(['name' => $data['store_code']], ['name' => StoreCode::rules($tenant->id)], StoreCode::messages('name'))->validate();
        }

        $logo = Arr::pull($data, 'logo');
        $removeLogo = (bool) Arr::pull($data, 'remove_logo');

        if ($logo !== null) {
            $old = $tenant->logo_path;
            $data['logo_path'] = $logo->storeAs("tenants/{$tenant->id}/logo", Str::uuid().'.'.$logo->extension(), 'public');
            $old && Storage::disk('public')->delete($old);
        } elseif ($removeLogo && $tenant->logo_path) {
            Storage::disk('public')->delete($tenant->logo_path);
            $data['logo_path'] = null;
        }

        $token = Arr::pull($data, 'fonnte_token');
        $clearToken = (bool) Arr::pull($data, 'clear_fonnte_token');

        if ($clearToken) {
            $data['fonnte_token'] = null;
        } elseif (filled($token)) {
            $data['fonnte_token'] = trim($token);
        }

        DB::transaction(fn () => $tenant->update($data));
        // Field names only: never put the token value into the audit trail.
        $codeChanged = $tenant->store_code !== $oldCode;
        $audit->record('tenant.settings_updated', $tenant, [
            'fields' => array_keys($data),
            ...($codeChanged ? ['store_code' => ['before' => $oldCode, 'after' => $tenant->store_code]] : []),
        ], $request->user());

        $this->flash('success', $codeChanged ? 'Pengaturan toko disimpan. Tautan portal berubah; tautan lama otomatis dialihkan ke yang baru.' : 'Pengaturan toko disimpan.');

        return back();
    }
}
