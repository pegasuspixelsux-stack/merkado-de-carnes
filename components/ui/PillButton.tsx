import type { ButtonHTMLAttributes, ReactNode } from "react";

// 30pt fully rounded action button ("Agregar", "Ver"). On cards: soft fill + accent bold text.
// On photos: white glass + white text. Pressed: 0.6 opacity. Loading keeps the size and shows a ring.
export default function PillButton({
  children,
  variant = "card",
  loading = false,
  className = "",
  ...rest
}: {
  children: ReactNode;
  variant?: "card" | "media";
  loading?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const look =
    variant === "media"
      ? "bg-pill-on-media text-on-media backdrop-blur-md"
      : "bg-pill text-app-accent";
  return (
    <button
      type="button"
      {...rest}
      aria-busy={loading || undefined}
      className={`relative inline-flex h-[30px] min-w-[72px] shrink-0 items-center justify-center rounded-full px-4 text-button transition-opacity duration-150 active:opacity-60 disabled:opacity-40 ${look} ${className}`}
    >
      <span className={loading ? "invisible" : undefined}>{children}</span>
      {loading && (
        <span
          aria-hidden="true"
          className="absolute h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
    </button>
  );
}
