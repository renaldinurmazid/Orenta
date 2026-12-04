<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $booking_id
 * @property int|null $addon_id
 * @property string $name
 * @property int $quantity
 * @property int $price
 * @property int $total
 */
#[Unguarded]
class BookingAddon extends Model
{
    use BelongsToTenant;
}
