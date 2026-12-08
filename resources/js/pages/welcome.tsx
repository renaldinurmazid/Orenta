import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    Bell,
    Calendar,
    CalendarX,
    Car,
    ChartColumn,
    Check,
    Clock,
    FileText,
    Inbox,
    KeyRound,
    LayoutGrid,
    LinkIcon,
    MessageCircle,
    Minus,
    Package,
    Plus,
    QrCode,
    ShieldCheck,
    Users,
    Wallet,
    Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, login, register } from '@/routes';

const navLinks = [
    { href: '#tantangan', label: 'Tantangan' },
    { href: '#fitur', label: 'Fitur' },
    { href: '#cara-kerja', label: 'Cara Kerja' },
    { href: '#paket', label: 'Paket' },
    { href: '#faq', label: 'FAQ' },
];

const trustPoints = [
    'Tanpa kartu kredit',
    'Daftar pakai nomor WhatsApp',
    'Pelanggan tak perlu akun',
];

const highlights: { icon: LucideIcon; label: string }[] = [
    { icon: LinkIcon, label: 'Portal booking publik' },
    { icon: Calendar, label: 'Kalender armada' },
    { icon: QrCode, label: 'Transfer & QRIS' },
    { icon: MessageCircle, label: 'Invoice WhatsApp' },
    { icon: ShieldCheck, label: 'Verifikasi KTP & SIM' },
];

const challenges: {
    icon: LucideIcon;
    title: string;
    text: string;
    solution: string;
}[] = [
    {
        icon: CalendarX,
        title: 'Jadwal bentrok',
        text: 'Satu unit dipesan dua orang di tanggal yang sama karena ketersediaan dicek manual lewat chat.',
        solution:
            'Ketersediaan dicek otomatis dan unit ditahan sementara saat checkout.',
    },
    {
        icon: Clock,
        title: 'Pencatatan memakan waktu',
        text: 'Menyalin data pelanggan, tagihan, dan bukti bayar dari chat ke buku catatan menghabiskan berjam-jam.',
        solution:
            'Pelanggan mengisi datanya sendiri, booking langsung masuk dashboard.',
    },
    {
        icon: Wallet,
        title: 'Pembayaran tak terlacak',
        text: 'Sulit memastikan siapa yang sudah membayar DP, siapa yang belum, dan berapa deposit yang masih ditahan.',
        solution:
            'Bukti bayar, kas masuk, dan deposit yang ditahan terpantau rapi.',
    },
];

const paymentMethods: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: Banknote,
        title: 'Transfer bank',
        text: 'Rekening milik Anda sendiri',
    },
    { icon: QrCode, title: 'QRIS', text: 'Pelanggan unggah bukti bayar' },
    {
        icon: MessageCircle,
        title: 'Invoice via WhatsApp',
        text: 'Kirim tautan dalam satu klik',
    },
];

const tools: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: Car,
        title: 'Portal booking publik',
        text: 'Pelanggan memilih tanggal dan unit sendiri lewat tautan toko Anda, tanpa perlu membuat akun.',
    },
    {
        icon: FileText,
        title: 'Invoice dan link WhatsApp',
        text: 'Kirim tautan invoice ke WhatsApp pelanggan dalam satu klik, lengkap dengan logo toko Anda.',
    },
    {
        icon: Wallet,
        title: 'Keuangan dan pengeluaran',
        text: 'Pantau kas masuk, pengembalian dana, pengeluaran, dan deposit yang ditahan tiap bulan.',
    },
    {
        icon: Wrench,
        title: 'Perawatan unit',
        text: 'Jadwalkan servis agar unit otomatis tidak bisa dipesan selama perawatan berlangsung.',
    },
    {
        icon: ShieldCheck,
        title: 'Verifikasi pelanggan',
        text: 'Minta KTP, SIM, dan selfie sebelum booking dikonfirmasi, sesuai aturan toko Anda.',
    },
    {
        icon: Users,
        title: 'Tim dan hak akses',
        text: 'Atur peran owner dan admin agar setiap orang hanya melihat yang perlu mereka kelola.',
    },
];

const steps = [
    {
        title: 'Daftar dengan WhatsApp',
        text: 'Buat akun dengan nomor WhatsApp dan verifikasi lewat kode OTP.',
    },
    {
        title: 'Isi data toko',
        text: 'Tambahkan unit, rekening, QRIS, serta aturan verifikasi pelanggan Anda.',
    },
    {
        title: 'Bagikan tautan portal',
        text: 'Pelanggan memilih tanggal dan unit sendiri, Anda tinggal memverifikasi.',
    },
];

const planFeatures = [
    'Portal booking publik',
    'Kalender armada',
    'Invoice dan pembayaran manual',
    'Kirim invoice lewat WhatsApp',
    'Laporan keuangan bulanan',
    'Tim dengan peran owner dan admin',
];

const plans = [
    {
        name: 'Uji Coba',
        text: 'Coba semua fitur sebelum berlangganan.',
        price: 'Gratis',
        period: 'selama 14 hari',
        cta: 'Coba gratis 14 hari',
    },
    {
        name: 'Bulanan',
        text: 'Untuk terus mengelola rental Anda.',
        price: 'Rp110.000',
        period: 'per bulan',
        cta: 'Daftar sekarang',
        featured: true,
    },
];

const faqs = [
    {
        q: 'Apakah pelanggan harus membuat akun?',
        a: 'Tidak. Pelanggan cukup membuka tautan portal toko Anda, memilih tanggal dan unit, mengisi data, lalu mengecek status dengan kode booking dan nomor telepon.',
    },
    {
        q: 'Bagaimana jadwal bentrok dicegah?',
        a: 'Ketersediaan dicek sesuai rentang tanggal dan unit ditahan sementara saat checkout, sehingga dua orang tidak bisa memesan unit yang sama pada waktu yang sama.',
    },
    {
        q: 'Metode pembayaran apa yang didukung?',
        a: 'Transfer ke rekening dan QRIS milik Anda sendiri. Pelanggan mengunggah bukti bayar, lalu Anda memverifikasinya dari dashboard. Pembayaran otomatis lewat payment gateway belum tersedia.',
    },
    {
        q: 'Apakah saya perlu email untuk mendaftar?',
        a: 'Tidak. Akun dibuat dengan nomor WhatsApp dan diverifikasi lewat kode OTP. Email boleh dikosongkan.',
    },
    {
        q: 'Apakah data toko saya terpisah dari toko lain?',
        a: 'Ya. Setiap toko memiliki data sendiri, mulai dari unit, pelanggan, booking, sampai keuangan.',
    },
];

/* Sample data for the illustrations. */
const previewMenu: { icon: LucideIcon; label: string }[] = [
    { icon: LayoutGrid, label: 'Dashboard' },
    { icon: Calendar, label: 'Kalender' },
    { icon: Inbox, label: 'Order Masuk' },
    { icon: Package, label: 'Produk' },
    { icon: ChartColumn, label: 'Laporan' },
    { icon: Wrench, label: 'Perawatan' },
];

const previewStats: {
    icon: LucideIcon;
    value: string;
    label: string;
    tone: string;
}[] = [
    {
        icon: KeyRound,
        value: '3',
        label: 'Serah terima hari ini',
        tone: 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
    },
    {
        icon: Clock,
        value: '2',
        label: 'Kembali hari ini',
        tone: 'bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300',
    },
    {
        icon: Car,
        value: '7',
        label: 'Sedang disewa',
        tone: 'bg-soft text-brand',
    },
    {
        icon: Banknote,
        value: 'Rp12,4 jt',
        label: 'Kas masuk bulan ini',
        tone: 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-300',
    },
];

const previewOrders = [
    {
        initials: 'AP',
        name: 'Andi Pratama',
        unit: 'Toyota Avanza',
        date: '12 – 14 Des',
        paid: true,
    },
    {
        initials: 'SW',
        name: 'Sari Wulandari',
        unit: 'Honda Brio RS',
        date: '13 – 16 Des',
        paid: false,
    },
    {
        initials: 'BS',
        name: 'Budi Santoso',
        unit: 'Honda Vario 160',
        date: '15 – 17 Des',
        paid: true,
    },
];

/* Timeline bars: left and width are percentages of the six-day track. */
const timeline = [
    {
        unit: 'Avanza',
        bars: [
            { left: 0, width: 49, label: 'Andi', tone: 'bg-lime text-ink' },
            {
                left: 67,
                width: 33,
                label: 'Rina',
                tone: 'bg-brand-light text-white',
            },
        ],
    },
    {
        unit: 'Brio RS',
        bars: [
            {
                left: 17,
                width: 49,
                label: 'Sari',
                tone: 'bg-brand-light text-white',
            },
            {
                left: 78,
                width: 22,
                label: 'Tahan',
                tone: 'bg-amber-400 text-ink',
            },
        ],
    },
    {
        unit: 'Vario 160',
        bars: [
            {
                left: 0,
                width: 33,
                label: 'Servis',
                tone: 'bg-red-400 text-ink',
            },
            { left: 51, width: 49, label: 'Budi', tone: 'bg-lime text-ink' },
        ],
    },
    {
        unit: 'Innova',
        bars: [
            {
                left: 34,
                width: 66,
                label: 'Dewi',
                tone: 'bg-brand-light text-white',
            },
        ],
    },
];

const bookedDays = [9, 10, 11];
const busyDays = [4, 18, 19, 25];

const limeButton =
    'rounded-full bg-lime font-semibold text-ink hover:bg-lime/85';
const inkButton =
    'rounded-full bg-ink font-semibold text-white hover:bg-ink/90';

/** Fade-and-rise when the element scrolls into view; `i` staggers siblings. */
const reveal = (i = 0) => ({
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' as const },
});

/** Hero content that plays once on load. */
const enter = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: 'easeOut' as const },
});

/** White wordmark: every surface that carries the logo here is dark. */
function Logo({ className }: { className?: string }) {
    return (
        <img
            src="/assets/logo/orenta-logo-putih.svg"
            alt="Orenta"
            className={cn('w-28', className)}
        />
    );
}

function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold sm:text-[13px]',
                dark
                    ? 'border border-white/15 bg-white/5 text-lime'
                    : 'bg-soft text-brand',
            )}
        >
            <span className="size-1.5 shrink-0 rounded-full bg-current" />
            {children}
        </span>
    );
}

function SectionHeading({
    eyebrow,
    title,
    text,
    dark,
}: {
    eyebrow: string;
    title: string;
    text: string;
    dark?: boolean;
}) {
    return (
        <motion.div {...reveal()} className="mx-auto max-w-3xl text-center">
            <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-[2.75rem] sm:leading-[1.2]">
                {title}
            </h2>
            <p
                className={cn(
                    'mx-auto mt-4 max-w-xl text-sm text-balance sm:text-base',
                    dark ? 'text-white/70' : 'text-muted-foreground',
                )}
            >
                {text}
            </p>
        </motion.div>
    );
}

function Toast({
    icon: Icon,
    title,
    text,
    tone,
    delay,
    className,
}: {
    icon: LucideIcon;
    title: string;
    text: string;
    tone: string;
    delay: number;
    className: string;
}) {
    return (
        <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
                duration: 5,
                delay,
                repeat: Infinity,
                ease: 'easeInOut',
            }}
            className={cn(
                'absolute hidden items-center gap-3 rounded-2xl bg-card py-3 pr-5 pl-3 text-foreground shadow-2xl shadow-black/40 sm:flex',
                className,
            )}
        >
            <span
                className={cn(
                    'flex size-11 items-center justify-center rounded-xl',
                    tone,
                )}
            >
                <Icon className="size-5" />
            </span>
            <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">
                    {text}
                </span>
            </span>
        </motion.div>
    );
}

function DashboardPreview() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 64, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.5, ease: 'easeOut' }}
            role="img"
            aria-label="Contoh tampilan dashboard Orenta: tautan portal booking, ringkasan hari ini, dan jadwal 7 hari ke depan"
            className="relative mx-auto mt-14 w-full max-w-5xl sm:mt-20"
        >
            <div aria-hidden="true">
                <div className="rounded-3xl border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/40 sm:p-2.5">
                    <div className="flex overflow-hidden rounded-2xl bg-page text-left text-foreground">
                        <div className="hidden w-52 shrink-0 bg-sidebar px-3.5 py-5 md:block">
                            <Logo className="mb-5 ml-1.5 w-24" />
                            <div className="grid gap-1">
                                {previewMenu.map(({ icon: Icon, label }, i) => (
                                    <span
                                        key={label}
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px]',
                                            i === 0
                                                ? 'bg-primary font-semibold text-white'
                                                : 'text-sidebar-foreground',
                                        )}
                                    >
                                        <Icon className="size-4" />
                                        {label}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid min-w-0 flex-1 gap-3 p-3 sm:p-6">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold sm:text-lg">
                                        Selamat pagi, Rental Jaya Mekar
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Ringkasan operasional hari ini
                                    </p>
                                </div>
                                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                                    <span className="flex size-9 items-center justify-center rounded-full border bg-card">
                                        <Bell className="size-4" />
                                    </span>
                                    <span className="flex h-9 items-center rounded-full bg-primary px-4 text-[13px] font-semibold text-white">
                                        Buat order
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-xl bg-lime py-2.5 pr-3 pl-4 text-ink">
                                <span className="flex items-center gap-2.5 text-xs font-semibold sm:text-[13px]">
                                    <LinkIcon className="size-4 shrink-0" />
                                    Portal booking Anda siap dibagikan ke
                                    pelanggan
                                </span>
                                <span className="hidden shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white sm:block">
                                    Salin tautan
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                                {previewStats.map(
                                    ({ icon: Icon, value, label, tone }) => (
                                        <div
                                            key={label}
                                            className="rounded-xl border bg-card p-3 sm:p-4"
                                        >
                                            <span
                                                className={cn(
                                                    'flex size-9 items-center justify-center rounded-lg',
                                                    tone,
                                                )}
                                            >
                                                <Icon className="size-4" />
                                            </span>
                                            <p className="mt-2 text-xl font-bold sm:text-2xl">
                                                {value}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {label}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </div>

                            <div className="rounded-xl border bg-card">
                                <div className="flex items-center justify-between px-4 py-3">
                                    <p className="text-[13px] font-bold sm:text-sm">
                                        Jadwal 7 hari ke depan
                                    </p>
                                    <p className="text-xs font-semibold text-brand">
                                        Semua order
                                    </p>
                                </div>
                                {previewOrders.map((o) => (
                                    <div
                                        key={o.name}
                                        className="flex items-center gap-3 border-t px-4 py-2.5 text-[13px]"
                                    >
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-soft text-[11px] font-bold text-brand">
                                            {o.initials}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate font-semibold">
                                            {o.name}
                                        </span>
                                        <span className="hidden flex-1 text-muted-foreground lg:block">
                                            {o.unit}
                                        </span>
                                        <span className="hidden flex-1 text-muted-foreground sm:block">
                                            {o.date}
                                        </span>
                                        <span className="flex w-28 shrink-0 justify-end">
                                            <span
                                                className={cn(
                                                    'rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap',
                                                    o.paid
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300'
                                                        : 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
                                                )}
                                            >
                                                {o.paid
                                                    ? 'Terkonfirmasi'
                                                    : 'Menunggu bayar'}
                                            </span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <Toast
                    icon={Calendar}
                    title="Booking baru masuk"
                    text="Toyota Avanza · 12 – 14 Des"
                    tone="bg-soft text-brand"
                    delay={0}
                    className="top-36 -left-4 xl:-left-14"
                />
                <Toast
                    icon={QrCode}
                    title="Bukti bayar diunggah"
                    text="QRIS · menunggu verifikasi"
                    tone="bg-lime text-ink"
                    delay={1.5}
                    className="-right-4 bottom-20 xl:-right-14"
                />
            </div>
        </motion.div>
    );
}

function FleetTimeline() {
    return (
        <div
            className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4"
            aria-hidden="true"
        >
            <div className="flex gap-2">
                <span className="w-16 shrink-0" />
                <div className="grid flex-1 grid-cols-6 text-center text-xs font-semibold text-white/60">
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                        <span key={d}>{d}</span>
                    ))}
                </div>
            </div>
            <div className="mt-2 grid gap-2">
                {timeline.map((lane, i) => (
                    <div key={lane.unit} className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-xs font-semibold">
                            {lane.unit}
                        </span>
                        <div className="relative h-9 flex-1 rounded-lg bg-white/5">
                            {lane.bars.map((bar) => (
                                <motion.span
                                    key={bar.label}
                                    initial={{ scaleX: 0 }}
                                    whileInView={{ scaleX: 1 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.6,
                                        delay: 0.2 + i * 0.12,
                                        ease: 'easeOut',
                                    }}
                                    style={{
                                        left: `${bar.left}%`,
                                        width: `${bar.width}%`,
                                        originX: 0,
                                    }}
                                    className={cn(
                                        'absolute inset-y-1 flex items-center overflow-hidden rounded-md px-1.5 text-[10px] font-semibold whitespace-nowrap sm:px-2 sm:text-[11px]',
                                        bar.tone,
                                    )}
                                >
                                    {bar.label}
                                </motion.span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function AvailabilityCalendar() {
    return (
        <div
            className="mx-auto grid w-full max-w-sm grid-cols-7 gap-1.5"
            aria-hidden="true"
        >
            {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                <motion.span
                    key={day}
                    initial={{ opacity: 0, scale: 0.4 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: day * 0.02 }}
                    className={cn(
                        'flex aspect-[6/5] items-center justify-center rounded-lg text-xs font-semibold',
                        bookedDays.includes(day)
                            ? 'bg-primary text-white'
                            : busyDays.includes(day)
                              ? 'bg-ink/20'
                              : 'bg-white/70',
                    )}
                >
                    {day}
                </motion.span>
            ))}
        </div>
    );
}

function PlanCard({
    plan,
    cta,
    index,
}: {
    plan: (typeof plans)[number];
    cta: ReactNode;
    index: number;
}) {
    const muted = plan.featured ? 'text-white/70' : 'text-muted-foreground';

    return (
        <motion.div
            {...reveal(index)}
            whileHover={{ y: -6 }}
            className={cn(
                'flex flex-col rounded-3xl border p-7 sm:p-9',
                plan.featured
                    ? 'border-transparent bg-gradient-to-br from-[#4b26d1] to-[#1d0f55] text-white shadow-2xl shadow-primary/30'
                    : 'bg-card',
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                {plan.featured && (
                    <span className="rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">
                        Setelah uji coba
                    </span>
                )}
            </div>
            <p className={cn('mt-3 text-sm', muted)}>{plan.text}</p>
            <p className="mt-5 flex flex-wrap items-baseline gap-x-2.5">
                <span className="text-4xl font-bold tracking-tight sm:text-5xl">
                    {plan.price}
                </span>
                <span className={cn('text-sm', muted)}>{plan.period}</span>
            </p>
            <ul
                className={cn(
                    'mt-6 mb-7 grid gap-3.5 border-t pt-6 text-sm',
                    plan.featured && 'border-white/15',
                )}
            >
                {planFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                        <span
                            className={cn(
                                'flex size-5 shrink-0 items-center justify-center rounded-full',
                                plan.featured
                                    ? 'bg-lime text-ink'
                                    : 'bg-soft text-brand',
                            )}
                        >
                            <Check className="size-3" />
                        </span>
                        {f}
                    </li>
                ))}
            </ul>
            <div className="mt-auto">{cta}</div>
        </motion.div>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;
    const start = auth.user ? dashboard() : register();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <>
            <Head title="Orenta - Software Manajemen Rental Kendaraan" />

            <MotionConfig reducedMotion="user">
                {/* `booking-theme` shares the portal palette: ink, lime and soft violet. */}
                <div className="booking-theme min-h-screen overflow-x-clip bg-card text-foreground">
                    <motion.header
                        initial={{ opacity: 0, y: -24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={cn(
                            'fixed inset-x-3 top-3 z-50 mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-white/10 py-2 pr-2 pl-4 text-white backdrop-blur-xl transition-[background-color,box-shadow] duration-300 sm:inset-x-6 sm:top-5 sm:pl-6',
                            scrolled
                                ? 'bg-ink/90 shadow-xl shadow-black/20'
                                : 'bg-white/5',
                        )}
                    >
                        <a href="#beranda" className="shrink-0">
                            <Logo className="w-24 sm:w-28" />
                        </a>
                        <nav
                            className="hidden items-center gap-8 text-sm font-medium text-white/70 lg:flex"
                            aria-label="Menu utama"
                        >
                            {navLinks.map((l) => (
                                <a
                                    key={l.href}
                                    href={l.href}
                                    className="transition-colors hover:text-white"
                                >
                                    {l.label}
                                </a>
                            ))}
                        </nav>
                        <div className="flex items-center gap-1">
                            {auth.user ? (
                                <Button
                                    asChild
                                    className={cn(limeButton, 'px-5')}
                                >
                                    <Link href={dashboard()}>Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        className="rounded-full px-3 hover:bg-white/10 hover:text-white sm:px-4"
                                    >
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        asChild
                                        className={cn(
                                            limeButton,
                                            'px-4 sm:px-5',
                                        )}
                                    >
                                        <Link href={register()}>
                                            Coba gratis
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </motion.header>

                    <section
                        id="beranda"
                        className="relative overflow-hidden bg-ink px-4 pt-32 pb-16 text-white sm:px-6 sm:pt-40 sm:pb-24"
                    >
                        <div
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_32rem_at_50%_28%,rgb(106_69_242/0.65),transparent_70%),radial-gradient(30rem_24rem_at_0%_0%,rgb(155_92_255/0.35),transparent_70%),radial-gradient(28rem_24rem_at_100%_55%,rgb(216_246_81/0.12),transparent_70%)]"
                            aria-hidden="true"
                        />

                        <div className="relative mx-auto max-w-5xl text-center">
                            <motion.div {...enter(0.05)}>
                                <Eyebrow dark>
                                    Coba gratis 14 hari · Semua fitur terbuka
                                </Eyebrow>
                            </motion.div>
                            <motion.h1
                                {...enter(0.15)}
                                className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.15] lg:text-[4rem]"
                            >
                                Kelola rental kendaraan{' '}
                                <span className="text-lime lg:block">
                                    tanpa jadwal bentrok.
                                </span>
                            </motion.h1>
                            <motion.p
                                {...enter(0.3)}
                                className="mx-auto mt-6 max-w-2xl text-sm text-white/70 sm:text-lg"
                            >
                                Portal booking, kalender armada, pembayaran, dan
                                invoice WhatsApp dalam satu dashboard. Tidak ada
                                lagi catatan yang tercecer.
                            </motion.p>
                            <motion.div
                                {...enter(0.45)}
                                className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
                            >
                                <Button
                                    asChild
                                    size="lg"
                                    className={cn(
                                        limeButton,
                                        'h-13 w-full px-7 text-[15px] sm:w-auto',
                                    )}
                                >
                                    <Link href={start}>
                                        {auth.user
                                            ? 'Buka dashboard'
                                            : 'Coba gratis sekarang'}
                                        <ArrowRight />
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="ghost"
                                    className="h-13 w-full rounded-full border border-white/20 bg-white/5 px-7 text-[15px] font-semibold hover:bg-white/10 hover:text-white sm:w-auto"
                                >
                                    <a href="#fitur">Lihat fitur</a>
                                </Button>
                            </motion.div>
                            <motion.ul
                                {...enter(0.55)}
                                className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-2 text-[13px] text-white/70"
                            >
                                {trustPoints.map((point) => (
                                    <li
                                        key={point}
                                        className="flex items-center gap-2"
                                    >
                                        <Check className="size-4 text-lime" />
                                        {point}
                                    </li>
                                ))}
                            </motion.ul>
                        </div>

                        <DashboardPreview />
                    </section>

                    <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-b px-4 py-7 text-sm font-semibold sm:px-6 xl:gap-x-16">
                        {highlights.map(({ icon: Icon, label }) => (
                            <li
                                key={label}
                                className="flex items-center gap-2.5"
                            >
                                <Icon className="size-5 text-brand" />
                                {label}
                            </li>
                        ))}
                    </ul>

                    <section
                        id="tantangan"
                        className="scroll-mt-20 bg-page px-4 py-20 sm:px-6 sm:py-28"
                    >
                        <SectionHeading
                            eyebrow="Tantangan"
                            title="Masih mencatat sewa lewat chat dan buku tulis?"
                            text="Terasa cepat, sampai jadwal bentrok dan pembayaran tidak jelas."
                        />
                        <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
                            {challenges.map(
                                ({ icon: Icon, title, text, solution }, i) => (
                                    <motion.article
                                        key={title}
                                        {...reveal(i)}
                                        whileHover={{ y: -6 }}
                                        className="flex flex-col rounded-3xl border bg-card p-7"
                                    >
                                        <span className="flex size-13 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-300">
                                            <Icon className="size-6" />
                                        </span>
                                        <h3 className="mt-5 text-xl font-bold">
                                            {title}
                                        </h3>
                                        <p className="mt-3 mb-5 text-sm leading-relaxed text-muted-foreground">
                                            {text}
                                        </p>
                                        <div className="mt-auto rounded-2xl bg-soft p-4">
                                            <p className="text-[11px] font-bold tracking-wider text-brand uppercase">
                                                Dengan Orenta
                                            </p>
                                            <p className="mt-1.5 text-sm font-semibold">
                                                {solution}
                                            </p>
                                        </div>
                                    </motion.article>
                                ),
                            )}
                        </div>
                    </section>

                    <section
                        id="fitur"
                        className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28"
                    >
                        <SectionHeading
                            eyebrow="Fitur"
                            title="Satu dashboard, dari booking sampai unit kembali"
                            text="Semua yang Anda butuhkan untuk mengelola rental, tercatat di satu tempat."
                        />

                        <div className="mx-auto mt-12 grid max-w-6xl gap-5 lg:grid-cols-5">
                            <motion.article
                                {...reveal(0)}
                                className="flex min-w-0 flex-col justify-between gap-7 rounded-[1.75rem] bg-gradient-to-br from-brand-deep to-ink p-6 text-white sm:p-9 lg:col-span-3"
                            >
                                <div>
                                    <h3 className="text-2xl font-bold">
                                        Kalender armada
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                                        Lihat jadwal sewa, penahanan checkout,
                                        dan perawatan semua unit dalam tampilan
                                        bulan atau timeline.
                                    </p>
                                </div>
                                <FleetTimeline />
                            </motion.article>

                            <motion.article
                                {...reveal(1)}
                                className="flex min-w-0 flex-col justify-between gap-7 rounded-[1.75rem] bg-lime p-6 text-ink sm:p-9 lg:col-span-2"
                            >
                                <div>
                                    <h3 className="text-2xl font-bold">
                                        Cek ketersediaan real-time
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-ink/70">
                                        Hanya unit yang benar-benar kosong yang
                                        tampil, jadi tidak ada lagi dua
                                        pelanggan di unit yang sama.
                                    </p>
                                </div>
                                <AvailabilityCalendar />
                            </motion.article>

                            <motion.article
                                {...reveal(0)}
                                className="grid items-center gap-8 rounded-[1.75rem] bg-soft p-6 sm:p-9 lg:col-span-5 lg:grid-cols-2 lg:gap-16"
                            >
                                <div>
                                    <h3 className="text-2xl font-bold">
                                        Pembayaran lebih rapi
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                                        Daftarkan rekening dan QRIS Anda.
                                        Pelanggan memilih, lalu mengunggah bukti
                                        bayar untuk Anda verifikasi.
                                    </p>
                                </div>
                                <ul className="grid gap-3">
                                    {paymentMethods.map(
                                        ({ icon: Icon, title, text }) => (
                                            <li
                                                key={title}
                                                className="flex items-center gap-3.5 rounded-2xl bg-card p-3.5 shadow-lg shadow-primary/5"
                                            >
                                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                                                    <Icon className="size-5" />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block font-semibold">
                                                        {title}
                                                    </span>
                                                    <span className="block text-[13px] text-muted-foreground">
                                                        {text}
                                                    </span>
                                                </span>
                                                <Check className="mr-2 size-5 shrink-0 text-brand" />
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </motion.article>
                        </div>

                        <div className="mx-auto mt-5 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {tools.map(({ icon: Icon, title, text }, i) => (
                                <motion.article
                                    key={title}
                                    {...reveal(i % 3)}
                                    whileHover={{ y: -4 }}
                                    className="rounded-3xl border bg-card p-7"
                                >
                                    <span className="flex size-12 items-center justify-center rounded-xl bg-soft text-brand">
                                        <Icon className="size-5.5" />
                                    </span>
                                    <h3 className="mt-4 text-lg font-bold">
                                        {title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {text}
                                    </p>
                                </motion.article>
                            ))}
                        </div>
                    </section>

                    <section
                        id="cara-kerja"
                        className="scroll-mt-20 bg-ink px-4 py-20 text-white sm:px-6 sm:py-28"
                    >
                        <SectionHeading
                            dark
                            eyebrow="Cara kerja"
                            title="Mulai terima booking dalam tiga langkah"
                            text="Tidak perlu instalasi dan tidak perlu email."
                        />
                        <ol className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
                            {steps.map((step, i) => (
                                <motion.li
                                    key={step.title}
                                    {...reveal(i)}
                                    className="rounded-3xl border border-white/10 bg-white/5 p-8"
                                >
                                    <span className="flex size-12 items-center justify-center rounded-full bg-lime text-lg font-bold text-ink">
                                        {i + 1}
                                    </span>
                                    <h3 className="mt-5 text-xl font-bold">
                                        {step.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-white/70">
                                        {step.text}
                                    </p>
                                </motion.li>
                            ))}
                        </ol>
                    </section>

                    <section
                        id="paket"
                        className="scroll-mt-20 bg-page px-4 py-20 sm:px-6 sm:py-28"
                    >
                        <SectionHeading
                            eyebrow="Paket"
                            title="Satu harga, semua fitur"
                            text="Coba gratis 14 hari, lalu lanjutkan dengan satu harga bulanan."
                        />
                        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
                            {plans.map((plan, i) => (
                                <PlanCard
                                    key={plan.name}
                                    plan={plan}
                                    index={i}
                                    cta={
                                        <Button
                                            asChild
                                            size="lg"
                                            variant={
                                                plan.featured
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            className={cn(
                                                'h-13 w-full rounded-full font-semibold',
                                                plan.featured && limeButton,
                                            )}
                                        >
                                            <Link href={start}>
                                                {auth.user
                                                    ? 'Buka dashboard'
                                                    : plan.cta}
                                                {plan.featured && (
                                                    <ArrowRight />
                                                )}
                                            </Link>
                                        </Button>
                                    }
                                />
                            ))}
                        </div>
                    </section>

                    <section
                        id="faq"
                        className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28"
                    >
                        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
                            <motion.div {...reveal()}>
                                <Eyebrow>FAQ</Eyebrow>
                                <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-[2.5rem] sm:leading-tight">
                                    Pertanyaan yang sering diajukan
                                </h2>
                                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                                    Belum menemukan jawabannya? Daftar dan coba
                                    langsung, tidak perlu kartu kredit.
                                </p>
                                <Button
                                    asChild
                                    size="lg"
                                    className={cn(inkButton, 'mt-6 h-12 px-6')}
                                >
                                    <Link href={start}>
                                        {auth.user
                                            ? 'Buka dashboard'
                                            : 'Coba gratis'}
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </motion.div>

                            <div className="grid content-start gap-3">
                                {faqs.map((f, i) => (
                                    <motion.details
                                        key={f.q}
                                        {...reveal(i * 0.6)}
                                        open={i === 0}
                                        className="group rounded-2xl border bg-card py-5 pr-5 pl-6 open:border-primary/30 open:shadow-sm"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                                            {f.q}
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-page group-open:bg-primary group-open:text-white">
                                                <Plus className="size-4 group-open:hidden" />
                                                <Minus className="hidden size-4 group-open:block" />
                                            </span>
                                        </summary>
                                        <p className="mt-3 pr-8 text-sm leading-relaxed text-muted-foreground">
                                            {f.a}
                                        </p>
                                    </motion.details>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
                        <motion.div
                            {...reveal()}
                            className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-lime bg-[radial-gradient(24rem_18rem_at_0%_0%,rgb(255_255_255/0.8),transparent_70%),radial-gradient(26rem_20rem_at_100%_100%,rgb(106_69_242/0.4),transparent_70%)] px-6 py-16 text-center text-ink sm:rounded-[2.5rem] sm:px-12 sm:py-20"
                        >
                            <h2 className="mx-auto max-w-4xl text-3xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.2]">
                                Siap merapikan bisnis rental Anda?
                            </h2>
                            <p className="mx-auto mt-5 max-w-xl text-sm text-ink/80 sm:text-base">
                                Buat akun dengan nomor WhatsApp, isi data toko,
                                dan bagikan tautan portal booking ke pelanggan
                                hari ini.
                            </p>
                            <Button
                                asChild
                                size="lg"
                                className={cn(inkButton, 'mt-8 h-13 px-8')}
                            >
                                <Link href={start}>
                                    {auth.user
                                        ? 'Buka dashboard'
                                        : 'Daftar sekarang'}
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </motion.div>
                    </section>

                    <footer className="bg-ink px-4 pt-14 pb-10 text-white sm:px-6">
                        <div className="mx-auto max-w-6xl">
                            <div className="flex flex-col gap-8 border-b border-white/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <Logo className="w-32" />
                                    <p className="mt-3 text-sm text-white/70">
                                        Software manajemen untuk bisnis rental
                                        kendaraan.
                                    </p>
                                </div>
                                <nav
                                    className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-white/70"
                                    aria-label="Footer"
                                >
                                    {navLinks.map((l) => (
                                        <a
                                            key={l.href}
                                            href={l.href}
                                            className="hover:text-white"
                                        >
                                            {l.label}
                                        </a>
                                    ))}
                                    {!auth.user && (
                                        <Link
                                            href={login()}
                                            className="hover:text-white"
                                        >
                                            Masuk
                                        </Link>
                                    )}
                                </nav>
                            </div>
                            <p className="mt-8 text-xs text-white/50">
                                &copy; {new Date().getFullYear()} Orenta. Semua
                                hak dilindungi.
                            </p>
                        </div>
                    </footer>
                </div>
            </MotionConfig>
        </>
    );
}
