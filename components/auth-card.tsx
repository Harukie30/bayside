export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/70 shadow-[0_24px_70px_-32px_rgba(12,74,110,0.45)]">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,rgba(255,255,255,0.92)_0%,rgba(240,249,255,0.88)_48%,rgba(224,242,254,0.82)_100%)] backdrop-blur-xl" />
      <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.35),transparent_70%)] blur-2xl" />
      <div className="pointer-events-none absolute -right-10 bottom-8 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.18),transparent_70%)] blur-2xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(12,74,110,0.1) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-sky-200/45"
        viewBox="0 0 480 64"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M0,28 C80,48 160,8 240,26 C320,44 400,14 480,30 L480,64 L0,64 Z"
        />
      </svg>
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-sky-300/30"
        viewBox="0 0 480 40"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M0,18 C90,4 180,34 270,18 C360,2 420,24 480,16 L480,40 L0,40 Z"
        />
      </svg>

      <div className="relative p-6 sm:p-8">
        <div className="mb-6 space-y-2">
          <p className="text-xs tracking-[0.2em] text-sky-900/55 uppercase">
            {eyebrow}
          </p>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-sky-950">
            {title}
          </h2>
          <p className="text-sm text-sky-900/65">{description}</p>
        </div>

        {children}

        {footer}
      </div>
    </div>
  );
}
