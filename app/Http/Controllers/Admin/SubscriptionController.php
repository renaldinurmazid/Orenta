<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PlatformSetting;
use App\Models\SubscriptionInvoice;
use App\Services\SubscriptionService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Super Admin: the platform QRIS and manual verification of subscription payments.
 */
class SubscriptionController extends Controller
{
    public function __construct(private readonly SubscriptionService $subscriptions) {}

    public function index(): Response
    {
        return Inertia::render('admin/subscriptions', [
            // Payments waiting for a decision come first.
            'invoices' => SubscriptionInvoice::query()->with('tenant')
                ->orderByRaw("CASE status WHEN 'pending' THEN 0 WHEN 'unpaid' THEN 1 ELSE 2 END")
                ->latest('id')->paginate(20)
                ->through(fn (SubscriptionInvoice $i) => [
                    ...Present::subscriptionInvoice($i->tenant, $i),
                    'store' => $i->tenant->only(['id', 'name', 'store_code']),
                ]),
            'qris_url' => PlatformSetting::qrisUrl(),
        ]);
    }

    public function updateQris(Request $request): RedirectResponse
    {
        // Raster only: this file is served from our own origin, so no SVG.
        $request->validate(
            ['qris' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096']],
            ['qris.required' => 'Pilih gambar QRIS.', 'qris.image' => 'File harus berupa gambar.', 'qris.max' => 'Ukuran gambar maksimal 4 MB.'],
        );

        $file = $request->file('qris');
        $old = PlatformSetting::read(PlatformSetting::QRIS_PATH);
        $path = $file->storeAs('platform/qris', Str::uuid().'.'.$file->extension(), 'public')
            ?: throw new \RuntimeException('Gambar QRIS gagal disimpan.');

        PlatformSetting::write(PlatformSetting::QRIS_PATH, $path);
        $old && Storage::disk('public')->delete($old);

        $this->flash('success', 'QRIS langganan disimpan.');

        return back();
    }

    public function approve(Request $request, SubscriptionInvoice $invoice): RedirectResponse
    {
        $this->subscriptions->approve($invoice, $request->user());
        $this->flash('success', 'Pembayaran disetujui dan masa aktif toko diperpanjang.');

        return back();
    }

    public function reject(Request $request, SubscriptionInvoice $invoice): RedirectResponse
    {
        $data = $request->validate(['note' => ['required', 'string', 'max:255']], ['note.required' => 'Tulis alasan penolakan.']);

        $this->subscriptions->reject($invoice, $request->user(), $data['note']);
        $this->flash('success', 'Pembayaran ditolak.');

        return back();
    }

    public function proof(SubscriptionInvoice $invoice): StreamedResponse
    {
        return Present::proofResponse($invoice);
    }
}
