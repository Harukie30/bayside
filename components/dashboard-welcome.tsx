"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function DashboardWelcome({
  active,
  title,
  description,
  children,
}: {
  active: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [animate, setAnimate] = useState(active);

  useEffect(() => {
    if (!active) return;

    toast.add({
      title,
      description,
      type: "success",
    });

    // Drop the query flag so refresh/navigation doesn't replay the intro.
    router.replace(pathname, { scroll: false });

    const timer = window.setTimeout(() => setAnimate(false), 900);
    return () => window.clearTimeout(timer);
  }, [active, description, pathname, router, title]);

  return (
    <div
      className={cn(animate && "dashboard-welcome")}
      data-welcome={animate ? "true" : undefined}
    >
      {children}
    </div>
  );
}
