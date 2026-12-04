import { Moon, Sun } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { HeaderUser } from '@/components/header-user';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const title = breadcrumbs.at(-1)?.title;

    return (
        <>
            <header className="sticky top-0 z-30 flex h-[70px] shrink-0 items-center gap-2 bg-card pl-4 shadow-[0_1px_2px_rgba(56,65,74,0.15)] sm:pl-6">
                <SidebarTrigger className="-ml-1 size-9 text-muted-foreground" />

                <div className="ml-auto flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-9 text-muted-foreground"
                        aria-label="Ubah tema"
                        onClick={() =>
                            updateAppearance(
                                resolvedAppearance === 'dark' ? 'light' : 'dark',
                            )
                        }
                    >
                        {resolvedAppearance === 'dark' ? <Sun /> : <Moon />}
                    </Button>
                    <HeaderUser />
                </div>
            </header>

            {title && (
                <div className="flex min-h-12 items-center justify-between gap-4 border-t bg-card px-4 py-2 shadow-[0_1px_2px_rgba(56,65,74,0.15)] sm:px-6">
                    <p className="truncate text-[15px] font-semibold tracking-wide uppercase">
                        {title}
                    </p>
                    {breadcrumbs.length > 1 && (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    )}
                </div>
            )}
        </>
    );
}
