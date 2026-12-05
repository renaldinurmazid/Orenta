import type { TimeValue } from '@/types/domain';

export type SubscriptionInvoice = {
    id: number;
    number: string;
    amount: number;
    status: 'unpaid' | 'paid';
    status_label: string;
    due_at: TimeValue;
    period_start: TimeValue | null;
    period_end: TimeValue | null;
    paid_at: TimeValue | null;
    payment: {
        order_id: string;
        status: 'pending' | 'paid' | 'failed' | 'expired' | 'duplicate' | 'refunded';
        status_label: string;
        type: string | null;
        expires_at: TimeValue;
    } | null;
};
