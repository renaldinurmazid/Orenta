<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingHold;
use App\Models\MaintenanceRecord;
use App\Models\Vehicle;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        $data = $request->validate([
            'view' => ['nullable', 'in:month,fleet'],
            'month' => ['nullable', 'date_format:Y-m'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'days' => ['nullable', 'in:7,14,30'],
        ]);

        // Links that carry an explicit window (from/days) keep opening the per-vehicle timeline.
        $view = $data['view'] ?? (isset($data['from']) || isset($data['days']) ? 'fleet' : 'month');
        $todayLocal = $tenant->toLocal(now());

        if ($view === 'month') {
            $monthStart = isset($data['month'])
                ? CarbonImmutable::parse($data['month'].'-01', $tenant->timezone)->startOfDay()
                : $todayLocal->startOfMonth();
            // The grid starts on the Monday of the week that holds the 1st and covers whole weeks.
            $fromLocal = $monthStart->startOfWeek();
            $days = (int) ceil(((int) abs($monthStart->diffInDays($fromLocal)) + $monthStart->daysInMonth) / 7) * 7;
        } else {
            $days = (int) ($data['days'] ?? 14);
            $fromLocal = isset($data['from'])
                ? CarbonImmutable::parse($data['from'], $tenant->timezone)->startOfDay()
                : $todayLocal->startOfDay();
            $monthStart = $fromLocal->startOfMonth();
        }

        $start = $fromLocal->utc();
        $end = $fromLocal->addDays($days)->utc();

        $vehicles = Vehicle::query()->where('status', 'active')->orderBy('name')->get();

        $bookings = Booking::query()
            ->with(['customer:id,name'])
            ->whereIn('status', array_map(fn (BookingStatus $s) => $s->value, BookingStatus::blocking()))
            ->where('start_at', '<', $end)->where('end_at', '>', $start)
            ->get();

        $maintenance = MaintenanceRecord::query()
            ->whereIn('status', MaintenanceRecord::BLOCKING_STATUSES)
            ->where('starts_at', '<', $end)->where('ends_at', '>', $start)
            ->get();

        $holds = BookingHold::query()
            ->where('status', 'active')->where('expires_at', '>', now())
            ->where('start_at', '<', $end)->where('end_at', '>', $start)
            ->get();

        $rows = $vehicles->map(fn (Vehicle $v) => [
            'id' => $v->id,
            'name' => $v->name,
            'registration_number' => $v->registration_number,
            'items' => [
                ...$bookings->where('vehicle_id', $v->id)->map(fn (Booking $b) => [
                    'kind' => 'booking',
                    'id' => $b->id,
                    'label' => $b->customer->name,
                    'sublabel' => $b->booking_code,
                    'tone' => match ($b->status) {
                        BookingStatus::AwaitingPayment, BookingStatus::AwaitingReview => 'pending',
                        default => 'rented',
                    },
                    'status_label' => $b->status->label(),
                    'start_at' => $b->start_at->toIso8601String(),
                    'end_at' => $b->end_at->toIso8601String(),
                ])->values(),
                ...$maintenance->where('vehicle_id', $v->id)->map(fn (MaintenanceRecord $m) => [
                    'kind' => 'maintenance',
                    'id' => $m->id,
                    'label' => 'Perawatan / blokir',
                    'sublabel' => $m->maintenance_type,
                    'tone' => 'blocked',
                    'status_label' => 'Diblokir',
                    'start_at' => $m->starts_at->toIso8601String(),
                    'end_at' => $m->ends_at->toIso8601String(),
                ])->values(),
                ...$holds->where('vehicle_id', $v->id)->map(fn (BookingHold $h) => [
                    'kind' => 'hold',
                    'id' => $h->id,
                    'label' => 'Ditahan (checkout)',
                    'sublabel' => null,
                    'tone' => 'hold',
                    'status_label' => 'Penahanan sementara',
                    'start_at' => $h->start_at->toIso8601String(),
                    'end_at' => $h->end_at->toIso8601String(),
                ])->values(),
            ],
        ]);

        return Inertia::render('calendar', [
            'rows' => $rows,
            'range' => [
                'view' => $view,
                'month' => $monthStart->format('Y-m'),
                'prev_month' => $monthStart->subMonthNoOverflow()->format('Y-m'),
                'next_month' => $monthStart->addMonthNoOverflow()->format('Y-m'),
                'today_month' => $todayLocal->format('Y-m'),
                'from' => $fromLocal->format('Y-m-d'),
                'days' => $days,
                'start_at' => $start->toIso8601String(),
                'end_at' => $end->toIso8601String(),
                'prev' => $fromLocal->subDays($days)->format('Y-m-d'),
                'next' => $fromLocal->addDays($days)->format('Y-m-d'),
                'today' => $todayLocal->format('Y-m-d'),
            ],
            'timezone' => $tenant->timezone,
        ]);
    }
}
