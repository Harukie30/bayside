"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { recordPaymentAction } from "@/lib/actions/charges";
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

export function PaymentForm({
  chargeId,
  remaining,
  onSuccess,
}: {
  chargeId: string;
  remaining: number;
  onSuccess?: () => void;
}) {
  const [state, action, pending] = useActionState(recordPaymentAction, undefined);
  const [method, setMethod] = useState("Cash");
  const handledSuccessRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state?.success || handledSuccessRef.current === state) return;
    handledSuccessRef.current = state;
    onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="chargeId" value={chargeId} />
      <input type="hidden" name="method" value={method} />
      <div className="space-y-2">
        <Label htmlFor="amount">Amount (₱)</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min={1}
          max={remaining}
          required
          defaultValue={remaining}
        />
        <p className="text-xs text-muted-foreground">
          Remaining balance: ₱{remaining.toLocaleString()}
        </p>
      </div>
      <div className="space-y-2">
        <Label>Method</Label>
        <Select value={method} onValueChange={(value) => setMethod(value ?? "Cash")}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Cash">Cash</SelectItem>
            <SelectItem value="GCash">GCash</SelectItem>
            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="paidAt">Paid on</Label>
        <Input
          id="paidAt"
          name="paidAt"
          type="date"
          defaultValue={new Date().toISOString().slice(0, 10)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="note">Note</Label>
        <Textarea id="note" name="note" placeholder="Optional note" />
      </div>
      {state?.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving..." : "Record payment"}
      </Button>
    </form>
  );
}
