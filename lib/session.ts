import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== Role.ADMIN) {
    redirect("/tenant");
  }
  return session;
}

export async function requireTenant() {
  const session = await requireSession();
  if (session.user.role !== Role.TENANT || !session.user.tenantId) {
    redirect("/admin");
  }
  return session;
}
