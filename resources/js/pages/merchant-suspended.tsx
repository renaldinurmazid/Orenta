import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { logout } from '@/routes';

export default function MerchantSuspended({ status, billing }: { status: string; billing: boolean }) {
    return (
        <>
            <Head title="Toko tidak aktif" />
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Akun toko {status.toLowerCase()}</h1>
                <p className="max-w-md text-sm text-muted-foreground">{billing
                    ? 'Masa aktif toko sudah habis. Minta pemilik atau admin toko memperpanjang langganan.'
                    : 'Akses dasbor dan portal booking toko Anda sedang dinonaktifkan. Hubungi tim Orenta untuk mengaktifkannya kembali.'}</p>
                <Button variant="outline" onClick={() => router.post(logout.url())}>Keluar</Button>
            </div>
        </>
    );
}
