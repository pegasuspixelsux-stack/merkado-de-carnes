"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Beef, CircleHelp, House, LayoutGrid, Phone, Search, ShoppingCart, Store } from "lucide-react";
import FaqSection from "@/components/FaqSection";
import LocationSection from "@/components/LocationSection";
import AboutUsSection from "@/components/AboutUsSection";
import GlassBottomNav, { type Tab } from "@/components/ui/GlassTabBar";
import LargeTitleHeader from "@/components/ui/LargeTitleHeader";
import { Badge } from "@/components/ui/Typography";
import { storeInfo } from "@/config/storeInfo";
import { useCategories } from "@/hooks/useCategories";
import { useHeroConfig } from "@/hooks/useHeroConfig";
import { usePastaInventory } from "@/hooks/usePastaInventory";
import { useCart } from "@/store/useCart";
import type { PastaItem } from "@/types/pasta";
import CartDrawer from "./CartDrawer";
import CategoryTabs, { ALL } from "./CategoryTabs";
import Pagination from "./Pagination";
import DesktopTopNav from "./DesktopTopNav";
import HomeHero from "./HomeHero";
import ItemDetailSheet from "./ItemDetailSheet";
import ProductRow from "./ProductRow";
import SearchSheet from "./SearchSheet";
import SiteMenu from "./SiteMenu";

// The homepage, laid out like the App Store "Today" tab: a large title, a hero card,
// one list card per category, then FAQ, location and about. A floating glass tab bar and search
// button sit at the bottom and the content scrolls under them.
export default function HomeView() {
  const { items, hydrated } = usePastaInventory();
  const { categories } = useCategories();
  const { config: heroConfig } = useHeroConfig();
  const cart = useCart();
  const { home } = storeInfo;

  // Detail sheet: keeps the last item while it slides away, so `open` is separate from the item.
  const [detail, setDetail] = useState<{ item: PastaItem; seq: number } | null>(
    null,
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const openDetail = useCallback((item: PastaItem) => {
    setDetail((d) => ({ item, seq: (d?.seq ?? 0) + 1 }));
    setDetailOpen(true);
  }, []);
  const closeDetail = useCallback(() => setDetailOpen(false), []);

  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [cartOpen, setCartOpen] = useState(false);
  const closeCart = useCallback(() => setCartOpen(false), []);

  // Products grouped by category, in the admin's category order. Uncategorized ones go last.
  const groups = useMemo(() => {
    const list = categories
      .map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        items: items.filter((i) => i.category === c.id),
      }))
      .filter((g) => g.items.length);
    const known = new Set(categories.map((c) => c.id));
    const other = items.filter((i) => !known.has(i.category));
    if (other.length)
      list.push({ id: "other", slug: "otros", name: "Otros", items: other });
    return list;
  }, [categories, items]);

  // Products shown: "Todos" or one category, 12 per page.
  const PAGE_SIZE = 12;
  const [selected, setSelected] = useState(ALL);
  const [page, setPage] = useState(1);
  const shownGroup = groups.find((g) => g.slug === selected);
  const list = shownGroup ? shownGroup.items : groups.flatMap((g) => g.items);
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const pageItems = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const toCatalog = () =>
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const selectCategory = (slug: string) => {
    setSelected(slug);
    setPage(1);
    toCatalog();
  };
  const goToPage = (p: number) => {
    setPage(p);
    toCatalog();
  };


  // ?cat=<slug> (the footer's section links) selects that category and scrolls to the products.
  useEffect(() => {
    if (!hydrated) return;
    const slug = new URLSearchParams(window.location.search).get("cat");
    if (!slug) return;
    const apply = () => {
      setSelected(slug);
      setPage(1);
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    apply();
  }, [hydrated]);

  // Which tab is selected: Pedidos while the order is open, Cortes while the lists fill the middle
  // of the screen, Inicio otherwise.
  const [inCatalog, setInCatalog] = useState(false);
  useEffect(() => {
    const el = document.getElementById("catalog");
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setInCatalog(e.isIntersecting),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hydrated]);
  const active = cartOpen ? "pedidos" : inCatalog ? "cortes" : "inicio";

  const tabs: Tab[] = [
    { key: "inicio", label: "Inicio", icon: House },
    { key: "cortes", label: "Cortes", icon: Beef },
    {
      key: "pedidos",
      label: "Pedidos",
      icon: ShoppingCart,
      badge: cart.itemCount,
    },
  ];
  // Tablet and desktop top nav: page sections, the one in view highlighted.
  const desktopTabs: Tab[] = [
    { key: "inicio", label: "Inicio", icon: House },
    { key: "catalog", label: "Catálogo", icon: LayoutGrid },
    { key: "about", label: "Nosotros", icon: Store },
    { key: "faq", label: "FAQs", icon: CircleHelp },
    { key: "contact", label: "Contacto", icon: Phone },
  ];
  const [desktopActive, setDesktopActive] = useState("inicio");
  useEffect(() => {
    const ids = ["catalog", "about", "faq", "contact"]; // page order
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "inicio";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      // At the very bottom the last section wins even if its top never reaches the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
      setDesktopActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  function selectDesktopTab(key: string) {
    if (key === "inicio") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(key)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectTab(key: string) {
    if (key === "inicio") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (key === "cortes")
      document
        .getElementById("catalog")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    else setCartOpen(true);
  }

  // "Agregado al pedido" toast, cleared after a moment; a new toast restarts the timer.
  const [hiddenToast, setHiddenToast] = useState(0);
  const toastId = cart.toast?.id ?? 0;
  useEffect(() => {
    if (!toastId) return;
    const t = setTimeout(() => setHiddenToast(toastId), 2200);
    return () => clearTimeout(t);
  }, [toastId]);
  const toastVisible = cart.toast && cart.toast.id !== hiddenToast;

  return (
    <>
      {/* Bottom padding = tab bar (62) + its offset + breathing room, so the last card clears it. */}
      {/* Tablet and desktop: one full-width top nav with the title, section links, search, menu and cart. */}
      <DesktopTopNav
        title={home.pageTitle}
        tabs={desktopTabs}
        active={desktopActive}
        onSelect={selectDesktopTab}
        onSearch={() => setSearchOpen(true)}
        onCart={() => setCartOpen(true)}
        cartCount={cart.itemCount}
        onMenu={() => setMenuOpen(true)}
        menuOpen={menuOpen}
      />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-gutter pb-20 md:pb-32">

        {/* Phones: large-title header (menu, title, cart). */}
        <div className="md:hidden">
        <LargeTitleHeader
          title={home.pageTitle}
          onMenu={() => setMenuOpen(true)}
          menuOpen={menuOpen}
          trailing={
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={
                cart.itemCount
                  ? `Ver pedido, ${cart.itemCount} ${cart.itemCount === 1 ? "producto" : "productos"}`
                  : "Ver pedido"
              }
              className="press relative grid h-10 w-10 place-items-center rounded-full text-label"
            >
              <ShoppingCart
                className="h-6 w-6"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              {cart.itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 rounded-full ring-2 ring-[var(--app-bg)]"
                >
                  <Badge tone="count">
                    {cart.itemCount > 99 ? "99+" : cart.itemCount}
                  </Badge>
                </span>
              )}
            </button>
          }
        />
        </div>

        {/* Search bar under the header, sticky under the compact title bar (the category tabs
            stick right below it). Opens the full-screen search. 60px tall with its padding. */}
        <div className="sticky top-[calc(env(safe-area-inset-top)+46px)] z-30 -mx-gutter mb-2 bg-app-bg/85 px-gutter py-2 backdrop-blur-xl md:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="press flex h-11 w-full items-center gap-2 rounded-xl bg-pill px-3 text-left text-row-title text-secondary-label"
          >
            <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            Buscá cortes, pollo, achuras…
          </button>
        </div>

        <div className="flex flex-col gap-4 md:mt-8">
          <HomeHero config={heroConfig} eyebrow={home.heroEyebrow} />
        </div>


        <section
          id="catalog"
          aria-labelledby="catalog-title"
          className="mt-6 scroll-mt-16 md:mt-12"
        >
          <h2 id="catalog-title" className="sr-only">
            Cortes
          </h2>
          {/* Category filter ("Todos" first), sticky under the bars above it while the products are on screen. */}
          {hydrated && (
            <CategoryTabs
              groups={groups.map((g) => ({ slug: g.slug, name: g.name, count: g.items.length }))}
              active={shownGroup ? selected : ALL}
              onSelect={selectCategory}
            />
          )}
          {!hydrated ? (
            <div className="mt-4 flex flex-col gap-4" aria-hidden="true">
              {[0, 1].map((k) => (
                <div key={k} className="card-surface h-72 animate-pulse" />
              ))}
            </div>
          ) : groups.length ? (
            <div className="mt-6 md:mt-8">
              <h3 className="sr-only">
                {shownGroup ? shownGroup.name : "Todos los productos"}, página {currentPage} de {pages}
              </h3>
              {/* One card per product: 1 column on phones, 3 on tablets, 4 on wide screens. */}
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
                {pageItems.map((item) => (
                  <ProductRow key={item.id} item={item} onSelect={openDetail} />
                ))}
              </ul>
              <Pagination page={currentPage} pages={pages} onPage={goToPage} />
            </div>
          ) : (
            <div className="card-surface px-5 py-10 text-center">
              <p className="text-row-title font-semibold text-label">
                El menú está vacío
              </p>
              <p className="mt-1 text-row-subtitle text-secondary-label">
                Pronto vas a encontrar acá nuestros cortes.
              </p>
            </div>
          )}
        </section>

        {/* After the products: Nosotros, FAQs, then Ubicación. */}
        <AboutUsSection />
        <FaqSection />
        <LocationSection />
      </main>

      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+86px)] z-40 flex justify-center px-gutter md:bottom-6"
      >
        {toastVisible && (
          <p className="liquid-glass rounded-full px-4 py-2 text-[15px] font-semibold text-label">
            {cart.toast?.message}
          </p>
        )}
      </div>

      <GlassBottomNav
        tabs={tabs}
        active={active}
        onSelect={selectTab}
        onSearch={() => setSearchOpen(true)}
      />

      <SiteMenu
        open={menuOpen}
        onClose={closeMenu}
        title={storeInfo.name}
        sections={[
          {
            links: [
              { label: "Inicio", href: "#top" },
              { label: "Preguntas frecuentes", href: "#faq" },
              { label: "Ubicación", href: "#location" },
              { label: "Sobre nosotros", href: "#about" },
              { label: "Contacto", href: "#contact" },
            ],
          },
          ...(groups.length
            ? [
                {
                  heading: "Categorías",
                  links: [
                    { label: "Todos", href: "#catalog", onSelect: () => selectCategory(ALL) },
                    ...groups.map((g) => ({
                      label: g.name,
                      href: "#catalog",
                      onSelect: () => selectCategory(g.slug),
                    })),
                  ],
                },
              ]
            : []),
        ]}
      />

      <SearchSheet
        open={searchOpen}
        onClose={closeSearch}
        items={items}
        onSelect={openDetail}
      />
      <CartDrawer open={cartOpen} onClose={closeCart} />
      <ItemDetailSheet
        item={detail?.item ?? null}
        seq={detail?.seq ?? 0}
        open={detailOpen}
        onClose={closeDetail}
      />
    </>
  );
}
