import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const tones: Record<string, string> = {
    awaiting_payment:
        'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200',
    awaiting_review:
        'bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200',
    confirmed:
        'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200',
    in_progress:
        'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200',
    awaiting_deposit_refund:
        'bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200',
    completed:
        'bg-slate-100 text-slate-800 dark:bg-slate-500/20 dark:text-slate-200',
    cancelled: 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-200',
    rejected: 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-200',
    expired: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300',
    approved:
        'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200',
    pending:
        'bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200',
    needs_revision:
        'bg-orange-100 text-orange-900 dark:bg-orange-500/20 dark:text-orange-200',
    not_submitted:
        'bg-zinc-100 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300',
    held: 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200',
    returned:
        'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200',
    forfeited: 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-200',
};

export function StatusBadge({
    status,
    label,
    className,
}: {
    status: string;
    label: string;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn(
                'border-transparent',
                tones[status] ?? tones.expired,
                className,
            )}
        >
            {label}
        </Badge>
    );
}
