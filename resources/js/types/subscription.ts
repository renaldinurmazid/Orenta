import type { TimeValue } from '@/types/domain';

export type SubscriptionInvoice = {
    id: number;
    number: string;
    amount: number;
    status: 'unpaid' | 'pending' | 'paid';
    status_label: string;
    due_at: TimeValue;
    period_start: TimeValue | null;
    period_end: TimeValue | null;
    submitted_at: TimeValue | null;
    rejection_note: string | null;
    has_proof: boolean;
};
