import { format } from "date-fns";
import Link from "next/link";
import { ChargeStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  Door01Icon,
  Invoice01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { DashboardWelcome } from "@/components/dashboard-welcome";
import { RefreshButton } from "@/components/refresh-button";
import { ChargeStatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isOverdue, remainingBalance } from "@/lib/charges";
import { formatPeso } from "@/lib/money";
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

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const showWelcome = welcome === "1";

  const [rooms, tenants, openCharges] = await Promise.all([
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

  return (
    <DashboardWelcome
      active={showWelcome}
      title="Welcome back"
      description="You're signed in to the admin dashboard."
    >
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.2em] text-sky-900/50 uppercase">
            Overview
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-[#0c2d4e]">
            Dashboard
          </h2>
          <p className="text-sm text-sky-950/65 sm:text-base">
            Occupancy, upcoming dues, and overdue balances at a glance.
          </p>
        </div>
        <RefreshButton />
      </div>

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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-white/80">
          <CardHeader>
            <CardTitle className="text-[#0c2d4e]">Rooms</CardTitle>
            <CardDescription>Who is staying in each room</CardDescription>
          </CardHeader>
          <CardContent>
            {rooms.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No rooms yet.{" "}
                <Link href="/admin/rooms" className="underline">
                  Add a room
                </Link>
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>Rent</TableHead>
                    <TableHead>Tenants</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rooms.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">{room.name}</TableCell>
                      <TableCell>
                        {room.tenants.length}/{room.capacity}
                      </TableCell>
                      <TableCell>{formatPeso(room.monthlyRent)}</TableCell>
                      <TableCell className="whitespace-normal">
                        {room.tenants.length
                          ? room.tenants.map((t) => t.fullName).join(", ")
                          : "Empty"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/80">
          <CardHeader>
            <CardTitle className="text-[#0c2d4e]">Open charges</CardTitle>
            <CardDescription>Unpaid and partially paid balances</CardDescription>
          </CardHeader>
          <CardContent>
            {openCharges.length === 0 ? (
              <p className="text-sm text-muted-foreground">All caught up.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {openCharges.slice(0, 8).map((charge) => (
                    <TableRow key={charge.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{charge.tenant.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            {charge.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(charge.dueDate, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        {formatPeso(
                          remainingBalance(charge.amount, charge.payments)
                        )}
                      </TableCell>
                      <TableCell>
                        <ChargeStatusBadge
                          status={charge.status}
                          dueDate={charge.dueDate}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </DashboardWelcome>
  );
}
