<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PaymentController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function store(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:1'],
            'method' => ['required', Rule::in(['transfer', 'qris', 'cash'])],
            'reference' => ['nullable', 'string', 'max:100'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->payments->record($booking, $data, $request->user(), confirmed: true);

        $this->flash('success', 'Pembayaran dicatat.');

        return back();
    }

    public function confirm(Request $request, Payment $payment): RedirectResponse
    {
        $this->payments->confirm($payment, $request->user());

        $this->flash('success', 'Pembayaran dikonfirmasi.');

        return back();
    }

    public function reject(Request $request, Payment $payment): RedirectResponse
    {
        $data = $request->validate(['note' => ['nullable', 'string', 'max:255']]);

        $this->payments->reject($payment, $request->user(), $data['note'] ?? null);

        $this->flash('info', 'Pembayaran ditolak.');

        return back();
    }

    public function refund(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:1'],
            'method' => ['required', Rule::in(['transfer', 'qris', 'cash'])],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->payments->refund($booking, $data['amount'], $data['method'], $data['note'] ?? null, $request->user());

        $this->flash('success', 'Pengembalian dana dicatat.');

        return back();
    }

    /**
     * Payment proofs are private; stream them only through this tenant-scoped route.
     */
    public function proof(Payment $payment): StreamedResponse
    {
        abort_unless($payment->proof_key && Storage::disk('local')->exists($payment->proof_key), 404);

        return Storage::disk('local')->response($payment->proof_key, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
