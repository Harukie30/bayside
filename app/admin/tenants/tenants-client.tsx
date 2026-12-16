"use client";

import { useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { TenantStatus } from "@prisma/client";
import { TenantForm } from "@/components/forms/tenant-form";
import { RefreshButton } from "@/components/refresh-button";
import { UserAvatar } from "@/components/user-avatar";
import {
  deleteTenantAction,
  updateTenantStatusAction,
} from "@/lib/actions/tenants";
import { toast } from "@/components/ui/toast";
import { toFacebookHref, toMessengerHref } from "@/lib/contact";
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
  roomName: string;
  email: string | null;
  imageUrl: string | null;
};

function isNewTenant(createdAt: string, now = Date.now()) {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now - created <= NEW_TENANT_WINDOW_MS;
}

export function TenantsClient({
  tenants,
  rooms,
}: {
  tenants: TenantRow[];
  rooms: { id: string; name: string; capacity: number; occupied: number }[];
}) {
  const [open, setOpen] = useState(false);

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
          <RefreshButton />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button className="bg-sky-950 text-sky-50 hover:bg-sky-900" />
              }
            >
              Add tenant
            </DialogTrigger>
            <DialogContent className="gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
              <div className="relative overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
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
              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <TenantForm rooms={rooms} onSuccess={() => setOpen(false)} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-white/90">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Tenant records</CardTitle>
          <CardDescription>
            {tenants.length === 0
              ? "No tenants yet."
              : `${tenants.length} total${
                  tenants.some((tenant) => isNewTenant(tenant.createdAt))
                    ? " · recent signups highlighted"
                    : ""
                }`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tenants.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add a tenant once you have an available room.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Social</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Login</TableHead>
                  <TableHead>Move-in</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => {
                  const messengerHref = toMessengerHref(tenant.messenger);
                  const facebookHref = toFacebookHref(tenant.facebook);
                  const isNew = isNewTenant(tenant.createdAt);

                  return (
                  <TableRow
                    key={tenant.id}
                    className={cn(
                      isNew &&
                        "border-l-4 border-l-teal-500 !bg-teal-50/80 hover:!bg-teal-50"
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <UserAvatar
                            name={tenant.fullName}
                            imageUrl={tenant.imageUrl}
                            size="sm"
                            className="size-9"
                            fallbackClassName="bg-sky-950/5 text-[#0b3b54]"
                          />
                          {isNew ? (
                            <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-teal-500 ring-2 ring-white" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium whitespace-normal text-[#0c2d4e]">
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
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-sm">
                        {messengerHref ? (
                          <a
                            href={messengerHref}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium underline-offset-4 hover:underline"
                          >
                            Messenger
                          </a>
                        ) : (
                          <span className="text-muted-foreground">No Messenger</span>
                        )}
                        {facebookHref ? (
                          <a
                            href={facebookHref}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted-foreground underline-offset-4 hover:underline"
                          >
                            Facebook
                          </a>
                        ) : (
                          <span className="text-muted-foreground">No Facebook</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{tenant.roomName}</TableCell>
                    <TableCell>{tenant.email ?? "—"}</TableCell>
                    <TableCell>
                      {format(new Date(tenant.moveInDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tenant.status === "ACTIVE" ? "secondary" : "outline"
                        }
                      >
                        {tenant.status === "ACTIVE" ? "Active" : "Left"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <form action={updateTenantStatusAction}>
                          <input type="hidden" name="id" value={tenant.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={
                              tenant.status === "ACTIVE" ? "LEFT" : "ACTIVE"
                            }
                          />
                          <Button type="submit" variant="outline" size="sm">
                            {tenant.status === "ACTIVE"
                              ? "Mark left"
                              : "Reactivate"}
                          </Button>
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
                          <input type="hidden" name="id" value={tenant.id} />
                          <Button
                            type="submit"
                            variant="destructive"
                            size="sm"
                          >
                            Delete
                          </Button>
                        </form>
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
