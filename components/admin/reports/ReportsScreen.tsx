"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import { useOrders } from "@/hooks/useOrders";
import { usePastaInventory } from "@/hooks/usePastaInventory";
import { useStaff } from "@/hooks/useStaff";
import { formatPrice, formatQuantity } from "@/lib/format";
import {
  RANGES,
  byCategory,
  byDriver,
  byProduct,
  byStaff,
  downloadFile,
  inRange,
  kpis,
  rangeBounds,
  toCsv,
  type RangeKey,
  type ReportRow,
} from "@/lib/reports";
import { ORDER_STATUSES, type OrderStatus } from "@/types/order";
import DonutChart from "./DonutChart";

type ReportKind = "staff" | "driver" | "inventory" | "category";
const REPORTS: { id: ReportKind; label: string; nameCol: string }[] = [
  { id: "staff", label: "Por usuario", nameCol: "Usuario" },
  { id: "driver", label: "Por repartidor", nameCol: "Repartidor" },
  { id: "inventory", label: "Por producto (inventario)", nameCol: "Producto" },
  { id: "category", label: "Por categoría", nameCol: "Categoría" },
];

const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    on ? "border-chestnut bg-chestnut text-white" : "border-border text-muted-foreground hover:text-foreground"
  }`;

// The Reportes tab: four KPIs and three donuts for the chosen period, then a sales report grouped
// by user (staff who took the order), driver, product or category, downloadable as CSV or printable.
export default function ReportsScreen() {
  const { orders } = useOrders();
  const { users } = useStaff();
  const { items } = usePastaInventory();
  const { categories } = useCategories();

  const [range, setRange] = useState<RangeKey>("30d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [kind, setKind] = useState<ReportKind>("staff");

  const filtered = useMemo(() => {
    const list = inRange(orders, rangeBounds(range, from, to));
    return status === "all" ? list : list.filter((o) => o.status === status);
  }, [orders, range, from, to, status]);

  const k = kpis(filtered);
  const products = useMemo(() => byProduct(filtered), [filtered]);
  const staffRows = useMemo(() => byStaff(filtered, users), [filtered, users]);
  const drivers = useMemo(() => byDriver(filtered, users), [filtered, users]);

  const rows: ReportRow[] = useMemo(() => {
    switch (kind) {
      case "staff":
        return staffRows;
      case "driver":
        return drivers;
      case "category":
        return byCategory(filtered, items, categories);
      default: {
        // Every product in the inventory, including the ones that sold nothing.
        const sold = new Map(products.map((r) => [r.key, r]));
        const all = items.map((i) => sold.get(i.id) ?? { key: i.id, name: i.title, orders: 0, units: 0, sales: 0 });
        const gone = products.filter((r) => !items.some((i) => i.id === r.key));
        return [...all, ...gone].sort((a, b) => b.sales - a.sales || a.name.localeCompare(b.name, "es"));
      }
    }
  }, [kind, filtered, drivers, items, categories, staffRows, products]);

  const report = REPORTS.find((r) => r.id === kind)!;
  const totalSales = rows.reduce((s, r) => s + r.sales, 0);
  const showUnits = kind === "inventory" || kind === "category";
  const periodLabel = range === "custom" ? `${from || "…"} a ${to || "…"}` : RANGES.find((r) => r.id === range)!.label;

  function exportCsv() {
    const header = [report.nameCol, "Pedidos", ...(showUnits ? ["Unidades"] : []), "Ventas", "Ticket promedio", "% de ventas"];
    const body = rows.map((r) => [
      r.name,
      r.orders,
      ...(showUnits ? [formatQuantity(r.units)] : []),
      Math.round(r.sales),
      r.orders ? Math.round(r.sales / r.orders) : 0,
      totalSales ? `${((r.sales / totalSales) * 100).toFixed(1)}%` : "0%",
    ]);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(`reporte-${kind}-${stamp}.csv`, toCsv(header, body));
  }

  // Four KPIs for the period.
  const tiles = [
    { label: "Ventas", value: formatPrice(k.sales) },
    { label: "Pedidos", value: String(k.orders) },
    { label: "Ticket promedio", value: formatPrice(Math.round(k.avgTicket)) },
    { label: "Unidades vendidas", value: formatQuantity(k.units) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-large-title text-label">Reportes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {periodLabel} · {k.orders} {k.orders === 1 ? "pedido" : "pedidos"}
          </p>
        </div>
      </div>

      {/* Filters: one row, above everything they affect. */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {RANGES.map((r) => (
          <button key={r.id} type="button" aria-pressed={range === r.id} onClick={() => setRange(r.id)} className={chip(range === r.id)}>
            {r.label}
          </button>
        ))}
        {range === "custom" && (
          <span className="flex items-center gap-2 text-sm">
            <input type="date" aria-label="Desde" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1" />
            <span className="text-muted-foreground">a</span>
            <input type="date" aria-label="Hasta" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1" />
          </span>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          Estado
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus | "all")}
            className="rounded-full border border-border bg-background px-3 py-1.5 text-foreground"
          >
            <option value="all">Todos</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}s
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* KPI tiles */}
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label} className="card-surface p-4">
            <p className="text-xs font-medium text-muted-foreground">{t.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-foreground">{t.value}</p>
          </li>
        ))}
      </ul>

      {/* Donuts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <DonutChart
          title="Productos más vendidos"
          slices={products.map((r) => ({ key: r.key, name: r.name, value: r.sales }))}
          format={formatPrice}
        />
        {/* Staff only: online-shop orders have no user, so they stay out of this chart. */}
        <DonutChart
          title="Usuarios con más ventas"
          slices={staffRows.filter((r) => r.key !== "online").map((r) => ({ key: r.key, name: r.name, value: r.sales }))}
          format={formatPrice}
          empty="Ningún usuario registró pedidos en este período"
        />
        <DonutChart
          title="Repartidores: envíos"
          slices={drivers.map((r) => ({ key: r.key, name: r.name, value: r.orders }))}
          format={(v) => `${v} ${v === 1 ? "envío" : "envíos"}`}
          empty="Sin envíos en este período"
        />
      </div>

      {/* Report table */}
      <section aria-labelledby="report-title" className="card-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <h2 id="report-title" className="text-base font-semibold text-foreground">
            Reporte {report.label.toLowerCase()}
          </h2>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as ReportKind)}
              aria-label="Tipo de reporte"
              className="rounded-full border border-border bg-background px-3 py-1.5 text-sm"
            >
              {REPORTS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-full bg-chestnut px-4 py-1.5 text-sm font-medium text-white hover:bg-chestnut-hover">
              <Download className="h-4 w-4" aria-hidden="true" />
              Descargar CSV
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-sm font-medium text-foreground hover:bg-foreground/5">
              <Printer className="h-4 w-4" aria-hidden="true" />
              Imprimir
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Sin datos en este período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-2 font-medium">{report.nameCol}</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Pedidos</th>
                  {showUnits && <th scope="col" className="px-4 py-2 text-right font-medium">Unidades</th>}
                  <th scope="col" className="px-4 py-2 text-right font-medium">Ventas</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Ticket prom.</th>
                  <th scope="col" className="w-40 px-4 py-2 font-medium">% de ventas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => {
                  const share = totalSales ? r.sales / totalSales : 0;
                  return (
                    <tr key={r.key}>
                      <th scope="row" className="px-4 py-2 text-left font-medium text-foreground">{r.name}</th>
                      <td className="px-4 py-2 text-right tabular-nums">{r.orders}</td>
                      {showUnits && <td className="px-4 py-2 text-right tabular-nums">{formatQuantity(r.units)}</td>}
                      <td className="px-4 py-2 text-right tabular-nums">{formatPrice(Math.round(r.sales))}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">
                        {r.orders ? formatPrice(Math.round(r.sales / r.orders)) : "—"}
                      </td>
                      <td className="px-4 py-2">
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
                            <span className="block h-full rounded-full bg-[#257de0]" style={{ width: `${share * 100}%` }} />
                          </span>
                          <span className="w-10 text-right tabular-nums text-muted-foreground">{Math.round(share * 100)}%</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-border font-semibold text-foreground">
                  <th scope="row" className="px-4 py-2 text-left">Total</th>
                  <td className="px-4 py-2 text-right tabular-nums">{kind === "inventory" || kind === "category" ? "" : rows.reduce((s, r) => s + r.orders, 0)}</td>
                  {showUnits && <td className="px-4 py-2 text-right tabular-nums">{formatQuantity(rows.reduce((s, r) => s + r.units, 0))}</td>}
                  <td className="px-4 py-2 text-right tabular-nums">{formatPrice(Math.round(totalSales))}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
      {(kind === "inventory" || kind === "category") && (
        <p className="text-xs text-muted-foreground">
          Ventas por producto y categoría: importe de los productos, sin IVA ni envío. Los demás reportes usan el total del pedido.
        </p>
      )}
    </div>
  );
}
