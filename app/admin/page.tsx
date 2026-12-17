import { Suspense } from "react";
import { ChargeStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  Door01Icon,
  Invoice01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { startOfMonth, subMonths } from "date-fns";
import { io } from "next/cache";
import { DashboardTables } from "@/app/admin/dashboard-tables";
import { DashboardInsights } from "@/components/dashboard-insights";
import { DashboardRefreshShell } from "@/components/dashboard-refresh-shell";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { DashboardWelcomeToast } from "@/components/dashboard-welcome";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isOverdue, remainingBalance } from "@/lib/charges";
import { computeDashboardStats } from "@/lib/dashboard-stats";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const instant = false;

function StatusCard({
  label,
  value,
  hint,
  icon,
  tone = "sky",
  progress,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof UserMultiple02Icon;
  tone?: "sky" | "teal" | "amber" | "rose";
  progress?: number;
}) {
  const tones = {
    sky: {
      card: "from-[#0b3b54]/[0.08] via-white/90 to-white/95",
      icon: "bg-sky-950/5 text-[#0b3b54] ring-sky-200/80",
      bar: "bg-sky-600",
      value: "text-[#0c2d4e]",
    },
    teal: {
      card: "from-teal-500/10 via-white/90 to-white/95",
      icon: "bg-teal-500/10 text-teal-800 ring-teal-200/80",
      bar: "bg-teal-500",
      value: "text-teal-950",
    },
    amber: {
      card: "from-amber-400/15 via-white/90 to-white/95",
      icon: "bg-amber-500/10 text-amber-800 ring-amber-200/80",
      bar: "bg-amber-500",
      value: "text-amber-950",
    },
    rose: {
      card: "from-rose-400/15 via-white/90 to-white/95",
      icon: "bg-rose-500/10 text-rose-700 ring-rose-200/80",
      bar: "bg-rose-500",
      value: "text-rose-950",
    },
  }[tone];

  return (
    <Card
      className={cn(
        "overflow-hidden border-0 bg-gradient-to-br shadow-none ring-1 ring-sky-200/70",
        tones.card
      )}
    >
      <CardHeader className="gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardDescription className="text-xs tracking-[0.16em] text-sky-900/50 uppercase">
              {label}
            </CardDescription>
            <CardTitle
              className={cn(
                "font-heading text-3xl font-semibold tracking-tight sm:text-4xl",
                tones.value
              )}
            >
              {value}
            </CardTitle>
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-2xl ring-1",
              tones.icon
            )}
          >
            <HugeiconsIcon icon={icon} strokeWidth={2} />
          </div>
        </div>
        <p className="text-sm text-sky-950/60">{hint}</p>
        {typeof progress === "number" ? (
          <div className="space-y-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-sky-950/10">
              <div
                className={cn("h-full rounded-full transition-[width]", tones.bar)}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <p className="text-[11px] text-sky-900/45">{progress}% filled</p>
          </div>
        ) : null}
      </CardHeader>
    </Card>
  );
}

export default function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs tracking-[0.2em] text-sky-100/55 uppercase">
                Overview
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-sky-50">
                Dashboard
              </h2>
              <p className="text-sm text-sky-100/70 sm:text-base">
                Income, occupancy, and collections at a glance.
              </p>
            </div>
          </div>
          <DashboardSkeleton />
        </div>
      }
    >
      <AdminDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const showWelcome = welcome === "1";

  // Request-time clock for month windows / income stats (Cache Components).
  await io();
  // eslint-disable-next-line react-hooks/purity -- gated by await io()
  const now = new Date();
  const sixMonthsAgo = startOfMonth(subMonths(now, 5));
  const monthStart = startOfMonth(now);

  const [rooms, tenants, openCharges, recentPayments, newTenantsThisMonth] =
    await Promise.all([
      prisma.room.findMany({
        include: {
          tenants: {
            where: { status: "ACTIVE" },
            select: { id: true, fullName: true },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.tenant.count({ where: { status: "ACTIVE" } }),
      prisma.charge.findMany({
        where: { status: { in: [ChargeStatus.UNPAID, ChargeStatus.PARTIAL] } },
        include: {
          tenant: { include: { room: true } },
          payments: true,
        },
        orderBy: { dueDate: "asc" },
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: sixMonthsAgo } },
        select: {
          amount: true,
          paidAt: true,
          method: true,
        },
        orderBy: { paidAt: "asc" },
      }),
      prisma.tenant.count({
        where: { createdAt: { gte: monthStart } },
      }),
    ]);

  const overdue = openCharges.filter((charge) =>
    isOverdue(charge.dueDate, charge.status)
  );
  const dueSoon = openCharges.filter(
    (charge) => !isOverdue(charge.dueDate, charge.status)
  );
  const occupiedBeds = rooms.reduce((sum, room) => sum + room.tenants.length, 0);
  const totalBeds = rooms.reduce((sum, room) => sum + room.capacity, 0);
  const occupancyPercent =
    totalBeds === 0 ? 0 : Math.round((occupiedBeds / totalBeds) * 100);

  const stats = computeDashboardStats({
    rooms,
    openCharges,
    payments: recentPayments,
    newTenantsThisMonth,
    now,
  });

  return (
    <div className="space-y-8">
      <DashboardWelcomeToast
        active={showWelcome}
        title="Welcome back"
        description="You're signed in to the admin dashboard."
      />

      <DashboardRefreshShell
        title={
          <>
            <p className="text-xs tracking-[0.2em] text-sky-100/55 uppercase">
              Overview
            </p>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-sky-50">
              Dashboard
            </h2>
          </>
        }
        description={
          <p className="text-sm text-sky-100/70 sm:text-base">
            Income, occupancy, and collections at a glance.
          </p>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatusCard
              label="Active tenants"
              value={tenants}
              hint="Currently staying in the house"
              icon={UserMultiple02Icon}
              tone="sky"
            />
            <StatusCard
              label="Occupancy"
              value={`${occupiedBeds}/${totalBeds}`}
              hint={
                totalBeds === 0
                  ? "Add rooms to start tracking beds"
                  : `${occupiedBeds} of ${totalBeds} beds in use`
              }
              icon={Door01Icon}
              tone="teal"
              progress={occupancyPercent}
            />
            <StatusCard
              label="Overdue charges"
              value={overdue.length}
              hint={
                overdue.length === 0
                  ? "Nothing past due right now"
                  : "Needs follow-up with tenants"
              }
              icon={Alert02Icon}
              tone="rose"
            />
            <StatusCard
              label="Open dues"
              value={dueSoon.length}
              hint={
                dueSoon.length === 0
                  ? "No upcoming open balances"
                  : "Still unpaid, not overdue yet"
              }
              icon={Invoice01Icon}
              tone="amber"
            />
          </div>

          <DashboardInsights
            incomeThisMonth={stats.incomeThisMonth}
            incomeLastMonth={stats.incomeLastMonth}
            incomeChangePercent={stats.incomeChangePercent}
            incomeTrend={stats.incomeTrend}
            methods={stats.methods}
            outstanding={stats.outstanding}
            overdueAmount={stats.overdueAmount}
            expectedMonthlyRent={stats.expectedMonthlyRent}
            collectionRate={stats.collectionRate}
            roomOccupancy={stats.roomOccupancy}
            newTenantsThisMonth={stats.newTenantsThisMonth}
            thisMonthLabel={stats.thisMonthLabel}
          />

          <DashboardTables
            rooms={rooms.map((room) => ({
              id: room.id,
              name: room.name,
              capacity: room.capacity,
              monthlyRent: room.monthlyRent,
              tenants: room.tenants,
            }))}
            openCharges={openCharges.map((charge) => ({
              id: charge.id,
              description: charge.description,
              dueDate: charge.dueDate.toISOString(),
              amount: charge.amount,
              remaining: remainingBalance(charge.amount, charge.payments),
              status: charge.status,
              tenantName: charge.tenant.fullName,
            }))}
          />
        </div>
      </DashboardRefreshShell>
    </div>
  );
}
