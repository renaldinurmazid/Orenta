import { Head, Link, usePage } from "@inertiajs/react";
import {
  Banknote,
  Car,
  ChevronRight,
  Copy,
  CornerDownLeft,
  ExternalLink,
  FileSearch,
  Hourglass,
  KeyRound,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import type { StatTone } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { PersonCell, ValueCell } from "@/components/table-cells";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useClipboard } from "@/hooks/use-clipboard";
import { formatTime, rupiah } from "@/lib/format";
import { dashboard } from "@/routes";
import { index as bookingsIndex, show as bookingShow } from "@/routes/bookings";
import type { MerchantShared, TimeValue } from "@/types/domain";

type Props = {
  stats: {
    pickups_today: number;
    returns_today: number;
    active_rentals: number;
    awaiting_payment: number;
    awaiting_review: number;
    pending_payments: number;
    vehicles: number;
    month_cash_in: number;
    month_refunds: number;
    month_expenses: number;
    prev_month_cash_in: number;
    prev_month_refunds: number;
    prev_month_expenses: number;
    deposits_held: number;
  };
  upcoming: {
    id: number;
    code: string;
    status: string;
    status_label: string;
    vehicle: string;
    customer: string;
    customer_phone: string;
    start_at: TimeValue;
    end_at: TimeValue;
  }[];
  month_label: string;
  prev_month_label: string;
};

export default function Dashboard({
  stats,
  upcoming,
  month_label,
  prev_month_label,
}: Props) {
  const { merchant } = usePage<{ merchant: MerchantShared }>().props;
  const [copied, copy] = useClipboard();

  const todo: {
    label: string;
    value: number;
    icon: LucideIcon;
    tone: StatTone;
    footnote: string;
  }[] = [
    {
      label: "Serah terima hari ini",
      value: stats.pickups_today,
      icon: KeyRound,
      tone: "blue",
      footnote: "Order terkonfirmasi",
    },
    {
      label: "Pengembalian hari ini",
      value: stats.returns_today,
      icon: CornerDownLeft,
      tone: "teal",
      footnote: "Unit yang harus kembali",
    },
    {
      label: "Sedang disewa",
      value: stats.active_rentals,
      icon: Car,
      tone: "violet",
      footnote: `${stats.vehicles} unit aktif di armada`,
    },
    {
      label: "Menunggu pembayaran",
      value: stats.awaiting_payment,
      icon: Hourglass,
      tone: "orange",
      footnote: "Belum dibayar pelanggan",
    },
    {
      label: "Menunggu review berkas",
      value: stats.awaiting_review,
      icon: FileSearch,
      tone: "red",
      footnote: "KTP, SIM, dan selfie",
    },
    {
      label: "Bukti bayar belum dikonfirmasi",
      value: stats.pending_payments,
      icon: ReceiptText,
      tone: "green",
      footnote: "Perlu dicek merchant",
    },
  ];

  return (
    <>
      <Head title="Dashboard" />
      <div className="flex flex-1 flex-col gap-6">
        <div>
          <h4 className="font-semibold text-xl">Dashboard</h4>
          <p className="text-sm text-slate-500">
            Ringkasan pendapatan, order, dan kondisi armada toko Anda.
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">
                Tautan portal booking {merchant.tenant.name}
              </p>
              <p className="break-all text-sm text-muted-foreground">
                {merchant.tenant.portal_url}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copy(merchant.tenant.portal_url)}
              >
                <Copy /> {copied ? "Tersalin" : "Salin"}
              </Button>
              <Button asChild size="sm">
                <a
                  href={merchant.tenant.portal_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink /> Buka
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {todo.map((t) => (
            <StatCard
              key={t.label}
              label={t.label}
              value={t.value}
              icon={t.icon}
              tone={t.tone}
              footnote={t.footnote}
            />
          ))}
        </div>

        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
            Keuangan {month_label}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Kas masuk"
              value={rupiah(stats.month_cash_in)}
              icon={Banknote}
              tone="green"
              trend={{
                current: stats.month_cash_in,
                previous: stats.prev_month_cash_in,
                betterWhen: "up",
              }}
              footnote={`Dari ${rupiah(stats.prev_month_cash_in)} ${prev_month_label}`}
            />
            <StatCard
              label="Pengembalian dana"
              value={rupiah(stats.month_refunds)}
              icon={RotateCcw}
              tone="orange"
              trend={{
                current: stats.month_refunds,
                previous: stats.prev_month_refunds,
                betterWhen: "down",
              }}
              footnote={`Dari ${rupiah(stats.prev_month_refunds)} ${prev_month_label}`}
            />
            <StatCard
              label="Pengeluaran"
              value={rupiah(stats.month_expenses)}
              icon={Wallet}
              tone="red"
              trend={{
                current: stats.month_expenses,
                previous: stats.prev_month_expenses,
                betterWhen: "down",
              }}
              footnote={`Dari ${rupiah(stats.prev_month_expenses)} ${prev_month_label}`}
            />
            <StatCard
              label="Deposit ditahan"
              value={rupiah(stats.deposits_held)}
              icon={ShieldCheck}
              tone="blue"
              footnote="Bukan pendapatan"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-md bg-card text-card-foreground shadow-[0_1px_2px_rgba(56,65,74,0.15)] dark:shadow-none dark:ring-1 dark:ring-border">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
            <h2 className="font-semibold">Jadwal 7 hari ke depan</h2>
            <Button asChild variant="link" size="sm">
              <Link href={bookingsIndex()}>Semua order</Link>
            </Button>
          </div>

          {upcoming.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Belum ada jadwal serah terima atau pengembalian.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Pelanggan</th>
                    <th>Kode</th>
                    <th>Unit</th>
                    <th>Periode</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {upcoming.map((b) => (
                    <tr key={b.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <PersonCell
                          name={b.customer}
                          caption={b.customer_phone}
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Link
                          href={bookingShow(b.id)}
                          className="font-semibold hover:underline"
                        >
                          {b.code}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <ValueCell value={b.vehicle} caption="Unit" />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={formatTime(b.start_at)}
                          caption={`s/d ${formatTime(b.end_at)}`}
                        />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={b.status} label={b.status_label} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          asChild
                          size="icon"
                          variant="secondary"
                          className="size-9"
                        >
                          <Link
                            href={bookingShow(b.id)}
                            aria-label={`Lihat order ${b.code}`}
                          >
                            <ChevronRight />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

Dashboard.layout = {
  breadcrumbs: [{ title: "Dashboard", href: dashboard() }],
};
