<?php

namespace App\Http\Middleware;

use App\Enums\MemberRole;
use App\Services\SubscriptionService;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Derives the merchant tenant from the authenticated user's membership
 * (never from a request parameter) and scopes the rest of the request to it.
 */
class EnsureMerchantTenant
{
    public function __construct(
        private readonly TenantContext $context,
        private readonly SubscriptionService $subscriptions,
    ) {}

    /**
     * `$area` is "billing" for the subscription page (`merchant:billing`), the
     * one place a store suspended for non-payment may still enter.
     */
    public function handle(Request $request, Closure $next, string $area = 'dashboard'): Response
    {
        $user = $request->user();
        $membership = $user?->currentMembership();

        if ($membership === null) {
            if ($user?->is_super_admin) {
                return redirect()->route('admin.tenants.index');
            }

            // A verified account that has not created its store yet continues registration.
            return redirect()->route('onboarding.create');
        }

        abort_if($membership->role === MemberRole::Driver, 403, 'Akses dasbor tidak tersedia untuk peran driver.');

        $tenant = $this->subscriptions->enforce($membership->tenant);

        if (! $tenant->isActive()) {
            $canPay = $tenant->isSuspendedForBilling() && $membership->role->canManage();

            if ($canPay && $area !== 'billing') {
                return redirect()->route('billing.index');
            }

            if (! $canPay) {
                return Inertia::render('merchant-suspended', ['status' => $tenant->status->label(), 'billing' => $tenant->isSuspendedForBilling()])
                    ->toResponse($request)
                    ->setStatusCode(403);
            }
        }

        $this->context->set($tenant);
        $request->attributes->set('tenant', $tenant);
        $request->attributes->set('membership', $membership);

        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        $this->context->set(null);
    }
}
