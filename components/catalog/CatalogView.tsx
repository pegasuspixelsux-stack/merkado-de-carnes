"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import { normalize } from "@/lib/format";
import { usePastaInventory } from "@/hooks/usePastaInventory";
import HeroSlideshow from "@/components/HeroSlideshow";
import { useHeroConfig } from "@/hooks/useHeroConfig";
import CartBar from "./CartBar";
import ItemDetailSheet from "./ItemDetailSheet";
import PastaCard from "./PastaCard";
import type { PastaItem } from "@/types/pasta";

type Filter = string; // a category id, or "all"
type Sort = "default" | "price-asc" | "price-desc" | "name";
const SORTS: Sort[] = ["default", "price-asc", "price-desc", "name"];

// The search text lives in the URL (?q=), written by the top nav search. This view only reads it.
export default function CatalogView() {
  const { items, hydrated } = usePastaInventory();
  const { config: heroConfig } = useHeroConfig();
  const query = useSearchParams().get("q") ?? "";
  const { categories } = useCategories();
  // ?cat=<slug> (the footer's section links) preselects a category. A pill click wins until the
  // link changes again.
  const catParam = useSearchParams().get("cat");
  const paramId = categories.find((c) => c.slug === catParam)?.id ?? "all";
  const [picked, setPicked] = useState<{ from: string | null; id: Filter } | null>(null);
  const chosen = picked && picked.from === catParam ? picked.id : paramId;
  const setCategory = (id: Filter) => setPicked({ from: catParam, id });
  // If the chosen category was deleted in the meantime, fall back to All instead of an empty grid.
  const category = chosen === "all" || categories.some((c) => c.id === chosen) ? chosen : "all";

  // The sheet keeps the last item while it slides away, so `open` is separate from the item.
  const [detail, setDetail] = useState<{ item: PastaItem; seq: number } | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const openDetail = (item: PastaItem) => {
    setDetail((d) => ({ item, seq: (d?.seq ?? 0) + 1 }));
    setDetailOpen(true);
  };
  const closeDetail = useCallback(() => setDetailOpen(false), []);

  // Sort and "only available" are set from the nav search bar's filter panel, via the URL.
  const params = useSearchParams();
  const sortParam = params.get("sort");
  const sort: Sort = SORTS.includes(sortParam as Sort) ? (sortParam as Sort) : "default";
  const onlyAvailable = params.get("avail") === "1";

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    const list = items.filter((i) => {
      if (category !== "all" && i.category !== category) return false;
      if (onlyAvailable && !i.available) return false;
      if (!q) return true;
      return normalize(i.title).includes(q) || normalize(i.description).includes(q);
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title, "es"));
    return list;
  }, [items, query, category, onlyAvailable, sort]);

  const filtering = query.trim() !== "" || category !== "all" || onlyAvailable;

  function clearFilters() {
    setCategory("all");
    // The nav search and its filters follow the URL, so clearing it resets them too.
    window.history.replaceState(null, "", window.location.pathname);
  }

  return (
    <>
      {/* Full-bleed: sits outside the narrow content column, flush under the nav. */}
      <HeroSlideshow config={heroConfig} />

      <main id="catalog" className="mx-auto w-full max-w-[1440px] flex-1 px-3 pb-6 pt-3 md:px-6 md:pb-12 md:pt-6">
        {/* Visually hidden: announces result counts to screen readers. */}
        <p aria-live="polite" className="sr-only">
          {hydrated
            ? `${visible.length} ${visible.length === 1 ? "producto" : "productos"}${
                query.trim() ? ` para "${query.trim()}"` : ""
              }`
            : "Cargando el catálogo"}
        </p>

        {/* Category filters, above the grid: text tabs, the active one underlined. */}
        <div
          role="group"
          aria-label="Filtrar por categoría"
          className="mb-3 flex gap-6 overflow-x-auto md:mb-6 border-b border-walnut/15 [scrollbar-width:none] dark:border-white/10 md:flex-wrap"
        >
          {[{ id: "all", name: "Todos" }, ...categories].map((c) => {
            const on = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c.id)}
                className={`-mb-px shrink-0 whitespace-nowrap border-b-2 py-2 text-sm font-medium transition-colors md:text-base ${
                  on
                    ? "border-chestnut text-chestnut"
                    : "border-transparent text-muted hover:text-walnut dark:text-muted-foreground dark:hover:text-white"
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {!hydrated ? (
          // Skeleton shaped like the final grid, shown until the saved inventory is read.
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-6 lg:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <li
                key={i}
                className="h-48 animate-pulse rounded-xl border border-walnut/15 bg-cream/70 dark:border-white/10 dark:bg-card"
              />
            ))}
          </ul>
        ) : visible.length === 0 ? (
          <div className="mx-auto flex max-w-sm flex-col items-center py-24 text-center">
            <SearchX className="h-8 w-8 text-muted" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold text-walnut dark:text-white">
              {filtering ? "No hay resultados para esa búsqueda" : "El catálogo está vacío"}
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-muted-foreground">
              {filtering
                ? "Probá con otra palabra o quitá los filtros."
                : "Los productos que agregues en el panel van a aparecer acá."}
            </p>
            {filtering && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-chestnut px-5 py-2 text-sm font-medium text-white hover:bg-chestnut-hover"
              >
                Quitar filtros
              </button>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {visible.map((item) => (
              <PastaCard key={item.id} item={item} onSelect={openDetail} />
            ))}
          </ul>
        )}
      </main>

      <ItemDetailSheet seq={detail?.seq ?? 0} item={detail?.item ?? null} open={detailOpen} onClose={closeDetail} />
      <CartBar />
    </>
  );
}
