import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandWatermark({
  className,
  opacity = "opacity-[0.06]",
}: {
  className?: string;
  opacity?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden",
        className
      )}
      aria-hidden
    >
      <div className="absolute inset-0 hidden items-center justify-center sm:flex">
        <div
          className={cn(
            "relative aspect-square w-[min(60vw,22rem)]",
            opacity
          )}
        >
          <Image
            src="/abella-logo.jpeg"
            alt=""
            fill
            sizes="22rem"
            loading="lazy"
            className="rounded-full object-cover"
          />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_45%,rgba(248,250,252,0.7)_80%,rgba(248,250,252,0.98)_100%)]" />
        </div>
      </div>
    </div>
  );
}
