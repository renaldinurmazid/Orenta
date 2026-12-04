import { Copy, Download, Landmark, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';

export type PublicPaymentMethod = {
    id: number;
    type: 'bank_transfer' | 'qris';
    type_label: string;
    name: string;
    account_number: string | null;
    account_name: string | null;
    qr_url: string | null;
    notes: string | null;
};

/** The merchant's accounts and QR codes, as shown to a customer who has to pay. */
export function PaymentMethodList({ methods }: { methods: PublicPaymentMethod[] }) {
    const [, copy] = useClipboard();

    const copyNumber = async (number: string) => {
        if (await copy(number.replace(/\D/g, ''))) {
            toast.success('Nomor rekening disalin');
        }
    };

    return (
        <ul className="grid gap-3">
            {methods.map((m) => (
                <li key={m.id} className="rounded-xl border bg-background p-4 text-sm">
                    <div className="flex items-center gap-2 font-semibold">
                        {m.type === 'qris' ? <QrCode className="size-4 text-primary" /> : <Landmark className="size-4 text-primary" />}
                        {m.name}
                    </div>

                    {m.type === 'bank_transfer' ? (
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-lg font-bold tracking-wide">{m.account_number}</p>
                                <p className="text-xs text-muted-foreground">a.n. {m.account_name}</p>
                            </div>
                            {m.account_number && (
                                <Button type="button" size="sm" variant="outline" className="shrink-0 print:hidden" onClick={() => copyNumber(m.account_number!)}>
                                    <Copy /> Salin
                                </Button>
                            )}
                        </div>
                    ) : (
                        m.qr_url && (
                            <div className="mt-3 grid justify-items-center gap-2">
                                <img src={m.qr_url} alt={`QRIS ${m.name}`} className="w-full max-w-56 rounded-lg border bg-white p-2" />
                                <Button asChild type="button" size="sm" variant="outline" className="print:hidden">
                                    <a href={m.qr_url} download>
                                        <Download /> Simpan gambar
                                    </a>
                                </Button>
                            </div>
                        )
                    )}

                    {m.notes && <p className="mt-2 text-xs text-muted-foreground">{m.notes}</p>}
                </li>
            ))}
        </ul>
    );
}
