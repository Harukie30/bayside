"use client";

import { useActionState, useEffect, useRef } from "react";
import { createRoomAction, updateRoomAction } from "@/lib/actions/rooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type RoomValues = {
  id?: string;
  name?: string;
  capacity?: number;
  monthlyRent?: number;
};

export function RoomForm({
  room,
  onSuccess,
}: {
  room?: RoomValues;
  onSuccess?: () => void;
}) {
  const action = room?.id ? updateRoomAction : createRoomAction;
  const [state, formAction, pending] = useActionState(action, undefined);
  const handledSuccessRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state?.success || handledSuccessRef.current === state) return;
    handledSuccessRef.current = state;
    onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {room?.id ? <input type="hidden" name="id" value={room.id} /> : null}
      <div className="space-y-2">
        <Label htmlFor="name">Room name</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={room?.name}
          placeholder="Room A"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacity</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            required
            defaultValue={room?.capacity ?? 2}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="monthlyRent">Monthly rent (₱)</Label>
          <Input
            id="monthlyRent"
            name="monthlyRent"
            type="number"
            min={1}
            required
            defaultValue={room?.monthlyRent ?? 3000}
          />
        </div>
      </div>
      {state?.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving..." : room?.id ? "Update room" : "Add room"}
      </Button>
    </form>
  );
}
