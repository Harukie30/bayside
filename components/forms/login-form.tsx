"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Login01Icon } from "@hugeicons/core-free-icons";
import { loginAction } from "@/lib/actions/auth";
import { SessionLoadingOverlay } from "@/components/session-loading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const handledErrorRef = useRef<typeof state>(undefined);

  useEffect(() => {
    if (!state?.error || handledErrorRef.current === state) return;
    handledErrorRef.current = state;
    toast.add({
      title: "Sign in failed",
      description: state.error,
      type: "error",
    });
  }, [state]);

  return (
    <>
      <SessionLoadingOverlay open={pending} message="Signing you in" />
      <form action={action} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={pending}
            placeholder="you@baysidebh.local"
            className="h-11 border-sky-200/80 bg-white/80"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              transitionTypes={["nav-forward"]}
              className="text-xs font-medium text-sky-950/70 underline-offset-4 hover:text-sky-950 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={pending}
            className="h-11 border-sky-200/80 bg-white/80"
          />
        </div>
        {state?.error ? (
          <Alert variant="destructive">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
            <AlertTitle>Sign in failed</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 bg-sky-950 text-sky-50 hover:bg-sky-900"
          disabled={pending}
        >
          <HugeiconsIcon icon={Login01Icon} strokeWidth={2} />
          {pending ? "Signing in..." : "Sign in to Abella"}
        </Button>
      </form>
    </>
  );
}
