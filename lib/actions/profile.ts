"use server";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { del, put } from "@vercel/blob";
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

function shouldUseBlobStorage() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_STORE_ID ||
      process.env.VERCEL
  );
}

function isLocalAvatar(imageUrl: string | null | undefined) {
  return Boolean(imageUrl?.startsWith("/uploads/avatars/"));
}

function isBlobAvatar(imageUrl: string | null | undefined) {
  if (!imageUrl) return false;
  try {
    const host = new URL(imageUrl).hostname;
    return host.endsWith(".public.blob.vercel-storage.com") || host.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

function isManagedAvatar(imageUrl: string | null | undefined) {
  return isLocalAvatar(imageUrl) || isBlobAvatar(imageUrl);
}

async function removeManagedAvatar(imageUrl: string | null | undefined) {
  if (!imageUrl || !isManagedAvatar(imageUrl)) return;

  if (isBlobAvatar(imageUrl)) {
    try {
      await del(imageUrl);
    } catch {
      // Ignore missing remote files.
    }
    return;
  }

  const absolute = path.join(
    process.cwd(),
    "public",
    imageUrl.replace(/^\//, "")
  );
  try {
    await unlink(absolute);
  } catch {
    // Ignore missing files.
  }
}

async function saveAvatar(file: File, userId: string) {
  const filename = `avatars/${userId}-${Date.now()}.${extensionFor(file.type)}`;

  if (shouldUseBlobStorage()) {
    try {
      const blob = await put(filename, file, {
        access: "public",
        addRandomSuffix: false,
        contentType: file.type,
      });
      return blob.url;
    } catch (error) {
      if (process.env.VERCEL) {
        throw new Error(
          "Image uploads need a Vercel Blob store. Create one in Vercel → Storage → Blob, connect it to this project, then redeploy."
        );
      }
      // Local/dev without Blob credentials: fall through to disk.
      if (process.env.NODE_ENV === "development") {
        console.warn("Vercel Blob upload failed; using local disk.", error);
      } else {
        throw error;
      }
    }
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const absoluteDir = path.join(process.cwd(), "public", "uploads", "avatars");
  await mkdir(absoluteDir, { recursive: true });
  const localName = `${userId}-${Date.now()}.${extensionFor(file.type)}`;
  await writeFile(path.join(absoluteDir, localName), bytes);
  return `/uploads/avatars/${localName}`;
}

export async function updateProfileAction(
  _prev:
    | { error?: string; success?: boolean; imageUrl?: string | null }
    | undefined,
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

  try {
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

      nextImageUrl = await saveAvatar(image, userId);
      await removeManagedAvatar(current.imageUrl);
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Could not update profile photo.";
    return { error: message };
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

const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters");

export async function changePasswordAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  const session = await requireSession();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const parsed = passwordSchema.safeParse(newPassword);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match." };
  }

  if (currentPassword === newPassword) {
    return { error: "Choose a password different from your current one." };
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });

  const valid = await compare(currentPassword, user.passwordHash);
  if (!valid) {
    return { error: "Current password is incorrect." };
  }

  const passwordHash = await hash(parsed.data, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash },
  });

  await prisma.passwordResetToken.deleteMany({
    where: { userId: session.user.id, usedAt: null },
  });

  return { success: true };
}
