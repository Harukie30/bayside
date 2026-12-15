"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  Door01Icon,
  Invoice01Icon,
  Loading03Icon,
  MessengerIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { BrandLogo } from "@/components/brand-logo";
import { BrandWatermark } from "@/components/brand-watermark";
import { ChargeRealtimeRefresh } from "@/components/charge-realtime-refresh";
import { ProfileModal } from "@/components/profile-modal";
import { HeaderSignOutButton } from "@/components/sign-out-button";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

type NavItem = {
  href: string;
  label: string;
  icon: typeof DashboardSquare01Icon;
};

const adminItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: DashboardSquare01Icon },
  { href: "/admin/rooms", label: "Rooms", icon: Door01Icon },
  { href: "/admin/tenants", label: "Tenants", icon: UserMultiple02Icon },
  { href: "/admin/charges", label: "Charges", icon: Invoice01Icon },
  { href: "/admin/contact", label: "Contact", icon: MessengerIcon },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AdminSidebarNav({
  onNavigate,
  userLabel,
  userImageUrl,
  onEditProfile,
}: {
  onNavigate: (item: NavItem) => void;
  userLabel: string;
  userImageUrl?: string | null;
  onEditProfile: () => void;
}) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#0b3b54_0%,#0c4a6e_55%,#115e75_100%)]" />
      <div className="pointer-events-none absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.22),transparent_70%)] blur-2xl" />
      <div className="pointer-events-none absolute right-[-20%] bottom-10 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.16),transparent_70%)] blur-2xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <SidebarHeader className="relative z-10 gap-3 px-3 py-4">
        <div className="flex items-center gap-3">
          <BrandLogo size="sm" className="ring-white/25" />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-[10px] tracking-[0.22em] text-sky-100/55 uppercase">
              Est. 2000
            </p>
            <p className="truncate font-heading text-sm font-semibold text-sky-50">
              Abella
            </p>
            <p className="truncate text-xs text-sky-100/60">
              Bayside Boarding House
            </p>
          </div>
        </div>
      </SidebarHeader>

      <div className="relative z-10 mx-3 h-px bg-gradient-to-r from-transparent via-sky-100/25 to-transparent group-data-[collapsible=icon]:mx-2" />

      <SidebarContent className="relative z-10">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sky-100/45">
            Manage
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminItems.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      type="button"
                      isActive={active}
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                      className={
                        active
                          ? "bg-white/12 text-sky-50 shadow-[inset_0_0_0_1px_rgba(186,230,253,0.18)] hover:bg-white/14 hover:text-sky-50"
                          : "text-sky-100/75 hover:bg-white/8 hover:text-sky-50"
                      }
                      onClick={(event) => {
                        if (
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey ||
                          event.button !== 0
                        ) {
                          return;
                        }
                        event.preventDefault();
                        if (isMobile) setOpenMobile(false);
                        onNavigate(item);
                      }}
                    >
                      <HugeiconsIcon icon={item.icon} strokeWidth={2} />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="relative z-10 gap-2 p-3">
        <button
          type="button"
          onClick={onEditProfile}
          className="flex w-full items-center gap-2 rounded-2xl bg-white/8 px-2 py-2 text-left ring-1 ring-white/10 transition-colors hover:bg-white/12 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:ring-0"
        >
          <UserAvatar
            name={userLabel}
            imageUrl={userImageUrl}
            size="sm"
            className="ring-1 ring-white/20"
            fallbackClassName="bg-teal-400/20 text-sky-50"
          />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium text-sky-50">
              {userLabel}
            </p>
            <p className="truncate text-xs text-sky-100/55">Edit profile</p>
          </div>
        </button>
      </SidebarFooter>
    </div>
  );
}

export function AdminShell({
  userLabel,
  userEmail,
  userImageUrl,
  footer,
  children,
}: {
  userLabel: string;
  userEmail?: string | null;
  userImageUrl?: string | null;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loadingMessage, setLoadingMessage] = useState("Loading");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [, startNavTransition] = useTransition();

  useEffect(() => {
    if (!pendingHref) return;
    if (pathname === pendingHref || pathname.startsWith(`${pendingHref}/`)) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

  function handleNavigate(item: NavItem) {
    if (isActivePath(pathname, item.href) && pathname === item.href) {
      return;
    }

    setLoadingMessage(`Loading ${item.label}`);
    setPendingHref(item.href);
    startNavTransition(() => {
      router.push(item.href);
    });
  }

  const current =
    adminItems.find((item) => isActivePath(pathname, item.href))?.label ??
    "Admin";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon" variant="inset">
          <AdminSidebarNav
            onNavigate={handleNavigate}
            userLabel={userLabel}
            userImageUrl={userImageUrl}
            onEditProfile={() => setProfileOpen(true)}
          />
          <SidebarRail />
        </Sidebar>

        <SidebarInset className="relative h-svh min-h-0 min-w-0 overflow-hidden bg-[linear-gradient(165deg,#d7e8f2_0%,#cfe4ef_45%,#c5e0e6_100%)] md:h-[calc(100svh-1rem)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(11,59,84,0.10),transparent_42%),radial-gradient(circle_at_88%_18%,rgba(45,212,191,0.12),transparent_36%),radial-gradient(circle_at_70%_90%,rgba(14,165,233,0.08),transparent_40%)]" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(11,59,84,0.18) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <BrandWatermark opacity="opacity-[0.09]" />
          <ChargeRealtimeRefresh />
          <ProfileModal
            open={profileOpen}
            onOpenChange={setProfileOpen}
            name={userLabel}
            email={userEmail}
            imageUrl={userImageUrl}
          />

          <header className="relative z-20 flex h-14 shrink-0 items-center gap-2 border-b border-[#0b3b54]/12 bg-white/65 px-3 backdrop-blur sm:gap-3 sm:px-4">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] tracking-[0.18em] text-sky-900/50 uppercase sm:text-xs">
                Admin
              </p>
              <div className="flex items-center gap-2">
                <h1 className="truncate font-heading text-sm font-semibold text-[#0c2d4e] sm:text-base">
                  {pendingHref
                    ? loadingMessage.replace(/^Loading\s+/, "")
                    : current}
                </h1>
                {pendingHref ? (
                  <HugeiconsIcon
                    icon={Loading03Icon}
                    strokeWidth={2}
                    className="size-4 shrink-0 animate-spin text-sky-900/45"
                  />
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hidden gap-2 px-2 sm:inline-flex"
                onClick={() => setProfileOpen(true)}
              >
                <UserAvatar
                  name={userLabel}
                  imageUrl={userImageUrl}
                  size="sm"
                />
                <span className="max-w-[10rem] truncate text-sm text-sky-950/60">
                  {userLabel}
                </span>
              </Button>
              <HeaderSignOutButton />
            </div>
          </header>

          <div className="relative z-10 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
            <div className="mx-auto w-full min-w-0 max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
              {children}
            </div>
          </div>

          {footer ? (
            <div className="relative z-10 min-w-0 shrink-0 overflow-hidden border-t border-[#0b3b54]/20 md:rounded-b-xl">
              {footer}
            </div>
          ) : null}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
