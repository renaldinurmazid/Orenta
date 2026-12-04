import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Car,
    Check,
    ChevronLeft,
    CircleAlert,
    Fuel,
    Images,
    Info,
    MapPin,
    MessageCircle,
    Pencil,
    Settings2,
    Share2,
    Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import {
    BottomBar,
    IconTile,
    Pill,
    pillButton,
    PortalCard,
    roundButtonClass,
    SectionTitle,
    SheetHandle,
} from '@/components/portal-ui';
import {
    RentalRangeFields,
    rangeFromFilters,
    rangeToQuery,
} from '@/components/rental-range-fields';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import PortalLayout from '@/layouts/portal-layout';
import { formatClock, formatDay, rupiah } from '@/lib/format';
import { portalUrl } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { PublicStore, Vehicle } from '@/types/domain';
import { fuelLabel, transmissionLabel } from '@/types/domain';

type Props = {
    vehicle: Vehicle;
    filters: { start_at?: string; end_at?: string };
    availability: { available: boolean; days: number } | null;
};

const outlinedCard = 'flex flex-col gap-3 border shadow-none';

export default function PortalVehicle({
    vehicle,
    filters,
    availability,
}: Props) {
    const { store } = usePage<{ store: PublicStore }>().props;
    const [, copy] = useClipboard();
    const [active, setActive] = useState(0);
    const hasRange = Boolean(filters.start_at && filters.end_at);
    const [editing, setEditing] = useState(!hasRange);
    const [range, setRange] = useState(
        rangeFromFilters(filters.start_at, availability?.days),
    );
    const period = useRef<HTMLDivElement>(null);

    const editPeriod = () => {
        setEditing(true);
        period.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const check = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            `/booking/vehicle/${vehicle.id}`,
            { store: store.code, ...rangeToQuery(range) },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setEditing(false),
            },
        );
    };

    const share = async () => {
        const url = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({ title: vehicle.name, url });
            } catch {
                // The user dismissed the share sheet.
            }
        } else if (await copy(url)) {
            toast.success('Tautan disalin');
        }
    };

    const photos = vehicle.photos;
    const whatsapp = store.whatsapp?.replace(/\D/g, '');
    const days = availability?.days ?? null;
    // Terms are free text, one rule per line; drop any numbering the merchant typed.
    const terms = (store.rental_terms ?? '')
        .split('\n')
        .map((line) => line.trim().replace(/^(\d+[.)]|[-•*])\s*/, ''))
        .filter(Boolean);

    const specs = [
        { icon: Users, label: 'Kapasitas', value: `${vehicle.seats} kursi` },
        {
            icon: Settings2,
            label: 'Transmisi',
            value: transmissionLabel[vehicle.transmission],
        },
        {
            icon: Fuel,
            label: 'Bahan bakar',
            value: fuelLabel[vehicle.fuel_type],
        },
        {
            icon: Calendar,
            label: 'Tahun',
            value: vehicle.year ? String(vehicle.year) : '-',
        },
    ];

    return (
        <PortalLayout chrome={false}>
            <Head title={`${vehicle.name} - ${store.name}`} />

            <div className="relative h-[21.25rem] overflow-hidden bg-ink">
                {photos[active] ? (
                    <img
                        src={photos[active].url}
                        alt={vehicle.name}
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-white/60">
                        <Car className="size-24" strokeWidth={1.25} />
                    </div>
                )}
                <div
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-[#15102e]/70 to-transparent"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
                    <Link
                        href={portalUrl('/booking', store.code, filters)}
                        className={roundButtonClass}
                        aria-label="Kembali ke katalog"
                    >
                        <ChevronLeft className="size-5" />
                    </Link>
                    <p className="min-w-0 truncate text-sm font-semibold text-white">
                        Detail unit
                    </p>
                    <button
                        type="button"
                        onClick={share}
                        className={roundButtonClass}
                        aria-label="Bagikan"
                    >
                        <Share2 className="size-4" />
                    </button>
                </div>
                {photos.length > 1 && (
                    <span className="absolute right-5 bottom-12 inline-flex items-center gap-1.5 rounded-full bg-[#15102e]/70 px-3 py-1.5 text-[11px] font-semibold text-white">
                        <Images className="size-3.5" />
                        {active + 1} / {photos.length}
                    </span>
                )}
            </div>

            <div className="relative -mt-8 flex flex-col gap-5 rounded-t-[2.125rem] bg-page px-5 pt-3 pb-36">
                <SheetHandle className="mx-auto" />

                {photos.length > 1 && (
                    <div
                        className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5"
                        role="group"
                        aria-label="Galeri foto"
                    >
                        {photos.map((p, i) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setActive(i)}
                                aria-label={`Foto ${i + 1}`}
                                aria-pressed={i === active}
                                className={cn(
                                    'h-14 w-16 shrink-0 overflow-hidden rounded-2xl border-[2.5px] bg-field transition-all',
                                    i === active
                                        ? 'border-primary'
                                        : 'border-transparent opacity-80',
                                )}
                            >
                                <img
                                    src={p.url}
                                    alt=""
                                    className="size-full object-cover"
                                    loading="lazy"
                                />
                            </button>
                        ))}
                    </div>
                )}

                <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                        {vehicle.category && (
                            <Pill tone="primary">{vehicle.category}</Pill>
                        )}
                        {availability?.available === true && (
                            <Pill tone="success">
                                <span className="size-1.5 rounded-full bg-current" />
                                Tersedia
                            </Pill>
                        )}
                        {availability?.available === false && (
                            <Pill tone="danger">
                                <span className="size-1.5 rounded-full bg-current" />
                                Tidak tersedia
                            </Pill>
                        )}
                    </div>
                    <h1 className="text-[1.65rem] leading-tight font-bold tracking-tight">
                        {vehicle.name}
                    </h1>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" />
                        {store.name}
                        {vehicle.year ? ` · Tahun ${vehicle.year}` : ''}
                    </p>
                </div>

                <ul className="grid grid-cols-4 gap-2">
                    {specs.map(({ icon, label, value }) => (
                        <li
                            key={label}
                            className="flex min-w-0 flex-col items-center gap-2 rounded-[1.25rem] border bg-card px-1 py-3 text-center"
                        >
                            <IconTile icon={icon} className="size-10" />
                            <span className="w-full">
                                <span className="block truncate text-xs font-semibold">
                                    {value}
                                </span>
                                <span className="block truncate text-[10px] text-muted-foreground">
                                    {label}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>

                <div ref={period} className="flex flex-col gap-3">
                    {hasRange && !editing ? (
                        <section className="flex flex-col gap-4 rounded-[1.75rem] bg-linear-to-br from-[#2a1d63] to-[#15102e] p-4.5 text-white">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-sm font-semibold">
                                    Periode sewa
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setEditing(true)}
                                    className="flex h-9 items-center gap-1.5 rounded-full bg-lime px-3.5 text-[11px] font-semibold text-[#15102e]"
                                >
                                    <Pencil className="size-3" /> Ubah
                                </button>
                            </div>
                            <div className="flex items-center gap-3">
                                <Point label="Mulai" at={filters.start_at!} />
                                <div className="flex flex-1 items-center gap-1.5">
                                    <span className="h-px flex-1 bg-white/20" />
                                    {days ? (
                                        <Pill tone="onDark">{days} hari</Pill>
                                    ) : (
                                        <ArrowRight className="size-4" />
                                    )}
                                    <span className="h-px flex-1 bg-white/20" />
                                </div>
                                <Point
                                    label="Selesai"
                                    at={filters.end_at!}
                                    className="text-right"
                                />
                            </div>
                            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                                <span className="text-white/70">
                                    {rupiah(vehicle.price_per_day)} ×{' '}
                                    {days ?? '-'} hari
                                </span>
                                <span className="font-semibold text-lime">
                                    {days
                                        ? rupiah(vehicle.price_per_day * days)
                                        : '-'}
                                </span>
                            </div>
                        </section>
                    ) : (
                        <PortalCard className={outlinedCard}>
                            <SectionTitle>Periode sewa</SectionTitle>
                            <form onSubmit={check} className="grid gap-3">
                                <RentalRangeFields
                                    value={range}
                                    onChange={setRange}
                                />
                                <Button type="submit" className={pillButton}>
                                    Cek ketersediaan
                                </Button>
                            </form>
                        </PortalCard>
                    )}

                    {availability?.available === false && !editing && (
                        <p
                            role="alert"
                            className="flex items-start gap-2.5 rounded-[1.125rem] bg-red-100 p-3.5 text-xs font-medium text-red-700 dark:bg-red-500/20 dark:text-red-300"
                        >
                            <CircleAlert className="size-4 shrink-0" />
                            Unit tidak tersedia pada rentang waktu tersebut.
                            Coba tanggal lain.
                        </p>
                    )}
                </div>

                {(vehicle.description || vehicle.features.length > 0) && (
                    <div className="grid gap-2.5">
                        <SectionTitle>Tentang unit</SectionTitle>
                        {vehicle.description && (
                            <p className="text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
                                {vehicle.description}
                            </p>
                        )}
                        {vehicle.features.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                                {vehicle.features.map((f) => (
                                    <li
                                        key={f}
                                        className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-[11px] font-medium"
                                    >
                                        <Check className="size-3" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {(vehicle.driver_price_per_day ||
                    vehicle.deposit_amount > 0) && (
                    <PortalCard className={cn(outlinedCard, 'text-xs')}>
                        <SectionTitle>Informasi tarif</SectionTitle>
                        {vehicle.driver_price_per_day && (
                            <p className="flex justify-between gap-3">
                                <span className="text-muted-foreground">
                                    Dengan sopir
                                </span>
                                <span className="font-semibold">
                                    {rupiah(vehicle.driver_price_per_day)} /hari
                                </span>
                            </p>
                        )}
                        {vehicle.deposit_amount > 0 && (
                            <>
                                <p className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Deposit jaminan
                                    </span>
                                    <span className="font-semibold">
                                        {rupiah(vehicle.deposit_amount)}
                                    </span>
                                </p>
                                <p className="flex gap-2 rounded-2xl bg-soft p-3 text-[11px] leading-relaxed text-brand">
                                    <Info className="size-3.5 shrink-0" />
                                    Deposit terpisah dari biaya sewa dan
                                    dikembalikan setelah unit kembali.
                                </p>
                            </>
                        )}
                    </PortalCard>
                )}

                {terms.length > 0 && (
                    <PortalCard className={outlinedCard}>
                        <SectionTitle>Syarat sewa</SectionTitle>
                        <ul className="grid gap-3 text-xs leading-relaxed">
                            {terms.map((t, i) => (
                                <li key={i} className="flex items-start gap-3">
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                        <Check
                                            className="size-3"
                                            strokeWidth={3}
                                        />
                                    </span>
                                    <span>{t}</span>
                                </li>
                            ))}
                        </ul>
                    </PortalCard>
                )}

                <PortalCard className="flex items-center gap-3 p-3.5">
                    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[1.125rem] bg-lime text-lg font-bold text-[#15102e]">
                        {store.logo ? (
                            <img
                                src={store.logo}
                                alt={`Logo ${store.name}`}
                                className="size-full object-cover"
                            />
                        ) : (
                            store.name.trim().charAt(0).toUpperCase()
                        )}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {store.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                            {store.address ?? 'Pemilik unit'}
                        </p>
                    </div>
                    {whatsapp && (
                        <a
                            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Halo, saya tertarik menyewa ${vehicle.name}`)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Tanya admin via WhatsApp"
                            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        >
                            <MessageCircle className="size-5" />
                        </a>
                    )}
                </PortalCard>
            </div>

            <BottomBar>
                <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                        Harga sewa
                    </p>
                    <p className="text-lg leading-tight font-bold">
                        {rupiah(vehicle.price_per_day)}
                        <span className="text-[11px] font-normal text-muted-foreground">
                            {' '}
                            /hari
                        </span>
                    </p>
                </div>

                {availability?.available ? (
                    <Form
                        action={portalUrl(
                            `/booking/vehicle/${vehicle.id}/hold`,
                            store.code,
                        )}
                        method="post"
                    >
                        {({ processing, errors }) => (
                            <>
                                <input
                                    type="hidden"
                                    name="start_at"
                                    value={filters.start_at}
                                />
                                <input
                                    type="hidden"
                                    name="end_at"
                                    value={filters.end_at}
                                />
                                <Button
                                    type="submit"
                                    className={pillButton}
                                    disabled={processing}
                                >
                                    Pesan sekarang <ArrowRight />
                                </Button>
                                <InputError
                                    message={errors.start_at ?? errors.end_at}
                                    className="mt-1"
                                />
                            </>
                        )}
                    </Form>
                ) : (
                    <Button
                        type="button"
                        className={pillButton}
                        onClick={editPeriod}
                    >
                        {hasRange ? 'Ubah tanggal' : 'Pilih tanggal'}
                    </Button>
                )}
            </BottomBar>
        </PortalLayout>
    );
}

function Point({
    label,
    at,
    className,
}: {
    label: string;
    at: string;
    className?: string;
}) {
    return (
        <p className={className}>
            <span className="block text-[10px] text-white/70">{label}</span>
            <span className="block text-sm font-semibold">{formatDay(at)}</span>
            <span className="block text-[11px] text-white/70">
                {formatClock(at)}
            </span>
        </p>
    );
}
