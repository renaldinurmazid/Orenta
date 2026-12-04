<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use App\Services\SubscriptionService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'is_super_admin' => (bool) $request->user()?->is_super_admin,
            ],
            // Shared for every signed-in page (not only merchant routes) so the sidebar also shows on settings pages.
            'merchant' => fn () => $this->merchant($request),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function merchant(Request $request): ?array
    {
        $membership = $request->attributes->get('membership') ?? $request->user()?->currentMembership();
        $tenant = $membership?->tenant;

        if ($tenant === null) {
            return null;
        }

        $canManage = $membership->role->canManage();
        // Suspended for billing: the owner keeps a stripped-down shell around the payment page.
        $locked = $canManage && $tenant->isSuspendedForBilling();

        if (! $tenant->isActive() && ! $locked) {
            return null;
        }

        return [
            'tenant' => [
                'name' => $tenant->name,
                'store_code' => $tenant->store_code,
                'timezone' => $tenant->timezone,
                'portal_url' => $tenant->portalUrl(),
            ],
            'role' => $membership->role->value,
            'can_manage' => $canManage,
            'locked' => $locked,
            'subscription' => $canManage ? $this->subscription($tenant) : null,
        ];
    }

    /**
     * What the reminder banner needs.
     *
     * @return array<string, mixed>
     */
    private function subscription(Tenant $tenant): array
    {
        $end = $tenant->accessEndsAt();

        return [
            'status' => $tenant->status->value,
            'days_left' => $end === null ? null : $tenant->daysUntil($end),
            'invoice_status' => app(SubscriptionService::class)->openInvoice($tenant)?->status->value,
        ];
    }
}
