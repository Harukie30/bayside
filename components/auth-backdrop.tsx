export function AuthBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f7fbff_0%,#e7f3fb_28%,#cfe8f6_58%,#9ecfe6_82%,#6bb3d4_100%)]" />
      <div className="absolute inset-x-0 top-0 h-[48%] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.95)_0%,rgba(224,242,254,0.35)_42%,transparent_72%)]" />
      <div className="absolute left-1/2 top-[-4%] h-[14rem] w-[14rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.35),transparent_70%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,transparent_0%,rgba(12,74,110,0.06)_40%,rgba(12,74,110,0.14)_100%)]" />
    </div>
  );
}
