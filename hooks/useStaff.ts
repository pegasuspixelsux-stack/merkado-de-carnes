"use client";

import { useSyncExternalStore } from "react";
import { staffBackend } from "@/lib/staff";
import type { StaffRole, StaffUser } from "@/types/staff";

export function useStaff() {
  const users = useSyncExternalStore(staffBackend.subscribe, staffBackend.getSnapshot, staffBackend.getServerSnapshot);
  return {
    users,
    create: staffBackend.create,
    update: staffBackend.update,
    remove: staffBackend.remove,
  };
}

// Who is using the dashboard, matched by the signed-in email.
// - No users set up yet: whoever signs in is treated as an administrator (first-run setup).
// - Otherwise: an active user with that email gets their role; anyone else gets no access.
export type CurrentStaff =
  | { access: true; role: StaffRole; user: StaffUser | null }
  | { access: false; reason: "unknown" | "inactive" };

export function useCurrentStaff(email: string | null): CurrentStaff {
  const { users } = useStaff();
  if (users.length === 0) return { access: true, role: "admin", user: null };
  const user = email ? users.find((u) => u.email === email.trim().toLowerCase()) : undefined;
  if (!user) return { access: false, reason: "unknown" };
  if (!user.active) return { access: false, reason: "inactive" };
  return { access: true, role: user.role, user };
}
