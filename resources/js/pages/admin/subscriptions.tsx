import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Pagination } from '@/components/pagination';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatTime, rupiah } from '@/lib/format';
import { approve, index, proof, qris, reject } from '@/routes/admin/subscriptions';
import { remind } from '@/routes/admin/tenants';
import type { Paginated } from '@/types/domain';
import type { SubscriptionInvoice } from '@/types/subscription';

type Invoice = SubscriptionInvoice & { store: { id: number; name: string; store_code: string } };

const tone = { unpaid: 'awaiting_payment', pending: 'pending', paid: 'approved' };

export default function Subscriptions({ invoices, qris_url }: { invoices: Paginated<Invoice>; qris_url: string | null }) {
    return (
        <>
            <Head title="Langganan" />
            <div className="flex flex-1 flex-col gap-4">
                <QrisForm url={qris_url} />

                <div className="panel overflow-x-auto">
                    <div className="border-b px-5 py-4">
                        <h1 className="font-semibold">Tagihan langganan</h1>
                        <p className="text-sm text-muted-foreground">Cocokkan bukti dengan mutasi QRIS sebelum menyetujui. Yang menunggu verifikasi tampil paling atas.</p>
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
    const [rejecting, setRejecting] = useState(false);
    const form = useForm({ note: '' });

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
                <StatusBadge status={tone[invoice.status]} label={invoice.status_label} />
                {invoice.rejection_note && invoice.status === 'unpaid' && <p className="mt-1 text-xs text-muted-foreground">Ditolak: {invoice.rejection_note}</p>}
            </td>
            <td className="p-3">
                <div className="flex flex-wrap items-center gap-2">
                    {invoice.has_proof && (
                        <Button asChild size="sm" variant="outline">
                            <a href={proof.url(invoice.id)} target="_blank" rel="noreferrer">Lihat bukti</a>
                        </Button>
                    )}
                    {invoice.status === 'unpaid' && (
                        <Button size="sm" variant="outline" onClick={() => router.post(remind.url(invoice.store.id), {}, { preserveScroll: true })}>
                            Kirim pengingat
                        </Button>
                    )}
                    {invoice.status === 'pending' && (
                        <>
                            <Button
                                size="sm"
                                onClick={() =>
                                    confirm(`Setujui pembayaran ${rupiah(invoice.amount)} dari ${invoice.store.name}?`) &&
                                    router.post(approve.url(invoice.id), {}, { preserveScroll: true })
                                }
                            >
                                Setujui
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => setRejecting((v) => !v)}>Tolak</Button>
                        </>
                    )}
                </div>
                {rejecting && invoice.status === 'pending' && (
                    <form
                        className="mt-2 grid gap-1"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post(reject.url(invoice.id), { preserveScroll: true, onSuccess: () => setRejecting(false) });
                        }}
                    >
                        <div className="flex gap-2">
                            <Input required className="h-8 w-56" placeholder="Alasan penolakan" aria-label="Alasan penolakan" value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} />
                            <Button type="submit" size="sm" variant="destructive" disabled={form.processing}>Kirim</Button>
                        </div>
                        <InputError message={form.errors.note} />
                    </form>
                )}
            </td>
        </tr>
    );
}

function QrisForm({ url }: { url: string | null }) {
    const form = useForm({ qris: null as File | null });
    const [inputKey, setInputKey] = useState(0);

    return (
        <form
            className="panel flex flex-wrap items-center gap-4 p-5"
            onSubmit={(e) => {
                e.preventDefault();
                form.post(qris.url(), { preserveScroll: true, onSuccess: () => { form.reset(); setInputKey((k) => k + 1); } });
            }}
        >
            {url && <img src={url} alt="QRIS langganan saat ini" className="size-28 rounded-lg border bg-white object-contain p-1" />}
            <div className="grid gap-2">
                <Label htmlFor="qris">QRIS pembayaran langganan</Label>
                <Input key={inputKey} id="qris" type="file" required accept="image/jpeg,image/png,image/webp" className="max-w-xs" onChange={(e) => form.setData('qris', e.target.files?.[0] ?? null)} />
                <p className="text-xs text-muted-foreground">
                    {url ? 'Unggah gambar baru untuk mengganti.' : 'Belum ada QRIS. Merchant belum bisa membayar sebelum gambar diunggah.'}
                </p>
                <InputError message={form.errors.qris} />
            </div>
            <Button type="submit" disabled={form.processing}>Simpan QRIS</Button>
        </form>
    );
}

Subscriptions.layout = { breadcrumbs: [{ title: 'Langganan', href: index() }] };
