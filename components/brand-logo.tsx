import Image from "next/image";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "size-9", px: 36 },
  md: { box: "size-12", px: 48 },
  lg: { box: "size-28 sm:size-36", px: 144 },
  xl: { box: "size-36 sm:size-44", px: 176 },
} as const;

export function BrandLogo({
  size = "md",
  className,
  priority = false,
}: {
  size?: keyof typeof sizes;
  className?: string;
  priority?: boolean;
}) {
  const { box, px } = sizes[size];

  return (
    <Image
      src="/abella-logo.jpeg"
      alt="Abella Bayside Boarding House"
      width={px}
      height={px}
      priority={priority}
      className={cn(
        "rounded-full object-cover shadow-[0_10px_30px_-16px_rgba(12,45,78,0.45)] ring-1 ring-[#0c2d4e]/10",
        box,
        className
      )}
    />
  );
}
