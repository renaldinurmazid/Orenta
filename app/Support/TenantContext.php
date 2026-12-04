<?php

namespace App\Support;

use App\Models\Tenant;

/**
 * Holds the tenant resolved for the current request (public store code or
 * authenticated merchant membership). Tenant-scoped models read it to
 * constrain every query to one tenant.
 */
class TenantContext
{
    private ?Tenant $tenant = null;

    public function set(?Tenant $tenant): void
    {
        $this->tenant = $tenant;
    }

    public function get(): ?Tenant
    {
        return $this->tenant;
    }

    public function id(): ?int
    {
        return $this->tenant?->id;
    }

    public function require(): Tenant
    {
        return $this->tenant ?? throw new \LogicException('No tenant in the current context.');
    }
}
