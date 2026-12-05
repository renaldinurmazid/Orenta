import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatTime, rupiah } from '@/lib/format';
import { dashboard } from '@/routes';
import { index } from '@/routes/billing';
import { pay, refresh, store } from '@/routes/billing/invoices';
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
};

export default function Billing({ subscription, price, invoice, history }: Props) {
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

                {invoice && <OpenInvoice key={invoice.id} invoice={invoice} />}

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

function OpenInvoice({ invoice }: { invoice: SubscriptionInvoice }) {
    const { errors } = usePage<{ errors: { payment?: string } }>().props;
    const [busy, setBusy] = useState(false);
    const payment = invoice.payment;
    const send = (url: string) => router.post(url, {}, { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) });

    return (
        <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                <div>
                    <h2 className="font-semibold">Tagihan {invoice.number}</h2>
                    <p className="text-sm text-muted-foreground">Jatuh tempo {formatTime(invoice.due_at, 'date')}</p>
                </div>
                <StatusBadge status="awaiting_payment" label={invoice.status_label} />
            </div>

            <div className="grid gap-4 p-5">
                <div>
                    <p className="text-sm text-muted-foreground">Total yang dibayar</p>
                    <p className="text-3xl font-semibold">{rupiah(invoice.amount)}</p>
                </div>

                <p className="text-sm text-muted-foreground">
                    Pembayaran diproses oleh Midtrans. Masa aktif diperpanjang otomatis begitu pembayaran berhasil.
                </p>

                {payment && (
                    <p className="text-sm">
                        Percobaan terakhir: <span className="font-medium">{payment.status_label}</span>
                        {payment.status === 'pending' && ` (berlaku sampai ${formatTime(payment.expires_at)})`}
                    </p>
                )}

                <InputError message={errors.payment} />

                <div className="flex flex-wrap gap-2">
                    <Button disabled={busy} onClick={() => send(pay.url(invoice.id))}>
                        {payment?.status === 'pending' ? 'Lanjutkan pembayaran' : 'Bayar sekarang'}
                    </Button>
                    {payment && (
                        <Button variant="outline" disabled={busy} onClick={() => send(refresh.url(invoice.id))}>
                            Cek status pembayaran
                        </Button>
                    )}
                </div>
            </div>
        </section>
    );
}

Billing.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Langganan', href: index() }] };
