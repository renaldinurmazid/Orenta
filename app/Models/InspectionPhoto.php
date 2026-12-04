<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $inspection_id
 * @property string $storage_key
 * @property string|null $caption
 * @property array<string, mixed>|null $damage_annotations
 */
#[Unguarded]
class InspectionPhoto extends Model
{
    use BelongsToTenant;

    protected function casts(): array
    {
        return ['damage_annotations' => 'array'];
    }
}
