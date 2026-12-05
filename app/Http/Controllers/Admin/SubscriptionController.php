<?php

namespace App\Http\Controllers\Admin;

use App\Exceptions\MidtransException;
use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Services\Midtrans\MidtransService;
use App\Services\SubscriptionPaymentService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Super Admin: a view over subscription invoices. Payments are confirmed by
 * Midtrans, never by hand.
 */
class SubscriptionController extends Controller
{
    public function index(MidtransService $midtrans): Response
    {
        return Inertia::render('admin/subscriptions', [
            'invoices' => SubscriptionInvoice::query()->with(['tenant', 'latestPayment'])
                ->orderByRaw("CASE status WHEN 'unpaid' THEN 0 ELSE 1 END")
                ->latest('id')->paginate(20)
                ->through(fn (SubscriptionInvoice $i) => [
                    ...Present::subscriptionInvoice($i->tenant, $i),
                    'store' => $i->tenant->only(['id', 'name', 'store_code']),
                ]),
            // Money that arrived twice or went back: these need a person.
            'attention' => SubscriptionPayment::query()->with('invoice.tenant')
                ->whereIn('status', ['duplicate', 'refunded'])->latest('id')->limit(20)->get()
                ->map(fn (SubscriptionPayment $p) => [
                    'order_id' => $p->order_id,
                    'amount' => $p->amount,
                    'status_label' => $p->status->label(),
                    'store' => $p->invoice->tenant->name,
                ])->all(),
            'midtrans' => ['configured' => $midtrans->isConfigured(), 'production' => (bool) config('midtrans.is_production')],
        ]);
    }

    public function refresh(SubscriptionInvoice $invoice, SubscriptionPaymentService $payments): RedirectResponse
    {
        try {
            // Every order of the invoice: the paid one is not necessarily the newest.
            $invoice->payments()->get()->each(fn (SubscriptionPayment $p) => $payments->sync($p));
        } catch (MidtransException $e) {
            report($e);
            $this->flash('error', 'Midtrans tidak bisa dihubungi.');

            return back();
        }

        $this->flash('success', 'Status pembayaran diperbarui dari Midtrans.');

        return back();
    }
}
