<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\BookingStatus;
use App\Enums\DocumentType;
use App\Http\Controllers\Controller;
use App\Models\Addon;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Vehicle;
use App\Services\AvailabilityService;
use App\Services\BookingService;
use App\Services\PaymentService;
use App\Services\PricingService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(
        private readonly BookingService $bookings,
        private readonly AvailabilityService $availability,
        private readonly PricingService $pricing,
        private readonly PaymentService $payments,
    ) {}

    public function index(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        $filters = $request->validate([
            'status' => ['nullable', Rule::enum(BookingStatus::class)],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $bookings = Booking::query()
            ->with(['vehicle:id,name', 'customer:id,name,phone'])
            ->when($filters['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
            ->when($filters['q'] ?? null, fn ($q, $term) => $q->where(function ($q) use ($term) {
                $q->where('booking_code', 'like', "%{$term}%")
                    ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', "%{$term}%")->orWhere('phone', 'like', "%{$term}%"));
            }))
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('bookings/index', [
            'filters' => $filters,
            'statuses' => collect(BookingStatus::cases())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
            'bookings' => $bookings->through(fn (Booking $b) => [
                'id' => $b->id,
                'code' => $b->booking_code,
                'status' => $b->status->value,
                'status_label' => $b->status->label(),
                'vehicle' => $b->vehicle->name,
                'customer' => $b->customer->name,
                'phone' => $b->customer->phone,
                'start_at' => Present::time($tenant, $b->start_at),
                'end_at' => Present::time($tenant, $b->end_at),
                'total_amount' => $b->total_amount,
                'source' => $b->source,
            ]),
        ]);
    }

    public function create(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        $input = $request->validate([
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date', 'after:start_at'],
            'vehicle_id' => ['nullable', 'integer'],
            'with_driver' => ['nullable', 'boolean'],
            'delivery_fee' => ['nullable', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0'],
            'addons' => ['nullable', 'array'],
            'addons.*' => ['integer', 'min:1', 'max:20'],
        ]);

        $vehicles = Vehicle::query()->where('status', 'active')->orderBy('name')->get();
        $start = isset($input['start_at']) ? $tenant->parseLocal($input['start_at']) : null;
        $end = isset($input['end_at']) ? $tenant->parseLocal($input['end_at']) : null;

        $availableIds = null;
        $quote = null;

        if ($start && $end) {
            $availableIds = $this->availability->filterAvailable($vehicles, $start, $end)->pluck('id')->all();

            $vehicle = $vehicles->firstWhere('id', $input['vehicle_id'] ?? null);

            if ($vehicle) {
                $quote = $this->pricing->quote(
                    $tenant, $vehicle, $start, $end,
                    (bool) ($input['with_driver'] ?? false),
                    $input['addons'] ?? [],
                    (int) ($input['delivery_fee'] ?? 0),
                    (int) ($input['discount'] ?? 0),
                );
            }
        }

        return Inertia::render('bookings/create', [
            'vehicles' => $vehicles->map(fn (Vehicle $v) => [
                'id' => $v->id,
                'name' => $v->name,
                'registration_number' => $v->registration_number,
                'price_per_day' => $v->price_per_day,
                'driver_price_per_day' => $v->driver_price_per_day,
                'self_drive_allowed' => $v->self_drive_allowed,
            ]),
            'available_ids' => $availableIds,
            'addons' => Addon::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'price', 'pricing_type']),
            'quote' => $quote,
            'query' => $input,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');

        $data = $request->validate([
            'vehicle_id' => ['required', 'integer'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9\s\-]{8,20}$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'with_driver' => ['boolean'],
            'pickup_type' => ['required', 'in:pool,airport,delivery'],
            'pickup_location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'addons' => ['nullable', 'array'],
            'addons.*' => ['integer', 'min:1', 'max:20'],
            'delivery_fee' => ['nullable', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0'],
            'confirm_now' => ['boolean'],
            'initial_payment' => ['nullable', 'integer', 'min:1'],
            'payment_method' => ['nullable', Rule::in(['transfer', 'qris', 'cash'])],
        ]);

        $vehicle = Vehicle::query()->where('id', $data['vehicle_id'])->firstOrFail();

        $result = $this->bookings->create(
            $tenant, $vehicle, $tenant->parseLocal($data['start_at']), $tenant->parseLocal($data['end_at']),
            [
                'customer' => ['name' => $data['name'], 'phone' => $data['phone'], 'email' => $data['email'] ?? null],
                'with_driver' => (bool) ($data['with_driver'] ?? false),
                'pickup_type' => $data['pickup_type'],
                'pickup_location' => $data['pickup_location'] ?? null,
                'notes' => $data['notes'] ?? null,
                'addons' => $data['addons'] ?? [],
                'delivery_fee' => $data['delivery_fee'] ?? 0,
                'discount' => $data['discount'] ?? 0,
                'terms_accepted' => true,
            ],
            source: 'manual',
            actor: $request->user(),
            initialStatus: ($data['confirm_now'] ?? false) ? BookingStatus::Confirmed : BookingStatus::AwaitingPayment,
        );

        $booking = $result['booking'];

        if (! empty($data['initial_payment'])) {
            $this->payments->record($booking, [
                'amount' => $data['initial_payment'],
                'method' => $data['payment_method'] ?? 'cash',
                'note' => 'Pembayaran awal saat booking manual',
            ], $request->user(), confirmed: true);
        }

        $this->flash('success', "Booking {$booking->booking_code} dibuat.");

        return to_route('bookings.show', $booking);
    }

    public function show(Request $request, Booking $booking): Response
    {
        $tenant = $request->attributes->get('tenant');
        $booking->load(['vehicle', 'customer', 'addons', 'payments.paymentMethod', 'deposit', 'invoice', 'inspections.photos']);

        $latestDocs = $booking->documents()->orderBy('id')->get()->keyBy(fn ($d) => $d->document_type->value);

        $logs = AuditLog::query()
            ->where('tenant_id', $tenant->id)
            ->where(fn ($q) => $q->where(fn ($q) => $q->where('entity_type', 'Booking')->where('entity_id', $booking->id))
                ->orWhere('changes->booking_id', $booking->id))
            ->with('actor:id,name')
            ->latest('id')
            ->limit(50)
            ->get();

        $reassignable = in_array($booking->status, [BookingStatus::AwaitingPayment, BookingStatus::AwaitingReview, BookingStatus::Confirmed], true)
            ? $this->availability->filterAvailableIgnoring(
                Vehicle::query()->where('status', 'active')->orderBy('name')->get(), $booking,
            )->map(fn (Vehicle $v) => ['id' => $v->id, 'name' => $v->name, 'registration_number' => $v->registration_number])->values()
            : [];

        return Inertia::render('bookings/show', [
            'booking' => [
                ...Present::bookingForCustomer($booking, $tenant),
                'id' => $booking->id,
                'registration_number' => $booking->vehicle->registration_number,
                'vehicle_id' => $booking->vehicle_id,
                'source' => $booking->source,
                'notes' => $booking->notes,
                'cancellation_reason' => $booking->cancellation_reason,
                'terms_accepted_at' => Present::time($tenant, $booking->terms_accepted_at),
                'customer' => [
                    'name' => $booking->customer->name,
                    'phone' => $booking->customer->phone,
                    'email' => $booking->customer->email,
                    'social_media' => $booking->customer->social_media,
                ],
                'status_actions' => $this->actionsFor($booking),
                'status_url' => $tenant->portalUrl('/booking/status', ['code' => $booking->booking_code]),
            ],
            'documents' => collect(DocumentType::cases())
                ->filter(fn (DocumentType $type) => in_array($type, DocumentType::required(), true) || isset($latestDocs[$type->value]))
                ->values()
                ->map(fn (DocumentType $type) => [
                    'type' => $type->value,
                    'label' => $type->label(),
                    'document' => isset($latestDocs[$type->value]) ? [
                        'id' => $latestDocs[$type->value]->id,
                        'status' => $latestDocs[$type->value]->review_status->value,
                        'status_label' => $latestDocs[$type->value]->review_status->label(),
                        'note' => $latestDocs[$type->value]->review_note,
                        'original_name' => $latestDocs[$type->value]->original_name,
                        'uploaded_at' => Present::time($tenant, $latestDocs[$type->value]->created_at),
                    ] : null,
                ])->all(),
            'kyc_required' => $tenant->kyc_required,
            'payments' => $booking->payments->map(fn ($p) => [
                'id' => $p->id,
                'type' => $p->type,
                'amount' => $p->amount,
                'method' => $p->method,
                'account' => $p->paymentMethod?->name,
                'status' => $p->status->value,
                'status_label' => $p->status->label(),
                'reference' => $p->provider_reference,
                'note' => $p->note,
                'has_proof' => $p->proof_key !== null,
                'paid_at' => Present::time($tenant, $p->paid_at),
            ])->values(),
            'deposit' => $booking->deposit ? [
                'amount' => $booking->deposit->amount,
                'deducted_amount' => $booking->deposit->deducted_amount,
                'status' => $booking->deposit->status->value,
                'status_label' => $booking->deposit->status->label(),
                'note' => $booking->deposit->note,
            ] : null,
            'invoice' => $booking->invoice ? [
                'number' => $booking->invoice->invoice_number,
                'status' => $booking->invoice->status,
            ] : null,
            'inspections' => $booking->inspections->map(fn ($i) => [
                'id' => $i->id,
                'phase' => $i->phase->value,
                'phase_label' => $i->phase->label(),
                'odometer' => $i->odometer,
                'fuel_level' => $i->fuel_level,
                'accessories' => $i->accessories ?? [],
                'notes' => $i->notes,
                'damage_notes' => $i->damage_notes,
                'damage_cost_estimate' => $i->damage_cost_estimate,
                'followup_status' => $i->followup_status,
                'signed_by_name' => $i->signed_by_name,
                'signed_at' => Present::time($tenant, $i->signed_at),
                'photos' => $i->photos->map(fn ($ph) => ['id' => $ph->id, 'caption' => $ph->caption])->values(),
            ])->values(),
            'reassignable_vehicles' => $reassignable,
            'activity' => $logs->map(fn (AuditLog $l) => [
                'id' => $l->id,
                'action' => $l->action,
                'actor' => data_get($l, 'actor.name') ?? $l->actor_label ?? 'system',
                'changes' => $l->changes,
                'at' => Present::time($tenant, $l->created_at),
            ]),
        ]);
    }

    public function updateStatus(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:confirm,start,complete,cancel,reject'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        match ($data['action']) {
            'confirm' => $this->bookings->transition($booking, BookingStatus::Confirmed, $request->user(), $data['reason'] ?? 'Dikonfirmasi manual oleh staf'),
            'start' => $this->bookings->startRental($booking, $request->user()),
            'complete' => $this->bookings->finishRental($booking, $request->user()),
            'cancel' => $this->bookings->transition($booking, BookingStatus::Cancelled, $request->user(), $data['reason'] ?? null),
            'reject' => $this->bookings->transition($booking, BookingStatus::Rejected, $request->user(), $data['reason'] ?? null),
            default => throw new \LogicException('Unhandled booking action.'),
        };

        $this->flash('success', 'Status booking diperbarui.');

        return back();
    }

    public function assignVehicle(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate(['vehicle_id' => ['required', 'integer']]);

        $target = Vehicle::query()->where('status', 'active')->where('id', $data['vehicle_id'])->first();

        if ($target === null) {
            throw ValidationException::withMessages(['vehicle_id' => 'Unit tujuan tidak ditemukan.']);
        }

        $this->bookings->assignVehicle($booking, $target, $request->user());

        $this->flash('success', "Booking dipindahkan ke {$target->name}.");

        return back();
    }

    /**
     * @return list<string>
     */
    private function actionsFor(Booking $booking): array
    {
        $actions = [];

        foreach ([
            'confirm' => BookingStatus::Confirmed,
            'cancel' => BookingStatus::Cancelled,
            'reject' => BookingStatus::Rejected,
        ] as $action => $target) {
            if ($booking->status->canTransitionTo($target)) {
                $actions[] = $action;
            }
        }

        if ($booking->status === BookingStatus::Confirmed) {
            $actions[] = 'start';
        }

        if ($booking->status === BookingStatus::InProgress) {
            $actions[] = 'complete';
        }

        return $actions;
    }
}
