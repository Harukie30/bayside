import { Role } from "@prisma/client";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import {
  subscribeChargesChanged,
  subscribeTenantsChanged,
  type ChargeRealtimeEvent,
  type TenantRealtimeEvent,
} from "@/lib/realtime";

function encodeSse(event: string, data: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function GET(request: Request) {
  // Cache Components: request-time stream (no dynamic/runtime segment configs)
  await connection();

  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const role = session.user.role;
  const tenantId = session.user.tenantId ?? null;

  if (role !== Role.ADMIN && role !== Role.TENANT) {
    return new Response("Forbidden", { status: 403 });
  }

  if (role === Role.TENANT && !tenantId) {
    return new Response("Forbidden", { status: 403 });
  }

  const encoder = new TextEncoder();
  let unsubscribeCharges = () => {};
  let unsubscribeTenants = () => {};
  let heartbeat: ReturnType<typeof setInterval> | null = null;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const cleanup = () => {
        if (closed) return;
        closed = true;
        unsubscribeCharges();
        unsubscribeTenants();
        if (heartbeat) {
          clearInterval(heartbeat);
          heartbeat = null;
        }
        request.signal.removeEventListener("abort", cleanup);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      request.signal.addEventListener("abort", cleanup);

      send(
        encodeSse("ready", {
          role,
          tenantId,
          at: new Date().toISOString(),
        })
      );

      unsubscribeCharges = subscribeChargesChanged(
        (event: ChargeRealtimeEvent) => {
          if (role === Role.TENANT && event.tenantId !== tenantId) {
            return;
          }
          send(encodeSse("charge:updated", event));
        }
      );

      unsubscribeTenants = subscribeTenantsChanged(
        (event: TenantRealtimeEvent) => {
          if (role !== Role.ADMIN) return;
          send(encodeSse("tenant:updated", event));
        }
      );

      heartbeat = setInterval(() => {
        // Comment frames keep the connection alive without triggering refreshes.
        send(`: heartbeat ${new Date().toISOString()}\n\n`);
      }, 25_000);
    },
    cancel() {
      closed = true;
      unsubscribeCharges();
      unsubscribeTenants();
      if (heartbeat) {
        clearInterval(heartbeat);
        heartbeat = null;
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
