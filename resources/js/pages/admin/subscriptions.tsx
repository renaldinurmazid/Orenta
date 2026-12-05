import { Head, router } from '@inertiajs/react';
import { Pagination } from '@/components/pagination';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatTime, rupiah } from '@/lib/format';
import { index, refresh } from '@/routes/admin/subscriptions';
import { remind } from '@/routes/admin/tenants';
import type { Paginated } from '@/types/domain';
import type { SubscriptionInvoice } from '@/types/subscription';

type Invoice = SubscriptionInvoice & { store: { id: number; name: string; store_code: string } };

type Props = {
    invoices: Paginated<Invoice>;
    attention: { order_id: string; amount: number; status_label: string; store: string }[];
    midtrans: { configured: boolean; production: boolean };
};

export default function Subscriptions({ invoices, attention, midtrans }: Props) {
    return (
        <>
            <Head title="Langganan" />
            <div className="flex flex-1 flex-col gap-4">
                {!midtrans.configured && (
                    <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
                        MIDTRANS_SERVER_KEY belum diisi, sehingga merchant tidak bisa membayar.
                    </p>
                )}

                {attention.length > 0 && (
                    <div className="panel overflow-hidden">
                        <div className="border-b px-5 py-4">
                            <h2 className="font-semibold">Perlu ditindaklanjuti</h2>
                            <p className="text-sm text-muted-foreground">Pembayaran ganda perlu dikembalikan lewat dashboard Midtrans. Pengembalian dana tidak mencabut masa aktif secara otomatis.</p>
                        </div>
                        <ul className="divide-y text-sm">
                            {attention.map((a) => (
                                <li key={a.order_id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
                                    <span>{a.store} · <span className="font-mono">{a.order_id}</span></span>
                                    <span>{rupiah(a.amount)} · {a.status_label}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="panel overflow-x-auto">
                    <div className="border-b px-5 py-4">
                        <h1 className="font-semibold">Tagihan langganan</h1>
                        <p className="text-sm text-muted-foreground">
                            Pembayaran dikonfirmasi otomatis oleh Midtrans ({midtrans.production ? 'produksi' : 'sandbox'}). Yang belum dibayar tampil paling atas.
                        </p>
                    </div>
                    {invoices.data.length === 0 ? (
                        <p className="p-10 text-center text-sm text-muted-foreground">Belum ada tagihan.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="p-3 font-medium">Toko</th>
                                    <th className="p-3 font-medium">Tagihan</th>
                                    <th className="p-3 font-medium">Jatuh tempo</th>
                                    <th className="p-3 font-medium">Status</th>
                                    <th className="p-3 font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {invoices.data.map((i) => <Row key={i.id} invoice={i} />)}
                            </tbody>
                        </table>
                    )}
                </div>
                <Pagination page={invoices} />
            </div>
        </>
    );
}

function Row({ invoice }: { invoice: Invoice }) {
    const payment = invoice.payment;

    return (
        <tr className="align-top">
            <td className="p-3">
                <p className="font-medium">{invoice.store.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{invoice.store.store_code}</p>
            </td>
            <td className="p-3">
                <p>{rupiah(invoice.amount)}</p>
                <p className="font-mono text-xs text-muted-foreground">{invoice.number}</p>
            </td>
            <td className="p-3">
                <p>{formatTime(invoice.due_at, 'date')}</p>
                {invoice.period_end && <p className="text-xs text-muted-foreground">Aktif s.d. {formatTime(invoice.period_end, 'date')}</p>}
            </td>
            <td className="p-3">
                <StatusBadge status={invoice.status === 'paid' ? 'approved' : 'awaiting_payment'} label={invoice.status_label} />
                {payment && (
                    <p className="mt-1 text-xs text-muted-foreground">
                        {payment.status_label}
                        {payment.type && ` · ${payment.type}`}
                        <br />
                        <span className="font-mono">{payment.order_id}</span>
                    </p>
                )}
            </td>
            <td className="p-3">
                <div className="flex flex-wrap items-center gap-2">
                    {payment && (
                        <Button size="sm" variant="outline" onClick={() => router.post(refresh.url(invoice.id), {}, { preserveScroll: true })}>
                            Cek status
                        </Button>
                    )}
                    {invoice.status === 'unpaid' && (
                        <Button size="sm" variant="outline" onClick={() => router.post(remind.url(invoice.store.id), {}, { preserveScroll: true })}>
                            Kirim pengingat
                        </Button>
                    )}
                </div>
            </td>
        </tr>
    );
}

Subscriptions.layout = { breadcrumbs: [{ title: 'Langganan', href: index() }] };
