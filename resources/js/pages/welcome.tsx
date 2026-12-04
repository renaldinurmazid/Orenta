import { Head, Link, usePage } from "@inertiajs/react";
import {
  ArrowUpRight,
  Banknote,
  Car,
  Check,
  ChevronDown,
  FileText,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { dashboard, login, register } from "@/routes";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#tantangan", label: "Tantangan" },
  { href: "#fitur", label: "Fitur" },
  { href: "#paket", label: "Paket" },
  { href: "#faq", label: "FAQ" },
];

const challenges = [
  {
    title: "Jadwal Bentrok",
    text: "Satu unit dipesan dua orang di tanggal yang sama karena ketersediaan dicek manual lewat chat.",
    bars: [40, 62, 48, 80, 55, 70, 45],
  },
  {
    title: "Pencatatan Memakan Waktu",
    text: "Menyalin data pelanggan, tagihan, dan bukti bayar dari chat ke buku catatan menghabiskan berjam-jam.",
    bars: [30, 45, 35, 60, 100, 50, 38],
    featured: true,
  },
  {
    title: "Pembayaran Tak Terlacak",
    text: "Sulit memastikan siapa yang sudah membayar DP, siapa yang belum, dan berapa deposit yang masih ditahan.",
    bars: [55, 35, 65, 42, 75, 38, 60],
  },
];

const tools: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Car,
    title: "Portal Booking Publik",
    text: "Pelanggan memilih tanggal dan unit sendiri lewat tautan toko Anda, tanpa perlu membuat akun.",
  },
  {
    icon: FileText,
    title: "Invoice dan Link WhatsApp",
    text: "Kirim tautan invoice ke WhatsApp pelanggan dalam satu klik, lengkap dengan logo toko Anda.",
  },
  {
    icon: Wallet,
    title: "Keuangan dan Pengeluaran",
    text: "Pantau kas masuk, pengembalian dana, pengeluaran, dan deposit yang ditahan tiap bulan.",
  },
  {
    icon: Wrench,
    title: "Perawatan Unit",
    text: "Jadwalkan servis agar unit otomatis tidak bisa dipesan selama perawatan berlangsung.",
  },
  {
    icon: ShieldCheck,
    title: "Verifikasi Pelanggan",
    text: "Minta KTP, SIM, dan selfie sebelum booking dikonfirmasi, sesuai aturan toko Anda.",
  },
  {
    icon: Users,
    title: "Tim dan Hak Akses",
    text: "Atur peran owner dan admin agar setiap orang hanya melihat yang perlu mereka kelola.",
  },
];

const planFeatures = [
  "Portal booking publik",
  "Kalender armada",
  "Invoice dan pembayaran manual",
  "Kirim invoice lewat WhatsApp",
  "Laporan keuangan bulanan",
  "Tim dengan peran owner dan admin",
];

const plans = [
  {
    name: "Uji Coba",
    text: "Coba semua fitur sebelum berlangganan.",
    price: "Gratis",
    period: "selama 14 hari",
    features: planFeatures,
  },
  {
    name: "Bulanan",
    text: "Untuk terus mengelola rental Anda setelah masa uji coba.",
    price: "Rp110.000",
    period: "per bulan",
    features: planFeatures,
    featured: true,
  },
];

const faqs = [
  {
    q: "Apakah pelanggan harus membuat akun?",
    a: "Tidak. Pelanggan cukup membuka tautan portal toko Anda, memilih tanggal dan unit, mengisi data, lalu mengecek status dengan kode booking dan nomor telepon.",
  },
  {
    q: "Bagaimana jadwal bentrok dicegah?",
    a: "Ketersediaan dicek sesuai rentang tanggal dan unit ditahan sementara saat checkout, sehingga dua orang tidak bisa memesan unit yang sama pada waktu yang sama.",
  },
  {
    q: "Metode pembayaran apa yang didukung?",
    a: "Transfer ke rekening dan QRIS milik Anda sendiri. Pelanggan mengunggah bukti bayar, lalu Anda memverifikasinya dari dashboard. Pembayaran otomatis lewat payment gateway belum tersedia.",
  },
  {
    q: "Apakah saya perlu email untuk mendaftar?",
    a: "Tidak. Akun dibuat dengan nomor WhatsApp dan diverifikasi lewat kode OTP. Email boleh dikosongkan.",
  },
  {
    q: "Apakah data toko saya terpisah dari toko lain?",
    a: "Ya. Setiap toko memiliki data sendiri, mulai dari unit, pelanggan, booking, sampai keuangan.",
  },
];

/** Fade-and-rise when the element scrolls into view; `i` staggers siblings. */
const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" as const },
});

/** Hero content that plays once on load. */
const enter = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: "easeOut" as const },
});

function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 font-bold tracking-tight",
        className,
      )}
    >
      <img src="/assets/logo/orenta-logo.svg" alt="Orenta" className="w-28 dark:hidden" />
      <img src="/assets/logo/orenta-logo-putih.svg" alt="Orenta" className="hidden w-28 dark:block" />
    </span>
  );
}

function SectionHeading({ title, text }: { title: string; text?: string }) {
  return (
    <motion.div {...reveal()} className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {text && (
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          {text}
        </p>
      )}
    </motion.div>
  );
}

/** Small decorative bar chart used inside the cards; the featured bar is the blue one. */
function MiniBars({ bars, light }: { bars: number[]; light?: boolean }) {
  const peak = Math.max(...bars);

  return (
    <div className="flex h-20 items-end gap-1.5" aria-hidden="true">
      {bars.map((h, i) => (
        <motion.span
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: "easeOut" }}
          className={cn(
            "flex-1 rounded-t-md",
            light
              ? h === peak
                ? "bg-white"
                : "bg-white/30"
              : h === peak
                ? "bg-primary"
                : "bg-muted-foreground/20",
          )}
        />
      ))}
    </div>
  );
}

function DashboardMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 64, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
      className="relative mx-auto mt-12 w-full max-w-5xl"
    >
      {/* The screenshot is cropped at the bottom, so fade it into the page. */}
      <div className="rounded-2xl border bg-background p-2 shadow-2xl ring-1 shadow-primary/15 ring-black/5 [mask-image:linear-gradient(to_bottom,black_70%,transparent)] sm:p-3">
        <img
          src="/assets/images/mockup1.png"
          alt="Tampilan dashboard Orenta: ringkasan serah terima, pengembalian, keuangan bulanan, dan jadwal 7 hari ke depan"
          width={1920}
          height={964}
          className="block h-auto w-full rounded-xl border"
        />
      </div>

      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-6 -left-2 hidden w-36 rounded-2xl border bg-background p-1.5 shadow-xl sm:block md:-left-10 md:w-44"
      >
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="h-16 bg-primary/10 md:h-20" />
          <div className="grid gap-1.5 p-2.5">
            <span className="h-2 w-3/4 rounded-full bg-foreground/80" />
            <span className="h-2 w-1/2 rounded-full bg-muted" />
            <span className="mt-1 flex h-6 items-center justify-center rounded-md bg-primary text-[10px] font-medium text-primary-foreground">
              Pesan sekarang
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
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
  return (
    <motion.div
      {...reveal(index)}
      whileHover={{ y: -6 }}
      className={cn(
        "flex flex-col rounded-3xl border p-6 sm:p-7",
        plan.featured
          ? "border-primary bg-primary text-primary-foreground shadow-xl shadow-primary/20"
          : "bg-card",
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{plan.name}</h3>
      </div>
      <p
        className={cn(
          "mt-1 text-sm",
          plan.featured
            ? "text-primary-foreground/80"
            : "text-muted-foreground",
        )}
      >
        {plan.text}
      </p>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-semibold">{plan.price}</span>
        <span
          className={cn(
            "text-sm",
            plan.featured
              ? "text-primary-foreground/80"
              : "text-muted-foreground",
          )}
        >
          {plan.period}
        </span>
      </p>
      <ul className="mt-5 mb-6 grid gap-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0" />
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
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Head title="Orenta - Software Manajemen Rental Kendaraan" />

      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-background text-foreground">
          <section className="relative overflow-hidden bg-gradient-to-b from-violet-200 via-violet-100/70 to-background px-4 pt-24 pb-16 sm:px-6 dark:from-violet-950 dark:via-violet-950/40">
            <motion.div
              animate={{ x: [-40, 40, -40] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[48rem] -translate-x-1/2 rounded-full bg-white/60 blur-3xl dark:bg-violet-400/10"
            />

            <motion.header
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className={cn(
                "fixed inset-x-4 top-4 z-50 mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-full border py-2 pr-2 pl-4 backdrop-blur transition-[background-color,box-shadow] duration-300 sm:inset-x-6",
                scrolled
                  ? "bg-background/90 shadow-lg shadow-primary/10"
                  : "bg-background/70 shadow-sm",
              )}
            >
              <Logo />
              <nav
                className="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
                aria-label="Menu utama"
              >
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="flex items-center gap-1.5">
                {auth.user ? (
                  <Button asChild size="sm" className="rounded-full">
                    <Link href={dashboard()}>Dashboard</Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="rounded-full"
                    >
                      <Link href={login()}>Masuk</Link>
                    </Button>
                    <Button asChild size="sm" className="rounded-full">
                      <Link href={register()}>Daftar</Link>
                    </Button>
                  </>
                )}
              </div>
            </motion.header>

            <div className="relative mx-auto mt-10 max-w-3xl text-center sm:mt-16">
              <motion.h1
                {...enter(0.15)}
                className="text-4xl font-bold sm:text-5xl"
              >
                Kelola Rental Kendaraan Lebih Cepat dan Tertata
              </motion.h1>
              <motion.p
                {...enter(0.3)}
                className="mx-auto mt-5 max-w-xl text-sm text-muted-foreground sm:text-lg"
              >
                Portal booking, kalender armada, pembayaran, dan invoice
                WhatsApp dalam satu dashboard. Tidak ada lagi jadwal bentrok dan
                catatan yang tercecer.
              </motion.p>
              <motion.div
                {...enter(0.45)}
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
              >
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href={start}>
                    {auth.user ? "Buka dashboard" : "Coba gratis"}
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="rounded-full bg-foreground px-6 text-background hover:bg-foreground/90"
                >
                  <a href="#fitur">Lihat fitur</a>
                </Button>
              </motion.div>
            </div>

            <DashboardMockup />
          </section>

          <section
            id="tantangan"
            className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
          >
            <SectionHeading
              title="Tantangan yang Dihadapi Setiap Bisnis Rental"
              text="Mencatat booking lewat chat dan buku tulis terasa cepat, sampai jadwal bentrok dan pembayaran tidak jelas."
            />
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
              {challenges.map((c) => (
                <motion.article
                  key={c.title}
                  {...reveal(challenges.indexOf(c))}
                  whileHover={{ y: c.featured ? -8 : -6 }}
                  className={cn(
                    "flex flex-col gap-5 rounded-3xl border p-5 sm:p-6",
                    c.featured
                      ? "border-primary bg-primary text-primary-foreground md:-translate-y-3"
                      : "bg-card",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full",
                      c.featured
                        ? "bg-white text-primary"
                        : "bg-primary text-primary-foreground",
                    )}
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{c.title}</h3>
                    <p
                      className={cn(
                        "mt-1.5 text-sm",
                        c.featured
                          ? "text-primary-foreground/85"
                          : "text-muted-foreground",
                      )}
                    >
                      {c.text}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "mt-auto rounded-2xl p-4",
                      c.featured ? "bg-white/10" : "bg-muted/50",
                    )}
                  >
                    <MiniBars bars={c.bars} light={c.featured} />
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          <section
            id="fitur"
            className="scroll-mt-20 bg-muted/40 px-4 py-16 sm:px-6 sm:py-24"
          >
            <SectionHeading
              title="Semua yang Anda Butuhkan untuk Mengelola Rental"
              text="Dari pelanggan memesan sampai unit kembali, semuanya tercatat di satu tempat."
            />

            <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
              <motion.article
                {...reveal(0)}
                whileHover={{ y: -6 }}
                className="rounded-3xl border bg-card p-5"
              >
                <div className="rounded-2xl bg-muted/50 p-4" aria-hidden="true">
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: 21 }, (_, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.4 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: i * 0.03 }}
                        className={cn(
                          "aspect-square rounded-md",
                          [4, 5, 6, 11, 12].includes(i)
                            ? "bg-primary"
                            : [9, 16, 17].includes(i)
                              ? "bg-destructive/60"
                              : "bg-background",
                        )}
                      />
                    ))}
                  </div>
                </div>
                <h3 className="mt-5 text-lg font-semibold">
                  Cek Ketersediaan Real-time
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Hanya unit yang benar-benar kosong yang tampil, jadi tidak ada
                  lagi dua pelanggan di unit yang sama.
                </p>
              </motion.article>

              <motion.article
                {...reveal(1)}
                whileHover={{ y: -6 }}
                className="rounded-3xl border bg-card p-5"
              >
                <div
                  className="grid gap-2 rounded-2xl bg-muted/50 p-4"
                  aria-hidden="true"
                >
                  {[
                    ["ml-0 w-1/2", "bg-primary"],
                    ["ml-[25%] w-2/3", "bg-yellow-400"],
                    ["ml-[10%] w-1/3", "bg-red-500"],
                    ["ml-[40%] w-1/2", "bg-primary"],
                    ["ml-[5%] w-2/5", "bg-yellow-400"],
                  ].map(([pos, tone], i) => (
                    <span
                      key={i}
                      className="block rounded-md bg-background p-1"
                    >
                      <motion.span
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.6,
                          delay: 0.2 + i * 0.12,
                          ease: "easeOut",
                        }}
                        style={{ originX: 0 }}
                        className={cn("block h-3 rounded", pos, tone)}
                      />
                    </span>
                  ))}
                </div>
                <h3 className="mt-5 text-lg font-semibold">Kalender Armada</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Lihat jadwal sewa, penahanan checkout, dan perawatan semua
                  unit dalam tampilan bulan atau timeline.
                </p>
              </motion.article>

              <motion.article
                {...reveal(2)}
                whileHover={{ y: -6 }}
                className="rounded-3xl border bg-card p-5"
              >
                <div
                  className="grid gap-2 rounded-2xl bg-muted/50 p-4"
                  aria-hidden="true"
                >
                  {[
                    [Banknote, "Transfer bank"],
                    [QrCode, "QRIS"],
                    [MessageCircle, "Invoice via WhatsApp"],
                  ].map(([Icon, label]) => {
                    const I = Icon as LucideIcon;

                    return (
                      <span
                        key={label as string}
                        className="flex items-center gap-3 rounded-lg bg-background px-3 py-2.5 text-sm font-medium"
                      >
                        <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <I className="size-4" />
                        </span>
                        {label as string}
                      </span>
                    );
                  })}
                </div>
                <h3 className="mt-5 text-lg font-semibold">
                  Pembayaran Lebih Rapi
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Daftarkan rekening dan QRIS Anda, pelanggan memilih lalu
                  mengunggah bukti bayar untuk Anda verifikasi.
                </p>
              </motion.article>
            </div>

            <div className="mx-auto mt-4 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map(({ icon: Icon, title, text }, i) => (
                <motion.article
                  key={title}
                  {...reveal(i % 3)}
                  whileHover={{ y: -4 }}
                  className="flex gap-4 rounded-2xl border bg-card p-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          <section
            id="paket"
            className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
          >
            <SectionHeading
              title="Pilih Paket yang Sesuai"
              text="Coba gratis 14 hari, lalu lanjutkan dengan satu harga bulanan."
            />
            <div className="mx-auto mt-10 grid max-w-3xl gap-4 md:grid-cols-2">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.name}
                  plan={plan}
                  index={plans.indexOf(plan)}
                  cta={
                    <Button
                      asChild
                      size="lg"
                      variant={plan.featured ? "secondary" : "outline"}
                      className="w-full rounded-full"
                    >
                      <Link href={start}>
                        {auth.user
                          ? "Buka dashboard"
                          : plan.featured
                            ? "Daftar sekarang"
                            : "Coba gratis 14 hari"}
                      </Link>
                    </Button>
                  }
                />
              ))}
            </div>
          </section>

          <section
            id="faq"
            className="scroll-mt-20 bg-muted/40 px-4 py-16 sm:px-6 sm:py-24"
          >
            <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.4fr]">
              <motion.div {...reveal()}>
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                  Belum menemukan jawabannya? Daftar dan coba langsung, tidak
                  perlu kartu kredit.
                </p>
                <Button asChild className="mt-5 rounded-full px-6">
                  <Link href={start}>
                    {auth.user ? "Buka dashboard" : "Coba gratis"}
                  </Link>
                </Button>
              </motion.div>

              <div className="grid gap-3">
                {faqs.map((f, i) => (
                  <motion.details
                    key={f.q}
                    {...reveal(i * 0.6)}
                    open={i === 0}
                    className="group rounded-2xl border bg-card px-5 py-4 open:shadow-sm"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
                  </motion.details>
                ))}
              </div>
            </div>
          </section>

          <section className="px-4 py-16 sm:px-6 sm:py-24">
            <motion.div
              {...reveal()}
              className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-violet-300 via-violet-200 to-violet-100 px-6 py-14 text-center text-slate-900 sm:px-12 sm:py-20 dark:from-violet-900 dark:via-violet-950 dark:to-violet-950 dark:text-white"
            >
              <div className="pointer-events-none absolute -right-16 -bottom-24 h-64 w-96 rounded-full bg-white/50 blur-3xl dark:bg-violet-400/10" />
              <h2 className="relative mx-auto max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Siap Merapikan Bisnis Rental Anda?
              </h2>
              <p className="relative mx-auto mt-3 max-w-lg text-sm opacity-80 sm:text-base">
                Buat akun dengan nomor WhatsApp, isi data toko, dan bagikan
                tautan portal booking ke pelanggan hari ini.
              </p>
              <Button
                asChild
                size="lg"
                className="relative mt-7 rounded-full px-7"
              >
                <Link href={start}>
                  {auth.user ? "Buka dashboard" : "Daftar sekarang"}
                </Link>
              </Button>
            </motion.div>
          </section>

          <footer className="border-t px-4 py-10 sm:px-6">
            <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <Logo />
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  Software manajemen untuk bisnis rental kendaraan.
                </p>
              </div>
              <nav
                className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
                aria-label="Footer"
              >
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="hover:text-foreground"
                  >
                    {l.label}
                  </a>
                ))}
                {!auth.user && (
                  <Link href={login()} className="hover:text-foreground">
                    Masuk
                  </Link>
                )}
              </nav>
            </div>
            <p className="mx-auto mt-8 max-w-5xl text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Orenta. Semua hak dilindungi.
            </p>
          </footer>
        </div>
      </MotionConfig>
    </>
  );
}
