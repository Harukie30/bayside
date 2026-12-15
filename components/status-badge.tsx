import { ChargeStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { getChargeTone } from "@/components/charge-highlights";

export function ChargeStatusBadge({
  status,
  dueDate,
}: {
  status: ChargeStatus;
  dueDate: Date;
}) {
  const tone = getChargeTone(status, dueDate);

  if (tone === "paid") {
    return (
      <Badge
        variant="secondary"
        className="border-teal-200 bg-teal-50 text-teal-800"
      >
        <span className="size-1.5 rounded-full bg-teal-500" />
        Paid
      </Badge>
    );
  }

  if (tone === "overdue") {
    return (
      <Badge variant="destructive" className="gap-1.5">
        <span className="size-1.5 rounded-full bg-rose-500" />
        Overdue
      </Badge>
    );
  }

  if (tone === "partial") {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 bg-amber-50 text-amber-900"
      >
        <span className="size-1.5 rounded-full bg-amber-500" />
        Partial
      </Badge>
    );
  }

  return (
    <Badge className="gap-1.5 bg-sky-700 text-sky-50 hover:bg-sky-700">
      <span className="size-1.5 rounded-full bg-sky-200" />
      Due
    </Badge>
  );
}
