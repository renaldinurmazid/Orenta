<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restricts a route to merchant owners and admins.
 */
class EnsureCanManage
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless($request->attributes->get('membership')?->role->canManage(), 403, 'Hanya owner atau admin yang dapat mengakses halaman ini.');

        return $next($request);
    }
}
