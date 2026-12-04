import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, House, Menu, MessageCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { HeroRings, SheetHandle } from '@/components/portal-ui';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { portalUrl } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { PublicStore } from '@/types/domain';

const menuItemClass = 'rounded-2xl px-3 py-3 font-medium hover:bg-muted';

/**
 * The customer portal is designed for phones only: one centered column that
 * never grows past phone width. `chrome` adds the store header and the bottom
 * navigation; pages with their own top bar and call-to-action pass `false`.
 */
export default function PortalLayout({
    children,
    chrome = true,
    hero,
}: {
    children: ReactNode;
    chrome?: boolean;
    /** Extra content rendered inside the coloured header (e.g. a headline). */
    hero?: ReactNode;
}) {
    const { store } = usePage<{ store: PublicStore }>().props;
    const pageUrl = usePage().url;

    const whatsapp = store.whatsapp?.replace(/\D/g, '');
    const onStatus = pageUrl.split('?')[0].startsWith('/booking/status');
    const home = portalUrl('/booking', store.code);
    const status = portalUrl('/booking/status', store.code);

    return (
        <div className="booking-theme min-h-screen bg-muted text-foreground">
            <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-page sm:border-x">
                {chrome && (
                    <header className="relative overflow-hidden bg-linear-to-br from-brand-light to-brand-deep pt-[max(1.25rem,env(safe-area-inset-top))] text-white print:hidden">
                        <HeroRings />
                        <div className="relative px-5">
                            <div className="flex items-center justify-between gap-3">
                                <Link
                                    href={home}
                                    className="flex min-w-0 items-center gap-3"
                                >
                                    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lime text-lg font-bold text-ink">
                                        {store.logo ? (
                                            <img
                                                src={store.logo}
                                                alt={`Logo ${store.name}`}
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            store.name
                                                .trim()
                                                .charAt(0)
                                                .toUpperCase()
                                        )}
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-xs text-white/70">
                                            Rental kendaraan
                                        </span>
                                        <span className="block truncate text-base leading-tight font-semibold">
                                            {store.name}
                                        </span>
                                    </span>
                                </Link>

                                <Sheet>
                                    <SheetTrigger
                                        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/15 transition-colors hover:bg-white/25"
                                        aria-label="Menu"
                                    >
                                        <Menu className="size-5" />
                                    </SheetTrigger>
                                    <SheetContent
                                        side="right"
                                        className="booking-theme w-72 bg-card text-foreground"
                                    >
                                        <SheetHeader>
                                            <SheetTitle>
                                                {store.name}
                                            </SheetTitle>
                                            <SheetDescription>
                                                {store.address ??
                                                    'Rental kendaraan'}
                                            </SheetDescription>
                                        </SheetHeader>
                                        <nav className="grid gap-1 px-4 text-sm">
                                            <Link
                                                href={home}
                                                className={menuItemClass}
                                            >
                                                Beranda
                                            </Link>
                                            <Link
                                                href={status}
                                                className={menuItemClass}
                                            >
                                                Cek pesanan
                                            </Link>
                                            {whatsapp && (
                                                <a
                                                    href={`https://wa.me/${whatsapp}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={menuItemClass}
                                                >
                                                    WhatsApp admin
                                                </a>
                                            )}
                                        </nav>
                                    </SheetContent>
                                </Sheet>
                            </div>
                            {hero && <div className="mt-6">{hero}</div>}
                        </div>
                        <div className="relative mt-6 flex h-8 items-center justify-center rounded-t-[2rem] bg-page">
                            <SheetHandle />
                        </div>
                    </header>
                )}

                <main className={cn('flex-1', chrome && 'px-5 pt-1 pb-2')}>
                    {children}
                </main>

                {chrome && (
                    <>
                        <footer className="px-5 pt-4 pb-32 text-center text-[11px] text-muted-foreground print:hidden">
                            <p>
                                {store.name}
                                {store.address ? ` · ${store.address}` : ''}
                            </p>
                            <p className="mt-1 font-medium">
                                Didukung oleh Orenta
                            </p>
                        </footer>

                        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] print:hidden">
                            <nav
                                aria-label="Navigasi utama"
                                className="pointer-events-auto flex h-17 items-center justify-between gap-2 rounded-full bg-ink px-2.5 shadow-[0_16px_32px_-12px_rgb(21_16_46/0.55)]"
                            >
                                <NavItem
                                    icon={House}
                                    label="Beranda"
                                    href={home}
                                    active={!onStatus}
                                />
                                <NavItem
                                    icon={ClipboardList}
                                    label="Pesanan"
                                    href={status}
                                    active={onStatus}
                                />
                                {whatsapp && (
                                    <NavItem
                                        icon={MessageCircle}
                                        label="WhatsApp"
                                        href={`https://wa.me/${whatsapp}`}
                                        external
                                    />
                                )}
                            </nav>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function NavItem({
    icon: Icon,
    label,
    href,
    active = false,
    external = false,
}: {
    icon: LucideIcon;
    label: string;
    href: string;
    active?: boolean;
    external?: boolean;
}) {
    const className = cn(
        'flex h-12 flex-1 items-center justify-center rounded-full transition-colors',
        active
            ? 'gap-2 bg-lime text-xs font-semibold text-ink'
            : 'flex-col gap-0.5 text-[10px] font-medium text-white/75 hover:text-white',
    );
    const content = (
        <>
            <Icon className="size-[1.125rem]" />
            {label}
        </>
    );

    return external ? (
        <a href={href} target="_blank" rel="noreferrer" className={className}>
            {content}
        </a>
    ) : (
        <Link
            href={href}
            className={className}
            aria-current={active ? 'page' : undefined}
        >
            {content}
        </Link>
    );
}
