import { Head, router, useForm } from "@inertiajs/react";
import { useState } from "react";
import {
  ArrowLeftRight,
  Banknote,
  HandCoins,
  PiggyBank,
  RotateCcw,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Wallet,
  Plus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { Pagination } from "@/components/pagination";
import { StatCard } from "@/components/stat-card";
import { ValueCell } from "@/components/table-cells";
import type { StatTone } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatLocal, rupiah } from "@/lib/format";
import { dashboard, finance } from "@/routes";
import * as expenseRoutes from "@/routes/expenses";
import type { Paginated } from "@/types/domain";

type Props = {
  month: string;
  month_label: string;
  summary: {
    omzet: number;
    cash_in: number;
    refunds: number;
    expenses: number;
    cash_flow: number;
    estimated_profit: number;
    receivable: number;
    deposits_held: number;
  };
  expenses_by_category: { category: string; label: string; total: number }[];
  expenses: Paginated<{
    id: number;
    category: string;
    amount: number;
    occurred_at: string;
    description: string | null;
    vehicle: string | null;
  }>;
  vehicles: { id: number; name: string }[];
  categories: { value: string; label: string }[];
};

export default function Finance({
  month,
  month_label,
  summary,
  expenses_by_category,
  expenses,
  vehicles,
  categories,
}: Props) {
  const [open, setOpen] = useState(false);
  const form = useForm({
    category: "fuel",
    amount: 0,
    occurred_at: new Date().toISOString().slice(0, 10),
    description: "",
    vehicle_id: "" as number | "",
  });

  const cards: {
    label: string;
    value: number;
    hint: string;
    icon: LucideIcon;
    tone: StatTone;
  }[] = [
    {
      label: "Omzet sewa",
      value: summary.omzet,
      hint: "Nilai sewa yang dimulai bulan ini (belum tentu sudah dibayar)",
      icon: TrendingUp,
      tone: "blue",
    },
    {
      label: "Kas masuk",
      value: summary.cash_in,
      hint: "Pembayaran sewa terkonfirmasi bulan ini",
      icon: Banknote,
      tone: "green",
    },
    {
      label: "Pengembalian dana",
      value: summary.refunds,
      hint: "Refund sewa bulan ini",
      icon: RotateCcw,
      tone: "orange",
    },
    {
      label: "Pengeluaran",
      value: summary.expenses,
      hint: "Biaya operasional bulan ini",
      icon: Wallet,
      tone: "red",
    },
    {
      label: "Arus kas bersih",
      value: summary.cash_flow,
      hint: "Kas masuk − refund − pengeluaran",
      icon: ArrowLeftRight,
      tone: "teal",
    },
    {
      label: "Estimasi laba",
      value: summary.estimated_profit,
      hint: "Omzet − pengeluaran (sederhana)",
      icon: PiggyBank,
      tone: "violet",
    },
    {
      label: "Piutang sewa",
      value: summary.receivable,
      hint: "Tagihan sewa aktif yang belum dibayar",
      icon: HandCoins,
      tone: "orange",
    },
    {
      label: "Deposit ditahan",
      value: summary.deposits_held,
      hint: "Milik pelanggan, bukan pendapatan",
      icon: ShieldCheck,
      tone: "blue",
    },
  ];

  return (
    <>
      <Head title="Laporan" />
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold ">Laporan keuangan</h1>
            <p className="text-sm text-slate-500">{month_label}</p>
          </div>
          <div className="grid gap-1">
            <Label htmlFor="month">Bulan</Label>
            <Input
              id="month"
              type="month"
              value={month}
              onChange={(e) =>
                e.target.value &&
                router.get(
                  finance.url(),
                  { month: e.target.value },
                  { preserveState: true },
                )
              }
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => (
            <StatCard
              key={c.label}
              label={c.label}
              value={
                <span className={c.value < 0 ? "text-red-600" : ""}>
                  {rupiah(c.value)}
                </span>
              }
              icon={c.icon}
              tone={c.tone}
              footnote={c.hint}
            />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <section className="panel self-start p-5">
            <h2 className="mb-3 font-semibold">Pengeluaran per kategori</h2>
            <ul className="grid gap-2 text-sm">
              {expenses_by_category.map((c) => (
                <li key={c.category} className="flex justify-between">
                  <span>{c.label}</span>
                  <span>{rupiah(c.total)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="self-start panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
              <h2 className="font-semibold">Daftar pengeluaran</h2>
              <Button size="sm" onClick={() => setOpen(true)}>
                <Plus /> Catat pengeluaran
              </Button>
            </div>

            {expenses.data.length === 0 ? (
              <p className="p-10 text-center text-sm text-muted-foreground">
                Belum ada pengeluaran bulan ini.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="responsive-table w-full text-sm">
                  <thead className="sr-only">
                    <tr>
                      <th>Kategori</th>
                      <th>Tanggal</th>
                      <th>Nominal</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {expenses.data.map((e) => (
                      <tr key={e.id} className="hover:bg-muted/30">
                        <td className="px-5 py-4">
                          <ValueCell
                            value={e.category}
                            caption={e.vehicle ?? "Umum"}
                          />
                        </td>
                        <td className="px-5 py-4">
                          <ValueCell
                            value={formatLocal(e.occurred_at, "date")}
                            caption={e.description ?? "-"}
                          />
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <ValueCell
                            value={rupiah(e.amount)}
                            caption="Nominal"
                          />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            size="icon"
                            variant="secondary"
                            className="size-9"
                            aria-label="Hapus"
                            onClick={() =>
                              confirm("Hapus pengeluaran ini?") &&
                              router.delete(expenseRoutes.destroy.url(e.id), {
                                preserveScroll: true,
                              })
                            }
                          >
                            <Trash2 />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {expenses.data.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-sm text-muted-foreground">
                <p>
                  Menampilkan{" "}
                  <span className="font-semibold text-foreground">
                    {expenses.data.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-foreground">
                    {expenses.total}
                  </span>{" "}
                  hasil
                </p>
                <Pagination page={expenses} className="justify-end" />
              </div>
            )}
          </section>
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);

          if (!next) {
            form.clearErrors();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Catat pengeluaran</DialogTitle>
            <DialogDescription>
              Biaya operasional yang tercatat mengurangi arus kas dan estimasi
              laba bulan terkait.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              form.transform((d) => ({
                ...d,
                vehicle_id: d.vehicle_id === "" ? null : d.vehicle_id,
              }));
              form.post(expenseRoutes.store.url(), {
                preserveScroll: true,
                onSuccess: () => {
                  form.reset("amount", "description");
                  setOpen(false);
                },
              });
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="exp-category">Kategori</Label>
                <NativeSelect
                  id="exp-category"
                  value={form.data.category}
                  onChange={(e) => form.setData("category", e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </NativeSelect>
                <InputError message={form.errors.category} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="exp-date">Tanggal</Label>
                <Input
                  id="exp-date"
                  type="date"
                  required
                  value={form.data.occurred_at}
                  onChange={(e) => form.setData("occurred_at", e.target.value)}
                />
                <InputError message={form.errors.occurred_at} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="exp-amount">Nominal (Rp)</Label>
                <Input
                  id="exp-amount"
                  type="number"
                  min={1}
                  required
                  value={form.data.amount}
                  onChange={(e) =>
                    form.setData("amount", Number(e.target.value))
                  }
                />
                <InputError message={form.errors.amount} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="exp-vehicle">Unit (opsional)</Label>
                <NativeSelect
                  id="exp-vehicle"
                  value={form.data.vehicle_id}
                  onChange={(e) =>
                    form.setData(
                      "vehicle_id",
                      e.target.value ? Number(e.target.value) : "",
                    )
                  }
                >
                  <option value="">—</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </NativeSelect>
                <InputError message={form.errors.vehicle_id} />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="exp-desc">Keterangan</Label>
              <Input
                id="exp-desc"
                value={form.data.description}
                onChange={(e) => form.setData("description", e.target.value)}
              />
              <InputError message={form.errors.description} />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={form.processing}>
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

Finance.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Laporan", href: finance() },
  ],
};
