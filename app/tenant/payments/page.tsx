import { format, formatDistanceToNowStrict } from "date-fns";
import Link from "next/link";
import { ChargeStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Invoice01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import {
  balanceClassName,
  ChargePaymentProgress,
  chargeRowClassName,
  ChargeTypeBadge,
  getChargeTone,
} from "@/components/charge-highlights";
import { ChargeStatusBadge } from "@/components/status-badge";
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
import { paidTotal, remainingBalance } from "@/lib/charges";
import { formatPeso } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { requireTenant } from "@/lib/session";

export const instant = false;

export default async function TenantPaymentsPage() {
  const session = await requireTenant();

  const charges = await prisma.charge.findMany({
    where: { tenantId: session.user.tenantId! },
    include: {
      payments: { orderBy: { paidAt: "desc" } },
    },
    orderBy: { dueDate: "desc" },
  });

  const openCharges = charges.filter(
    (charge) =>
      charge.status === ChargeStatus.UNPAID ||
      charge.status === ChargeStatus.PARTIAL
  );
  const outstanding = openCharges.reduce(
    (sum, charge) => sum + remainingBalance(charge.amount, charge.payments),
    0
  );
  const totalPaid = charges.reduce(
    (sum, charge) => sum + paidTotal(charge.payments),
    0
  );
  const paidCharges = charges.filter(
    (charge) => charge.status === ChargeStatus.PAID
  ).length;

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs tracking-[0.2em] text-sky-900/50 uppercase">
          Payments
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-[#0c2d4e] sm:text-4xl">
          Payment history
        </h2>
        <p className="max-w-xl text-sm text-sky-950/65 sm:text-base">
          Charges posted for you and the payments the admin has recorded.
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Card className="bg-white/80">
          <CardHeader className="gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54] ring-1 ring-sky-200/70">
              <HugeiconsIcon icon={Wallet01Icon} strokeWidth={2} />
            </div>
            <div>
              <CardDescription>Still owed</CardDescription>
              <CardTitle className="text-2xl text-[#0c2d4e]">
                {formatPeso(outstanding)}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        <Card className="bg-white/80">
          <CardHeader className="gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54] ring-1 ring-sky-200/70">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} />
            </div>
            <div>
              <CardDescription>Recorded paid</CardDescription>
              <CardTitle className="text-2xl text-[#0c2d4e]">
                {formatPeso(totalPaid)}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        <Card className="bg-white/80">
          <CardHeader className="gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-sky-950/5 text-[#0b3b54] ring-1 ring-sky-200/70">
              <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
            </div>
            <div>
              <CardDescription>Settled charges</CardDescription>
              <CardTitle className="text-2xl text-[#0c2d4e]">
                {paidCharges}
                <span className="ml-1 text-base font-normal text-muted-foreground">
                  / {charges.length}
                </span>
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
      </section>

      <Card className="bg-white/80">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">All charges</CardTitle>
          <CardDescription>
            {charges.length === 0
              ? "No charges yet."
              : `${charges.length} charge${charges.length === 1 ? "" : "s"} on your account`}
          </CardDescription>
          {openCharges.length > 0 ? (
            <CardAction>
              <Link
                href="/tenant"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#0b3b54] underline-offset-4 hover:underline"
              >
                Back to overview
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
              </Link>
            </CardAction>
          ) : null}
        </CardHeader>
        <CardContent>
          {charges.length === 0 ? (
            <div className="rounded-2xl bg-sky-950/[0.03] px-4 py-8 text-center ring-1 ring-sky-200/60">
              <p className="font-heading text-base font-medium text-[#0c2d4e]">
                No charges yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                When the admin posts rent or additionals, they will show up here.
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
                  <TableHead>Payments</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {charges.map((charge) => {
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
                      <TableCell>
                        <div className="space-y-1.5">
                          <p className="font-medium whitespace-normal text-[#0c2d4e]">
                            {charge.description}
                          </p>
                          <ChargeTypeBadge type={charge.type} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">
                          {format(charge.dueDate, "MMM d, yyyy")}
                        </p>
                        {tone === "paid" ? (
                          <p className="text-xs text-teal-700">Settled</p>
                        ) : (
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
                        )}
                      </TableCell>
                      <TableCell>
                        <p className={balanceClassName(tone)}>
                          {formatPeso(balance)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          of {formatPeso(charge.amount)}
                        </p>
                        <ChargePaymentProgress
                          amount={charge.amount}
                          payments={charge.payments}
                          tone={tone}
                        />
                      </TableCell>
                      <TableCell>
                        <ChargeStatusBadge
                          status={charge.status}
                          dueDate={charge.dueDate}
                        />
                      </TableCell>
                      <TableCell>
                        {charge.payments.length === 0 ? (
                          <span className="text-sm text-muted-foreground">
                            None yet
                          </span>
                        ) : (
                          <div className="space-y-1.5 text-sm">
                            {charge.payments.map((payment) => (
                              <div
                                key={payment.id}
                                className="rounded-xl bg-white/80 px-2.5 py-1.5 ring-1 ring-sky-200/60"
                              >
                                <p className="font-medium text-teal-800">
                                  {formatPeso(payment.amount)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {payment.method} ·{" "}
                                  {format(payment.paidAt, "MMM d, yyyy")}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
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
