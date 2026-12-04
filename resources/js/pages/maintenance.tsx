import { Head, router, useForm } from "@inertiajs/react";
import { Plus, Wrench } from "lucide-react";
import { useState } from "react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { Pagination } from "@/components/pagination";
import { MediaCell, ValueCell } from "@/components/table-cells";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { formatTime, rupiah } from "@/lib/format";
import { index, store, update } from "@/routes/maintenance";
import type { Paginated, TimeValue } from "@/types/domain";
import { dashboard } from "@/routes";

type Props = {
  records: Paginated<{
    id: number;
    vehicle: string;
    type: string;
    starts_at: TimeValue;
    ends_at: TimeValue;
    cost: number;
    odometer: number | null;
    status: string;
    notes: string | null;
  }>;
  vehicles: { id: number; name: string }[];
  types: { value: string; label: string }[];
};

const statusLabel: Record<string, string> = {
  scheduled: "Terjadwal",
  in_progress: "Berjalan",
  done: "Selesai",
  cancelled: "Dibatalkan",
};

export default function Maintenance({ records, vehicles, types }: Props) {
  const [open, setOpen] = useState(false);
  const form = useForm({
    vehicle_id: "" as number | "",
    maintenance_type: "service",
    starts_at: "",
    ends_at: "",
    odometer: "" as number | "",
    cost: 0,
    notes: "",
  });

  return (
    <>
      <Head title="Perawatan" />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold">Perawatan</h1>
          <p className="text-sm text-slate-500">
            Jadwalkan perawatan dan blokir unit agar tidak bisa dipesan selama tidak tersedia.
          </p>
        </div>
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
            <h1 className="font-semibold">Perawatan & blokir unit</h1>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus /> Blokir unit
            </Button>
          </div>

          {records.data.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Belum ada catatan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Unit</th>
                    <th>Jenis</th>
                    <th>Periode</th>
                    <th>Biaya</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {records.data.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <MediaCell
                          src={null}
                          alt={r.vehicle}
                          placeholder={<Wrench className="size-5" />}
                          title={r.vehicle}
                          caption={r.notes ?? "-"}
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell value={r.type} caption="Jenis" />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={formatTime(r.starts_at)}
                          caption={`s/d ${formatTime(r.ends_at)}`}
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell value={rupiah(r.cost)} caption="Biaya" />
                      </td>
                      <td className="px-5 py-4">
                        <NativeSelect
                          className="h-8 w-36"
                          value={r.status}
                          onChange={(e) =>
                            router.patch(
                              update.url(r.id),
                              { status: e.target.value },
                              { preserveScroll: true },
                            )
                          }
                          aria-label="Status"
                        >
                          {Object.entries(statusLabel).map(([v, l]) => (
                            <option key={v} value={v}>
                              {l}
                            </option>
                          ))}
                        </NativeSelect>
                        {["done", "cancelled"].includes(r.status) && (
                          <Badge variant="outline" className="mt-1">
                            Tidak memblokir
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {records.data.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-sm text-muted-foreground">
              <p>
                Menampilkan{" "}
                <span className="font-semibold text-foreground">
                  {records.data.length}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-foreground">
                  {records.total}
                </span>{" "}
                hasil
              </p>
              <Pagination page={records} className="justify-end" />
            </div>
          )}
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
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Blokir unit</DialogTitle>
            <DialogDescription>
              Pilih unit dan rentang waktu perawatan. Unit tidak bisa dipesan
              selama rentang tersebut.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              form.transform((d) => ({
                ...d,
                odometer: d.odometer === "" ? null : d.odometer,
              }));
              form.post(store.url(), {
                preserveScroll: true,
                onSuccess: () => {
                  form.reset("starts_at", "ends_at", "notes", "odometer");
                  setOpen(false);
                },
              });
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1">
                <Label htmlFor="m-vehicle">Unit</Label>
                <NativeSelect
                  id="m-vehicle"
                  required
                  value={form.data.vehicle_id}
                  onChange={(e) =>
                    form.setData(
                      "vehicle_id",
                      e.target.value ? Number(e.target.value) : "",
                    )
                  }
                >
                  <option value="">Pilih unit</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </NativeSelect>
                <InputError message={form.errors.vehicle_id} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="m-type">Jenis</Label>
                <NativeSelect
                  id="m-type"
                  value={form.data.maintenance_type}
                  onChange={(e) =>
                    form.setData("maintenance_type", e.target.value)
                  }
                >
                  {types.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </NativeSelect>
                <InputError message={form.errors.maintenance_type} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="m-start">Mulai</Label>
                <Input
                  id="m-start"
                  type="datetime-local"
                  required
                  value={form.data.starts_at}
                  onChange={(e) => form.setData("starts_at", e.target.value)}
                />
                <InputError message={form.errors.starts_at} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="m-end">Selesai</Label>
                <Input
                  id="m-end"
                  type="datetime-local"
                  required
                  min={form.data.starts_at}
                  value={form.data.ends_at}
                  onChange={(e) => form.setData("ends_at", e.target.value)}
                />
                <InputError message={form.errors.ends_at} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="m-odo">Odometer (km)</Label>
                <Input
                  id="m-odo"
                  type="number"
                  min={0}
                  value={form.data.odometer}
                  onChange={(e) =>
                    form.setData(
                      "odometer",
                      e.target.value === "" ? "" : Number(e.target.value),
                    )
                  }
                />
                <InputError message={form.errors.odometer} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="m-cost">Biaya (Rp)</Label>
                <Input
                  id="m-cost"
                  type="number"
                  min={0}
                  value={form.data.cost}
                  onChange={(e) => form.setData("cost", Number(e.target.value))}
                />
                <InputError message={form.errors.cost} />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="m-notes">Catatan bengkel / suku cadang</Label>
              <Textarea
                id="m-notes"
                value={form.data.notes}
                onChange={(e) => form.setData("notes", e.target.value)}
              />
              <InputError message={form.errors.notes} />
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
                Blokir unit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

Maintenance.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Perawatan", href: index() },
  ],
};
