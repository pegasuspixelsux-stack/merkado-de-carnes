"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

// Page controls under the product grid: previous, page numbers (with gaps on long ranges), next.
export default function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number; // 1-based
  pages: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return null;

  // 1 … 4 5 6 … 10 style: first, last, and the neighbours of the current page.
  const nums: (number | "gap")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p);
    else if (nums[nums.length - 1] !== "gap") nums.push("gap");
  }

  const btn = "press grid h-10 min-w-10 place-items-center rounded-full px-3 text-[15px] font-semibold tabular-nums transition-colors";

  return (
    <nav aria-label="Páginas de productos" className="mt-10 flex items-center justify-center gap-1.5 md:mt-12">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
        className={`${btn} bg-pill text-pill-text disabled:opacity-40`}
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      {nums.map((n, i) =>
        n === "gap" ? (
          <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-secondary-label">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onPage(n)}
            aria-current={n === page ? "page" : undefined}
            aria-label={`Página ${n}`}
            className={`${btn} ${n === page ? "bg-app-accent text-on-media" : "text-label hover:bg-pill"}`}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pages}
        aria-label="Página siguiente"
        className={`${btn} bg-pill text-pill-text disabled:opacity-40`}
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </nav>
  );
}
