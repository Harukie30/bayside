"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ChargeType } from "@prisma/client";
import {
  createChargeAction,
  updateChargeAction,
} from "@/lib/actions/charges";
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

type ChargeValues = {
  id?: string;
  tenantId?: string;
  type?: ChargeType;
  amount?: number;
  description?: string;
  dueDate?: string;
};

export function ChargeForm({
  tenants,
  charge,
  onSuccess,
}: {
  tenants: {
    id: string;
    fullName: string;
    roomName: string;
    monthlyRent: number;
  }[];
  charge?: ChargeValues;
  onSuccess?: () => void;
}) {
  const isEdit = Boolean(charge?.id);
  const action = isEdit ? updateChargeAction : createChargeAction;
  const [state, formAction, pending] = useActionState(action, undefined);
  const [tenantId, setTenantId] = useState(charge?.tenantId ?? "");
  const [type, setType] = useState(charge?.type ?? "RENT");
  const handledSuccessRef = useRef<typeof state>(undefined);

  useEffect(() => {
    setTenantId(charge?.tenantId ?? "");
    setType(charge?.type ?? "RENT");
  }, [charge?.id, charge?.tenantId, charge?.type]);

  useEffect(() => {
    if (!state?.success || handledSuccessRef.current === state) return;
    handledSuccessRef.current = state;
    onSuccess?.();
  }, [state, onSuccess]);

  const dueDateDefault = charge?.dueDate
    ? charge.dueDate.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="space-y-4">
      {charge?.id ? <input type="hidden" name="id" value={charge.id} /> : null}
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
          <Input
            id="amount"
            name="amount"
            type="number"
            min={1}
            required
            defaultValue={charge?.amount}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due date</Label>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            required
            defaultValue={dueDateDefault}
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
          defaultValue={charge?.description}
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
        {pending ? "Saving..." : isEdit ? "Save changes" : "Create charge"}
      </Button>
    </form>
  );
}
