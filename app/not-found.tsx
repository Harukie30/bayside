import Link from "next/link";
import { AuthBackdrop } from "@/components/auth-backdrop";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-x-hidden bg-[#cfe8f6]">
      <AuthBackdrop />

      <main className="relative mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <BrandLogo size="lg" priority />

        <p className="mt-8 text-xs tracking-[0.28em] text-[#0c2d4e]/55 uppercase">
          Error 404
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-[#0c2d4e] sm:text-5xl">
          Lost by the bay
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-[#0c2d4e]/65">
          That page drifted out of sight. Head back to Abella and continue from
          sign in.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            render={<Link href="/login" />}
            size="lg"
            className="h-11 bg-[#0c2d4e] text-sky-50 hover:bg-[#0a243f]"
          >
            Back to sign in
          </Button>
          <Button
            render={<Link href="/create-account" />}
            variant="outline"
            size="lg"
            className="h-11 border-[#0c2d4e]/15 bg-white/70 text-[#0c2d4e] hover:bg-white/90"
          >
            Create account
          </Button>
        </div>
      </main>
    </div>
  );
}
