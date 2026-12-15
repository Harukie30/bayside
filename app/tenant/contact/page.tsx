import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { ContactChannels } from "@/components/contact-channels";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getContactSettings } from "@/lib/contact";
import { requireTenant } from "@/lib/session";

export const instant = false;

export default async function TenantContactPage() {
  await requireTenant();
  const settings = await getContactSettings();

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs tracking-[0.2em] text-sky-900/50 uppercase">
          Support
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-[#0c2d4e] sm:text-4xl">
          Contact admin
        </h2>
        <p className="max-w-xl text-sm text-sky-950/65 sm:text-base">
          Reach {settings.adminName} on Messenger, Facebook, or phone when you
          need help with your stay or payments.
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden border-0 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] text-sky-50 shadow-none ring-0">
          <CardHeader>
            <CardDescription className="text-sky-100/70">
              House admin
            </CardDescription>
            <CardTitle className="font-heading text-3xl text-white">
              {settings.adminName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {settings.note ? (
              <p className="rounded-2xl bg-white/8 px-4 py-3 text-sm leading-relaxed text-sky-100/80 ring-1 ring-white/10">
                {settings.note}
              </p>
            ) : (
              <p className="text-sm text-sky-100/70">
                Use the channels below for questions about rent, additionals, or
                your room.
              </p>
            )}

            <div className="rounded-2xl bg-white p-4 text-foreground shadow-sm">
              <ContactChannels settings={settings} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80">
          <CardHeader>
            <CardTitle className="text-[#0c2d4e]">While you wait</CardTitle>
            <CardDescription>
              You can still review your account in the app.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link
              href="/tenant"
              className="group flex items-center justify-between gap-3 rounded-2xl bg-sky-950/[0.03] px-4 py-3 ring-1 ring-sky-200/60 transition-colors hover:bg-white hover:ring-sky-300/80"
            >
              <div>
                <p className="font-medium text-[#0c2d4e]">Account overview</p>
                <p className="text-sm text-muted-foreground">
                  Next due and open charges
                </p>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-4 text-sky-900/40 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/tenant/payments"
              className="group flex items-center justify-between gap-3 rounded-2xl bg-sky-950/[0.03] px-4 py-3 ring-1 ring-sky-200/60 transition-colors hover:bg-white hover:ring-sky-300/80"
            >
              <div>
                <p className="font-medium text-[#0c2d4e]">Payment history</p>
                <p className="text-sm text-muted-foreground">
                  Charges and recorded payments
                </p>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-4 text-sky-900/40 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
