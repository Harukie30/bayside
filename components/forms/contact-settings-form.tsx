"use client";

import { useActionState } from "react";
import { updateContactSettingsAction } from "@/lib/actions/contact";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContactValues = {
  adminName: string;
  facebookUrl: string | null;
  messengerUrl: string | null;
  phone: string | null;
  note: string | null;
};

export function ContactSettingsForm({
  settings,
}: {
  settings: ContactValues;
}) {
  const [state, formAction, pending] = useActionState(
    updateContactSettingsAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="adminName">Display name</Label>
        <Input
          id="adminName"
          name="adminName"
          required
          defaultValue={settings.adminName}
          placeholder="Bayside Admin"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="messengerUrl">Messenger link or username</Label>
        <Input
          id="messengerUrl"
          name="messengerUrl"
          defaultValue={settings.messengerUrl ?? ""}
          placeholder="https://m.me/baysidebh or baysidebh"
        />
        <p className="text-xs text-muted-foreground">
          Tenants open this in Facebook Messenger.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="facebookUrl">Facebook page link or username</Label>
        <Input
          id="facebookUrl"
          name="facebookUrl"
          defaultValue={settings.facebookUrl ?? ""}
          placeholder="https://facebook.com/baysidebh or baysidebh"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone / WhatsApp number</Label>
        <Input
          id="phone"
          name="phone"
          defaultValue={settings.phone ?? ""}
          placeholder="09171234567"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Short note for tenants</Label>
        <Textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={settings.note ?? ""}
          placeholder="Message us for payments, room concerns, or move-out schedules."
        />
      </div>

      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not save</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {state?.success ? (
        <Alert>
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>
            Tenants will see the updated contact options.
          </AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save contact details"}
      </Button>
    </form>
  );
}
