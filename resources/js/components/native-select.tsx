import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Plain <select> styled like <Input>; submits natively inside Inertia forms.
 */
export function NativeSelect({
    className,
    ...props
}: ComponentProps<'select'>) {
    return (
        <select
            {...props}
            className={cn(
                'flex h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                className,
            )}
        />
    );
}
