import { Minus, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { cn } from '@/lib/utils';

/** Bare control that sits inside a {@link FieldShell}. */
export const controlClass =
    'w-full min-w-0 bg-transparent p-0 text-base font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground md:text-sm';

/** Primary call-to-action: full pill with a coloured glow. */
export const pillButton =
    'h-13 rounded-full px-6 text-sm font-semibold shadow-[0_12px_22px_-10px_var(--primary)]';

/** Secondary call-to-action on the dark surface colour. */
export const inkButton =
    'h-12 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-ink/90';

/** Soft elevated surface shared by cards and tiles. */
export const softShadow = 'shadow-[0_10px_28px_-16px_rgb(42_18_133/0.28)]';

/** Round white icon button used in the top bars. */
export const roundButtonClass =
    'flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-foreground shadow-[0_6px_18px_-8px_rgb(21_16_46/0.35)] transition-transform active:scale-95';

export function IconTile({
    icon: Icon,
    className,
}: {
    icon: LucideIcon;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-2xl bg-soft text-brand',
                className,
            )}
        >
            <Icon className="size-5" />
        </span>
    );
}

export function Pill({
    tone = 'neutral',
    children,
    className,
}: {
    tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'onDark';
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                tone === 'neutral' && 'bg-field text-muted-foreground',
                tone === 'primary' && 'bg-soft text-brand',
                tone === 'success' &&
                    'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
                tone === 'warning' &&
                    'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200',
                tone === 'danger' &&
                    'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
                tone === 'onDark' && 'bg-white/15 text-white',
                className,
            )}
        >
            {children}
        </span>
    );
}

export function SectionTitle({
    children,
    description,
}: {
    children: ReactNode;
    description?: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">
                {children}
            </h2>
            {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
            )}
        </div>
    );
}

/** Rounded card used for every block on the portal. */
export function PortalCard({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'rounded-[1.75rem] bg-card p-4 text-card-foreground',
                softShadow,
                className,
            )}
        >
            {children}
        </section>
    );
}

/** A {@link PortalCard} that numbers one part of a longer form. */
export function FormCard({
    step,
    title,
    children,
}: {
    step: number;
    title: string;
    children: ReactNode;
}) {
    return (
        <PortalCard className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-soft text-xs font-bold text-brand">
                    {step}
                </span>
                <SectionTitle>{title}</SectionTitle>
            </div>
            {children}
        </PortalCard>
    );
}

/** Filled field with its label inside, next to an icon. */
export function FieldShell({
    icon: Icon,
    label,
    htmlFor,
    children,
    className,
}: {
    icon: LucideIcon;
    label: string;
    htmlFor: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <label
            htmlFor={htmlFor}
            className={cn(
                'group flex min-h-15 min-w-0 items-center gap-3 rounded-[1.125rem] border-[1.5px] border-transparent bg-field px-4 py-2 transition-[background-color,border-color,box-shadow] focus-within:border-primary focus-within:bg-card focus-within:ring-4 focus-within:ring-primary/15',
                className,
            )}
        >
            <Icon className="size-[1.125rem] shrink-0 text-muted-foreground group-focus-within:text-brand" />
            <span className="grid min-w-0 flex-1">
                <span className="text-[11px] font-medium text-muted-foreground group-focus-within:text-brand">
                    {label}
                </span>
                {children}
            </span>
        </label>
    );
}

export function TextField({
    icon,
    label,
    id,
    error,
    className,
    ...props
}: ComponentProps<'input'> & {
    icon: LucideIcon;
    label: string;
    id: string;
    error?: string;
}) {
    return (
        <div className={cn('grid gap-1.5', className)}>
            <FieldShell icon={icon} label={label} htmlFor={id}>
                <input
                    id={id}
                    className={cn(controlClass, 'placeholder:text-sm')}
                    {...props}
                />
            </FieldShell>
            <InputError message={error} />
        </div>
    );
}

/** Round minus / plus button for the small steppers. */
export function StepButton({
    direction,
    className,
    ...props
}: ComponentProps<'button'> & { direction: 'down' | 'up' }) {
    const Icon = direction === 'down' ? Minus : Plus;

    return (
        <button
            type="button"
            className={cn(
                'relative flex size-9 shrink-0 items-center justify-center rounded-full transition-transform after:absolute after:-inset-1 active:scale-95 disabled:opacity-40',
                direction === 'down'
                    ? 'border bg-card text-foreground'
                    : 'bg-ink text-white',
                className,
            )}
            {...props}
        >
            <Icon className="size-4" />
        </button>
    );
}

/** The grab handle drawn at the top of sheets. */
export function SheetHandle({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            className={cn('block h-1 w-10 rounded-full bg-input', className)}
        />
    );
}

/** Decorative rings behind the content of the coloured headers. */
export function HeroRings() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0">
            <span className="absolute -top-16 -right-24 size-64 rounded-full border-[34px] border-white/8" />
            <span className="absolute top-24 left-12 size-36 rounded-full border-[22px] border-white/5" />
        </div>
    );
}

/** Sticky call-to-action bar that stays inside the phone-width column. */
export function BottomBar({ children }: { children: ReactNode }) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md rounded-t-[2rem] bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_36px_-18px_rgb(21_16_46/0.3)] print:hidden">
            <div className="flex items-center justify-between gap-4">
                {children}
            </div>
        </div>
    );
}
