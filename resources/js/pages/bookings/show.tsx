import {
  Head,
  Link,
  router,
  setLayoutProps,
  useForm,
  usePage,
} from "@inertiajs/react";
import { FileText, MessageCircle, Receipt } from "lucide-react";
import { useState } from "react";
import InputError from "@/components/input-error";
import { NativeSelect } from "@/components/native-select";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatTime, rupiah } from "@/lib/format";
import {
  assignVehicle,
  index,
  invoice,
  sendInvoice,
  show,
  status as statusRoute,
} from "@/routes/bookings";
import * as deposits from "@/routes/deposits";
import * as documentRoutes from "@/routes/documents";
import * as inspectionRoutes from "@/routes/inspections";
import * as payments from "@/routes/payments";
import type { MerchantShared, TimeValue } from "@/types/domain";
import { pickupLabel } from "@/types/domain";
import { dashboard } from "@/routes";

type Props = {
  booking: {
    id: number;
    code: string;
    status: string;
    status_label: string;
    vehicle: string;
    registration_number: string;
    vehicle_id: number;
    source: string;
    notes: string | null;
    cancellation_reason: string | null;
    terms_accepted_at: TimeValue | null;
    customer: {
      name: string;
      phone: string;
      email: string | null;
      social_media: string | null;
    };
    start_at: TimeValue;
    end_at: TimeValue;
    with_driver: boolean;
    pickup_type: string;
    pickup_location: string | null;
    rental_days: number;
    rent_amount: number;
    addons_amount: number;
    delivery_fee: number;
    discount: number;
    total_amount: number;
    required_payment: number;
    deposit_amount: number;
    paid_amount: number;
    balance_due: number;
    expires_at: TimeValue | null;
    addons: { name: string; quantity: number; total: number }[];
    status_actions: ("confirm" | "start" | "complete" | "cancel" | "reject")[];
    status_url: string;
  };
  documents: {
    type: string;
    label: string;
    document: null | {
      id: number;
      status: string;
      status_label: string;
      note: string | null;
      original_name: string | null;
      uploaded_at: TimeValue;
    };
  }[];
  kyc_required: boolean;
  payments: {
    id: number;
    type: "payment" | "refund";
    amount: number;
    method: string;
    account: string | null;
    status: string;
    status_label: string;
    reference: string | null;
    note: string | null;
    has_proof: boolean;
    paid_at: TimeValue;
  }[];
  deposit: null | {
    amount: number;
    deducted_amount: number;
    status: string;
    status_label: string;
    note: string | null;
  };
  invoice: null | { number: string; status: string };
  inspections: {
    id: number;
    phase: "pickup" | "return";
    phase_label: string;
    odometer: number | null;
    fuel_level: number | null;
    accessories: string[];
    notes: string | null;
    damage_notes: string | null;
    damage_cost_estimate: number;
    followup_status: string | null;
    signed_by_name: string | null;
    signed_at: TimeValue | null;
    photos: { id: number; caption: string | null }[];
  }[];
  reassignable_vehicles: {
    id: number;
    name: string;
    registration_number: string;
  }[];
  activity: {
    id: number;
    action: string;
    actor: string;
    changes: Record<string, unknown> | null;
    at: TimeValue;
  }[];
};

const actionLabels = {
  confirm: "Konfirmasi manual",
  start: "Mulai sewa (serah terima)",
  complete: "Selesaikan sewa",
  cancel: "Batalkan",
  reject: "Tolak",
} as const;
const actionVariant = {
  confirm: "default",
  start: "default",
  complete: "default",
  cancel: "outline",
  reject: "destructive",
} as const;
const methodLabel: Record<string, string> = {
  transfer: "Transfer",
  qris: "QRIS",
  cash: "Tunai",
};
const actionText: Record<string, string> = {
  "booking.created": "Booking dibuat",
  "booking.status_changed": "Status berubah",
  "booking.vehicle_reassigned": "Unit dipindahkan",
  "payment.recorded": "Pembayaran dicatat",
  "payment.confirmed": "Pembayaran dikonfirmasi",
  "payment.rejected": "Pembayaran ditolak",
  "payment.refunded": "Pengembalian dana",
  "deposit.received": "Deposit diterima",
  "deposit.settled": "Deposit diselesaikan",
  "document.uploaded": "Dokumen diunggah",
  "document.reviewed": "Dokumen direview",
  "document.viewed": "Dokumen dilihat",
  "inspection.saved": "Inspeksi disimpan",
};

export default function BookingShow(props: Props) {
  const {
    booking,
    documents,
    payments: paymentRows,
    deposit,
    inspections,
    reassignable_vehicles,
    activity,
  } = props;
  const { merchant } = usePage<{ merchant: MerchantShared }>().props;
  const opts = { preserveScroll: true };

  // The last breadcrumb needs this booking's code, so it is set from the page rather than a static layout.
  setLayoutProps({
    breadcrumbs: [
      { title: "Dashboard", href: dashboard() },
      { title: "Order Masuk", href: index() },
      { title: `Detail Order #${booking.code}`, href: show(booking.id) },
    ],
  });

  const runAction = (action: keyof typeof actionLabels) => {
    let reason: string | null | undefined;
    if (action === "cancel" || action === "reject") {
      reason = window.prompt("Alasan (opsional):") ?? undefined;
      if (reason === undefined) {
        return;
      }
    } else if (!window.confirm(`${actionLabels[action]}?`)) {
      return;
    }
    router.patch(statusRoute.url(booking.id), { action, reason }, opts);
  };

  return (
    <>
      <Head title={`Booking ${booking.code}`} />
      <div className="grid w-full gap-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {booking.source === "manual"
                ? "Booking manual"
                : "Booking portal"}
            </p>
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-semibold tracking-tight sm:text-2xl">
              {booking.code}{" "}
              <StatusBadge
                status={booking.status}
                label={booking.status_label}
              />
            </h1>
            {booking.cancellation_reason && (
              <p className="mt-1 text-sm text-muted-foreground">
                Alasan: {booking.cancellation_reason}
              </p>
            )}
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button asChild variant="outline" size="sm">
              <Link href={invoice(booking.id)}>
                <Receipt /> Invoice
              </Link>
            </Button>
            {props.invoice && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.confirm(
                    `Kirim tautan invoice ke WhatsApp ${booking.customer.name} (${booking.customer.phone})?`,
                  ) &&
                  router.post(sendInvoice.url(booking.id), {}, opts)
                }
              >
                <MessageCircle /> Kirim invoice
              </Button>
            )}
            {booking.status_actions.map((a) => (
              <Button
                key={a}
                size="sm"
                variant={actionVariant[a]}
                onClick={() => runAction(a)}
              >
                {actionLabels[a]}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Sewa">
            <Info
              label="Unit"
              value={`${booking.vehicle} (${booking.registration_number})`}
            />
            <Info label="Mulai" value={formatTime(booking.start_at)} />
            <Info label="Selesai" value={formatTime(booking.end_at)} />
            <Info
              label="Layanan"
              value={booking.with_driver ? "Dengan sopir" : "Lepas kunci"}
            />
            <Info
              label="Pengambilan"
              value={`${pickupLabel[booking.pickup_type] ?? booking.pickup_type}${booking.pickup_location ? ` — ${booking.pickup_location}` : ""}`}
            />
            {booking.expires_at && booking.status === "awaiting_payment" && (
              <Info
                label="Batas pembayaran"
                value={formatTime(booking.expires_at)}
              />
            )}
            {booking.notes && <Info label="Catatan" value={booking.notes} />}
            <Info
              label="Persetujuan syarat"
              value={
                booking.terms_accepted_at
                  ? formatTime(booking.terms_accepted_at)
                  : "-"
              }
            />
          </Card>

          <Card title="Pelanggan">
            <Info label="Nama" value={booking.customer.name} />
            <Info label="Telepon" value={booking.customer.phone} />
            <Info label="Email" value={booking.customer.email ?? "-"} />
            <Info
              label="Sosial media"
              value={booking.customer.social_media ?? "-"}
            />
            <Button asChild variant="outline" size="sm" className="mt-2 w-fit">
              <a
                href={`https://wa.me/${booking.customer.phone.replace(/\D/g, "").replace(/^0/, "62")}`}
                target="_blank"
                rel="noreferrer"
              >
                Chat WhatsApp
              </a>
            </Button>
            <p className="mt-2 break-all text-xs text-muted-foreground">
              Tautan status pelanggan: {booking.status_url}
            </p>
          </Card>
        </div>

        <Card title="Biaya & pembayaran">
          <Info
            label={`Sewa ${booking.rental_days} hari`}
            value={rupiah(booking.rent_amount)}
          />
          {booking.addons.map((a) => (
            <Info
              key={a.name}
              label={`${a.name} × ${a.quantity}`}
              value={rupiah(a.total)}
            />
          ))}
          {booking.delivery_fee > 0 && (
            <Info label="Biaya antar" value={rupiah(booking.delivery_fee)} />
          )}
          {booking.discount > 0 && (
            <Info label="Diskon" value={`− ${rupiah(booking.discount)}`} />
          )}
          <Info
            label="Total sewa"
            value={rupiah(booking.total_amount)}
            strong
          />
          <Info
            label="Minimal untuk konfirmasi"
            value={rupiah(booking.required_payment)}
          />
          <Info
            label="Sudah dibayar (terkonfirmasi)"
            value={rupiah(booking.paid_amount)}
          />
          <Info
            label="Sisa tagihan"
            value={rupiah(booking.balance_due)}
            strong
          />

          <ul className="mt-3 divide-y text-sm">
            {paymentRows.length === 0 && (
              <li className="py-2 text-muted-foreground">
                Belum ada pembayaran.
              </li>
            )}
            {paymentRows.map((p) => (
              <li
                key={p.id}
                className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center sm:gap-3"
              >
                <div className="min-w-0 break-words">
                  <span className="font-medium">
                    {p.type === "refund" ? "Pengembalian" : "Pembayaran"}
                  </span>{" "}
                  · {methodLabel[p.method] ?? p.method}
                  {p.account ? ` (${p.account})` : ""}
                  <p className="text-xs text-muted-foreground">
                    {formatTime(p.paid_at)}
                    {p.reference ? ` · ${p.reference}` : ""}
                    {p.note ? ` · ${p.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="font-medium whitespace-nowrap sm:text-right">
                    {p.type === "refund" ? "− " : ""}
                    {rupiah(p.amount)}
                  </span>
                  <StatusBadge status={p.status} label={p.status_label} />
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {p.has_proof && (
                    <Button asChild variant="link" size="sm" className="px-0">
                      <a
                        href={payments.proof.url(p.id)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Bukti
                      </a>
                    </Button>
                  )}
                  {p.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          router.post(payments.confirm.url(p.id), {}, opts)
                        }
                      >
                        Konfirmasi
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          router.post(
                            payments.reject.url(p.id),
                            {
                              note:
                                window.prompt("Alasan penolakan (opsional):") ??
                                "",
                            },
                            opts,
                          )
                        }
                      >
                        Tolak
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {booking.balance_due > 0 &&
            !["cancelled", "rejected", "expired"].includes(booking.status) && (
              <PaymentForm
                bookingId={booking.id}
                balance={booking.balance_due}
                required={Math.max(
                  0,
                  booking.required_payment - booking.paid_amount,
                )}
              />
            )}
          {merchant.can_manage && booking.paid_amount > 0 && (
            <RefundForm bookingId={booking.id} max={booking.paid_amount} />
          )}
        </Card>

        {deposit && (
          <Card title="Deposit jaminan (terpisah dari pendapatan sewa)">
            <Info label="Nilai deposit" value={rupiah(deposit.amount)} />
            <Info label="Status" value={deposit.status_label} />
            {deposit.status !== "pending" && deposit.status !== "held" && (
              <Info label="Dipotong" value={rupiah(deposit.deducted_amount)} />
            )}
            {deposit.note && <Info label="Catatan" value={deposit.note} />}
            {deposit.status === "pending" && (
              <Button
                className="mt-2 w-fit"
                size="sm"
                onClick={() =>
                  router.post(deposits.receive.url(booking.id), {}, opts)
                }
              >
                Terima & tahan deposit
              </Button>
            )}
            {deposit.status === "held" && (
              <DepositSettleForm
                bookingId={booking.id}
                amount={deposit.amount}
              />
            )}
          </Card>
        )}

        {kycRequired(props) && (
          <Card title="Verifikasi identitas (KYC)">
            <p className="text-xs text-muted-foreground">
              Berkas bersifat privat. Setiap pembukaan dicatat pada riwayat
              aktivitas.
            </p>
            <ul className="divide-y">
              {documents.map((d) => (
                <li
                  key={d.type}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{d.label}</p>
                    {d.document ? (
                      <p className="text-xs text-muted-foreground">
                        {d.document.original_name} ·{" "}
                        {formatTime(d.document.uploaded_at)}
                        {d.document.note ? ` · ${d.document.note}` : ""}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Belum diunggah
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={d.document?.status ?? "not_submitted"}
                      label={d.document?.status_label ?? "Belum dikirim"}
                    />
                    {d.document && (
                      <>
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={documentRoutes.show.url(d.document.id)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <FileText /> Lihat
                          </a>
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            router.post(
                              documentRoutes.review.url(d.document!.id),
                              { status: "approved" },
                              opts,
                            )
                          }
                        >
                          Setujui
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            router.post(
                              documentRoutes.review.url(d.document!.id),
                              {
                                status: "needs_revision",
                                note: window.prompt("Catatan perbaikan:") ?? "",
                              },
                              opts,
                            )
                          }
                        >
                          Perlu perbaikan
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            router.post(
                              documentRoutes.review.url(d.document!.id),
                              {
                                status: "rejected",
                                note: window.prompt("Alasan penolakan:") ?? "",
                              },
                              opts,
                            )
                          }
                        >
                          Tolak
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card title="Serah terima & inspeksi">
          <div className="grid gap-4 xl:grid-cols-2">
            {(["pickup", "return"] as const).map((phase) => (
              <InspectionPanel
                key={phase}
                bookingId={booking.id}
                phase={phase}
                existing={inspections.find((i) => i.phase === phase)}
                bookingStatus={booking.status}
              />
            ))}
          </div>
        </Card>

        {reassignable_vehicles.length > 0 && (
          <Card title="Pindahkan ke unit lain">
            <ReassignForm
              bookingId={booking.id}
              vehicles={reassignable_vehicles}
            />
          </Card>
        )}

        <Card title="Riwayat aktivitas">
          <ul className="grid gap-2 text-sm">
            {activity.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap justify-between gap-2 border-b pb-2 last:border-b-0"
              >
                <span>
                  {actionText[a.action] ?? a.action}
                  {a.changes && typeof a.changes.to === "string"
                    ? ` → ${a.changes.to}`
                    : ""}
                  {a.changes &&
                  typeof a.changes.reason === "string" &&
                  a.changes.reason
                    ? ` (${a.changes.reason})`
                    : ""}
                </span>
                <span className="text-xs text-muted-foreground">
                  {a.actor} · {formatTime(a.at)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

const kycRequired = (p: Props) => p.kyc_required;

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel grid min-w-0 content-start gap-2 p-4 text-sm sm:p-5">
      <h2 className="mb-1 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Info({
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
      <span className="min-w-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right break-words">{value}</span>
    </div>
  );
}

function PaymentForm({
  bookingId,
  balance,
  required,
}: {
  bookingId: number;
  balance: number;
  required: number;
}) {
  const form = useForm({
    amount: required || balance,
    method: "transfer",
    reference: "",
    note: "",
  });

  return (
    <form
      className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.post(payments.store.url(bookingId), {
          preserveScroll: true,
          onSuccess: () => form.reset("reference", "note"),
        });
      }}
    >
      <div className="grid gap-1 sm:col-span-1">
        <Label htmlFor="pay-amount">Catat pembayaran (Rp)</Label>
        <Input
          id="pay-amount"
          type="number"
          min={1}
          max={balance}
          required
          value={form.data.amount}
          onChange={(e) => form.setData("amount", Number(e.target.value))}
        />
        <InputError message={form.errors.amount} />
      </div>
      <div className="grid gap-1">
        <Label htmlFor="pay-method">Metode</Label>
        <NativeSelect
          id="pay-method"
          value={form.data.method}
          onChange={(e) => form.setData("method", e.target.value)}
        >
          <option value="transfer">Transfer</option>
          <option value="qris">QRIS</option>
          <option value="cash">Tunai</option>
        </NativeSelect>
      </div>
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="pay-ref">Referensi / catatan</Label>
        <Input
          id="pay-ref"
          value={form.data.reference}
          onChange={(e) => form.setData("reference", e.target.value)}
        />
      </div>
      <div className="sm:col-span-4">
        <Button
          type="submit"
          size="sm"
          className="w-full sm:w-auto"
          disabled={form.processing}
        >
          Simpan pembayaran (langsung terkonfirmasi)
        </Button>
      </div>
    </form>
  );
}

function RefundForm({ bookingId, max }: { bookingId: number; max: number }) {
  const [open, setOpen] = useState(false);
  const form = useForm({ amount: 0, method: "transfer", note: "" });

  if (!open) {
    return (
      <Button
        variant="link"
        size="sm"
        className="w-fit px-0"
        onClick={() => setOpen(true)}
      >
        Catat pengembalian dana
      </Button>
    );
  }

  return (
    <form
      className="mt-2 grid gap-3 border-t pt-4 sm:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        form.post(payments.refund.url(bookingId), {
          preserveScroll: true,
          onSuccess: () => {
            form.reset();
            setOpen(false);
          },
        });
      }}
    >
      <div className="grid gap-1">
        <Label htmlFor="ref-amount">Nominal (maks {rupiah(max)})</Label>
        <Input
          id="ref-amount"
          type="number"
          min={1}
          max={max}
          required
          value={form.data.amount}
          onChange={(e) => form.setData("amount", Number(e.target.value))}
        />
        <InputError message={form.errors.amount} />
      </div>
      <div className="grid gap-1">
        <Label htmlFor="ref-method">Metode</Label>
        <NativeSelect
          id="ref-method"
          value={form.data.method}
          onChange={(e) => form.setData("method", e.target.value)}
        >
          <option value="transfer">Transfer</option>
          <option value="qris">QRIS</option>
          <option value="cash">Tunai</option>
        </NativeSelect>
      </div>
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="ref-note">Alasan</Label>
        <Input
          id="ref-note"
          value={form.data.note}
          onChange={(e) => form.setData("note", e.target.value)}
        />
      </div>
      <div className="flex gap-2 sm:col-span-4">
        <Button type="submit" size="sm" disabled={form.processing}>
          Catat pengembalian
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}

function DepositSettleForm({
  bookingId,
  amount,
}: {
  bookingId: number;
  amount: number;
}) {
  const form = useForm({ deducted_amount: 0, note: "" });

  return (
    <form
      className="mt-3 grid gap-3 border-t pt-3 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        form.post(deposits.settle.url(bookingId), { preserveScroll: true });
      }}
    >
      <div className="grid gap-1">
        <Label htmlFor="dep-ded">Potongan (Rp)</Label>
        <Input
          id="dep-ded"
          type="number"
          min={0}
          max={amount}
          value={form.data.deducted_amount}
          onChange={(e) =>
            form.setData("deducted_amount", Number(e.target.value))
          }
        />
        <InputError message={form.errors.deducted_amount} />
      </div>
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="dep-note">Catatan (mis. goresan, denda)</Label>
        <Input
          id="dep-note"
          value={form.data.note}
          onChange={(e) => form.setData("note", e.target.value)}
        />
      </div>
      <div className="sm:col-span-3">
        <InputError message={(form.errors as Record<string, string>).deposit} />
        <Button type="submit" size="sm" disabled={form.processing}>
          Kembalikan deposit{" "}
          {form.data.deducted_amount > 0
            ? `(sisa ${rupiah(amount - form.data.deducted_amount)})`
            : ""}
        </Button>
      </div>
    </form>
  );
}

function ReassignForm({
  bookingId,
  vehicles,
}: {
  bookingId: number;
  vehicles: { id: number; name: string; registration_number: string }[];
}) {
  const form = useForm({ vehicle_id: "" as number | "" });

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        form.post(assignVehicle.url(bookingId), { preserveScroll: true });
      }}
    >
      <div className="grid min-w-0 gap-1 sm:min-w-72">
        <Label htmlFor="move-vehicle">
          Unit tujuan (hanya yang bebas pada periode ini)
        </Label>
        <NativeSelect
          id="move-vehicle"
          required
          value={form.data.vehicle_id}
          onChange={(e) => form.setData("vehicle_id", Number(e.target.value))}
        >
          <option value="">Pilih unit</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} ({v.registration_number})
            </option>
          ))}
        </NativeSelect>
        <InputError message={form.errors.vehicle_id} />
      </div>
      <Button
        type="submit"
        size="sm"
        variant="secondary"
        className="w-full sm:w-auto"
        disabled={form.processing || form.data.vehicle_id === ""}
      >
        Pindahkan
      </Button>
    </form>
  );
}

type InspectionRow = Props["inspections"][number];

function InspectionPanel({
  bookingId,
  phase,
  existing,
  bookingStatus,
}: {
  bookingId: number;
  phase: "pickup" | "return";
  existing?: InspectionRow;
  bookingStatus: string;
}) {
  const [editing, setEditing] = useState(false);
  const form = useForm({
    phase,
    odometer: existing?.odometer ?? ("" as number | ""),
    fuel_level: existing?.fuel_level ?? ("" as number | ""),
    accessories: (existing?.accessories ?? []).join(", "),
    notes: existing?.notes ?? "",
    damage_notes: existing?.damage_notes ?? "",
    damage_cost_estimate: existing?.damage_cost_estimate ?? 0,
    followup_status: existing?.followup_status ?? "none",
    signed_by_name: "",
    agree: false,
    photos: [] as File[],
  });

  const allowed =
    phase === "pickup"
      ? ["confirmed", "in_progress"]
      : ["in_progress", "awaiting_deposit_refund", "completed"];
  const title =
    phase === "pickup" ? "Serah terima (keluar)" : "Pengembalian (masuk)";

  return (
    <div className="grid min-w-0 content-start gap-2 rounded-md border p-3 sm:p-4">
      <h3 className="font-medium">{title}</h3>
      {existing && !editing && (
        <div className="grid gap-1 text-sm">
          <Info
            label="Odometer"
            value={existing.odometer !== null ? `${existing.odometer} km` : "-"}
          />
          <Info
            label="BBM / baterai"
            value={
              existing.fuel_level !== null ? `${existing.fuel_level}%` : "-"
            }
          />
          <Info
            label="Kelengkapan"
            value={existing.accessories.join(", ") || "-"}
          />
          {existing.damage_notes && (
            <Info
              label="Kerusakan"
              value={`${existing.damage_notes}${existing.damage_cost_estimate ? ` (est. ${rupiah(existing.damage_cost_estimate)})` : ""}`}
            />
          )}
          {existing.notes && <Info label="Catatan" value={existing.notes} />}
          <Info
            label="Ditandatangani"
            value={`${existing.signed_by_name ?? "-"} · ${formatTime(existing.signed_at)}`}
          />
          <div className="flex flex-wrap gap-2 pt-1">
            {existing.photos.map((p) => (
              <a
                key={p.id}
                href={inspectionRoutes.photo.url(p.id)}
                target="_blank"
                rel="noreferrer"
                className="block size-16 overflow-hidden rounded-md border"
              >
                <img
                  src={inspectionRoutes.photo.url(p.id)}
                  alt="Foto inspeksi"
                  className="size-full object-cover"
                  loading="lazy"
                />
              </a>
            ))}
          </div>
          <Button
            variant="link"
            size="sm"
            className="w-fit px-0"
            onClick={() => setEditing(true)}
          >
            Perbarui inspeksi
          </Button>
        </div>
      )}
      {!existing &&
        !editing &&
        (allowed.includes(bookingStatus) ? (
          <Button
            size="sm"
            variant="secondary"
            className="w-fit"
            onClick={() => setEditing(true)}
          >
            Isi formulir inspeksi
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            Belum dapat diisi pada status saat ini.
          </p>
        ))}
      {editing && (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            form.transform((d) => ({
              ...d,
              odometer: d.odometer === "" ? null : d.odometer,
              fuel_level: d.fuel_level === "" ? null : d.fuel_level,
              accessories: d.accessories
                .split(",")
                .map((a) => a.trim())
                .filter(Boolean),
            }));
            form.post(inspectionRoutes.store.url(bookingId), {
              preserveScroll: true,
              onSuccess: () => setEditing(false),
            });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor={`odo-${phase}`}>Odometer (km)</Label>
              <Input
                id={`odo-${phase}`}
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
            </div>
            <div className="grid gap-1">
              <Label htmlFor={`fuel-${phase}`}>BBM / baterai (%)</Label>
              <Input
                id={`fuel-${phase}`}
                type="number"
                min={0}
                max={100}
                value={form.data.fuel_level}
                onChange={(e) =>
                  form.setData(
                    "fuel_level",
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              />
            </div>
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`acc-${phase}`}>Kelengkapan (pisahkan koma)</Label>
            <Input
              id={`acc-${phase}`}
              placeholder="Ban serep, dongkrak, STNK"
              value={form.data.accessories}
              onChange={(e) => form.setData("accessories", e.target.value)}
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`dmg-${phase}`}>Goresan / kerusakan</Label>
            <Textarea
              id={`dmg-${phase}`}
              value={form.data.damage_notes}
              onChange={(e) => form.setData("damage_notes", e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor={`cost-${phase}`}>Estimasi biaya (Rp)</Label>
              <Input
                id={`cost-${phase}`}
                type="number"
                min={0}
                value={form.data.damage_cost_estimate}
                onChange={(e) =>
                  form.setData("damage_cost_estimate", Number(e.target.value))
                }
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor={`fu-${phase}`}>Tindak lanjut</Label>
              <NativeSelect
                id={`fu-${phase}`}
                value={form.data.followup_status}
                onChange={(e) =>
                  form.setData("followup_status", e.target.value)
                }
              >
                <option value="none">Tidak ada</option>
                <option value="pending">Menunggu</option>
                <option value="charged">Dibebankan</option>
                <option value="resolved">Selesai</option>
              </NativeSelect>
            </div>
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`note-${phase}`}>Catatan</Label>
            <Textarea
              id={`note-${phase}`}
              value={form.data.notes}
              onChange={(e) => form.setData("notes", e.target.value)}
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`ph-${phase}`}>Foto unit (maks 10)</Label>
            <Input
              id={`ph-${phase}`}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                form.setData("photos", Array.from(e.target.files ?? []))
              }
            />
            <InputError message={form.errors.photos} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`sig-${phase}`}>
              Tanda tangan elektronik — nama penanda tangan
            </Label>
            <Input
              id={`sig-${phase}`}
              required
              value={form.data.signed_by_name}
              onChange={(e) => form.setData("signed_by_name", e.target.value)}
            />
            <InputError message={form.errors.signed_by_name} />
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id={`agree-${phase}`}
              checked={form.data.agree}
              onCheckedChange={(v) => form.setData("agree", v === true)}
            />
            <Label htmlFor={`agree-${phase}`} className="leading-snug">
              Penyewa dan petugas menyetujui kondisi unit sesuai catatan di
              atas.
            </Label>
          </div>
          <InputError message={form.errors.agree ?? form.errors.phase} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={form.processing}>
              Simpan inspeksi
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setEditing(false)}
            >
              Batal
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
