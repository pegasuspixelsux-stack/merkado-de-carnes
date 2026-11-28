"use client";

import { useSyncExternalStore } from "react";
import { ordersBackend } from "@/lib/orders";

// Orders registered when customers send them to WhatsApp, newest first.
export function useOrders() {
  const orders = useSyncExternalStore(
    ordersBackend.subscribe,
    ordersBackend.getSnapshot,
    ordersBackend.getServerSnapshot,
  );
  return {
    orders,
    create: ordersBackend.create,
    setStatus: ordersBackend.setStatus,
    assignDriver: ordersBackend.assignDriver,
    remove: ordersBackend.remove,
  };
}
