import { ChargesClient } from "./charges-client";
import { remainingBalance } from "@/lib/charges";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminChargesPage() {
  const [charges, tenants] = await Promise.all([
    prisma.charge.findMany({
      include: {
        tenant: { include: { room: true } },
        payments: { orderBy: { paidAt: "desc" } },
      },
      orderBy: [{ dueDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.tenant.findMany({
      where: { status: "ACTIVE" },
      include: { room: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  return (
    <ChargesClient
      tenants={tenants.map((tenant) => ({
        id: tenant.id,
        fullName: tenant.fullName,
        roomName: tenant.room.name,
        monthlyRent: tenant.room.monthlyRent,
      }))}
      charges={charges.map((charge) => ({
        id: charge.id,
        tenantId: charge.tenantId,
        description: charge.description,
        type: charge.type,
        amount: charge.amount,
        dueDate: charge.dueDate.toISOString(),
        status: charge.status,
        remaining: remainingBalance(charge.amount, charge.payments),
        tenantName: charge.tenant.fullName,
        roomName: charge.tenant.room.name,
        payments: charge.payments.map((payment) => ({
          id: payment.id,
          amount: payment.amount,
          method: payment.method,
          paidAt: payment.paidAt.toISOString(),
          note: payment.note,
        })),
      }))}
    />
  );
}
