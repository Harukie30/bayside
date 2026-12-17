export type ChargeRealtimeReason =
  | "charge_created"
  | "charge_updated"
  | "payment_recorded";

export type ChargeRealtimeEvent = {
  tenantId: string;
  reason: ChargeRealtimeReason;
  at: string;
};

export type TenantRealtimeReason =
  | "tenant_registered"
  | "tenant_created"
  | "tenant_deleted";

export type TenantRealtimeEvent = {
  reason: TenantRealtimeReason;
  at: string;
};

type ChargeRealtimeListener = (event: ChargeRealtimeEvent) => void;
type TenantRealtimeListener = (event: TenantRealtimeEvent) => void;

const globalForRealtime = globalThis as typeof globalThis & {
  __baysideChargeListeners?: Set<ChargeRealtimeListener>;
  __baysideTenantListeners?: Set<TenantRealtimeListener>;
};

function getChargeListeners() {
  if (!globalForRealtime.__baysideChargeListeners) {
    globalForRealtime.__baysideChargeListeners = new Set();
  }
  return globalForRealtime.__baysideChargeListeners;
}

function getTenantListeners() {
  if (!globalForRealtime.__baysideTenantListeners) {
    globalForRealtime.__baysideTenantListeners = new Set();
  }
  return globalForRealtime.__baysideTenantListeners;
}

export function publishChargesChanged(input: {
  tenantId: string;
  reason: ChargeRealtimeReason;
}) {
  const event: ChargeRealtimeEvent = {
    tenantId: input.tenantId,
    reason: input.reason,
    at: new Date().toISOString(),
  };

  for (const listener of getChargeListeners()) {
    try {
      listener(event);
    } catch {
      // Ignore broken listeners; unsubscribe happens on stream close.
    }
  }
}

export function subscribeChargesChanged(listener: ChargeRealtimeListener) {
  const listeners = getChargeListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishTenantsChanged(input: {
  reason: TenantRealtimeReason;
}) {
  const event: TenantRealtimeEvent = {
    reason: input.reason,
    at: new Date().toISOString(),
  };

  for (const listener of getTenantListeners()) {
    try {
      listener(event);
    } catch {
      // Ignore broken listeners; unsubscribe happens on stream close.
    }
  }
}

export function subscribeTenantsChanged(listener: TenantRealtimeListener) {
  const listeners = getTenantListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
