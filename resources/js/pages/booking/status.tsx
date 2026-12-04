import { Head, useForm, usePage } from '@inertiajs/react';
import {
    AlarmClock,
    ArrowRight,
    Banknote,
    Car,
    CarFront,
    ChevronRight,
    Copy,
    CreditCard,
    Download,
    FileText,
    Hash,
    Hourglass,
    IdCard,
    KeyRound,
    Landmark,
    MessageCircle,
    Phone,
    QrCode,
    ScanFace,
    TicketCheck,
    Upload,
    User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { MoneyInput } from '@/components/money-input';
import { NativeSelect } from '@/components/native-select';
import type { PublicPaymentMethod } from '@/components/payment-method-list';
import {
    controlClass,
    FieldShell,
    inkButton,
    Pill,
    pillButton,
    PortalCard,
    SectionTitle,
    TextField,
} from '@/components/portal-ui';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useClipboard } from '@/hooks/use-clipboard';
import PortalLayout from '@/layouts/portal-layout';
import { formatTime, rupiah } from '@/lib/format';
import { portalUrl } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { PublicStore, TimeValue } from '@/types/domain';
import { pickupLabel } from '@/types/domain';

type Booking = {
    code: string;
    status: string;
    status_label: string;
    vehicle: string;
    registration_number: string | null;
    customer_name: string;
    start_at: TimeValue;
    end_at: TimeValue;
    with_driver: boolean;
    pickup_type: string;
    pickup_location: string | null;
    rental_days: number;
    rent_amount: number;
    addons_amount: number;
    delivery_fee: number;
    discount: number;
    total_amount: number;
    required_payment: number;
    deposit_amount: number;
    paid_amount: number;
    balance_due: number;
    expires_at: TimeValue | null;
    addons: { name: string; quantity: number; total: number }[];
};

type Props = {
    code: string;
    token?: string | null;
    booking: Booking | null;
    vehicle_photo?: string | null;
    documents?: {
        type: string;
        label: string;
        status: string;
        status_label: string;
        note: string | null;
    }[];
    kyc_required?: boolean;
    payment_instructions?: string | null;
    payment_methods?: PublicPaymentMethod[];
    pending_payment?: boolean;
};

const steps = [
    ['awaiting_payment', 'Menunggu pembayaran'],
    ['awaiting_review', 'Review berkas'],
    ['confirmed', 'Terkonfirmasi'],
    ['in_progress', 'Sedang berjalan'],
    ['completed', 'Selesai'],
];

const documentIcons: Record<string, LucideIcon> = {
    ktp: IdCard,
    sim_a: CarFront,
    selfie: ScanFace,
};

const needsUpload = ['not_submitted', 'rejected', 'needs_revision'];

const checkboxClass = 'size-5.5 rounded-md bg-card';

export default function Status(props: Props) {
    const { store } = usePage<{ store: PublicStore }>().props;

    return (
        <PortalLayout
            hero={
                props.booking ? (
                    <BookingHero booking={props.booking} />
                ) : (
                    <LookupHero />
                )
            }
        >
            <Head title={`Status pesanan - ${store.name}`} />
            {props.booking ? (
                <Detail {...props} booking={props.booking} store={store} />
            ) : (
                <Lookup code={props.code} store={store} />
            )}
        </PortalLayout>
    );
}

function LookupHero() {
    return (
        <div className="text-center">
            <div aria-hidden className="relative mx-auto h-36 w-64">
                <span className="absolute inset-x-0 top-0 mx-auto size-36 rounded-full bg-white/8" />
                <span className="absolute inset-x-0 top-5 mx-auto size-26 rounded-full bg-white/10" />
                <span className="absolute inset-x-0 top-8 mx-auto flex size-20 items-center justify-center rounded-[1.75rem] bg-lime text-ink">
                    <TicketCheck className="size-10" strokeWidth={1.6} />
                </span>
                <span className="absolute top-6 left-2 flex size-11 items-center justify-center rounded-2xl bg-white text-[#4b26d1]">
                    <CarFront className="size-5" />
                </span>
                <span className="absolute right-2 bottom-3 flex size-11 items-center justify-center rounded-2xl bg-white text-[#4b26d1]">
                    <KeyRound className="size-5" />
                </span>
            </div>
            <h1 className="mt-3 text-[1.4rem] font-bold">Cek status pesanan</h1>
            <p className="mx-auto mt-2 max-w-72 text-xs leading-relaxed text-white/80">
                Masukkan kode booking dan nomor telepon yang Anda gunakan saat
                memesan.
            </p>
        </div>
    );
}

function BookingHero({ booking }: { booking: Booking }) {
    const [, copy] = useClipboard();

    const copyCode = async () => {
        if (await copy(booking.code)) {
            toast.success('Kode booking disalin');
        }
    };

    return (
        <div className="grid gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card p-4 text-card-foreground">
                <div>
                    <p className="text-[11px] text-muted-foreground">
                        Kode booking
                    </p>
                    <div className="flex items-center gap-1">
                        <h1 className="text-[1.35rem] font-bold">
                            {booking.code}
                        </h1>
                        <button
                            type="button"
                            onClick={copyCode}
                            aria-label="Salin kode booking"
                            className="flex size-9 items-center justify-center text-brand"
                        >
                            <Copy className="size-4" />
                        </button>
                    </div>
                </div>
                <StatusBadge
                    status={booking.status}
                    label={booking.status_label}
                    className="rounded-full px-2.5 py-1 text-[11px]"
                />
            </div>
            {booking.status === 'awaiting_payment' && booking.expires_at && (
                <p className="flex items-start gap-2.5 rounded-[1.25rem] bg-lime px-4 py-3 text-[11px] leading-relaxed font-medium text-ink">
                    <AlarmClock className="size-[1.125rem] shrink-0" />
                    <span>
                        Selesaikan pembayaran sebelum{' '}
                        <strong>{formatTime(booking.expires_at)}</strong>, jika
                        tidak pesanan akan kedaluwarsa dan unit dilepas.
                    </span>
                </p>
            )}
        </div>
    );
}

function Lookup({ code, store }: { code: string; store: PublicStore }) {
    const form = useForm({ code, phone: '' });
    const whatsapp = store.whatsapp?.replace(/\D/g, '');

    return (
        <div className="flex flex-col gap-3.5">
            <PortalCard>
                <form
                    className="grid gap-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(
                            portalUrl('/booking/status/verify', store.code),
                        );
                    }}
                >
                    <TextField
                        id="code"
                        icon={Hash}
                        label="Kode booking"
                        required
                        autoCapitalize="characters"
                        placeholder="SR-XXXXXX"
                        value={form.data.code}
                        onChange={(e) =>
                            form.setData('code', e.target.value.toUpperCase())
                        }
                    />
                    <TextField
                        id="phone"
                        icon={Phone}
                        label="Nomor telepon"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="08xxxxxxxxxx"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                        error={form.errors.phone ?? form.errors.code}
                    />
                    <Button
                        type="submit"
                        className={pillButton}
                        disabled={form.processing}
                    >
                        Cek pesanan <ArrowRight />
                    </Button>
                </form>
            </PortalCard>
            {whatsapp && (
                <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Halo, saya lupa kode booking saya.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-[1.375rem] border bg-card p-3 pr-4"
                >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-soft text-brand">
                        <MessageCircle className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold">
                            Lupa kode booking?
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                            Hubungi admin via WhatsApp
                        </span>
                    </span>
                    <ChevronRight className="size-[1.125rem] text-muted-foreground" />
                </a>
            )}
        </div>
    );
}

function Detail({
    booking,
    vehicle_photo,
    documents = [],
    kyc_required,
    payment_instructions,
    payment_methods = [],
    pending_payment,
    token,
    store,
}: Props & { booking: Booking; store: PublicStore }) {
    const query = { code: booking.code, token };
    const whatsapp = store.whatsapp?.replace(/\D/g, '');
    const stepIndex = steps.findIndex(([s]) => s === booking.status);
    const terminal = ['cancelled', 'rejected', 'expired'].includes(
        booking.status,
    );
    const canPay =
        ['awaiting_payment', 'awaiting_review', 'confirmed'].includes(
            booking.status,
        ) && booking.balance_due > 0;
    const uploadable = documents.filter((d) => needsUpload.includes(d.status));

    const docForm = useForm<Record<string, File | boolean | null>>({
        ktp: null,
        sim_a: null,
        selfie: null,
        consent: false,
    });
    const payForm = useForm<{
        amount: number;
        method: string;
        payment_method_id: number | '';
        reference: string;
        proof: File | null;
    }>({
        amount:
            Math.max(0, booking.required_payment - booking.paid_amount) ||
            booking.balance_due,
        method: 'transfer',
        payment_method_id:
            payment_methods.length === 1 ? payment_methods[0].id : '',
        reference: '',
        proof: null,
    });

    const selectedMethod = payment_methods.find(
        (m) => m.id === payForm.data.payment_method_id,
    );

    return (
        <div className="flex flex-col gap-4">
            {/* The coloured header is not printed, so repeat the code here. */}
            <p className="hidden text-lg font-bold print:block">
                Kode booking {booking.code} · {booking.status_label}
            </p>

            {!terminal && stepIndex >= 0 && (
                <PortalCard className="grid gap-4 print:hidden">
                    <div className="flex items-center justify-between gap-3">
                        <SectionTitle>Tahapan pesanan</SectionTitle>
                        <span className="text-xs font-semibold text-brand">
                            {stepIndex + 1} dari {steps.length}
                        </span>
                    </div>
                    <ol aria-label="Tahapan pesanan">
                        {steps.map(([key, label], i) => {
                            const current = i === stepIndex;
                            const done = i < stepIndex;

                            return (
                                <li
                                    key={key}
                                    aria-current={current ? 'step' : undefined}
                                    className="flex gap-3.5"
                                >
                                    <span
                                        aria-hidden
                                        className="flex flex-col items-center"
                                    >
                                        <span
                                            className={cn(
                                                'flex size-6.5 items-center justify-center rounded-full',
                                                current || done
                                                    ? 'bg-primary'
                                                    : 'bg-field',
                                                current &&
                                                    'ring-4 ring-primary/20',
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'size-2 rounded-full',
                                                    current || done
                                                        ? 'bg-lime'
                                                        : 'bg-input',
                                                )}
                                            />
                                        </span>
                                        {i < steps.length - 1 && (
                                            <span
                                                className={cn(
                                                    'my-1 min-h-3 w-0.5 flex-1',
                                                    done
                                                        ? 'bg-primary'
                                                        : 'bg-border',
                                                )}
                                            />
                                        )}
                                    </span>
                                    <span
                                        className={cn(
                                            'pt-1 pb-3 text-xs',
                                            current
                                                ? 'font-semibold'
                                                : 'font-medium text-muted-foreground',
                                        )}
                                    >
                                        {label}
                                        {current && (
                                            <span className="block text-[11px] font-normal text-brand">
                                                Anda di tahap ini
                                            </span>
                                        )}
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                </PortalCard>
            )}

            <PortalCard className="grid gap-3.5 p-2.5 pb-4 text-xs">
                <div className="flex aspect-[11/5] items-center justify-center overflow-hidden rounded-[1.25rem] bg-field text-brand/60 print:hidden">
                    {vehicle_photo ? (
                        <img
                            src={vehicle_photo}
                            alt={booking.vehicle}
                            className="size-full object-cover"
                        />
                    ) : (
                        <Car className="size-14" strokeWidth={1.5} />
                    )}
                </div>
                <div className="grid gap-2.5 px-2">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold">
                                {booking.vehicle}
                            </h2>
                            {booking.registration_number && (
                                <p className="text-[11px] text-muted-foreground">
                                    {booking.registration_number}
                                </p>
                            )}
                        </div>
                        <Pill tone="primary" className="shrink-0">
                            {booking.with_driver
                                ? 'Dengan sopir'
                                : 'Lepas kunci'}
                        </Pill>
                    </div>
                    <div className="border-t" />
                    <Line label="Pemesan" value={booking.customer_name} />
                    <Line label="Mulai" value={formatTime(booking.start_at)} />
                    <Line label="Selesai" value={formatTime(booking.end_at)} />
                    <Line
                        label="Pengambilan"
                        value={`${pickupLabel[booking.pickup_type] ?? booking.pickup_type}${booking.pickup_location ? ` — ${booking.pickup_location}` : ''}`}
                    />
                    <div className="border-t" />
                    <Line
                        label={`Sewa ${booking.rental_days} hari`}
                        value={rupiah(booking.rent_amount)}
                    />
                    {booking.addons.map((a) => (
                        <Line
                            key={a.name}
                            label={`${a.name} × ${a.quantity}`}
                            value={rupiah(a.total)}
                        />
                    ))}
                    {booking.delivery_fee > 0 && (
                        <Line
                            label="Biaya antar"
                            value={rupiah(booking.delivery_fee)}
                        />
                    )}
                    {booking.discount > 0 && (
                        <Line
                            label="Diskon"
                            value={`− ${rupiah(booking.discount)}`}
                        />
                    )}
                    <div className="flex items-center justify-between gap-4 font-semibold">
                        <span>Total sewa</span>
                        <span className="text-[0.95rem] font-bold">
                            {rupiah(booking.total_amount)}
                        </span>
                    </div>
                    <Line
                        label="Sudah dibayar"
                        value={rupiah(booking.paid_amount)}
                    />
                    <div className="flex items-center justify-between gap-4 rounded-2xl bg-soft px-3.5 py-3 font-semibold">
                        <span>Sisa tagihan</span>
                        <span className="text-[0.95rem] font-bold text-brand">
                            {rupiah(booking.balance_due)}
                        </span>
                    </div>
                    {booking.deposit_amount > 0 && (
                        <p className="text-[11px] leading-relaxed text-muted-foreground">
                            Deposit jaminan {rupiah(booking.deposit_amount)}{' '}
                            terpisah, dikembalikan setelah unit kembali.
                        </p>
                    )}
                </div>
            </PortalCard>

            {canPay && (
                <PortalCard className="grid gap-3 print:hidden">
                    <SectionTitle
                        description={`Minimal ${rupiah(booking.required_payment)} untuk konfirmasi`}
                    >
                        Pembayaran
                    </SectionTitle>
                    {pending_payment ? (
                        <div className="flex items-center gap-3 rounded-[1.375rem] bg-amber-100 p-3 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-card">
                                <Hourglass className="size-5" />
                            </span>
                            <p className="text-xs font-medium">
                                Bukti pembayaran Anda sedang diperiksa merchant.
                            </p>
                        </div>
                    ) : (
                        <>
                            {payment_instructions && (
                                <p className="rounded-[1.125rem] bg-field p-3.5 text-xs leading-relaxed whitespace-pre-line">
                                    {payment_instructions}
                                </p>
                            )}
                            <form
                                className="grid gap-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    payForm.post(
                                        portalUrl(
                                            '/booking/status/payment',
                                            store.code,
                                            query,
                                        ),
                                        {
                                            preserveScroll: true,
                                            onSuccess: () =>
                                                payForm.reset('proof'),
                                        },
                                    );
                                }}
                            >
                                {payment_methods.length > 0 && (
                                    <>
                                        <div
                                            className="flex flex-wrap gap-2"
                                            role="radiogroup"
                                            aria-label="Pilih metode pembayaran"
                                        >
                                            {payment_methods.map((m) => {
                                                const active =
                                                    m.id ===
                                                    payForm.data
                                                        .payment_method_id;
                                                const Icon =
                                                    m.type === 'qris'
                                                        ? QrCode
                                                        : Landmark;

                                                return (
                                                    <button
                                                        key={m.id}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={active}
                                                        onClick={() =>
                                                            payForm.setData(
                                                                'payment_method_id',
                                                                m.id,
                                                            )
                                                        }
                                                        className={cn(
                                                            'flex h-11 flex-1 basis-[calc(50%-0.25rem)] items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors',
                                                            active
                                                                ? 'bg-ink text-white'
                                                                : 'bg-field',
                                                        )}
                                                    >
                                                        <Icon
                                                            className={cn(
                                                                'size-4 shrink-0',
                                                                active
                                                                    ? 'text-lime'
                                                                    : 'text-brand',
                                                            )}
                                                        />
                                                        <span className="truncate">
                                                            {m.name}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <InputError
                                            message={
                                                payForm.errors.payment_method_id
                                            }
                                        />
                                        {selectedMethod && (
                                            <PaymentTarget
                                                method={selectedMethod}
                                            />
                                        )}
                                    </>
                                )}
                                <div className="grid gap-1.5">
                                    <FieldShell
                                        icon={Banknote}
                                        label="Nominal transfer (Rp)"
                                        htmlFor="amount"
                                    >
                                        <MoneyInput
                                            id="amount"
                                            required
                                            className={cn(
                                                controlClass,
                                                'h-auto rounded-none border-0 shadow-none focus-visible:ring-0 dark:bg-transparent',
                                            )}
                                            max={booking.balance_due}
                                            value={payForm.data.amount}
                                            onValueChange={(amount) =>
                                                payForm.setData(
                                                    'amount',
                                                    amount,
                                                )
                                            }
                                        />
                                    </FieldShell>
                                    <InputError
                                        message={payForm.errors.amount}
                                    />
                                </div>
                                {payment_methods.length === 0 && (
                                    <div className="grid gap-1.5">
                                        <FieldShell
                                            icon={CreditCard}
                                            label="Metode"
                                            htmlFor="method"
                                        >
                                            <NativeSelect
                                                id="method"
                                                className={cn(
                                                    controlClass,
                                                    'h-auto rounded-none border-0 shadow-none focus-visible:ring-0',
                                                )}
                                                value={payForm.data.method}
                                                onChange={(e) =>
                                                    payForm.setData(
                                                        'method',
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="transfer">
                                                    Transfer bank
                                                </option>
                                                <option value="qris">
                                                    QRIS
                                                </option>
                                            </NativeSelect>
                                        </FieldShell>
                                        <InputError
                                            message={
                                                payForm.errors.payment_method_id
                                            }
                                        />
                                    </div>
                                )}
                                <TextField
                                    id="reference"
                                    icon={User}
                                    label="Referensi / nama pengirim"
                                    placeholder="Nama di rekening pengirim"
                                    value={payForm.data.reference}
                                    onChange={(e) =>
                                        payForm.setData(
                                            'reference',
                                            e.target.value,
                                        )
                                    }
                                />
                                <UploadField
                                    id="proof"
                                    title="Unggah bukti pembayaran"
                                    hint="JPG, PNG, atau PDF · maks 5 MB"
                                    required
                                    file={payForm.data.proof}
                                    onSelect={(file) =>
                                        payForm.setData('proof', file)
                                    }
                                    error={payForm.errors.proof}
                                />
                                <Button
                                    type="submit"
                                    className={pillButton}
                                    disabled={
                                        payForm.processing ||
                                        (payment_methods.length > 0 &&
                                            !selectedMethod)
                                    }
                                >
                                    Kirim bukti pembayaran
                                </Button>
                            </form>
                        </>
                    )}
                </PortalCard>
            )}

            {kyc_required && !terminal && (
                <PortalCard className="grid gap-3 print:hidden">
                    <SectionTitle description="Berkas disimpan privat">
                        Verifikasi identitas
                    </SectionTitle>
                    <ul className="grid gap-2">
                        {documents.map((d) => {
                            const Icon = documentIcons[d.type] ?? FileText;

                            return (
                                <li
                                    key={d.type}
                                    className="flex items-center gap-3 rounded-[1.25rem] bg-field p-2.5 pr-3"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-card text-brand">
                                        <Icon className="size-[1.125rem]" />
                                    </span>
                                    <span className="min-w-0 flex-1 text-xs font-semibold">
                                        {d.label}
                                        {d.note && (
                                            <span className="block text-[11px] font-normal text-muted-foreground">
                                                {d.note}
                                            </span>
                                        )}
                                    </span>
                                    <StatusBadge
                                        status={d.status}
                                        label={d.status_label}
                                        className="rounded-full px-2.5 py-1 text-[10px]"
                                    />
                                </li>
                            );
                        })}
                    </ul>
                    {uploadable.length > 0 && (
                        <form
                            className="grid gap-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                docForm.post(
                                    portalUrl(
                                        '/booking/status/documents',
                                        store.code,
                                        query,
                                    ),
                                    {
                                        preserveScroll: true,
                                        onSuccess: () => docForm.reset(),
                                    },
                                );
                            }}
                        >
                            {uploadable.map((d) => (
                                <UploadField
                                    key={d.type}
                                    id={d.type}
                                    title={`Unggah ${d.label}`}
                                    hint="JPG, PNG, atau PDF · maks 5 MB"
                                    file={docForm.data[d.type] as File | null}
                                    onSelect={(file) =>
                                        docForm.setData(d.type, file)
                                    }
                                    error={docForm.errors[d.type]}
                                />
                            ))}
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="consent"
                                    className={checkboxClass}
                                    checked={docForm.data.consent === true}
                                    onCheckedChange={(v) =>
                                        docForm.setData('consent', v === true)
                                    }
                                />
                                <Label
                                    htmlFor="consent"
                                    className="text-[11px] leading-relaxed font-normal text-muted-foreground"
                                >
                                    Saya menyetujui dokumen identitas saya
                                    diproses oleh {store.name} hanya untuk
                                    verifikasi penyewaan ini. Berkas disimpan
                                    privat dan hanya dapat dilihat staf
                                    berwenang.
                                </Label>
                            </div>
                            <InputError message={docForm.errors.consent} />
                            <Button
                                type="submit"
                                className={inkButton}
                                disabled={docForm.processing}
                            >
                                Kirim dokumen
                            </Button>
                        </form>
                    )}
                </PortalCard>
            )}

            {whatsapp && (
                <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Halo, saya ingin menanyakan pesanan ${booking.code}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-13 items-center justify-center gap-2 rounded-full border bg-card text-xs font-semibold print:hidden"
                >
                    <MessageCircle className="size-[1.125rem]" /> Hubungi
                    merchant via WhatsApp
                </a>
            )}
        </div>
    );
}

/** The account or QR code the customer has to pay into. */
function PaymentTarget({ method }: { method: PublicPaymentMethod }) {
    const [, copy] = useClipboard();

    const copyNumber = async (number: string) => {
        if (await copy(number.replace(/\D/g, ''))) {
            toast.success('Nomor rekening disalin');
        }
    };

    const actionClass =
        'flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-lime px-3.5 text-[11px] font-semibold text-[#15102e]';

    return (
        <div className="relative overflow-hidden rounded-[1.375rem] bg-linear-to-br from-brand-light to-brand-deep p-4.5 text-white">
            <span
                aria-hidden
                className="absolute -top-16 -right-10 size-36 rounded-full border-[24px] border-white/8"
            />
            <div className="relative grid gap-1.5">
                <p className="text-[11px] font-medium text-white/80">
                    {method.name}
                </p>
                {method.type === 'bank_transfer' ? (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <p className="min-w-0 text-xl font-bold tracking-wide break-all">
                                {method.account_number}
                            </p>
                            {method.account_number && (
                                <button
                                    type="button"
                                    className={actionClass}
                                    onClick={() =>
                                        copyNumber(method.account_number!)
                                    }
                                >
                                    <Copy className="size-3.5" /> Salin
                                </button>
                            )}
                        </div>
                        <p className="text-[11px] text-white/80">
                            a.n. {method.account_name}
                        </p>
                    </>
                ) : (
                    method.qr_url && (
                        <div className="grid justify-items-center gap-3">
                            <img
                                src={method.qr_url}
                                alt={`QRIS ${method.name}`}
                                className="w-full max-w-56 rounded-2xl bg-white p-2"
                            />
                            <a
                                href={method.qr_url}
                                download
                                className={actionClass}
                            >
                                <Download className="size-3.5" /> Simpan gambar
                            </a>
                        </div>
                    )
                )}
                {method.notes && (
                    <p className="text-[11px] text-white/80">{method.notes}</p>
                )}
            </div>
        </div>
    );
}

function UploadField({
    id,
    title,
    hint,
    file,
    onSelect,
    error,
    required,
}: {
    id: string;
    title: string;
    hint: string;
    file: File | null;
    onSelect: (file: File | null) => void;
    error?: string;
    required?: boolean;
}) {
    return (
        <div className="grid gap-1.5">
            <label
                htmlFor={id}
                className="flex cursor-pointer items-center gap-3 rounded-[1.25rem] border-[1.5px] border-dashed border-primary/40 bg-soft/50 p-3 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-card text-brand">
                    <Upload className="size-[1.125rem]" />
                </span>
                <span className="min-w-0">
                    <span className="block text-xs font-semibold">{title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                        {file?.name ?? hint}
                    </span>
                </span>
                <input
                    id={id}
                    type="file"
                    className="sr-only"
                    accept="image/jpeg,image/png,application/pdf"
                    required={required}
                    onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
                />
            </label>
            <InputError message={error} />
        </div>
    );
}

function Line({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">{label}</span>
            <span className="text-right font-medium">{value}</span>
        </div>
    );
}
