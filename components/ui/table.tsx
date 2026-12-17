import * as React from "react"
import { cn } from "cn"

function Table({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<"table"> & {
  containerClassName?: string
}) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-2xl bg-[linear-gradient(180deg,rgba(11,59,84,0.04)_0%,rgba(255,255,255,0.55)_28%,rgba(255,255,255,0.9)_100%)] ring-1 ring-sky-200/70 [-webkit-overflow-scrolling:touch]",
        containerClassName
      )}
    >
      <table
        data-slot="table"
        className={cn(
          "w-full min-w-[36rem] caption-bottom border-separate border-spacing-0 text-sm",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[&_tr]:border-0 [&_tr]:bg-[rgba(11,59,84,0.06)] [&_tr]:hover:bg-[rgba(11,59,84,0.06)]",
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "[&_tr:last-child]:border-0 [&_tr:nth-child(even)]:bg-sky-950/[0.015]",
        className
      )}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-sky-200/70 bg-sky-950/[0.04] font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-sky-200/55 transition-colors hover:bg-sky-950/[0.04] has-aria-expanded:bg-sky-950/[0.05] data-[state=selected]:bg-sky-950/[0.06]",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-11 border-b border-sky-200/70 px-3 text-left align-middle text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-[#0b3b54]/75 uppercase sm:h-12 sm:px-4 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-3.5 align-middle whitespace-nowrap text-sky-950/85 sm:px-4 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
