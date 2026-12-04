<?php

namespace App\Http\Controllers\Merchant;

use App\Enums\VehicleStatus;
use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use App\Models\VehiclePhoto;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    private const TRANSMISSIONS = ['manual', 'automatic'];

    private const FUEL_TYPES = ['petrol', 'diesel', 'electric'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q'));
        $status = (string) $request->query('status');
        $category = (string) $request->query('category');
        $transmission = (string) $request->query('transmission');
        $fuel = (string) $request->query('fuel_type');

        $vehicles = Vehicle::query()
            ->with('photos')
            ->when($search !== '', function ($query) use ($search) {
                $like = '%'.addcslashes($search, '\\%_').'%';

                $query->where(fn ($q) => $q
                    ->where('name', 'like', $like)
                    ->orWhere('brand', 'like', $like)
                    ->orWhere('model', 'like', $like)
                    ->orWhere('registration_number', 'like', $like));
            })
            ->when(VehicleStatus::tryFrom($status), fn ($query, $value) => $query->where('status', $value->value))
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->when(in_array($transmission, self::TRANSMISSIONS, true), fn ($query) => $query->where('transmission', $transmission))
            ->when(in_array($fuel, self::FUEL_TYPES, true), fn ($query) => $query->where('fuel_type', $fuel))
            ->orderBy('name')
            ->paginate(5)
            ->withQueryString();

        return Inertia::render('vehicles/index', [
            'vehicles' => $vehicles->through(fn (Vehicle $v) => Present::vehicle($v)),
            'total' => Vehicle::query()->count(),
            'categories' => Vehicle::query()->whereNotNull('category')->distinct()->orderBy('category')->pluck('category'),
            'filters' => [
                'q' => $search,
                'status' => $status,
                'category' => $category,
                'transmission' => $transmission,
                'fuel_type' => $fuel,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('vehicles/form', ['vehicle' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        $vehicle = Vehicle::create($this->validated($request));

        $this->flash('success', 'Unit ditambahkan. Silakan unggah foto.');

        return to_route('vehicles.edit', $vehicle);
    }

    public function edit(Vehicle $vehicle): Response
    {
        $vehicle->load('photos');

        return Inertia::render('vehicles/form', ['vehicle' => Present::vehicle($vehicle)]);
    }

    public function update(Request $request, Vehicle $vehicle): RedirectResponse
    {
        $vehicle->update($this->validated($request, $vehicle));

        $this->flash('success', 'Data unit diperbarui.');

        return to_route('vehicles.edit', $vehicle);
    }

    /**
     * Vehicles with booking history are deactivated rather than deleted.
     */
    public function destroy(Vehicle $vehicle): RedirectResponse
    {
        if ($vehicle->bookings()->exists()) {
            $vehicle->update(['status' => VehicleStatus::Inactive]);
            $this->flash('info', 'Unit memiliki riwayat booking sehingga dinonaktifkan, bukan dihapus.');
        } else {
            $vehicle->photos->each(fn (VehiclePhoto $p) => Storage::disk('public')->delete($p->storage_key));
            $vehicle->delete();
            $this->flash('success', 'Unit dihapus.');
        }

        return to_route('vehicles.index');
    }

    public function storePhotos(Request $request, Vehicle $vehicle): RedirectResponse
    {
        $request->validate([
            'photos' => ['required', 'array', 'max:10'],
            'photos.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $order = (int) $vehicle->photos()->max('sort_order');

        foreach ($request->file('photos') as $file) {
            $vehicle->photos()->create([
                'tenant_id' => $vehicle->tenant_id,
                'storage_key' => $file->storeAs("tenants/{$vehicle->tenant_id}/vehicles/{$vehicle->id}", Str::uuid().'.'.$file->extension(), 'public'),
                'sort_order' => ++$order,
            ]);
        }

        $this->flash('success', 'Foto diunggah.');

        return back();
    }

    public function destroyPhoto(Vehicle $vehicle, VehiclePhoto $photo): RedirectResponse
    {
        abort_unless($photo->vehicle_id === $vehicle->id, 404);

        Storage::disk('public')->delete($photo->storage_key);
        $photo->delete();

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Vehicle $vehicle = null): array
    {
        // Normalise first so the uniqueness check compares the value that will be stored.
        if (is_string($request->input('registration_number'))) {
            $request->merge(['registration_number' => strtoupper(preg_replace('/\s+/', ' ', trim($request->input('registration_number'))))]);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'year' => ['nullable', 'integer', 'between:1980,'.(now()->year + 1)],
            'registration_number' => [
                'required', 'string', 'max:20',
                Rule::unique('vehicles', 'registration_number')
                    ->where('tenant_id', $request->attributes->get('tenant')->id)
                    ->ignore($vehicle?->id),
            ],
            'category' => ['nullable', 'string', 'max:50'],
            'transmission' => ['required', 'in:manual,automatic'],
            'fuel_type' => ['required', 'in:petrol,diesel,electric'],
            'seats' => ['required', 'integer', 'between:1,60'],
            'luggage' => ['nullable', 'integer', 'between:0,50'],
            'features' => ['nullable', 'array'],
            'features.*' => ['string', 'max:50'],
            'description' => ['nullable', 'string', 'max:3000'],
            'price_per_day' => ['required', 'integer', 'min:0'],
            'driver_price_per_day' => ['nullable', 'integer', 'min:0'],
            'deposit_amount' => ['nullable', 'integer', 'min:0'],
            'self_drive_allowed' => ['boolean'],
            'buffer_minutes' => ['required', 'integer', 'between:0,1440'],
            'status' => ['required', Rule::enum(VehicleStatus::class)],
        ]);

        $data['luggage'] ??= 0;
        $data['deposit_amount'] ??= 0;
        $data['self_drive_allowed'] ??= true;

        if (! $data['self_drive_allowed'] && empty($data['driver_price_per_day'])) {
            $request->validate(['driver_price_per_day' => ['required']], ['driver_price_per_day.required' => 'Isi tarif dengan sopir jika unit tidak bisa lepas kunci.']);
        }

        return $data;
    }
}
