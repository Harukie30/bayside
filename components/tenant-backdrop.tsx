import { cn } from "@/lib/utils";

/** Soft bay abstract behind tenant pages — CSS/SVG only, no blur paint tax. */
export function TenantBackdrop({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden",
        className
      )}
      aria-hidden
    >
      {/* Sky → shallow water wash */}
      <div className="absolute inset-0 bg-[linear-gradient(165deg,#f7fbff_0%,#eef6fb_28%,#e2f0f7_55%,#d5eaf3_78%,#c5e0eb_100%)]" />

      {/* Morning light from top */}
      <div className="absolute inset-x-0 top-0 h-[42%] bg-[radial-gradient(ellipse_at_50%_-10%,rgba(255,255,255,0.95)_0%,rgba(186,230,253,0.35)_38%,transparent_70%)]" />

      {/* Soft bay glow — left */}
      <div className="absolute -left-[12%] top-[18%] h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16)_0%,transparent_68%)]" />

      {/* Soft teal pool — right */}
      <div className="absolute -right-[10%] top-[38%] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.14)_0%,transparent_70%)]" />

      {/* Deep water hint — bottom */}
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,transparent_0%,rgba(12,74,110,0.05)_45%,rgba(11,59,84,0.1)_100%)]" />

      {/* Abstract horizon arcs */}
      <svg
        className="absolute inset-x-0 top-[46%] h-40 w-full text-sky-300/35"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,90 C220,40 420,130 720,85 C1020,40 1220,120 1440,70 L1440,160 L0,160 Z"
        />
      </svg>
      <svg
        className="absolute inset-x-0 top-[54%] h-48 w-full text-sky-200/40"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,100 C260,55 480,145 760,95 C1040,45 1240,130 1440,80 L1440,180 L0,180 Z"
        />
      </svg>
      <svg
        className="absolute inset-x-0 bottom-0 h-36 w-full text-[#0c4a6e]/10"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,70 C300,20 520,110 800,60 C1080,10 1280,90 1440,50 L1440,140 L0,140 Z"
        />
      </svg>

      {/* Quiet geometric rings — abstract, coastal */}
      <div className="absolute right-[8%] top-[12%] hidden size-40 rounded-full border border-sky-300/25 sm:block" />
      <div className="absolute right-[10%] top-[14%] hidden size-28 rounded-full border border-teal-300/20 sm:block" />
      <div className="absolute left-[6%] bottom-[22%] hidden size-24 rounded-full border border-sky-400/20 lg:block" />

      {/* Fine mist dots — very light */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(12,74,110,0.09) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "linear-gradient(180deg, transparent 0%, black 18%, black 72%, transparent 100%)",
        }}
      />
    </div>
  );
}
