import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/domain';

const base =
    'inline-flex size-8 items-center justify-center rounded-md border text-sm font-medium transition-colors';

export function Pagination({
    page,
    className = 'justify-center pt-4',
}: {
    page: Paginated<unknown>;
    className?: string;
}) {
    if (page.last_page <= 1) {
        return null;
    }

    const last = page.links.length - 1;

    return (
        <nav
            className={cn('flex flex-wrap items-center gap-1.5', className)}
            aria-label="Pagination"
        >
            {page.links.map((link, i) => {
                // Laravel labels the first and last link "Previous"/"Next" with HTML entities.
                const isPrevious = i === 0;
                const isNext = i === last;
                const content = isPrevious ? (
                    <ArrowLeft className="size-4" />
                ) : isNext ? (
                    <ArrowRight className="size-4" />
                ) : (
                    link.label
                );
                const name = isPrevious
                    ? 'Halaman sebelumnya'
                    : isNext
                      ? 'Halaman berikutnya'
                      : `Halaman ${link.label}`;

                if (!link.url) {
                    return (
                        <span
                            key={i}
                            aria-disabled="true"
                            aria-label={name}
                            className={cn(base, 'border-transparent text-muted-foreground', (isPrevious || isNext) && 'border-border opacity-50')}
                        >
                            {content}
                        </span>
                    );
                }

                return (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        aria-label={name}
                        aria-current={link.active ? 'page' : undefined}
                        className={cn(
                            base,
                            link.active
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'text-primary hover:bg-muted',
                        )}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}
