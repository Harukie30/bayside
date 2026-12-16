"use server";

import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { Role, TenantStatus } from "@prisma/client";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishTenantsChanged } from "@/lib/realtime";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  contact: z.string().optional(),
  messenger: z.string().min(2, "Messenger account is required"),
  facebook: z.string().min(2, "Facebook account is required"),
  roomId: z.string().min(1, "Please choose a room"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm your password"),
});

export async function registerAction(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    contact: formData.get("contact") || undefined,
    messenger: formData.get("messenger"),
    facebook: formData.get("facebook"),
    roomId: formData.get("roomId"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid account data." };
  }

  if (parsed.data.password !== parsed.data.confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const room = await prisma.room.findUnique({
    where: { id: parsed.data.roomId },
    include: {
      tenants: { where: { status: TenantStatus.ACTIVE } },
    },
  });

  if (!room) {
    return { error: "Selected room was not found." };
  }

  if (room.tenants.length >= room.capacity) {
    return { error: "That room is already full. Choose another room." };
  }

  const passwordHash = await hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: parsed.data.fullName.trim(),
      role: Role.TENANT,
      tenant: {
        create: {
          fullName: parsed.data.fullName.trim(),
          contact: parsed.data.contact?.trim() || null,
          messenger: parsed.data.messenger.trim(),
          facebook: parsed.data.facebook.trim(),
          moveInDate: new Date(),
          status: TenantStatus.ACTIVE,
          roomId: room.id,
        },
      },
    },
  });

  revalidatePath("/admin/tenants");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  publishTenantsChanged({ reason: "tenant_registered" });

  try {
    const result = await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });

    if (result?.error) {
      redirect("/login");
    }
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login");
    }
    throw error;
  }

  redirect("/tenant?welcome=1");
}
