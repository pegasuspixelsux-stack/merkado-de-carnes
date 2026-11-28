import type { ReactNode } from "react";
import { Eyebrow } from "./Typography";

// Big feature card (4:5). Full-bleed media, eyebrow + title at the bottom-left, and an optional
// translucent footer band across the bottom (thumb, name/subtitle, pill button). The text carries a
// soft shadow for legibility; the admin's overlay settings can darken the photo further.
export default function HeroCard({
  media,
  eyebrow,
  title,
  footer,
  titleId,
}: {
  media: ReactNode;
  eyebrow?: string;
  title?: string;
  footer?: ReactNode;
  titleId?: string;
}) {
  return (
    <article className="card-surface relative isolate aspect-[4/5] w-full md:aspect-[2/1]">
      <div className="absolute inset-0 -z-10">{media}</div>

      <div className="flex h-full flex-col justify-end">
        {(eyebrow || title) && (
          <div className="px-5 pb-6">
            {eyebrow && (
              <Eyebrow onMedia className="mb-0.5">
                {eyebrow}
              </Eyebrow>
            )}
            {title && (
              <h2
                id={titleId}
                className="line-clamp-3 text-card-title text-on-media text-balance [text-shadow:0_1px_12px_rgb(0_0_0/0.45)]"
              >
                {title}
              </h2>
            )}
          </div>
        )}
        {footer}
      </div>
    </article>
  );
}

// The translucent band across the bottom of a HeroCard: [thumb] name / subtitle ... [button].
export function HeroFooterBand({
  thumb,
  title,
  subtitle,
  action,
  caption,
}: {
  thumb: ReactNode;
  title: string;
  subtitle?: string;
  action: ReactNode;
  caption?: string;
}) {
  return (
    <div className="flex min-h-[76px] items-center gap-3 bg-black/30 px-5 py-3 backdrop-blur-xl">
      <div className="radius-thumb h-12 w-12 shrink-0 overflow-hidden ring-[0.5px] ring-white/20 ring-inset">
        {thumb}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-row-title text-on-media">{title}</p>
        {subtitle && (
          <p className="truncate text-row-subtitle text-on-media/80">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-1">
        {action}
        {caption && (
          <span className="text-caption2 text-on-media/70">{caption}</span>
        )}
      </div>
    </div>
  );
}
