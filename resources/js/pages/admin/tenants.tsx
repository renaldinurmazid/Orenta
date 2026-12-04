import { Head, router } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { NativeSelect } from '@/components/native-select';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatTime } from '@/lib/format';
import { index, remind, update } from '@/routes/admin/tenants';
import type { Paginated, TimeValue } from '@/types/domain';

type Tenant = {
    id: number; name: string; store_code: string; status: string; created_at: string; billing: boolean; ends_at: TimeValue | null; can_remind: boolean; last_reminder: { at: TimeValue; status: string; error: string | null } | null;
    owner: { name: string; email: string | null; phone: string | null } | null; vehicles: number; bookings: number; portal_url: string;
};

export default function Tenants({ tenants, statuses }: { tenants: Paginated<Tenant>; statuses: { value: string; label: string }[] }) {
    return (
        <>
            <Head title="Tenant" />
            <div className="flex flex-1 flex-col gap-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Tenant</h1>
                    <p className="text-sm text-muted-foreground">Kelola status dan kode toko. Jika kode toko diubah, tautan portal lama otomatis dialihkan ke kode baru.</p>
                </div>
                <div className="panel overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                            <tr><th className="p-3 font-medium">Bisnis</th><th className="p-3 font-medium">Kode toko</th><th className="p-3 font-medium">Owner</th><th className="p-3 font-medium">Unit / booking</th><th className="p-3 font-medium">Status</th></tr>
                        </thead>
                        <tbody className="divide-y">
                            {tenants.data.map((t) => <Row key={t.id} tenant={t} statuses={statuses} />)}
                        </tbody>
                    </table>
                </div>
                <Pagination page={tenants} />
            </div>
        </>
    );
}

function Row({ tenant, statuses }: { tenant: Tenant; statuses: { value: string; label: string }[] }) {
    const [code, setCode] = useState(tenant.store_code);
    const [status, setStatus] = useState(tenant.status);
    const dirty = code !== tenant.store_code || status !== tenant.status;

    return (
        <tr>
            <td className="p-3 font-medium">{tenant.name}</td>
            <td className="p-3">
                <div className="flex items-center gap-1">
                    <Input className="h-8 w-40 font-mono" value={code} onChange={(e) => setCode(e.target.value.toLowerCase())} aria-label="Kode toko" />
                    <Button asChild size="icon" variant="ghost" className="size-8"><a href={tenant.portal_url} target="_blank" rel="noreferrer" aria-label="Buka portal"><ExternalLink /></a></Button>
                </div>
            </td>
            <td className="p-3 text-xs">{tenant.owner ? <>{tenant.owner.name}<br /><span className="text-muted-foreground">{tenant.owner.phone ?? tenant.owner.email}</span></> : '-'}</td>
            <td className="p-3">{tenant.vehicles} / {tenant.bookings}</td>
            <td className="p-3">
                <div className="flex items-center gap-2">
                    <NativeSelect className="h-8 w-36" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
                        {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </NativeSelect>
                    {dirty && <Button size="sm" onClick={() => router.patch(update.url(tenant.id), { status, store_code: code }, { preserveScroll: true, onSuccess: (page) => setStatus((page.props.tenants as Paginated<Tenant>).data.find((t) => t.id === tenant.id)?.status ?? status) })}>Simpan</Button>}
                </div>
                {tenant.ends_at && <p className="mt-1 text-xs text-muted-foreground">Aktif sampai {formatTime(tenant.ends_at, 'date')}</p>}
                {tenant.billing && <p className="mt-1 text-xs text-destructive">Menunggu pembayaran langganan</p>}
                {tenant.can_remind && (
                    <Button size="sm" variant="outline" className="mt-2" onClick={() => router.post(remind.url(tenant.id), {}, { preserveScroll: true })}>
                        Kirim pengingat
                    </Button>
                )}
                {tenant.last_reminder && (
                    <p className="mt-1 text-xs text-muted-foreground" title={tenant.last_reminder.error ?? undefined}>
                        Pengingat terakhir {formatTime(tenant.last_reminder.at)} · {tenant.last_reminder.status}
                    </p>
                )}
            </td>
        </tr>
    );
}

Tenants.layout = { breadcrumbs: [{ title: 'Tenant', href: index() }] };
