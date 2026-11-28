"use client";

import { useEffect, useRef } from "react";

export const ALL = "todos";

// Horizontally scrolling category filter above the products, "Todos" first. The active one is
// underlined on phones and a pill (matching the top nav's active link) from md up, and is kept
// visible in the strip. Sticks under the bars above it while scrolling: on
// phones the compact title bar + sticky search (46 + 60px), from md up the top nav (64px).
export default function CategoryTabs({
  groups,
  active,
  onSelect,
}: {
  groups: { slug: string; name: string; count: number }[];
  active: string;
  onSelect: (slug: string) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const total = groups.reduce((s, g) => s + g.count, 0);
  const options = [{ slug: ALL, name: "Todos", count: total }, ...groups];

  // Keep the active tab visible inside the strip.
  useEffect(() => {
    const s = strip.current;
    const tab = s?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    if (!s || !tab) return;
    s.scrollTo({ left: tab.offsetLeft - s.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label="Categorías"
      className="sticky top-[calc(env(safe-area-inset-top)+106px)] z-30 -mx-gutter bg-app-bg/85 backdrop-blur-xl md:top-16"
    >
      <div
        ref={strip}
        className="flex gap-6 overflow-x-auto border-b border-[var(--app-thumb-border)] px-gutter [scrollbar-width:none] md:gap-1 md:border-b-0 md:py-3 [&::-webkit-scrollbar]:hidden"
      >
        {options.map((g) => {
          const on = g.slug === active;
          return (
            <button
              key={g.slug}
              type="button"
              data-slug={g.slug}
              aria-pressed={on}
              onClick={() => onSelect(g.slug)}
              className={`-mb-px shrink-0 whitespace-nowrap border-b-2 py-3 text-[15px] font-semibold transition-colors md:mb-0 md:rounded-full md:border-b-0 md:px-4 md:py-2 ${
                on
                  ? "border-app-accent text-app-accent md:bg-[var(--app-tab-selected)]"
                  : "border-transparent text-secondary-label hover:text-label md:hover:bg-[var(--app-tab-selected)]"
              }`}
            >
              {g.name}
              <span className="ml-1 font-normal tabular-nums opacity-70">{g.count}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
