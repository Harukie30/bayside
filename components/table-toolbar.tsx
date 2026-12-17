"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RECORD_PAGE_OPTIONS,
  type RecordPageOption,
} from "@/lib/table-pagination";

export type TableToolbarFilter = {
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
};

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  searchLabel = "Search table",
  pageSize,
  onPageSizeChange,
  filters = [],
}: {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  searchLabel?: string;
  pageSize: number;
  onPageSizeChange: (value: number) => void;
  filters?: TableToolbarFilter[];
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative min-w-0 flex-1 lg:max-w-sm">
        <HugeiconsIcon
          icon={Search01Icon}
          strokeWidth={2}
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sky-900/40"
        />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          className="h-10 border-sky-200/80 bg-white/80 pr-10 pl-9"
          aria-label={searchLabel}
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-sky-900/45 transition-colors hover:bg-sky-950/[0.05] hover:text-[#0c2d4e]"
            aria-label="Clear search"
          >
            <HugeiconsIcon
              icon={Cancel01Icon}
              strokeWidth={2}
              className="size-3.5"
            />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => (
          <Select
            key={filter.placeholder ?? filter.options[0]?.value ?? "filter"}
            value={filter.value}
            onValueChange={(value) =>
              filter.onValueChange(value ?? filter.options[0]?.value ?? "")
            }
          >
            <SelectTrigger
              className={
                filter.className ??
                "h-10 min-w-[9.5rem] border-sky-200/80 bg-white/80"
              }
            >
              <SelectValue placeholder={filter.placeholder ?? "Filter"} />
            </SelectTrigger>
            <SelectContent align="end">
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}

        <Select
          value={String(pageSize)}
          onValueChange={(value) => {
            const next = Number(value);
            if (
              RECORD_PAGE_OPTIONS.includes(next as RecordPageOption)
            ) {
              onPageSizeChange(next);
            }
          }}
        >
          <SelectTrigger className="h-10 min-w-[9.5rem] border-sky-200/80 bg-white/80">
            <SelectValue placeholder="Records" />
          </SelectTrigger>
          <SelectContent align="end">
            {RECORD_PAGE_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option} records
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function TableEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-sky-950/[0.03] px-4 py-8 text-center ring-1 ring-sky-200/60">
      <p className="font-heading text-base font-medium text-[#0c2d4e]">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
