<?php

namespace App\Http\Controllers\Auth;

use App\Enums\MemberRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Onboarding\StoreTenantRequest;
use App\Models\Tenant;
use App\Models\TenantMember;
use App\Services\SubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Last registration step: a verified account creates its store and becomes the owner.
 */
class OnboardingController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if ($this->hasStore($request)) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('auth/onboarding');
    }

    public function store(StoreTenantRequest $request, SubscriptionService $subscriptions): RedirectResponse
    {
        if ($this->hasStore($request)) {
            return redirect()->route('dashboard');
        }

        $user = $request->user();

        DB::transaction(function () use ($request, $user, $subscriptions) {
            $tenant = Tenant::create([
                'name' => $request->validated('business_name'),
                'store_code' => $request->validated('store_code'),
                'contact_phone' => $user->phone,
                'whatsapp_number' => $user->phone,
                ...$subscriptions->trialAttributes(),
            ]);

            TenantMember::create([
                'tenant_id' => $tenant->id,
                'user_id' => $user->id,
                'role' => MemberRole::Owner,
            ]);
        });

        $this->flash('success', 'Toko berhasil dibuat. Selamat datang di Orenta!');

        return redirect()->route('dashboard');
    }

    private function hasStore(Request $request): bool
    {
        return $request->user()->memberships()->exists();
    }
}
