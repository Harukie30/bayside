"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { TenantStatus } from "@prisma/client";
import {
  resetTenantPasswordAction,
  updateTenantAction,
} from "@/lib/actions/tenants";
import { DEFAULT_TENANT_PASSWORD } from "@/lib/passwords";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

type TenantEditRow = {
  id: string;
  fullName: string;
  contact: string | null;
  messenger: string | null;
  facebook: string | null;
  status: TenantStatus;
  moveInDate: string;
  roomId: string;
  roomName: string;
  email: string | null;
};

type RoomOption = {
  id: string;
  name: string;
  capacity: number;
  occupied: number;
};

export function EditTenantDialog({
  tenant,
  rooms,
}: {
  tenant: TenantEditRow;
  rooms: RoomOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [roomId, setRoomId] = useState(tenant.roomId);
  const [state, action, pending] = useActionState(updateTenantAction, undefined);
  const [resetPending, setResetPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRoomId(tenant.roomId);
  }, [open, tenant.roomId]);

  const handledStateRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state || handledStateRef.current === state) return;
    handledStateRef.current = state;

    if (state.error) {
      toast.add({
        title: "Couldn’t update tenant",
        description: state.error,
        type: "error",
      });
    }
    if (state.success) {
      toast.add({
        title: "Tenant updated",
        description: "Profile details were saved.",
        type: "success",
      });
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  async function onResetPassword() {
    if (
      !window.confirm(
        `Reset ${tenant.fullName}'s password to "${DEFAULT_TENANT_PASSWORD}"?`
      )
    ) {
      return;
    }

    setResetPending(true);
    try {
      const formData = new FormData();
      formData.set("id", tenant.id);
      const result = await resetTenantPasswordAction(formData);
      if (result?.error) {
        toast.add({
          title: "Reset failed",
          description: result.error,
          type: "error",
        });
        return;
      }
      toast.add({
        title: "Password reset",
        description:
          result?.message ??
          `Temporary password is ${DEFAULT_TENANT_PASSWORD}. Ask them to change it after login.`,
        type: "success",
      });
    } finally {
      setResetPending(false);
    }
  }

  const roomChoices = rooms.filter(
    (room) => room.id === tenant.roomId || room.occupied < room.capacity
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Edit
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
        <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 py-5 text-sky-50 sm:px-6">
          <DialogHeader className="relative gap-2">
            <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
              Abella Bayside
            </p>
            <DialogTitle className="font-heading text-2xl text-white">
              Edit tenant
            </DialogTitle>
            <DialogDescription className="text-sm text-sky-100/75">
              Update details or reset their login password.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          action={action}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
            <input type="hidden" name="id" value={tenant.id} />
            <input type="hidden" name="roomId" value={roomId} />

            <div className="space-y-2">
              <Label htmlFor={`fullName-${tenant.id}`}>Full name</Label>
              <Input
                id={`fullName-${tenant.id}`}
                name="fullName"
                required
                defaultValue={tenant.fullName}
                className="border-sky-200/80 bg-white/80"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`contact-${tenant.id}`}>Phone</Label>
                <Input
                  id={`contact-${tenant.id}`}
                  name="contact"
                  defaultValue={tenant.contact ?? ""}
                  className="border-sky-200/80 bg-white/80"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`moveIn-${tenant.id}`}>Move-in date</Label>
                <Input
                  id={`moveIn-${tenant.id}`}
                  name="moveInDate"
                  type="date"
                  required
                  defaultValue={format(new Date(tenant.moveInDate), "yyyy-MM-dd")}
                  className="border-sky-200/80 bg-white/80"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`messenger-${tenant.id}`}>Messenger</Label>
                <Input
                  id={`messenger-${tenant.id}`}
                  name="messenger"
                  defaultValue={tenant.messenger ?? ""}
                  className="border-sky-200/80 bg-white/80"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`facebook-${tenant.id}`}>Facebook</Label>
                <Input
                  id={`facebook-${tenant.id}`}
                  name="facebook"
                  defaultValue={tenant.facebook ?? ""}
                  className="border-sky-200/80 bg-white/80"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`email-${tenant.id}`}>Login email</Label>
              <Input
                id={`email-${tenant.id}`}
                name="email"
                type="email"
                required
                defaultValue={tenant.email ?? ""}
                className="border-sky-200/80 bg-white/80"
              />
            </div>

            <div className="space-y-2">
              <Label>Room</Label>
              <Select
                value={roomId}
                onValueChange={(value) => setRoomId(value ?? tenant.roomId)}
              >
                <SelectTrigger className="h-10 w-full border-sky-200/80 bg-white/80">
                  <SelectValue placeholder="Choose a room" />
                </SelectTrigger>
                <SelectContent>
                  {roomChoices.map((room) => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name} · {room.occupied}/{room.capacity}
                      {room.id === tenant.roomId ? " · current" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-2xl border border-sky-200/70 bg-sky-950/[0.03] px-4 py-3">
              <p className="text-sm font-medium text-[#0c2d4e]">
                Temporary password
              </p>
              <p className="mt-1 text-xs text-sky-950/65">
                Reset to{" "}
                <span className="font-medium">{DEFAULT_TENANT_PASSWORD}</span>.
                Ask them to change it in Edit profile after login.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                disabled={resetPending || !tenant.email}
                onClick={onResetPassword}
              >
                {resetPending ? "Resetting…" : "Reset password to default"}
              </Button>
            </div>
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t border-sky-200/60 bg-white/90 px-5 py-4 sm:justify-between sm:px-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-sky-950 text-sky-50 hover:bg-sky-900"
            >
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
