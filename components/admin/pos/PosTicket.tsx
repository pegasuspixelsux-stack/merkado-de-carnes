"use client";

import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { formatPrice, formatQuantity } from "@/lib/format";
import { computeTotals } from "@/lib/order";
import { MAX_QUANTITY, QUANTITY_STEP, type Fulfillment } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";

export interface TicketLine {
  item: PastaItem;
  quantity: number;
}

export interface TicketDetails {
  name: string;
  phone: string;
  fulfillment: Fulfillment;
  address: string;
  notes: string;
}

const field =
  "w-full rounded-lg border border-walnut/15 bg-background px-3 py-2 text-sm text-walnut focus:border-chestnut focus:outline-none dark:border-white/10 dark:bg-transparent dark:text-white";
const stepBtn =
  "grid h-7 w-7 place-items-center rounded-full text-walnut transition-colors hover:bg-walnut/10 disabled:opacity-30 dark:text-white dark:hover:bg-white/10";

// The order being built from the product tiles: lines with − qty +, customer details, totals and
// "Registrar pedido". Pickup orders can be anonymous ("Mostrador"); delivery needs a phone and
// an address.
export default function PosTicket({
  lines,
  onQuantity,
  onClear,
  onSubmit,
}: {
  lines: TicketLine[];
  onQuantity: (id: string, quantity: number) => void; // 0 removes the line
  onClear: () => void;
  onSubmit: (details: TicketDetails) => Promise<void>;
}) {
  const { settings } = useSettings();
  const [d, setD] = useState<TicketDetails>({
    name: "",
    phone: "",
    fulfillment: "pickup",
    address: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<TicketDetails>) =>
    setD((prev) => ({ ...prev, ...patch }));

  const totals = computeTotals(
    lines.map((l) => ({
      product: {
        id: l.item.id,
        title: l.item.title,
        price: l.item.price,
        unit: l.item.unit,
      },
      quantity: l.quantity,
    })),
    settings,
    d.fulfillment,
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (
      d.fulfillment === "delivery" &&
      (!d.phone.trim() || !d.address.trim())
    ) {
      setError("Para envío, ingresá el teléfono y la dirección.");
      return;
    }
    setError("");
    setSaving(true);
    await onSubmit(d);
    setSaving(false);
    setD({
      name: "",
      phone: "",
      fulfillment: "pickup",
      address: "",
      notes: "",
    });
  }

  return (
    <form
      onSubmit={submit}
      aria-labelledby="ticket-title"
      className="flex max-h-full min-h-0 flex-col card-surface ring-2 ring-chestnut/60"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-walnut/10 px-4 py-3 dark:border-white/10">
        <h2
          id="ticket-title"
          className="font-semibold text-walnut dark:text-white"
        >
          Nuevo pedido{" "}
          <span className="font-normal text-muted">
            · {lines.length} {lines.length === 1 ? "producto" : "productos"}
          </span>
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="text-sm text-muted underline-offset-2 hover:text-red-600 hover:underline"
        >
          Vaciar
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <ul className="space-y-2">
          {lines.map((l) => (
            <li key={l.item.id} className="flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate text-walnut dark:text-zinc-200">
                {l.item.title}
              </span>
              <span className="inline-flex items-center rounded-full border border-walnut/15 dark:border-white/10">
                <button
                  type="button"
                  onClick={() =>
                    onQuantity(l.item.id, l.quantity - QUANTITY_STEP)
                  }
                  aria-label={`Quitar media unidad de ${l.item.title}`}
                  className={stepBtn}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-8 text-center font-semibold tabular-nums">
                  {formatQuantity(l.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onQuantity(
                      l.item.id,
                      Math.min(MAX_QUANTITY, l.quantity + QUANTITY_STEP),
                    )
                  }
                  disabled={l.quantity >= MAX_QUANTITY}
                  aria-label={`Agregar media unidad de ${l.item.title}`}
                  className={stepBtn}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
              <span className="w-20 text-right tabular-nums text-muted dark:text-zinc-400">
                {formatPrice(l.item.price * l.quantity)}
              </span>
              <button
                type="button"
                onClick={() => onQuantity(l.item.id, 0)}
                aria-label={`Quitar ${l.item.title}`}
                className={stepBtn}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        <div
          role="radiogroup"
          aria-label="Entrega"
          className="mt-4 grid grid-cols-2 gap-2"
        >
          {(
            [
              { id: "pickup", label: "Retiro" },
              { id: "delivery", label: "Envío" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={d.fulfillment === f.id}
              onClick={() => set({ fulfillment: f.id })}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                d.fulfillment === f.id
                  ? "border-chestnut bg-chestnut text-white"
                  : "border-walnut/15 text-walnut dark:border-white/10 dark:text-zinc-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            aria-label="Nombre del cliente"
            placeholder="Nombre (opcional)"
            value={d.name}
            onChange={(e) => set({ name: e.target.value })}
            className={field}
          />
          <input
            aria-label="Teléfono"
            type="tel"
            placeholder={
              d.fulfillment === "delivery" ? "Teléfono" : "Teléfono (opcional)"
            }
            value={d.phone}
            onChange={(e) => set({ phone: e.target.value })}
            className={field}
          />
          {d.fulfillment === "delivery" && (
            <input
              aria-label="Dirección"
              placeholder="Dirección"
              value={d.address}
              onChange={(e) => set({ address: e.target.value })}
              className={`${field} col-span-2`}
            />
          )}
          <input
            aria-label="Notas"
            placeholder="Notas (opcional)"
            value={d.notes}
            onChange={(e) => set({ notes: e.target.value })}
            className={`${field} col-span-2`}
          />
        </div>
      </div>

      <div className="shrink-0 border-t border-walnut/10 px-4 py-3 dark:border-white/10">
        <dl className="space-y-0.5 text-sm">
          {totals.tax > 0 && (
            <div className="flex justify-between text-muted dark:text-zinc-400">
              <dt>IVA</dt>
              <dd className="tabular-nums">{formatPrice(totals.tax)}</dd>
            </div>
          )}
          {d.fulfillment === "delivery" && (
            <div className="flex justify-between text-muted dark:text-zinc-400">
              <dt>Envío</dt>
              <dd className="tabular-nums">
                {totals.freeDelivery ? "Gratis" : formatPrice(totals.delivery)}
              </dd>
            </div>
          )}
          <div className="flex justify-between text-base font-semibold text-walnut dark:text-white">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="mt-3 w-full rounded-full bg-chestnut px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-chestnut-hover active:scale-[0.98] disabled:opacity-50"
        >
          Registrar pedido · {formatPrice(totals.total)}
        </button>
      </div>
    </form>
  );
}
