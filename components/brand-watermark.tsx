import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandWatermark({
  className,
  opacity = "opacity-[0.08]",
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
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={cn(
            "relative aspect-square w-[min(88vw,28rem)] sm:w-[min(70vw,34rem)]",
            opacity
          )}
        >
          <Image
            src="/abella-logo.jpeg"
            alt=""
            fill
            sizes="(max-width: 768px) 88vw, 34rem"
            className="rounded-full object-cover blur-[0.5px]"
          />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_45%,rgba(248,250,252,0.55)_78%,rgba(248,250,252,0.95)_100%)]" />
        </div>
      </div>
    </div>
  );
}
