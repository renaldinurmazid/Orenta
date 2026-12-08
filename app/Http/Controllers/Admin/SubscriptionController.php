<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SubscriptionInvoiceStatus;
use App\Exceptions\MidtransException;
use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPayment;
use App\Models\Tenant;
use App\Services\Midtrans\MidtransService;
use App\Services\SubscriptionPaymentService;
use App\Support\Present;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Super Admin: a view over subscription invoices. Payments are confirmed by
 * Midtrans, never by hand.
 */
class SubscriptionController extends Controller
{
    public function index(Request $request, MidtransService $midtrans): JsonResponse
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(SubscriptionInvoiceStatus::class)],
        ]);

        return response()->json([
            'invoices' => SubscriptionInvoice::query()->with(['tenant', 'latestPayment'])
                ->when($filters['q'] ?? null, fn (Builder $query, string $q) => $query->where(fn (Builder $w) => $w
                    ->whereLike('number', "%{$q}%")
                    ->orWhereIn('tenant_id', Tenant::query()->select('id')->whereLike('name', "%{$q}%")->orWhereLike('store_code', "%{$q}%"))))
                ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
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

    public function refresh(SubscriptionInvoice $invoice, SubscriptionPaymentService $payments): JsonResponse
    {
        try {
            // Every order of the invoice: the paid one is not necessarily the newest.
            $invoice->payments()->get()->each(fn (SubscriptionPayment $p) => $payments->sync($p));
        } catch (MidtransException $e) {
            report($e);

            return response()->json(['message' => 'Midtrans tidak bisa dihubungi.'], 502);
        }

        return response()->json(['message' => 'Status pembayaran diperbarui dari Midtrans.']);
    }
}
