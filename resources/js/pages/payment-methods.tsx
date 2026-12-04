import { Head, router, useForm } from "@inertiajs/react";
import { Landmark, Pencil, Plus, QrCode, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { MediaCell, ValueCell } from "@/components/table-cells";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { dashboard } from "@/routes";
import { destroy, index, store, update } from "@/routes/payment-methods";

type Method = {
  id: number;
  type: "bank_transfer" | "qris";
  type_label: string;
  name: string;
  account_number: string | null;
  account_name: string | null;
  qr_url: string | null;
  notes: string | null;
  is_active: boolean;
};

type Props = {
  methods: Method[];
  types: { value: string; label: string }[];
};

const blank = {
  type: "bank_transfer",
  name: "",
  account_number: "",
  account_name: "",
  notes: "",
  is_active: true,
  qr: null as File | null,
};

export default function PaymentMethods({ methods, types }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Method | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const form = useForm(blank);
  const isQris = form.data.type === "qris";

  useEffect(() => {
    if (!form.data.qr) {
      setPreview(null);

      return;
    }

    const url = URL.createObjectURL(form.data.qr);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [form.data.qr]);

  const openCreate = () => {
    setEditing(null);
    form.setData(blank);
    form.clearErrors();
    setInputKey((k) => k + 1);
    setOpen(true);
  };

  const openEdit = (m: Method) => {
    setEditing(m);
    form.setData({
      type: m.type,
      name: m.name,
      account_number: m.account_number ?? "",
      account_name: m.account_name ?? "",
      notes: m.notes ?? "",
      is_active: m.is_active,
      qr: null,
    });
    form.clearErrors();
    setInputKey((k) => k + 1);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    form.clearErrors();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const options = { preserveScroll: true, onSuccess: close };

    if (editing) {
      form.put(update.url(editing.id), options);
    } else {
      form.post(store.url(), options);
    }
  };

  const toggle = (m: Method) =>
    router.put(
      update.url(m.id),
      {
        type: m.type,
        name: m.name,
        account_number: m.account_number,
        account_name: m.account_name,
        notes: m.notes,
        is_active: !m.is_active,
      },
      { preserveScroll: true },
    );

  const shownQr = preview ?? editing?.qr_url ?? null;

  return (
    <>
      <Head title="Metode Pembayaran" />
      <div className="flex flex-1 flex-col gap-4">
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
            <div>
              <h1 className="font-semibold">Metode pembayaran</h1>
              <p className="text-sm text-muted-foreground">
                Rekening atau QRIS yang ditampilkan kepada pelanggan saat mereka membayar.
              </p>
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus /> Tambah metode
            </Button>
          </div>

          {methods.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Belum ada metode pembayaran. Tambahkan rekening atau QRIS agar pelanggan tahu ke mana harus membayar.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Metode</th>
                    <th>Detail</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {methods.map((m) => (
                    <tr key={m.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <MediaCell
                          src={m.qr_url}
                          alt={`QRIS ${m.name}`}
                          placeholder={m.type === "qris" ? <QrCode className="size-5" /> : <Landmark className="size-5" />}
                          title={m.name}
                          caption={m.type_label}
                        />
                      </td>
                      <td className="px-5 py-4">
                        {m.type === "bank_transfer" ? (
                          <ValueCell value={m.account_number} caption={`a.n. ${m.account_name}`} />
                        ) : (
                          <ValueCell value="Gambar QRIS" caption={m.notes ?? "Dipindai pelanggan"} />
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={m.is_active ? "secondary" : "outline"}>
                          {m.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => toggle(m)}>
                            {m.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                          <Button size="icon" variant="secondary" className="size-9" aria-label={`Ubah ${m.name}`} onClick={() => openEdit(m)}>
                            <Pencil />
                          </Button>
                          <Button
                            size="icon"
                            variant="secondary"
                            className="size-9"
                            aria-label={`Hapus ${m.name}`}
                            onClick={() =>
                              confirm(`Hapus metode "${m.name}"?`) &&
                              router.delete(destroy.url(m.id), { preserveScroll: true })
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

          {methods.length > 0 && (
            <div className="border-t px-5 py-4 text-sm text-muted-foreground">
              Total <span className="font-semibold text-foreground">{methods.length}</span> metode,{" "}
              <span className="font-semibold text-foreground">{methods.filter((m) => m.is_active).length}</span> aktif
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Ubah metode pembayaran" : "Tambah metode pembayaran"}</DialogTitle>
            <DialogDescription>Informasi ini tampil di halaman pembayaran dan invoice pelanggan.</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="grid gap-3">
            <div className="grid gap-1">
              <Label htmlFor="pm-type">Jenis</Label>
              <NativeSelect id="pm-type" value={form.data.type} onChange={(e) => form.setData("type", e.target.value)}>
                {types.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </NativeSelect>
              <InputError message={form.errors.type} />
            </div>

            <div className="grid gap-1">
              <Label htmlFor="pm-name">{isQris ? "Nama / label" : "Nama bank"}</Label>
              <Input
                id="pm-name"
                required
                placeholder={isQris ? "QRIS Rental Jaya" : "BCA"}
                value={form.data.name}
                onChange={(e) => form.setData("name", e.target.value)}
              />
              <InputError message={form.errors.name} />
            </div>

            {isQris ? (
              <div className="grid gap-1">
                <Label htmlFor="pm-qr">Gambar QRIS</Label>
                {shownQr && (
                  <img src={shownQr} alt="Pratinjau QRIS" className="size-40 rounded-lg border bg-white object-contain p-1" />
                )}
                <Input
                  key={inputKey}
                  id="pm-qr"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => form.setData("qr", e.target.files?.[0] ?? null)}
                />
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, atau WebP, maks 4 MB. Gunakan gambar yang jelas agar mudah dipindai.
                  {editing?.qr_url ? " Biarkan kosong untuk memakai gambar saat ini." : ""}
                </p>
                <InputError message={form.errors.qr} />
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1">
                  <Label htmlFor="pm-number">Nomor rekening</Label>
                  <Input
                    id="pm-number"
                    required
                    inputMode="numeric"
                    placeholder="1234567890"
                    value={form.data.account_number}
                    onChange={(e) => form.setData("account_number", e.target.value)}
                  />
                  <InputError message={form.errors.account_number} />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="pm-holder">Atas nama</Label>
                  <Input
                    id="pm-holder"
                    required
                    placeholder="Rental Jaya"
                    value={form.data.account_name}
                    onChange={(e) => form.setData("account_name", e.target.value)}
                  />
                  <InputError message={form.errors.account_name} />
                </div>
              </div>
            )}

            <div className="grid gap-1">
              <Label htmlFor="pm-notes">Catatan (opsional)</Label>
              <Input
                id="pm-notes"
                placeholder="Contoh: cantumkan kode booking pada berita transfer"
                value={form.data.notes}
                onChange={(e) => form.setData("notes", e.target.value)}
              />
              <InputError message={form.errors.notes} />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="pm-active"
                checked={form.data.is_active}
                onCheckedChange={(v) => form.setData("is_active", v === true)}
              />
              <Label htmlFor="pm-active">Tampilkan kepada pelanggan</Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="secondary" onClick={close}>
                Batal
              </Button>
              <Button type="submit" disabled={form.processing}>
                {editing ? "Simpan perubahan" : "Tambah metode"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

PaymentMethods.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Metode Pembayaran", href: index() },
  ],
};
