"use client";

import { useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { TenantStatus } from "@prisma/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  Door01Icon,
  Facebook02Icon,
  Logout01Icon,
  MessengerIcon,
  MoreHorizontalIcon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { TenantForm } from "@/components/forms/tenant-form";
import { RefreshButton } from "@/components/refresh-button";
import { TableSkeleton } from "@/components/table-skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { EditTenantDialog } from "@/components/forms/edit-tenant-dialog";
import {
  deleteTenantAction,
  updateTenantStatusAction,
} from "@/lib/actions/tenants";
import { toast } from "@/components/ui/toast";
import { toFacebookHref, toMessengerHref } from "@/lib/contact";
import { useTableRefresh } from "@/hooks/use-table-refresh";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const NEW_TENANT_WINDOW_MS = 72 * 60 * 60 * 1000;

type TenantRow = {
  id: string;
  fullName: string;
  contact: string | null;
  messenger: string | null;
  facebook: string | null;
  status: TenantStatus;
  moveInDate: string;
  createdAt: string;
  roomId: string;
  roomName: string;
  email: string | null;
  imageUrl: string | null;
};

function isNewTenant(createdAt: string, now = Date.now()) {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now - created <= NEW_TENANT_WINDOW_MS;
}

function TenantStatusBadge({ status }: { status: TenantStatus }) {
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

export function TenantsClient({
  tenants,
  rooms,
}: {
  tenants: TenantRow[];
  rooms: { id: string; name: string; capacity: number; occupied: number }[];
}) {
  const [open, setOpen] = useState(false);
  const { pending: refreshing, refresh } = useTableRefresh();
  const activeCount = tenants.filter(
    (tenant) => tenant.status === "ACTIVE"
  ).length;
  const leftCount = tenants.length - activeCount;
  const hasNew = tenants.some((tenant) => isNewTenant(tenant.createdAt));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#0c2d4e]">
            Tenants
          </h2>
          <p className="text-muted-foreground">
            Assign rooms and create tenant login accounts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton pending={refreshing} onRefresh={refresh} />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button className="bg-sky-950 text-sky-50 hover:bg-sky-900" />
              }
            >
              Add tenant
            </DialogTrigger>
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
              <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
                <div className="pointer-events-none absolute -top-10 right-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.28),transparent_70%)] blur-2xl" />
                <div className="pointer-events-none absolute bottom-0 left-8 h-16 w-40 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.18),transparent_70%)] blur-xl" />
                <DialogHeader className="relative gap-2">
                  <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
                    Abella Bayside
                  </p>
                  <DialogTitle className="font-heading text-2xl text-white">
                    Add tenant
                  </DialogTitle>
                  <DialogDescription className="text-sm text-sky-100/75">
                    Assign a room and create their login in one step.
                  </DialogDescription>
                </DialogHeader>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
                <TenantForm rooms={rooms} onSuccess={() => setOpen(false)} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-white/90">
        <CardHeader className="gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-[#0c2d4e]">Tenant records</CardTitle>
            <CardDescription>
              {tenants.length === 0
                ? "No tenants yet."
                : `${tenants.length} total${
                    hasNew ? " · recent signups highlighted" : ""
                  }`}
            </CardDescription>
          </div>
          {tenants.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200/80">
                <span className="size-1.5 rounded-full bg-teal-500" />
                {activeCount} active
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80">
                <span className="size-1.5 rounded-full bg-slate-400" />
                {leftCount} left
              </span>
            </div>
          ) : null}
        </CardHeader>
        <CardContent>
          {refreshing ? (
            <TableSkeleton columns={6} rows={6} title={false} />
          ) : tenants.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add a tenant once you have an available room.
            </p>
          ) : (
            <Table className="min-w-[44rem]">
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Login</TableHead>
                  <TableHead>Move-in</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => {
                  const messengerHref = toMessengerHref(tenant.messenger);
                  const facebookHref = toFacebookHref(tenant.facebook);
                  const isNew = isNewTenant(tenant.createdAt);
                  const isActive = tenant.status === "ACTIVE";

                  return (
                    <TableRow
                      key={tenant.id}
                      className={cn(
                        isNew &&
                          "border-l-4 border-l-teal-500 !bg-teal-50/70 hover:!bg-teal-50"
                      )}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <UserAvatar
                              name={tenant.fullName}
                              imageUrl={tenant.imageUrl}
                              size="sm"
                              className="size-11 ring-1 ring-sky-200/70"
                              fallbackClassName="bg-sky-950/5 text-sm text-[#0b3b54]"
                            />
                            {isNew ? (
                              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-teal-500 ring-2 ring-white" />
                            ) : null}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-heading font-semibold whitespace-normal text-[#0c2d4e]">
                                {tenant.fullName}
                              </p>
                              {isNew ? (
                                <Badge className="gap-1.5 border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-50">
                                  <span className="size-1.5 animate-pulse rounded-full bg-teal-500" />
                                  New
                                </Badge>
                              ) : null}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {tenant.contact || "No phone"}
                              {isNew
                                ? ` · Joined ${formatDistanceToNowStrict(new Date(tenant.createdAt))} ago`
                                : null}
                            </p>
                            {(messengerHref || facebookHref) && (
                              <div className="flex items-center gap-1.5 pt-0.5">
                                {messengerHref ? (
                                  <a
                                    href={messengerHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    title="Messenger"
                                    className="inline-flex size-7 items-center justify-center rounded-lg bg-sky-950/[0.04] text-[#0b3b54] ring-1 ring-sky-200/70 transition-colors hover:bg-sky-950/[0.08]"
                                  >
                                    <HugeiconsIcon
                                      icon={MessengerIcon}
                                      strokeWidth={2}
                                      className="size-3.5"
                                    />
                                    <span className="sr-only">Messenger</span>
                                  </a>
                                ) : null}
                                {facebookHref ? (
                                  <a
                                    href={facebookHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    title="Facebook"
                                    className="inline-flex size-7 items-center justify-center rounded-lg bg-sky-950/[0.04] text-[#0b3b54] ring-1 ring-sky-200/70 transition-colors hover:bg-sky-950/[0.08]"
                                  >
                                    <HugeiconsIcon
                                      icon={Facebook02Icon}
                                      strokeWidth={2}
                                      className="size-3.5"
                                    />
                                    <span className="sr-only">Facebook</span>
                                  </a>
                                ) : null}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-950/[0.04] px-2.5 py-1 text-xs font-medium text-[#0b3b54] ring-1 ring-sky-200/70">
                          <HugeiconsIcon
                            icon={Door01Icon}
                            strokeWidth={2}
                            className="size-3.5 shrink-0"
                          />
                          {tenant.roomName}
                        </span>
                      </TableCell>
                      <TableCell>
                        <p
                          className="max-w-[11rem] truncate text-sm text-sky-950/80"
                          title={tenant.email ?? undefined}
                        >
                          {tenant.email ?? (
                            <span className="text-muted-foreground">No login</span>
                          )}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sky-950/80">
                        {format(new Date(tenant.moveInDate), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <TenantStatusBadge status={tenant.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <EditTenantDialog tenant={tenant} rooms={rooms} />
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="size-8 px-0"
                                  aria-label={`More actions for ${tenant.fullName}`}
                                />
                              }
                            >
                              <HugeiconsIcon
                                icon={MoreHorizontalIcon}
                                strokeWidth={2}
                              />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-48">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className="font-normal text-muted-foreground">
                                  {tenant.fullName}
                                </DropdownMenuLabel>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuGroup>
                                <form action={updateTenantStatusAction}>
                                  <input
                                    type="hidden"
                                    name="id"
                                    value={tenant.id}
                                  />
                                  <input
                                    type="hidden"
                                    name="status"
                                    value={isActive ? "LEFT" : "ACTIVE"}
                                  />
                                  <button
                                    type="submit"
                                    className="relative flex w-full cursor-default items-center gap-2.5 rounded-xl px-3 py-2 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground [&_svg]:size-4"
                                  >
                                    <HugeiconsIcon
                                      icon={
                                        isActive
                                          ? Logout01Icon
                                          : UserCheck01Icon
                                      }
                                      strokeWidth={2}
                                    />
                                    {isActive ? "Mark left" : "Reactivate"}
                                  </button>
                                </form>
                                <form
                                  action={deleteTenantAction}
                                  onSubmit={(event) => {
                                    if (
                                      !window.confirm(
                                        `Delete ${tenant.fullName}? This also removes their login, charges, and payments.`
                                      )
                                    ) {
                                      event.preventDefault();
                                      return;
                                    }
                                    toast.add({
                                      title: "Tenant deleted",
                                      description: `${tenant.fullName} was removed.`,
                                      type: "success",
                                    });
                                  }}
                                >
                                  <input
                                    type="hidden"
                                    name="id"
                                    value={tenant.id}
                                  />
                                  <button
                                    type="submit"
                                    className="relative flex w-full cursor-default items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-destructive outline-hidden select-none hover:bg-destructive/10 hover:text-destructive [&_svg]:size-4"
                                  >
                                    <HugeiconsIcon
                                      icon={Delete02Icon}
                                      strokeWidth={2}
                                    />
                                    Delete
                                  </button>
                                </form>
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
