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
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FinanceController extends Controller
{
    public function index(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        $data = $request->validate(['month' => ['nullable', 'date_format:Y-m']]);
        $month = CarbonImmutable::parse(($data['month'] ?? $tenant->toLocal(now())->format('Y-m')).'-01', $tenant->timezone)->startOfMonth();
        $from = $month->utc();
        $to = $month->endOfMonth()->utc();

        $revenueStatuses = [BookingStatus::Confirmed, BookingStatus::InProgress, BookingStatus::AwaitingDepositRefund, BookingStatus::Completed];

        // Omzet: value of rentals starting in the month (accrual), independent of when cash arrived.
        $omzet = (int) Booking::query()
            ->whereIn('status', array_map(fn ($s) => $s->value, $revenueStatuses))
            ->whereBetween('start_at', [$from, $to])
            ->sum('total_amount');

        $confirmed = Payment::query()->where('status', PaymentStatus::Confirmed->value)->whereBetween('paid_at', [$from, $to]);
        $cashIn = (int) (clone $confirmed)->where('type', 'payment')->sum('amount');
        $refunds = (int) (clone $confirmed)->where('type', 'refund')->sum('amount');

        $expensesQuery = Expense::query()->whereBetween('occurred_at', [$month->toDateString(), $month->endOfMonth()->toDateString()]);
        $expenseTotal = (int) (clone $expensesQuery)->sum('amount');
        $byCategory = (clone $expensesQuery)->selectRaw('category, SUM(amount) as total')->groupBy('category')->pluck('total', 'category');

        // Receivables on active bookings: what is still owed, derived from confirmed payments.
        $active = Booking::query()
            ->whereIn('status', array_map(fn ($s) => $s->value, [...$revenueStatuses, BookingStatus::AwaitingPayment, BookingStatus::AwaitingReview]))
            ->get(['id', 'total_amount']);
        $paidByBooking = Payment::query()->where('status', PaymentStatus::Confirmed->value)
            ->whereIn('booking_id', $active->pluck('id'))
            ->selectRaw("booking_id, SUM(CASE WHEN type = 'refund' THEN -amount ELSE amount END) as paid")
            ->groupBy('booking_id')->pluck('paid', 'booking_id');
        $receivable = (int) $active->sum(fn ($b) => max(0, $b->total_amount - (int) ($paidByBooking[$b->id] ?? 0)));

        return Inertia::render('finance', [
            'month' => $month->format('Y-m'),
            'month_label' => $month->translatedFormat('F Y'),
            'summary' => [
                'omzet' => $omzet,
                'cash_in' => $cashIn,
                'refunds' => $refunds,
                'expenses' => $expenseTotal,
                'cash_flow' => $cashIn - $refunds - $expenseTotal,
                'estimated_profit' => $omzet - $expenseTotal,
                'receivable' => $receivable,
                'deposits_held' => (int) Deposit::query()->where('status', DepositStatus::Held->value)->sum('amount'),
            ],
            'expenses_by_category' => collect(Expense::CATEGORIES)->map(fn ($label, $key) => [
                'category' => $key, 'label' => $label, 'total' => (int) ($byCategory[$key] ?? 0),
            ])->values(),
            'expenses' => $expensesQuery->with('vehicle:id,name')->latest('occurred_at')->latest('id')->paginate(15)->withQueryString()
                ->through(fn (Expense $e) => [
                    'id' => $e->id,
                    'category' => Expense::CATEGORIES[$e->category] ?? $e->category,
                    'amount' => $e->amount,
                    'occurred_at' => $e->occurred_at->format('Y-m-d'),
                    'description' => $e->description,
                    'vehicle' => $e->vehicle?->name,
                ]),
            'vehicles' => Vehicle::query()->orderBy('name')->get(['id', 'name']),
            'categories' => collect(Expense::CATEGORIES)->map(fn ($label, $key) => ['value' => $key, 'label' => $label])->values(),
        ]);
    }

    public function storeExpense(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category' => ['required', Rule::in(array_keys(Expense::CATEGORIES))],
            'amount' => ['required', 'integer', 'min:1'],
            'occurred_at' => ['required', 'date_format:Y-m-d'],
            'description' => ['nullable', 'string', 'max:255'],
            'vehicle_id' => ['nullable', 'integer', Rule::exists('vehicles', 'id')->where('tenant_id', $request->attributes->get('tenant')->id)],
        ]);

        Expense::create([...$data, 'created_by' => $request->user()->id]);

        $this->flash('success', 'Pengeluaran dicatat.');

        return back();
    }

    public function destroyExpense(Expense $expense): RedirectResponse
    {
        $expense->delete();

        return back();
    }
}
