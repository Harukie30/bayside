"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { ChargeStatus, ChargeType } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Door01Icon,
  Invoice01Icon,
  Money01Icon,
} from "@hugeicons/core-free-icons";
import {
  balanceClassName,
  chargeRowClassName,
  ChargePaymentProgress,
  ChargeTypeBadge,
  getChargeTone,
} from "@/components/charge-highlights";
import { ChargeForm } from "@/components/forms/charge-form";
import { PaymentForm } from "@/components/forms/payment-form";
import { RefreshButton } from "@/components/refresh-button";
import { ChargeStatusBadge } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { TableSkeleton } from "@/components/table-skeleton";
import {
  TableEmptyState,
  TableToolbar,
} from "@/components/table-toolbar";
import { isOverdue } from "@/lib/charges";
import {
  TABLE_PAGE_SIZE,
  TABLE_SCROLL_CONTAINER_TALL_CLASS,
  TABLE_STICKY_HEADER_CLASS,
} from "@/lib/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";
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
  DialogDescription,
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
import { useTableRefresh } from "@/hooks/use-table-refresh";
import { formatPeso } from "@/lib/money";

type ChargeTypeFilter = "all" | ChargeType;

type ChargeRow = {
  id: string;
  tenantId: string;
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
  onEdit,
}: {
  charges: ChargeRow[];
  onPay: (charge: ChargeRow) => void;
  onEdit: (charge: ChargeRow) => void;
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ChargeTypeFilter>("all");
  const [pageSize, setPageSize] = useState(TABLE_PAGE_SIZE);

  const filteredCharges = useMemo(() => {
    const query = search.trim().toLowerCase();

    return charges.filter((charge) => {
      if (typeFilter !== "all" && charge.type !== typeFilter) return false;
      if (!query) return true;

      return (
        charge.tenantName.toLowerCase().includes(query) ||
        charge.roomName.toLowerCase().includes(query) ||
        charge.description.toLowerCase().includes(query)
      );
    });
  }, [charges, search, typeFilter]);

  const {
    page,
    pageCount,
    pageItems,
    startIndex,
    endIndex,
    totalItems,
    needsScroll,
    setPage,
    resetPage,
  } = useTablePagination(filteredCharges, pageSize);

  useEffect(() => {
    resetPage();
  }, [search, typeFilter, charges, resetPage]);

  const toolbar = (
    <TableToolbar
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search tenant, room, or charge…"
      searchLabel="Search charges"
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      filters={[
        {
          value: typeFilter,
          onValueChange: (value) =>
            setTypeFilter((value as ChargeTypeFilter) || "all"),
          placeholder: "Type",
          options: [
            { value: "all", label: "All types" },
            { value: ChargeType.RENT, label: "Rent" },
            { value: ChargeType.ADDITIONAL, label: "Additional" },
          ],
        },
      ]}
    />
  );

  if (charges.length === 0) {
    return (
      <TableEmptyState
        title="No charges in this filter"
        description="Try another tab or create a new charge."
      />
    );
  }

  if (filteredCharges.length === 0) {
    return (
      <>
        {toolbar}
        <TableEmptyState
          title="No matching charges"
          description="Try a different search or clear the type filter."
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <Table
        className="min-w-[48rem]"
        containerClassName={
          needsScroll ? TABLE_SCROLL_CONTAINER_TALL_CLASS : undefined
        }
      >
        <TableHeader
          className={needsScroll ? TABLE_STICKY_HEADER_CLASS : undefined}
        >
          <TableRow>
            <TableHead>Tenant</TableHead>
            <TableHead>Charge</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Balance</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageItems.map((charge) => {
            const dueDate = new Date(charge.dueDate);
            const tone = getChargeTone(charge.status, dueDate);
            const overdue = tone === "overdue";

            return (
              <TableRow key={charge.id} className={chargeRowClassName(tone)}>
                <TableCell>
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-heading font-semibold whitespace-normal text-[#0c2d4e]">
                      {charge.tenantName}
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-950/[0.04] px-2.5 py-1 text-xs font-medium text-[#0b3b54] ring-1 ring-sky-200/70">
                      <HugeiconsIcon
                        icon={Door01Icon}
                        strokeWidth={2}
                        className="size-3.5 shrink-0"
                      />
                      {charge.roomName}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-normal">
                  <div className="space-y-1.5">
                    <p className="font-medium text-[#0c2d4e]">
                      {charge.description}
                    </p>
                    <ChargeTypeBadge type={charge.type} />
                  </div>
                </TableCell>
                <TableCell>
                  <p className="whitespace-nowrap font-medium text-sky-950/85">
                    {format(dueDate, "MMM d, yyyy")}
                  </p>
                  {charge.status !== ChargeStatus.PAID ? (
                    <p
                      className={
                        overdue
                          ? "mt-0.5 text-xs font-medium text-rose-600"
                          : "mt-0.5 text-xs text-muted-foreground"
                      }
                    >
                      {overdue
                        ? `Overdue by ${formatDistanceToNowStrict(dueDate)}`
                        : `Due in ${formatDistanceToNowStrict(dueDate)}`}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Settled
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <p className={balanceClassName(tone)}>
                    {formatPeso(charge.remaining)}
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
                  <ChargeStatusBadge status={charge.status} dueDate={dueDate} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-sky-200/80 bg-white/80"
                      onClick={() => onEdit(charge)}
                    >
                      Edit
                    </Button>
                    {charge.remaining > 0 ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 border-sky-200/80 bg-white/80"
                        onClick={() => onPay(charge)}
                      >
                        <HugeiconsIcon icon={Money01Icon} strokeWidth={2} />
                        Record payment
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200/80">
                        <span className="size-1.5 rounded-full bg-teal-500" />
                        Paid
                      </span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <TablePagination
        page={page}
        pageCount={pageCount}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        label="charges"
        pageSize={pageSize}
      />
    </>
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
  const [editing, setEditing] = useState<ChargeRow | null>(null);
  const [paying, setPaying] = useState<ChargeRow | null>(null);
  const [tab, setTab] = useState("all");
  const [tabLoading, setTabLoading] = useState(false);
  const [, startTabTransition] = useTransition();
  const { pending: refreshing, refresh } = useTableRefresh();
  const tableBusy = refreshing || tabLoading;

  const counts = useMemo(() => {
    let unpaidTab = 0;
    let overdue = 0;
    let paid = 0;
    let open = 0;
    let outstanding = 0;

    for (const charge of charges) {
      if (charge.status === ChargeStatus.PAID) {
        paid += 1;
        continue;
      }

      outstanding += charge.remaining;
      open += 1;

      if (
        charge.status === ChargeStatus.UNPAID ||
        charge.status === ChargeStatus.PARTIAL
      ) {
        unpaidTab += 1;
      }

      if (isOverdue(new Date(charge.dueDate), charge.status)) {
        overdue += 1;
      }
    }

    return { unpaidTab, overdue, paid, open, outstanding };
  }, [charges]);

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
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-sky-50">
            Charges & payments
          </h2>
          <p className="text-sky-100/70">
            Create rent or additionals, then mark payments manually.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton
            pending={refreshing}
            onRefresh={refresh}
            className="border-white/20 bg-white/10 text-sky-50 hover:bg-white/16 hover:text-white"
          />
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger
              render={
                <Button className="gap-1.5 bg-sky-950 text-sky-50 hover:bg-sky-900" />
              }
            >
              <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
              Create charge
            </DialogTrigger>
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
              <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
                <DialogHeader className="relative gap-2">
                  <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
                    Abella Bayside
                  </p>
                  <DialogTitle className="font-heading text-2xl text-white">
                    Create charge
                  </DialogTitle>
                  <DialogDescription className="text-sm text-sky-100/75">
                    Post rent or an additional charge to a tenant account.
                  </DialogDescription>
                </DialogHeader>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
                <ChargeForm
                  tenants={tenants}
                  onSuccess={() => {
                    setCreateOpen(false);
                    toast.add({
                      title: "Charge created",
                      description:
                        "The tenant can now see this on their account.",
                      type: "success",
                    });
                  }}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-white/90">
        <CardHeader className="gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-[#0c2d4e]">Charges</CardTitle>
            <CardDescription>
              {charges.length === 0
                ? "No charges yet."
                : `${filtered.length} of ${charges.length} shown`}
            </CardDescription>
          </div>
          {charges.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-900 ring-1 ring-sky-200/80">
                <span className="size-1.5 rounded-full bg-sky-500" />
                {counts.open} open
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 ring-1 ring-rose-200/80">
                <span className="size-1.5 rounded-full bg-rose-500" />
                {counts.overdue} overdue
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200/80">
                <span className="size-1.5 rounded-full bg-teal-500" />
                {counts.paid} paid
              </span>
              {counts.outstanding > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-950/[0.04] px-2.5 py-1 text-xs font-semibold text-[#0b3b54] ring-1 ring-sky-200/70">
                  {formatPeso(counts.outstanding)} due
                </span>
              ) : null}
            </div>
          ) : null}
        </CardHeader>
        <CardContent>
          {charges.length === 0 ? (
            <div className="rounded-2xl bg-sky-950/[0.03] px-4 py-8 text-center ring-1 ring-sky-200/60">
              <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl bg-white text-[#0b3b54] ring-1 ring-sky-200/80">
                <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
              </div>
              <p className="font-heading text-base font-medium text-[#0c2d4e]">
                No charges yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a rent or additional charge for a tenant.
              </p>
            </div>
          ) : (
            <Tabs value={tab} onValueChange={handleTabChange}>
              <TabsList>
                <TabsTrigger value="all">All ({charges.length})</TabsTrigger>
                <TabsTrigger value="unpaid">
                  Unpaid ({counts.unpaidTab})
                </TabsTrigger>
                <TabsTrigger value="overdue">
                  Overdue ({counts.overdue})
                </TabsTrigger>
                <TabsTrigger value="paid">Paid ({counts.paid})</TabsTrigger>
              </TabsList>
              <TabsContent value={tab} className="mt-4">
                {tableBusy ? (
                  <TableSkeleton columns={6} rows={5} title={false} />
                ) : (
                  <ChargesTable
                    key={tab}
                    charges={filtered}
                    onPay={setPaying}
                    onEdit={setEditing}
                  />
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!editing}
        onOpenChange={(next) => !next && setEditing(null)}
      >
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
          <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
            <DialogHeader className="relative gap-2">
              <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
                Abella Bayside
              </p>
              <DialogTitle className="font-heading text-2xl text-white">
                Edit charge
              </DialogTitle>
              <DialogDescription className="text-sm text-sky-100/75">
                {editing
                  ? `${editing.tenantName} · ${editing.description}`
                  : "Update this charge."}
              </DialogDescription>
            </DialogHeader>
          </div>
          {editing ? (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
              <ChargeForm
                key={editing.id}
                tenants={
                  tenants.some((tenant) => tenant.id === editing.tenantId)
                    ? tenants
                    : [
                        {
                          id: editing.tenantId,
                          fullName: editing.tenantName,
                          roomName: editing.roomName,
                          monthlyRent: editing.amount,
                        },
                        ...tenants,
                      ]
                }
                charge={{
                  id: editing.id,
                  tenantId: editing.tenantId,
                  type: editing.type,
                  amount: editing.amount,
                  description: editing.description,
                  dueDate: editing.dueDate,
                }}
                onSuccess={() => {
                  setEditing(null);
                  toast.add({
                    title: "Charge updated",
                    description: "Changes were saved.",
                    type: "success",
                  });
                }}
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!paying} onOpenChange={(next) => !next && setPaying(null)}>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
          <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
            <DialogHeader className="relative gap-2">
              <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
                Abella Bayside
              </p>
              <DialogTitle className="font-heading text-2xl text-white">
                Record payment
              </DialogTitle>
              <DialogDescription className="text-sm text-sky-100/75">
                {paying
                  ? `${paying.tenantName} · ${paying.description}`
                  : "Apply a payment to this charge."}
              </DialogDescription>
            </DialogHeader>
          </div>
          {paying ? (
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-sky-950/[0.03] px-3 py-2.5 ring-1 ring-sky-200/60">
                  <p className="text-[10px] tracking-[0.14em] text-sky-900/45 uppercase">
                    Remaining
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-semibold text-[#0c2d4e]">
                    {formatPeso(paying.remaining)}
                  </p>
                </div>
                <div className="rounded-2xl bg-sky-950/[0.03] px-3 py-2.5 ring-1 ring-sky-200/60">
                  <p className="text-[10px] tracking-[0.14em] text-sky-900/45 uppercase">
                    Total
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-semibold text-[#0c2d4e]">
                    {formatPeso(paying.amount)}
                  </p>
                </div>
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
                  <p className="text-sm font-medium text-[#0c2d4e]">
                    Previous payments
                  </p>
                  <Table className="min-w-0">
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
                          <TableCell className="text-right tabular-nums">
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
