<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps accounts whose WhatsApp number is not yet confirmed out of the app.
 */
class EnsurePhoneVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user !== null && $user->phone_verified_at === null) {
            return $request->expectsJson()
                ? abort(403, 'Nomor WhatsApp Anda belum terverifikasi.')
                : redirect()->route('phone.verify');
        }

        return $next($request);
    }
}
