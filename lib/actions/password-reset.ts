"use server";

import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isEmailConfigured, sendPasswordResetEmail } from "@/lib/email";

const RESET_TTL_MS = 60 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 2 * 60 * 1000;

const emailSchema = z.string().trim().email();
const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters");

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

const genericRequestMessage =
  "If that email is registered, we sent a password reset link. Check your inbox.";

export async function requestPasswordResetAction(
  _prev: { error?: string; success?: boolean; message?: string } | undefined,
  formData: FormData
) {
  const parsed = emailSchema.safeParse(String(formData.get("email") ?? ""));
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  if (!isEmailConfigured()) {
    return {
      error:
        "Password reset email is not set up yet. Ask the admin to add RESEND_API_KEY, or contact them for a manual reset.",
    };
  }

  const email = parsed.data.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });

  // Always look successful to avoid email enumeration, unless email infra fails.
  if (!user) {
    return { success: true, message: genericRequestMessage };
  }

  const latest = await prisma.passwordResetToken.findFirst({
    where: { userId: user.id, usedAt: null },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });

  if (
    latest &&
    Date.now() - latest.createdAt.getTime() < REQUEST_COOLDOWN_MS
  ) {
    return { success: true, message: genericRequestMessage };
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  await prisma.passwordResetToken.deleteMany({
    where: { userId: user.id, usedAt: null },
  });

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  try {
    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      token,
    });
  } catch (error) {
    await prisma.passwordResetToken.deleteMany({
      where: { tokenHash },
    });
    const message =
      error instanceof Error
        ? error.message
        : "Could not send the reset email.";
    return { error: message };
  }

  return { success: true, message: genericRequestMessage };
}

export async function resetPasswordAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  const token = String(formData.get("token") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!token) {
    return { error: "This reset link is missing or invalid." };
  }

  const parsedPassword = passwordSchema.safeParse(password);
  if (!parsedPassword.success) {
    return {
      error: parsedPassword.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      usedAt: true,
    },
  });

  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    return {
      error: "This reset link is invalid or has expired. Request a new one.",
    };
  }

  const passwordHash = await hash(parsedPassword.data, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.deleteMany({
      where: {
        userId: record.userId,
        usedAt: null,
        id: { not: record.id },
      },
    }),
  ]);

  return { success: true };
}
