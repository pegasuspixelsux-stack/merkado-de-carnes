"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useHeroConfig } from "@/hooks/useHeroConfig";
import OpenAboutLink from "@/components/OpenAboutLink";
import { navLinks } from "@/config/navLinks";
import { storeInfo } from "@/config/storeInfo";
import { Menu, Search, SlidersHorizontal, X } from "lucide-react";

// The links are shared with the footer (config/navLinks.ts). "Sobre nosotros" also opens the About
// band. The admin login lives in the footer.
const links = navLinks;

const iconBtn =
  "grid h-10 w-10 place-items-center rounded-full text-walnut transition-colors hover:bg-walnut/5 dark:text-foreground/90 dark:hover:bg-white/10";
const field =
  "w-full rounded-xl border border-walnut/15 bg-walnut/[0.05] py-2 pl-10 pr-4 text-sm text-walnut placeholder:text-muted focus:border-walnut/30 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-white/30";

type Panel = "menu" | null;

export default function Navbar() {
  // The site name in the bar can be switched off from the admin Hero tab.
  const { config } = useHeroConfig();
  const params = useSearchParams();
  const urlQuery = params.get("q") ?? "";
  const [panel, setPanel] = useState<Panel>(null);

  // Filters live in the URL (?sort=, ?avail=1); the catalog grid reads them from there.
  const [showFilters, setShowFilters] = useState(false);
  const sort = params.get("sort") ?? "default";
  const onlyAvailable = params.get("avail") === "1";
  const activeFilters = (onlyAvailable ? 1 : 0) + (sort !== "default" ? 1 : 0);
  function setParam(key: string, value: string | null) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
  }

  // False while the page is at the top, where the bar is fully transparent.
  const [scrolled, setScrolled] = useState(false);

  // The input keeps its own text so typing never lags, and re-syncs when the URL changes
  // from elsewhere (back button, "Clear filters", the Home link).
  const [query, setQuery] = useState(urlQuery);
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  // A 1px sentinel at the very top of the page tells us when the visitor has scrolled. Using an
  // IntersectionObserver avoids a scroll listener that would run on every frame.
  useEffect(() => {
    const sentinel = document.getElementById("top-sentinel");
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Frosted once scrolled, or whenever a mobile panel is open (so its contents stay readable).
  const solid = scrolled || panel !== null;

  // Close the open mobile panel with Escape.
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  // The catalog filters live as you type. The query goes into the URL, which the grid reads.
  function onType(value: string) {
    setQuery(value);
    setParam("q", value.trim() ? value : null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setPanel(null);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const searchField = (autoFocus: boolean) => (
    <form onSubmit={submit} role="search" className="relative min-w-0 flex-1">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => onType(e.target.value)}
        placeholder="Buscá cortes, pollo, achuras"
        aria-label="Buscar en el catálogo"
        autoFocus={autoFocus}
        className={`${field} pr-12 sm:pr-28 [&::-webkit-search-cancel-button]:appearance-none`}
      />
      {/* Filters toggle, inside the field on its right edge. */}
      <button
        type="button"
        aria-expanded={showFilters}
        aria-controls="search-filters"
        aria-label="Filtros"
        onClick={() => setShowFilters((v) => !v)}
        className={`absolute right-1 top-1/2 inline-flex h-[calc(100%-0.5rem)] -translate-y-1/2 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
          showFilters || activeFilters
            ? "bg-chestnut text-white"
            : "text-walnut hover:bg-walnut/10 dark:text-foreground/90 dark:hover:bg-white/10"
        }`}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Filtros</span>
        {activeFilters > 0 && <span aria-hidden="true">({activeFilters})</span>}
      </button>
    </form>
  );

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 motion-reduce:transition-none ${
        solid
          ? "glass border-walnut/15 bg-background/50 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-background/50"
          : "border-transparent bg-transparent"
      }`}
    >
      {/* Mobile: burger left, brand centered. Desktop: brand, links. Search is in the row below. */}
      <nav
        aria-label="Principal"
        className={`mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-3 md:h-14 md:px-6`}
      >
        <div className="col-start-1 row-start-1 flex justify-start md:hidden">
          <button
            type="button"
            onClick={() => setPanel((p) => (p === "menu" ? null : "menu"))}
            aria-label={panel === "menu" ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={panel === "menu"}
            aria-controls="mobile-menu"
            className={iconBtn}
          >
            {panel === "menu" ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {config.showNavTitle && (
          <Link
            href="/"
            className="col-start-2 row-start-1 justify-self-center text-lg font-bold tracking-tight text-walnut md:col-start-1 md:justify-self-start dark:text-white"
          >
            {storeInfo.name}
          </Link>
        )}

        <ul className="row-start-1 hidden items-center gap-8 md:col-start-2 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              {l.opensAbout ? (
                <OpenAboutLink className="text-sm text-muted transition-colors hover:text-walnut dark:text-muted-foreground dark:hover:text-white">
                  {l.label}
                </OpenAboutLink>
              ) : (
                <Link
                  href={l.href}
                  className="text-sm text-muted transition-colors hover:text-walnut dark:text-muted-foreground dark:hover:text-white"
                >
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        {/* Empty right column keeps the brand centred on mobile. */}
        <div className="col-start-3 row-start-1" aria-hidden="true" />
      </nav>

      {/* Search sits in its own row under the nav, always visible, with a filter panel. */}
      <div className="mx-auto max-w-[1440px] px-3 pb-1.5 md:px-6">
        <div className="w-full">
          {searchField(false)}

          {showFilters && (
            <div
              id="search-filters"
              className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-walnut/15 bg-background/95 p-4 text-sm text-walnut backdrop-blur-xl dark:border-white/10 dark:text-white"
            >
              <label className="flex items-center gap-2">
                <span className="font-medium">Ordenar por</span>
                <select
                  value={sort}
                  onChange={(e) => setParam("sort", e.target.value === "default" ? null : e.target.value)}
                  className="rounded-lg border border-walnut/15 bg-background px-3 py-1.5 dark:border-white/10"
                >
                  <option value="default">Destacados</option>
                  <option value="price-asc">Precio: menor a mayor</option>
                  <option value="price-desc">Precio: mayor a menor</option>
                  <option value="name">Nombre (A-Z)</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setParam("avail", e.target.checked ? "1" : null)}
                  className="h-4 w-4 accent-chestnut"
                />
                <span className="font-medium">Solo disponibles</span>
              </label>
              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setParam("sort", null);
                    setParam("avail", null);
                  }}
                  className="ml-auto text-chestnut underline"
                >
                  Limpiar
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {panel === "menu" && (
        <div id="mobile-menu" className="border-t border-walnut/15 bg-background/90 px-3 pb-4 backdrop-blur-xl dark:border-white/10 dark:bg-background/90 md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                {l.opensAbout ? (
                  <OpenAboutLink
                    onClick={() => setPanel(null)}
                    className="block py-3 text-base text-walnut transition-colors hover:text-walnut dark:text-foreground/90 dark:hover:text-white"
                  >
                    {l.label}
                  </OpenAboutLink>
                ) : (
                  <Link
                    href={l.href}
                    onClick={() => setPanel(null)}
                    className="block py-3 text-base text-walnut transition-colors hover:text-walnut dark:text-foreground/90 dark:hover:text-white"
                  >
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
