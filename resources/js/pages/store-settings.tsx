import { Head, useForm } from '@inertiajs/react';
import { ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toStoreCode } from '@/lib/store-code';
import { dashboard } from '@/routes';
import { edit, update } from '@/routes/store';

type Props = {
    tenant: {
        name: string; store_code: string; contact_phone: string | null; whatsapp_number: string | null; address: string | null;
        timezone: string; hold_minutes: number; payment_deadline_minutes: number; dp_percent: number | null; kyc_required: boolean;
        payment_instructions: string | null; rental_terms: string | null; portal_url: string; has_fonnte_token: boolean; logo_url: string | null;
    };
    timezones: string[];
};

export default function StoreSettings({ tenant, timezones }: Props) {
    const form = useForm({
        name: tenant.name,
        contact_phone: tenant.contact_phone ?? '',
        whatsapp_number: tenant.whatsapp_number ?? '',
        address: tenant.address ?? '',
        timezone: tenant.timezone,
        hold_minutes: tenant.hold_minutes,
        payment_deadline_minutes: tenant.payment_deadline_minutes,
        dp_percent: tenant.dp_percent ?? ('' as number | ''),
        kyc_required: tenant.kyc_required,
        payment_instructions: tenant.payment_instructions ?? '',
        rental_terms: tenant.rental_terms ?? '',
        fonnte_token: '',
        clear_fonnte_token: false,
        logo: null as File | null,
        remove_logo: false,
    });

    // Preview of the file picked but not saved yet; `inputKey` empties the file input after saving.
    const [preview, setPreview] = useState<string | null>(null);
    const [inputKey, setInputKey] = useState(0);

    useEffect(() => {
        if (!form.data.logo) {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(form.data.logo);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [form.data.logo]);

    const shownLogo = form.data.remove_logo ? null : (preview ?? tenant.logo_url);

    // The code follows the name, so show what saving would turn it into.
    const nextCode = form.data.name === tenant.name ? tenant.store_code : toStoreCode(form.data.name);
    const codeChanges = nextCode !== tenant.store_code;
    const nextPortalUrl = tenant.portal_url.replace(`store=${tenant.store_code}`, `store=${nextCode}`);

    return (
        <>
            <Head title="Pengaturan toko" />
            <div className="flex flex-1 flex-col gap-4">
                <form
                    className="grid gap-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.transform((d) => ({ ...d, dp_percent: d.dp_percent === '' ? null : d.dp_percent }));
                        form.put(update.url(), { preserveScroll: true, onSuccess: () => { form.reset('fonnte_token', 'clear_fonnte_token', 'logo', 'remove_logo'); setInputKey((k) => k + 1); } });
                    }}
                >
                    <Section title="Profil toko" description="Informasi publik yang tampil di portal booking dan kontak WhatsApp.">
                        <div className="rounded-lg border bg-muted/30 p-4 text-sm">
                            <p className="text-muted-foreground">Kode toko (dibuat otomatis dari nama bisnis)</p>
                            <p className="font-mono text-base font-semibold">{nextCode || '-'}</p>
                            <p className="mt-1 text-xs break-all text-muted-foreground">{nextPortalUrl}</p>
                            {codeChanges && (
                                <p role="status" className="mt-2 text-xs text-muted-foreground">
                                    Setelah disimpan, tautan portal ikut berubah. Tautan lama (kode: {tenant.store_code}) yang sudah dibagikan otomatis dialihkan ke tautan baru.
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted text-muted-foreground">
                                {shownLogo ? <img src={shownLogo} alt={`Logo ${tenant.name}`} className="size-full object-cover" /> : <ImagePlus className="size-7" />}
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="logo">Logo toko</Label>
                                <Input
                                    key={inputKey}
                                    id="logo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="max-w-xs"
                                    onChange={(e) => { form.setData((d) => ({ ...d, logo: e.target.files?.[0] ?? null, remove_logo: false })); }}
                                />
                                <p className="text-xs text-muted-foreground">JPG, PNG, atau WebP, maks 2 MB. Tampil di header portal booking; paling bagus berbentuk persegi.</p>
                                <InputError message={form.errors.logo} />
                                {tenant.logo_url && !form.data.logo && (
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="remove_logo" checked={form.data.remove_logo} onCheckedChange={(v) => form.setData('remove_logo', v === true)} />
                                        <Label htmlFor="remove_logo">Hapus logo</Label>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Field label="Nama bisnis" error={form.errors.name}>
                                <Input required value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            </Field>
                            <Field label="Telepon kontak" error={form.errors.contact_phone}>
                                <Input value={form.data.contact_phone} onChange={(e) => form.setData('contact_phone', e.target.value)} />
                            </Field>
                            <Field label="Nomor WhatsApp CS (format 628xxx)" error={form.errors.whatsapp_number}>
                                <Input value={form.data.whatsapp_number} onChange={(e) => form.setData('whatsapp_number', e.target.value)} />
                            </Field>
                        </div>
                        <Field label="Alamat" error={form.errors.address}>
                            <Textarea value={form.data.address} onChange={(e) => form.setData('address', e.target.value)} />
                        </Field>
                    </Section>

                    <Section title="Checkout & pembayaran" description="Aturan penahanan unit, batas pembayaran, dan verifikasi pelanggan.">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Field label="Zona waktu" error={form.errors.timezone}>
                                <NativeSelect value={form.data.timezone} onChange={(e) => form.setData('timezone', e.target.value)}>
                                    {timezones.map((t) => <option key={t} value={t}>{t}</option>)}
                                </NativeSelect>
                            </Field>
                            <Field label="Durasi penahanan unit saat checkout (menit)" error={form.errors.hold_minutes}>
                                <Input type="number" min={5} max={120} value={form.data.hold_minutes} onChange={(e) => form.setData('hold_minutes', Number(e.target.value))} />
                            </Field>
                            <Field label="Batas waktu pembayaran (menit)" error={form.errors.payment_deadline_minutes}>
                                <Input type="number" min={15} value={form.data.payment_deadline_minutes} onChange={(e) => form.setData('payment_deadline_minutes', Number(e.target.value))} />
                            </Field>
                            <Field label="Uang muka / DP (%) — kosongkan untuk bayar penuh" error={form.errors.dp_percent}>
                                <Input type="number" min={1} max={99} value={form.data.dp_percent} onChange={(e) => form.setData('dp_percent', e.target.value === '' ? '' : Number(e.target.value))} />
                            </Field>
                        </div>

                        <div className="flex items-center gap-3">
                            <Checkbox id="kyc_required" checked={form.data.kyc_required} onCheckedChange={(v) => form.setData('kyc_required', v === true)} />
                            <Label htmlFor="kyc_required">Wajibkan verifikasi KTP, SIM A, dan selfie sebelum booking terkonfirmasi</Label>
                        </div>

                        <Field label="Instruksi pembayaran (rekening / QRIS)" error={form.errors.payment_instructions}>
                            <Textarea rows={4} value={form.data.payment_instructions} onChange={(e) => form.setData('payment_instructions', e.target.value)} />
                        </Field>
                    </Section>

                    {/* <Section title="Notifikasi WhatsApp" description="Pesan otomatis ke pelanggan dikirim lewat Fonnte.">
                        <Field label="Token Fonnte (kosongkan untuk memakai token platform)" error={form.errors.fonnte_token}>
                            <Input
                                type="password"
                                autoComplete="off"
                                className="lg:max-w-xl"
                                placeholder={tenant.has_fonnte_token ? 'Token tersimpan — isi untuk mengganti' : 'Token perangkat WhatsApp dari fonnte.com'}
                                value={form.data.fonnte_token}
                                onChange={(e) => form.setData('fonnte_token', e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Pesan WhatsApp otomatis dikirim dari nomor yang terhubung ke token ini. Token disimpan terenkripsi dan tidak pernah ditampilkan kembali.</p>
                            {tenant.has_fonnte_token && (
                                <div className="flex items-center gap-2">
                                    <Checkbox id="clear_fonnte_token" checked={form.data.clear_fonnte_token} onCheckedChange={(v) => form.setData('clear_fonnte_token', v === true)} />
                                    <Label htmlFor="clear_fonnte_token">Hapus token tersimpan</Label>
                                </div>
                            )}
                        </Field>
                    </Section> */}

                    <Section title="Syarat sewa" description="Ditampilkan kepada pelanggan saat checkout dan perlu mereka setujui.">
                        <Field label="Syarat sewa, kebijakan BBM, batas wilayah & pembatalan" error={form.errors.rental_terms}>
                            <Textarea rows={6} value={form.data.rental_terms} onChange={(e) => form.setData('rental_terms', e.target.value)} />
                        </Field>
                    </Section>

                    <div>
                        <Button type="submit" disabled={form.processing}>Simpan</Button>
                    </div>
                </form>
            </div>
        </>
    );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className="panel overflow-hidden">
            <div className="border-b px-4 py-4 sm:px-5">
                <h2 className="font-semibold">{title}</h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <div className="grid gap-4 p-4 sm:p-5">{children}</div>
        </section>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

StoreSettings.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Pengaturan Toko', href: edit() }] };
