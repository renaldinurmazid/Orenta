<?php

namespace App\Http\Controllers\Merchant;

use App\Exceptions\VehicleUnavailableException;
use App\Http\Controllers\Controller;
use App\Models\MaintenanceRecord;
use App\Models\Vehicle;
use App\Services\AuditLogger;
use App\Services\AvailabilityService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MaintenanceController extends Controller
{
    public const TYPES = [
        'service' => 'Servis berkala',
        'repair' => 'Perbaikan',
        'inspection' => 'Uji KIR / pajak',
        'internal_use' => 'Pemakaian internal',
        'other' => 'Lainnya',
    ];

    public function __construct(
        private readonly AvailabilityService $availability,
        private readonly AuditLogger $audit,
    ) {}

    public function index(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        return Inertia::render('maintenance', [
            'records' => MaintenanceRecord::query()->with('vehicle:id,name')->latest('starts_at')->paginate(15)
                ->through(fn (MaintenanceRecord $m) => [
                    'id' => $m->id,
                    'vehicle' => $m->vehicle->name,
                    'type' => self::TYPES[$m->maintenance_type] ?? $m->maintenance_type,
                    'starts_at' => Present::time($tenant, $m->starts_at),
                    'ends_at' => Present::time($tenant, $m->ends_at),
                    'cost' => $m->cost,
                    'odometer' => $m->odometer,
                    'status' => $m->status,
                    'notes' => $m->notes,
                ]),
            'vehicles' => Vehicle::query()->orderBy('name')->get(['id', 'name']),
            'types' => collect(self::TYPES)->map(fn ($label, $key) => ['value' => $key, 'label' => $label])->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');

        $data = $request->validate([
            'vehicle_id' => ['required', 'integer', Rule::exists('vehicles', 'id')->where('tenant_id', $tenant->id)],
            'maintenance_type' => ['required', Rule::in(array_keys(self::TYPES))],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'odometer' => ['nullable', 'integer', 'min:0'],
            'cost' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $start = $tenant->parseLocal($data['starts_at']);
        $end = $tenant->parseLocal($data['ends_at']);

        // Same lock + conflict check as bookings: a block may not overlap an existing reservation.
        $record = $this->availability->withVehicleLock($data['vehicle_id'], $tenant->id, function (Vehicle $vehicle) use ($data, $start, $end, $tenant) {
            if ($this->availability->conflicts($vehicle, $start, $end) !== []) {
                throw VehicleUnavailableException::forVehicle('starts_at');
            }

            return MaintenanceRecord::create([
                'tenant_id' => $tenant->id,
                'vehicle_id' => $vehicle->id,
                'maintenance_type' => $data['maintenance_type'],
                'starts_at' => $start,
                'ends_at' => $end,
                'odometer' => $data['odometer'] ?? null,
                'cost' => $data['cost'] ?? 0,
                'notes' => $data['notes'] ?? null,
                'status' => 'scheduled',
            ]);
        });

        $this->audit->record('maintenance.created', $record, ['vehicle_id' => $record->vehicle_id], $request->user());
        $this->flash('success', 'Unit diblokir untuk periode tersebut.');

        return back();
    }

    public function update(Request $request, MaintenanceRecord $record): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:scheduled,in_progress,done,cancelled'],
            'cost' => ['nullable', 'integer', 'min:0'],
        ]);

        $record->update(array_filter($data, fn ($v) => $v !== null));
        $this->audit->record('maintenance.updated', $record, ['status' => $record->status], $request->user());

        return back();
    }
}
