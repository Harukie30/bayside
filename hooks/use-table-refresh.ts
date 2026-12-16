"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function useTableRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return { pending, refresh };
}
