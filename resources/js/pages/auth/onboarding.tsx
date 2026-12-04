import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toStoreCode } from '@/lib/store-code';
import { store } from '@/routes/onboarding';

export default function Onboarding() {
    const [businessName, setBusinessName] = useState('');
    const storeCode = toStoreCode(businessName);

    return (
        <>
            <Head title="Buat toko" />

            <Form {...store.form()} className="flex flex-col gap-6">
                {({ processing, errors }) => (
                    <div className="grid gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="business_name">Nama usaha</Label>
                            <Input
                                id="business_name"
                                name="business_name"
                                required
                                autoFocus
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                autoComplete="organization"
                                placeholder="Rental Jaya"
                            />
                            <InputError message={errors.business_name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="store_code">Kode toko</Label>
                            <Input
                                id="store_code"
                                name="store_code"
                                required
                                readOnly
                                tabIndex={-1}
                                value={storeCode}
                                autoComplete="off"
                                placeholder="rental-jaya"
                                className="cursor-not-allowed bg-muted font-mono text-muted-foreground"
                            />
                            <p className="text-xs text-muted-foreground">
                                Dibuat otomatis dari nama usaha dan dipakai di
                                tautan booking pelanggan (3-30 karakter).
                            </p>
                            <InputError message={errors.store_code} />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="create-store-button"
                        >
                            {processing && <Spinner />}
                            Buat toko & mulai
                        </Button>
                    </div>
                )}
            </Form>
        </>
    );
}

Onboarding.layout = {
    title: 'Buat toko Anda',
    description: 'Satu langkah lagi sebelum masuk ke dasbor',
};
