"use client";

import { useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { TenantStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Call02Icon,
  Calendar03Icon,
  Door01Icon,
  Facebook02Icon,
  Mail01Icon,
  MessengerIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toFacebookHref, toMessengerHref, toPhoneHref } from "@/lib/contact";

type TenantViewRow = {
  id: string;
  fullName: string;
  contact: string | null;
  messenger: string | null;
  facebook: string | null;
  status: TenantStatus;
  moveInDate: string;
  createdAt: string;
  roomName: string;
  email: string | null;
  imageUrl: string | null;
};

function StatusBadge({ status }: { status: TenantStatus }) {
  if (status === "ACTIVE") {
    return (
      <Badge className="gap-1.5 border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-50">
        <span className="size-1.5 rounded-full bg-teal-500" />
        Active
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="gap-1.5 border-slate-200 bg-slate-50 text-slate-600"
    >
      <span className="size-1.5 rounded-full bg-slate-400" />
      Left
    </Badge>
  );
}

function DetailRow({
  icon,
  label,
  value,
  href,
  external = false,
}: {
  icon: typeof Call02Icon;
  label: string;
  value: string;
  href?: string | null;
  external?: boolean;
}) {
  const content = (
    <div className="flex items-start gap-3 rounded-2xl bg-sky-950/[0.03] px-3.5 py-3 ring-1 ring-sky-200/60">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b3b54] ring-1 ring-sky-200/70">
        <HugeiconsIcon icon={icon} strokeWidth={2} className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] tracking-[0.12em] text-sky-900/45 uppercase">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-[#0c2d4e]">
          {value}
        </p>
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="block transition-opacity hover:opacity-90"
    >
      {content}
    </a>
  );
}

export function ViewTenantDialog({ tenant }: { tenant: TenantViewRow }) {
  const [open, setOpen] = useState(false);
  const messengerHref = toMessengerHref(tenant.messenger);
  const facebookHref = toFacebookHref(tenant.facebook);
  const phoneHref = toPhoneHref(tenant.contact);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            aria-label={`View ${tenant.fullName}`}
          />
        }
      >
        <HugeiconsIcon icon={ViewIcon} strokeWidth={2} />
        View
      </DialogTrigger>

      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
        <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
          <div className="pointer-events-none absolute -top-10 right-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.28),transparent_70%)] blur-2xl" />
          <div className="pointer-events-none absolute bottom-0 left-8 h-16 w-40 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.18),transparent_70%)] blur-xl" />

          <DialogHeader className="relative gap-4">
            <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
              Abella Bayside
            </p>

            <div className="flex items-start gap-3">
              <UserAvatar
                name={tenant.fullName}
                imageUrl={tenant.imageUrl}
                className="size-14 ring-2 ring-white/25"
                fallbackClassName="bg-white/12 text-lg text-white"
              />
              <div className="min-w-0 space-y-1.5">
                <DialogTitle className="font-heading text-2xl text-white">
                  {tenant.fullName}
                </DialogTitle>
                <DialogDescription className="text-sm text-sky-100/75">
                  Tenant profile and contact details.
                </DialogDescription>
                <div className="pt-0.5">
                  <StatusBadge status={tenant.status} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
                <p className="text-[10px] tracking-[0.14em] text-sky-100/55 uppercase">
                  Room
                </p>
                <p className="mt-0.5 truncate font-heading text-lg font-semibold text-white">
                  {tenant.roomName}
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
                <p className="text-[10px] tracking-[0.14em] text-sky-100/55 uppercase">
                  Move-in
                </p>
                <p className="mt-0.5 font-heading text-lg font-semibold text-white">
                  {format(new Date(tenant.moveInDate), "MMM d, yyyy")}
                </p>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
          <DetailRow
            icon={Door01Icon}
            label="Assigned room"
            value={tenant.roomName}
          />
          <DetailRow
            icon={Mail01Icon}
            label="Login email"
            value={tenant.email ?? "No login"}
            href={tenant.email ? `mailto:${tenant.email}` : null}
          />
          <DetailRow
            icon={Call02Icon}
            label="Phone"
            value={tenant.contact || "Not set"}
            href={phoneHref}
          />
          <DetailRow
            icon={MessengerIcon}
            label="Messenger"
            value={tenant.messenger || "Not set"}
            href={messengerHref}
            external
          />
          <DetailRow
            icon={Facebook02Icon}
            label="Facebook"
            value={tenant.facebook || "Not set"}
            href={facebookHref}
            external
          />
          <DetailRow
            icon={Calendar03Icon}
            label="Registered"
            value={`${format(new Date(tenant.createdAt), "MMM d, yyyy")} · ${formatDistanceToNowStrict(new Date(tenant.createdAt))} ago`}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
