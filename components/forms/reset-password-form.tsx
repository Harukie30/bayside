"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, LockPasswordIcon } from "@hugeicons/core-free-icons";
import { resetPasswordAction } from "@/lib/actions/password-reset";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);
  const handledStateRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state || handledStateRef.current === state) return;
    handledStateRef.current = state;

    if (state.error) {
      toast.add({
        title: "Reset failed",
        description: state.error,
        type: "error",
      });
      return;
    }
    if (state.success) {
      toast.add({
        title: "Password updated",
        description: "You can sign in with your new password.",
        type: "success",
      });
      router.push("/login");
    }
  }, [router, state]);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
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
          required
          minLength={6}
          disabled={pending}
          className="h-11 border-sky-200/80 bg-white/80"
        />
      </div>

      {state?.error ? (
        <Alert variant="destructive">
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertTitle>Could not update password</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
        disabled={pending || !token}
      >
        <HugeiconsIcon icon={LockPasswordIcon} strokeWidth={2} />
        {pending ? "Saving..." : "Save new password"}
      </Button>
    </form>
  );
}
