"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createChargeAction } from "@/lib/actions/charges";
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
import { Textarea } from "@/components/ui/textarea";

export function ChargeForm({
  tenants,
  onSuccess,
}: {
  tenants: { id: string; fullName: string; roomName: string; monthlyRent: number }[];
  onSuccess?: () => void;
}) {
  const [state, action, pending] = useActionState(createChargeAction, undefined);
  const [tenantId, setTenantId] = useState("");
  const [type, setType] = useState("RENT");
  const handledSuccessRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state?.success || handledSuccessRef.current === state) return;
    handledSuccessRef.current = state;
    onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="type" value={type} />
      <div className="space-y-2">
        <Label>Tenant</Label>
        <Select
          value={tenantId}
          onValueChange={(value) => setTenantId(value ?? "")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select tenant" />
          </SelectTrigger>
          <SelectContent>
            {tenants.map((tenant) => (
              <SelectItem key={tenant.id} value={tenant.id}>
                {tenant.fullName} — {tenant.roomName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Type</Label>
        <Select value={type} onValueChange={(value) => setType(value ?? "RENT")}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="RENT">Rent</SelectItem>
            <SelectItem value="ADDITIONAL">Additional</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₱)</Label>
          <Input id="amount" name="amount" type="number" min={1} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due date</Label>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            required
            defaultValue={new Date().toISOString().slice(0, 10)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          required
          placeholder="Rent - March 2026"
        />
      </div>
      {state?.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <Button
        type="submit"
        disabled={pending || tenants.length === 0 || !tenantId}
        className="w-full"
      >
        {pending ? "Saving..." : "Create charge"}
      </Button>
    </form>
  );
}
