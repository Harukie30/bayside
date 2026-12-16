import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

export function BrandLoadingMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const logoSize = size === "lg" ? "lg" : size === "sm" ? "sm" : "md";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <div
        className={cn(
          "absolute rounded-full border-2 border-[#1a6b74]/20 border-t-[#0c2d4e] animate-spin",
          size === "lg" && "size-[8.5rem] sm:size-[10.5rem]",
          size === "md" && "size-[3.75rem]",
          size === "sm" && "size-[2.85rem]"
        )}
      />
      <BrandLogo size={logoSize} className="relative" />
    </div>
  );
}

export function BrandLoadingPanel({
  message = "Loading",
  detail = "Please wait a moment…",
  className,
}: {
  message?: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full max-w-sm flex-col items-center gap-5 rounded-[2rem] border border-white/70 bg-white/85 px-8 py-10 text-center shadow-[0_24px_70px_-32px_rgba(12,74,110,0.4)] backdrop-blur-md",
        className
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <BrandLoadingMark size="md" />
      <div className="space-y-1">
        <p className="font-heading text-base font-medium text-[#0c2d4e]">
          {message}
        </p>
        <p className="text-sm text-[#0c2d4e]/60">{detail}</p>
      </div>
      <HugeiconsIcon
        icon={Loading03Icon}
        strokeWidth={2}
        className="size-4 animate-spin text-[#1a6b74]/70"
      />
    </div>
  );
}

export function PageLoadingScreen({
  message = "Loading Abella",
  footer,
}: {
  message?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-10">
        <BrandLoadingPanel message={message} />
      </div>
      {footer ? <div className="shrink-0">{footer}</div> : null}
    </div>
  );
}
