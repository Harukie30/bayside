"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";

/** Tiny client island — do not wrap page content with this. */
export function DashboardWelcomeToast({
  active,
  title,
  description,
}: {
  active: boolean;
  title: string;
  description?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const shownRef = useRef(false);

  useEffect(() => {
    if (!active || shownRef.current) return;
    shownRef.current = true;

    toast.add({
      title,
      description,
      type: "success",
    });

    router.replace(pathname, { scroll: false });
  }, [active, description, pathname, router, title]);

  return null;
}
