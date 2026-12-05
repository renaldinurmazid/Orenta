<?php

namespace App\Http\Controllers;

use App\Services\SubscriptionPaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The webhook Midtrans calls. Public and without a session: the signature in the
 * body is what authenticates it.
 */
class MidtransNotificationController extends Controller
{
    public function __invoke(Request $request, SubscriptionPaymentService $payments): JsonResponse
    {
        abort_unless($payments->handleNotification($request->json()->all()), 403, 'Tanda tangan tidak valid.');

        return response()->json(['received' => true]);
    }
}
