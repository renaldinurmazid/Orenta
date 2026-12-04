import type { TimeValue } from '@/types/domain';

export function rupiah(value: number | null | undefined): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value ?? 0);
}

/**
 * Format a server-provided time. The server already converts to the tenant
 * timezone and sends it as `local` (YYYY-MM-DDTHH:mm), so no timezone math here.
 */
export function formatTime(
    value: TimeValue | null | undefined,
    style: 'datetime' | 'date' = 'datetime',
): string {
    if (!value) {
        return '-';
    }

    return formatLocal(value.local, style);
}

export function formatLocal(
    local: string,
    style: 'datetime' | 'date' = 'datetime',
): string {
    const [date, time = '00:00'] = local.split('T');
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        ...(style === 'datetime' ? { timeStyle: 'short' as const } : {}),
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, d, hh, mm)));
}

/** Short amount for tight chips, e.g. "Rp 1,95 jt". */
export function rupiahShort(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        notation: 'compact',
        maximumFractionDigits: 2,
    }).format(value);
}

/** Day and month only ("12 Des") from a server `local` string. */
export function formatDay(local: string): string {
    const [y, m, d] = local.split('T')[0].split('-').map(Number);

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Wall-clock time ("09.00") from a server `local` string. */
export function formatClock(local: string): string {
    return (local.split('T')[1] ?? '00:00').slice(0, 5).replace(':', '.');
}
