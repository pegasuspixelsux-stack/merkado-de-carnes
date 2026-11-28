"use client";

import ListRow from "@/components/ui/ListRow";
import PillButton from "@/components/ui/PillButton";
import { formatPrice, formatQuantity } from "@/lib/format";
import { useCart } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";
import PastaImage from "./PastaImage";

// A product as its own card (a ListRow on a card surface): photo, name and description, then the
// price above an "Agregar" pill that adds one unit. Tapping the row opens the detail sheet (quantity, instructions). Sold out shows "Ver".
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
          {/* Price sits right above the button. */}
          <p className="whitespace-nowrap text-center">
            <span className="text-row-title font-semibold text-label tabular-nums">
              {formatPrice(item.price)}
            </span>
            <span className="text-row-subtitle text-secondary-label">
              {" "}
              / {item.unit}
            </span>
          </p>
          {soldOut ? (
            <PillButton
              onClick={() => onSelect(item)}
              aria-label={`Ver ${item.title}`}
            >
              Ver
            </PillButton>
          ) : (
            <PillButton
              onClick={() => cart.addItem(item, 1)}
              aria-label={`Agregar ${item.title} al pedido`}
            >
              Agregar
            </PillButton>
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
