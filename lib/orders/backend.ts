import type { NewOrder, Order, OrderStatus } from "@/types/order";

/**
 * Storage for orders, with the same shape as the products backend (lib/pasta/backend.ts). The
 * localStorage adapter (./local.ts) implements it today. That only works on one device: an order
 * placed on a customer's phone stays on that phone. To see every customer's orders in the
 * dashboard, write an adapter backed by a shared database (or a server API) that satisfies this
 * interface and change the single export in ./index.ts. No component needs to change.
 */
export interface OrdersBackend {
  // Reactive read side, shaped for React's useSyncExternalStore. Newest first.
  subscribe(onChange: () => void): () => void;
  getSnapshot(): Order[];
  getServerSnapshot(): Order[];

  // Registers a new order with status "new".
  create(data: NewOrder): Promise<Order>;
  setStatus(id: string, status: OrderStatus): Promise<void>;
  // Assigns a delivery order to a driver (a staff user id), or clears it with null.
  assignDriver(id: string, driverId: string | null): Promise<void>;
  remove(id: string): Promise<void>;
}
