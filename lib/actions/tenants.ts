"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { Role, TenantStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DEFAULT_TENANT_PASSWORD } from "@/lib/passwords";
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
  password: z.string().min(6).default(DEFAULT_TENANT_PASSWORD),
});

const updateTenantSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(1),
  contact: optionalText,
  messenger: optionalText,
  facebook: optionalText,
  roomId: z.string().min(1),
  moveInDate: z.string().min(1),
  email: z.string().email(),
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

export async function updateTenantAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = updateTenantSchema.safeParse({
    id: formData.get("id"),
    fullName: formData.get("fullName"),
    contact: formData.get("contact") || undefined,
    messenger: formData.get("messenger") || undefined,
    facebook: formData.get("facebook") || undefined,
    roomId: formData.get("roomId"),
    moveInDate: formData.get("moveInDate"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid tenant data." };
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: parsed.data.id },
    select: {
      id: true,
      userId: true,
      status: true,
      roomId: true,
    },
  });

  if (!tenant) {
    return { error: "Tenant not found." };
  }

  const email = parsed.data.email.toLowerCase();
  const emailOwner = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (emailOwner && emailOwner.id !== tenant.userId) {
    return { error: "Email is already in use." };
  }

  if (parsed.data.roomId !== tenant.roomId) {
    const room = await prisma.room.findUnique({
      where: { id: parsed.data.roomId },
      include: {
        tenants: { where: { status: TenantStatus.ACTIVE } },
      },
    });
    if (!room) {
      return { error: "Room not found." };
    }
    const occupied = room.tenants.filter((row) => row.id !== tenant.id).length;
    if (
      tenant.status === TenantStatus.ACTIVE &&
      occupied >= room.capacity
    ) {
      return { error: "Room is already at full capacity." };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.tenant.update({
      where: { id: tenant.id },
      data: {
        fullName: parsed.data.fullName,
        contact: parsed.data.contact,
        messenger: parsed.data.messenger,
        facebook: parsed.data.facebook,
        moveInDate: new Date(parsed.data.moveInDate),
        room: { connect: { id: parsed.data.roomId } },
      },
    });

    if (tenant.userId) {
      await tx.user.update({
        where: { id: tenant.userId },
        data: {
          email,
          name: parsed.data.fullName,
        },
      });
    }
  });

  revalidatePath("/admin/tenants");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  return { success: true };
}

export async function resetTenantPasswordAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Tenant not found." };

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    select: { id: true, userId: true, fullName: true },
  });

  if (!tenant?.userId) {
    return { error: "This tenant has no login account." };
  }

  const passwordHash = await hash(DEFAULT_TENANT_PASSWORD, 10);
  await prisma.user.update({
    where: { id: tenant.userId },
    data: { passwordHash },
  });

  // Invalidate any outstanding self-serve reset links.
  await prisma.passwordResetToken.deleteMany({
    where: { userId: tenant.userId, usedAt: null },
  });

  revalidatePath("/admin/tenants");
  return {
    success: true,
    message: `Password for ${tenant.fullName} was reset to ${DEFAULT_TENANT_PASSWORD}.`,
  };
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
