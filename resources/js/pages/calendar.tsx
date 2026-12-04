import { Head, Link, usePage } from "@inertiajs/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { calendar, dashboard } from "@/routes";
import { show as bookingShow } from "@/routes/bookings";
import { index as maintenanceIndex } from "@/routes/maintenance";
import type { MerchantShared } from "@/types/domain";

type Item = {
  kind: "booking" | "maintenance" | "hold";
  id: number;
  label: string;
  sublabel: string | null;
  tone: "rented" | "pending" | "blocked" | "hold";
  status_label: string;
  start_at: string;
  end_at: string;
};

type Row = {
  id: number;
  name: string;
  registration_number: string;
  items: Item[];
};

type Range = {
  view: "month" | "fleet";
  month: string;
  prev_month: string;
  next_month: string;
  today_month: string;
  from: string;
  days: number;
  start_at: string;
  end_at: string;
  prev: string;
  next: string;
  today: string;
};

type Props = {
  rows: Row[];
  range: Range;
  timezone: string;
};

const DAY = 86_400_000;
const MAX_LANES = 3;
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

// Month view: soft fill with bold coloured text. Fleet view: solid blocks.
const softTones: Record<Item["tone"], string> = {
  rented: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  blocked: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  hold: "border border-dashed border-orange-400 bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300",
};

const solidTones: Record<Item["tone"], string> = {
  rented: "bg-blue-500/90 text-white",
  pending: "bg-yellow-400/90 text-yellow-950",
  blocked: "bg-red-500/90 text-white",
  hold: "bg-orange-300/90 text-orange-950 border border-dashed border-orange-500",
};

export default function Calendar({ rows, range, timezone }: Props) {
  const { merchant } = usePage<{ merchant: MerchantShared }>().props;
  const isMonth = range.view === "month";

  const [y, m] = range.month.split("-").map(Number);
  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)));

  const q = (query: Record<string, string | number>) => calendar({ query }).url;

  const monthLink = (month: string) => q({ view: "month", month });
  const fleetLink = (from: string, days: number) =>
    q({ view: "fleet", from, days });

  const prevHref = isMonth
    ? monthLink(range.prev_month)
    : fleetLink(range.prev, range.days);
  const nextHref = isMonth
    ? monthLink(range.next_month)
    : fleetLink(range.next, range.days);
  const todayHref = isMonth
    ? monthLink(range.today_month)
    : fleetLink(range.today, range.days);

  const title = isMonth
    ? monthTitle
    : `${range.from} – ${shiftDay(range.from, range.days - 1)}`;

  return (
    <>
      <Head title="Kalender armada" />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold">Kalender armada</h1>
          <p className="text-sm text-slate-500">
            Lihat jadwal sewa dan ketersediaan setiap unit dalam satu kalender.
          </p>
        </div>
        <div className="panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Segmented>
                <SegmentLink href={prevHref} label="Sebelumnya">
                  <ChevronLeft className="size-4" />
                </SegmentLink>
                <SegmentLink href={nextHref} label="Berikutnya">
                  <ChevronRight className="size-4" />
                </SegmentLink>
              </Segmented>
              <Button asChild size="sm" className="bg-primary/80">
                <Link href={todayHref}>Hari ini</Link>
              </Button>
            </div>

            <h2 className="order-first w-full text-center text-sm font-semibold tracking-wide uppercase sm:order-none sm:w-auto">
              {title}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {!isMonth && (
                <Segmented>
                  {[7, 14, 30].map((d) => (
                    <SegmentLink
                      key={d}
                      href={fleetLink(range.from, d)}
                      active={range.days === d}
                    >
                      {d} hari
                    </SegmentLink>
                  ))}
                </Segmented>
              )}
              <Segmented>
                <SegmentLink href={monthLink(range.month)} active={isMonth}>
                  Bulan
                </SegmentLink>
                <SegmentLink
                  href={fleetLink(
                    isMonth ? `${range.month}-01` : range.from,
                    14,
                  )}
                  active={!isMonth}
                >
                  Armada
                </SegmentLink>
              </Segmented>
            </div>
          </div>

          {isMonth ? (
            <MonthGrid
              rows={rows}
              range={range}
              timezone={timezone}
              fleetLink={fleetLink}
              canManage={merchant.can_manage}
            />
          ) : (
            <FleetTimeline
              rows={rows}
              range={range}
              timezone={timezone}
              canManage={merchant.can_manage}
            />
          )}

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {!isMonth && (
              <Legend
                className="border border-emerald-500/40 bg-emerald-500/20"
                label="Tersedia"
              />
            )}
            <Legend
              className="bg-blue-500"
              label="Terkonfirmasi / sedang disewa"
            />
            <Legend
              className="bg-yellow-400"
              label="Menunggu pembayaran / review"
            />
            <Legend className="bg-red-500" label="Perawatan / diblokir" />
            <Legend
              className="border border-dashed border-orange-500 bg-orange-300"
              label="Ditahan (checkout)"
            />
          </ul>
        </div>
      </div>
    </>
  );
}

function shiftDay(date: string, by: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + by));

  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

function Segmented({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex overflow-hidden rounded-md border border-primary/20 bg-primary/10 text-sm [&>*+*]:border-l [&>*+*]:border-primary/20">
      {children}
    </div>
  );
}

function SegmentLink({
  href,
  active = false,
  label,
  children,
}: {
  href: string;
  active?: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      preserveScroll
      aria-label={label}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-8 items-center justify-center px-3 font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-primary hover:bg-primary/15",
      )}
    >
      {children}
    </Link>
  );
}

type Flat = Item & { vehicle: string };

type Segment = {
  item: Flat;
  start: number; // column in the week, 0-6
  end: number;
  lane: number;
  startsHere: boolean;
  endsHere: boolean;
};

function MonthGrid({
  rows,
  range,
  timezone,
  fleetLink,
  canManage,
}: {
  rows: Row[];
  range: Range;
  timezone: string;
  fleetLink: (from: string, days: number) => string;
  canManage: boolean;
}) {
  const [fy, fm, fd] = range.from.split("-").map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const dayFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Index of the local calendar day an instant falls on, relative to the first grid day.
  const dayIndex = (ms: number) => {
    const [y, m, d] = dayFmt.format(new Date(ms)).split("-").map(Number);

    return Math.round((Date.UTC(y, m - 1, d) - fromUtc) / DAY);
  };

  const items: Flat[] = rows.flatMap((r) =>
    r.items.map((i) => ({ ...i, vehicle: r.name })),
  );

  const spans = items
    .map((item) => {
      const s = dayIndex(new Date(item.start_at).getTime());
      // The end instant is exclusive: a booking ending exactly at midnight does not occupy that day.
      const e = dayIndex(new Date(item.end_at).getTime() - 1);

      return { item, s, e: Math.max(e, s) };
    })
    .sort((a, b) => a.s - b.s || b.e - b.s - (a.e - a.s));

  const weeks = range.days / 7;

  const weekSegments = (w: number): Segment[] => {
    const lo = w * 7;
    const hi = lo + 6;
    const laneEnds: number[] = [];

    return spans
      .filter(({ s, e }) => e >= lo && s <= hi)
      .map(({ item, s, e }) => {
        const start = Math.max(s, lo) - lo;
        const end = Math.min(e, hi) - lo;
        let lane = laneEnds.findIndex((last) => last < start);

        if (lane === -1) {
          lane = laneEnds.length;
        }

        laneEnds[lane] = end;

        return {
          item,
          start,
          end,
          lane,
          startsHere: s >= lo,
          endsHere: e <= hi,
        };
      });
  };

  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(iso));

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[680px] overflow-hidden rounded-lg border">
        <div className="grid grid-cols-7 bg-muted text-center text-sm font-semibold text-primary">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-2.5">
              {d}
            </div>
          ))}
        </div>

        {Array.from({ length: weeks }, (_, w) => {
          const segments = weekSegments(w);
          const visible = segments.filter((s) => s.lane < MAX_LANES);
          const hidden = Array.from(
            { length: 7 },
            (_, c) =>
              segments.filter(
                (s) => s.lane >= MAX_LANES && s.start <= c && s.end >= c,
              ).length,
          );
          const rowsUsed =
            Math.min(
              Math.max(...segments.map((s) => s.lane + 1), 0),
              MAX_LANES,
            ) + (hidden.some(Boolean) ? 1 : 0);

          return (
            <div
              key={w}
              className="relative border-t"
              style={{ minHeight: Math.max(96, 36 + rowsUsed * 28 + 6) }}
            >
              <div className="absolute inset-0 grid grid-cols-7">
                {Array.from({ length: 7 }, (_, c) => {
                  const key = shiftDay(range.from, w * 7 + c);
                  const inMonth = key.startsWith(range.month);

                  return (
                    <div
                      key={key}
                      className={cn(
                        "border-r p-1.5 text-right text-xs font-medium last:border-r-0",
                        inMonth ? "text-primary" : "text-primary/35",
                        key === range.today && "bg-primary/5",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-6 items-center justify-center rounded-full",
                          key === range.today &&
                            "bg-primary text-primary-foreground",
                        )}
                      >
                        {Number(key.slice(8))}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                className="pointer-events-none relative grid grid-cols-7 gap-y-1 px-1 pt-9 pb-1.5"
                style={{ gridAutoRows: 24 }}
              >
                {visible.map(
                  ({ item, start, end, lane, startsHere, endsHere }) => {
                    const label =
                      item.kind === "booking"
                        ? `${item.vehicle} · ${item.label}`
                        : `${item.vehicle} · ${item.kind === "hold" ? "Ditahan" : "Perawatan"}`;
                    const title = `${item.vehicle}\n${item.label}${item.sublabel ? ` (${item.sublabel})` : ""}\n${item.status_label}\n${fmt(item.start_at)} → ${fmt(item.end_at)}`;
                    const cls = cn(
                      "pointer-events-auto flex items-center truncate px-2 text-xs font-semibold",
                      softTones[item.tone],
                      startsHere ? "rounded-l-md" : "-ml-1 pl-3",
                      endsHere ? "rounded-r-md" : "-mr-1",
                    );
                    const style = {
                      gridColumn: `${start + 1} / ${end + 2}`,
                      gridRow: lane + 1,
                    };

                    if (item.kind === "booking") {
                      return (
                        <Link
                          key={`b${item.id}-${w}`}
                          href={bookingShow(item.id)}
                          className={cls}
                          style={style}
                          title={title}
                        >
                          <span className="truncate">{label}</span>
                        </Link>
                      );
                    }

                    if (item.kind === "maintenance" && canManage) {
                      return (
                        <Link
                          key={`m${item.id}-${w}`}
                          href={maintenanceIndex()}
                          className={cls}
                          style={style}
                          title={title}
                        >
                          <span className="truncate">{label}</span>
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={`${item.kind}${item.id}-${w}`}
                        className={cls}
                        style={style}
                        title={title}
                      >
                        <span className="truncate">{label}</span>
                      </div>
                    );
                  },
                )}

                {hidden.map(
                  (count, c) =>
                    count > 0 && (
                      <Link
                        key={`more${c}`}
                        href={fleetLink(shiftDay(range.from, w * 7 + c), 7)}
                        className="pointer-events-auto flex items-center px-2 text-xs font-medium text-muted-foreground hover:text-primary"
                        style={{ gridColumn: c + 1, gridRow: MAX_LANES + 1 }}
                      >
                        +{count} lagi
                      </Link>
                    ),
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FleetTimeline({
  rows,
  range,
  timezone,
  canManage,
}: {
  rows: Row[];
  range: Range;
  timezone: string;
  canManage: boolean;
}) {
  const startMs = new Date(range.start_at).getTime();
  const totalMs = range.days * DAY;

  const days = Array.from({ length: range.days }, (_, i) => {
    const [y, m, d] = range.from.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + i));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;

    return {
      key,
      weekday: new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        timeZone: "UTC",
      }).format(date),
      day: date.getUTCDate(),
      weekend: [0, 6].includes(date.getUTCDay()),
      today: key === range.today,
    };
  });

  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(iso));

  const clamp = (item: Item) => {
    const s = Math.max(new Date(item.start_at).getTime(), startMs);
    const e = Math.min(new Date(item.end_at).getTime(), startMs + totalMs);

    return {
      left: ((s - startMs) / totalMs) * 100,
      width: Math.max(((e - s) / totalMs) * 100, 0.8),
    };
  };

  return (
    <div className="overflow-x-auto rounded-lg border">
      <div style={{ minWidth: 180 + range.days * 56 }}>
        <div className="flex border-b bg-muted text-xs">
          <div className="w-[180px] shrink-0 border-r p-2 font-semibold text-primary">
            Unit
          </div>
          <div
            className="grid flex-1"
            style={{
              gridTemplateColumns: `repeat(${range.days}, minmax(0, 1fr))`,
            }}
          >
            {days.map((d) => (
              <div
                key={d.key}
                className={`border-r p-1 text-center last:border-r-0 ${d.today ? "bg-primary/10 font-semibold" : ""} ${d.weekend ? "text-red-600 dark:text-red-400" : "text-primary"}`}
              >
                <div>{d.weekday}</div>
                <div>{d.day}</div>
              </div>
            ))}
          </div>
        </div>

        {rows.length === 0 && (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Belum ada unit aktif.
          </p>
        )}

        {rows.map((row) => (
          <div key={row.id} className="flex border-b last:border-b-0">
            <div className="w-[180px] shrink-0 border-r p-2 text-sm">
              <p className="truncate font-medium">{row.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.registration_number}
              </p>
            </div>
            <div className="relative h-14 flex-1 bg-emerald-500/10">
              <div
                className="absolute inset-0 grid"
                style={{
                  gridTemplateColumns: `repeat(${range.days}, minmax(0, 1fr))`,
                }}
              >
                {days.map((d) => (
                  <div
                    key={d.key}
                    className={`border-r border-background/60 last:border-r-0 ${d.today ? "bg-primary/10" : ""}`}
                  />
                ))}
              </div>
              {row.items.map((item) => {
                const pos = clamp(item);
                const cls = `absolute top-1.5 bottom-1.5 overflow-hidden rounded-md px-1.5 py-0.5 text-[11px] leading-tight ${solidTones[item.tone]}`;
                const style = { left: `${pos.left}%`, width: `${pos.width}%` };
                const title = `${item.label}${item.sublabel ? ` (${item.sublabel})` : ""}\n${item.status_label}\n${fmt(item.start_at)} → ${fmt(item.end_at)}`;

                return item.kind === "booking" ? (
                  <Link
                    key={`b${item.id}`}
                    href={bookingShow(item.id)}
                    className={cls}
                    style={style}
                    title={title}
                  >
                    <span className="block truncate font-medium">
                      {item.label}
                    </span>
                    <span className="block truncate opacity-80">
                      {item.sublabel}
                    </span>
                  </Link>
                ) : item.kind === "maintenance" && canManage ? (
                  <Link
                    key={`m${item.id}`}
                    href={maintenanceIndex()}
                    className={cls}
                    style={style}
                    title={title}
                  >
                    <span className="block truncate font-medium">
                      {item.label}
                    </span>
                  </Link>
                ) : (
                  <div
                    key={`${item.kind}${item.id}`}
                    className={cls}
                    style={style}
                    title={title}
                  >
                    <span className="block truncate font-medium">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`inline-block size-3 rounded ${className}`} />
      {label}
    </li>
  );
}

Calendar.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Kalender", href: calendar() },
  ],
};
