import { AdminShell } from "@/components/admin-shell";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  let user: { name: string | null; email: string; imageUrl: string | null } | null =
    null;
  try {
    user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, imageUrl: true },
    });
  } catch (error) {
    console.warn("Admin layout user lookup fell back to session:", error);
  }

  const userLabel =
    user?.name ?? session.user.name ?? session.user.email ?? "Admin";

  return (
    <AdminShell
      userLabel={userLabel}
      userEmail={user?.email ?? session.user.email}
      userImageUrl={user?.imageUrl}
      footer={<SiteFooter variant="admin" />}
    >
      {children}
    </AdminShell>
  );
}
