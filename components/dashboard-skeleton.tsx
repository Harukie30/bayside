import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function StatusCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-4xl bg-gradient-to-br from-[#0b3b54]/[0.06] via-white/90 to-white/95 p-6 ring-1 ring-sky-200/70",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-3">
          <Skeleton className="h-3 w-24 bg-sky-950/10" />
          <Skeleton className="h-9 w-20 bg-sky-950/10" />
        </div>
        <Skeleton className="size-10 rounded-2xl bg-sky-950/8" />
      </div>
      <Skeleton className="mt-4 h-4 w-40 bg-sky-950/8" />
      <Skeleton className="mt-3 h-1.5 w-full rounded-full bg-sky-950/8" />
    </div>
  );
}

function PanelSkeleton({
  className,
  chart = false,
}: {
  className?: string;
  chart?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-4xl bg-white/90 p-6 ring-1 ring-sky-200/70",
        className
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-5 w-36 bg-sky-950/10" />
        <Skeleton className="h-4 w-52 bg-sky-950/8" />
      </div>
      {chart ? (
        <div className="mt-6 flex h-40 items-end gap-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-2">
              <Skeleton
                className="w-full max-w-10 rounded-xl bg-sky-950/8"
                style={{ height: `${40 + ((index * 17) % 50)}%` }}
              />
              <Skeleton className="h-3 w-8 bg-sky-950/8" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-24 bg-sky-950/10" />
                <Skeleton className="h-4 w-16 bg-sky-950/8" />
              </div>
              <Skeleton className="h-2 w-full rounded-full bg-sky-950/8" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatusCardSkeleton key={`status-${index}`} />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatusCardSkeleton key={`insight-${index}`} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <PanelSkeleton chart />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
          <PanelSkeleton />
          <PanelSkeleton />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PanelSkeleton />
        <PanelSkeleton />
      </div>

      <span className="sr-only">Loading dashboard…</span>
    </div>
  );
}

export function DashboardCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <StatusCardSkeleton key={index} />
      ))}
      <span className="sr-only">Loading cards…</span>
    </div>
  );
}
