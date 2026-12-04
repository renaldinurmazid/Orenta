<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Addon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AddonController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('addons', [
            'addons' => Addon::query()->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Addon::create($this->validated($request));

        $this->flash('success', 'Add-on ditambahkan.');

        return back();
    }

    public function update(Request $request, Addon $addon): RedirectResponse
    {
        $addon->update($this->validated($request));

        return back();
    }

    /**
     * Past bookings keep a snapshot of the add-on, so deleting is safe.
     */
    public function destroy(Addon $addon): RedirectResponse
    {
        $addon->delete();

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'price' => ['required', 'integer', 'min:0'],
            'pricing_type' => ['required', 'in:fixed,per_day'],
            'is_active' => ['boolean'],
        ]);

        $data['is_active'] ??= true;

        return $data;
    }
}
