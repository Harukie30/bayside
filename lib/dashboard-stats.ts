import {
  endOfMonth,
  format,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChargeStatus } from "@prisma/client";
import { isOverdue, remainingBalance } from "@/lib/charges";

export type MonthBucket = {
  key: string;
  label: string;
  start: Date;
  end: Date;
  amount: number;
};

export type MethodBucket = {
  method: string;
  amount: number;
};

export type RoomOccupancyPoint = {
  id: string;
  name: string;
  occupied: number;
  capacity: number;
  monthlyRent: number;
};

export function buildMonthRange(months = 6, now = new Date()): MonthBucket[] {
  const buckets: MonthBucket[] = [];

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const anchor = subMonths(now, offset);
    const start = startOfMonth(anchor);
    const end = endOfMonth(anchor);
    buckets.push({
      key: format(start, "yyyy-MM"),
      label: format(start, "MMM"),
      start,
      end,
      amount: 0,
    });
  }

  return buckets;
}

export function fillIncomeByMonth(
  payments: { paidAt: Date; amount: number }[],
  months = 6,
  now = new Date()
): MonthBucket[] {
  const buckets = buildMonthRange(months, now);

  for (const payment of payments) {
    const key = format(payment.paidAt, "yyyy-MM");
    const bucket = buckets.find((row) => row.key === key);
    if (bucket) bucket.amount += payment.amount;
  }

  return buckets;
}

export function sumInRange(
  payments: { paidAt: Date; amount: number }[],
  start: Date,
  end: Date
) {
  return payments.reduce((sum, payment) => {
    const at = payment.paidAt.getTime();
    if (at < start.getTime() || at > end.getTime()) return sum;
    return sum + payment.amount;
  }, 0);
}

export function groupPaymentsByMethod(
  payments: { method: string; amount: number }[]
): MethodBucket[] {
  const map = new Map<string, number>();

  for (const payment of payments) {
    const method = payment.method.trim() || "Other";
    map.set(method, (map.get(method) ?? 0) + payment.amount);
  }

  return [...map.entries()]
    .map(([method, amount]) => ({ method, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeDashboardStats({
  rooms,
  openCharges,
  payments,
  newTenantsThisMonth,
  now = new Date(),
}: {
  rooms: {
    id: string;
    name: string;
    capacity: number;
    monthlyRent: number;
    tenants: { id: string }[];
  }[];
  openCharges: {
    amount: number;
    dueDate: Date;
    status: ChargeStatus;
    payments: { amount: number }[];
  }[];
  payments: { amount: number; paidAt: Date; method: string }[];
  newTenantsThisMonth: number;
  now?: Date;
}) {
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);
  const lastMonthAnchor = subMonths(now, 1);
  const lastMonthStart = startOfMonth(lastMonthAnchor);
  const lastMonthEnd = endOfMonth(lastMonthAnchor);

  const incomeThisMonth = sumInRange(payments, thisMonthStart, thisMonthEnd);
  const incomeLastMonth = sumInRange(payments, lastMonthStart, lastMonthEnd);
  const incomeTrend = fillIncomeByMonth(payments, 6, now);
  const methods = groupPaymentsByMethod(
    payments.filter(
      (payment) =>
        payment.paidAt >= thisMonthStart && payment.paidAt <= thisMonthEnd
    )
  );

  const outstanding = openCharges.reduce(
    (sum, charge) =>
      sum + remainingBalance(charge.amount, charge.payments),
    0
  );

  const overdueAmount = openCharges.reduce((sum, charge) => {
    if (!isOverdue(charge.dueDate, charge.status, now)) return sum;
    return sum + remainingBalance(charge.amount, charge.payments);
  }, 0);

  const expectedMonthlyRent = rooms.reduce(
    (sum, room) => sum + room.monthlyRent * room.tenants.length,
    0
  );

  const occupiedBeds = rooms.reduce((sum, room) => sum + room.tenants.length, 0);
  const totalBeds = rooms.reduce((sum, room) => sum + room.capacity, 0);
  const occupancyPercent =
    totalBeds === 0 ? 0 : Math.round((occupiedBeds / totalBeds) * 100);

  const collectionRate =
    expectedMonthlyRent <= 0
      ? null
      : Math.min(
          100,
          Math.round((incomeThisMonth / expectedMonthlyRent) * 100)
        );

  const incomeChangePercent =
    incomeLastMonth <= 0
      ? incomeThisMonth > 0
        ? 100
        : 0
      : Math.round(
          ((incomeThisMonth - incomeLastMonth) / incomeLastMonth) * 100
        );

  const roomOccupancy: RoomOccupancyPoint[] = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    occupied: room.tenants.length,
    capacity: room.capacity,
    monthlyRent: room.monthlyRent,
  }));

  return {
    incomeThisMonth,
    incomeLastMonth,
    incomeChangePercent,
    incomeTrend,
    methods,
    outstanding,
    overdueAmount,
    expectedMonthlyRent,
    collectionRate,
    occupiedBeds,
    totalBeds,
    occupancyPercent,
    roomOccupancy,
    newTenantsThisMonth,
    thisMonthLabel: format(thisMonthStart, "MMMM yyyy"),
  };
}
