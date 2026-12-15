"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { registerAction } from "@/lib/actions/register";
import { SessionLoadingOverlay } from "@/components/session-loading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { formatPeso } from "@/lib/money";

type RoomOption = {
  id: string;
  name: string;
  capacity: number;
  occupied: number;
  monthlyRent: number;
};

export function RegisterForm({ rooms }: { rooms: RoomOption[] }) {
  const [state, action, pending] = useActionState(registerAction, undefined);
  const [roomId, setRoomId] = useState("");

  return (
    <>
      <SessionLoadingOverlay open={pending} message="Creating your account" />
      <form action={action} className="space-y-4">
        <input type="hidden" name="roomId" value={roomId} />

        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            name="fullName"
            required
            disabled={pending}
            placeholder="Juan Dela Cruz"
            className="h-11 border-sky-200/80 bg-white/80"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact">Contact number</Label>
          <Input
            id="contact"
            name="contact"
            disabled={pending}
            placeholder="09XXXXXXXXX"
            className="h-11 border-sky-200/80 bg-white/80"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="messenger">Messenger</Label>
            <Input
              id="messenger"
              name="messenger"
              required
              disabled={pending}
              placeholder="username or m.me link"
              className="h-11 border-sky-200/80 bg-white/80"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="facebook">Facebook</Label>
            <Input
              id="facebook"
              name="facebook"
              required
              disabled={pending}
              placeholder="username or profile link"
              className="h-11 border-sky-200/80 bg-white/80"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Room</Label>
          {rooms.length === 0 ? (
            <p className="rounded-3xl bg-sky-950/[0.04] px-3 py-3 text-sm text-sky-900/65 ring-1 ring-sky-200/70">
              No rooms are available right now. Please contact the admin.
            </p>
          ) : (
            <Select
              value={roomId}
              onValueChange={(value) => setRoomId(value ?? "")}
              disabled={pending}
            >
              <SelectTrigger className="h-11 w-full border-sky-200/80 bg-white/80">
                <SelectValue placeholder="Choose an available room" />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.name} · {room.occupied}/{room.capacity} ·{" "}
                    {formatPeso(room.monthlyRent)}/mo
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={pending}
            placeholder="you@email.com"
            className="h-11 border-sky-200/80 bg-white/80"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              disabled={pending}
              className="h-11 border-sky-200/80 bg-white/80"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              disabled={pending}
              className="h-11 border-sky-200/80 bg-white/80"
            />
          </div>
        </div>

        {state?.error ? (
          <Alert variant="destructive">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
            <AlertTitle>Could not create account</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
          disabled={pending || rooms.length === 0 || !roomId}
        >
          <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} />
          {pending ? "Creating account..." : "Create account"}
        </Button>

        <p className="text-center text-sm text-sky-900/65">
          Already have an account?{" "}
          <Link
            href="/login"
            transitionTypes={["nav-back"]}
            className="font-medium text-sky-950 underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </>
  );
}
