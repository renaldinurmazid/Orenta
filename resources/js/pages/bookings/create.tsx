import { Head, Link, router, useForm } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { rupiah } from "@/lib/format";
import { create, index, store } from "@/routes/bookings";
import type { Addon, Quote } from "@/types/domain";
import { dashboard } from "@/routes";

type VehicleOption = {
  id: number;
  name: string;
  registration_number: string;
  price_per_day: number;
  driver_price_per_day: number | null;
  self_drive_allowed: boolean;
};

type Props = {
  vehicles: VehicleOption[];
  available_ids: number[] | null;
  addons: Addon[];
  quote: Quote | null;
};

export default function BookingCreate({
  vehicles,
  available_ids,
  addons,
  quote,
}: Props) {
  const form = useForm({
    start_at: "",
    end_at: "",
    vehicle_id: "" as number | "",
    name: "",
    phone: "",
    email: "",
    with_driver: false,
    pickup_type: "pool",
    pickup_location: "",
    notes: "",
    addons: {} as Record<number, number>,
    delivery_fee: 0,
    discount: 0,
    confirm_now: false,
    initial_payment: "" as number | "",
    payment_method: "cash",
  });

  // Availability and price come from the same backend services used at submit time.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;

      return;
    }

    if (!form.data.start_at || !form.data.end_at) {
      return;
    }

    router.get(
      create.url(),
      {
        start_at: form.data.start_at,
        end_at: form.data.end_at,
        vehicle_id: form.data.vehicle_id || undefined,
        with_driver: form.data.with_driver ? 1 : 0,
        delivery_fee: form.data.delivery_fee,
        discount: form.data.discount,
        addons: form.data.addons,
      },
      {
        only: ["available_ids", "quote"],
        preserveState: true,
        preserveScroll: true,
        replace: true,
      },
    );
  }, [
    form.data.start_at,
    form.data.end_at,
    form.data.vehicle_id,
    form.data.with_driver,
    form.data.delivery_fee,
    form.data.discount,
    form.data.addons,
  ]);

  const selected = vehicles.find((v) => v.id === form.data.vehicle_id);
  const isFree = (id: number) =>
    available_ids === null || available_ids.includes(id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    form.transform((d) => ({
      ...d,
      initial_payment: d.initial_payment === "" ? null : d.initial_payment,
    }));
    form.post(store.url());
  };

  return (
    <>
      <Head title="Booking manual" />
      <form onSubmit={submit} className="grid w-full gap-6">
        <div>
          <h1 className="text-xl font-semibold">Booking manual</h1>
          <p className="text-sm text-slate-500">
            Buat booking untuk pelanggan yang memesan langsung lewat WhatsApp atau datang ke toko.
          </p>
        </div>

        <section className="grid gap-4 panel p-4 sm:p-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="start_at">Mulai sewa</Label>
            <Input
              id="start_at"
              type="datetime-local"
              required
              value={form.data.start_at}
              onChange={(e) => form.setData("start_at", e.target.value)}
            />
            <InputError message={form.errors.start_at} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="end_at">Selesai sewa</Label>
            <Input
              id="end_at"
              type="datetime-local"
              required
              min={form.data.start_at}
              value={form.data.end_at}
              onChange={(e) => form.setData("end_at", e.target.value)}
            />
            <InputError message={form.errors.end_at} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="vehicle_id">Unit</Label>
            <NativeSelect
              id="vehicle_id"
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
                <option key={v.id} value={v.id} disabled={!isFree(v.id)}>
                  {v.name} ({v.registration_number})
                  {isFree(v.id) ? "" : " — tidak tersedia"}
                </option>
              ))}
            </NativeSelect>
            {available_ids === null && (
              <p className="text-xs text-muted-foreground">
                Isi tanggal untuk melihat unit yang tersedia.
              </p>
            )}
            <InputError message={form.errors.vehicle_id} />
          </div>
        </section>

        <section className="grid gap-4 panel p-4 sm:p-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="name">Nama pelanggan</Label>
            <Input
              id="name"
              required
              value={form.data.name}
              onChange={(e) => form.setData("name", e.target.value)}
            />
            <InputError message={form.errors.name} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Telepon / WhatsApp</Label>
            <Input
              id="phone"
              type="tel"
              required
              value={form.data.phone}
              onChange={(e) => form.setData("phone", e.target.value)}
            />
            <InputError message={form.errors.phone} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.data.email}
              onChange={(e) => form.setData("email", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pickup_type">Pengambilan</Label>
            <NativeSelect
              id="pickup_type"
              value={form.data.pickup_type}
              onChange={(e) => form.setData("pickup_type", e.target.value)}
            >
              <option value="pool">Pool</option>
              <option value="airport">Bandara</option>
              <option value="delivery">Diantar</option>
            </NativeSelect>
          </div>
          {form.data.pickup_type !== "pool" && (
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="pickup_location">Lokasi</Label>
              <Input
                id="pickup_location"
                value={form.data.pickup_location}
                onChange={(e) =>
                  form.setData("pickup_location", e.target.value)
                }
              />
            </div>
          )}
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="notes">Catatan</Label>
            <Textarea
              id="notes"
              value={form.data.notes}
              onChange={(e) => form.setData("notes", e.target.value)}
            />
          </div>
        </section>

        <section className="grid gap-4 panel p-4 sm:p-5">
          {selected?.driver_price_per_day && (
            <div className="flex items-center gap-3">
              <Checkbox
                id="with_driver"
                checked={form.data.with_driver}
                onCheckedChange={(v) => form.setData("with_driver", v === true)}
              />
              <Label htmlFor="with_driver">
                Dengan sopir ({rupiah(selected.driver_price_per_day)} /hari)
              </Label>
            </div>
          )}
          <InputError message={form.errors.with_driver} />
          {addons.map((a) => (
            <div key={a.id} className="flex items-center gap-3">
              <Checkbox
                id={`addon-${a.id}`}
                checked={form.data.addons[a.id] !== undefined}
                onCheckedChange={(v) => {
                  const next = { ...form.data.addons };
                  if (v === true) {
                    next[a.id] = 1;
                  } else {
                    delete next[a.id];
                  }
                  form.setData("addons", next);
                }}
              />
              <Label htmlFor={`addon-${a.id}`}>
                {a.name} ({rupiah(a.price)}
                {a.pricing_type === "per_day" ? " /hari" : ""})
              </Label>
            </div>
          ))}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="delivery_fee">Biaya antar (Rp)</Label>
              <Input
                id="delivery_fee"
                type="number"
                min={0}
                value={form.data.delivery_fee}
                onChange={(e) =>
                  form.setData("delivery_fee", Number(e.target.value))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="discount">Diskon (Rp)</Label>
              <Input
                id="discount"
                type="number"
                min={0}
                value={form.data.discount}
                onChange={(e) =>
                  form.setData("discount", Number(e.target.value))
                }
              />
            </div>
          </div>
        </section>

        {quote && (
          <section className="grid gap-1 rounded-md bg-muted/50 p-4 sm:p-5 text-sm">
            <Line
              label={`Sewa ${quote.days} hari × ${rupiah(quote.unit_price)}`}
              value={rupiah(quote.rent_amount)}
            />
            {quote.addons.map((a) => (
              <Line
                key={a.addon_id}
                label={`${a.name} × ${a.quantity}`}
                value={rupiah(a.total)}
              />
            ))}
            {quote.delivery_fee > 0 && (
              <Line label="Biaya antar" value={rupiah(quote.delivery_fee)} />
            )}
            {quote.discount > 0 && (
              <Line label="Diskon" value={`− ${rupiah(quote.discount)}`} />
            )}
            <Line
              label="Total sewa"
              value={rupiah(quote.total_amount)}
              strong
            />
            <Line
              label="Minimal pembayaran untuk konfirmasi"
              value={rupiah(quote.required_payment)}
            />
            {quote.deposit_amount > 0 && (
              <Line
                label="Deposit jaminan (terpisah)"
                value={rupiah(quote.deposit_amount)}
              />
            )}
          </section>
        )}

        <section className="grid gap-4 panel p-4 sm:p-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="initial_payment">
              Pembayaran awal diterima (Rp)
            </Label>
            <Input
              id="initial_payment"
              type="number"
              min={1}
              value={form.data.initial_payment}
              onChange={(e) =>
                form.setData(
                  "initial_payment",
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
            />
            <InputError message={form.errors.initial_payment} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="payment_method">Metode</Label>
            <NativeSelect
              id="payment_method"
              value={form.data.payment_method}
              onChange={(e) => form.setData("payment_method", e.target.value)}
            >
              <option value="cash">Tunai</option>
              <option value="transfer">Transfer</option>
              <option value="qris">QRIS</option>
            </NativeSelect>
          </div>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Checkbox
              id="confirm_now"
              checked={form.data.confirm_now}
              onCheckedChange={(v) => form.setData("confirm_now", v === true)}
            />
            <Label htmlFor="confirm_now">
              Langsung terkonfirmasi (lewati menunggu pembayaran & review
              berkas)
            </Label>
          </div>
        </section>

        <div className="flex gap-2">
          <Button type="submit" disabled={form.processing}>
            Buat booking
          </Button>
          <Button asChild variant="outline">
            <Link href={index()}>Batal</Link>
          </Button>
        </div>
      </form>
    </>
  );
}

function Line({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""}`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

BookingCreate.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Order Masuk", href: index() },
    { title: "Booking manual", href: create() },
  ],
};
