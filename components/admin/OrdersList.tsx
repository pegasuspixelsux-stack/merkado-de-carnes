"use client";

import { useState } from "react";
import {
  Check,
  CheckCheck,
  Inbox,
  MessageCircle,
  Phone,
  RotateCcw,
  Truck,
  Trash2,
} from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { useStaff } from "@/hooks/useStaff";
import type { StaffRole } from "@/types/staff";
import { formatPrice, formatQuantity } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/types/order";
import Modal from "./Modal";

type Filter = OrderStatus | "all";

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-chestnut text-white",
  confirmed: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

const ghostBtn =
  "inline-flex items-center gap-1.5 rounded-full border border-walnut/15 px-3.5 py-1.5 text-sm font-medium text-walnut transition-colors hover:border-walnut/30 dark:border-white/10 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white";
const primaryBtn =
  "inline-flex items-center gap-1.5 rounded-full bg-chestnut px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-chestnut-hover";

const dateFormat = new Intl.DateTimeFormat("es-UY", {
  dateStyle: "medium",
  timeStyle: "short",
});
const statusLabel = (s: OrderStatus) =>
  ORDER_STATUSES.find((x) => x.id === s)?.label ?? s;

// The Pedidos tab: every order registered when a customer sent it to WhatsApp, newest first,
// filterable by status. Each order moves new → confirmed → completed. Delivery orders can be
// assigned to a driver. Drivers only see the deliveries assigned to them and can mark them
// delivered; only admins and managers can delete orders.
export default function OrdersList({
  role,
  staffId,
}: {
  role: StaffRole;
  staffId: string | null;
}) {
  const { orders: allOrders, setStatus, assignDriver, remove } = useOrders();
  const { users } = useStaff();
  const isDriver = role === "driver";
  const canDelete = role === "admin" || role === "manager";
  const drivers = users.filter((u) => u.role === "driver" && u.active);
  const nameOf = (id?: string) => users.find((u) => u.id === id)?.name;
  const orders = isDriver
    ? allOrders.filter(
        (o) => o.fulfillment === "delivery" && o.driverId === staffId,
      )
    : allOrders;
  const [filter, setFilter] = useState<Filter>("all");
  const [deleting, setDeleting] = useState<Order | null>(null);

  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const shown =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "Todos", n: orders.length },
    ...ORDER_STATUSES.map((s) => ({
      id: s.id as Filter,
      label: `${s.label}s`,
      n: count(s.id),
    })),
  ];

  return (
    <>
      <div>
        <h1 className="text-large-title text-label">
          Pedidos
        </h1>
        <p className="mt-2 text-sm text-muted dark:text-zinc-400">
          {count("new")} {count("new") === 1 ? "nuevo" : "nuevos"},{" "}
          {count("confirmed")}{" "}
          {count("confirmed") === 1 ? "confirmado" : "confirmados"},{" "}
          {count("completed")}{" "}
          {count("completed") === 1 ? "completado" : "completados"}
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrar por estado"
        className="mt-6 flex flex-wrap gap-2"
      >
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === f.id
                ? "border-chestnut bg-chestnut text-white"
                : "border-walnut/15 text-muted hover:text-walnut dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            {f.label} <span className="tabular-nums opacity-75">({f.n})</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 flex flex-col items-center radius-card border border-dashed border-walnut/20 px-6 py-16 text-center dark:border-white/15">
          <Inbox
            className="h-8 w-8 text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="mt-3 font-semibold text-walnut dark:text-white">
            {orders.length
              ? "No hay pedidos con este estado"
              : "Todavía no hay pedidos"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted dark:text-zinc-400">
            Cada pedido que un cliente envía por WhatsApp aparece acá como
            nuevo.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((o) => (
            <li
              key={o.id}
              className="@container card-surface p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="text-section text-label">
                      {o.ref || "Sin ref."}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[o.status]}`}
                    >
                      {statusLabel(o.status)}
                    </span>
                    <span className="rounded-full border border-walnut/15 px-2.5 py-0.5 text-xs text-muted dark:border-white/10 dark:text-zinc-400">
                      {o.fulfillment === "delivery" ? "Envío" : "Retiro"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted dark:text-zinc-400">
                    <time dateTime={o.createdAt}>
                      {dateFormat.format(new Date(o.createdAt))}
                    </time>
                  </p>
                </div>
                <p className="text-xl font-semibold tabular-nums text-walnut dark:text-white">
                  {formatPrice(o.totals.total)}
                </p>
              </div>

              <div className="mt-4 grid gap-4 @lg:grid-cols-2">
                <div className="text-sm">
                  <p className="font-medium text-walnut dark:text-white">
                    {o.customer.name}
                  </p>
                  {o.customer.phone && (
                    <p className="mt-1 flex flex-wrap gap-3">
                      <a
                        href={`tel:${o.customer.phone}`}
                        className="inline-flex items-center gap-1 text-chestnut underline-offset-2 hover:underline dark:text-accent"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {o.customer.phone}
                      </a>
                      <a
                        href={`https://wa.me/${o.customer.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-chestnut underline-offset-2 hover:underline dark:text-accent"
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        WhatsApp
                      </a>
                    </p>
                  )}
                  {o.fulfillment === "delivery" && o.customer.address && (
                    <p className="mt-1 text-muted dark:text-zinc-400">
                      {o.customer.address}
                    </p>
                  )}
                  {o.customer.notes && (
                    <p className="mt-1 italic text-muted dark:text-zinc-400">
                      “{o.customer.notes}”
                    </p>
                  )}
                </div>

                <ul className="text-sm">
                  {o.lines.map((l) => (
                    <li
                      key={l.productId}
                      className="flex justify-between gap-3 py-0.5"
                    >
                      <span className="min-w-0 text-walnut dark:text-zinc-200">
                        {formatQuantity(l.quantity)} {l.unit} · {l.title}
                        {l.notes && (
                          <span className="block text-xs text-muted dark:text-zinc-400">
                            ↳ {l.notes}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 tabular-nums text-muted dark:text-zinc-400">
                        {formatPrice(l.price * l.quantity)}
                      </span>
                    </li>
                  ))}
                  {(o.totals.delivery > 0 || o.totals.tax > 0) && (
                    <li className="mt-1 border-t border-walnut/10 pt-1 text-xs text-muted dark:border-white/10 dark:text-zinc-400">
                      {o.totals.tax > 0 && <>IVA {formatPrice(o.totals.tax)}</>}
                      {o.totals.tax > 0 && o.totals.delivery > 0 && " · "}
                      {o.totals.delivery > 0 && (
                        <>Envío {formatPrice(o.totals.delivery)}</>
                      )}
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {/* Driver for delivery orders: staff pick one, drivers just see it. */}
                {o.fulfillment === "delivery" &&
                  (isDriver ? null : (
                    <label className="mr-2 inline-flex items-center gap-2 text-sm text-walnut dark:text-zinc-200">
                      <Truck
                        className="h-4 w-4 text-muted"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Repartidor</span>
                      <select
                        value={o.driverId ?? ""}
                        onChange={(e) =>
                          assignDriver(o.id, e.target.value || null)
                        }
                        className="rounded-full border border-walnut/15 bg-background px-3 py-1.5 text-sm dark:border-white/10"
                      >
                        <option value="">Sin repartidor</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                        {o.driverId &&
                          !drivers.some((d) => d.id === o.driverId) && (
                            <option value={o.driverId}>
                              {nameOf(o.driverId) ?? "Repartidor eliminado"}
                            </option>
                          )}
                      </select>
                    </label>
                  ))}
                {!isDriver && o.status === "new" && (
                  <button
                    type="button"
                    onClick={() => setStatus(o.id, "confirmed")}
                    className={primaryBtn}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Confirmar
                  </button>
                )}
                {o.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => setStatus(o.id, "completed")}
                    className={primaryBtn}
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    {isDriver ? "Marcar entregado" : "Marcar completado"}
                  </button>
                )}
                {!isDriver && o.status !== "new" && (
                  <button
                    type="button"
                    onClick={() =>
                      setStatus(
                        o.id,
                        o.status === "completed" ? "confirmed" : "new",
                      )
                    }
                    className={ghostBtn}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Volver a {o.status === "completed" ? "confirmado" : "nuevo"}
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setDeleting(o)}
                    aria-label={`Eliminar pedido ${o.ref}`}
                    className="ml-auto grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-walnut/5 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-white/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        labelledBy="order-delete-title"
      >
        <h2
          id="order-delete-title"
          className="text-section"
        >
          ¿Eliminar el pedido {deleting?.ref}?
        </h2>
        <p className="mt-2 text-sm text-muted dark:text-zinc-400">
          Se borra del panel. No se puede deshacer.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className={ghostBtn}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={async () => {
              if (deleting) await remove(deleting.id);
              setDeleting(null);
            }}
            className="rounded-full bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </Modal>
    </>
  );
}
