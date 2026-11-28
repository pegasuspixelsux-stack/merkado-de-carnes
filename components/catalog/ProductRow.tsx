"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import ListRow from "@/components/ui/ListRow";
import PillButton from "@/components/ui/PillButton";
import { formatPrice, formatQuantity } from "@/lib/format";
import { MAX_QUANTITY, QUANTITY_STEP, useCart } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";
import PastaImage from "./PastaImage";

const stepBtn =
  "grid h-[30px] w-[30px] place-items-center rounded-full text-app-accent transition-opacity active:opacity-60 disabled:opacity-30";

// A product as its own card (a ListRow on a card surface): photo, name and description, then on
// the right the price, a − qty + selector and an "Agregar" pill that adds the chosen amount (then
// resets to 1). Tapping the row opens the detail sheet (instructions). Sold out shows "Ver".
export default function ProductRow({
  item,
  onSelect,
}: {
  item: PastaItem;
  onSelect: (item: PastaItem) => void;
}) {
  const cart = useCart();
  const inCart = cart.quantityOf(item.id);
  const soldOut = !item.available;
  const [qty, setQty] = useState(1);

  return (
    <ListRow
      thumb={
        <PastaImage
          key={item.imageUrl}
          url={item.imageUrl}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${soldOut ? "opacity-50 grayscale" : ""}`}
        />
      }
      title={item.title}
      subtitle={soldOut ? "Agotado" : item.description || undefined}
      onSelect={() => onSelect(item)}
      selectLabel={`Ver ${item.title}`}
      trailing={
        <>
          <p className="whitespace-nowrap text-center">
            <span className="text-row-title font-semibold text-label tabular-nums">{formatPrice(item.price)}</span>
            <span className="text-row-subtitle text-secondary-label"> / {item.unit}</span>
          </p>
          {soldOut ? (
            <PillButton onClick={() => onSelect(item)} aria-label={`Ver ${item.title}`}>
              Ver
            </PillButton>
          ) : (
            <>
              {/* Amount to add: below the price, above the button. */}
              <div
                role="group"
                aria-label={`Cantidad de ${item.title}`}
                className="inline-flex items-center rounded-full bg-pill"
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(QUANTITY_STEP, q - QUANTITY_STEP))}
                  disabled={qty <= QUANTITY_STEP}
                  aria-label="Quitar media unidad"
                  className={stepBtn}
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                </button>
                <output aria-live="polite" className="min-w-6 text-center text-[15px] font-semibold tabular-nums text-label">
                  {formatQuantity(qty)}
                </output>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(MAX_QUANTITY, q + QUANTITY_STEP))}
                  disabled={qty >= MAX_QUANTITY}
                  aria-label="Agregar media unidad"
                  className={stepBtn}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                </button>
              </div>
              <PillButton
                onClick={() => {
                  cart.addItem(item, qty);
                  setQty(1);
                }}
                aria-label={`Agregar ${formatQuantity(qty)} ${item.unit} de ${item.title} al pedido`}
              >
                Agregar
              </PillButton>
            </>
          )}
        </>
      }
      className="card-surface py-0 pr-4"
      thumbSize={144}
      flushThumb
      caption={inCart > 0 ? `En pedido · ${formatQuantity(inCart)}` : undefined}
    />
  );
}
