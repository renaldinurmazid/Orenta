import { Head, Link, router } from "@inertiajs/react";
import { ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { NativeSelect } from "@/components/native-select";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
import { PersonCell, ValueCell } from "@/components/table-cells";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTime, rupiah } from "@/lib/format";
import { create, index, show } from "@/routes/bookings";
import type { Paginated, TimeValue } from "@/types/domain";
import { dashboard } from "@/routes";

type Row = {
  id: number;
  code: string;
  status: string;
  status_label: string;
  vehicle: string;
  customer: string;
  phone: string;
  start_at: TimeValue;
  end_at: TimeValue;
  total_amount: number;
  source: string;
};

type Props = {
  filters: { status?: string; q?: string };
  statuses: { value: string; label: string }[];
  bookings: Paginated<Row>;
};

export default function BookingsIndex({ filters, statuses, bookings }: Props) {
  const [q, setQ] = useState(filters.q ?? "");
  const [status, setStatus] = useState(filters.status ?? "");

  const apply = (e?: React.FormEvent, next = { q, status }) => {
    e?.preventDefault();
    router.get(
      index.url(),
      Object.fromEntries(Object.entries(next).filter(([, v]) => v)),
      { preserveState: true },
    );
  };

  return (
    <>
      <Head title="Order Masuk" />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold">Order Masuk</h1>
          <p className="text-sm text-slate-500">Pantau dan kelola semua pesanan yang masuk dari pelanggan.</p>
        </div>
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
            <h1 className="font-semibold">Order masuk</h1>
            <Button asChild size="lg">
              <Link href={create()}>
                <Plus /> Booking manual
              </Link>
            </Button>
          </div>

          <form
            onSubmit={apply}
            className="flex flex-wrap gap-2 border-b px-5 py-3"
          >
            <Input
              className="max-w-xs"
              placeholder="Cari kode, nama, atau telepon"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <NativeSelect
              className="max-w-56"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                apply(undefined, { q, status: e.target.value });
              }}
            >
              <option value="">Semua status</option>
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </NativeSelect>
            <Button type="submit" variant="secondary">
              Cari
            </Button>
          </form>

          <div className="overflow-x-auto">
            <table className="responsive-table w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th>Pelanggan</th>
                  <th>Kode</th>
                  <th>Unit</th>
                  <th>Periode</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.data.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-10 text-center text-muted-foreground"
                    >
                      Belum ada order.
                    </td>
                  </tr>
                )}
                {bookings.data.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <PersonCell name={b.customer} caption={b.phone} />
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Link
                        href={show(b.id)}
                        className="font-semibold hover:underline"
                      >
                        {b.code}
                      </Link>
                      <p className="text-muted-foreground">
                        {b.source === "manual" ? "Manual" : "Portal"}
                      </p>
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
                    <td className="px-5 py-4 whitespace-nowrap">
                      <ValueCell
                        value={rupiah(b.total_amount)}
                        caption="Total tagihan"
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
                          href={show(b.id)}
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

          {bookings.data.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-sm text-muted-foreground">
              <p>
                Menampilkan{" "}
                <span className="font-semibold text-foreground">
                  {bookings.data.length}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-foreground">
                  {bookings.total}
                </span>{" "}
                hasil
              </p>
              <Pagination page={bookings} className="justify-end" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

BookingsIndex.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Order Masuk", href: index() },
  ],
};
