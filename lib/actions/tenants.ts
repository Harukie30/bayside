"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { Role, TenantStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { publishTenantsChanged } from "@/lib/realtime";
import { requireAdmin } from "@/lib/session";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const tenantSchema = z.object({
  fullName: z.string().min(1),
  contact: optionalText,
  messenger: optionalText,
  facebook: optionalText,
  roomId: z.string().min(1),
  moveInDate: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function createTenantAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = tenantSchema.safeParse({
    fullName: formData.get("fullName"),
    contact: formData.get("contact") || undefined,
    messenger: formData.get("messenger") || undefined,
    facebook: formData.get("facebook") || undefined,
    roomId: formData.get("roomId"),
    moveInDate: formData.get("moveInDate"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid tenant data." };
  }

  const room = await prisma.room.findUnique({
    where: { id: parsed.data.roomId },
    include: {
      tenants: { where: { status: TenantStatus.ACTIVE } },
    },
  });

  if (!room) {
    return { error: "Room not found." };
  }

  if (room.tenants.length >= room.capacity) {
    return { error: "Room is already at full capacity." };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email is already in use." };
  }

  const passwordHash = await hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: parsed.data.fullName,
      role: Role.TENANT,
      tenant: {
        create: {
          fullName: parsed.data.fullName,
          contact: parsed.data.contact,
          messenger: parsed.data.messenger,
          facebook: parsed.data.facebook,
          moveInDate: new Date(parsed.data.moveInDate),
          status: TenantStatus.ACTIVE,
          roomId: parsed.data.roomId,
        },
      },
    },
  });

  revalidatePath("/admin/tenants");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  publishTenantsChanged({ reason: "tenant_created" });
  return { success: true };
}

export async function updateTenantStatusAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as TenantStatus;

  if (!id || !Object.values(TenantStatus).includes(status)) {
    return;
  }

  await prisma.tenant.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/admin/tenants");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
}

export async function deleteTenantAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      user: { select: { id: true, imageUrl: true } },
    },
  });

  if (!tenant) return;

  // Charges/payments cascade from Tenant. Remove the login user too.
  await prisma.tenant.delete({ where: { id: tenant.id } });

  if (tenant.userId) {
    await prisma.user.delete({ where: { id: tenant.userId } });
  }

  revalidatePath("/admin/tenants");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin/charges");
  revalidatePath("/admin");
  publishTenantsChanged({ reason: "tenant_deleted" });
}
