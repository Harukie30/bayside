import { format, formatDistanceToNowStrict } from "date-fns";
import Link from "next/link";
import { ChargeStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Calendar03Icon,
  Door01Icon,
  Invoice01Icon,
  MessengerIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import {
  balanceClassName,
  chargeRowClassName,
  ChargeTypeBadge,
  getChargeTone,
} from "@/components/charge-highlights";
import {
  AddToHomeTip,
  InstallAppButton,
} from "@/components/add-to-home-tip";
import { DashboardWelcomeToast } from "@/components/dashboard-welcome";
import { ChargeStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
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
import { requireTenant } from "@/lib/session";

export const instant = false;

export default async function TenantDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const showWelcome = welcome === "1";

  const session = await requireTenant();
  const tenantId = session.user.tenantId!;

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    include: {
      room: {
        include: {
          tenants: {
            where: { status: "ACTIVE" },
            select: { id: true, fullName: true },
            orderBy: { fullName: "asc" },
          },
        },
      },
      charges: {
        include: { payments: true },
        orderBy: { dueDate: "asc" },
      },
    },
  });

  const openCharges = tenant.charges.filter(
    (charge) =>
      charge.status === ChargeStatus.UNPAID ||
      charge.status === ChargeStatus.PARTIAL
  );
  const nextCharge = openCharges[0] ?? null;
  const roommates = tenant.room.tenants.filter((t) => t.id !== tenant.id);
  const firstName = tenant.fullName.split(" ")[0] ?? tenant.fullName;
  const totalOutstanding = openCharges.reduce(
    (sum, charge) => sum + remainingBalance(charge.amount, charge.payments),
    0
  );
  const overdueCount = openCharges.filter((charge) =>
    isOverdue(charge.dueDate, charge.status)
  ).length;
  const nextBalance = nextCharge
    ? remainingBalance(nextCharge.amount, nextCharge.payments)
    : 0;
  const dueRelative = nextCharge
    ? isOverdue(nextCharge.dueDate, nextCharge.status)
      ? `Overdue by ${formatDistanceToNowStrict(nextCharge.dueDate)}`
      : `Due in ${formatDistanceToNowStrict(nextCharge.dueDate)}`
    : null;

  return (
    <div className="space-y-8">
      <DashboardWelcomeToast
        active={showWelcome}
        title={`Welcome back, ${firstName}`}
        description="Your room and payments are ready."
      />
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="text-xs tracking-[0.2em] text-sky-900/50 uppercase">
            Abella Bayside
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-[#0c2d4e] sm:text-4xl">
            Hello, {firstName}
          </h2>
          <p className="max-w-xl text-sm text-sky-950/65 sm:text-base">
            Here&apos;s your room, next payment, and anything still open.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <InstallAppButton
            variant="outline"
            size="sm"
            label="Download app"
            className="border-sky-200/80 bg-white/70"
          />
          <Button
            render={<Link href="/tenant/payments" />}
            variant="outline"
            size="sm"
            className="gap-2 border-sky-200/80 bg-white/70"
          >
            <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
            Payment history
          </Button>
          <Button
            render={<Link href="/tenant/contact" />}
            size="sm"
            className="gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
          >
            <HugeiconsIcon icon={MessengerIcon} strokeWidth={2} />
            Contact admin
          </Button>
        </div>
      </section>

      <AddToHomeTip />

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden border-0 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] text-sky-50 shadow-none ring-0">
          <CardHeader>
            <CardDescription className="text-sky-100/70">
              {nextCharge ? "Next payment" : "Balance"}
            </CardDescription>
            <CardTitle className="font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {nextCharge ? formatPeso(nextBalance) : "All clear"}
            </CardTitle>
            {nextCharge ? (
              <p className="text-sm text-sky-100/75">
                {nextCharge.description}
              </p>
            ) : (
              <p className="text-sm text-sky-100/75">
                You&apos;re caught up — nothing is due right now.
              </p>
            )}

            {nextCharge ? (
              <CardAction>
                <div className="flex flex-col items-end gap-2 text-right">
                  <ChargeStatusBadge
                    status={nextCharge.status}
                    dueDate={nextCharge.dueDate}
                  />
                  <div className="flex items-center gap-1.5 text-sm text-sky-100/80">
                    <HugeiconsIcon
                      icon={Calendar03Icon}
                      strokeWidth={2}
                      className="size-4"
                    />
                    {format(nextCharge.dueDate, "MMM d, yyyy")}
                  </div>
                  {dueRelative ? (
                    <p className="text-xs tracking-wide text-sky-100/55 uppercase">
                      {dueRelative}
                    </p>
                  ) : null}
                </div>
              </CardAction>
            ) : null}
          </CardHeader>

          <CardContent className="space-y-4 border-t border-white/10 pt-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/8 px-4 py-3 ring-1 ring-white/10">
                <p className="text-xs tracking-[0.16em] text-sky-100/55 uppercase">
                  Outstanding
                </p>
                <p className="mt-1 font-heading text-xl font-semibold text-white">
                  {formatPeso(totalOutstanding)}
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 px-4 py-3 ring-1 ring-white/10">
                <p className="text-xs tracking-[0.16em] text-sky-100/55 uppercase">
                  Open charges
                </p>
                <p className="mt-1 font-heading text-xl font-semibold text-white">
                  {openCharges.length}
                  {overdueCount > 0 ? (
                    <span className="ml-2 text-sm font-normal text-rose-200">
                      · {overdueCount} overdue
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            <p className="text-sm text-sky-100/65">
              Pay by cash, GCash, or transfer — the admin records it once
              received.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/80">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54] ring-1 ring-sky-200/70">
                <HugeiconsIcon icon={Door01Icon} strokeWidth={2} />
              </div>
              <div>
                <CardDescription>Your room</CardDescription>
                <CardTitle className="text-2xl text-[#0c2d4e]">
                  {tenant.room.name}
                </CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl bg-sky-950/[0.03] px-3.5 py-3 ring-1 ring-sky-200/60">
                <dt className="text-xs tracking-[0.14em] text-sky-900/50 uppercase">
                  Monthly rent
                </dt>
                <dd className="mt-1 font-medium text-[#0c2d4e]">
                  {formatPeso(tenant.room.monthlyRent)}
                </dd>
              </div>
              <div className="rounded-2xl bg-sky-950/[0.03] px-3.5 py-3 ring-1 ring-sky-200/60">
                <dt className="text-xs tracking-[0.14em] text-sky-900/50 uppercase">
                  Occupancy
                </dt>
                <dd className="mt-1 font-medium text-[#0c2d4e]">
                  {tenant.room.tenants.length}/{tenant.room.capacity} beds
                </dd>
              </div>
            </dl>

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#0c2d4e]">
                <HugeiconsIcon
                  icon={UserMultiple02Icon}
                  strokeWidth={2}
                  className="size-4 text-sky-900/55"
                />
                Roommates
              </div>
              {roommates.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  You have this room to yourself for now.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {roommates.map((mate) => (
                    <li
                      key={mate.id}
                      className="rounded-full bg-sky-950/[0.04] px-3 py-1.5 text-sm text-sky-950/80 ring-1 ring-sky-200/70"
                    >
                      {mate.fullName}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/tenant/payments"
          className="group flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-4 ring-1 ring-sky-200/70 transition-colors hover:bg-white hover:ring-sky-300/80"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54]">
              <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-medium text-[#0c2d4e]">
                Payment history
              </p>
              <p className="truncate text-sm text-muted-foreground">
                Charges and recorded payments
              </p>
            </div>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            className="size-4 shrink-0 text-sky-900/40 transition-transform group-hover:translate-x-0.5"
          />
        </Link>

        <Link
          href="/tenant/contact"
          className="group flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-4 ring-1 ring-sky-200/70 transition-colors hover:bg-white hover:ring-sky-300/80"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54]">
              <HugeiconsIcon icon={MessengerIcon} strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-medium text-[#0c2d4e]">
                Need help?
              </p>
              <p className="truncate text-sm text-muted-foreground">
                Message or call the house admin
              </p>
            </div>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            className="size-4 shrink-0 text-sky-900/40 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </section>

      <Card className="bg-white/80">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Open charges</CardTitle>
          <CardDescription>Unpaid rent and additionals</CardDescription>
          {openCharges.length > 0 ? (
            <CardAction>
              <p className="text-sm font-medium text-[#0c2d4e]">
                {formatPeso(totalOutstanding)}
              </p>
            </CardAction>
          ) : null}
        </CardHeader>
        <CardContent>
          {openCharges.length === 0 ? (
            <div className="rounded-2xl bg-sky-950/[0.03] px-4 py-6 text-center ring-1 ring-sky-200/60">
              <p className="font-heading text-base font-medium text-[#0c2d4e]">
                Nothing outstanding
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                New charges will show up here when the admin posts them.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Charge</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {openCharges.map((charge) => {
                  const tone = getChargeTone(charge.status, charge.dueDate);
                  const balance = remainingBalance(
                    charge.amount,
                    charge.payments
                  );
                  const overdue = tone === "overdue";

                  return (
                    <TableRow
                      key={charge.id}
                      className={chargeRowClassName(tone)}
                    >
                      <TableCell className="whitespace-normal">
                        <div className="space-y-1.5">
                          <p className="font-medium text-[#0c2d4e]">
                            {charge.description}
                          </p>
                          <ChargeTypeBadge type={charge.type} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">
                          {format(charge.dueDate, "MMM d, yyyy")}
                        </p>
                        <p
                          className={
                            overdue
                              ? "text-xs font-medium text-rose-600"
                              : "text-xs text-muted-foreground"
                          }
                        >
                          {overdue
                            ? `Overdue by ${formatDistanceToNowStrict(charge.dueDate)}`
                            : `Due in ${formatDistanceToNowStrict(charge.dueDate)}`}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className={balanceClassName(tone)}>
                          {formatPeso(balance)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          of {formatPeso(charge.amount)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <ChargeStatusBadge
                          status={charge.status}
                          dueDate={charge.dueDate}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
