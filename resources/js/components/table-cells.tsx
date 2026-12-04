import type { ReactNode } from "react";
import { useInitials } from "@/hooks/use-initials";
import { cn } from "@/lib/utils";

// Soft avatar colours, picked from the name so a person keeps the same colour.
const avatarTones = [
  "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
];

const avatarTone = (name: string) =>
  avatarTones[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % avatarTones.length];

/** Initials avatar with the person's name and a muted line (phone, role, ...) beside it. */
export function PersonCell({ name, caption }: { name: string; caption?: ReactNode }) {
  const initials = useInitials();

  return (
    <div className="flex min-w-48 items-center gap-3">
      <span
        className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold", avatarTone(name))}
        aria-hidden="true"
      >
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{name}</p>
        {caption && <p className="text-muted-foreground">{caption}</p>}
      </div>
    </div>
  );
}

/** A bold value with a muted caption underneath. */
export function ValueCell({ value, caption }: { value: ReactNode; caption?: ReactNode }) {
  return (
    <>
      <p className="font-semibold">{value}</p>
      {caption && <p className="text-muted-foreground">{caption}</p>}
    </>
  );
}

/** A thumbnail (or an icon placeholder) with a title and a muted line beside it. */
export function MediaCell({
  src,
  alt,
  placeholder,
  title,
  caption,
}: {
  src: string | null;
  alt: string;
  placeholder: ReactNode;
  title: ReactNode;
  caption?: ReactNode;
}) {
  return (
    <div className="flex min-w-52 items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
        {src ? (
          <img src={src} alt={alt} className="size-full object-cover" loading="lazy" />
        ) : (
          placeholder
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold">{title}</p>
        {caption && <p className="text-muted-foreground">{caption}</p>}
      </div>
    </div>
  );
}
