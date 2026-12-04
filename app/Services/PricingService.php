<?php

namespace App\Services;

use App\Models\Addon;
use App\Models\Tenant;
use App\Models\Vehicle;
use Carbon\CarbonInterface;

class PricingService
{
    /**
     * Rental days are charged per started 24-hour block, minimum one day.
     */
    public function rentalDays(CarbonInterface $start, CarbonInterface $end): int
    {
        $minutes = max(0, (int) $start->diffInMinutes($end, true));

        return max(1, (int) ceil($minutes / 1440));
    }

    /**
     * @param  array<int, int>  $addonQuantities  addon_id => quantity
     * @return array{
     *     days: int, unit_price: int, rent_amount: int, addons: list<array{addon_id: int, name: string, quantity: int, price: int, total: int}>,
     *     addons_amount: int, delivery_fee: int, discount: int, total_amount: int, required_payment: int, deposit_amount: int
     * }
     */
    public function quote(
        Tenant $tenant,
        Vehicle $vehicle,
        CarbonInterface $start,
        CarbonInterface $end,
        bool $withDriver = false,
        array $addonQuantities = [],
        int $deliveryFee = 0,
        int $discount = 0,
    ): array {
        $days = $this->rentalDays($start, $end);
        $unitPrice = $withDriver && $vehicle->driver_price_per_day ? $vehicle->driver_price_per_day : $vehicle->price_per_day;
        $rent = $days * $unitPrice;

        $lines = [];
        $addonsAmount = 0;

        if ($addonQuantities !== []) {
            $addons = Addon::query()
                ->where('tenant_id', $tenant->id)
                ->where('is_active', true)
                ->whereIn('id', array_keys($addonQuantities))
                ->get();

            foreach ($addons as $addon) {
                $qty = max(1, (int) $addonQuantities[$addon->id]);
                $total = $addon->price * $qty * ($addon->pricing_type === 'per_day' ? $days : 1);
                $lines[] = ['addon_id' => $addon->id, 'name' => $addon->name, 'quantity' => $qty, 'price' => $addon->price, 'total' => $total];
                $addonsAmount += $total;
            }
        }

        $total = max(0, $rent + $addonsAmount + $deliveryFee - $discount);
        $required = $tenant->dp_percent ? (int) ceil($total * $tenant->dp_percent / 100) : $total;

        return [
            'days' => $days,
            'unit_price' => $unitPrice,
            'rent_amount' => $rent,
            'addons' => $lines,
            'addons_amount' => $addonsAmount,
            'delivery_fee' => $deliveryFee,
            'discount' => $discount,
            'total_amount' => $total,
            'required_payment' => $required,
            'deposit_amount' => $vehicle->deposit_amount,
        ];
    }
}
