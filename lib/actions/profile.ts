"use server";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required.")
  .max(80, "Name is too long.");

function extensionFor(type: string) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

function isManagedAvatar(imageUrl: string | null | undefined) {
  return Boolean(imageUrl?.startsWith("/uploads/avatars/"));
}

async function removeManagedAvatar(imageUrl: string | null | undefined) {
  if (!isManagedAvatar(imageUrl) || !imageUrl) return;
  const absolute = path.join(process.cwd(), "public", imageUrl.replace(/^\//, ""));
  try {
    await unlink(absolute);
  } catch {
    // Ignore missing files.
  }
}

export async function updateProfileAction(
  _prev: { error?: string; success?: boolean; imageUrl?: string | null } | undefined,
  formData: FormData
) {
  const session = await requireSession();
  const userId = session.user.id;

  const parsedName = nameSchema.safeParse(String(formData.get("name") ?? ""));
  if (!parsedName.success) {
    return { error: parsedName.error.issues[0]?.message ?? "Invalid name." };
  }

  const removeImage = formData.get("removeImage") === "1";
  const image = formData.get("image");
  const current = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { imageUrl: true },
  });

  let nextImageUrl: string | null | undefined = undefined;

  if (removeImage) {
    await removeManagedAvatar(current.imageUrl);
    nextImageUrl = null;
  } else if (image instanceof File && image.size > 0) {
    if (!ALLOWED_TYPES.has(image.type)) {
      return { error: "Use a JPG, PNG, or WebP image." };
    }
    if (image.size > MAX_BYTES) {
      return { error: "Image must be 2 MB or smaller." };
    }

    const bytes = Buffer.from(await image.arrayBuffer());
    const filename = `${userId}-${Date.now()}.${extensionFor(image.type)}`;
    const absoluteDir = path.join(process.cwd(), "public", "uploads", "avatars");
    await mkdir(absoluteDir, { recursive: true });
    await writeFile(path.join(absoluteDir, filename), bytes);
    await removeManagedAvatar(current.imageUrl);
    nextImageUrl = `/uploads/avatars/${filename}`;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: parsedName.data,
      ...(nextImageUrl !== undefined ? { imageUrl: nextImageUrl } : {}),
    },
    select: { imageUrl: true, name: true },
  });

  if (session.user.role === Role.TENANT && session.user.tenantId) {
    await prisma.tenant.update({
      where: { id: session.user.tenantId },
      data: { fullName: parsedName.data },
    });
  }

  revalidatePath("/tenant");
  revalidatePath("/admin");
  revalidatePath("/", "layout");

  return {
    success: true,
    imageUrl: updated.imageUrl,
  };
}
