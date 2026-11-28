"use client";

import { Menu, Search, ShoppingCart } from "lucide-react";
import type { Tab } from "@/components/ui/GlassTabBar";
import { Badge } from "@/components/ui/Typography";

// Tablet and desktop header (md and up), sticky at the top: the title on the left, the section
// links (the phone's bottom tab bar) in the middle, and search, the menu and the cart on the right.
// Phones use the large-title header and the floating bottom bar instead.
export default function DesktopTopNav({
  title,
  tabs,
  active,
  onSelect,
  onSearch,
  onCart,
  cartCount,
  onMenu,
  menuOpen,
}: {
  title: string;
  tabs: Tab[];
  active: string;
  onSelect: (key: string) => void;
  onSearch: () => void;
  onCart: () => void;
  cartCount: number;
  onMenu: () => void;
  menuOpen: boolean;
}) {
  return (
    <div className="liquid-glass sticky top-0 z-40 hidden w-full !rounded-none !border-x-0 !border-t-0 md:block">
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-gutter">
        <div className="flex min-w-0 items-center">
          <h1 className="truncate text-section text-label">{title}</h1>
        </div>

        <nav aria-label="Principal">
          <ul className="flex items-center gap-1">
            {tabs.map((t) => {
              const on = t.key === active;
              const Icon = t.icon;
              return (
                <li key={t.key}>
                  <button
                    type="button"
                    onClick={() => onSelect(t.key)}
                    aria-current={on ? "page" : undefined}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${
                      on ? "bg-[var(--app-tab-selected)] text-app-accent" : "text-label hover:bg-[var(--app-tab-selected)]"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
                    {t.label}
                    {!!t.badge && <Badge tone="count">{t.badge > 99 ? "99+" : t.badge}</Badge>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onSearch}
            className="press flex h-10 w-full max-w-[280px] items-center gap-2 rounded-full bg-pill px-4 text-left text-[15px] text-secondary-label"
          >
            <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="truncate">Buscar</span>
          </button>
          <button
            type="button"
            onClick={onMenu}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className="press grid h-10 w-10 shrink-0 place-items-center rounded-full text-label"
          >
            <Menu className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCart}
            aria-label={cartCount ? `Ver pedido, ${cartCount} ${cartCount === 1 ? "producto" : "productos"}` : "Ver pedido"}
            className="press relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-label"
          >
            <ShoppingCart className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
            {cartCount > 0 && (
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 rounded-full ring-2 ring-[var(--app-bg)]">
                <Badge tone="count">{cartCount > 99 ? "99+" : cartCount}</Badge>
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
