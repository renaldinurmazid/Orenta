import { Head, Link } from '@inertiajs/react';
import { ArrowRight, SearchX, StoreIcon } from 'lucide-react';
import { HeroRings, pillButton, SheetHandle } from '@/components/portal-ui';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

type Props = {
    reason: 'missing' | 'not_found' | 'inactive';
    code: string | null;
};

const messages = {
    missing: {
        title: 'Kode toko belum diisi',
        body: 'Tautan portal harus menyertakan kode toko, misalnya /booking?store=rental-jaya. Minta tautan yang benar dari rental yang Anda tuju.',
    },
    not_found: {
        title: 'Toko tidak ditemukan',
        body: 'Kode toko tidak dikenali. Periksa kembali penulisannya atau minta tautan terbaru dari rental yang Anda tuju.',
    },
    inactive: {
        title: 'Toko sedang tidak aktif',
        body: 'Portal booking toko ini sedang tidak dapat diakses. Silakan hubungi pihak rental secara langsung.',
    },
};

export default function StoreError({ reason, code }: Props) {
    const message = messages[reason];

    return (
        <>
            <Head title={message.title} />
            <div className="booking-theme min-h-screen bg-muted text-foreground">
                <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-page sm:border-x">
                    <div className="relative overflow-hidden bg-linear-to-br from-brand-light to-brand-deep">
                        <HeroRings />
                        <div
                            aria-hidden
                            className="relative mx-auto mt-14 mb-10 flex size-52 items-center justify-center rounded-full bg-white/6"
                        >
                            <span className="absolute size-36 rounded-full bg-white/10" />
                            <span className="relative flex size-27 items-center justify-center rounded-[2.375rem] bg-lime text-ink">
                                <StoreIcon className="size-13" />
                            </span>
                            <span className="absolute right-0 bottom-3 flex size-12 items-center justify-center rounded-[1.125rem] bg-white text-[#4b26d1]">
                                <SearchX className="size-5.5" />
                            </span>
                        </div>
                        <div className="relative flex h-8 items-center justify-center rounded-t-[2rem] bg-page">
                            <SheetHandle />
                        </div>
                    </div>

                    <div className="flex flex-1 flex-col items-center gap-3.5 px-8 pt-5 pb-8 text-center">
                        <span className="rounded-full bg-soft px-3 py-1 text-xs font-medium text-brand">
                            {code ? `Kode toko: ${code}` : 'Orenta'}
                        </span>
                        <h1 className="text-[1.4rem] font-bold tracking-tight">
                            {message.title}
                        </h1>
                        <p className="max-w-sm text-xs leading-relaxed break-words text-muted-foreground">
                            {message.body}
                        </p>
                    </div>

                    <div className="grid gap-3.5 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
                        <Button asChild className={cn(pillButton, 'w-full')}>
                            <Link href={home()}>
                                Kembali ke halaman utama <ArrowRight />
                            </Link>
                        </Button>
                        <p className="text-[11px] font-medium text-muted-foreground">
                            Didukung oleh Orenta
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
