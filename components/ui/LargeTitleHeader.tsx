"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";

// Page header: a menu button on the left, the 34pt bold title centred, and a 40pt round avatar on
// the right. When the header scrolls away, a compact 17pt title fades in on a blurred bar at the
// top (the iOS collapse).
export default function LargeTitleHeader({
  title,
  avatarText,
  avatarLabel,
  avatarHref,
  onMenu,
  menuOpen = false,
}: {
  title: string;
  avatarText: string;
  avatarLabel: string;
  avatarHref?: string;
  onMenu?: () => void;
  menuOpen?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setCollapsed(!e.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const avatar = (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-app-accent/15 text-[15px] font-semibold text-app-accent">
      {avatarText}
    </span>
  );

  return (
    <>
      {/* Compact bar, shown once the large title has scrolled away. */}
      <div
        aria-hidden="true"
        className={`liquid-glass fixed inset-x-0 top-0 z-40 !rounded-none !border-x-0 !border-t-0 pt-[env(safe-area-inset-top)] transition-opacity duration-200 motion-reduce:transition-none ${
          collapsed ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <p className="py-3 text-center text-[17px] font-semibold leading-[22px] text-label">
          {title}
        </p>
      </div>

      <header
        ref={ref}
        className="grid grid-cols-[40px_1fr_40px] items-center gap-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-3"
      >
        {onMenu ? (
          <button
            type="button"
            onClick={onMenu}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className="press grid h-10 w-10 place-items-center rounded-full text-label"
          >
            <Menu className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : (
          <span />
        )}
        <h1 className="truncate text-center text-large-title text-label">
          {title}
        </h1>
        {avatarHref ? (
          <a
            href={avatarHref}
            aria-label={avatarLabel}
            className="press rounded-full"
          >
            {avatar}
          </a>
        ) : (
          <span role="img" aria-label={avatarLabel}>
            {avatar}
          </span>
        )}
      </header>
    </>
  );
}
