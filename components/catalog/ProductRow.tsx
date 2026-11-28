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

  const add = () => {
    cart.addItem(item, qty);
    setQty(1);
  };

  // − qty + selector, shared by both layouts.
  const stepper = (
    <div role="group" aria-label={`Cantidad de ${item.title}`} className="inline-flex items-center rounded-full bg-pill">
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
  );
  const price = (
    <p className="whitespace-nowrap">
      <span className="text-row-title font-semibold text-label tabular-nums">{formatPrice(item.price)}</span>
      <span className="text-row-subtitle text-secondary-label"> / {item.unit}</span>
    </p>
  );
  const photo = (
    <PastaImage
      key={item.imageUrl}
      url={item.imageUrl}
      alt=""
      className={`absolute inset-0 h-full w-full object-cover ${soldOut ? "opacity-50 grayscale" : ""}`}
    />
  );
  const caption = inCart > 0 ? `En pedido · ${formatQuantity(inCart)}` : undefined;

  return (
    <>
      {/* Phones: horizontal card, photo flush on the left, price / selector / button on the right. */}
      <ListRow
        thumb={photo}
        title={item.title}
        subtitle={soldOut ? "Agotado" : item.description ? <span className="font-serif">{item.description}</span> : undefined}
        onSelect={() => onSelect(item)}
        selectLabel={`Ver ${item.title}`}
        trailing={
          <>
            <div className="text-center">{price}</div>
            {soldOut ? (
              <PillButton onClick={() => onSelect(item)} aria-label={`Ver ${item.title}`}>
                Ver
              </PillButton>
            ) : (
              <>
                {stepper}
                <PillButton onClick={add} aria-label={`Agregar ${formatQuantity(qty)} ${item.unit} de ${item.title} al pedido`}>
                  Agregar
                </PillButton>
              </>
            )}
          </>
        }
        className="card-surface py-0 pr-4 md:hidden"
        thumbSize={144}
        flushThumb
        caption={caption}
      />

      {/* Tablet and desktop: vertical card for the grid. Square photo, name and description,
          then price, selector and button. Tapping the card opens the detail sheet. */}
      <li className="press card-surface relative hidden flex-col md:flex">
        <button type="button" onClick={() => onSelect(item)} aria-label={`Ver ${item.title}`} className="absolute inset-0 z-0" />
        <div className="pointer-events-none relative aspect-square w-full">{photo}</div>
        <div className="pointer-events-none relative flex flex-1 flex-col px-5 pt-5 pb-4">
          <p className="line-clamp-2 text-row-title font-semibold text-label">{item.title}</p>
          <p className="mt-0.5 line-clamp-2 font-serif text-row-subtitle text-secondary-label">
            {soldOut ? "Agotado" : item.description}
          </p>
          <div className="mt-auto pt-3">{price}</div>
        </div>
        <div className="relative z-[1] flex items-center justify-between gap-2 px-5 pb-5">
          {soldOut ? (
            <PillButton onClick={() => onSelect(item)} aria-label={`Ver ${item.title}`} className="w-full">
              Ver
            </PillButton>
          ) : (
            <>
              {stepper}
              <PillButton onClick={add} aria-label={`Agregar ${formatQuantity(qty)} ${item.unit} de ${item.title} al pedido`}>
                Agregar
              </PillButton>
            </>
          )}
        </div>
        {caption && <p className="pointer-events-none relative -mt-3 px-5 pb-4 text-caption2 text-tertiary-label">{caption}</p>}
      </li>
    </>
  );
}
