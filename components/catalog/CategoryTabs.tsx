"use client";

import { useEffect, useRef, useState } from "react";

// Horizontally scrolling category tabs under the hero. Sticks below the compact title bar and the
// sticky search bar (46 + 60px) while scrolling. Tapping a tab scrolls to that category; the category in view is underlined, and its
// tab is kept visible in the strip.
export default function CategoryTabs({ groups }: { groups: { slug: string; name: string }[] }) {
  const [active, setActive] = useState(groups[0]?.slug ?? "");
  const strip = useRef<HTMLDivElement>(null);

  // Scroll-spy: the active category is the last one whose card list has reached the area just
  // under the sticky bars.
  useEffect(() => {
    if (!groups.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 170; // px from the top of the viewport, just below the sticky bars
      let current = groups[0].slug;
      for (const g of groups) {
        const el = document.getElementById(`cat-${g.slug}`);
        if (el && el.getBoundingClientRect().top <= line) current = g.slug;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [groups]);

  // Keep the active tab visible inside the strip.
  useEffect(() => {
    const s = strip.current;
    const tab = s?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    if (!s || !tab) return;
    const left = tab.offsetLeft - s.clientWidth / 2 + tab.offsetWidth / 2;
    s.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  if (groups.length < 2) return null;

  return (
    <nav
      aria-label="Categorías"
      className="sticky top-[calc(env(safe-area-inset-top)+106px)] z-30 -mx-gutter mt-4 bg-app-bg/85 backdrop-blur-xl md:top-16"
    >
      <div
        ref={strip}
        className="flex gap-6 overflow-x-auto border-b border-[var(--app-thumb-border)] px-gutter [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {groups.map((g) => {
          const on = g.slug === active;
          return (
            <a
              key={g.slug}
              data-slug={g.slug}
              href={`#cat-${g.slug}`}
              aria-current={on ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                setActive(g.slug);
                document.getElementById(`cat-${g.slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`-mb-px shrink-0 whitespace-nowrap border-b-2 py-3 text-[15px] font-semibold transition-colors ${
                on ? "border-app-accent text-app-accent" : "border-transparent text-secondary-label hover:text-label"
              }`}
            >
              {g.name}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
