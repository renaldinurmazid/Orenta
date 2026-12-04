<?php

namespace App\Enums;

enum MemberRole: string
{
    case Owner = 'owner';
    case Admin = 'admin';
    case Staff = 'staff';
    case Driver = 'driver';

    public function label(): string
    {
        return match ($this) {
            self::Owner => 'Owner',
            self::Admin => 'Admin',
            self::Staff => 'Staff',
            self::Driver => 'Driver',
        };
    }

    /**
     * Roles that may manage store settings, finance, and fleet data.
     */
    public function canManage(): bool
    {
        return in_array($this, [self::Owner, self::Admin], true);
    }
}
