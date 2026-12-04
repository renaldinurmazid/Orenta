<?php

namespace App\Http\Controllers\Booking;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Support\Present;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The customer's copy of an invoice. Access is the signed URL itself (the
 * `signed` middleware rejects tampered or expired links), so no login or
 * phone check is needed. The tenant comes from the `store` query parameter.
 */
class InvoiceController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $tenant = $request->attributes->get('tenant');

        $booking = Booking::query()
            ->where('booking_code', strtoupper(trim((string) $request->query('code'))))
            ->first();

        abort_if($booking === null, 404);
        $booking->load('invoice');
        abort_if($booking->invoice === null, 404);

        return Inertia::render('invoice', [
            ...Present::invoice($tenant, $booking),
            'viewer' => 'customer',
        ]);
    }
}
