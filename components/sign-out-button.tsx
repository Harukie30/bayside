"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { logoutAction } from "@/lib/actions/auth";
import { SessionLoadingOverlay } from "@/components/session-loading";
import { Button } from "@/components/ui/button";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

function SignOutPendingOverlay() {
  const { pending } = useFormStatus();
  return <SessionLoadingOverlay open={pending} message="Signing you out" />;
}

function useSignOutReady(delayMs = 500) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  return ready;
}

export function HeaderSignOutButton({
  className,
}: {
  className?: string;
} = {}) {
  const ready = useSignOutReady();

  return (
    <form action={logoutAction}>
      <SignOutPendingOverlay />
      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={!ready}
        className={className}
      >
        <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
        <span className="hidden sm:inline">Sign out</span>
      </Button>
    </form>
  );
}

export function SidebarSignOutButton() {
  const ready = useSignOutReady();

  return (
    <SidebarMenuItem>
      <form action={logoutAction} className="w-full">
        <SignOutPendingOverlay />
        <SidebarMenuButton
          type="submit"
          tooltip="Sign out"
          disabled={!ready}
          className="w-full"
        >
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
          <span>Sign out</span>
        </SidebarMenuButton>
      </form>
    </SidebarMenuItem>
  );
}

export function NavSignOutButton({
  className,
}: {
  className?: string;
}) {
  const ready = useSignOutReady();

  return (
    <form action={logoutAction} className={className}>
      <SignOutPendingOverlay />
      <Button
        type="submit"
        variant="outline"
        className="w-full"
        disabled={!ready}
      >
        <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
        Sign out
      </Button>
    </form>
  );
}

export function DropdownSignOutItem({
  onSelect,
}: {
  onSelect?: () => void;
}) {
  const ready = useSignOutReady();

  return (
    <form action={logoutAction}>
      <SignOutPendingOverlay />
      <button
        type="submit"
        disabled={!ready}
        onClick={() => onSelect?.()}
        className="relative flex w-full cursor-default items-center gap-2 rounded-2xl px-2 py-1.5 text-sm outline-hidden select-none hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
      >
        <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
        Sign out
      </button>
    </form>
  );
}
