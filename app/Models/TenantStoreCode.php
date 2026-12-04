<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Unguarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A code a store used before. It keeps pointing at that store so shared links
 * survive a rename, and no other store may take it. Deliberately not tenant
 * scoped: it is read before any tenant context exists.
 *
 * @property int $id
 * @property int $tenant_id
 * @property string $code
 */
#[Unguarded]
class TenantStoreCode extends Model
{
    /**
     * @return BelongsTo<Tenant, $this>
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }
}
