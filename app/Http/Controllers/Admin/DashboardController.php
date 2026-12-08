<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\MessageStatus;
use App\Enums\SubscriptionInvoiceStatus;
use App\Enums\TenantStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\WhatsappMessage;
use App\Support\Present;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Platform-wide figures. Months follow the platform timezone, while
 * timestamps are stored in UTC.
 */
class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $months = (int) ($request->validate(['months' => ['nullable', 'in:3,6,12']])['months'] ?? 6);
        $thisMonth = CarbonImmutable::now(config('app.admin_timezone'))->startOfMonth();
        $series = collect(range($months - 1, 0))->map(fn (int $back) => $this->month($thisMonth->subMonthsNoOverflow($back)));
        $since = $thisMonth->subMonthsNoOverflow($months - 1)->utc();

        $byStatus = Tenant::query()->toBase()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');
        $paying = Tenant::query()->where('status', TenantStatus::Active)->where('subscription_ends_at', '>', now())->count();
        $unpaid = SubscriptionInvoice::query()->where('status', SubscriptionInvoiceStatus::Unpaid);
        $trialsOver = Tenant::query()->whereNotNull('trial_ends_at')->where('trial_ends_at', '<=', now());

        return response()->json([
            'months' => $months,
            'series' => $series->all(),
            'compare' => $this->monthToDate($thisMonth),
            'tenants' => [
                'total' => (int) $byStatus->sum(),
                'by_status' => collect(TenantStatus::cases())->map(fn (TenantStatus $s) => [
                    'value' => $s->value, 'label' => $s->label(), 'total' => (int) ($byStatus[$s->value] ?? 0),
                ])->all(),
                'paying' => $paying,
                // Of the stores whose trial is over, how many went on to pay at least once.
                'trials_over' => (clone $trialsOver)->count(),
                'trials_converted' => (clone $trialsOver)->whereNotNull('subscription_ends_at')->count(),
            ],
            'mrr' => $paying * (int) config('billing.price'),
            'unpaid' => ['count' => (clone $unpaid)->count(), 'amount' => (int) $unpaid->sum('amount')],
            'failed_messages' => WhatsappMessage::query()->where('status', MessageStatus::Failed)->count(),
            'expiring' => $this->expiring(),
            'idle' => $this->idle(),
            'top' => $this->top($since),
        ]);
    }

    /**
     * This month so far against the same stretch of last month, so a month in
     * progress is never compared with a full one.
     *
     * @return array{current: array<string, mixed>, previous: array<string, mixed>}
     */
    private function monthToDate(CarbonImmutable $thisMonth): array
    {
        $now = CarbonImmutable::now(config('app.admin_timezone'));
        $lastMonth = $thisMonth->subMonthNoOverflow();
        // A shorter previous month ends before today's day number: stop at its end.
        $sameMoment = $lastMonth->addSeconds((int) $thisMonth->diffInSeconds($now))->min($thisMonth->subSecond());

        return [
            'current' => $this->figures($thisMonth, $now),
            'previous' => $this->figures($lastMonth, $sameMoment),
        ];
    }

    /**
     * @return array{month: string, revenue: int, tenants: int, bookings: int, booking_value: int}
     */
    private function month(CarbonImmutable $start): array
    {
        return $this->figures($start, $start->addMonthNoOverflow()->subSecond());
    }

    /**
     * @return array{month: string, revenue: int, tenants: int, bookings: int, booking_value: int}
     */
    private function figures(CarbonImmutable $start, CarbonImmutable $end): array
    {
        $range = [$start->utc(), $end->utc()];
        $bookings = Booking::query()->whereBetween('created_at', $range);

        return [
            'month' => $start->format('Y-m'),
            'revenue' => (int) SubscriptionInvoice::query()->where('status', SubscriptionInvoiceStatus::Paid)->whereBetween('paid_at', $range)->sum('amount'),
            'tenants' => Tenant::query()->whereBetween('created_at', $range)->count(),
            'bookings' => (clone $bookings)->count(),
            'booking_value' => (int) $this->successful($bookings)->sum('total_amount'),
        ];
    }

    /**
     * @param  Builder<Booking>  $query
     * @return Builder<Booking>
     */
    private function successful(Builder $query): Builder
    {
        return $query->whereNotIn('status', [BookingStatus::Cancelled, BookingStatus::Rejected, BookingStatus::Expired]);
    }

    /**
     * Trials and paid periods ending within a week: who to follow up.
     *
     * @return list<array<string, mixed>>
     */
    private function expiring(): array
    {
        $window = [now(), now()->addDays(7)];

        return array_values(Tenant::query()
            ->where(fn (Builder $q) => $q
                ->where(fn (Builder $t) => $t->where('status', TenantStatus::Trial)->whereBetween('trial_ends_at', $window))
                ->orWhere(fn (Builder $t) => $t->where('status', TenantStatus::Active)->whereBetween('subscription_ends_at', $window)))
            ->get()
            ->sortBy(fn (Tenant $t) => $t->accessEndsAt())
            ->take(10)
            ->map(fn (Tenant $t) => [
                'id' => $t->id,
                'name' => $t->name,
                'status_label' => $t->status->label(),
                'ends_at' => Present::time($t, $t->accessEndsAt()),
            ])->all());
    }

    /**
     * Open stores older than a month without a single booking in 30 days: churn risk.
     *
     * @return list<array<string, mixed>>
     */
    private function idle(): array
    {
        $cutoff = now()->subDays(30);

        return array_values(Tenant::query()
            ->whereIn('status', [TenantStatus::Trial, TenantStatus::Active])
            ->where('created_at', '<', $cutoff)
            ->whereNotIn('id', Booking::query()->select('tenant_id')->where('created_at', '>=', $cutoff))
            ->oldest('id')->limit(10)->get()
            ->map(fn (Tenant $t) => ['id' => $t->id, 'name' => $t->name, 'status_label' => $t->status->label()])
            ->all());
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function top(CarbonImmutable $since): array
    {
        $rows = $this->successful(Booking::query()->where('created_at', '>=', $since))->toBase()
            ->selectRaw('tenant_id, COUNT(*) as bookings, SUM(total_amount) as value')
            ->groupBy('tenant_id')->orderByDesc('bookings')->orderByDesc('value')->limit(5)->get();
        $names = Tenant::query()->whereIn('id', $rows->pluck('tenant_id'))->pluck('name', 'id');

        return array_values($rows->map(fn (object $r) => [
            'id' => (int) $r->tenant_id,
            'name' => $names[$r->tenant_id] ?? '-',
            'bookings' => (int) $r->bookings,
            'value' => (int) $r->value,
        ])->all());
    }
}
