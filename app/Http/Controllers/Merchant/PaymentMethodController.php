<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PaymentMethodController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('payment-methods', [
            'methods' => PaymentMethod::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (PaymentMethod $m) => Present::paymentMethod($m))->all(),
            'types' => collect(PaymentMethod::TYPES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $qr = Arr::pull($data, 'qr');

        $method = new PaymentMethod($data);
        $method->tenant_id = $request->attributes->get('tenant')->id;
        $method->sort_order = (int) PaymentMethod::query()->max('sort_order') + 1;

        if ($qr !== null) {
            $method->qr_path = $this->storeQr($method->tenant_id, $qr);
        }

        $method->save();

        $this->flash('success', 'Metode pembayaran ditambahkan.');

        return back();
    }

    public function update(Request $request, PaymentMethod $method): RedirectResponse
    {
        $data = $this->validated($request, $method);
        $qr = Arr::pull($data, 'qr');

        if ($qr !== null) {
            $this->deleteQr($method);
            $data['qr_path'] = $this->storeQr($method->tenant_id, $qr);
        }

        // A method only keeps the fields of its own type.
        if ($data['type'] === PaymentMethod::QRIS) {
            $data['account_number'] = $data['account_name'] = null;
        } elseif ($method->qr_path !== null && ! array_key_exists('qr_path', $data)) {
            $this->deleteQr($method);
            $data['qr_path'] = null;
        }

        $method->update($data);

        $this->flash('success', 'Metode pembayaran diperbarui.');

        return back();
    }

    /**
     * Payments keep a link to the method they were made to, so a method that
     * has been used is switched off instead of deleted.
     */
    public function destroy(PaymentMethod $method): RedirectResponse
    {
        if ($method->payments()->exists()) {
            $method->update(['is_active' => false]);
            $this->flash('info', 'Metode ini sudah dipakai pada pembayaran sehingga dinonaktifkan, bukan dihapus.');
        } else {
            $this->deleteQr($method);
            $method->delete();
            $this->flash('success', 'Metode pembayaran dihapus.');
        }

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?PaymentMethod $existing = null): array
    {
        $isBank = $request->input('type') === PaymentMethod::BANK;
        $needsQr = $request->input('type') === PaymentMethod::QRIS && $existing?->qr_path === null;

        $data = $request->validate([
            'type' => ['required', Rule::in(array_keys(PaymentMethod::TYPES))],
            'name' => ['required', 'string', 'max:100'],
            'account_number' => [Rule::requiredIf($isBank), 'nullable', 'string', 'max:50', 'regex:/^[0-9 \-]+$/'],
            'account_name' => [Rule::requiredIf($isBank), 'nullable', 'string', 'max:100'],
            // Raster only: this file is served from our own origin, so no SVG.
            'qr' => [Rule::requiredIf($needsQr), 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'notes' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ], [
            'account_number.required' => 'Nomor rekening wajib diisi.',
            'account_number.regex' => 'Nomor rekening hanya boleh berisi angka, spasi, dan tanda hubung.',
            'account_name.required' => 'Nama pemilik rekening wajib diisi.',
            'qr.required' => 'Unggah gambar QRIS.',
            'qr.image' => 'File harus berupa gambar.',
            'qr.mimes' => 'Gambar harus berformat JPG, PNG, atau WebP.',
            'qr.max' => 'Ukuran gambar maksimal 4 MB.',
        ]);

        $data['is_active'] ??= true;

        return $data;
    }

    private function storeQr(int $tenantId, UploadedFile $file): string
    {
        return $file->storeAs("tenants/{$tenantId}/payment-methods", Str::uuid().'.'.$file->extension(), 'public')
            ?: throw new \RuntimeException('Gambar QRIS gagal disimpan.');
    }

    private function deleteQr(PaymentMethod $method): void
    {
        if ($method->qr_path !== null) {
            Storage::disk('public')->delete($method->qr_path);
        }
    }
}
