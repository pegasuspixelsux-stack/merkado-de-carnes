"use client";

import { useEffect, useRef, useState } from "react";

// 34pt bold page title on the 20pt gutter, with a 40pt round avatar on the right. When the title
// scrolls away, a compact 17pt title fades in on a blurred bar at the top (the iOS collapse).
export default function LargeTitleHeader({
  title,
  avatarText,
  avatarLabel,
  avatarHref,
}: {
  title: string;
  avatarText: string;
  avatarLabel: string;
  avatarHref?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCollapsed(!e.isIntersecting), { threshold: 0 });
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
        <p className="py-3 text-center text-[17px] font-semibold leading-[22px] text-label">{title}</p>
      </div>

      <header ref={ref} className="flex items-center justify-between gap-4 pt-[calc(env(safe-area-inset-top)+8px)] pb-3">
        <h1 className="text-large-title text-label">{title}</h1>
        {avatarHref ? (
          <a href={avatarHref} aria-label={avatarLabel} className="press rounded-full">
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
