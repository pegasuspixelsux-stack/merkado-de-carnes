import type { ReactNode } from "react";

// A row inside a ListCard:
//   [48pt squircle thumb] 12 [title ≤2 lines / subtitle ≤2 lines] 12 [trailing control + caption]
// The whole row is a tap target (onSelect); the trailing control is a separate one on top of it.
export default function ListRow({
  thumb,
  title,
  subtitle,
  trailing,
  caption,
  onSelect,
  selectLabel,
  className = "",
  thumbSize = 48,
  flushThumb = false,
}: {
  thumb: ReactNode;
  title: string;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  caption?: string;
  onSelect?: () => void;
  selectLabel?: string;
  className?: string;
  thumbSize?: number; // pt; 48 by default
  // The thumb fills the card's left edge, top to bottom, with no padding or own corners (the card
  // clips it). Use with a card-surface className and right padding only.
  flushThumb?: boolean;
}) {
  return (
    <li className={`press relative flex min-h-14 items-center gap-3 ${className}`}>
      {onSelect && (
        <button
          type="button"
          onClick={onSelect}
          aria-label={selectLabel ?? title}
          className="absolute inset-0 z-0 rounded-xl"
        />
      )}
      <div
        className={`pointer-events-none relative z-[1] shrink-0 overflow-hidden ${
          flushThumb ? "self-stretch" : "radius-thumb ring-[0.5px] ring-[var(--app-thumb-border)] ring-inset"
        }`}
        style={flushThumb ? { width: thumbSize, minHeight: thumbSize } : { width: thumbSize, height: thumbSize }}
      >
        {thumb}
      </div>
      <div className="pointer-events-none relative z-[1] min-w-0 flex-1">
        <p className="line-clamp-2 text-row-title text-label">{title}</p>
        {subtitle && <p className="line-clamp-2 text-row-subtitle text-secondary-label">{subtitle}</p>}
      </div>
      {trailing && (
        <div className="relative z-[2] flex min-w-[72px] shrink-0 flex-col items-center gap-1">
          {trailing}
          {caption && <span className="text-caption2 text-tertiary-label">{caption}</span>}
        </div>
      )}
    </li>
  );
}
