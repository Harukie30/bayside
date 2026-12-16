import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function TableSkeleton({
  columns = 4,
  rows = 6,
  title = true,
  className,
}: {
  columns?: number;
  rows?: number;
  title?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn("space-y-4", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {title ? (
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 bg-sky-950/10" />
          <Skeleton className="h-4 w-72 bg-sky-950/8" />
        </div>
      ) : null}

      <div className="relative">
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/35 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-[#0b3b54] shadow-sm ring-1 ring-sky-200/70">
            <span className="size-3.5 animate-spin rounded-full border-2 border-sky-200 border-t-[#0b3b54]" />
            Loading…
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              {Array.from({ length: columns }).map((_, index) => (
                <TableHead key={index}>
                  <Skeleton className="h-3.5 w-16 bg-sky-950/10" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <TableCell key={colIndex}>
                    <div className="space-y-2">
                      <Skeleton
                        className={cn(
                          "h-4 bg-sky-950/8",
                          colIndex === 0
                            ? "w-36"
                            : colIndex === columns - 1
                              ? "w-16"
                              : "w-24"
                        )}
                      />
                      {colIndex === 0 ? (
                        <Skeleton className="h-3 w-24 bg-sky-950/6" />
                      ) : null}
                    </div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <span className="sr-only">Loading table…</span>
      </div>
    </div>
  );
}
