"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Needed for Install / Add to Home Screen prompts (prod + local HTTPS/localhost).
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration failures (private mode, etc.).
    });
  }, []);

  return null;
}
