"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut, auth } from "@/lib/auth";

export async function loginAction(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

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

  const session = await auth();
  if (!session?.user) {
    return {
      error:
        "Sign in failed. If this is a new deploy, the database may still need seeding.",
    };
  }

  redirect(session.user.role === "ADMIN" ? "/admin" : "/tenant");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
