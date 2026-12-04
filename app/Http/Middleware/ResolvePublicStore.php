<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use App\Models\TenantStoreCode;
use App\Services\SubscriptionService;
use App\Support\StoreCode;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves the tenant of a public portal request from the `store` query
 * parameter. The code only selects which public storefront to show; it never
 * grants access to merchant data.
 */
class ResolvePublicStore
{
    public function __construct(
        private readonly TenantContext $context,
        private readonly SubscriptionService $subscriptions,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $raw = $request->query('store', $request->input('store'));
        $code = StoreCode::normalize(is_string($raw) ? $raw : null);

        if ($code === '') {
            return $this->error($request, 'missing');
        }

        $tenant = StoreCode::isValid($code)
            ? Tenant::query()->where('store_code', $code)->first()
            : null;

        if ($tenant === null) {
            $renamed = StoreCode::isValid($code)
                ? TenantStoreCode::query()->with('tenant')->where('code', $code)->first()?->tenant
                : null;

            if ($renamed !== null) {
                return $this->redirectToCurrentCode($request, $renamed);
            }

            return $this->error($request, 'not_found', $code);
        }

        if (! $this->subscriptions->enforce($tenant)->isActive()) {
            return $this->error($request, 'inactive', $code);
        }

        $this->context->set($tenant);
        $request->attributes->set('tenant', $tenant);

        Inertia::share('store', fn () => [
            'name' => $tenant->name,
            'logo' => $tenant->logoUrl(),
            'code' => $tenant->store_code,
            'whatsapp' => $tenant->whatsapp_number,
            'phone' => $tenant->contact_phone,
            'address' => $tenant->address,
            'timezone' => $tenant->timezone,
            'rental_terms' => $tenant->rental_terms,
        ]);

        return $next($request);
    }

    /**
     * Send a link carrying an earlier code to the same page under the current one.
     */
    private function redirectToCurrentCode(Request $request, Tenant $tenant): Response
    {
        $query = [...$request->query(), 'store' => $tenant->store_code];
        $url = $request->url().'?'.http_build_query($query);

        // The signature covers the old code. Sign again only what was valid as received;
        // a tampered or expired link stays invalid and is rejected at the new address.
        if ($request->routeIs('booking.invoice') && $request->hasValidSignature()) {
            $expires = $request->query('expires');

            $url = URL::signedRoute(
                'booking.invoice',
                Arr::except($query, ['expires', 'signature']),
                $expires === null ? null : Carbon::createFromTimestamp((int) $expires),
            );
        }

        // Temporary, because the store may take the old code back. 307 keeps a form submission intact.
        return redirect()->to($url, $request->isMethodSafe() ? 302 : 307);
    }

    private function error(Request $request, string $reason, ?string $code = null): Response
    {
        return Inertia::render('booking/store-error', ['reason' => $reason, 'code' => $code])
            ->toResponse($request)
            ->setStatusCode(404);
    }

    public function terminate(Request $request, Response $response): void
    {
        $this->context->set(null);
    }
}
