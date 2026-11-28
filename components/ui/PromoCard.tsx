import type { ReactNode } from "react";
import { Badge } from "./Typography";

// Compact promo card (about 154pt tall). Blurred, tinted background; a centred 88pt squircle image
// overlapping the top; title, "Promo" tag and subtitle bottom-left; a pill button bottom-right.
export default function PromoCard({
  background,
  image,
  title,
  tag = "Promo",
  subtitle,
  action,
}: {
  background: ReactNode;
  image: ReactNode;
  title: string;
  tag?: string;
  subtitle?: string;
  action: ReactNode;
}) {
  return (
    <article className="card-surface relative isolate">
      <div aria-hidden="true" className="absolute inset-0 -z-10 scale-125 blur-2xl saturate-150">
        {background}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/35" />

      <div className="radius-thumb absolute left-1/2 top-3.5 h-[88px] w-[88px] -translate-x-1/2 overflow-hidden shadow-[0_8px_24px_rgb(0_0_0/0.35)]">
        {image}
      </div>

      <div className="flex items-end justify-between gap-3 px-5 pt-[108px] pb-4">
        <div className="min-w-0">
          <p className="text-[20px] font-semibold leading-[25px] tracking-[-0.4px] text-on-media">{title}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <Badge>{tag}</Badge>
            {subtitle && <p className="truncate text-row-title text-on-media/80">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
    </article>
  );
}
