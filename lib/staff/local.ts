import type { StaffUser } from "@/types/staff";
import type { StaffBackend } from "./backend";

const KEY = "merkado:staff:v1";
const EMPTY: StaffUser[] = [];
const ROLES = new Set(["admin", "manager", "cashier", "driver"]);

const listeners = new Set<() => void>();
let cache: StaffUser[] | null = null;

function isUser(v: unknown): v is StaffUser {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.email === "string" &&
    typeof o.role === "string" &&
    ROLES.has(o.role) &&
    typeof o.active === "boolean"
  );
}

// The snapshot must be referentially stable between changes, so it is cached.
function load(): StaffUser[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? parsed.filter(isUser) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function commit(next: StaffUser[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked; the change still applies for this visit.
  }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key === KEY || e.key === null) {
    cache = null;
    listeners.forEach((l) => l());
  }
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const normEmail = (e: string) => e.trim().toLowerCase();

export const localStaffBackend: StaffBackend = {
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
    const email = normEmail(data.email);
    if (load().some((u) => u.email === email)) throw new Error("Ya hay un usuario con ese correo.");
    const user: StaffUser = { ...data, email, id: newId(), createdAt: new Date().toISOString() };
    commit([...load(), user]);
    return user;
  },
  async update(id, patch) {
    const email = patch.email !== undefined ? normEmail(patch.email) : undefined;
    if (email && load().some((u) => u.id !== id && u.email === email)) throw new Error("Ya hay un usuario con ese correo.");
    commit(load().map((u) => (u.id === id ? { ...u, ...patch, ...(email ? { email } : {}) } : u)));
  },
  async remove(id) {
    commit(load().filter((u) => u.id !== id));
  },
};
