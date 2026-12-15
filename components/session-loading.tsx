"use client";

import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { BrandLoadingPanel } from "@/components/brand-loading";

export function SessionLoadingOverlay({
  open,
  message,
}: {
  open: boolean;
  message: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[linear-gradient(180deg,rgba(247,251,255,0.88),rgba(207,232,246,0.9))] backdrop-blur-sm">
      <BrandLoadingPanel message={message} />
    </div>,
    document.body
  );
}
