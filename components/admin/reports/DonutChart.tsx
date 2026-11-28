"use client";

import { useState } from "react";

// Categorical slots 1-5 of the dataviz reference palette (light mode: the admin is always
// light), in fixed order, plus a neutral grey for "Otros". Colour follows the slice's rank in
// this chart only; the list beside it carries the names, so identity is never colour alone.
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
const OTHER = "#a1a1aa";
const MAX_SLICES = 5;

export interface Slice {
  key: string;
  name: string;
  value: number;
}

// A donut with a ranked list beside it (name, figure, share). Hovering or focusing a slice or a
// row shows it in the centre; otherwise the centre shows the total. Past five parts the tail
// folds into "Otros".
export default function DonutChart({
  title,
  slices,
  format,
  empty = "Sin datos en este período",
}: {
  title: string;
  slices: Slice[];
  format: (v: number) => string;
  empty?: string;
}) {
  const [active, setActive] = useState<string | null>(null);

  const positive = slices.filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const head = positive.slice(0, MAX_SLICES);
  const tail = positive.slice(MAX_SLICES);
  const parts = tail.length
    ? [...head, { key: "__other", name: `Otros (${tail.length})`, value: tail.reduce((s, x) => s + x.value, 0) }]
    : head;
  const total = parts.reduce((s, p) => s + p.value, 0);
  const color = (i: number, key: string) => (key === "__other" ? OTHER : SERIES[i]);

  // Geometry: outer radius 80, ring 24 wide, 2px surface gap between slices.
  const R = 80;
  const r = 56;
  // Each slice starts where the previous ones end (from 12 o'clock, clockwise).
  const start = -Math.PI / 2;
  const arcs = parts.map((p, i) => {
    const before = parts.slice(0, i).reduce((s, x) => s + x.value, 0);
    const a0 = start + (total ? (before / total) * Math.PI * 2 : 0);
    const a1 = start + (total ? ((before + p.value) / total) * Math.PI * 2 : 0);
    return { ...p, i, a0, a1 };
  });

  const arcPath = (a0: number, a1: number) => {
    if (a1 - a0 >= Math.PI * 2 - 1e-6) {
      // Full ring: two half arcs.
      return `M ${R} 0 A ${R} ${R} 0 1 1 ${-R} 0 A ${R} ${R} 0 1 1 ${R} 0 M ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 Z`;
    }
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad: number, a: number) => `${(rad * Math.cos(a)).toFixed(3)} ${(rad * Math.sin(a)).toFixed(3)}`;
    return `M ${p(R, a0)} A ${R} ${R} 0 ${large} 1 ${p(R, a1)} L ${p(r, a1)} A ${r} ${r} 0 ${large} 0 ${p(r, a0)} Z`;
  };

  const shown = parts.find((p) => p.key === active);

  return (
    <section aria-label={title} className="card-surface p-5">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {total === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <svg viewBox="-84 -84 168 168" className="h-44 w-44 shrink-0" role="img" aria-label={`${title}: gráfico de anillo`}>
            {arcs.map((a) => (
              <path
                key={a.key}
                d={arcPath(a.a0, a.a1)}
                fill={color(a.i, a.key)}
                fillRule="evenodd"
                stroke="hsl(var(--card))"
                strokeWidth={2}
                opacity={active && active !== a.key ? 0.35 : 1}
                onMouseEnter={() => setActive(a.key)}
                onMouseLeave={() => setActive(null)}
                className="cursor-default transition-opacity"
              >
                <title>{`${a.name}: ${format(a.value)} (${Math.round((a.value / total) * 100)}%)`}</title>
              </path>
            ))}
            <text textAnchor="middle" y={-4} className="fill-muted-foreground" style={{ fontSize: 10 }}>
              {shown ? shown.name.slice(0, 18) : "Total"}
            </text>
            <text textAnchor="middle" y={14} className="fill-foreground" style={{ fontSize: 15, fontWeight: 600 }}>
              {format(shown ? shown.value : total)}
            </text>
          </svg>

          {/* Ranked list: names and figures in text colours, a swatch carries identity. */}
          <ol className="w-full min-w-0 space-y-1.5 text-sm">
            {parts.map((p, i) => (
              <li
                key={p.key}
                tabIndex={0}
                onMouseEnter={() => setActive(p.key)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(p.key)}
                onBlur={() => setActive(null)}
                className={`flex items-center gap-2 rounded-lg px-2 py-1 outline-none transition-colors ${
                  active === p.key ? "bg-foreground/5" : ""
                }`}
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: color(i, p.key) }} />
                <span className="min-w-0 flex-1 truncate text-foreground">{p.name}</span>
                <span className="tabular-nums text-foreground">{format(p.value)}</span>
                <span className="w-10 text-right tabular-nums text-muted-foreground">{Math.round((p.value / total) * 100)}%</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
