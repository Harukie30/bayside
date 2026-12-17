"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const roomSchema = z.object({
  name: z.string().min(1, "Room name is required"),
  capacity: z.coerce.number().int().min(1),
  monthlyRent: z.coerce.number().int().min(1),
});

export async function createRoomAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = roomSchema.safeParse({
    name: formData.get("name"),
    capacity: formData.get("capacity"),
    monthlyRent: formData.get("monthlyRent"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid room data." };
  }

  try {
    await prisma.room.create({
      data: {
        name: parsed.data.name.trim(),
        capacity: parsed.data.capacity,
        monthlyRent: parsed.data.monthlyRent,
      },
    });
  } catch {
    return { error: "Could not create room. Name may already exist." };
  }

  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  return { success: true };
}

export async function updateRoomAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const parsed = roomSchema.safeParse({
    name: formData.get("name"),
    capacity: formData.get("capacity"),
    monthlyRent: formData.get("monthlyRent"),
  });

  if (!id || !parsed.success) {
    return { error: "Invalid room data." };
  }

  const activeCount = await prisma.tenant.count({
    where: { roomId: id, status: "ACTIVE" },
  });

  if (parsed.data.capacity < activeCount) {
    return {
      error: `Capacity cannot be below current occupancy (${activeCount}).`,
    };
  }

  try {
    await prisma.room.update({
      where: { id },
      data: {
        name: parsed.data.name.trim(),
        capacity: parsed.data.capacity,
        monthlyRent: parsed.data.monthlyRent,
      },
    });
  } catch {
    return { error: "Could not update room." };
  }

  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteRoomAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Room not found." };
  }

  const room = await prisma.room.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      _count: { select: { tenants: true } },
    },
  });

  if (!room) {
    return { error: "Room not found." };
  }

  if (room._count.tenants > 0) {
    return {
      error:
        "Move or delete tenants assigned to this room before deleting it.",
    };
  }

  await prisma.room.delete({ where: { id: room.id } });

  revalidatePath("/admin/rooms");
  revalidatePath("/admin/tenants");
  revalidatePath("/admin");
  return { success: true, name: room.name };
}
