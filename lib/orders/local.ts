import type { Order } from "@/types/order";
import type { OrdersBackend } from "./backend";

const KEY = "merkado:orders:v1";
const EMPTY: Order[] = [];

const listeners = new Set<() => void>();
let cache: Order[] | null = null;

function isOrder(v: unknown): v is Order {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.ref === "string" &&
    typeof o.createdAt === "string" &&
    (o.status === "new" || o.status === "confirmed" || o.status === "completed") &&
    Array.isArray(o.lines) &&
    !!o.customer &&
    !!o.totals
  );
}

// The snapshot must be referentially stable between changes, so it is cached.
function load(): Order[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? parsed.filter(isOrder) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function commit(next: Order[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked; the change still applies for this visit.
  }
  listeners.forEach((l) => l());
}

// Keeps other open tabs in sync (e.g. the shop in one tab, the dashboard in another).
function onStorage(e: StorageEvent) {
  if (e.key === KEY || e.key === null) {
    cache = null;
    listeners.forEach((l) => l());
  }
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const localOrdersBackend: OrdersBackend = {
  subscribe(onChange) {
    listeners.add(onChange);
    if (listeners.size === 1) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: load,
  getServerSnapshot: () => EMPTY,

  async create(data) {
    const order: Order = { ...data, id: newId(), createdAt: new Date().toISOString(), status: "new" };
    commit([order, ...load()]);
    return order;
  },
  async setStatus(id, status) {
    commit(load().map((o) => (o.id === id ? { ...o, status } : o)));
  },
  async assignDriver(id, driverId) {
    commit(
      load().map((o) => {
        if (o.id !== id) return o;
        const next = { ...o };
        if (driverId) next.driverId = driverId;
        else delete next.driverId;
        return next;
      }),
    );
  },
  async remove(id) {
    commit(load().filter((o) => o.id !== id));
  },
};
