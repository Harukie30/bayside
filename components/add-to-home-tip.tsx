"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SmartPhone01Icon } from "@hugeicons/core-free-icons";

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function AddToHomeTip() {
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    if (!mobile) return;
    setIos(isIos());
    setShow(true);
  }, []);

  if (!show) return null;

  return (
    <div className="rounded-2xl border border-sky-200/80 bg-white/75 px-3.5 py-3 text-left text-sm text-[#0c2d4e] shadow-[0_12px_30px_-24px_rgba(11,59,84,0.45)]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-sky-950/[0.05] text-[#0b3b54] ring-1 ring-sky-200/70">
          <HugeiconsIcon icon={SmartPhone01Icon} strokeWidth={2} className="size-4" />
        </span>
        <div className="min-w-0 space-y-1">
          <p className="font-heading text-sm font-semibold tracking-tight">
            Add Abella to your phone
          </p>
          <p className="text-xs leading-relaxed text-sky-950/65">
            {ios ? (
              <>
                Tap <span className="font-medium text-[#0c2d4e]">Share</span>, then{" "}
                <span className="font-medium text-[#0c2d4e]">Add to Home Screen</span>.
                An Abella icon will open this site like an app.
              </>
            ) : (
              <>
                Open the browser menu and choose{" "}
                <span className="font-medium text-[#0c2d4e]">Add to Home screen</span>{" "}
                / <span className="font-medium text-[#0c2d4e]">Install app</span>.
                Then tap the Abella icon anytime.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
