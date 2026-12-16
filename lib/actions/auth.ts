"use server";

import { AuthError } from "next-auth";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function loginAction(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  // Prefer an explicit DB check so empty/unseeded deploys get a clear error.
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  if (!existingUser) {
    return {
      error:
        "No account found for that email. Seed the database (pnpm db:seed) or create an account first.",
    };
  }

  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error || result?.ok === false) {
      return { error: "Invalid email or password." };
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  // Don't call auth() here — the session cookie may not be visible in this
  // same request after signIn({ redirect: false }).
  redirect(existingUser.role === Role.ADMIN ? "/admin" : "/tenant");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
