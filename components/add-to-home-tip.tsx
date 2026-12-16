"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Download01Icon,
  Share01Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

const DISMISS_KEY = "abella-install-dismissed";

export function AddToHomeTip({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return;

    setIos(isIos());
    setVisible(true);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", () => {
      setInstallEvent(null);
      setVisible(false);
      setGuideOpen(false);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  async function onInstall() {
    if (installEvent) {
      setInstalling(true);
      try {
        await installEvent.prompt();
        await installEvent.userChoice;
        setInstallEvent(null);
        setVisible(false);
      } finally {
        setInstalling(false);
      }
      return;
    }

    setGuideOpen(true);
  }

  function onDismiss() {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-sky-200/80 bg-[linear-gradient(165deg,#ffffff_0%,#f0f9ff_55%,#e8f6f8_100%)] text-left text-sm text-[#0c2d4e] shadow-[0_12px_30px_-24px_rgba(11,59,84,0.45)]",
          compact ? "px-3.5 py-3" : "px-4 py-3.5",
          className
        )}
      >
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-2.5 right-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-sky-900/45 transition-colors hover:bg-sky-950/[0.05] hover:text-[#0c2d4e]"
          aria-label="Dismiss"
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
        </button>

        <div className="flex items-start gap-3 pr-7">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-950/[0.05] text-[#0b3b54] ring-1 ring-sky-200/70">
            <HugeiconsIcon
              icon={installEvent ? Download01Icon : SmartPhone01Icon}
              strokeWidth={2}
              className="size-4"
            />
          </span>
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="space-y-1">
              <p className="font-heading text-sm font-semibold tracking-tight">
                Get Abella on your phone
              </p>
              <p className="text-xs leading-relaxed text-sky-950/65">
                Add a home-screen icon so Abella opens like an app — no app
                store needed.
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              className="gap-1.5 bg-sky-950 text-sky-50 hover:bg-sky-900"
              disabled={installing}
              onClick={onInstall}
            >
              <HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
              {installing
                ? "Opening…"
                : installEvent
                  ? "Download app"
                  : "Add to Home Screen"}
            </Button>
          </div>
        </div>
      </div>

      <InstallGuideDialog
        open={guideOpen}
        onOpenChange={setGuideOpen}
        ios={ios}
      />
    </>
  );
}

/** Persistent download / install control for headers and action rows. */
export function InstallAppButton({
  className,
  variant = "outline",
  size = "sm",
  label = "Download app",
}: {
  className?: string;
  variant?: "outline" | "default" | "ghost";
  size?: "sm" | "default" | "icon-sm" | "icon";
  label?: string;
}) {
  const [ready, setReady] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    setStandalone(isStandalone());
    setIos(isIos());
    setReady(true);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", () => {
      setInstallEvent(null);
      setStandalone(true);
      setGuideOpen(false);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  if (!ready || standalone) return null;

  const iconOnly = size === "icon" || size === "icon-sm";

  async function onInstall() {
    if (installEvent) {
      setInstalling(true);
      try {
        await installEvent.prompt();
        await installEvent.userChoice;
        setInstallEvent(null);
      } finally {
        setInstalling(false);
      }
      return;
    }
    setGuideOpen(true);
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={cn("cursor-pointer gap-1.5", className)}
        disabled={installing}
        onClick={onInstall}
        aria-label={label}
      >
        <HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
        {iconOnly ? null : installing ? "Opening…" : label}
      </Button>

      <InstallGuideDialog
        open={guideOpen}
        onOpenChange={setGuideOpen}
        ios={ios}
      />
    </>
  );
}

function InstallGuideDialog({
  open,
  onOpenChange,
  ios,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ios: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#0c2d4e]">
            Add Abella to your phone
          </DialogTitle>
          <DialogDescription>
            This creates a home-screen icon that opens Abella like an app.
          </DialogDescription>
        </DialogHeader>

        {ios ? (
          <ol className="space-y-3 text-sm text-[#0c2d4e]">
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                1
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap{" "}
                <span className="inline-flex items-center gap-1 font-medium">
                  <HugeiconsIcon icon={Share01Icon} strokeWidth={2} className="size-3.5" />
                  Share
                </span>{" "}
                in Safari.
              </p>
            </li>
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                2
              </span>
              <p className="pt-0.5 leading-relaxed">
                Choose{" "}
                <span className="font-medium">Add to Home Screen</span>.
              </p>
            </li>
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                3
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap <span className="font-medium">Add</span> — Abella appears as
                an icon on your phone.
              </p>
            </li>
          </ol>
        ) : (
          <ol className="space-y-3 text-sm text-[#0c2d4e]">
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                1
              </span>
              <p className="pt-0.5 leading-relaxed">
                Open the browser menu{" "}
                <span className="font-medium">(⋮ or ⋯)</span>.
              </p>
            </li>
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                2
              </span>
              <p className="pt-0.5 leading-relaxed">
                Tap{" "}
                <span className="font-medium">Install app</span> or{" "}
                <span className="font-medium">Add to Home screen</span>.
              </p>
            </li>
            <li className="flex gap-3 rounded-2xl bg-sky-950/[0.04] px-3.5 py-3 ring-1 ring-sky-200/70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-950 text-xs font-semibold text-sky-50">
                3
              </span>
              <p className="pt-0.5 leading-relaxed">
                Confirm — Abella shows up as a clickable icon on your phone.
              </p>
            </li>
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
