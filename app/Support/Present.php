<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\PaymentMethod;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use App\Models\Vehicle;
use Carbon\CarbonInterface;

/**
 * Maps models to the plain arrays sent to Inertia pages. Timestamps are sent
 * as UTC ISO-8601 plus a `*_local` wall-clock string in the tenant timezone
 * (usable directly in datetime-local inputs).
 */
class Present
{
    /**
     * @return array{iso: string, local: string}|null
     */
    public static function time(Tenant $tenant, ?CarbonInterface $value): ?array
    {
        if ($value === null) {
            return null;
        }

        return [
            'iso' => $value->copy()->utc()->toIso8601String(),
            'local' => $tenant->toLocal($value)->format('Y-m-d\TH:i'),
        ];
    }

    /**
     * For records that belong to the platform rather than one store.
     *
     * @return array{iso: string, local: string}|null
     */
    public static function platformTime(?CarbonInterface $value): ?array
    {
        if ($value === null) {
            return null;
        }

        return [
            'iso' => $value->copy()->utc()->toIso8601String(),
            'local' => $value->copy()->setTimezone(config('app.admin_timezone'))->format('Y-m-d\TH:i'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function vehicle(Vehicle $vehicle, bool $withPhotos = true): array
    {
        $photos = $withPhotos && $vehicle->relationLoaded('photos')
            ? $vehicle->photos->map(fn ($p) => ['id' => $p->id, 'url' => $p->url()])->values()->all()
            : [];

        return [
            'id' => $vehicle->id,
            'name' => $vehicle->name,
            'brand' => $vehicle->brand,
            'model' => $vehicle->model,
            'year' => $vehicle->year,
            'registration_number' => $vehicle->registration_number,
            'category' => $vehicle->category,
            'transmission' => $vehicle->transmission,
            'fuel_type' => $vehicle->fuel_type,
            'seats' => $vehicle->seats,
            'luggage' => $vehicle->luggage,
            'features' => $vehicle->features ?? [],
            'description' => $vehicle->description,
            'price_per_day' => $vehicle->price_per_day,
            'driver_price_per_day' => $vehicle->driver_price_per_day,
            'deposit_amount' => $vehicle->deposit_amount,
            'self_drive_allowed' => $vehicle->self_drive_allowed,
            'buffer_minutes' => $vehicle->buffer_minutes,
            'status' => $vehicle->status->value,
            'photo' => $photos[0]['url'] ?? null,
            'photos' => $photos,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function subscriptionInvoice(Tenant $tenant, SubscriptionInvoice $invoice): array
    {
        $payment = $invoice->latestPayment;

        return [
            'id' => $invoice->id,
            'number' => $invoice->number,
            'amount' => $invoice->amount,
            'status' => $invoice->status->value,
            'status_label' => $invoice->status->label(),
            'due_at' => self::time($tenant, $invoice->due_at),
            'period_start' => self::time($tenant, $invoice->period_start),
            'period_end' => self::time($tenant, $invoice->period_end),
            'paid_at' => self::time($tenant, $invoice->paid_at),
            'payment' => $payment ? [
                'order_id' => $payment->order_id,
                'status' => $payment->status->value,
                'status_label' => $payment->status->label(),
                'type' => $payment->payment_type,
                'expires_at' => self::time($tenant, $payment->expires_at),
            ] : null,
        ];
    }

    /**
     * Booking summary safe for the customer (no identity documents or internal notes).
     */
    /**
     * @return array<string, mixed>
     */
    public static function bookingForCustomer(Booking $booking, Tenant $tenant): array
    {
        $paid = $booking->paidAmount();

        return [
            'code' => $booking->booking_code,
            'status' => $booking->status->value,
            'status_label' => $booking->status->label(),
            'vehicle' => $booking->vehicle->name,
            'registration_number' => in_array($booking->status->value, ['confirmed', 'in_progress', 'awaiting_deposit_refund', 'completed'], true)
                ? $booking->vehicle->registration_number : null,
            'customer_name' => $booking->customer->name,
            'start_at' => self::time($tenant, $booking->start_at),
            'end_at' => self::time($tenant, $booking->end_at),
            'with_driver' => $booking->with_driver,
            'pickup_type' => $booking->pickup_type,
            'pickup_location' => $booking->pickup_location,
            'rental_days' => $booking->rental_days,
            'rent_amount' => $booking->rent_amount,
            'addons_amount' => $booking->addons_amount,
            'delivery_fee' => $booking->delivery_fee,
            'discount' => $booking->discount,
            'total_amount' => $booking->total_amount,
            'required_payment' => $booking->required_payment,
            'deposit_amount' => $booking->deposit_amount,
            'paid_amount' => $paid,
            'balance_due' => max(0, $booking->total_amount - $paid),
            'expires_at' => self::time($tenant, $booking->expires_at),
            'addons' => $booking->addons->map(fn ($a) => [
                'name' => $a->name, 'quantity' => $a->quantity, 'total' => $a->total,
            ])->values()->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function paymentMethod(PaymentMethod $method): array
    {
        return [
            'id' => $method->id,
            'type' => $method->type,
            'type_label' => PaymentMethod::TYPES[$method->type] ?? $method->type,
            'name' => $method->name,
            'account_number' => $method->account_number,
            'account_name' => $method->account_name,
            'qr_url' => $method->qrUrl(),
            'notes' => $method->notes,
            'is_active' => $method->is_active,
        ];
    }

    /**
     * The accounts a customer can pay to, in the order the merchant arranged them.
     *
     * @return list<array<string, mixed>>
     */
    public static function activePaymentMethods(): array
    {
        return array_values(PaymentMethod::query()->where('is_active', true)->orderBy('sort_order')->orderBy('id')->get()
            ->map(fn (PaymentMethod $m) => self::paymentMethod($m))->all());
    }

    /**
     * Everything the invoice page needs. Shared by the merchant view and the
     * customer's signed link so both always show the same document.
     *
     * @return array<string, mixed>
     */
    public static function invoice(Tenant $tenant, Booking $booking): array
    {
        $booking->loadMissing(['vehicle', 'customer', 'addons', 'invoice', 'deposit']);

        return [
            'invoice' => [
                'number' => $booking->invoice->invoice_number,
                'status' => $booking->invoice->status,
                'issued_at' => self::time($tenant, $booking->invoice->issued_at),
            ],
            'merchant' => [
                ...$tenant->only(['name', 'address', 'contact_phone', 'whatsapp_number']),
                'logo' => $tenant->logoUrl(),
            ],
            'booking' => [
                ...self::bookingForCustomer($booking, $tenant),
                'id' => $booking->id,
                'customer' => ['name' => $booking->customer->name, 'phone' => $booking->customer->phone],
                'unit_price' => $booking->rental_days ? intdiv($booking->rent_amount, $booking->rental_days) : $booking->rent_amount,
            ],
            'deposit' => $booking->deposit?->only(['amount']),
            'payment_methods' => self::activePaymentMethods(),
        ];
    }
}
