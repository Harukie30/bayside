"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Door01Icon,
  Login01Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { createTenantAction } from "@/lib/actions/tenants";
import { Button } from "@/components/ui/button";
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

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <Label htmlFor={htmlFor} className="text-sky-950/80">
      {children}
    </Label>
  );
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: typeof UserAdd01Icon;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-2xl bg-sky-950/[0.03] p-3.5 ring-1 ring-sky-200/60 sm:p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0b3b54] ring-1 ring-sky-200/80">
          <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="font-heading text-sm font-semibold text-[#0c2d4e]">
            {title}
          </p>
          <p className="text-xs text-sky-900/55">{description}</p>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

const fieldClass = "h-11 border-sky-200/80 bg-white/80";

export function TenantForm({
  rooms,
  onSuccess,
}: {
  rooms: { id: string; name: string; capacity: number; occupied: number }[];
  onSuccess?: () => void;
}) {
  const [state, action, pending] = useActionState(createTenantAction, undefined);
  const [roomId, setRoomId] = useState("");
  const handledSuccessRef = useRef<typeof state>(undefined);
  const availableRooms = rooms.filter((room) => room.occupied < room.capacity);

  useEffect(() => {
    if (!state?.success || handledSuccessRef.current === state) return;
    handledSuccessRef.current = state;
    toast.add({
      title: "Tenant added",
      description: "Login account created for this tenant.",
      type: "success",
    });
    onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="roomId" value={roomId} />

      <Section
        icon={UserAdd01Icon}
        title="Tenant details"
        description="Name, phone, and social handles for contact."
      >
        <div className="space-y-2">
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input
            id="fullName"
            name="fullName"
            required
            placeholder="Juan Dela Cruz"
            className={fieldClass}
          />
        </div>
        <div className="space-y-2">
          <FieldLabel htmlFor="contact">Contact number</FieldLabel>
          <Input
            id="contact"
            name="contact"
            placeholder="09XXXXXXXXX"
            className={fieldClass}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <FieldLabel htmlFor="messenger">Messenger</FieldLabel>
            <Input
              id="messenger"
              name="messenger"
              placeholder="username or link"
              className={fieldClass}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel htmlFor="facebook">Facebook</FieldLabel>
            <Input
              id="facebook"
              name="facebook"
              placeholder="username or link"
              className={fieldClass}
            />
          </div>
        </div>
      </Section>

      <Section
        icon={Door01Icon}
        title="Room & move-in"
        description="Assign an open bed and set their start date."
      >
        <div className="space-y-2">
          <FieldLabel>Room</FieldLabel>
          {availableRooms.length === 0 ? (
            <p className="rounded-2xl bg-white/80 px-3 py-3 text-sm text-sky-900/65 ring-1 ring-sky-200/70">
              No rooms with open beds right now. Free a bed or add capacity
              first.
            </p>
          ) : (
            <Select
              value={roomId}
              onValueChange={(value) => setRoomId(value ?? "")}
            >
              <SelectTrigger className={`w-full ${fieldClass}`}>
                <SelectValue placeholder="Select a room" />
              </SelectTrigger>
              <SelectContent>
                {availableRooms.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.name} · {room.occupied}/{room.capacity} occupied
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="space-y-2">
          <FieldLabel htmlFor="moveInDate">Move-in date</FieldLabel>
          <div className="relative">
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={2}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sky-900/40"
            />
            <Input
              id="moveInDate"
              name="moveInDate"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={`${fieldClass} pl-9`}
            />
          </div>
        </div>
      </Section>

      <Section
        icon={Login01Icon}
        title="Login account"
        description="Creates their sign-in for the tenant dashboard."
      >
        <div className="space-y-2">
          <FieldLabel htmlFor="email">Login email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="tenant@email.com"
            className={fieldClass}
          />
        </div>
        <div className="space-y-2">
          <FieldLabel htmlFor="password">Temporary password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            minLength={6}
            required
            defaultValue="password123"
            className={fieldClass}
          />
          <p className="text-xs text-sky-900/50">
            Share this once, then ask them to change it later if needed.
          </p>
        </div>
      </Section>

      {state?.error ? (
        <p className="rounded-2xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={pending || availableRooms.length === 0 || !roomId}
        className="h-11 w-full gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
      >
        <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} />
        {pending ? "Saving…" : "Add tenant"}
      </Button>
    </form>
  );
}
