"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";

type ChargeRealtimePayload = {
  tenantId: string;
  reason: "charge_created" | "payment_recorded";
  at: string;
};

type TenantRealtimePayload = {
  reason: "tenant_registered" | "tenant_created" | "tenant_deleted";
  at: string;
};

type RefreshReason =
  | ChargeRealtimePayload["reason"]
  | TenantRealtimePayload["reason"];

function toastCopy(reason: RefreshReason) {
  if (reason === "charge_created") {
    return {
      title: "Charges updated",
      description: "A new charge was posted to the account.",
    };
  }

  if (reason === "payment_recorded") {
    return {
      title: "Payment recorded",
      description: "Payment history just refreshed.",
    };
  }

  if (reason === "tenant_registered") {
    return {
      title: "New tenant registered",
      description: "A self-signup just appeared in Tenants.",
    };
  }

  if (reason === "tenant_deleted") {
    return {
      title: "Tenant deleted",
      description: "Tenant records just refreshed.",
    };
  }

  return {
    title: "Tenant added",
    description: "Tenant records just refreshed.",
  };
}

export function ChargeRealtimeRefresh() {
  const router = useRouter();
  const refreshingRef = useRef(false);
  const pendingReasonRef = useRef<RefreshReason | null>(null);

  useEffect(() => {
    let source: EventSource | null = null;
    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const refreshFromEvent = (reason: RefreshReason) => {
      if (document.hidden) {
        pendingReasonRef.current = reason;
        return;
      }

      pendingReasonRef.current = reason;
      if (refreshingRef.current) return;

      refreshingRef.current = true;
      const copy = toastCopy(reason);
      toast.add({
        title: copy.title,
        description: copy.description,
        type: "success",
      });
      router.refresh();

      window.setTimeout(() => {
        refreshingRef.current = false;
        const pending = pendingReasonRef.current;
        pendingReasonRef.current = null;
        if (pending && pending !== reason) {
          refreshFromEvent(pending);
        }
      }, 900);
    };

    const disconnect = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      source?.close();
      source = null;
    };

    const connect = () => {
      if (closed || document.hidden) return;

      disconnect();
      source = new EventSource("/api/realtime/charges");

      source.addEventListener("charge:updated", (event) => {
        try {
          const payload = JSON.parse(
            (event as MessageEvent<string>).data
          ) as ChargeRealtimePayload;
          if (!payload?.reason) return;
          refreshFromEvent(payload.reason);
          attempt = 0;
        } catch {
          // ignore malformed payloads
        }
      });

      source.addEventListener("tenant:updated", (event) => {
        try {
          const payload = JSON.parse(
            (event as MessageEvent<string>).data
          ) as TenantRealtimePayload;
          if (!payload?.reason) return;
          refreshFromEvent(payload.reason);
          attempt = 0;
        } catch {
          // ignore malformed payloads
        }
      });

      source.onerror = () => {
        source?.close();
        source = null;
        if (closed || document.hidden) return;

        const delay = Math.min(30_000, 1000 * 2 ** attempt);
        attempt += 1;
        reconnectTimer = setTimeout(connect, delay);
      };
    };

    const onVisibility = () => {
      if (document.hidden) {
        disconnect();
        return;
      }

      const pending = pendingReasonRef.current;
      if (pending) {
        pendingReasonRef.current = null;
        refreshFromEvent(pending);
      }
      connect();
    };

    connect();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", onVisibility);
      disconnect();
    };
  }, [router]);

  return null;
}
