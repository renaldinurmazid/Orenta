import { Head, router, useForm } from '@inertiajs/react';
import { QrCode } from 'lucide-react';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatTime, rupiah } from '@/lib/format';
import { dashboard } from '@/routes';
import { index } from '@/routes/billing';
import { proof as proofRoute, store } from '@/routes/billing/invoices';
import { store as storeProof } from '@/routes/billing/invoices/proof';
import type { TimeValue } from '@/types/domain';
import type { SubscriptionInvoice } from '@/types/subscription';

type Props = {
    subscription: {
        status: 'trial' | 'active' | 'suspended' | 'inactive';
        locked: boolean;
        trial_ends_at: TimeValue | null;
        started_at: TimeValue | null;
        ends_at: TimeValue | null;
        can_subscribe: boolean;
    };
    price: number;
    invoice: SubscriptionInvoice | null;
    history: SubscriptionInvoice[];
    qris_url: string | null;
};

export default function Billing({ subscription, price, invoice, history, qris_url }: Props) {
    const [title, description] = summary(subscription);

    return (
        <>
            <Head title="Langganan" />
            <div className="flex flex-1 flex-col gap-4">
                <section className="panel flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                        <h1 className="font-semibold">{title}</h1>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-semibold">{rupiah(price)}</p>
                        <p className="text-xs text-muted-foreground">per bulan</p>
                    </div>
                    {subscription.can_subscribe && (
                        <Button className="w-full sm:w-auto" onClick={() => router.post(store.url(), {}, { preserveScroll: true })}>
                            Berlangganan sekarang
                        </Button>
                    )}
                </section>

                {invoice && <OpenInvoice key={invoice.id} invoice={invoice} qrisUrl={qris_url} />}

                <section className="panel overflow-hidden">
                    <h2 className="border-b px-5 py-4 font-semibold">Riwayat pembayaran</h2>
                    {history.length === 0 ? (
                        <p className="p-8 text-center text-sm text-muted-foreground">Belum ada pembayaran.</p>
                    ) : (
                        <ul className="divide-y text-sm">
                            {history.map((i) => (
                                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                                    <div>
                                        <p className="font-mono">{i.number}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Periode {formatTime(i.period_start, 'date')} – {formatTime(i.period_end, 'date')}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-medium">{rupiah(i.amount)}</span>
                                        <StatusBadge status="approved" label={i.status_label} />
                                        {i.has_proof && (
                                            <a href={proofRoute.url(i.id)} target="_blank" rel="noreferrer" className="text-primary underline">
                                                Bukti
                                            </a>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

function summary(s: Props['subscription']): [string, string] {
    if (s.locked) {
        return [
            'Akun toko ditangguhkan',
            'Masa aktif sudah habis. Dasbor dan portal booking terbuka kembali setelah pembayaran diverifikasi.',
        ];
    }

    if (s.status === 'trial') {
        return ['Masa uji coba gratis', `Berlaku sampai ${formatTime(s.trial_ends_at, 'date')}. Jika berlangganan sekarang, sisa masa uji coba tidak hangus.`];
    }

    if (s.ends_at) {
        return ['Langganan aktif', `Aktif sampai ${formatTime(s.ends_at, 'date')}. Berlangganan sejak ${formatTime(s.started_at, 'date')}.`];
    }

    return ['Akun aktif', 'Toko Anda tidak memiliki batas masa aktif.'];
}

function OpenInvoice({ invoice, qrisUrl }: { invoice: SubscriptionInvoice; qrisUrl: string | null }) {
    const form = useForm({ proof: null as File | null });

    return (
        <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                <div>
                    <h2 className="font-semibold">Tagihan {invoice.number}</h2>
                    <p className="text-sm text-muted-foreground">Jatuh tempo {formatTime(invoice.due_at, 'date')}</p>
                </div>
                <StatusBadge status={invoice.status === 'pending' ? 'pending' : 'awaiting_payment'} label={invoice.status_label} />
            </div>

            <div className="grid gap-6 p-5 md:grid-cols-[18rem_1fr]">
                <div className="flex flex-col items-center gap-2">
                    {qrisUrl ? (
                        <>
                            <img src={qrisUrl} alt="QRIS pembayaran langganan Orenta" className="w-full max-w-72 rounded-xl border bg-white p-2" />
                            <a href={qrisUrl} download className="text-sm text-primary underline">
                                Unduh QRIS
                            </a>
                        </>
                    ) : (
                        <div className="flex aspect-square w-full max-w-72 flex-col items-center justify-center gap-2 rounded-xl border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
                            <QrCode className="size-8" />
                            QRIS belum tersedia. Hubungi tim Orenta.
                        </div>
                    )}
                </div>

                <div className="grid content-start gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Total yang dibayar</p>
                        <p className="text-3xl font-semibold">{rupiah(invoice.amount)}</p>
                    </div>

                    {invoice.rejection_note && (
                        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
                            Bukti sebelumnya ditolak: {invoice.rejection_note}
                        </p>
                    )}

                    {invoice.status === 'pending' ? (
                        <p className="text-sm text-muted-foreground">
                            Bukti terkirim pada {formatTime(invoice.submitted_at)} dan sedang diverifikasi secara manual.{' '}
                            <a href={proofRoute.url(invoice.id)} target="_blank" rel="noreferrer" className="text-primary underline">
                                Lihat bukti
                            </a>
                        </p>
                    ) : (
                        <form
                            className="grid gap-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.post(storeProof.url(invoice.id), { preserveScroll: true });
                            }}
                        >
                            <ol className="list-decimal pl-5 text-sm text-muted-foreground">
                                <li>Pindai QRIS dengan aplikasi bank atau e-wallet.</li>
                                <li>Bayar sesuai total tagihan.</li>
                                <li>Unggah bukti pembayaran di bawah ini.</li>
                            </ol>
                            <div className="grid gap-2">
                                <Label htmlFor="proof">Bukti pembayaran (JPG, PNG, atau PDF, maks 5 MB)</Label>
                                <Input
                                    id="proof"
                                    type="file"
                                    required
                                    accept="image/jpeg,image/png,application/pdf"
                                    className="max-w-sm"
                                    onChange={(e) => form.setData('proof', e.target.files?.[0] ?? null)}
                                />
                                <InputError message={form.errors.proof} />
                            </div>
                            <div>
                                <Button type="submit" disabled={form.processing || !qrisUrl}>
                                    Kirim bukti pembayaran
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}

Billing.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Langganan', href: index() }] };
