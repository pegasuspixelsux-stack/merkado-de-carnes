"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface MenuLink {
  label: string;
  href: string; // an in-page anchor like "#faq"
  onSelect?: () => void; // runs instead of scrolling to href (e.g. picking a category)
}

// Slide-in menu from the left, opened by the header's menu button. Links scroll to sections of
// the page and close the menu.
export default function SiteMenu({
  open,
  onClose,
  title,
  sections,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sections: { heading?: string; links: MenuLink[] }[];
}) {
  const panel = useRef<HTMLDivElement>(null);

  // Escape closes, the page behind stops scrolling, and focus moves into the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  function go(e: React.MouseEvent, href: string, onSelect?: () => void) {
    e.preventDefault();
    onClose();
    if (onSelect) {
      onSelect();
      return;
    }
    if (href === "#top") window.scrollTo({ top: 0, behavior: "smooth" });
    else
      document
        .querySelector(href)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(
      null,
      "",
      href === "#top" ? window.location.pathname : href,
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panel}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        tabIndex={-1}
        inert={!open}
        className={`absolute inset-y-0 left-0 flex w-[min(320px,85vw)] flex-col overflow-y-auto bg-app-bg outline-none transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-gutter pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
          <p className="text-section text-label">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="grid h-10 w-10 place-items-center rounded-full bg-pill text-label"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Menú del sitio"
          className="flex flex-col gap-4 px-gutter pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)]"
        >
          {sections.map((sec, i) => (
            <div key={i}>
              {sec.heading && (
                <p className="mb-1.5 px-1 text-eyebrow uppercase text-secondary-label">
                  {sec.heading}
                </p>
              )}
              <ul className="card-surface flex flex-col py-1">
                {sec.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      onClick={(e) => go(e, l.href, l.onSelect)}
                      className="block px-4 py-3 text-row-title text-label active:bg-pill"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
