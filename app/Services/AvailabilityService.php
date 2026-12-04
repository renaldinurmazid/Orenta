<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\VehicleStatus;
use App\Exceptions\VehicleUnavailableException;
use App\Models\Booking;
use App\Models\BookingHold;
use App\Models\MaintenanceRecord;
use App\Models\Vehicle;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Single source of truth for vehicle availability. The merchant calendar,
 * public search, checkout holds, manual bookings, and vehicle moves all use it.
 *
 * Intervals are [start_at, end_at). Two intervals overlap when
 * existing.start < requested.end AND existing.end > requested.start; the
 * vehicle's buffer_minutes is added around the requested interval so a unit
 * is not bookable again until it has been cleaned/prepared.
 */
class AvailabilityService
{
    /**
     * Blocking items per vehicle id for the requested interval.
     *
     * @param  Collection<int, Vehicle>  $vehicles  vehicles of ONE tenant
     * @return array<int, list<array{type: string, id: int, start_at: CarbonInterface, end_at: CarbonInterface}>>
     */
    public function conflictsByVehicle(
        Collection $vehicles,
        CarbonInterface $start,
        CarbonInterface $end,
        ?int $ignoreBookingId = null,
        ?int $ignoreHoldId = null,
    ): array {
        $result = $vehicles->mapWithKeys(fn (Vehicle $v) => [$v->id => []])->all();

        if ($vehicles->isEmpty()) {
            return $result;
        }

        $tenantId = $vehicles->first()->tenant_id;
        $ids = $vehicles->pluck('id')->all();
        $maxBuffer = (int) $vehicles->max('buffer_minutes');
        $from = $start->copy()->subMinutes($maxBuffer);
        $to = $end->copy()->addMinutes($maxBuffer);
        $now = now();
        $buffers = $vehicles->pluck('buffer_minutes', 'id');

        $items = collect();

        Booking::query()
            ->where('tenant_id', $tenantId)
            ->whereIn('vehicle_id', $ids)
            ->whereIn('status', array_map(fn (BookingStatus $s) => $s->value, BookingStatus::blocking()))
            ->when($ignoreBookingId, fn (Builder $q) => $q->whereKeyNot($ignoreBookingId))
            ->where(function (Builder $q) use ($now) {
                // An unpaid booking whose payment window passed no longer blocks the calendar.
                $q->where('status', '!=', BookingStatus::AwaitingPayment->value)
                    ->orWhereNull('expires_at')
                    ->orWhere('expires_at', '>', $now);
            })
            ->where('start_at', '<', $to)
            ->where('end_at', '>', $from)
            ->get(['id', 'vehicle_id', 'start_at', 'end_at'])
            ->each(fn ($row) => $items->push(['type' => 'booking', 'buffered' => true, 'id' => $row->id, 'vehicle_id' => $row->vehicle_id, 'start' => $row->start_at, 'end' => $row->end_at]));

        BookingHold::query()
            ->where('tenant_id', $tenantId)
            ->whereIn('vehicle_id', $ids)
            ->where('status', 'active')
            ->where('expires_at', '>', $now)
            ->when($ignoreHoldId, fn (Builder $q) => $q->whereKeyNot($ignoreHoldId))
            ->where('start_at', '<', $to)
            ->where('end_at', '>', $from)
            ->get(['id', 'vehicle_id', 'start_at', 'end_at'])
            ->each(fn ($row) => $items->push(['type' => 'hold', 'buffered' => true, 'id' => $row->id, 'vehicle_id' => $row->vehicle_id, 'start' => $row->start_at, 'end' => $row->end_at]));

        MaintenanceRecord::query()
            ->where('tenant_id', $tenantId)
            ->whereIn('vehicle_id', $ids)
            ->whereIn('status', MaintenanceRecord::BLOCKING_STATUSES)
            ->where('starts_at', '<', $to)
            ->where('ends_at', '>', $from)
            ->get(['id', 'vehicle_id', 'starts_at', 'ends_at'])
            ->each(fn ($row) => $items->push(['type' => 'maintenance', 'buffered' => false, 'id' => $row->id, 'vehicle_id' => $row->vehicle_id, 'start' => $row->starts_at, 'end' => $row->ends_at]));

        foreach ($items as $item) {
            $buffer = $item['buffered'] ? (int) $buffers[$item['vehicle_id']] : 0;

            // Re-apply the exact per-vehicle buffer; the SQL window used the max buffer.
            if ($item['start'] < $end->copy()->addMinutes($buffer) && $item['end']->copy()->addMinutes($buffer) > $start) {
                $result[$item['vehicle_id']][] = [
                    'type' => $item['type'],
                    'id' => $item['id'],
                    'start_at' => $item['start'],
                    'end_at' => $item['end'],
                ];
            }
        }

        return $result;
    }

    /**
     * @return list<array{type: string, id: int, start_at: CarbonInterface, end_at: CarbonInterface}>
     */
    public function conflicts(
        Vehicle $vehicle,
        CarbonInterface $start,
        CarbonInterface $end,
        ?int $ignoreBookingId = null,
        ?int $ignoreHoldId = null,
    ): array {
        return $this->conflictsByVehicle(collect([$vehicle]), $start, $end, $ignoreBookingId, $ignoreHoldId)[$vehicle->id];
    }

    public function isAvailable(Vehicle $vehicle, CarbonInterface $start, CarbonInterface $end, ?int $ignoreBookingId = null, ?int $ignoreHoldId = null): bool
    {
        return $vehicle->status === VehicleStatus::Active
            && $this->conflicts($vehicle, $start, $end, $ignoreBookingId, $ignoreHoldId) === [];
    }

    /**
     * @throws VehicleUnavailableException
     */
    public function assertAvailable(Vehicle $vehicle, CarbonInterface $start, CarbonInterface $end, ?int $ignoreBookingId = null, ?int $ignoreHoldId = null, string $field = 'vehicle_id'): void
    {
        if (! $this->isAvailable($vehicle, $start, $end, $ignoreBookingId, $ignoreHoldId)) {
            throw VehicleUnavailableException::forVehicle($field);
        }
    }

    /**
     * Active vehicles of the tenant that are free for the whole interval.
     *
     * @param  Collection<int, Vehicle>  $vehicles
     * @return Collection<int, Vehicle>
     */
    public function filterAvailable(Collection $vehicles, CarbonInterface $start, CarbonInterface $end): Collection
    {
        $conflicts = $this->conflictsByVehicle($vehicles, $start, $end);

        return $vehicles->filter(fn (Vehicle $v) => $v->status === VehicleStatus::Active && $conflicts[$v->id] === [])->values();
    }

    /**
     * Vehicles (other than the booking's current one) that could take over the booking.
     *
     * @param  Collection<int, Vehicle>  $vehicles
     * @return Collection<int, Vehicle>
     */
    public function filterAvailableIgnoring(Collection $vehicles, Booking $booking): Collection
    {
        $conflicts = $this->conflictsByVehicle($vehicles, $booking->start_at, $booking->end_at, $booking->id);

        return $vehicles
            ->filter(fn (Vehicle $v) => $v->id !== $booking->vehicle_id && $v->status === VehicleStatus::Active && $conflicts[$v->id] === [])
            ->values();
    }

    /**
     * Serialise every writer that touches one vehicle's schedule. The vehicle row
     * is locked first (before any non-locking read) so the conflict check inside
     * $callback observes all previously committed reservations. Two concurrent
     * requests for the same unit therefore cannot both pass the check.
     *
     * @template T
     *
     * @param  callable(Vehicle): T  $callback
     * @return T
     */
    public function withVehicleLock(int $vehicleId, int $tenantId, callable $callback): mixed
    {
        return DB::transaction(function () use ($vehicleId, $tenantId, $callback) {
            $vehicle = Vehicle::query()
                ->where('tenant_id', $tenantId)
                ->whereKey($vehicleId)
                ->lockForUpdate()
                ->firstOrFail();

            return $callback($vehicle);
        });
    }
}
