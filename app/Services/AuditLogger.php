<?php

namespace App\Services;

use App\Models\Admin;
use App\Models\AuditLog;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class AuditLogger
{
    /**
     * Append an entry to the audit trail. Never pass identity documents,
     * tokens, or other secrets in $changes.
     *
     * @param  array<string, mixed>  $changes
     */
    public function record(string $action, Model $entity, array $changes = [], User|Admin|null $actor = null, ?string $actorLabel = null): AuditLog
    {
        $actor ??= Auth::user();

        return AuditLog::create([
            'tenant_id' => $entity->tenant_id ?? ($entity instanceof Tenant ? $entity->id : null),
            'actor_user_id' => $actor instanceof User ? $actor->id : null,
            'actor_admin_id' => $actor instanceof Admin ? $actor->id : null,
            'actor_label' => $actorLabel ?? ($actor ? null : 'system'),
            'action' => $action,
            'entity_type' => class_basename($entity),
            'entity_id' => $entity->getKey(),
            'changes' => $changes ?: null,
            'ip_address' => request()->ip(),
        ]);
    }
}
