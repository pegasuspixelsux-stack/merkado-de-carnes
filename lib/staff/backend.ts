import type { NewStaffUser, StaffUser } from "@/types/staff";

/**
 * Storage for dashboard staff, with the same shape as the other backends. The localStorage
 * adapter (./local.ts) implements it today, so the list only exists in this browser. With Firebase,
 * write an adapter backed by Firestore (and match users to Firebase Auth accounts), then change the
 * single export in ./index.ts.
 */
export interface StaffBackend {
  subscribe(onChange: () => void): () => void;
  getSnapshot(): StaffUser[];
  getServerSnapshot(): StaffUser[];

  create(data: NewStaffUser): Promise<StaffUser>;
  update(id: string, patch: Partial<NewStaffUser>): Promise<void>;
  remove(id: string): Promise<void>;
}
