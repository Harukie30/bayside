import { AppNav } from "@/components/app-nav";
import { BrandWatermark } from "@/components/brand-watermark";
import { ChargeRealtimeRefresh } from "@/components/charge-realtime-refresh";
import { SiteFooter } from "@/components/site-footer";
import { TenantBackdrop } from "@/components/tenant-backdrop";
import { prisma } from "@/lib/prisma";
import { requireTenant } from "@/lib/session";

export const instant = false;

const items = [
  { href: "/tenant", label: "Overview" },
  { href: "/tenant/payments", label: "Payments" },
  { href: "/tenant/contact", label: "Contact" },
];

export default async function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireTenant();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, imageUrl: true },
  });

  const userLabel =
    user?.name ?? session.user.name ?? session.user.email ?? "Tenant";

  return (
    <div className="relative flex h-svh min-h-0 min-w-0 flex-col overflow-hidden">
      <TenantBackdrop />
      <BrandWatermark opacity="opacity-[0.05]" />
      <ChargeRealtimeRefresh />

      <div className="relative z-20 min-w-0 shrink-0">
        <AppNav
          title="My account"
          items={items}
          userLabel={userLabel}
          userEmail={user?.email ?? session.user.email}
          userImageUrl={user?.imageUrl}
        />
      </div>
      <main className="relative z-10 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full min-w-0 max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
          {children}
        </div>
      </main>
      <div className="relative z-20 min-w-0 shrink-0">
        <SiteFooter variant="tenant" />
      </div>
    </div>
  );
}
