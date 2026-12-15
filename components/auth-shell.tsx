import { AuthBackdrop } from "@/components/auth-backdrop";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { Separator } from "@/components/ui/separator";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-x-hidden bg-[#cfe8f6]">
      <AuthBackdrop />

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-16">
        <section
          className="mx-auto flex w-full max-w-lg flex-col items-center space-y-6 text-center lg:mx-0 lg:items-start lg:text-left"
          style={{ viewTransitionName: "auth-brand" }}
        >
          <BrandLogo size="xl" priority className="mx-auto lg:mx-0" />

          <div className="space-y-4">
            <p className="text-xs tracking-[0.28em] text-[#0c2d4e]/55 uppercase">
              Est. 2000
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-[#0c2d4e] sm:text-5xl">
              Abella
              <span className="mt-1 block text-[1.65rem] font-medium tracking-tight text-[#1a6b74] sm:text-3xl">
                Bayside Boarding House
              </span>
            </h1>
            <p className="mx-auto max-w-md text-base leading-relaxed text-[#0c2d4e]/65 lg:mx-0">
              Track rooms, tenants, and payments in one calm place by the bay.
            </p>
          </div>

          <div className="hidden gap-6 pt-2 text-sm text-[#0c2d4e]/60 lg:flex">
            <div>
              <p className="font-medium text-[#0c2d4e]">Rooms</p>
              <p>Occupancy at a glance</p>
            </div>
            <Separator orientation="vertical" className="h-10 bg-sky-200/80" />
            <div>
              <p className="font-medium text-[#0c2d4e]">Payments</p>
              <p>Due and overdue clear</p>
            </div>
            <Separator orientation="vertical" className="h-10 bg-sky-200/80" />
            <div>
              <p className="font-medium text-[#0c2d4e]">Tenants</p>
              <p>Records per room</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">{children}</section>
      </div>

      <SiteFooter variant="auth" />
    </div>
  );
}
