<?php

namespace App\Http\Controllers\Booking;

use App\Enums\VehicleStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\StoreBookingRequest;
use App\Models\Addon;
use App\Models\BookingHold;
use App\Models\Tenant;
use App\Models\Vehicle;
use App\Services\AvailabilityService;
use App\Services\BookingService;
use App\Services\PricingService;
use App\Services\Whatsapp\MerchantNotifier;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class PortalController extends Controller
{
    public function __construct(
        private readonly AvailabilityService $availability,
        private readonly BookingService $bookings,
        private readonly PricingService $pricing,
        private readonly MerchantNotifier $merchantNotifier,
    ) {}

    public function index(Request $request): Response
    {
        $tenant = $this->tenant($request);

        $filters = $request->validate([
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date', 'after:start_at'],
            'transmission' => ['nullable', 'in:manual,automatic'],
            'fuel_type' => ['nullable', 'in:petrol,diesel,electric'],
            'category' => ['nullable', 'string', 'max:50'],
            'seats' => ['nullable', 'integer', 'min:1', 'max:60'],
            'service' => ['nullable', 'in:self_drive,with_driver'],
        ]);

        $query = Vehicle::query()
            ->with('photos')
            ->where('status', VehicleStatus::Active->value)
            ->when($filters['transmission'] ?? null, fn ($q, $v) => $q->where('transmission', $v))
            ->when($filters['fuel_type'] ?? null, fn ($q, $v) => $q->where('fuel_type', $v))
            ->when($filters['category'] ?? null, fn ($q, $v) => $q->where('category', $v))
            ->when($filters['seats'] ?? null, fn ($q, $v) => $q->where('seats', '>=', $v))
            ->when(($filters['service'] ?? null) === 'self_drive', fn ($q) => $q->where('self_drive_allowed', true))
            ->when(($filters['service'] ?? null) === 'with_driver', fn ($q) => $q->whereNotNull('driver_price_per_day'))
            ->orderBy('price_per_day');

        $hasRange = isset($filters['start_at'], $filters['end_at']);
        $start = $hasRange ? $tenant->parseLocal($filters['start_at']) : null;
        $end = $hasRange ? $tenant->parseLocal($filters['end_at']) : null;

        if ($hasRange) {
            // Only vehicles free for the whole range (incl. buffer, holds, maintenance).
            $available = $this->availability->filterAvailable($query->get(), $start, $end);
            $page = LengthAwarePaginator::resolveCurrentPage();
            $vehicles = new LengthAwarePaginator(
                $available->forPage($page, 12)->values(), $available->count(), 12, $page,
                ['path' => $request->url(), 'query' => $request->query()],
            );
        } else {
            $vehicles = $query->paginate(12)->withQueryString();
        }

        $days = $hasRange ? $this->pricing->rentalDays($start, $end) : null;

        return Inertia::render('booking/index', [
            'filters' => $filters,
            'days' => $days,
            'vehicles' => $vehicles->through(fn (Vehicle $v) => [
                ...Present::vehicle($v),
                'estimated_total' => $days ? $days * $v->price_per_day : null,
            ]),
            'categories' => Vehicle::query()->where('status', VehicleStatus::Active->value)
                ->whereNotNull('category')->distinct()->orderBy('category')->pluck('category'),
        ]);
    }

    public function show(Request $request, Vehicle $vehicle): Response
    {
        $tenant = $this->tenant($request);
        abort_unless($vehicle->isBookable(), 404);

        $vehicle->load('photos');

        $filters = $request->validate([
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date', 'after:start_at'],
        ]);

        $availability = null;

        if (isset($filters['start_at'], $filters['end_at'])) {
            $start = $tenant->parseLocal($filters['start_at']);
            $end = $tenant->parseLocal($filters['end_at']);
            $availability = [
                'available' => $this->availability->isAvailable($vehicle, $start, $end),
                'days' => $this->pricing->rentalDays($start, $end),
            ];
        }

        return Inertia::render('booking/vehicle', [
            'vehicle' => Present::vehicle($vehicle),
            'filters' => $filters,
            'availability' => $availability,
        ]);
    }

    public function hold(Request $request, Vehicle $vehicle): RedirectResponse
    {
        $tenant = $this->tenant($request);
        abort_unless($vehicle->isBookable(), 404);

        $data = $request->validate([
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
        ]);

        $hold = $this->bookings->createHold(
            $tenant, $vehicle, $tenant->parseLocal($data['start_at']), $tenant->parseLocal($data['end_at']),
        );

        return redirect($tenant->portalUrl('/booking/checkout', ['hold' => $hold->token]));
    }

    public function checkout(Request $request): Response|RedirectResponse
    {
        $tenant = $this->tenant($request);
        $hold = $this->findHold($request->query('hold'));

        if ($hold === null || ! $hold->isUsable()) {
            $this->flash('error', 'Waktu penahanan unit sudah habis. Silakan pilih ulang.');

            return redirect($tenant->portalUrl('/booking'));
        }

        $vehicle = Vehicle::query()->with('photos')->findOrFail($hold->vehicle_id);

        $options = $request->validate([
            'with_driver' => ['nullable', 'boolean'],
            'addons' => ['nullable', 'array'],
            'addons.*' => ['integer', 'min:1', 'max:20'],
            'delivery_fee' => ['nullable', 'integer', 'min:0'],
        ]);

        $quote = $this->pricing->quote(
            $tenant, $vehicle, $hold->start_at, $hold->end_at,
            (bool) ($options['with_driver'] ?? false),
            $options['addons'] ?? [],
            // Delivery surcharge is decided by the merchant, never taken from the customer.
            0,
        );

        return Inertia::render('booking/checkout', [
            'vehicle' => Present::vehicle($vehicle),
            'hold' => [
                'token' => $hold->token,
                'start_at' => Present::time($tenant, $hold->start_at),
                'end_at' => Present::time($tenant, $hold->end_at),
                'expires_at' => Present::time($tenant, $hold->expires_at),
            ],
            'addons' => Addon::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'price', 'pricing_type']),
            'quote' => $quote,
            'dp_percent' => $tenant->dp_percent,
        ]);
    }

    public function store(StoreBookingRequest $request): RedirectResponse
    {
        $tenant = $this->tenant($request);
        $data = $request->validated();

        $hold = $this->findHold($data['hold']);

        if ($hold === null) {
            $this->flash('error', 'Penahanan unit tidak ditemukan. Silakan pilih ulang.');

            return redirect($tenant->portalUrl('/booking'));
        }

        $vehicle = Vehicle::query()->findOrFail($hold->vehicle_id);

        $result = $this->bookings->create(
            $tenant, $vehicle, $hold->start_at, $hold->end_at,
            [
                'customer' => [
                    'name' => $data['name'],
                    'phone' => $data['phone'],
                    'email' => $data['email'] ?? null,
                    'social_media' => $data['social_media'] ?? null,
                ],
                'with_driver' => (bool) ($data['with_driver'] ?? false),
                'pickup_type' => $data['pickup_type'],
                'pickup_location' => $data['pickup_location'] ?? null,
                'notes' => $data['notes'] ?? null,
                'addons' => $data['addons'] ?? [],
                'terms_accepted' => true,
            ],
            source: 'public',
            hold: $hold,
        );

        $this->merchantNotifier->newOrder($tenant, $result['booking']);

        return redirect($tenant->portalUrl('/booking/status', [
            'code' => $result['booking']->booking_code,
            'token' => $result['token'],
        ]));
    }

    private function tenant(Request $request): Tenant
    {
        return $request->attributes->get('tenant');
    }

    private function findHold(mixed $token): ?BookingHold
    {
        return is_string($token) && $token !== ''
            ? BookingHold::query()->where('token', $token)->first()
            : null;
    }
}
