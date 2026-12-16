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
    // Let Auth.js set the session cookie and redirect in one response.
    // redirect: false is flaky on Vercel (cookie may not stick before /admin).
    await signIn("credentials", {
      email,
      password,
      redirectTo:
        existingUser.role === Role.ADMIN ? "/admin" : "/tenant",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  // signIn with redirectTo should not return on success.
  redirect(existingUser.role === Role.ADMIN ? "/admin" : "/tenant");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
