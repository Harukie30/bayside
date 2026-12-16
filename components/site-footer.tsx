import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import {
  getContactSettings,
  toFacebookHref,
  toMessengerHref,
  toPhoneHref,
} from "@/lib/contact";

type FooterLink = {
  href: string;
  label: string;
  transitionTypes?: string[];
  external?: boolean;
};

function FooterShell({
  children,
  compact = false,
}: {
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <footer
      className={
        compact
          ? "relative z-0 min-w-0 overflow-hidden"
          : "relative z-0 mt-auto min-w-0 overflow-hidden"
      }
    >
      {compact ? null : (
        <div className="relative text-sky-100">
          <svg
            className="block h-10 w-full text-[#0b3b54] sm:h-12"
            viewBox="0 0 1440 64"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M0,32 C240,64 480,0 720,24 C960,48 1200,8 1440,32 L1440,64 L0,64 Z"
            />
          </svg>
        </div>
      )}

      <div className="relative overflow-hidden bg-[linear-gradient(165deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] text-sky-50">
        {compact ? null : (
          <>
            <div className="pointer-events-none absolute -left-16 top-8 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.18),transparent_70%)] blur-2xl" />
            <div className="pointer-events-none absolute right-0 bottom-0 h-48 w-56 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.14),transparent_70%)] blur-2xl" />
          </>
        )}
        {children}
      </div>
    </footer>
  );
}

function HelpLink({
  link,
  compact = false,
}: {
  link: FooterLink;
  compact?: boolean;
}) {
  const className = compact
    ? "rounded-xl bg-white/8 px-2.5 py-1 text-xs text-sky-50/90 ring-1 ring-white/12 transition-colors hover:bg-white/14 hover:text-white"
    : "rounded-2xl bg-white/8 px-3 py-1.5 text-sm text-sky-50/90 ring-1 ring-white/12 transition-colors hover:bg-white/14 hover:text-white";

  if (link.external) {
    return (
      <a
        href={link.href}
        target={link.href.startsWith("tel:") ? undefined : "_blank"}
        rel={link.href.startsWith("tel:") ? undefined : "noreferrer"}
        className={className}
      >
        {link.label}
      </a>
    );
  }

  return (
    <Link
      href={link.href}
      transitionTypes={link.transitionTypes}
      className={className}
    >
      {link.label}
    </Link>
  );
}

export async function SiteFooter({
  variant = "auth",
}: {
  variant?: "auth" | "tenant" | "admin";
}) {
  const contact = await getContactSettings();
  const messengerHref = toMessengerHref(contact.messengerUrl);
  const facebookHref = toFacebookHref(contact.facebookUrl);
  const phoneHref = toPhoneHref(contact.phone);
  const year = new Date().getFullYear();

  const helpLinks: FooterLink[] = [
    messengerHref
      ? { href: messengerHref, label: "Messenger", external: true }
      : null,
    facebookHref
      ? { href: facebookHref, label: "Facebook", external: true }
      : null,
    phoneHref ? { href: phoneHref, label: "Call", external: true } : null,
  ].filter(Boolean) as FooterLink[];

  if (variant === "admin") {
    return (
      <FooterShell compact>
        <div className="relative mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2">
            <BrandLogo
              size="sm"
              className="size-7 shrink-0 ring-white/25"
            />
            <p className="truncate font-heading text-xs font-semibold tracking-tight sm:text-sm">
              Abella Bayside
              <span className="hidden font-normal text-sky-100/60 sm:inline">
                {" "}
                · Boarding House
              </span>
            </p>
          </div>
          <p className="shrink-0 text-[10px] tracking-[0.14em] text-sky-100/40 uppercase sm:text-xs">
            © {year}
          </p>
        </div>
      </FooterShell>
    );
  }

  if (variant === "tenant") {
    const links: FooterLink[] = [
      ...helpLinks,
      { href: "/tenant/contact", label: "Contact page" },
    ];

    return (
      <FooterShell compact>
        <div className="relative mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2">
            <BrandLogo
              size="sm"
              className="size-7 shrink-0 ring-white/25"
            />
            <p className="truncate font-heading text-xs font-semibold tracking-tight sm:text-sm">
              Need help?
              <span className="hidden font-normal text-sky-100/60 sm:inline">
                {" "}
                · Reach {contact.adminName}
              </span>
            </p>
          </div>

          <nav className="flex max-w-full flex-wrap items-center gap-1.5 sm:justify-end">
            {links.map((link) => (
              <HelpLink key={link.label} link={link} compact />
            ))}
          </nav>
        </div>
      </FooterShell>
    );
  }

  const authLinks: FooterLink[] = [
    {
      href: "/login",
      label: "Sign in",
      transitionTypes: ["nav-back"],
    },
    {
      href: "/create-account",
      label: "Create account",
      transitionTypes: ["nav-forward"],
    },
    ...helpLinks,
  ];

  return (
    <FooterShell>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12 lg:py-12">
        <div className="space-y-4 text-center lg:text-left">
          <div className="inline-flex items-center gap-3">
            <BrandLogo size="md" className="ring-white/25" />
            <div className="text-left">
              <p className="font-heading text-base font-semibold tracking-tight">
                Abella Bayside
              </p>
              <p className="text-xs tracking-[0.18em] text-sky-100/65 uppercase">
                Boarding House · Est. 2000
              </p>
            </div>
          </div>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-sky-100/70 lg:mx-0">
            Rooms, tenants, and payments kept clearly so the house stays steady
            and guests always know where things stand.
          </p>
        </div>

        <div className="flex flex-col items-center gap-5 lg:items-end lg:justify-between">
          <nav className="flex flex-wrap items-center justify-center gap-2 lg:justify-end">
            {authLinks.map((link) => (
              <HelpLink key={link.label} link={link} />
            ))}
          </nav>

          <p className="text-xs tracking-[0.16em] text-sky-100/45 uppercase">
            © {year} Abella
          </p>
        </div>
      </div>
    </FooterShell>
  );
}
