import type { StaffBackend } from "./backend";
import { localStaffBackend } from "./local";

// The one line to change when Firestore replaces localStorage (see ./backend.ts).
export const staffBackend: StaffBackend = localStaffBackend;
