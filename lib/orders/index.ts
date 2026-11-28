import type { OrdersBackend } from "./backend";
import { localOrdersBackend } from "./local";

// The one line to change when a shared database replaces localStorage (see ./backend.ts).
export const ordersBackend: OrdersBackend = localOrdersBackend;
