import type { ReactNode } from "react";

// Small typographic building blocks shared by the cards.

// UPPERCASE 13pt semibold label that sits directly above a card title.
export function Eyebrow({ children, onMedia = false, className = "" }: { children: ReactNode; onMedia?: boolean; className?: string }) {
  return (
    <p className={`text-eyebrow uppercase ${onMedia ? "text-on-media/85" : "text-secondary-label"} ${className}`}>
      {children}
    </p>
  );
}

// 22pt bold title that sits outside any card, on the 20pt gutter. Optional trailing link.
export function SectionHeader({
  id,
  children,
  action,
}: {
  id?: string;
  children: ReactNode;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mt-10 mb-3 flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-section text-label">
        {children}
      </h2>
      {action && (
        <a href={action.href} className="text-row-title text-app-accent">
          {action.label}
        </a>
      )}
    </div>
  );
}

// Small tag ("Promo") or number badge.
export function Badge({ children, tone = "tag" }: { children: ReactNode; tone?: "tag" | "count" }) {
  return tone === "tag" ? (
    <span className="inline-block rounded-[4px] bg-ad-badge px-1.5 py-0.5 text-badge text-on-media">{children}</span>
  ) : (
    <span className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge px-1 text-[11px] font-semibold leading-none text-on-media tabular-nums">
      {children}
    </span>
  );
}
