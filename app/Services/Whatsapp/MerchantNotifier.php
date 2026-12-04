<?php

namespace App\Services\Whatsapp;

use App\Models\Booking;
use App\Models\Tenant;
use InvalidArgumentException;
use Throwable;

/**
 * Tells the merchant about events in their store. A failure here must never
 * break the customer's booking, so every error is reported and swallowed.
 */
class MerchantNotifier
{
    public function __construct(private readonly WhatsappService $whatsapp) {}

    public function newOrder(Tenant $tenant, Booking $booking): void
    {
        $recipient = $tenant->whatsapp_number ?: $tenant->contact_phone;

        if (blank($recipient)) {
            return;
        }

        try {
            $booking->loadMissing(['customer', 'vehicle']);

            $this->whatsapp->send(
                $tenant,
                $recipient,
                'merchant_new_order',
                [
                    'store' => $tenant->name,
                    'code' => $booking->booking_code,
                    'customer' => $booking->customer->name,
                    'phone' => $booking->customer->phone,
                    'vehicle' => $booking->vehicle->name,
                    'start' => $tenant->toLocal($booking->start_at)->format('d M Y H:i'),
                    'end' => $tenant->toLocal($booking->end_at)->format('d M Y H:i'),
                    'total' => 'Rp '.number_format($booking->total_amount, 0, ',', '.'),
                    'link' => route('bookings.show', $booking),
                ],
                "booking:{$booking->id}:merchant_new_order",
                $booking,
            );
        } catch (InvalidArgumentException) {
            // The merchant saved a number that is not a valid WhatsApp number; nothing to send to.
        } catch (Throwable $e) {
            report($e);
        }
    }
}
