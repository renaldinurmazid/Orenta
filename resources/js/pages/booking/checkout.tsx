import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    AtSign,
    CalendarDays,
    Car,
    ChevronLeft,
    Mail,
    MapPin,
    PackagePlus,
    Phone,
    Plane,
    ShieldCheck,
    StickyNote,
    Timer,
    TimerOff,
    Truck,
    User,
    Warehouse,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import {
    BottomBar,
    controlClass,
    FieldShell,
    FormCard,
    pillButton,
    PortalCard,
    roundButtonClass,
    SectionTitle,
    StepButton,
    TextField,
} from '@/components/portal-ui';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import PortalLayout from '@/layouts/portal-layout';
import { formatTime, rupiah } from '@/lib/format';
import { portalUrl } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type {
    Addon,
    PublicStore,
    Quote,
    TimeValue,
    Vehicle,
} from '@/types/domain';

type Props = {
    vehicle: Vehicle;
    hold: {
        token: string;
        start_at: TimeValue;
        end_at: TimeValue;
        expires_at: TimeValue;
    };
    addons: Addon[];
    quote: Quote;
    dp_percent: number | null;
};

const pickupOptions = [
    { value: 'pool', label: 'Di pool', icon: Warehouse },
    { value: 'airport', label: 'Bandara', icon: Plane },
    { value: 'delivery', label: 'Diantar', icon: Truck },
];

const MAX_QUANTITY = 20;

const checkboxClass = 'size-5.5 rounded-md bg-card';

function useCountdown(expiresAtIso: string) {
    const [left, setLeft] = useState(() =>
        Math.max(0, new Date(expiresAtIso).getTime() - Date.now()),
    );

    useEffect(() => {
        const id = setInterval(
            () =>
                setLeft(
                    Math.max(0, new Date(expiresAtIso).getTime() - Date.now()),
                ),
            1000,
        );

        return () => clearInterval(id);
    }, [expiresAtIso]);

    const total = Math.floor(left / 1000);

    return {
        expired: left === 0,
        label: `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`,
    };
}

export default function Checkout({
    vehicle,
    hold,
    addons,
    quote,
    dp_percent,
}: Props) {
    const { store } = usePage<{ store: PublicStore }>().props;
    const countdown = useCountdown(hold.expires_at.iso);
    const driverOnly = !vehicle.self_drive_allowed;

    const form = useForm({
        hold: hold.token,
        name: '',
        phone: '',
        email: '',
        social_media: '',
        with_driver: driverOnly,
        pickup_type: 'pool',
        pickup_location: '',
        notes: '',
        addons: {} as Record<number, number>,
        terms_accepted: false,
    });

    // Pricing always comes from the server; refresh the summary when options change.
    useEffect(() => {
        router.get(
            '/booking/checkout',
            {
                store: store.code,
                hold: hold.token,
                with_driver: form.data.with_driver ? 1 : 0,
                addons: form.data.addons,
            },
            {
                only: ['quote'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }, [form.data.with_driver, form.data.addons, hold.token, store.code]);

    const toggleAddon = (id: number, on: boolean) => {
        const next = { ...form.data.addons };

        if (on) {
            next[id] = 1;
        } else {
            delete next[id];
        }

        form.setData('addons', next);
    };

    const setQuantity = (id: number, quantity: number) =>
        form.setData('addons', {
            ...form.data.addons,
            [id]: Math.min(MAX_QUANTITY, Math.max(1, quantity)),
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(portalUrl('/booking', store.code));
    };

    const photo = vehicle.photo;

    return (
        <PortalLayout chrome={false}>
            <Head title={`Checkout - ${store.name}`} />

            <header className="flex items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className={roundButtonClass}
                    aria-label="Kembali"
                >
                    <ChevronLeft className="size-5" />
                </button>
                <div className="text-center">
                    <h1 className="text-[0.95rem] leading-tight font-semibold">
                        Form pemesanan
                    </h1>
                    <p className="text-[11px] text-muted-foreground">
                        Langkah 1 dari 2
                    </p>
                </div>
                <span className="size-11" aria-hidden />
            </header>

            <form
                onSubmit={submit}
                className="flex flex-col gap-4 px-5 pt-4 pb-36"
            >
                <ol className="grid grid-cols-2 gap-2">
                    {['Data penyewa', 'Pembayaran'].map((label, i) => (
                        <li
                            key={label}
                            aria-current={i === 0 ? 'step' : undefined}
                            className={cn(
                                'flex h-11 items-center gap-2 rounded-full pr-3 pl-2 text-[11px]',
                                i === 0
                                    ? 'bg-ink font-semibold text-white'
                                    : 'bg-card font-medium text-muted-foreground',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-7 items-center justify-center rounded-full font-bold',
                                    i === 0 ? 'bg-lime text-ink' : 'bg-field',
                                )}
                            >
                                {i + 1}
                            </span>
                            {label}
                        </li>
                    ))}
                </ol>

                {countdown.expired ? (
                    <div
                        role="alert"
                        className="flex flex-col gap-3 rounded-3xl bg-red-100 p-3.5 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-700 text-white">
                                <TimerOff className="size-5" />
                            </span>
                            <p className="min-w-0 flex-1 text-xs">
                                <span className="block font-semibold">
                                    Waktu penahanan unit habis
                                </span>
                                Silakan pilih ulang unit Anda.
                            </p>
                            <span className="text-xl font-bold">00:00</span>
                        </div>
                        <Button
                            asChild
                            className="h-11 rounded-full bg-red-700 text-white hover:bg-red-800"
                        >
                            <Link
                                href={portalUrl(
                                    `/booking/vehicle/${vehicle.id}`,
                                    store.code,
                                    {
                                        start_at: hold.start_at.local,
                                        end_at: hold.end_at.local,
                                    },
                                )}
                            >
                                Pilih ulang unit
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 rounded-3xl bg-ink py-3 pr-4 pl-3 text-white">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
                            <Timer className="size-5" />
                        </span>
                        <p className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold">
                                Unit ditahan untuk Anda
                            </span>
                            <span className="block text-[10px] text-white/70">
                                Selesaikan sebelum waktu habis
                            </span>
                        </p>
                        <span className="text-2xl font-bold text-lime tabular-nums">
                            {countdown.label}
                        </span>
                    </div>
                )}

                <PortalCard className="flex items-center gap-3.5 p-2.5">
                    <div className="flex h-21 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1.125rem] bg-field text-brand">
                        {photo ? (
                            <img
                                src={photo}
                                alt={vehicle.name}
                                className="size-full object-cover"
                            />
                        ) : (
                            <Car className="size-7" />
                        )}
                    </div>
                    <div className="grid min-w-0 gap-1">
                        <p className="truncate text-sm font-semibold">
                            {vehicle.name}
                        </p>
                        <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                            <CalendarDays className="mt-0.5 size-3 shrink-0" />
                            <span>
                                <span className="whitespace-nowrap">
                                    {formatTime(hold.start_at)} →
                                </span>{' '}
                                <span className="whitespace-nowrap">
                                    {formatTime(hold.end_at)}
                                </span>
                            </span>
                        </p>
                        <p>
                            <span className="text-[0.95rem] font-bold text-brand">
                                {rupiah(vehicle.price_per_day)}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                                {' '}
                                /hari
                            </span>
                        </p>
                    </div>
                </PortalCard>

                <FormCard step={1} title="Data penyewa">
                    <TextField
                        id="name"
                        icon={User}
                        label="Nama lengkap"
                        required
                        autoComplete="name"
                        placeholder="Sesuai KTP"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                    />
                    <TextField
                        id="phone"
                        icon={Phone}
                        label="Nomor WhatsApp"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="08xxxxxxxxxx"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                        error={form.errors.phone}
                    />
                    <TextField
                        id="email"
                        icon={Mail}
                        label="Email (opsional)"
                        type="email"
                        autoComplete="email"
                        placeholder="nama@email.com"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        error={form.errors.email}
                    />
                    <TextField
                        id="social_media"
                        icon={AtSign}
                        label="Akun sosial media (opsional)"
                        placeholder="@username atau tautan profil"
                        value={form.data.social_media}
                        onChange={(e) =>
                            form.setData('social_media', e.target.value)
                        }
                        error={form.errors.social_media}
                    />
                </FormCard>

                <FormCard step={2} title="Layanan & pengambilan">
                    {vehicle.driver_price_per_day && (
                        <div className="grid gap-2">
                            <p className="text-[11px] font-medium text-muted-foreground">
                                Jenis sewa
                            </p>
                            <div
                                className="grid grid-cols-2 gap-1 rounded-full bg-field p-1"
                                role="group"
                                aria-label="Jenis sewa"
                            >
                                {[
                                    {
                                        value: false,
                                        label: 'Lepas kunci',
                                        disabled: driverOnly,
                                    },
                                    {
                                        value: true,
                                        label: 'Dengan sopir',
                                        disabled: false,
                                    },
                                ].map((o) => (
                                    <button
                                        key={o.label}
                                        type="button"
                                        disabled={o.disabled}
                                        aria-pressed={
                                            form.data.with_driver === o.value
                                        }
                                        onClick={() =>
                                            form.setData('with_driver', o.value)
                                        }
                                        className={cn(
                                            'h-11 rounded-full text-xs transition-colors disabled:opacity-40',
                                            form.data.with_driver === o.value
                                                ? 'bg-primary font-semibold text-primary-foreground'
                                                : 'font-medium text-muted-foreground',
                                        )}
                                    >
                                        {o.label}
                                    </button>
                                ))}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                {driverOnly
                                    ? 'Unit ini hanya tersedia dengan sopir. '
                                    : ''}
                                Dengan sopir:{' '}
                                {rupiah(vehicle.driver_price_per_day)} /hari.
                            </p>
                            <InputError message={form.errors.with_driver} />
                        </div>
                    )}

                    <p className="text-[11px] font-medium text-muted-foreground">
                        Lokasi pengambilan
                    </p>
                    <div
                        className="grid grid-cols-3 gap-2"
                        role="group"
                        aria-label="Lokasi pengambilan"
                    >
                        {pickupOptions.map(({ value, label, icon: Icon }) => {
                            const active = form.data.pickup_type === value;

                            return (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() =>
                                        form.setData('pickup_type', value)
                                    }
                                    className={cn(
                                        'flex h-19 flex-col items-center justify-center gap-1.5 rounded-[1.25rem] border-[1.5px] text-[11px] transition-colors',
                                        active
                                            ? 'border-primary bg-soft font-semibold text-brand'
                                            : 'bg-card font-medium',
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            'size-5',
                                            !active && 'text-muted-foreground',
                                        )}
                                    />
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    {form.data.pickup_type !== 'pool' && (
                        <div className="grid gap-1.5">
                            <TextField
                                id="pickup_location"
                                icon={MapPin}
                                label={
                                    form.data.pickup_type === 'airport'
                                        ? 'Bandara / terminal'
                                        : 'Alamat antar'
                                }
                                value={form.data.pickup_location}
                                onChange={(e) =>
                                    form.setData(
                                        'pickup_location',
                                        e.target.value,
                                    )
                                }
                                error={form.errors.pickup_location}
                            />
                            {form.data.pickup_type === 'delivery' && (
                                <p className="text-[11px] text-muted-foreground">
                                    Biaya antar di luar radius akan dikonfirmasi
                                    merchant.
                                </p>
                            )}
                        </div>
                    )}
                    <FieldShell
                        icon={StickyNote}
                        label="Catatan (opsional)"
                        htmlFor="notes"
                        className="items-start py-3 [&>svg]:mt-0.5"
                    >
                        <textarea
                            id="notes"
                            rows={2}
                            placeholder="Contoh: jemput di bandara"
                            className={cn(
                                controlClass,
                                'resize-none placeholder:text-sm',
                            )}
                            value={form.data.notes}
                            onChange={(e) =>
                                form.setData('notes', e.target.value)
                            }
                        />
                    </FieldShell>
                </FormCard>

                {addons.length > 0 && (
                    <FormCard step={3} title="Tambahan">
                        {addons.map((a) => {
                            const qty = form.data.addons[a.id];

                            return (
                                <div
                                    key={a.id}
                                    className={cn(
                                        'flex items-center gap-2.5 rounded-[1.25rem] p-3',
                                        qty === undefined
                                            ? 'bg-field'
                                            : 'bg-soft',
                                    )}
                                >
                                    <Checkbox
                                        id={`addon-${a.id}`}
                                        className={checkboxClass}
                                        checked={qty !== undefined}
                                        onCheckedChange={(v) =>
                                            toggleAddon(a.id, v === true)
                                        }
                                    />
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-card text-brand">
                                        <PackagePlus className="size-[1.125rem]" />
                                    </span>
                                    <Label
                                        htmlFor={`addon-${a.id}`}
                                        className="grid min-w-0 flex-1 gap-0.5 text-xs leading-snug font-semibold"
                                    >
                                        {a.name}
                                        <span className="text-[11px] font-normal text-muted-foreground">
                                            {rupiah(a.price)}
                                            {a.pricing_type === 'per_day'
                                                ? ' /hari'
                                                : ''}
                                        </span>
                                    </Label>
                                    {qty !== undefined && (
                                        <div className="flex items-center gap-2">
                                            <StepButton
                                                direction="down"
                                                className="size-8"
                                                aria-label={`Kurangi ${a.name}`}
                                                disabled={qty <= 1}
                                                onClick={() =>
                                                    setQuantity(a.id, qty - 1)
                                                }
                                            />
                                            <output
                                                aria-label={`Jumlah ${a.name}`}
                                                className="min-w-4 text-center text-xs font-bold"
                                            >
                                                {qty}
                                            </output>
                                            <StepButton
                                                direction="up"
                                                className="size-8"
                                                aria-label={`Tambah ${a.name}`}
                                                disabled={qty >= MAX_QUANTITY}
                                                onClick={() =>
                                                    setQuantity(a.id, qty + 1)
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </FormCard>
                )}

                <div className="flex items-start gap-3 rounded-[1.375rem] bg-soft p-4 text-[11px] leading-relaxed text-brand">
                    <ShieldCheck className="size-[1.125rem] shrink-0" />
                    <p>
                        Setelah pesanan dibuat, Anda mendapat instruksi
                        pembayaran dan dapat mengunggah dokumen identitas (KTP,
                        SIM) dengan aman.
                    </p>
                </div>

                <PortalCard className="grid gap-3 p-4.5 text-xs">
                    <SectionTitle>Rincian biaya</SectionTitle>
                    <Row
                        label={`${rupiah(quote.unit_price)} × ${quote.days} hari`}
                        value={rupiah(quote.rent_amount)}
                    />
                    {quote.addons.map((a) => (
                        <Row
                            key={a.addon_id}
                            label={`${a.name} × ${a.quantity}`}
                            value={rupiah(a.total)}
                        />
                    ))}
                    <div className="border-t" />
                    <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold">Total</span>
                        <span className="text-base font-bold text-brand">
                            {rupiah(quote.total_amount)}
                        </span>
                    </div>
                    <div className="grid gap-2 rounded-[1.125rem] bg-field p-3.5">
                        <Row
                            label={
                                dp_percent
                                    ? `Bayar di muka (DP ${dp_percent}%)`
                                    : 'Wajib dibayar'
                            }
                            value={rupiah(quote.required_payment)}
                        />
                        {quote.deposit_amount > 0 && (
                            <Row
                                label="Deposit jaminan (terpisah)"
                                value={rupiah(quote.deposit_amount)}
                            />
                        )}
                    </div>
                </PortalCard>

                <PortalCard className="grid gap-3 p-4.5">
                    {store.rental_terms && (
                        <p className="max-h-32 overflow-auto border-b pb-3 text-[11px] leading-relaxed whitespace-pre-line text-muted-foreground">
                            {store.rental_terms}
                        </p>
                    )}
                    <div className="flex items-start gap-3">
                        <Checkbox
                            id="terms"
                            className={checkboxClass}
                            checked={form.data.terms_accepted}
                            onCheckedChange={(v) =>
                                form.setData('terms_accepted', v === true)
                            }
                        />
                        <Label
                            htmlFor="terms"
                            className="text-xs leading-relaxed font-normal"
                        >
                            Saya menyetujui syarat sewa, kebijakan bahan bakar,
                            batas wilayah, dan kebijakan pembatalan yang
                            berlaku.
                        </Label>
                    </div>
                    <InputError message={form.errors.terms_accepted} />
                    <InputError message={form.errors.hold} />
                    <InputError
                        message={
                            (form.errors as Record<string, string>).vehicle_id
                        }
                    />
                </PortalCard>

                <BottomBar>
                    <div>
                        <p className="text-[11px] text-muted-foreground">
                            Total
                        </p>
                        <p className="text-lg leading-tight font-bold">
                            {rupiah(quote.total_amount)}
                        </p>
                    </div>
                    <Button
                        type="submit"
                        className={pillButton}
                        disabled={form.processing || countdown.expired}
                    >
                        Kirim pesanan <ArrowRight />
                    </Button>
                </BottomBar>
            </form>
        </PortalLayout>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium">{value}</span>
        </div>
    );
}
