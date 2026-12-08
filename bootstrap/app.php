<?php

use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsureCanManage;
use App\Http\Middleware\EnsureMerchantTenant;
use App\Http\Middleware\EnsurePhoneVerified;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ResolvePublicStore;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        // Called by Midtrans' servers; the signature in the body authenticates it.
        $middleware->preventRequestForgery(except: ['midtrans/notification']);

        $middleware->alias([
            'admin' => EnsureAdmin::class,
            'merchant' => EnsureMerchantTenant::class,
            'merchant.manage' => EnsureCanManage::class,
            'phone.verified' => EnsurePhoneVerified::class,
            'public.store' => ResolvePublicStore::class,
        ]);

        // Tenant context must exist before route-model binding so bound models are tenant-scoped.
        $middleware->prependToPriorityList(before: SubstituteBindings::class, prepend: ResolvePublicStore::class);
        $middleware->prependToPriorityList(before: SubstituteBindings::class, prepend: EnsureMerchantTenant::class);
        // An unverified account must be stopped before the tenant lookup sends it elsewhere.
        $middleware->prependToPriorityList(before: EnsureMerchantTenant::class, prepend: EnsurePhoneVerified::class);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
