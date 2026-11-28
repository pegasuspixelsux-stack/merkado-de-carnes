import type { Fulfillment } from "@/store/useCart";

// Where an order is in its life: just sent from the shop, confirmed by the store, or done.
export type OrderStatus = "new" | "confirmed" | "completed";

export const ORDER_STATUSES: { id: OrderStatus; label: string }[] = [
  { id: "new", label: "Nuevo" },
  { id: "confirmed", label: "Confirmado" },
  { id: "completed", label: "Completado" },
];

export interface OrderLine {
  productId: string;
  title: string;
  price: number; // unit price at the time of the order
  unit: string;
  quantity: number;
  notes?: string; // the customer's special instructions for this product
}

// One order, registered when the customer sends it to WhatsApp.
export interface Order {
  id: string;
  ref: string; // the reference shown to the customer, e.g. #MC-7K4Q2
  createdAt: string; // ISO date
  status: OrderStatus;
  fulfillment: Fulfillment;
  customer: { name: string; phone: string; address: string; notes: string };
  lines: OrderLine[];
  totals: { subtotal: number; tax: number; delivery: number; total: number };
  driverId?: string; // staff user (role "driver") assigned to a delivery order
  createdBy?: string; // staff user who took the order in the dashboard; absent = online shop
}

export type NewOrder = Omit<Order, "id" | "createdAt" | "status" | "driverId">;
