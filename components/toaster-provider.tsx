"use client";

import { Toaster } from "@/components/ui/toast";

export function ToasterProvider({ children }: { children: React.ReactNode }) {
  return <Toaster>{children}</Toaster>;
}
