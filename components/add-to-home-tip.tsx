"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Download01Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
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
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  if (!visible) return null;

  async function onInstall() {
    if (!installEvent) return;
    setInstalling(true);
    try {
      await installEvent.prompt();
      await installEvent.userChoice;
      setInstallEvent(null);
      setVisible(false);
    } finally {
      setInstalling(false);
    }
  }

  function onDismiss() {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  }

  return (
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
        <div className="min-w-0 flex-1 space-y-2">
          <div className="space-y-1">
            <p className="font-heading text-sm font-semibold tracking-tight">
              {installEvent ? "Download Abella" : "Add Abella to your phone"}
            </p>
            <p className="text-xs leading-relaxed text-sky-950/65">
              {installEvent ? (
                <>
                  Install the app on this device for a faster home-screen
                  shortcut — no app store needed.
                </>
              ) : ios ? (
                <>
                  Tap <span className="font-medium text-[#0c2d4e]">Share</span>,
                  then{" "}
                  <span className="font-medium text-[#0c2d4e]">
                    Add to Home Screen
                  </span>
                  . An Abella icon will open this site like an app.
                </>
              ) : (
                <>
                  Use your browser menu to choose{" "}
                  <span className="font-medium text-[#0c2d4e]">
                    Add to Home screen
                  </span>{" "}
                  /{" "}
                  <span className="font-medium text-[#0c2d4e]">Install app</span>
                  , or open this page on your phone.
                </>
              )}
            </p>
          </div>

          {installEvent ? (
            <Button
              type="button"
              size="sm"
              className="gap-1.5 bg-sky-950 text-sky-50 hover:bg-sky-900"
              disabled={installing}
              onClick={onInstall}
            >
              <HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
              {installing ? "Opening…" : "Download app"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
