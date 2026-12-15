import { ChargeStatus, ChargeType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { isOverdue, paidTotal } from "@/lib/charges";
import { cn } from "cn";

export type ChargeTone = "paid" | "overdue" | "partial" | "due";

export function getChargeTone(
  status: ChargeStatus,
  dueDate: Date
): ChargeTone {
  if (status === ChargeStatus.PAID) return "paid";
  if (isOverdue(dueDate, status)) return "overdue";
  if (status === ChargeStatus.PARTIAL) return "partial";
  return "due";
}

export function chargeRowClassName(tone: ChargeTone) {
  return cn(
    "border-l-4",
    tone === "overdue" &&
      "border-l-rose-500 !bg-rose-50/80 hover:!bg-rose-50 data-[state=selected]:!bg-rose-50",
    tone === "partial" &&
      "border-l-amber-500 !bg-amber-50/70 hover:!bg-amber-50 data-[state=selected]:!bg-amber-50",
    tone === "due" &&
      "border-l-sky-500 !bg-sky-50/60 hover:!bg-sky-50 data-[state=selected]:!bg-sky-50",
    tone === "paid" &&
      "border-l-teal-500 !bg-teal-50/50 hover:!bg-teal-50/80 data-[state=selected]:!bg-teal-50/80"
  );
}

export function balanceClassName(tone: ChargeTone) {
  return cn(
    "font-semibold tabular-nums",
    tone === "overdue" && "text-rose-700",
    tone === "partial" && "text-amber-800",
    tone === "due" && "text-[#0b3b54]",
    tone === "paid" && "text-teal-800"
  );
}

export function ChargeTypeBadge({ type }: { type: ChargeType }) {
  if (type === ChargeType.RENT) {
    return (
      <Badge
        variant="outline"
        className="border-sky-200 bg-sky-50 text-[#0b3b54]"
      >
        Rent
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="border-violet-200 bg-violet-50 text-violet-800"
    >
      Additional
    </Badge>
  );
}

export function ChargePaymentProgress({
  amount,
  payments,
  tone,
}: {
  amount: number;
  payments: { amount: number }[];
  tone: ChargeTone;
}) {
  const paid = paidTotal(payments);
  const percent = amount <= 0 ? 0 : Math.min(100, Math.round((paid / amount) * 100));

  return (
    <div className="mt-2 max-w-[9rem] space-y-1">
      <div className="h-1.5 overflow-hidden rounded-full bg-sky-950/10">
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            tone === "paid" && "bg-teal-500",
            tone === "partial" && "bg-amber-500",
            tone === "overdue" && "bg-rose-500",
            tone === "due" && "bg-sky-500"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">{percent}% paid</p>
    </div>
  );
}
