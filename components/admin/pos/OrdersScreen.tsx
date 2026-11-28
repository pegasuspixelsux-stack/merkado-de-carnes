"use client";

import { useState } from "react";
import { MousePointerClick } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { ordersBackend } from "@/lib/orders";
import { computeTotals } from "@/lib/order";
import { QUANTITY_STEP, newOrderRef } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";
import type { StaffRole } from "@/types/staff";
import OrdersList from "../OrdersList";
import PosProducts from "./PosProducts";
import PosTicket, { type TicketDetails, type TicketLine } from "./PosTicket";

// The Pedidos screen. Tablet and desktop: two columns that fill the screen height and scroll on
// their own: product tiles on the left (tap to build an order), and on the right the order being
// built above the list of orders. Phones: a toggle switches between the two. Drivers only get the
// list of their deliveries.
export default function OrdersScreen({
  role,
  staffId,
}: {
  role: StaffRole;
  staffId: string | null;
}) {
  const { settings } = useSettings();
  const [lines, setLines] = useState<TicketLine[]>([]);
  const [pane, setPane] = useState<"products" | "orders">("orders"); // phones only

  if (role === "driver") {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <OrdersList role={role} staffId={staffId} />
      </div>
    );
  }

  const inTicket = (id: string) =>
    lines.find((l) => l.item.id === id)?.quantity ?? 0;

  function add(item: PastaItem) {
    setLines((prev) =>
      prev.some((l) => l.item.id === item.id)
        ? prev.map((l) =>
            l.item.id === item.id ? { ...l, quantity: l.quantity + 1 } : l,
          )
        : [...prev, { item, quantity: 1 }],
    );
  }

  function setQuantity(id: string, quantity: number) {
    setLines((prev) =>
      quantity < QUANTITY_STEP
        ? prev.filter((l) => l.item.id !== id)
        : prev.map((l) => (l.item.id === id ? { ...l, quantity } : l)),
    );
  }

  // Orders taken by staff are registered as already confirmed.
  async function register(d: TicketDetails) {
    const cartItems = lines.map((l) => ({
      product: {
        id: l.item.id,
        title: l.item.title,
        price: l.item.price,
        unit: l.item.unit,
      },
      quantity: l.quantity,
    }));
    const t = computeTotals(cartItems, settings, d.fulfillment);
    const order = await ordersBackend.create({
      ref: newOrderRef(),
      fulfillment: d.fulfillment,
      customer: {
        name: d.name.trim() || "Mostrador",
        phone: d.phone.trim(),
        address: d.address.trim(),
        notes: d.notes.trim(),
      },
      lines: lines.map((l) => ({
        productId: l.item.id,
        title: l.item.title,
        price: l.item.price,
        unit: l.item.unit,
        quantity: l.quantity,
      })),
      ...(staffId ? { createdBy: staffId } : {}),
      totals: {
        subtotal: t.subtotal,
        tax: t.tax,
        delivery: t.delivery,
        total: t.total,
      },
    });
    await ordersBackend.setStatus(order.id, "confirmed");
    setLines([]);
    setPane("orders");
  }

  const paneBtn = (on: boolean) =>
    `flex-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      on
        ? "bg-cream text-walnut shadow-sm dark:bg-white/10 dark:text-white"
        : "text-muted dark:text-zinc-400"
    }`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Phones: switch between products and orders. */}
      <div className="mb-3 flex shrink-0 rounded-full border border-walnut/15 bg-walnut/[0.05] p-0.5 md:hidden dark:border-white/10 dark:bg-white/5">
        <button
          type="button"
          aria-pressed={pane === "products"}
          onClick={() => setPane("products")}
          className={paneBtn(pane === "products")}
        >
          Productos{lines.length > 0 && ` (${lines.length})`}
        </button>
        <button
          type="button"
          aria-pressed={pane === "orders"}
          onClick={() => setPane("orders")}
          className={paneBtn(pane === "orders")}
        >
          Pedidos
        </button>
      </div>

      <div className="grid min-h-0 flex-1 gap-6 md:grid-cols-2">
        <div
          className={`min-h-0 ${pane === "products" ? "flex flex-col" : "hidden"} md:flex md:flex-col`}
        >
          <PosProducts inTicket={inTicket} onAdd={add} />
          {/* Phones: the ticket sits under the tiles. */}
          {lines.length > 0 && (
            <div className="max-h-[55%] shrink-0 pb-4 md:hidden">
              <PosTicket
                lines={lines}
                onQuantity={setQuantity}
                onClear={() => setLines([])}
                onSubmit={register}
              />
            </div>
          )}
        </div>

        <div
          className={`min-h-0 ${pane === "orders" ? "flex flex-col" : "hidden"} md:flex md:flex-col`}
        >
          <div className="hidden max-h-[60%] shrink-0 pb-4 md:block">
            {lines.length > 0 ? (
              <PosTicket
                lines={lines}
                onQuantity={setQuantity}
                onClear={() => setLines([])}
                onSubmit={register}
              />
            ) : (
              <p className="flex items-center gap-2 radius-card border border-dashed border-walnut/20 px-4 py-3 text-sm text-muted dark:border-white/15 dark:text-zinc-400">
                <MousePointerClick
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                Tocá un producto de la izquierda para armar un pedido.
              </p>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto pb-6">
            <OrdersList role={role} staffId={staffId} />
          </div>
        </div>
      </div>
    </div>
  );
}
