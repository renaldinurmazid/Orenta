<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\SubscriptionInvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\PlatformSetting;
use App\Models\SubscriptionInvoice;
use App\Services\SubscriptionService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The store's own subscription page. It stays reachable while the store is
 * suspended for billing, because that is where it pays.
 */
class SubscriptionController extends Controller
{
    public function __construct(private readonly SubscriptionService $subscriptions) {}

    public function index(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');
        $this->subscriptions->issueRenewalIfDue($tenant);
        $open = $this->subscriptions->openInvoice($tenant);

        return Inertia::render('billing', [
            'subscription' => [
                'status' => $tenant->status->value,
                'locked' => $tenant->isSuspendedForBilling(),
                'trial_ends_at' => Present::time($tenant, $tenant->trial_ends_at),
                'started_at' => Present::time($tenant, $tenant->subscription_anchor_at),
                'ends_at' => Present::time($tenant, $tenant->subscription_ends_at),
                'can_subscribe' => $open === null && $this->subscriptions->canSubscribe($tenant),
            ],
            'price' => config('billing.price'),
            'invoice' => $open ? Present::subscriptionInvoice($tenant, $open) : null,
            'history' => $tenant->subscriptionInvoices()->where('status', SubscriptionInvoiceStatus::Paid)->latest('id')->limit(24)->get()
                ->map(fn (SubscriptionInvoice $i) => Present::subscriptionInvoice($tenant, $i))->all(),
            'qris_url' => PlatformSetting::qrisUrl(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');
        abort_unless($this->subscriptions->canSubscribe($tenant), 403, 'Tagihan bulan berikutnya dibuat otomatis.');

        $this->subscriptions->issueInvoice($tenant);
        $this->flash('success', 'Tagihan dibuat. Bayar lewat QRIS lalu unggah buktinya.');

        return back();
    }

    public function uploadProof(Request $request, SubscriptionInvoice $invoice): RedirectResponse
    {
        $request->validate(
            ['proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120']],
            ['proof.required' => 'Pilih berkas bukti pembayaran.', 'proof.mimes' => 'Bukti harus berupa JPG, PNG, atau PDF.', 'proof.max' => 'Ukuran bukti maksimal 5 MB.'],
        );

        $this->subscriptions->submitProof($invoice, $request->file('proof'));
        $this->flash('success', 'Bukti pembayaran terkirim. Menunggu verifikasi.');

        return back();
    }

    public function proof(SubscriptionInvoice $invoice): StreamedResponse
    {
        return Present::proofResponse($invoice);
    }
}
