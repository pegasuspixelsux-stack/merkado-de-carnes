"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { normalize } from "@/lib/format";
import type { PastaItem } from "@/types/pasta";
import ProductRow from "./ProductRow";

type Sort = "default" | "price-asc" | "price-desc" | "name";
const SORTS: { key: Sort; label: string }[] = [
  { key: "default", label: "Destacados" },
  { key: "price-asc", label: "Menor precio" },
  { key: "price-desc", label: "Mayor precio" },
  { key: "name", label: "A-Z" },
];

// Full-screen search, opened from the glass search button. The field is focused on open; results
// update as you type, with sort and "Solo disponibles" chips under the field.
export default function SearchSheet({
  open,
  onClose,
  items,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  items: PastaItem[];
  onSelect: (item: PastaItem) => void;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("default");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Escape closes, the page behind stops scrolling, and the field takes focus.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    input.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    const list = items.filter((i) => {
      if (onlyAvailable && !i.available) return false;
      if (!q) return true;
      return normalize(i.title).includes(q) || normalize(i.description).includes(q);
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title, "es"));
    return list;
  }, [items, query, sort, onlyAvailable]);

  const chip = (on: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
      on ? "bg-app-accent text-on-media" : "bg-pill text-label"
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscar"
      inert={!open}
      className={`fixed inset-0 z-50 overflow-y-auto bg-app-bg transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
        open ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-gutter pt-[calc(env(safe-area-inset-top)+12px)] pb-[calc(env(safe-area-inset-bottom)+32px)]">
        <div className="flex items-center gap-3">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-secondary-label" aria-hidden="true" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cortes, pollo, achuras…"
              aria-label="Buscar en el menú"
              className="h-11 w-full rounded-xl bg-pill pl-10 pr-10 text-row-title text-label placeholder:text-secondary-label focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Borrar búsqueda"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-secondary-label"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </form>
          <button type="button" onClick={onClose} className="text-row-title text-app-accent">
            Cancelar
          </button>
        </div>

        <div role="group" aria-label="Ordenar y filtrar" className="-mx-gutter mt-3 flex gap-2 overflow-x-auto px-gutter [scrollbar-width:none]">
          {SORTS.map((s) => (
            <button key={s.key} type="button" aria-pressed={sort === s.key} onClick={() => setSort(s.key)} className={chip(sort === s.key)}>
              {s.label}
            </button>
          ))}
          <button type="button" aria-pressed={onlyAvailable} onClick={() => setOnlyAvailable((v) => !v)} className={chip(onlyAvailable)}>
            Solo disponibles
          </button>
        </div>

        <p aria-live="polite" className="sr-only">
          {results.length} {results.length === 1 ? "resultado" : "resultados"}
        </p>

        {results.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {results.map((item) => (
              <ProductRow key={item.id} item={item} onSelect={onSelect} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center py-20 text-center">
            <SearchX className="h-8 w-8 text-tertiary-label" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-3 text-row-title font-semibold text-label">Sin resultados</p>
            <p className="mt-1 text-row-subtitle text-secondary-label">Probá con otra palabra o quitá los filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
