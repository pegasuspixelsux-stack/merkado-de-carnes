"use client";

import type { LucideIcon } from "lucide-react";
import { Search } from "lucide-react";
import { Badge } from "./Typography";

export interface Tab {
  key: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

// Floating "Liquid Glass" bottom navigation: a capsule with the tabs plus a separate round search
// button, 20pt from the sides, sitting on the safe area. Content scrolls under both.
export default function GlassBottomNav({
  tabs,
  active,
  onSelect,
  onSearch,
}: {
  tabs: Tab[];
  active: string;
  onSelect: (key: string) => void;
  onSearch: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-[calc(env(safe-area-inset-bottom)+12px)] md:hidden">
      <div className="mx-auto flex max-w-[680px] items-center gap-2.5 px-gutter">
        <GlassTabBar tabs={tabs} active={active} onSelect={onSelect} />
        <GlassSearchButton onClick={onSearch} />
      </div>
    </div>
  );
}

// The capsule of tabs. The selection capsule slides between equal-width tabs.
export function GlassTabBar({
  tabs,
  active,
  onSelect,
}: {
  tabs: Tab[];
  active: string;
  onSelect: (key: string) => void;
}) {
  const index = Math.max(0, tabs.findIndex((t) => t.key === active));
  return (
    <nav aria-label="Principal" className="liquid-glass pointer-events-auto relative h-[62px] min-w-0 flex-1 rounded-full p-1">
      {/* Sliding selection capsule, inset 4pt from the bar edges. */}
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-full bg-[var(--app-tab-selected)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
        style={{ width: `calc((100% - 8px) / ${tabs.length})`, transform: `translateX(${index * 100}%)` }}
      />
      <ul className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((t) => {
          const on = t.key === active;
          const Icon = t.icon;
          return (
            <li key={t.key}>
              <button
                type="button"
                onClick={() => onSelect(t.key)}
                aria-current={on ? "page" : undefined}
                className={`flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${
                  on ? "text-app-accent" : "text-label"
                }`}
              >
                <span className="relative">
                  <Icon className="h-[26px] w-[26px]" strokeWidth={on ? 2.4 : 1.9} aria-hidden="true" />
                  {!!t.badge && (
                    <span className="absolute -top-1 left-[calc(100%-8px)] rounded-full ring-2 ring-[var(--app-card)]">
                      <Badge tone="count">{t.badge > 99 ? "99+" : t.badge}</Badge>
                    </span>
                  )}
                </span>
                <span className="text-tab">{t.label}</span>
                {!!t.badge && <span className="sr-only">, {t.badge} en el pedido</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Separate 62pt glass circle that opens search.
export function GlassSearchButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Buscar"
      className="liquid-glass press pointer-events-auto grid h-[62px] w-[62px] shrink-0 place-items-center rounded-full text-label"
    >
      <Search className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
