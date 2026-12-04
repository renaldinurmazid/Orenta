import { usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import type { MerchantShared } from '@/types/domain';

const roleLabels: Record<MerchantShared['role'], string> = {
    owner: 'Pemilik',
    admin: 'Admin',
    staff: 'Staf',
    driver: 'Sopir',
};

/** Account menu in the top bar: avatar, name, role and the profile/logout menu. */
export function HeaderUser() {
    const { auth, merchant } = usePage<{
        merchant?: MerchantShared;
        auth: { user: import('@/types').User | null; is_super_admin: boolean };
    }>().props;
    const getInitials = useInitials();

    if (!auth.user) {
        return null;
    }

    const role = merchant
        ? roleLabels[merchant.role]
        : auth.is_super_admin
          ? 'Super Admin'
          : null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="flex h-[70px] items-center gap-2.5 bg-muted/60 px-3 text-left outline-none hover:bg-muted data-[state=open]:bg-muted sm:px-4"
                    data-test="sidebar-menu-button"
                >
                    <Avatar className="size-9">
                        <AvatarImage src={auth.user.avatar} alt={auth.user.name} />
                        <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">
                            {getInitials(auth.user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-36 flex-col leading-tight sm:flex">
                        <span className="truncate text-sm font-medium">
                            {auth.user.name}
                        </span>
                        {role && (
                            <span className="text-xs text-muted-foreground">
                                {role}
                            </span>
                        )}
                    </span>
                    <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-56" align="end">
                <UserMenuContent user={auth.user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
