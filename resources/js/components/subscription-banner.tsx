import { Link, usePage } from '@inertiajs/react';
import { index } from '@/routes/billing';
import type { MerchantShared } from '@/types/domain';

/** Reminds the owner/admin about the trial running out or an invoice waiting. */
export function SubscriptionBanner() {
    const { props, url } = usePage<{ merchant?: MerchantShared }>();
    const subscription = props.merchant?.subscription;

    if (!subscription || props.merchant?.locked || url.startsWith('/billing')) {
        return null;
    }

    const { status, days_left, invoice_status } = subscription;
    const left = days_left === 0 ? 'hari ini' : `${days_left} hari lagi`;
    let message: string | null = null;

    if (invoice_status === 'pending') {
        message = 'Bukti pembayaran langganan sedang diverifikasi.';
    } else if (status === 'trial') {
        message = `Masa uji coba berakhir ${left}.`;
    } else if (invoice_status === 'unpaid') {
        message = `Tagihan langganan belum dibayar. Masa aktif berakhir ${left}.`;
    }

    if (message === null) {
        return null;
    }

    return (
        <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:mx-6 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
            <span>{message}</span>
            <Link href={index()} className="font-semibold underline">
                Lihat langganan
            </Link>
        </div>
    );
}
