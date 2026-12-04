<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\BookingStatus;
use App\Enums\DepositStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Deposit;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Vehicle;
use App\Support\Present;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');
        $localNow = $tenant->toLocal(now());
        $dayStart = $localNow->startOfDay()->utc();
        $dayEnd = $localNow->endOfDay()->utc();
        $monthStart = $localNow->startOfMonth()->utc();
        $monthEnd = $localNow->endOfMonth()->utc();

        $prevStart = $localNow->subMonthNoOverflow()->startOfMonth();
        $prevEnd = $prevStart->endOfMonth();

        $cashIn = Payment::query()->where('status', PaymentStatus::Confirmed->value)
            ->whereBetween('paid_at', [$monthStart, $monthEnd]);
        $prevCashIn = Payment::query()->where('status', PaymentStatus::Confirmed->value)
            ->whereBetween('paid_at', [$prevStart->utc(), $prevEnd->utc()]);

        $upcoming = Booking::query()
            ->with(['vehicle:id,name', 'customer:id,name,phone'])
            ->whereIn('status', [BookingStatus::Confirmed->value, BookingStatus::InProgress->value])
            ->where('end_at', '>=', now())
            ->where('start_at', '<=', now()->addDays(7))
            ->orderBy('start_at')
            ->limit(8)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'pickups_today' => Booking::query()->where('status', BookingStatus::Confirmed->value)->whereBetween('start_at', [$dayStart, $dayEnd])->count(),
                'returns_today' => Booking::query()->where('status', BookingStatus::InProgress->value)->whereBetween('end_at', [$dayStart, $dayEnd])->count(),
                'active_rentals' => Booking::query()->where('status', BookingStatus::InProgress->value)->count(),
                'awaiting_payment' => Booking::query()->where('status', BookingStatus::AwaitingPayment->value)->count(),
                'awaiting_review' => Booking::query()->where('status', BookingStatus::AwaitingReview->value)->count(),
                'pending_payments' => Payment::query()->where('status', PaymentStatus::Pending->value)->count(),
                'vehicles' => Vehicle::query()->where('status', 'active')->count(),
                'month_cash_in' => (int) (clone $cashIn)->where('type', 'payment')->sum('amount'),
                'month_refunds' => (int) (clone $cashIn)->where('type', 'refund')->sum('amount'),
                'month_expenses' => (int) Expense::query()->whereBetween('occurred_at', [$localNow->startOfMonth()->toDateString(), $localNow->endOfMonth()->toDateString()])->sum('amount'),
                'prev_month_cash_in' => (int) (clone $prevCashIn)->where('type', 'payment')->sum('amount'),
                'prev_month_refunds' => (int) (clone $prevCashIn)->where('type', 'refund')->sum('amount'),
                'prev_month_expenses' => (int) Expense::query()->whereBetween('occurred_at', [$prevStart->toDateString(), $prevEnd->toDateString()])->sum('amount'),
                'deposits_held' => (int) Deposit::query()->where('status', DepositStatus::Held->value)->sum('amount'),
            ],
            'upcoming' => $upcoming->map(fn (Booking $b) => [
                'id' => $b->id,
                'code' => $b->booking_code,
                'status' => $b->status->value,
                'status_label' => $b->status->label(),
                'vehicle' => $b->vehicle->name,
                'customer' => $b->customer->name,
                'customer_phone' => $b->customer->phone,
                'start_at' => Present::time($tenant, $b->start_at),
                'end_at' => Present::time($tenant, $b->end_at),
            ]),
            'month_label' => $localNow->translatedFormat('F Y'),
            'prev_month_label' => $prevStart->translatedFormat('F Y'),
        ]);
    }
}
