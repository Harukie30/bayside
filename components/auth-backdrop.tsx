import Image from "next/image";

export function AuthBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {/* Base bay wash: bright sky into deeper water */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f7fbff_0%,#e7f3fb_28%,#cfe8f6_58%,#9ecfe6_82%,#6bb3d4_100%)]" />

      {/* Soft morning light */}
      <div className="absolute inset-x-0 top-0 h-[48%] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.95)_0%,rgba(224,242,254,0.35)_42%,transparent_72%)]" />
      <div className="absolute left-1/2 top-[-6%] h-[18rem] w-[18rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.45),transparent_70%)] blur-2xl" />

      {/* Faded Abella logo watermark */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative aspect-square w-[min(92vw,42rem)] opacity-[0.14] sm:w-[min(78vw,48rem)] lg:translate-x-[-8%] lg:opacity-[0.16]">
          <Image
            src="/abella-logo.jpeg"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 92vw, 48rem"
            className="rounded-full object-cover blur-[1px]"
          />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_42%,rgba(207,232,246,0.55)_78%,rgba(207,232,246,0.92)_100%)]" />
        </div>
      </div>

      {/* Floating light / mist */}
      <div className="auth-drift-a absolute top-[12%] left-[8%] h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.2),transparent_70%)] blur-3xl" />
      <div className="auth-drift-b absolute top-[22%] right-[4%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.18),transparent_72%)] blur-3xl" />
      <div className="auth-drift-c absolute bottom-[28%] left-[18%] h-48 w-72 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.14),transparent_70%)] blur-3xl" />

      {/* Horizon haze */}
      <div className="absolute inset-x-0 top-[52%] h-32 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.28),transparent)]" />

      {/* Soft water bands */}
      <div className="absolute inset-x-0 bottom-0 h-[46%]">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(12,74,110,0.05)_35%,rgba(12,74,110,0.12)_100%)]" />
        <svg
          className="auth-wave absolute inset-x-0 top-[8%] h-16 w-[200%] text-white/35"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
        >
          <path
            fill="currentColor"
            d="M0,40 C180,70 360,10 540,36 C720,62 900,18 1080,40 C1260,62 1350,50 1440,40 L1440,80 L0,80 Z"
          />
        </svg>
        <svg
          className="auth-wave-slow absolute inset-x-0 top-[22%] h-20 w-[200%] text-sky-100/40"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
        >
          <path
            fill="currentColor"
            d="M0,36 C220,8 440,68 660,40 C880,12 1100,58 1320,34 C1380,28 1410,30 1440,32 L1440,80 L0,80 Z"
          />
        </svg>
        <svg
          className="auth-wave absolute inset-x-0 top-[38%] h-24 w-[200%] text-sky-200/30"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
        >
          <path
            fill="currentColor"
            d="M0,48 C160,18 320,78 480,50 C640,22 800,70 960,46 C1120,22 1280,66 1440,42 L1440,90 L0,90 Z"
          />
        </svg>
      </div>

      {/* Fine coastal grain */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(12,74,110,0.08) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
    </div>
  );
}
