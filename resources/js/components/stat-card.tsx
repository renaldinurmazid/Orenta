import { ChevronDown, ChevronUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  orange: "bg-amber-400",
  red: "bg-[#f06548]",
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  teal: "bg-teal-500",
  violet: "bg-violet-500",
};

export type StatTone = keyof typeof tones;

/**
 * Percentage change between two periods. `betterWhen` says which direction is
 * good news (more income is good, more expenses are not), which decides the colour.
 */
export type Trend = { current: number; previous: number; betterWhen: "up" | "down" };

function TrendBadge({ current, previous, betterWhen }: Trend) {
  if (previous === 0 && current === 0) {
    return null;
  }

  // No base to compute a percentage from.
  const percent = previous === 0 ? null : ((current - previous) / previous) * 100;
  const up = current >= previous;
  const good = up === (betterWhen === "up");

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-sm px-2 py-1 text-xs font-medium",
        good
          ? "bg-emerald-100 text-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-400"
          : "bg-red-100 text-red-500 dark:bg-red-500/15 dark:text-red-400",
      )}
    >
      {up ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
      {percent === null ? "Baru" : `${Math.abs(percent).toFixed(2)} %`}
    </span>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  trend,
  footnote,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tone: StatTone;
  trend?: Trend;
  footnote?: ReactNode;
}) {
  return (
    <div className="rounded-md bg-card p-4 text-card-foreground shadow-[0_1px_2px_rgba(56,65,74,0.15)] dark:shadow-none dark:ring-1 dark:ring-border sm:p-5">
      <p className="pl-14 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-2 flex items-center gap-4">
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-md text-white", tones[tone])}>
          <Icon className="size-5" />
        </div>
        <p className="min-w-0 text-xl font-semibold break-words sm:text-2xl">{value}</p>
        {trend && (
          <div className="ml-auto">
            <TrendBadge {...trend} />
          </div>
        )}
      </div>
      {footnote && <p className="mt-3 pl-14 text-sm break-words text-muted-foreground">{footnote}</p>}
    </div>
  );
}
