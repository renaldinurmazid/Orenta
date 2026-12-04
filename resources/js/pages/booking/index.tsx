import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Bike,
    BusFront,
    CalendarX2,
    Car,
    CarFront,
    Check,
    Eraser,
    Fuel,
    LayoutGrid,
    Search,
    Settings2,
    SlidersHorizontal,
    TicketCheck,
    Truck,
    Users,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '@/components/pagination';
import {
    Pill,
    pillButton,
    PortalCard,
    SectionTitle,
    SheetHandle,
    softShadow,
    StepButton,
    inkButton,
} from '@/components/portal-ui';
import {
    RentalRangeFields,
    rangeFromFilters,
    rangeToQuery,
} from '@/components/rental-range-fields';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import PortalLayout from '@/layouts/portal-layout';
import { formatDay, rupiah, rupiahShort } from '@/lib/format';
import { portalUrl } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { Paginated, PublicStore, Vehicle } from '@/types/domain';
import { fuelLabel, transmissionLabel } from '@/types/domain';

type Filters = {
    start_at?: string;
    end_at?: string;
    transmission?: string;
    fuel_type?: string;
    category?: string;
    seats?: string;
    service?: string;
};

type ListedVehicle = Vehicle & { estimated_total: number | null };

type Props = {
    filters: Filters;
    days: number | null;
    vehicles: Paginated<ListedVehicle>;
    categories: string[];
};

/** The category lives in the chips, so it is not counted among the filters. */
const extraKeys = ['service', 'transmission', 'fuel_type', 'seats'] as const;

const countExtra = (filters: Filters) =>
    extraKeys.filter((key) => filters[key]).length;

/** Categories are free text typed by the merchant, so match loosely. */
function categoryIcon(category: string): LucideIcon {
    if (/motor|bike|skuter/i.test(category)) {
        return Bike;
    }

    if (/pick|truk|truck|box/i.test(category)) {
        return Truck;
    }

    if (/bus|elf|hiace|mpv|van/i.test(category)) {
        return BusFront;
    }

    return /city|hatch|sedan/i.test(category) ? CarFront : Car;
}

export default function PortalIndex({
    filters,
    days,
    vehicles,
    categories,
}: Props) {
    const { store } = usePage<{ store: PublicStore }>().props;
    const [form, setForm] = useState<Filters>(filters);
    const [range, setRange] = useState(
        rangeFromFilters(filters.start_at, days),
    );
    const rangeTouched = Boolean(range.date || range.time || range.days);
    const activeExtra = countExtra(filters);
    const [filterOpen, setFilterOpen] = useState(false);

    const go = (next: Filters) => {
        const { start_at: _s, end_at: _e, ...rest } = next;

        router.get(
            '/booking',
            {
                store: store.code,
                ...Object.fromEntries(
                    Object.entries({ ...rest, ...rangeToQuery(range) }).filter(
                        ([, v]) => v,
                    ),
                ),
            },
            { preserveState: true },
        );
    };

    const search = (e: React.FormEvent) => {
        e.preventDefault();
        go(form);
    };

    const apply = (next: Filters) => {
        setForm(next);
        go(next);
    };

    const hasRange = Boolean(filters.start_at && filters.end_at);

    const editDates = () => {
        const input = document.getElementById('date');

        input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input?.focus({ preventScroll: true });
    };

    const hero = (
        <div>
            <Pill tone="onDark" className="px-3 py-1.5">
                <span className="size-1.5 rounded-full bg-lime" /> Stok dicek
                sesuai tanggal
            </Pill>
            <h1 className="mt-3 text-[1.7rem] leading-[1.3] font-bold tracking-tight">
                Mau jalan ke mana
                <span className="block text-lime">hari ini?</span>
            </h1>
            <p className="mt-2 text-xs text-white/80">
                Pilih tanggal, lihat unit yang benar-benar tersedia.
            </p>
        </div>
    );

    return (
        <PortalLayout hero={hero}>
            <Head title={`Sewa kendaraan - ${store.name}`} />

            <div className="flex flex-col gap-4">
                <PortalCard className="p-3.5">
                    <form onSubmit={search} className="grid gap-2.5">
                        <RentalRangeFields
                            value={range}
                            onChange={setRange}
                            required={rangeTouched}
                        />
                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setFilterOpen(true)}
                                aria-haspopup="dialog"
                                aria-label={
                                    activeExtra > 0
                                        ? `Filter, ${activeExtra} aktif`
                                        : 'Filter'
                                }
                                className="relative flex size-13 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-card"
                            >
                                <SlidersHorizontal className="size-5" />
                                {activeExtra > 0 && (
                                    <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-card bg-lime text-[10px] font-bold text-ink">
                                        {activeExtra}
                                    </span>
                                )}
                            </button>
                            <Button
                                type="submit"
                                className={cn(pillButton, 'flex-1')}
                            >
                                <Search /> Cari unit
                            </Button>
                        </div>
                    </form>
                </PortalCard>

                {categories.length > 0 && (
                    <div
                        className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1"
                        role="group"
                        aria-label="Kategori"
                    >
                        {['', ...categories].map((c) => {
                            const active = (filters.category ?? '') === c;
                            const Icon = c ? categoryIcon(c) : LayoutGrid;

                            return (
                                <button
                                    key={c || 'all'}
                                    type="button"
                                    onClick={() =>
                                        apply({ ...form, category: c })
                                    }
                                    aria-pressed={active}
                                    className={cn(
                                        'flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-xs transition-colors',
                                        active
                                            ? 'border-ink bg-ink font-semibold text-white'
                                            : 'bg-card font-medium',
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            'size-4',
                                            active ? 'text-lime' : 'text-brand',
                                        )}
                                    />
                                    {c || 'Semua'}
                                </button>
                            );
                        })}
                    </div>
                )}

                <Link
                    href={portalUrl('/booking/status', store.code)}
                    className="relative flex items-center gap-3 overflow-hidden rounded-[1.75rem] bg-ink p-5 text-white"
                >
                    <span
                        aria-hidden
                        className="absolute -top-12 -right-6 size-36 rounded-full border-[26px] border-white/7"
                    />
                    <span className="min-w-0 flex-1">
                        <span className="block text-[11px] text-white/70">
                            Sudah pernah pesan?
                        </span>
                        <span className="mt-1 block text-[0.95rem] leading-snug font-semibold">
                            Pantau pembayaran
                            <br />
                            &amp; status unitmu
                        </span>
                        <span className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-lime px-4 text-[11px] font-semibold text-ink">
                            Cek pesanan <ArrowRight className="size-3.5" />
                        </span>
                    </span>
                    <span
                        aria-hidden
                        className="relative flex size-20 shrink-0 items-center justify-center rounded-3xl bg-white/8 text-lime"
                    >
                        <TicketCheck className="size-10" strokeWidth={1.5} />
                    </span>
                </Link>

                <div className="pt-1">
                    <SectionTitle
                        description={
                            hasRange && days
                                ? `${formatDay(filters.start_at!)} – ${formatDay(filters.end_at!)} · ${days} hari`
                                : undefined
                        }
                    >
                        {hasRange ? 'Unit tersedia' : 'Unit populer'}
                    </SectionTitle>
                </div>

                {vehicles.data.length === 0 ? (
                    <PortalCard className="flex flex-col items-center gap-3 px-6 py-8 text-center">
                        <span className="flex size-16 items-center justify-center rounded-3xl bg-soft text-brand">
                            <CalendarX2 className="size-7" />
                        </span>
                        <p className="text-sm font-semibold">
                            {hasRange
                                ? 'Belum ada unit yang cocok'
                                : 'Belum ada unit yang tersedia'}
                        </p>
                        {hasRange && (
                            <>
                                <p className="text-xs text-muted-foreground">
                                    Tidak ada unit yang tersedia untuk rentang
                                    waktu tersebut. Coba ubah tanggal atau
                                    filter.
                                </p>
                                <Button
                                    type="button"
                                    className={inkButton}
                                    onClick={editDates}
                                >
                                    Ubah tanggal
                                </Button>
                            </>
                        )}
                    </PortalCard>
                ) : (
                    <div className="grid gap-4">
                        {vehicles.data.map((v) => (
                            <VehicleCard
                                key={v.id}
                                vehicle={v}
                                days={days}
                                available={hasRange}
                                href={portalUrl(
                                    `/booking/vehicle/${v.id}`,
                                    store.code,
                                    {
                                        start_at: filters.start_at,
                                        end_at: filters.end_at,
                                    },
                                )}
                            />
                        ))}
                    </div>
                )}

                <Pagination
                    page={vehicles}
                    className="justify-center gap-2 pt-1 [&>*]:size-10 [&>*]:rounded-full"
                />
            </div>

            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                <SheetContent
                    side="bottom"
                    className="booking-theme mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-[2.125rem] border-0 bg-card text-foreground [&>button]:hidden"
                >
                    <FilterPanel
                        initial={form}
                        onClose={() => setFilterOpen(false)}
                        onApply={(next) => {
                            setFilterOpen(false);
                            apply(next);
                        }}
                    />
                </SheetContent>
            </Sheet>
        </PortalLayout>
    );
}

function VehicleCard({
    vehicle: v,
    days,
    available,
    href,
}: {
    vehicle: ListedVehicle;
    days: number | null;
    available: boolean;
    href: string;
}) {
    const specs = [
        { icon: Settings2, text: transmissionLabel[v.transmission] },
        { icon: Fuel, text: fuelLabel[v.fuel_type] },
        { icon: Users, text: `${v.seats} kursi` },
    ];

    return (
        <article className={cn('rounded-[1.75rem] bg-card p-2.5', softShadow)}>
            <div className="relative aspect-[33/20] overflow-hidden rounded-[1.25rem] bg-field">
                {v.photo ? (
                    <img
                        src={v.photo}
                        alt={v.name}
                        className="size-full object-cover"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-brand/60">
                        <Car className="size-16" strokeWidth={1.5} />
                    </div>
                )}
                {available && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        <span className="size-1.5 rounded-full bg-emerald-600" />
                        Tersedia
                    </span>
                )}
                {v.year && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#15102e]/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                        {v.year}
                    </span>
                )}
            </div>
            <div className="grid gap-3 px-1.5 pt-3.5 pb-1">
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="truncate text-[1.05rem] leading-snug font-semibold">
                            {v.name}
                        </h2>
                        <p className="text-[11px] text-muted-foreground">
                            {v.category ?? 'Kendaraan'}
                        </p>
                    </div>
                    {v.estimated_total !== null && days && (
                        <Pill
                            tone="primary"
                            className="shrink-0 text-[11px] font-semibold"
                        >
                            {days} hr ≈ {rupiahShort(v.estimated_total)}
                        </Pill>
                    )}
                </div>
                <ul className="grid grid-cols-3 gap-2">
                    {specs.map(({ icon: Icon, text }) => (
                        <li
                            key={text}
                            className="flex h-9 items-center justify-center gap-1.5 rounded-xl bg-field text-[11px] font-medium"
                        >
                            <Icon className="size-3.5 text-brand" />
                            {text}
                        </li>
                    ))}
                </ul>
                <div className="flex items-center justify-between gap-3 border-t pt-3">
                    <p className="min-w-0">
                        <span className="text-lg font-bold text-brand">
                            {rupiah(v.price_per_day)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                            {' '}
                            /hari
                        </span>
                    </p>
                    <Button asChild className={cn(inkButton, 'h-11')}>
                        <Link href={href}>
                            Lihat unit <ArrowUpRight />
                        </Link>
                    </Button>
                </div>
            </div>
        </article>
    );
}

const filterGroups = [
    {
        key: 'service',
        label: 'Layanan',
        options: [
            ['', 'Semua'],
            ['self_drive', 'Lepas kunci'],
            ['with_driver', 'Dengan sopir'],
        ],
    },
    {
        key: 'transmission',
        label: 'Transmisi',
        options: [
            ['', 'Semua'],
            ['automatic', 'Matic'],
            ['manual', 'Manual'],
        ],
    },
    {
        key: 'fuel_type',
        label: 'Bahan bakar',
        options: [
            ['', 'Semua'],
            ['petrol', 'Bensin'],
            ['diesel', 'Diesel'],
            ['electric', 'Listrik'],
        ],
    },
] as const;

const MAX_SEATS = 60;

/** Mounted only while the sheet is open, so closing it discards the draft. */
function FilterPanel({
    initial,
    onApply,
    onClose,
}: {
    initial: Filters;
    onApply: (next: Filters) => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState<Filters>(initial);
    const set = (key: keyof Filters, value: string) =>
        setDraft((d) => ({ ...d, [key]: value }));
    const seats = Number(draft.seats) || 0;
    const count = countExtra(draft);

    return (
        <div className="flex flex-col gap-5 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <SheetHandle className="mx-auto" />
            <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b pb-3">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex h-11 items-center gap-1.5 justify-self-start text-xs font-medium"
                >
                    <X className="size-4" /> Tutup
                </button>
                <SheetTitle className="text-base">Filter</SheetTitle>
                <button
                    type="button"
                    onClick={() =>
                        setDraft((d) => ({
                            ...d,
                            service: '',
                            transmission: '',
                            fuel_type: '',
                            seats: '',
                        }))
                    }
                    className="flex h-11 items-center gap-1.5 justify-self-end text-xs font-semibold text-brand"
                >
                    <Eraser className="size-4" /> Reset
                </button>
            </div>
            <SheetDescription className="sr-only">
                Saring unit berdasarkan layanan, transmisi, bahan bakar, dan
                jumlah penumpang.
            </SheetDescription>

            {filterGroups.map((group) => (
                <div key={group.key} className="grid gap-2.5">
                    <p className="text-xs font-semibold">{group.label}</p>
                    <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label={group.label}
                    >
                        {group.options.map(([value, label]) => {
                            const active = (draft[group.key] ?? '') === value;

                            return (
                                <button
                                    key={label}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => set(group.key, value)}
                                    className={cn(
                                        'flex h-11 items-center gap-1.5 rounded-full border-[1.5px] px-3.5 text-xs transition-colors',
                                        active
                                            ? 'border-primary bg-soft font-semibold text-brand'
                                            : 'bg-card font-medium',
                                    )}
                                >
                                    {active && <Check className="size-3.5" />}
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}

            <div className="flex items-center justify-between gap-3 rounded-[1.25rem] bg-field p-3 pl-4">
                <p className="text-xs font-semibold">Minimal penumpang</p>
                <div className="flex items-center gap-3">
                    <StepButton
                        direction="down"
                        aria-label="Kurangi minimal penumpang"
                        disabled={seats === 0}
                        onClick={() =>
                            set('seats', seats > 1 ? String(seats - 1) : '')
                        }
                    />
                    <output className="min-w-10 text-center text-sm font-bold">
                        {seats || 'Bebas'}
                    </output>
                    <StepButton
                        direction="up"
                        aria-label="Tambah minimal penumpang"
                        disabled={seats >= MAX_SEATS}
                        onClick={() => set('seats', String(seats + 1))}
                    />
                </div>
            </div>

            <Button
                type="button"
                className={pillButton}
                onClick={() => onApply(draft)}
            >
                Terapkan filter{count > 0 ? ` (${count})` : ''}
            </Button>
        </div>
    );
}
