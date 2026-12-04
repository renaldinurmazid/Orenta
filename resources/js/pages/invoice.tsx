import { Head, Link, router } from '@inertiajs/react';
import { MessageCircle, Printer } from 'lucide-react';
import { PaymentMethodList } from '@/components/payment-method-list';
import type { PublicPaymentMethod } from '@/components/payment-method-list';
import { Button } from '@/components/ui/button';
import { formatTime, rupiah } from '@/lib/format';
import { sendInvoice, show } from '@/routes/bookings';
import type { TimeValue } from '@/types/domain';

type Props = {
    invoice: { number: string; status: string; issued_at: TimeValue };
    merchant: { name: string; address: string | null; contact_phone: string | null; whatsapp_number: string | null; logo: string | null };
    /** Who is looking: the merchant (with navigation back to the order) or the customer via their signed link. */
    viewer: 'merchant' | 'customer';
    booking: {
        id: number; code: string; vehicle: string; customer: { name: string; phone: string }; start_at: TimeValue; end_at: TimeValue;
        rental_days: number; unit_price: number; rent_amount: number; addons: { name: string; quantity: number; total: number }[];
        delivery_fee: number; discount: number; total_amount: number; paid_amount: number; balance_due: number;
    };
    deposit: { amount: number } | null;
    payment_methods: PublicPaymentMethod[];
};

const statusLabel: Record<string, string> = { unpaid: 'BELUM LUNAS', partial: 'DIBAYAR SEBAGIAN', paid: 'LUNAS', void: 'DIBATALKAN' };

export default function Invoice({ invoice, merchant, booking, deposit, payment_methods, viewer }: Props) {
    return (
        <>
            <Head title={`Invoice ${invoice.number}`} />
            <div className="mx-auto max-w-2xl p-6">
                <div className="mb-4 flex flex-wrap gap-2 print:hidden">
                    {viewer === 'merchant' && (
                        <Button asChild variant="outline" size="sm"><Link href={show(booking.id)}>← Kembali</Link></Button>
                    )}
                    <Button size="sm" onClick={() => window.print()}><Printer /> Cetak / simpan PDF</Button>
                    {viewer === 'merchant' && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => confirm(`Kirim tautan invoice ke WhatsApp ${booking.customer.name} (${booking.customer.phone})?`) && router.post(sendInvoice.url(booking.id), {}, { preserveScroll: true })}
                        >
                            <MessageCircle /> Kirim ke WhatsApp
                        </Button>
                    )}
                </div>

                <div className="rounded-xl border p-8 print:border-0 print:p-0">
                    <div className="flex justify-between gap-6">
                        <div className="flex items-start gap-4">
                            {merchant.logo && (
                                <img src={merchant.logo} alt={`Logo ${merchant.name}`} className="size-16 shrink-0 rounded-lg object-contain" />
                            )}
                            <div>
                                <h1 className="text-xl font-semibold">{merchant.name}</h1>
                                {merchant.address && <p className="text-sm text-muted-foreground">{merchant.address}</p>}
                                {(merchant.contact_phone || merchant.whatsapp_number) && <p className="text-sm text-muted-foreground">Tel/WA: {merchant.contact_phone ?? merchant.whatsapp_number}</p>}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold tracking-wide">INVOICE</p>
                            <p className="text-sm">{invoice.number}</p>
                            <p className="text-xs text-muted-foreground">{formatTime(invoice.issued_at, 'date')}</p>
                            <p className="mt-1 text-xs font-semibold">{statusLabel[invoice.status] ?? invoice.status}</p>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-1 text-sm">
                        <p><span className="text-muted-foreground">Kepada:</span> {booking.customer.name} ({booking.customer.phone})</p>
                        <p><span className="text-muted-foreground">Unit:</span> {booking.vehicle}</p>
                        <p><span className="text-muted-foreground">Periode:</span> {formatTime(booking.start_at)} – {formatTime(booking.end_at)}</p>
                        <p><span className="text-muted-foreground">Kode booking:</span> {booking.code}</p>
                    </div>

                    <table className="mt-6 w-full text-sm">
                        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Deskripsi</th><th className="py-2 text-right font-medium">Jumlah</th></tr></thead>
                        <tbody className="divide-y">
                            <tr><td className="py-2">Sewa {booking.vehicle} — {booking.rental_days} hari × {rupiah(booking.unit_price)}</td><td className="py-2 text-right">{rupiah(booking.rent_amount)}</td></tr>
                            {booking.addons.map((a) => <tr key={a.name}><td className="py-2">{a.name} × {a.quantity}</td><td className="py-2 text-right">{rupiah(a.total)}</td></tr>)}
                            {booking.delivery_fee > 0 && <tr><td className="py-2">Biaya antar</td><td className="py-2 text-right">{rupiah(booking.delivery_fee)}</td></tr>}
                            {booking.discount > 0 && <tr><td className="py-2">Diskon</td><td className="py-2 text-right">− {rupiah(booking.discount)}</td></tr>}
                        </tbody>
                        <tfoot>
                            <tr className="border-t font-semibold"><td className="py-2">Total sewa</td><td className="py-2 text-right">{rupiah(booking.total_amount)}</td></tr>
                            <tr><td className="py-1 text-muted-foreground">Sudah dibayar</td><td className="py-1 text-right">{rupiah(booking.paid_amount)}</td></tr>
                            <tr className="font-semibold"><td className="py-1">Sisa tagihan</td><td className="py-1 text-right">{rupiah(booking.balance_due)}</td></tr>
                        </tfoot>
                    </table>

                    {booking.balance_due > 0 && invoice.status !== 'void' && payment_methods.length > 0 && (
                        <div className="mt-6 break-inside-avoid">
                            <h2 className="mb-2 text-sm font-semibold">Cara pembayaran</h2>
                            <PaymentMethodList methods={payment_methods} />
                        </div>
                    )}

                    {deposit && (
                        <p className="mt-6 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                            Deposit jaminan {rupiah(deposit.amount)} dicatat terpisah, tidak termasuk total sewa, dan dikembalikan setelah unit dikembalikan sesuai kondisi.
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
