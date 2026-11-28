import type { Order } from "@/types/order";
import type { Category } from "@/types/category";
import type { PastaItem } from "@/types/pasta";
import type { StaffUser } from "@/types/staff";

// Pure calculations behind the Reportes tab. Everything works on a list of orders already
// filtered by date (and, if chosen, by status).

export type RangeKey = "today" | "7d" | "30d" | "month" | "all" | "custom";

export const RANGES: { id: RangeKey; label: string }[] = [
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "30d", label: "30 días" },
  { id: "month", label: "Este mes" },
  { id: "all", label: "Todo" },
  { id: "custom", label: "Personalizado" },
];

// [from, to) in local time. `custom` uses yyyy-mm-dd strings (both days included).
export function rangeBounds(range: RangeKey, from?: string, to?: string): { start: number; end: number } {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 86_400_000;
  switch (range) {
    case "today":
      return { start: startOfToday, end: startOfToday + day };
    case "7d":
      return { start: startOfToday - 6 * day, end: startOfToday + day };
    case "30d":
      return { start: startOfToday - 29 * day, end: startOfToday + day };
    case "month":
      return { start: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), end: startOfToday + day };
    case "custom": {
      const s = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
      const e = to ? new Date(`${to}T00:00:00`).getTime() + day : Infinity;
      return { start: s, end: e };
    }
    default:
      return { start: -Infinity, end: Infinity };
  }
}

export function inRange(orders: Order[], b: { start: number; end: number }) {
  return orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= b.start && t < b.end;
  });
}

export interface Kpis {
  sales: number;
  orders: number;
  avgTicket: number;
  units: number;
}

export function kpis(orders: Order[]): Kpis {
  const sales = orders.reduce((s, o) => s + o.totals.total, 0);
  const units = orders.reduce((s, o) => s + o.lines.reduce((u, l) => u + l.quantity, 0), 0);
  return {
    sales,
    orders: orders.length,
    avgTicket: orders.length ? sales / orders.length : 0,
    units,
  };
}

// One row of a report: a name and what it sold.
export interface ReportRow {
  key: string;
  name: string;
  orders: number;
  units: number;
  sales: number;
}

// Rows sorted by sales (then orders), largest first.
function finish(map: Map<string, ReportRow>): ReportRow[] {
  return [...map.values()].sort((a, b) => b.sales - a.sales || b.orders - a.orders);
}

function bump(map: Map<string, ReportRow>, key: string, name: string, orderId: string, seen: Set<string>, units: number, sales: number) {
  const row = map.get(key) ?? { key, name, orders: 0, units: 0, sales: 0 };
  if (!seen.has(`${key}|${orderId}`)) {
    seen.add(`${key}|${orderId}`);
    row.orders += 1;
  }
  row.units += units;
  row.sales += sales;
  map.set(key, row);
}

// Per product (line amounts, before tax and delivery).
export function byProduct(orders: Order[]): ReportRow[] {
  const map = new Map<string, ReportRow>();
  const seen = new Set<string>();
  for (const o of orders)
    for (const l of o.lines) bump(map, l.productId, l.title, o.id, seen, l.quantity, l.price * l.quantity);
  return finish(map);
}

// Per category, using each product's current category (deleted products go to "Sin categoría").
export function byCategory(orders: Order[], items: PastaItem[], categories: Category[]): ReportRow[] {
  const catOf = new Map(items.map((i) => [i.id, i.category]));
  const nameOf = new Map(categories.map((c) => [c.id, c.name]));
  const map = new Map<string, ReportRow>();
  const seen = new Set<string>();
  for (const o of orders)
    for (const l of o.lines) {
      const id = catOf.get(l.productId) ?? "";
      bump(map, id || "none", nameOf.get(id) ?? "Sin categoría", o.id, seen, l.quantity, l.price * l.quantity);
    }
  return finish(map);
}

// Per staff user who took the order; online-shop orders are grouped as "Tienda online".
export function byStaff(orders: Order[], users: StaffUser[]): ReportRow[] {
  const nameOf = new Map(users.map((u) => [u.id, u.name]));
  const map = new Map<string, ReportRow>();
  const seen = new Set<string>();
  for (const o of orders) {
    const units = o.lines.reduce((u, l) => u + l.quantity, 0);
    const key = o.createdBy ?? "online";
    const name = o.createdBy ? (nameOf.get(o.createdBy) ?? "Usuario eliminado") : "Tienda online";
    bump(map, key, name, o.id, seen, units, o.totals.total);
  }
  return finish(map);
}

// Per driver, delivery orders only; unassigned ones are grouped as "Sin repartidor".
export function byDriver(orders: Order[], users: StaffUser[]): ReportRow[] {
  const nameOf = new Map(users.map((u) => [u.id, u.name]));
  const map = new Map<string, ReportRow>();
  const seen = new Set<string>();
  for (const o of orders) {
    if (o.fulfillment !== "delivery") continue;
    const units = o.lines.reduce((u, l) => u + l.quantity, 0);
    const key = o.driverId ?? "none";
    const name = o.driverId ? (nameOf.get(o.driverId) ?? "Repartidor eliminado") : "Sin repartidor";
    bump(map, key, name, o.id, seen, units, o.totals.total);
  }
  return finish(map);
}

// Spreadsheet-friendly CSV (semicolon-separated, as Excel expects in es-UY), with a BOM so
// accents open correctly.
export function toCsv(header: string[], rows: (string | number)[][]): string {
  const cell = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

export function downloadFile(name: string, content: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
