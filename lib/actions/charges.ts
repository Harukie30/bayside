"use server";

import { revalidatePath } from "next/cache";
import { ChargeType } from "@prisma/client";
import { z } from "zod";
import { deriveChargeStatus } from "@/lib/charges";
import { prisma } from "@/lib/prisma";
import { publishChargesChanged } from "@/lib/realtime";
import { requireAdmin } from "@/lib/session";

const chargeSchema = z.object({
  tenantId: z.string().min(1),
  type: z.enum(["RENT", "ADDITIONAL"]),
  amount: z.coerce.number().int().min(1),
  description: z.string().min(1),
  dueDate: z.string().min(1),
});

const updateChargeSchema = chargeSchema.extend({
  id: z.string().min(1),
});

const paymentSchema = z.object({
  chargeId: z.string().min(1),
  amount: z.coerce.number().int().min(1),
  method: z.string().min(1),
  note: z.string().optional(),
  paidAt: z.string().optional(),
});

export async function createChargeAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = chargeSchema.safeParse({
    tenantId: formData.get("tenantId"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid charge data." };
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: parsed.data.tenantId },
  });

  if (!tenant) {
    return { error: "Tenant not found." };
  }

  await prisma.charge.create({
    data: {
      tenantId: parsed.data.tenantId,
      type: parsed.data.type as ChargeType,
      amount: parsed.data.amount,
      description: parsed.data.description.trim(),
      dueDate: new Date(parsed.data.dueDate),
    },
  });

  revalidatePath("/admin/charges");
  revalidatePath("/admin");
  revalidatePath("/tenant");
  revalidatePath("/tenant/payments");
  publishChargesChanged({
    tenantId: parsed.data.tenantId,
    reason: "charge_created",
  });
  return { success: true };
}

export async function updateChargeAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = updateChargeSchema.safeParse({
    id: formData.get("id"),
    tenantId: formData.get("tenantId"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid charge data." };
  }

  const [charge, tenant] = await Promise.all([
    prisma.charge.findUnique({
      where: { id: parsed.data.id },
      include: { payments: true },
    }),
    prisma.tenant.findUnique({
      where: { id: parsed.data.tenantId },
    }),
  ]);

  if (!charge) {
    return { error: "Charge not found." };
  }

  if (!tenant) {
    return { error: "Tenant not found." };
  }

  const paid = charge.payments.reduce((sum, payment) => sum + payment.amount, 0);

  if (parsed.data.amount < paid) {
    return {
      error: `Amount can’t be less than payments already recorded (₱${paid}).`,
    };
  }

  await prisma.charge.update({
    where: { id: charge.id },
    data: {
      tenantId: parsed.data.tenantId,
      type: parsed.data.type as ChargeType,
      amount: parsed.data.amount,
      description: parsed.data.description.trim(),
      dueDate: new Date(parsed.data.dueDate),
      status: deriveChargeStatus(parsed.data.amount, charge.payments),
    },
  });

  revalidatePath("/admin/charges");
  revalidatePath("/admin");
  revalidatePath("/tenant");
  revalidatePath("/tenant/payments");
  publishChargesChanged({
    tenantId: parsed.data.tenantId,
    reason: "charge_updated",
  });
  if (charge.tenantId !== parsed.data.tenantId) {
    publishChargesChanged({
      tenantId: charge.tenantId,
      reason: "charge_updated",
    });
  }
  return { success: true };
}

export async function recordPaymentAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = paymentSchema.safeParse({
    chargeId: formData.get("chargeId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    note: formData.get("note") || undefined,
    paidAt: formData.get("paidAt") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid payment data." };
  }

  const charge = await prisma.charge.findUnique({
    where: { id: parsed.data.chargeId },
    include: { payments: true },
  });

  if (!charge) {
    return { error: "Charge not found." };
  }

  const alreadyPaid = charge.payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = charge.amount - alreadyPaid;

  if (remaining <= 0) {
    return { error: "This charge is already fully paid." };
  }

  if (parsed.data.amount > remaining) {
    return {
      error: `Payment exceeds remaining balance of ₱${remaining}.`,
    };
  }

  await prisma.payment.create({
    data: {
      chargeId: charge.id,
      amount: parsed.data.amount,
      method: parsed.data.method.trim(),
      note: parsed.data.note?.trim() || null,
      paidAt: parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date(),
    },
  });

  const updatedPayments = [
    ...charge.payments,
    { amount: parsed.data.amount },
  ];

  await prisma.charge.update({
    where: { id: charge.id },
    data: {
      status: deriveChargeStatus(charge.amount, updatedPayments),
    },
  });

  revalidatePath("/admin/charges");
  revalidatePath("/admin");
  revalidatePath("/tenant");
  revalidatePath("/tenant/payments");
  publishChargesChanged({
    tenantId: charge.tenantId,
    reason: "payment_recorded",
  });
  return { success: true };
}
