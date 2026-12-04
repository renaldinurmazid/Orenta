<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\AuditLogger;
use App\Services\Whatsapp\WhatsappService;
use App\Support\Present;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class InvoiceController extends Controller
{
    /** How long the customer's invoice link stays valid. */
    private const LINK_VALID_DAYS = 30;

    public function show(Request $request, Booking $booking): Response
    {
        $tenant = $request->attributes->get('tenant');
        $booking->load(['vehicle', 'customer', 'addons', 'invoice', 'deposit']);

        abort_if($booking->invoice === null, 404);

        return Inertia::render('invoice', [
            ...Present::invoice($tenant, $booking),
            'viewer' => 'merchant',
        ]);
    }

    /**
     * Text the customer a signed link to their invoice. The link is a bearer
     * credential: anyone holding it can read the invoice until it expires.
     */
    public function send(Request $request, Booking $booking, WhatsappService $whatsapp, AuditLogger $audit): RedirectResponse
    {
        $tenant = $request->attributes->get('tenant');
        $booking->load(['customer', 'invoice']);

        abort_if($booking->invoice === null, 404);

        $link = URL::temporarySignedRoute(
            'booking.invoice',
            now()->addDays(self::LINK_VALID_DAYS),
            ['store' => $tenant->store_code, 'code' => $booking->booking_code],
        );

        try {
            $whatsapp->send(
                $tenant,
                $booking->customer->phone,
                'invoice_link',
                [
                    'name' => $booking->customer->name,
                    'store' => $tenant->name,
                    'code' => $booking->booking_code,
                    'invoice' => $booking->invoice->invoice_number,
                    'total' => self::rupiah($booking->total_amount),
                    'balance' => self::rupiah(max(0, $booking->total_amount - $booking->paidAmount())),
                    'link' => $link,
                ],
                // A double click inside the same minute is one message; a deliberate resend later is allowed.
                "invoice-link:{$booking->id}:".intdiv(now()->getTimestamp(), 60),
                $booking,
            );
        } catch (InvalidArgumentException) {
            $this->flash('error', 'Nomor WhatsApp pelanggan tidak valid, invoice tidak dapat dikirim.');

            return back();
        }

        // Never log the link itself: it grants access to the invoice.
        $audit->record('invoice.link_sent', $booking, ['invoice' => $booking->invoice->invoice_number], $request->user());

        $this->flash('success', "Tautan invoice dikirim ke WhatsApp {$booking->customer->name}.");

        return back();
    }

    private static function rupiah(int $amount): string
    {
        return 'Rp '.number_format($amount, 0, ',', '.');
    }
}
