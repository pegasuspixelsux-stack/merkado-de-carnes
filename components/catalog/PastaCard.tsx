"use client";

import { useState } from "react";
import { ChevronRight, Minus, Plus } from "lucide-react";
import { MAX_QUANTITY, QUANTITY_STEP, useCart } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";
import { formatPrice, formatQuantity } from "@/lib/format";
import FillText from "./FillText";
import PastaImage from "./PastaImage";

const stepBtn =
  "grid h-full w-8 shrink-0 place-items-center transition-colors hover:bg-white/15 disabled:pointer-events-none disabled:opacity-40";


// Two columns at every width. The image is a flush 1:1 square on the left and sets the card's
// height. The text column is sized to fit inside that square, so the description is clamped to
// fewer lines on small screens instead of making the card taller.
export default function PastaCard({ item, onSelect }: { item: PastaItem; onSelect: (item: PastaItem) => void }) {
  const soldOut = !item.available;
  const cart = useCart();
  // Amount to add, chosen on the card. Resets to 1 after adding.
  const [qty, setQty] = useState(1);

  return (
    <li className="group relative grid cursor-pointer grid-cols-[5fr_6fr] overflow-hidden rounded-xl border border-walnut/15 bg-cream/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-walnut/30 sm:grid-cols-[2fr_3fr] lg:grid-cols-1 dark:border-white/10 dark:bg-card dark:hover:border-white/25">
      {/* The whole card opens the item's detail sheet. */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`Ver ${item.title}`}
        className="absolute inset-0 z-10 rounded-xl"
      />

      {/* Left: image, no padding, always square */}
      <div className="relative aspect-square w-full">
        <PastaImage
          key={item.imageUrl}
          url={item.imageUrl}
          alt={item.title}
          className={`absolute inset-0 h-full w-full ${soldOut ? "opacity-50 grayscale" : ""}`}
        />
        {soldOut && (
          <span className="absolute left-2 top-2 rounded-lg bg-chestnut px-2.5 py-1 text-xs font-medium text-white sm:left-3 sm:top-3">
            Agotado
          </span>
        )}
      </div>

      {/* Right: title, description, then price and a chevron on one row.
          Absolutely filled so the square image alone decides the card height. */}
      <div className="relative min-w-0">
        <div className="absolute inset-0 flex flex-col overflow-hidden p-3.5 sm:p-6 md:p-8 lg:static lg:p-5">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-walnut max-[360px]:line-clamp-1 sm:text-xl md:text-2xl dark:text-white">
            {item.title}
          </h3>
          <div className="flex min-h-0 flex-1 flex-col max-[360px]:hidden lg:h-24 lg:flex-none">
            <FillText
              text={item.description}
              className="text-xs leading-relaxed text-muted md:text-sm md:leading-relaxed dark:text-muted-foreground"
            />
          </div>

          <div className="mt-auto flex flex-col gap-2 lg:pt-4">
            <p className="truncate text-base font-semibold leading-tight tracking-tight text-walnut sm:text-lg dark:text-white">
              {formatPrice(item.price)}
              <span className="ml-1 text-xs font-normal text-muted dark:text-muted-foreground">/ {item.unit}</span>
            </p>

            {soldOut ? (
              // Sold out: just a hint; the card-wide overlay opens the detail sheet.
              <span
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center self-end rounded-lg bg-primary text-primary-foreground"
              >
                <ChevronRight className="h-5 w-5" />
              </span>
            ) : (
              // One wide pill: pick the amount on the left, "Agregar" on the right adds it to the
              // order. Sits above the card-wide overlay.
              <div
                role="group"
                aria-label={`Cantidad y compra de ${item.title}`}
                className="relative z-20 flex h-10 w-full items-center overflow-hidden rounded-lg bg-primary text-primary-foreground"
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(QUANTITY_STEP, q - QUANTITY_STEP))}
                  disabled={qty <= QUANTITY_STEP}
                  aria-label="Quitar media unidad"
                  className={stepBtn}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <output aria-live="polite" className="min-w-6 text-center text-sm font-semibold tabular-nums">
                  {formatQuantity(qty)}
                </output>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(MAX_QUANTITY, q + QUANTITY_STEP))}
                  disabled={qty >= MAX_QUANTITY}
                  aria-label="Agregar media unidad"
                  className={stepBtn}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="h-5 w-px shrink-0 bg-primary-foreground/30" />
                <button
                  type="button"
                  onClick={() => {
                    cart.addItem(item, qty);
                    setQty(1);
                  }}
                  aria-label={`Agregar ${formatQuantity(qty)} ${item.unit} de ${item.title} al pedido`}
                  className="flex h-full min-w-0 flex-1 items-center justify-center gap-1 px-3 text-sm font-medium transition-colors hover:bg-white/15 active:bg-white/20"
                >
                  <span className="truncate">Agregar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
