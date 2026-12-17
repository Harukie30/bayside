"use client";

import type { ReactNode } from "react";
import { RefreshButton } from "@/components/refresh-button";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { useTableRefresh } from "@/hooks/use-table-refresh";

export function DashboardRefreshShell({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  const { pending, refresh } = useTableRefresh();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          {title}
          {description}
        </div>
        <RefreshButton
          pending={pending}
          onRefresh={refresh}
          className="border-white/20 bg-white/10 text-sky-50 hover:bg-white/16 hover:text-white"
        />
      </div>

      {pending ? <DashboardSkeleton /> : children}
    </div>
  );
}
