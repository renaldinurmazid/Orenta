import { Head, Link, router, setLayoutProps, useForm } from "@inertiajs/react";
import { Trash2 } from "lucide-react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MoneyInput } from "@/components/money-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dashboard } from "@/routes";
import { create, destroy, edit, index, store, update } from "@/routes/vehicles";
import * as photoRoutes from "@/routes/vehicles/photos";
import type { Vehicle } from "@/types/domain";

export default function VehicleForm({ vehicle }: { vehicle: Vehicle | null }) {
  const form = useForm({
    name: vehicle?.name ?? "",
    brand: vehicle?.brand ?? "",
    model: vehicle?.model ?? "",
    year: vehicle?.year ?? ("" as number | ""),
    registration_number: vehicle?.registration_number ?? "",
    category: vehicle?.category ?? "",
    transmission: vehicle?.transmission ?? "automatic",
    fuel_type: vehicle?.fuel_type ?? "petrol",
    seats: vehicle?.seats ?? 4,
    luggage: vehicle?.luggage ?? 0,
    features: (vehicle?.features ?? []).join(", "),
    description: vehicle?.description ?? "",
    price_per_day: vehicle?.price_per_day ?? 0,
    driver_price_per_day: vehicle?.driver_price_per_day ?? ("" as number | ""),
    deposit_amount: vehicle?.deposit_amount ?? 0,
    self_drive_allowed: vehicle?.self_drive_allowed ?? true,
    buffer_minutes: vehicle?.buffer_minutes ?? 60,
    status: vehicle?.status ?? "active",
  });

  const photoForm = useForm<{ photos: File[] }>({ photos: [] });

  setLayoutProps({
    breadcrumbs: [
      { title: "Dashboard", href: dashboard() },
      { title: "Produk", href: index() },
      vehicle
        ? { title: `Ubah ${vehicle.name}`, href: edit(vehicle.id) }
        : { title: "Tambah unit", href: create() },
    ],
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    form.transform((d) => ({
      ...d,
      features: d.features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      year: d.year === "" ? null : d.year,
      driver_price_per_day:
        d.driver_price_per_day === "" ? null : d.driver_price_per_day,
    }));

    if (vehicle) {
      form.put(update.url(vehicle.id));
    } else {
      form.post(store.url());
    }
  };

  const text = (
    key: "name" | "brand" | "model" | "registration_number" | "category",
    label: string,
    required = false,
  ) => (
    <div className="grid gap-2">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        required={required}
        value={form.data[key]}
        onChange={(e) => form.setData(key, e.target.value)}
      />
      <InputError message={form.errors[key]} />
    </div>
  );

  const isMoney = (key: string) =>
    key === "price_per_day" ||
    key === "driver_price_per_day" ||
    key === "deposit_amount";

  const num = (
    key:
      | "year"
      | "seats"
      | "luggage"
      | "price_per_day"
      | "driver_price_per_day"
      | "deposit_amount"
      | "buffer_minutes",
    label: string,
    hint?: string,
    required = false,
  ) => (
    <div className="grid gap-2">
      <Label htmlFor={key}>{label}</Label>
      {isMoney(key) ? (
        <MoneyInput
          id={key}
          required={required}
          value={Number(form.data[key]) || 0}
          onValueChange={(amount) =>
            form.setData(
              key,
              amount === 0 && key === "driver_price_per_day" ? "" : amount,
            )
          }
        />
      ) : (
        <Input
          id={key}
          type="number"
          min={0}
          required={required}
          value={form.data[key]}
          onChange={(e) =>
            form.setData(
              key,
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
        />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <InputError message={form.errors[key]} />
    </div>
  );

  return (
    <>
      <Head title={vehicle ? `Ubah ${vehicle.name}` : "Tambah unit"} />
      <div className="flex flex-1 flex-col gap-4">
        <form onSubmit={submit} className="grid gap-4">
          <div>
            <h1 className="text-xl font-semibold">Tambah Produk</h1>
            <p className="text-sm text-slate-500">
              Lengkapi data unit kendaraan, harga sewa, dan foto yang akan tampil di halaman booking.
            </p>
          </div>
          <Section
            title={vehicle ? "Ubah unit" : "Tambah unit"}
            description="Data yang tampil di katalog portal booking."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {text("name", "Nama unit", true)}
              {text("registration_number", "Nomor polisi", true)}
              {text("category", "Kelas (mis. MPV, SUV)")}
              {text("brand", "Merek")}
              {text("model", "Model")}
              {num("year", "Tahun")}
              <div className="grid gap-2">
                <Label htmlFor="transmission">Transmisi</Label>
                <NativeSelect
                  id="transmission"
                  value={form.data.transmission}
                  onChange={(e) =>
                    form.setData(
                      "transmission",
                      e.target.value as "manual" | "automatic",
                    )
                  }
                >
                  <option value="automatic">Matic</option>
                  <option value="manual">Manual</option>
                </NativeSelect>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="fuel_type">Bahan bakar</Label>
                <NativeSelect
                  id="fuel_type"
                  value={form.data.fuel_type}
                  onChange={(e) =>
                    form.setData(
                      "fuel_type",
                      e.target.value as "petrol" | "diesel" | "electric",
                    )
                  }
                >
                  <option value="petrol">Bensin</option>
                  <option value="diesel">Diesel</option>
                  <option value="electric">Listrik</option>
                </NativeSelect>
              </div>
              {num("seats", "Kapasitas penumpang", undefined, true)}
              {num("luggage", "Kapasitas koper")}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="features">Fitur (pisahkan dengan koma)</Label>
              <Input
                id="features"
                placeholder="Bluetooth, ISOFIX, Audio"
                value={form.data.features}
                onChange={(e) => form.setData("features", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={form.data.description}
                onChange={(e) => form.setData("description", e.target.value)}
              />
            </div>
          </Section>

          <Section
            title="Tarif & ketersediaan"
            description="Harga sewa, deposit, dan status unit."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {num(
                "price_per_day",
                "Tarif per hari (Rp)",
                "Dihitung per 24 jam, minimal 1 hari.",
                true,
              )}
              {num(
                "driver_price_per_day",
                "Tarif per hari dengan sopir (Rp)",
                "Kosongkan jika tidak menyediakan sopir.",
              )}
              {num(
                "deposit_amount",
                "Deposit jaminan (Rp)",
                "Dicatat terpisah dari pendapatan sewa.",
              )}
              {num(
                "buffer_minutes",
                "Buffer persiapan (menit)",
                "Jeda cuci/persiapan sebelum unit bisa dipesan lagi.",
                true,
              )}
            </div>

            <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <NativeSelect
                  id="status"
                  value={form.data.status}
                  onChange={(e) =>
                    form.setData(
                      "status",
                      e.target.value as "active" | "inactive",
                    )
                  }
                >
                  <option value="active">Aktif (tampil di portal)</option>
                  <option value="inactive">Nonaktif</option>
                </NativeSelect>
              </div>
              <div className="flex items-center gap-3 sm:h-9">
                <Checkbox
                  id="self_drive_allowed"
                  checked={form.data.self_drive_allowed}
                  onCheckedChange={(v) =>
                    form.setData("self_drive_allowed", v === true)
                  }
                />
                <Label htmlFor="self_drive_allowed">
                  Boleh disewa lepas kunci
                </Label>
              </div>
            </div>
            <InputError message={form.errors.self_drive_allowed} />
          </Section>

          <div className="flex gap-2">
            <Button type="submit" disabled={form.processing}>
              Simpan
            </Button>
            <Button asChild variant="outline">
              <Link href={index()}>Batal</Link>
            </Button>
          </div>
        </form>

        {vehicle && (
          <>
            <Section
              title="Foto"
              description="Foto pertama dipakai sebagai gambar utama di katalog."
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {vehicle.photos.map((p) => (
                  <div
                    key={p.id}
                    className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
                  >
                    <img
                      src={p.url}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute top-1 right-1 size-7 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                      aria-label="Hapus foto"
                      onClick={() =>
                        router.delete(
                          photoRoutes.destroy.url({
                            vehicle: vehicle.id,
                            photo: p.id,
                          }),
                          { preserveScroll: true },
                        )
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  photoForm.post(photoRoutes.store.url(vehicle.id), {
                    preserveScroll: true,
                    onSuccess: () => photoForm.reset(),
                  });
                }}
              >
                <div className="grid gap-2">
                  <Label htmlFor="photos">
                    Tambah foto (JPG/PNG/WebP, maks 4 MB)
                  </Label>
                  <Input
                    id="photos"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      photoForm.setData(
                        "photos",
                        Array.from(e.target.files ?? []),
                      )
                    }
                  />
                  <InputError message={photoForm.errors.photos} />
                </div>
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={
                    photoForm.processing || photoForm.data.photos.length === 0
                  }
                >
                  Unggah
                </Button>
              </form>
            </Section>

            <Section
              title="Hapus unit"
              description="Unit yang punya riwayat booking hanya akan dinonaktifkan, tidak dihapus."
            >
              <Button
                type="button"
                variant="destructive"
                className="w-fit"
                onClick={() => {
                  if (
                    confirm(
                      "Hapus unit ini? Unit yang punya riwayat booking hanya akan dinonaktifkan.",
                    )
                  ) {
                    router.delete(destroy.url(vehicle.id));
                  }
                }}
              >
                Hapus unit
              </Button>
            </Section>
          </>
        )}
      </div>
    </>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel overflow-hidden">
      <div className="border-b px-4 py-4 sm:px-5">
        <h2 className="font-semibold">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="grid gap-4 p-4 sm:p-5">{children}</div>
    </section>
  );
}
