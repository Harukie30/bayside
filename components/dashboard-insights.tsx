import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  ChartHistogramIcon,
  MoneyBag01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  MethodBucket,
  MonthBucket,
  RoomOccupancyPoint,
} from "@/lib/dashboard-stats";
import { formatPeso } from "@/lib/money";
import { cn } from "@/lib/utils";

function IncomeBarChart({
  data,
}: {
  data: MonthBucket[];
}) {
  const max = Math.max(...data.map((row) => row.amount), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-44 items-end gap-2 sm:gap-3">
        {data.map((row) => {
          const height = Math.max(8, Math.round((row.amount / max) * 100));
          const isCurrent = row.key === data[data.length - 1]?.key;

          return (
            <div
              key={row.key}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <p className="text-[10px] font-medium tabular-nums text-sky-950/55">
                {row.amount > 0 ? formatPeso(row.amount) : "—"}
              </p>
              <div className="flex h-32 w-full items-end justify-center rounded-2xl bg-sky-950/[0.03] px-1.5 pb-1.5 ring-1 ring-sky-200/50">
                <div
                  className={cn(
                    "w-full max-w-10 rounded-xl transition-[height] duration-500",
                    isCurrent
                      ? "bg-[linear-gradient(180deg,#0b3b54_0%,#115e75_100%)]"
                      : "bg-sky-300/80"
                  )}
                  style={{ height: `${height}%` }}
                  title={`${row.label}: ${formatPeso(row.amount)}`}
                />
              </div>
              <p
                className={cn(
                  "text-xs font-medium",
                  isCurrent ? "text-[#0c2d4e]" : "text-sky-950/55"
                )}
              >
                {row.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MethodBars({ data }: { data: MethodBucket[] }) {
  if (data.length === 0) {
    return (
      <p className="rounded-2xl bg-sky-950/[0.03] px-4 py-6 text-center text-sm text-sky-950/60 ring-1 ring-sky-200/60">
        No payments recorded this month yet.
      </p>
    );
  }

  const max = Math.max(...data.map((row) => row.amount), 1);

  return (
    <div className="space-y-3">
      {data.map((row) => (
        <div key={row.method} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <p className="font-medium text-[#0c2d4e]">{row.method}</p>
            <p className="tabular-nums text-sky-950/70">
              {formatPeso(row.amount)}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sky-950/10">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#0b3b54_0%,#115e75_100%)]"
              style={{
                width: `${Math.max(6, Math.round((row.amount / max) * 100))}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function OccupancyBars({ rooms }: { rooms: RoomOccupancyPoint[] }) {
  if (rooms.length === 0) {
    return (
      <p className="rounded-2xl bg-sky-950/[0.03] px-4 py-6 text-center text-sm text-sky-950/60 ring-1 ring-sky-200/60">
        Add rooms to see occupancy by room.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {rooms.map((room) => {
        const percent =
          room.capacity === 0
            ? 0
            : Math.round((room.occupied / room.capacity) * 100);
        const full = room.occupied >= room.capacity && room.capacity > 0;

        return (
          <div key={room.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <p className="min-w-0 truncate font-medium text-[#0c2d4e]">
                {room.name}
              </p>
              <p className="shrink-0 tabular-nums text-sky-950/70">
                {room.occupied}/{room.capacity}
              </p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sky-950/10">
              <div
                className={cn(
                  "h-full rounded-full",
                  full
                    ? "bg-teal-500"
                    : "bg-[linear-gradient(90deg,#0b3b54_0%,#38bdf8_100%)]"
                )}
                style={{ width: `${Math.min(100, percent)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardInsights({
  incomeThisMonth,
  incomeLastMonth,
  incomeChangePercent,
  incomeTrend,
  methods,
  outstanding,
  overdueAmount,
  expectedMonthlyRent,
  collectionRate,
  roomOccupancy,
  newTenantsThisMonth,
  thisMonthLabel,
}: {
  incomeThisMonth: number;
  incomeLastMonth: number;
  incomeChangePercent: number;
  incomeTrend: MonthBucket[];
  methods: MethodBucket[];
  outstanding: number;
  overdueAmount: number;
  expectedMonthlyRent: number;
  collectionRate: number | null;
  roomOccupancy: RoomOccupancyPoint[];
  newTenantsThisMonth: number;
  thisMonthLabel: string;
}) {
  const incomeUp = incomeChangePercent >= 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="overflow-hidden border-0 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] text-sky-50 shadow-none ring-0">
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardDescription className="text-xs tracking-[0.16em] text-sky-100/60 uppercase">
                  Income this month
                </CardDescription>
                <CardTitle className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {formatPeso(incomeThisMonth)}
                </CardTitle>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <HugeiconsIcon icon={MoneyBag01Icon} strokeWidth={2} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-sky-100/75">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1",
                  incomeUp
                    ? "bg-teal-400/15 text-teal-100 ring-teal-200/30"
                    : "bg-rose-400/15 text-rose-100 ring-rose-200/30"
                )}
              >
                <HugeiconsIcon
                  icon={incomeUp ? ArrowUp01Icon : ArrowDown01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
                {Math.abs(incomeChangePercent)}%
              </span>
              <span>vs {formatPeso(incomeLastMonth)} last month</span>
            </div>
            <p className="text-xs text-sky-100/55">{thisMonthLabel}</p>
          </CardHeader>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-teal-500/10 via-white/90 to-white/95 shadow-none ring-1 ring-sky-200/70">
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardDescription className="text-xs tracking-[0.16em] text-sky-900/50 uppercase">
                  Expected rent
                </CardDescription>
                <CardTitle className="font-heading text-3xl font-semibold tracking-tight text-teal-950 sm:text-4xl">
                  {formatPeso(expectedMonthlyRent)}
                </CardTitle>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-800 ring-1 ring-teal-200/80">
                <HugeiconsIcon icon={Wallet01Icon} strokeWidth={2} />
              </div>
            </div>
            <p className="text-sm text-sky-950/60">
              {collectionRate === null
                ? "No active tenants billed yet"
                : `${collectionRate}% collected vs expected rent`}
            </p>
            {collectionRate !== null ? (
              <div className="space-y-1.5">
                <div className="h-1.5 overflow-hidden rounded-full bg-sky-950/10">
                  <div
                    className="h-full rounded-full bg-teal-500"
                    style={{ width: `${collectionRate}%` }}
                  />
                </div>
              </div>
            ) : null}
          </CardHeader>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-amber-400/15 via-white/90 to-white/95 shadow-none ring-1 ring-sky-200/70">
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardDescription className="text-xs tracking-[0.16em] text-sky-900/50 uppercase">
                  Outstanding
                </CardDescription>
                <CardTitle className="font-heading text-3xl font-semibold tracking-tight text-amber-950 sm:text-4xl">
                  {formatPeso(outstanding)}
                </CardTitle>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-800 ring-1 ring-amber-200/80">
                <HugeiconsIcon icon={ChartHistogramIcon} strokeWidth={2} />
              </div>
            </div>
            <p className="text-sm text-sky-950/60">
              Open balances still to collect
            </p>
          </CardHeader>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-rose-400/15 via-white/90 to-white/95 shadow-none ring-1 ring-sky-200/70">
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardDescription className="text-xs tracking-[0.16em] text-sky-900/50 uppercase">
                  Overdue amount
                </CardDescription>
                <CardTitle className="font-heading text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
                  {formatPeso(overdueAmount)}
                </CardTitle>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-700 ring-1 ring-rose-200/80">
                <HugeiconsIcon icon={MoneyBag01Icon} strokeWidth={2} />
              </div>
            </div>
            <p className="text-sm text-sky-950/60">
              Past-due balances needing follow-up
              {newTenantsThisMonth > 0
                ? ` · ${newTenantsThisMonth} new signup${newTenantsThisMonth === 1 ? "" : "s"}`
                : ""}
            </p>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle className="text-[#0c2d4e]">Income trend</CardTitle>
            <CardDescription>
              Payments collected over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <IncomeBarChart data={incomeTrend} />
          </CardContent>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
          <Card className="bg-white/90">
            <CardHeader>
              <CardTitle className="text-[#0c2d4e]">
                Payment methods
              </CardTitle>
              <CardDescription>
                How tenants paid this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MethodBars data={methods} />
            </CardContent>
          </Card>

          <Card className="bg-white/90">
            <CardHeader>
              <CardTitle className="text-[#0c2d4e]">Room fill</CardTitle>
              <CardDescription>
                Occupancy across each room
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OccupancyBars rooms={roomOccupancy} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
