"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import PastaImage from "@/components/catalog/PastaImage";
import { useCategories } from "@/hooks/useCategories";
import { usePastaInventory } from "@/hooks/usePastaInventory";
import { formatPrice, formatQuantity, normalize } from "@/lib/format";
import type { PastaItem } from "@/types/pasta";

// Left column of the Pedidos screen: every product as a square tile. Tapping a tile adds one unit
// to the order being built. Search and category chips stay on top; the grid scrolls on its own.
export default function PosProducts({
  inTicket,
  onAdd,
}: {
  inTicket: (id: string) => number; // quantity already in the order being built
  onAdd: (item: PastaItem) => void;
}) {
  const { items } = usePastaInventory();
  const { categories } = useCategories();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const shown = useMemo(() => {
    const q = normalize(query.trim());
    return items.filter(
      (i) =>
        (category === "all" || i.category === category) &&
        (!q || normalize(i.title).includes(q)),
    );
  }, [items, query, category]);

  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
      on
        ? "border-chestnut bg-chestnut text-white"
        : "border-walnut/15 text-muted hover:text-walnut dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
    }`;

  return (
    <section aria-label="Productos" className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-3 pb-3">
        <label className="relative block">
          <span className="sr-only">Buscar producto</span>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto"
            className="w-full rounded-xl border border-walnut/15 bg-walnut/[0.04] py-2.5 pl-10 pr-4 text-sm text-walnut placeholder:text-zinc-500 focus:border-chestnut focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        <div
          role="group"
          aria-label="Categorías"
          className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
        >
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={chip(category === "all")}
          >
            Todos
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={chip(category === c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {shown.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted dark:text-zinc-400">
            No hay productos que coincidan.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shown.map((item) => {
              const qty = inTicket(item.id);
              const soldOut = !item.available;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    disabled={soldOut}
                    aria-label={`Agregar ${item.title}${qty ? `, ${formatQuantity(qty)} en el pedido` : ""}`}
                    className={`group relative block aspect-square w-full overflow-hidden radius-card border text-left transition-transform active:scale-[0.97] disabled:cursor-not-allowed ${
                      qty
                        ? "border-chestnut ring-2 ring-chestnut"
                        : "border-walnut/15 dark:border-white/10"
                    }`}
                  >
                    <PastaImage
                      key={item.imageUrl}
                      url={item.imageUrl}
                      alt=""
                      className={`absolute inset-0 h-full w-full object-cover ${soldOut ? "opacity-40 grayscale" : ""}`}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 p-2.5 text-white">
                      <span className="line-clamp-2 text-sm font-semibold leading-tight">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-white/85">
                        {soldOut
                          ? "Agotado"
                          : `${formatPrice(item.price)} / ${item.unit}`}
                      </span>
                    </span>
                    {qty > 0 && (
                      <span className="absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-chestnut px-2 text-xs font-bold text-white tabular-nums shadow">
                        {formatQuantity(qty)}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
