"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Call02Icon,
  Delete02Icon,
  Door01Icon,
  Facebook02Icon,
  MessengerIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { RoomForm } from "@/components/forms/room-form";
import { RefreshButton } from "@/components/refresh-button";
import { TablePagination } from "@/components/table-pagination";
import { TableSkeleton } from "@/components/table-skeleton";
import {
  TableEmptyState,
  TableToolbar,
} from "@/components/table-toolbar";
import { UserAvatar } from "@/components/user-avatar";
import { deleteRoomAction } from "@/lib/actions/rooms";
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
  DialogFooter,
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
import { toast } from "@/components/ui/toast";
import { toFacebookHref, toMessengerHref } from "@/lib/contact";
import {
  TABLE_PAGE_SIZE,
  TABLE_SCROLL_CONTAINER_CLASS,
  TABLE_STICKY_HEADER_CLASS,
} from "@/lib/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { useTableRefresh } from "@/hooks/use-table-refresh";
import { formatPeso } from "@/lib/money";

type RoomTenant = {
  id: string;
  fullName: string;
  contact: string | null;
  messenger: string | null;
  facebook: string | null;
  moveInDate: string;
  email: string | null;
  imageUrl: string | null;
};

type RoomRow = {
  id: string;
  name: string;
  capacity: number;
  monthlyRent: number;
  tenantCount: number;
  tenants: RoomTenant[];
};

export function RoomsClient({ rooms }: { rooms: RoomRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RoomRow | null>(null);
  const [viewing, setViewing] = useState<RoomRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoomRow | null>(null);
  const [deleting, startDelete] = useTransition();
  const [search, setSearch] = useState("");
  const [occupancyFilter, setOccupancyFilter] = useState("all");
  const [pageSize, setPageSize] = useState(TABLE_PAGE_SIZE);
  const { pending: refreshing, refresh } = useTableRefresh();

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rooms.filter((room) => {
      const occupied = room.tenants.length;
      if (occupancyFilter === "empty" && occupied > 0) return false;
      if (occupancyFilter === "open" && occupied >= room.capacity) return false;
      if (occupancyFilter === "full" && occupied < room.capacity) return false;

      if (!query) return true;

      const tenantNames = room.tenants
        .map((tenant) => tenant.fullName.toLowerCase())
        .join(" ");

      return (
        room.name.toLowerCase().includes(query) ||
        tenantNames.includes(query)
      );
    });
  }, [rooms, search, occupancyFilter]);

  const {
    page,
    pageCount,
    pageItems,
    startIndex,
    endIndex,
    totalItems,
    needsScroll,
    setPage,
    resetPage,
  } = useTablePagination(filteredRooms, pageSize);

  useEffect(() => {
    resetPage();
  }, [search, occupancyFilter, rooms, resetPage]);

  function confirmDelete() {
    if (!deleteTarget) return;
    const room = deleteTarget;

    startDelete(async () => {
      const formData = new FormData();
      formData.set("id", room.id);
      const result = await deleteRoomAction(formData);

      if (result?.error) {
        toast.add({
          title: "Couldn’t delete room",
          description: result.error,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "Room deleted",
        description: `${result?.name ?? room.name} was removed.`,
        type: "success",
      });
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-sky-50">
            Rooms
          </h2>
          <p className="text-sky-100/70">
            Capacity, rent, and who currently occupies each room.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton
            pending={refreshing}
            onRefresh={refresh}
            className="border-white/20 bg-white/10 text-sky-50 hover:bg-white/16 hover:text-white"
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button className="bg-sky-950 text-sky-50 hover:bg-sky-900" />
              }
            >
              Add room
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add room</DialogTitle>
              </DialogHeader>
              <RoomForm
                onSuccess={() => {
                  setOpen(false);
                  toast.add({
                    title: "Room added",
                    description: "You can now assign tenants to this room.",
                    type: "success",
                  });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-white/90">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">All rooms</CardTitle>
          <CardDescription>
            {rooms.length === 0
              ? "No rooms yet."
              : `${rooms.length} room${rooms.length === 1 ? "" : "s"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {refreshing ? (
            <TableSkeleton columns={5} rows={5} title={false} />
          ) : rooms.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add your first room to start assigning tenants.
            </p>
          ) : (
            <>
              <TableToolbar
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search room or tenant…"
                searchLabel="Search rooms"
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
                filters={[
                  {
                    value: occupancyFilter,
                    onValueChange: setOccupancyFilter,
                    placeholder: "Occupancy",
                    options: [
                      { value: "all", label: "All rooms" },
                      { value: "open", label: "Has space" },
                      { value: "full", label: "Full" },
                      { value: "empty", label: "Empty" },
                    ],
                  },
                ]}
              />
              {filteredRooms.length === 0 ? (
                <TableEmptyState
                  title="No matching rooms"
                  description="Try a different search or clear the occupancy filter."
                />
              ) : (
              <>
              <Table
                containerClassName={
                  needsScroll ? TABLE_SCROLL_CONTAINER_CLASS : undefined
                }
              >
                <TableHeader
                  className={needsScroll ? TABLE_STICKY_HEADER_CLASS : undefined}
                >
                  <TableRow>
                    <TableHead>Room</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>Tenants</TableHead>
                    <TableHead>Rent</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageItems.map((room) => {
                    const canDelete = room.tenantCount === 0;

                    return (
                      <TableRow key={room.id}>
                        <TableCell className="font-medium text-[#0c2d4e]">
                          {room.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              room.tenants.length >= room.capacity
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {room.tenants.length}/{room.capacity}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[14rem] truncate whitespace-normal">
                          {room.tenants.length
                            ? room.tenants.map((t) => t.fullName).join(", ")
                            : "Empty"}
                        </TableCell>
                        <TableCell>{formatPeso(room.monthlyRent)}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5"
                              onClick={() => setViewing(room)}
                            >
                              <HugeiconsIcon icon={ViewIcon} strokeWidth={2} />
                              View
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditing(room)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              disabled={!canDelete}
                              title={
                                canDelete
                                  ? `Delete ${room.name}`
                                  : "Move or delete tenants first"
                              }
                              onClick={() => setDeleteTarget(room)}
                            >
                              <HugeiconsIcon
                                icon={Delete02Icon}
                                strokeWidth={2}
                              />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <TablePagination
                page={page}
                pageCount={pageCount}
                totalItems={totalItems}
                startIndex={startIndex}
                endIndex={endIndex}
                onPageChange={setPage}
                label="rooms"
                pageSize={pageSize}
              />
              </>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(next) => !next && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit room</DialogTitle>
          </DialogHeader>
          {editing ? (
            <RoomForm
              room={editing}
              onSuccess={() => {
                setEditing(null);
                toast.add({
                  title: "Room updated",
                  type: "success",
                });
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewing} onOpenChange={(next) => !next && setViewing(null)}>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
          <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
            <div className="pointer-events-none absolute -top-10 right-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.28),transparent_70%)] blur-2xl" />
            <div className="pointer-events-none absolute bottom-0 left-8 h-16 w-40 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.18),transparent_70%)] blur-xl" />
            <svg
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-sky-200/25"
              viewBox="0 0 480 40"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                fill="currentColor"
                d="M0,18 C90,4 180,34 270,18 C360,2 420,24 480,16 L480,40 L0,40 Z"
              />
            </svg>

            <DialogHeader className="relative gap-3">
              <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
                Abella Bayside
              </p>
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                  <HugeiconsIcon icon={Door01Icon} strokeWidth={2} />
                </div>
                <div className="min-w-0 space-y-1">
                  <DialogTitle className="font-heading text-2xl text-white">
                    {viewing?.name}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-sky-100/75">
                    Who is staying in this room right now.
                  </DialogDescription>
                </div>
              </div>

              {viewing ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
                    <p className="text-[10px] tracking-[0.14em] text-sky-100/55 uppercase">
                      Occupancy
                    </p>
                    <p className="mt-0.5 font-heading text-lg font-semibold text-white">
                      {viewing.tenants.length}/{viewing.capacity}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
                    <p className="text-[10px] tracking-[0.14em] text-sky-100/55 uppercase">
                      Monthly rent
                    </p>
                    <p className="mt-0.5 font-heading text-lg font-semibold text-white">
                      {formatPeso(viewing.monthlyRent)}
                    </p>
                  </div>
                </div>
              ) : null}
            </DialogHeader>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
            {viewing && viewing.tenants.length === 0 ? (
              <div className="rounded-2xl bg-sky-950/[0.03] px-4 py-8 text-center ring-1 ring-sky-200/60">
                <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl bg-white text-[#0b3b54] ring-1 ring-sky-200/80">
                  <HugeiconsIcon icon={Door01Icon} strokeWidth={2} />
                </div>
                <p className="font-heading text-base font-medium text-[#0c2d4e]">
                  No tenants yet
                </p>
                <p className="mt-1 text-sm text-sky-900/55">
                  This room is empty. Assign someone from Tenants.
                </p>
              </div>
            ) : null}

            {viewing?.tenants.map((tenant) => {
              const messengerHref = toMessengerHref(tenant.messenger);
              const facebookHref = toFacebookHref(tenant.facebook);

              return (
                <article
                  key={tenant.id}
                  className="overflow-hidden rounded-2xl bg-sky-950/[0.03] ring-1 ring-sky-200/60"
                >
                  <div className="flex items-center gap-3 border-b border-sky-200/50 bg-white/70 px-3.5 py-3">
                    <UserAvatar
                      name={tenant.fullName}
                      imageUrl={tenant.imageUrl}
                      className="size-11 ring-1 ring-sky-200/70"
                      fallbackClassName="bg-sky-950/5 text-[#0b3b54]"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-heading font-semibold text-[#0c2d4e]">
                        {tenant.fullName}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-sky-900/55">
                        <HugeiconsIcon
                          icon={Calendar03Icon}
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        Moved in{" "}
                        {format(new Date(tenant.moveInDate), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2 p-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-sky-200/60">
                      <p className="flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-sky-900/45 uppercase">
                        <HugeiconsIcon
                          icon={Call02Icon}
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        Phone
                      </p>
                      <p className="mt-1 text-sm text-sky-950/80">
                        {tenant.contact || "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-sky-200/60">
                      <p className="text-[11px] tracking-[0.12em] text-sky-900/45 uppercase">
                        Login
                      </p>
                      <p className="mt-1 truncate text-sm text-sky-950/80">
                        {tenant.email || "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-sky-200/60">
                      <p className="flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-sky-900/45 uppercase">
                        <HugeiconsIcon
                          icon={MessengerIcon}
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        Messenger
                      </p>
                      <p className="mt-1 text-sm">
                        {messengerHref ? (
                          <a
                            href={messengerHref}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-[#0b3b54] underline-offset-4 hover:underline"
                          >
                            Open chat
                          </a>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-sky-200/60">
                      <p className="flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-sky-900/45 uppercase">
                        <HugeiconsIcon
                          icon={Facebook02Icon}
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        Facebook
                      </p>
                      <p className="mt-1 text-sm">
                        {facebookHref ? (
                          <a
                            href={facebookHref}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-[#0b3b54] underline-offset-4 hover:underline"
                          >
                            Open profile
                          </a>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}

            {viewing && viewing.tenants.length > 0 ? (
              <p className="rounded-2xl bg-sky-950/[0.03] px-3 py-2.5 text-center text-xs text-sky-900/50 ring-1 ring-sky-200/50">
                Manage accounts and status from the Tenants page.
              </p>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
          <div className="bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-4 text-sky-50">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg text-white">
                Delete room?
              </DialogTitle>
              <DialogDescription className="text-sky-100/75">
                This cannot be undone.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-4 px-5 py-5">
            <p className="text-sm leading-relaxed text-sky-950/75">
              Delete{" "}
              <span className="font-medium text-[#0c2d4e]">
                {deleteTarget?.name}
              </span>
              ? Only empty rooms can be removed.
            </p>

            <DialogFooter className="gap-2 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="gap-1.5"
                disabled={deleting}
                onClick={confirmDelete}
              >
                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                {deleting ? "Deleting…" : "Delete room"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
