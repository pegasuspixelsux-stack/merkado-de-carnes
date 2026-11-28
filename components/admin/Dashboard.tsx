"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, Pencil, Plus, Trash2, Upload } from "lucide-react";
import type { NewPastaItem, PastaItem } from "@/types/pasta";
import { signOut, useSession } from "@/lib/auth";
import { useCategories } from "@/hooks/useCategories";
import { usePastaInventory } from "@/hooks/usePastaInventory";
import { useOrders } from "@/hooks/useOrders";
import { useCurrentStaff } from "@/hooks/useStaff";
import { canOpen, roleInfo, type DashboardSection } from "@/types/staff";
import PastaImage from "@/components/catalog/PastaImage";
import CategoryManager from "./CategoryManager";
import HeroSettings from "./HeroSettings";
import ImportForm from "./ImportForm";
import ItemForm from "./ItemForm";
import OrderSettings from "./OrderSettings";
import OrdersList from "./OrdersList";
import OrdersScreen from "./pos/OrdersScreen";
import ReportsScreen from "./reports/ReportsScreen";
import UsersList from "./UsersList";
import Modal from "./Modal";
import Switch from "./Switch";

// "new" opens the add form, an item opens the edit form, null keeps the dialog closed.
type Editing = PastaItem | "new" | null;
// Main sections; the dashboard opens on Tomar pedido (take orders), Pedidos is the orders list only. Inventario holds products and categories; Usuarios is the staff list; Ajustes
// holds the cover (Portada) and the order settings. Each role sees only its sections
// (types/staff.ts).
type Tab = DashboardSection;
const TABS: { id: Tab; label: string }[] = [
  { id: "ordering", label: "Tomar pedido" },
  { id: "orders", label: "Pedidos" },
  { id: "reports", label: "Reportes" },
  { id: "inventory", label: "Inventario" },
  { id: "users", label: "Usuarios" },
  { id: "settings", label: "Ajustes" },
];
type InventoryView = "products" | "categories";

const ghostBtn =
  "inline-flex items-center gap-1.5 rounded-full border border-walnut/15 px-4 py-2 text-sm font-medium text-walnut transition-colors hover:border-walnut/30 hover:text-walnut dark:border-white/10 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white";
const iconBtn =
  "grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-walnut/5 hover:text-walnut dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white";

export default function Dashboard() {
  const router = useRouter();
  const session = useSession();
  const { items, hydrated, create, createMany, update, updateMany, remove } =
    usePastaInventory();
  const { nameOf } = useCategories();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<PastaItem | null>(null);
  const [importing, setImporting] = useState(false);
  const [tab, setTab] = useState<Tab>("ordering");
  const [inventoryView, setInventoryView] = useState<InventoryView>("products");
  const { orders } = useOrders();
  const staff = useCurrentStaff(session.email);
  const role = staff.access ? staff.role : null;
  const allowedTabs = role ? TABS.filter((t) => canOpen(role, t.id)) : [];
  const current: Tab | undefined = allowedTabs.some((t) => t.id === tab)
    ? tab
    : allowedTabs[0]?.id;
  // Drivers only count the deliveries assigned to them.
  const newOrders = orders.filter(
    (o) =>
      o.status === "new" &&
      (role !== "driver" ||
        (o.fulfillment === "delivery" &&
          staff.access &&
          o.driverId === staff.user?.id)),
  ).length;
  // Price edits typed into the list, by product id. Nothing is saved until "Guardar cambios".
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingPrices, setSavingPrices] = useState(false);

  useEffect(() => {
    if (session.status === "signed-out") router.replace("/admin/login");
  }, [session.status, router]);

  if (session.status !== "signed-in" || !hydrated) {
    return (
      <div
        className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-16"
        aria-busy="true"
      >
        <div className="h-8 w-48 animate-pulse rounded-lg bg-cream/50 dark:bg-zinc-900" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse radius-card bg-cream/50 dark:bg-zinc-900"
            />
          ))}
        </div>
      </div>
    );
  }

  // Signed in, but not on the staff list (or deactivated).
  if (!staff.access || !current) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-card-title text-label">
          Sin acceso al panel
        </h1>
        <p className="mt-2 text-sm text-muted dark:text-zinc-400">
          {!staff.access && staff.reason === "inactive"
            ? "Tu usuario está desactivado. Pedile a un administrador que lo active."
            : `El correo ${session.email} no está en la lista de usuarios. Pedile a un administrador que te agregue.`}
        </p>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            router.replace("/admin/login");
          }}
          className={`${ghostBtn} mt-6`}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Salir
        </button>
      </div>
    );
  }

  async function save(data: NewPastaItem) {
    if (editing && editing !== "new") await update(editing.id, data);
    else await create(data);
    setEditing(null);
  }

  async function confirmDelete() {
    if (deleting) await remove(deleting.id);
    setDeleting(null);
  }

  async function logout() {
    await signOut();
    router.replace("/admin/login");
  }

  const soldOut = items.filter((i) => !i.available).length;

  // A draft only counts while it differs from the saved price.
  const parsePrice = (text: string) => Number(text.replace(",", ".").trim());
  const changes = items.flatMap((i) => {
    const text = drafts[i.id];
    if (text === undefined) return [];
    const price = parsePrice(text);
    const valid = text.trim() !== "" && Number.isFinite(price) && price >= 0;
    return !valid || price !== i.price ? [{ id: i.id, price, valid }] : [];
  });
  const hasInvalid = changes.some((c) => !c.valid);

  async function savePrices() {
    if (hasInvalid || changes.length === 0) return;
    setSavingPrices(true);
    await updateMany(
      changes.map((c) => ({ id: c.id, patch: { price: c.price } })),
    );
    setDrafts({});
    setSavingPrices(false);
  }

  // The whole dashboard fits one screen (100dvh): header and tabs on top, and the active screen
  // fills the rest, scrolling inside itself. `relative` on the frame and the panel keeps absolutely
  // positioned bits (screen-reader labels) clipped inside, so the page never grows past the screen. Content is up to 1440px wide.
  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background print:h-auto print:overflow-visible">
      <header className="glass shrink-0 print:hidden border-b border-walnut/15 bg-background/70 backdrop-blur-xl dark:border-white/10 dark:bg-background/70">
        {/* Brand left, section tabs centred, account actions right. On phones the tabs drop to a
            second row. */}
        <div className="mx-auto grid max-w-[1440px] grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-6 py-2 md:min-h-14 md:grid-cols-[1fr_auto_1fr]">
          <p className="text-lg font-bold tracking-tight text-walnut dark:text-white">
            Merkado{" "}
            <span className="font-normal text-muted dark:text-zinc-500">
              Panel
            </span>
          </p>
          <div
            role="tablist"
            aria-label="Secciones del panel"
            className="order-last col-span-2 flex max-w-full justify-self-center overflow-x-auto rounded-full border [scrollbar-width:none] md:order-none md:col-span-1 border-walnut/15 bg-walnut/[0.05] p-0.5 dark:border-white/10 dark:bg-white/5"
          >
            {allowedTabs.map(({ id: t, label }) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`tab-${t}`}
                aria-selected={current === t}
                aria-controls="dashboard-panel"
                onClick={() => setTab(t)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm md:px-5 font-medium transition-colors ${
                  current === t
                    ? "bg-chestnut text-white shadow-sm"
                    : "text-muted hover:text-walnut dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {label}
                {t === "orders" && newOrders > 0 && (
                  <span
                    className={`ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                      current === t ? "bg-white text-chestnut" : "bg-chestnut text-white"
                    }`}
                  >
                    {newOrders}
                    <span className="sr-only"> nuevos</span>
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-1">
            <span className="mr-2 hidden text-right text-xs leading-tight text-muted sm:block dark:text-zinc-400">
              <span className="block font-medium text-walnut dark:text-zinc-200">
                {staff.user?.name ?? session.email}
              </span>
              {roleInfo(staff.role).label}
            </span>
            <Link href="/" className={`${iconBtn} w-auto gap-1.5 px-3 text-sm`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ver el catálogo</span>
              <span className="sr-only sm:hidden">Ver el catálogo</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className={`${iconBtn} w-auto gap-1.5 px-3 text-sm`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
              <span className="sr-only sm:hidden">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col px-6 pt-5">
        {current === "inventory" && (
          <div
            role="group"
            aria-label="Inventario"
            className="-mt-1 mb-6 flex shrink-0 gap-6 border-b border-walnut/15 dark:border-white/10"
          >
            {(
              [
                { id: "products", label: "Productos" },
                { id: "categories", label: "Categorías" },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={inventoryView === v.id}
                onClick={() => setInventoryView(v.id)}
                className={`-mb-px border-b-2 pb-2 text-sm font-medium transition-colors ${
                  inventoryView === v.id
                    ? "border-chestnut text-walnut dark:text-white"
                    : "border-transparent text-muted hover:text-walnut dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        <div
          id="dashboard-panel"
          role="tabpanel"
          aria-labelledby={`tab-${current}`}
          className={`relative min-h-0 flex-1 print:overflow-visible ${current === "ordering" ? "" : "overflow-y-auto pb-10"}`}
        >
          {current === "ordering" ? (
            <OrdersScreen role={staff.role} staffId={staff.user?.id ?? null} />
          ) : current === "orders" ? (
            <OrdersList role={staff.role} staffId={staff.user?.id ?? null} />
          ) : current === "reports" ? (
            <ReportsScreen />
          ) : current === "users" ? (
            <UsersList currentEmail={session.email} />
          ) : current === "settings" ? (
            <div className="space-y-14">
              <h1 className="sr-only">Ajustes</h1>
              <HeroSettings />
              <div className="border-t border-walnut/15 pt-10 dark:border-white/10">
                <OrderSettings />
              </div>
            </div>
          ) : inventoryView === "categories" ? (
            <CategoryManager />
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-large-title text-label">
                    Inventario
                  </h1>
                  <p className="mt-2 text-sm text-muted dark:text-zinc-400">
                    {items.length}{" "}
                    {items.length === 1 ? "producto" : "productos"}, {soldOut}{" "}
                    {soldOut === 1 ? "agotado" : "agotados"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setImporting(true)}
                    className={ghostBtn}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Importar CSV / Excel
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing("new")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-chestnut px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-chestnut-hover active:scale-[0.97]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Agregar producto
                  </button>
                </div>
              </div>

              {items.length === 0 ? (
                <div className="mt-10 radius-card border border-dashed border-walnut/15 px-6 py-20 text-center dark:border-white/15">
                  <h2 className="text-section text-label">
                    Todavía no hay productos
                  </h2>
                  <p className="mt-2 text-sm text-muted dark:text-zinc-400">
                    Agregá tu primer producto y aparece al instante en el
                    catálogo.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditing("new")}
                    className={`${ghostBtn} mt-6`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Agregar producto
                  </button>
                </div>
              ) : (
                // One row per product: photo, title, category, description, unit, price (editable,
                // saved with "Guardar cambios"), availability and edit tools. Scrolls sideways on
                // narrow screens.
                <div className="card-surface mt-8 overflow-x-auto">
                  <table className="w-full min-w-[880px] text-sm">
                    <thead>
                      <tr className="border-b border-walnut/10 text-left text-xs text-muted dark:border-white/10 dark:text-zinc-400">
                        <th scope="col" className="w-36 px-4 py-3 font-medium">
                          <span className="sr-only">Imagen</span>
                        </th>
                        <th scope="col" className="px-3 py-3 font-medium">Producto</th>
                        <th scope="col" className="px-3 py-3 font-medium">Categoría</th>
                        <th scope="col" className="px-3 py-3 font-medium">Descripción</th>
                        <th scope="col" className="px-3 py-3 font-medium">Unidad</th>
                        <th scope="col" className="px-3 py-3 text-right font-medium">Precio</th>
                        <th scope="col" className="px-3 py-3 font-medium">Disponible</th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">
                          <span className="sr-only">Acciones</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-walnut/10 dark:divide-white/10">
                      {items.map((item) => {
                        const draft = drafts[item.id];
                        const change = changes.find((c) => c.id === item.id);
                        return (
                          <tr key={item.id} className={item.available ? "" : "bg-walnut/[0.03]"}>
                            <td className="px-4 py-3">
                              <PastaImage
                                key={item.imageUrl}
                                url={item.imageUrl}
                                alt=""
                                className={`radius-thumb h-28 w-28 object-cover ${item.available ? "" : "opacity-50 grayscale"}`}
                              />
                            </td>
                            <th scope="row" className="max-w-[220px] px-3 py-3 text-left font-semibold text-walnut dark:text-white">
                              <span className="line-clamp-2">{item.title}</span>
                            </th>
                            <td className="whitespace-nowrap px-3 py-3 text-muted dark:text-zinc-400">
                              {nameOf(item.category)}
                            </td>
                            <td className="max-w-[320px] px-3 py-3 text-muted dark:text-zinc-400">
                              <span className="line-clamp-2 font-serif text-[15px]">{item.description || "—"}</span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-walnut dark:text-zinc-200">{item.unit}</td>
                            <td className="px-3 py-3 text-right">
                              <label className="inline-flex items-center gap-1.5 text-muted dark:text-zinc-400">
                                <span className="sr-only">Precio de {item.title}</span>
                                <span aria-hidden="true">$</span>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={draft ?? String(item.price)}
                                  onChange={(e) => setDrafts((d) => ({ ...d, [item.id]: e.target.value }))}
                                  aria-invalid={change ? !change.valid : undefined}
                                  className={`w-24 rounded-lg border bg-background px-2.5 py-1.5 text-right text-sm font-medium tabular-nums text-walnut focus:border-chestnut focus:outline-none dark:bg-transparent dark:text-white ${
                                    change && !change.valid
                                      ? "border-red-500"
                                      : change
                                        ? "border-chestnut"
                                        : "border-walnut/15 dark:border-white/10"
                                  }`}
                                />
                              </label>
                            </td>
                            <td className="px-3 py-3">
                              <span className="flex items-center gap-2">
                                <Switch
                                  checked={item.available}
                                  onChange={(next) => update(item.id, { available: next })}
                                  label={`${item.title} disponible para pedir`}
                                />
                                <span className="text-xs text-muted dark:text-zinc-400">
                                  {item.available ? "En stock" : "Agotado"}
                                </span>
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">
                              <button type="button" onClick={() => setEditing(item)} className={iconBtn} aria-label={`Editar ${item.title}`}>
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleting(item)}
                                className={`${iconBtn} hover:text-red-600`}
                                aria-label={`Eliminar ${item.title}`}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {changes.length > 0 && (
                <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 radius-card border border-walnut/15 bg-background/95 p-3 pl-5 shadow-lg backdrop-blur dark:border-white/10">
                  <p
                    className="text-sm text-walnut dark:text-white"
                    role="status"
                  >
                    {changes.length}{" "}
                    {changes.length === 1
                      ? "precio modificado"
                      : "precios modificados"}
                    {hasInvalid && (
                      <span className="text-red-600">
                        {" "}
                        · Revisá los precios marcados
                      </span>
                    )}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDrafts({})}
                      disabled={savingPrices}
                      className={ghostBtn}
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      onClick={savePrices}
                      disabled={hasInvalid || savingPrices}
                      className="rounded-full bg-chestnut px-5 py-2 text-sm font-medium text-white transition-all hover:bg-chestnut-hover active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
                    >
                      Guardar cambios
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        labelledBy="item-dialog-title"
      >
        <ItemForm
          key={editing === "new" ? "new" : (editing?.id ?? "closed")}
          item={editing === "new" ? null : editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <Modal
        open={importing}
        onClose={() => setImporting(false)}
        labelledBy="import-dialog-title"
      >
        <ImportForm
          onImport={async (data) => {
            await createMany(data);
            setImporting(false);
          }}
          onCancel={() => setImporting(false)}
        />
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        labelledBy="delete-dialog-title"
      >
        <div className="p-6 sm:p-8">
          <h2
            id="delete-dialog-title"
            className="text-section"
          >
            ¿Eliminar {deleting?.title}?
          </h2>
          <p className="mt-2 text-sm text-muted dark:text-zinc-400">
            Desaparece del catálogo al instante. No se puede deshacer.
          </p>
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleting(null)}
              className={ghostBtn}
            >
              Conservar producto
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-red-700 active:scale-[0.97]"
            >
              Eliminar producto
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
