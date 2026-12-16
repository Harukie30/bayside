"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Refresh01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RefreshButton({
  label = "Refresh",
  className,
  pending: pendingProp,
  onRefresh,
}: {
  label?: string;
  className?: string;
  pending?: boolean;
  onRefresh?: () => void;
}) {
  const router = useRouter();
  const [internalPending, startTransition] = useTransition();
  const pending = pendingProp ?? internalPending;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("gap-2", className)}
      disabled={pending}
      onClick={() => {
        if (onRefresh) {
          onRefresh();
          return;
        }
        startTransition(() => {
          router.refresh();
        });
      }}
    >
      <HugeiconsIcon
        icon={Refresh01Icon}
        strokeWidth={2}
        className={cn("size-4", pending && "animate-spin")}
      />
      {pending ? "Refreshing…" : label}
    </Button>
  );
}
