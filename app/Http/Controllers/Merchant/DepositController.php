<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DepositController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function receive(Request $request, Booking $booking): RedirectResponse
    {
        $this->payments->receiveDeposit($booking, $request->user());

        $this->flash('success', 'Deposit diterima dan ditahan.');

        return back();
    }

    public function settle(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'deducted_amount' => ['required', 'integer', 'min:0'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->payments->settleDeposit($booking, $data['deducted_amount'], $data['note'] ?? null, $request->user());

        $this->flash('success', 'Deposit diselesaikan.');

        return back();
    }
}
