import { Head, router, useForm } from "@inertiajs/react";
import { PackagePlus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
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
import { rupiah } from "@/lib/format";
import { destroy, index, store, update } from "@/routes/addons";
import { dashboard } from "@/routes";

type AddonRow = {
  id: number;
  name: string;
  price: number;
  pricing_type: "fixed" | "per_day";
  is_active: boolean;
};

export default function Addons({ addons }: { addons: AddonRow[] }) {
  const [open, setOpen] = useState(false);
  const form = useForm({
    name: "",
    price: 0,
    pricing_type: "fixed",
    is_active: true,
  });

  return (
    <>
      <Head title="Add-on" />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold">Layanan Tambahan</h1>
          <p className="text-sm text-slate-500">
            Kelola layanan tambahan seperti sopir, BBM, atau perlengkapan yang bisa dipilih pelanggan saat memesan.
          </p>
        </div>
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
            <h1 className="font-semibold">Add-on</h1>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus /> Tambah add-on
            </Button>
          </div>

          {addons.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Belum ada add-on.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Nama</th>
                    <th>Harga</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {addons.map((a) => (
                    <tr key={a.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <MediaCell
                          src={null}
                          alt={a.name}
                          placeholder={<PackagePlus className="size-5" />}
                          title={a.name}
                          caption="Add-on"
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={rupiah(a.price)}
                          caption={
                            a.pricing_type === "per_day" ? "Per hari" : "Tetap"
                          }
                        />
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={a.is_active ? "secondary" : "outline"}>
                          {a.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              router.put(
                                update.url(a.id),
                                {
                                  name: a.name,
                                  price: a.price,
                                  pricing_type: a.pricing_type,
                                  is_active: !a.is_active,
                                },
                                { preserveScroll: true },
                              )
                            }
                          >
                            {a.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                          <Button
                            size="icon"
                            variant="secondary"
                            className="size-9"
                            aria-label={`Hapus ${a.name}`}
                            onClick={() =>
                              confirm(`Hapus add-on "${a.name}"?`) &&
                              router.delete(destroy.url(a.id), {
                                preserveScroll: true,
                              })
                            }
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {addons.length > 0 && (
            <div className="border-t px-5 py-4 text-sm text-muted-foreground">
              Total{" "}
              <span className="font-semibold text-foreground">
                {addons.length}
              </span>{" "}
              add-on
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah add-on</DialogTitle>
            <DialogDescription>
              Layanan tambahan yang bisa dipilih pelanggan saat checkout.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              form.post(store.url(), {
                preserveScroll: true,
                onSuccess: () => {
                  form.reset();
                  setOpen(false);
                },
              });
            }}
          >
            <div className="grid gap-1">
              <Label htmlFor="a-name">Nama</Label>
              <Input
                id="a-name"
                required
                value={form.data.name}
                onChange={(e) => form.setData("name", e.target.value)}
              />
              <InputError message={form.errors.name} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1">
                <Label htmlFor="a-price">Harga (Rp)</Label>
                <Input
                  id="a-price"
                  type="number"
                  min={0}
                  required
                  value={form.data.price}
                  onChange={(e) =>
                    form.setData("price", Number(e.target.value))
                  }
                />
                <InputError message={form.errors.price} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="a-type">Tipe harga</Label>
                <NativeSelect
                  id="a-type"
                  value={form.data.pricing_type}
                  onChange={(e) => form.setData("pricing_type", e.target.value)}
                >
                  <option value="fixed">Tetap</option>
                  <option value="per_day">Per hari</option>
                </NativeSelect>
                <InputError message={form.errors.pricing_type} />
              </div>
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
                Tambah add-on
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

Addons.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Add-on", href: index() },
  ],
};
