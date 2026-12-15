"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { format } from "date-fns";
import { ChargeStatus, ChargeType } from "@prisma/client";
import { ChargeForm } from "@/components/forms/charge-form";
import { PaymentForm } from "@/components/forms/payment-form";
import { RefreshButton } from "@/components/refresh-button";
import { ChargeStatusBadge } from "@/components/status-badge";
import { TableSkeleton } from "@/components/table-skeleton";
import { isOverdue } from "@/lib/charges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { formatPeso } from "@/lib/money";

type ChargeRow = {
  id: string;
  description: string;
  type: ChargeType;
  amount: number;
  dueDate: string;
  status: ChargeStatus;
  remaining: number;
  tenantName: string;
  roomName: string;
  payments: {
    id: string;
    amount: number;
    method: string;
    paidAt: string;
    note: string | null;
  }[];
};

function ChargesTable({
  charges,
  onPay,
}: {
  charges: ChargeRow[];
  onPay: (charge: ChargeRow) => void;
}) {
  if (charges.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No charges in this filter.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tenant</TableHead>
          <TableHead>Charge</TableHead>
          <TableHead>Due</TableHead>
          <TableHead>Balance</TableHead>
          <TableHead>Status</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {charges.map((charge) => (
          <TableRow key={charge.id}>
            <TableCell>
              <div>
                <p className="font-medium">{charge.tenantName}</p>
                <p className="text-xs text-muted-foreground">{charge.roomName}</p>
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <p>{charge.description}</p>
                <Badge variant="outline">
                  {charge.type === "RENT" ? "Rent" : "Additional"}
                </Badge>
              </div>
            </TableCell>
            <TableCell>
              {format(new Date(charge.dueDate), "MMM d, yyyy")}
            </TableCell>
            <TableCell>
              <div>
                <p>{formatPeso(charge.remaining)}</p>
                <p className="text-xs text-muted-foreground">
                  of {formatPeso(charge.amount)}
                </p>
              </div>
            </TableCell>
            <TableCell>
              <ChargeStatusBadge
                status={charge.status}
                dueDate={new Date(charge.dueDate)}
              />
            </TableCell>
            <TableCell className="text-right">
              {charge.remaining > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPay(charge)}
                >
                  Record payment
                </Button>
              ) : (
                <span className="text-sm text-muted-foreground">Paid</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ChargesClient({
  charges,
  tenants,
}: {
  charges: ChargeRow[];
  tenants: {
    id: string;
    fullName: string;
    roomName: string;
    monthlyRent: number;
  }[];
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [paying, setPaying] = useState<ChargeRow | null>(null);
  const [tab, setTab] = useState("all");
  const [tabLoading, setTabLoading] = useState(false);
  const [, startTabTransition] = useTransition();

  const filtered = useMemo(() => {
    if (tab === "unpaid") {
      return charges.filter(
        (charge) =>
          charge.status === ChargeStatus.UNPAID ||
          charge.status === ChargeStatus.PARTIAL
      );
    }
    if (tab === "overdue") {
      return charges.filter((charge) =>
        isOverdue(new Date(charge.dueDate), charge.status)
      );
    }
    if (tab === "paid") {
      return charges.filter((charge) => charge.status === ChargeStatus.PAID);
    }
    return charges;
  }, [charges, tab]);

  useEffect(() => {
    if (!tabLoading) return;
    const timer = window.setTimeout(() => setTabLoading(false), 280);
    return () => window.clearTimeout(timer);
  }, [tab, tabLoading]);

  function handleTabChange(value: string | number | null) {
    const next = String(value ?? "all");
    if (next === tab) return;
    setTabLoading(true);
    startTabTransition(() => {
      setTab(next);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#0c2d4e]">
            Charges & payments
          </h2>
          <p className="text-muted-foreground">
            Create rent or additionals, then mark payments manually.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton />
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button />}>Create charge</DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create charge</DialogTitle>
              </DialogHeader>
              <ChargeForm
                tenants={tenants}
                onSuccess={() => {
                  setCreateOpen(false);
                  toast.add({
                    title: "Charge created",
                    description: "The tenant can now see this on their account.",
                    type: "success",
                  });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-white/90">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Charges</CardTitle>
          <CardDescription>
            {charges.length === 0
              ? "No charges yet."
              : `${filtered.length} of ${charges.length} shown`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {charges.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Create a rent or additional charge for a tenant.
            </p>
          ) : (
            <Tabs value={tab} onValueChange={handleTabChange}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unpaid">Unpaid</TabsTrigger>
                <TabsTrigger value="overdue">Overdue</TabsTrigger>
                <TabsTrigger value="paid">Paid</TabsTrigger>
              </TabsList>
              <TabsContent value={tab} className="mt-4">
                {tabLoading ? (
                  <TableSkeleton columns={6} rows={5} title={false} />
                ) : (
                  <ChargesTable charges={filtered} onPay={setPaying} />
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!paying} onOpenChange={(next) => !next && setPaying(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
          </DialogHeader>
          {paying ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-muted/50 p-3 text-sm">
                <p className="font-medium">{paying.tenantName}</p>
                <p className="text-muted-foreground">{paying.description}</p>
              </div>
              <PaymentForm
                chargeId={paying.id}
                remaining={paying.remaining}
                onSuccess={() => {
                  setPaying(null);
                  toast.add({
                    title: "Payment recorded",
                    description: "Balance updated for this charge.",
                    type: "success",
                  });
                }}
              />
              {paying.payments.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Previous payments</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paying.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>
                            {format(new Date(payment.paidAt), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>{payment.method}</TableCell>
                          <TableCell className="text-right">
                            {formatPeso(payment.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
