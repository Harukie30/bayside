"use client";

import { useActionState, useEffect, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { requestPasswordResetAction } from "@/lib/actions/password-reset";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordResetAction,
    undefined
  );
  const handledStateRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state || handledStateRef.current === state) return;
    handledStateRef.current = state;

    if (state.error) {
      toast.add({
        title: "Could not send reset link",
        description: state.error,
        type: "error",
      });
      return;
    }
    if (state.success) {
      toast.add({
        title: "Check your email",
        description: state.message,
        type: "success",
      });
    }
  }, [state]);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Account email</Label>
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

      {state?.error ? (
        <Alert variant="destructive">
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertTitle>Reset unavailable</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {state?.success ? (
        <Alert className="border-teal-200 bg-teal-50/80 text-teal-950">
          <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} />
          <AlertTitle>Email sent (if account exists)</AlertTitle>
          <AlertDescription>
            {state.message ??
              "Check your inbox for a one-time reset link. It expires in 1 hour."}
          </AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
        disabled={pending}
      >
        <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} />
        {pending ? "Sending link..." : "Send reset link"}
      </Button>
    </form>
  );
}
