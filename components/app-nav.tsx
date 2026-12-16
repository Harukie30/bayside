"use client";

import { useEffect, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Loading03Icon,
  Menu01Icon,
  UserEdit01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { InstallAppButton } from "@/components/add-to-home-tip";
import { BrandLogo } from "@/components/brand-logo";
import {
  DropdownSignOutItem,
  NavSignOutButton,
} from "@/components/sign-out-button";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";

const ProfileModal = dynamic(
  () =>
    import("@/components/profile-modal").then((mod) => mod.ProfileModal),
  { ssr: false }
);
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type NavItem = {
  href: string;
  label: string;
};

function NavLinks({
  items,
  pathname,
  onNavigate,
  className,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate: (item: NavItem) => void;
  className?: string;
}) {
  return (
    <nav className={cn("flex flex-wrap gap-1", className)}>
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/admin" &&
            item.href !== "/tenant" &&
            pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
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
              onNavigate(item);
            }}
            className={cn(
              "rounded-4xl px-3 py-1.5 text-sm transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppNav({
  title,
  items,
  userLabel,
  userEmail,
  userImageUrl,
}: {
  title: string;
  items: NavItem[];
  userLabel: string;
  userEmail?: string | null;
  userImageUrl?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [, startNavTransition] = useTransition();

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!pendingHref) return;
    if (pathname === pendingHref || pathname.startsWith(`${pendingHref}/`)) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

  function handleNavigate(item: NavItem) {
    if (item.href === pathname) {
      setSheetOpen(false);
      return;
    }

    setSheetOpen(false);
    setPendingHref(item.href);
    startNavTransition(() => {
      router.push(item.href);
    });
  }

  return (
    <header className="border-b bg-card/80 backdrop-blur">
      <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon-sm" className="md:hidden" />
              }
            >
              <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(100vw-2rem,20rem)]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-3">
                  <BrandLogo size="sm" />
                  Abella Bayside
                </SheetTitle>
                <SheetDescription>{title} navigation</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-6 pb-6">
                <NavLinks
                  items={items}
                  pathname={pathname}
                  className="flex-col items-stretch"
                  onNavigate={handleNavigate}
                />
                <Separator />
                <button
                  type="button"
                  className="flex items-center gap-3 rounded-2xl text-left transition-colors hover:bg-muted/60"
                  onClick={() => {
                    setSheetOpen(false);
                    setProfileOpen(true);
                  }}
                >
                  <UserAvatar
                    name={userLabel}
                    imageUrl={userImageUrl}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{userLabel}</p>
                    <p className="text-xs text-muted-foreground">{title}</p>
                  </div>
                </button>
                <NavSignOutButton />
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo size="sm" className="hidden sm:block" />
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase sm:text-xs">
                Abella Bayside
              </p>
              <div className="flex items-center gap-2">
                <h1 className="truncate font-heading text-lg font-semibold sm:text-xl">
                  {title}
                </h1>
                {pendingHref ? (
                  <HugeiconsIcon
                    icon={Loading03Icon}
                    strokeWidth={2}
                    className="size-4 animate-spin text-muted-foreground"
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <NavLinks
            items={items}
            pathname={pathname}
            className="hidden md:flex"
            onNavigate={handleNavigate}
          />
          <InstallAppButton
            variant="outline"
            size="icon-sm"
            label="Download app"
            className="border-sky-200/80 bg-white/80"
          />
          <Separator orientation="vertical" className="hidden h-6 md:block" />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="sm" className="gap-2 px-2" />
              }
            >
              <UserAvatar name={userLabel} imageUrl={userImageUrl} size="sm" />
              <span className="hidden max-w-[10rem] truncate text-sm sm:inline">
                {userLabel}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {userLabel}
                    </p>
                    <p className="text-xs">{title} account</p>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => setProfileOpen(true)}
                  className="cursor-pointer"
                >
                  <HugeiconsIcon icon={UserEdit01Icon} strokeWidth={2} />
                  Edit profile
                </DropdownMenuItem>
                <div className="p-1">
                  <DropdownSignOutItem />
                </div>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {profileOpen ? (
        <ProfileModal
          open={profileOpen}
          onOpenChange={setProfileOpen}
          name={userLabel}
          email={userEmail}
          imageUrl={userImageUrl}
        />
      ) : null}
    </header>
  );
}
