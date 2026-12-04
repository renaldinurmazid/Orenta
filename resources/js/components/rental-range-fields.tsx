import { CalendarDays, Clock } from 'lucide-react';
import { controlClass, FieldShell, StepButton } from '@/components/portal-ui';
import { cn } from '@/lib/utils';

/**
 * Rental period as the customer enters it: pickup date, pickup time (30-minute
 * steps) and number of days. The backend still receives `start_at`/`end_at`,
 * built by {@link rangeToQuery}.
 */
export type RentalRange = {
    date: string;
    time: string;
    days: string;
};

const pad = (n: number) => String(n).padStart(2, '0');

/** 00:00, 00:30 … 23:30 */
export const TIME_SLOTS: string[] = Array.from({ length: 48 }, (_, i) => {
    return `${pad(Math.floor(i / 2))}:${i % 2 === 0 ? '00' : '30'}`;
});

/** Rounds "HH:mm" down to the previous 30-minute slot. */
function floorToSlot(time: string): string {
    const [h, m] = time.split(':').map(Number);

    if (Number.isNaN(h) || Number.isNaN(m)) {
        return '';
    }

    return `${pad(h)}:${m >= 30 ? '30' : '00'}`;
}

/** Builds the form state from the `start_at` filter and the server-computed day count. */
export function rangeFromFilters(
    startAt: string | undefined,
    days: number | null | undefined,
): RentalRange {
    if (!startAt) {
        return { date: '', time: '', days: '' };
    }

    const [date, time = ''] = startAt.split('T');

    return {
        date,
        time: floorToSlot(time),
        days: days ? String(days) : '',
    };
}

const toLocalString = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** `start_at` / `end_at` (local, `YYYY-MM-DDTHH:mm`) for the portal query string. */
export function rangeToQuery(range: RentalRange): {
    start_at?: string;
    end_at?: string;
} {
    // The stepper shows "1 hari" while untouched, so an empty value means 1.
    const days = Number(range.days || 1);

    if (!range.date || !range.time || !Number.isFinite(days) || days < 1) {
        return {};
    }

    const start = new Date(`${range.date}T${range.time}`);
    const end = new Date(start);
    end.setDate(end.getDate() + Math.floor(days));

    return {
        start_at: `${range.date}T${range.time}`,
        end_at: toLocalString(end),
    };
}

const MAX_DAYS = 90;

export function RentalRangeFields({
    value,
    onChange,
    idPrefix = '',
    required = true,
}: {
    value: RentalRange;
    onChange: (next: RentalRange) => void;
    idPrefix?: string;
    required?: boolean;
}) {
    const set = (key: keyof RentalRange, v: string) =>
        onChange({ ...value, [key]: v });
    const today = toLocalString(new Date()).slice(0, 10);
    const days = Number(value.days) || 1;
    const step = (by: number) =>
        set('days', String(Math.min(MAX_DAYS, Math.max(1, days + by))));

    return (
        <div className="grid grid-cols-2 gap-2.5">
            <FieldShell
                icon={CalendarDays}
                label="Tanggal ambil"
                htmlFor={`${idPrefix}date`}
                className="col-span-2"
            >
                <input
                    id={`${idPrefix}date`}
                    type="date"
                    required={required}
                    min={today}
                    value={value.date}
                    onChange={(e) => set('date', e.target.value)}
                    className={controlClass}
                />
            </FieldShell>
            <FieldShell
                icon={Clock}
                label="Jam ambil"
                htmlFor={`${idPrefix}time`}
                className="gap-2.5 px-3.5"
            >
                <select
                    id={`${idPrefix}time`}
                    required={required}
                    value={value.time}
                    onChange={(e) => set('time', e.target.value)}
                    className={controlClass}
                >
                    <option value="" disabled>
                        Pilih jam
                    </option>
                    {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
            </FieldShell>
            <div className="flex min-h-15 items-center justify-between gap-1 rounded-[1.125rem] border-[1.5px] border-transparent bg-field px-2.5 focus-within:border-primary">
                <StepButton
                    direction="down"
                    aria-label="Kurangi lama sewa"
                    disabled={days <= 1}
                    onClick={() => step(-1)}
                />
                <label
                    htmlFor={`${idPrefix}days`}
                    className="flex min-w-0 items-baseline justify-center gap-1 text-sm font-semibold"
                >
                    <span className="sr-only">Lama sewa dalam hari</span>
                    <input
                        id={`${idPrefix}days`}
                        type="number"
                        min={1}
                        max={MAX_DAYS}
                        inputMode="numeric"
                        placeholder="1"
                        value={value.days}
                        onChange={(e) => set('days', e.target.value)}
                        className={cn(
                            controlClass,
                            'w-6 [appearance:textfield] text-right placeholder:font-semibold placeholder:text-foreground [&::-webkit-inner-spin-button]:appearance-none',
                        )}
                    />
                    <span aria-hidden>hari</span>
                </label>
                <StepButton
                    direction="up"
                    aria-label="Tambah lama sewa"
                    disabled={days >= MAX_DAYS}
                    onClick={() => step(1)}
                />
            </div>
        </div>
    );
}
