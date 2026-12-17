"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { TABLE_PAGE_SIZE } from "@/lib/table-pagination";

export function TablePagination({
  page,
  pageCount,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  label = "rows",
  pageSize = TABLE_PAGE_SIZE,
}: {
  page: number;
  pageCount: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  label?: string;
  pageSize?: number;
}) {
  if (totalItems <= pageSize) return null;

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-sky-950/65">
        Showing{" "}
        <span className="font-medium text-[#0c2d4e]">
          {startIndex + 1}–{endIndex}
        </span>{" "}
        of{" "}
        <span className="font-medium text-[#0c2d4e]">{totalItems}</span>{" "}
        {label}
        <span className="text-sky-950/45"> · {pageSize} per page</span>
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
          Prev
        </Button>
        <span className="min-w-20 text-center text-sm font-medium text-[#0c2d4e]">
          {page} / {pageCount}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        </Button>
      </div>
    </div>
  );
}
