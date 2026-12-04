import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';

type Props = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type' | 'max' | 'min'> & {
    value: number;
    onValueChange: (value: number) => void;
    /** Upper bound; typing more than this keeps the maximum. */
    max?: number;
};

const format = new Intl.NumberFormat('id-ID');

/**
 * Rupiah amount typed with thousand separators (1.000.000). It holds a plain
 * integer, so the form data and the request stay numbers.
 */
export function MoneyInput({ value, onValueChange, max, placeholder = '0', ...props }: Props) {
    return (
        <Input
            {...props}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={placeholder}
            value={value ? format.format(value) : ''}
            onChange={(e) => {
                const amount = Number(e.target.value.replace(/\D/g, '')) || 0;

                onValueChange(max !== undefined ? Math.min(amount, max) : amount);
            }}
        />
    );
}
