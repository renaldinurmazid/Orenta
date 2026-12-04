import { Form, Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { resend, store, update } from '@/routes/phone/verify';

type Props = {
    phone: string;
    resend_in: number;
    code_length: number;
    ttl_minutes: number;
};

export default function VerifyPhone({
    phone,
    resend_in,
    code_length,
    ttl_minutes,
}: Props) {
    const [wait, setWait] = useState(resend_in);
    const [changing, setChanging] = useState(false);

    // The server sends the remaining cooldown again after every resend.
    useEffect(() => setWait(resend_in), [resend_in]);

    useEffect(() => {
        if (wait <= 0) {
            return;
        }

        const timer = setTimeout(() => setWait((w) => w - 1), 1000);

        return () => clearTimeout(timer);
    }, [wait]);

    return (
        <>
            <Head title="Verifikasi nomor WhatsApp" />

            <p className="text-center text-sm text-muted-foreground">
                Kode {code_length} angka dikirim ke{' '}
                <span className="font-medium text-foreground">+{phone}</span>.
                Berlaku {ttl_minutes} menit.
            </p>

            <Form
                {...store.form()}
                resetOnSuccess={['code']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="code">Kode verifikasi</Label>
                            <Input
                                id="code"
                                name="code"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={code_length}
                                autoComplete="one-time-code"
                                autoFocus
                                required
                                placeholder={'0'.repeat(code_length)}
                                className="text-center text-lg tracking-[0.5em]"
                            />
                            <InputError message={errors.code} />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="verify-phone-button"
                        >
                            {processing && <Spinner />}
                            Verifikasi
                        </Button>
                    </div>
                )}
            </Form>

            <div className="flex flex-col items-center gap-3 text-sm">
                <Form {...resend.form()} options={{ preserveScroll: true }}>
                    {({ processing }) => (
                        <Button
                            type="submit"
                            variant="secondary"
                            disabled={processing || wait > 0}
                        >
                            {processing && <Spinner />}
                            {wait > 0
                                ? `Kirim ulang kode (${wait} dtk)`
                                : 'Kirim ulang kode'}
                        </Button>
                    )}
                </Form>

                {changing ? (
                    <Form
                        {...update.form()}
                        options={{ preserveScroll: true }}
                        onSuccess={() => setChanging(false)}
                        className="grid w-full gap-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <Label htmlFor="phone">
                                    Nomor WhatsApp yang benar
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    required
                                    placeholder="081234567890"
                                />
                                <InputError message={errors.phone} />
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Ganti nomor & kirim kode
                                </Button>
                            </>
                        )}
                    </Form>
                ) : (
                    <button
                        type="button"
                        className="text-muted-foreground underline underline-offset-4"
                        onClick={() => setChanging(true)}
                    >
                        Salah nomor? Ganti nomor WhatsApp
                    </button>
                )}

                <TextLink href={logout()} className="text-muted-foreground">
                    Keluar
                </TextLink>
            </div>
        </>
    );
}

VerifyPhone.layout = {
    title: 'Verifikasi nomor WhatsApp',
    description: 'Masukkan kode OTP yang kami kirim lewat WhatsApp',
};
