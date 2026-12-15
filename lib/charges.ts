import { ChargeStatus } from "@prisma/client";

export function paidTotal(
  payments: { amount: number }[]
): number {
  return payments.reduce((sum, payment) => sum + payment.amount, 0);
}

export function remainingBalance(
  amount: number,
  payments: { amount: number }[]
): number {
  return Math.max(amount - paidTotal(payments), 0);
}

export function deriveChargeStatus(
  amount: number,
  payments: { amount: number }[]
): ChargeStatus {
  const paid = paidTotal(payments);
  if (paid <= 0) return ChargeStatus.UNPAID;
  if (paid >= amount) return ChargeStatus.PAID;
  return ChargeStatus.PARTIAL;
}

export function isOverdue(
  dueDate: Date,
  status: ChargeStatus,
  now = new Date()
) {
  if (status === ChargeStatus.PAID) return false;
  const due = new Date(dueDate);
  due.setHours(23, 59, 59, 999);
  return due < now;
}
