"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { useStaff } from "@/hooks/useStaff";
import {
  ROLES,
  roleInfo,
  type NewStaffUser,
  type StaffRole,
  type StaffUser,
} from "@/types/staff";
import Modal from "./Modal";
import Switch from "./Switch";

type Editing = StaffUser | "new" | null;
type Filter = StaffRole | "all";

const primaryBtn =
  "inline-flex items-center gap-1.5 rounded-full bg-chestnut px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-chestnut-hover active:scale-[0.97]";
const ghostBtn =
  "inline-flex items-center gap-1.5 rounded-full border border-walnut/15 px-4 py-2 text-sm font-medium text-walnut transition-colors hover:border-walnut/30 dark:border-white/10 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white";
const iconBtn =
  "grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-walnut/5 hover:text-walnut dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white";
const field =
  "w-full rounded-xl border border-walnut/15 bg-background px-3.5 py-2.5 text-sm text-walnut focus:border-chestnut focus:outline-none dark:border-white/10 dark:bg-transparent dark:text-white";

const ROLE_STYLE: Record<StaffRole, string> = {
  admin: "bg-chestnut text-white",
  manager: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  cashier: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  driver: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

// The Usuarios tab: staff who can open the dashboard, each with a role (Administrador, Gerente,
// Cajero, Repartidor). Admins only. The last active administrator can't be removed, deactivated
// or given another role, so nobody gets locked out.
export default function UsersList({ currentEmail }: { currentEmail: string }) {
  const { users, create, update, remove } = useStaff();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<StaffUser | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const activeAdmins = users.filter((u) => u.role === "admin" && u.active);
  const isLastAdmin = (u: StaffUser) =>
    u.role === "admin" && u.active && activeAdmins.length === 1;
  const shown =
    filter === "all" ? users : users.filter((u) => u.role === filter);

  async function save(data: NewStaffUser) {
    if (editing && editing !== "new") {
      await update(editing.id, data);
    } else {
      // First user ever: also register whoever is signed in as an administrator, so adding
      // someone else doesn't lock them out of the dashboard.
      const me = currentEmail.trim().toLowerCase();
      if (users.length === 0 && data.email.trim().toLowerCase() !== me) {
        await create({
          name: me.split("@")[0],
          email: me,
          phone: "",
          role: "admin",
          active: true,
        });
      }
      await create(
        users.length === 0 && data.email.trim().toLowerCase() === me
          ? { ...data, role: "admin", active: true }
          : data,
      );
    }
    setEditing(null);
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-large-title text-label">
            Usuarios
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-zinc-400">
            Personal con acceso al panel. {users.length}{" "}
            {users.length === 1 ? "usuario" : "usuarios"}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className={primaryBtn}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar usuario
        </button>
      </div>

      {users.length === 0 && (
        <p className="mt-6 radius-card border border-chestnut/30 bg-chestnut/5 p-4 text-sm text-walnut dark:text-zinc-200">
          Todavía no hay usuarios, así que cualquiera que ingrese al panel es
          administrador. Al agregar el primer usuario, tu correo (
          <strong>{currentEmail}</strong>) se registra también como
          administrador y desde ese momento solo entran las personas de esta
          lista.
        </p>
      )}

      {/* What each role can do. */}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r) => (
          <li
            key={r.id}
            className="card-surface p-4"
          >
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLE[r.id]}`}
            >
              {r.label}
            </span>
            <p className="mt-2 text-sm text-muted dark:text-zinc-400">
              {r.description}
            </p>
          </li>
        ))}
      </ul>

      <div
        role="group"
        aria-label="Filtrar por rol"
        className="mt-8 flex flex-wrap gap-2"
      >
        {[
          { id: "all" as Filter, label: "Todos" },
          ...ROLES.map((r) => ({ id: r.id as Filter, label: r.label })),
        ].map((f) => {
          const n =
            f.id === "all"
              ? users.length
              : users.filter((u) => u.role === f.id).length;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                filter === f.id
                  ? "border-chestnut bg-chestnut text-white"
                  : "border-walnut/15 text-muted hover:text-walnut dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {f.label} <span className="tabular-nums opacity-75">({n})</span>
            </button>
          );
        })}
      </div>

      {shown.length > 0 && (
        <ul className="card-surface mt-4 divide-y divide-walnut/10 dark:divide-white/10">
          {shown.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-walnut/5 text-muted dark:bg-white/10 dark:text-zinc-300">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium text-walnut dark:text-white">
                  {u.name}
                  {u.email === currentEmail.trim().toLowerCase() && (
                    <span className="text-xs font-normal text-muted">
                      (vos)
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLE[u.role]}`}
                  >
                    {roleInfo(u.role).label}
                  </span>
                  {!u.active && (
                    <span className="rounded-full border border-walnut/15 px-2.5 py-0.5 text-xs text-muted dark:border-white/10">
                      Inactivo
                    </span>
                  )}
                </p>
                <p className="truncate text-sm text-muted dark:text-zinc-400">
                  {u.email}
                  {u.phone && ` · ${u.phone}`}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(u)}
                  aria-label={`Editar ${u.name}`}
                  className={iconBtn}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(u)}
                  disabled={isLastAdmin(u)}
                  title={
                    isLastAdmin(u)
                      ? "Es el único administrador activo"
                      : undefined
                  }
                  aria-label={`Eliminar ${u.name}`}
                  className={`${iconBtn} hover:text-red-600 disabled:pointer-events-none disabled:opacity-30`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        labelledBy="user-form-title"
      >
        {editing !== null && (
          <UserForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            lockAdmin={editing !== "new" && isLastAdmin(editing)}
            onCancel={() => setEditing(null)}
            onSave={save}
          />
        )}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        labelledBy="user-delete-title"
      >
        <h2
          id="user-delete-title"
          className="text-section"
        >
          ¿Eliminar a {deleting?.name}?
        </h2>
        <p className="mt-2 text-sm text-muted dark:text-zinc-400">
          Ya no va a poder entrar al panel.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className={ghostBtn}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={async () => {
              if (deleting) await remove(deleting.id);
              setDeleting(null);
            }}
            className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </Modal>
    </>
  );
}

function UserForm({
  initial,
  lockAdmin,
  onCancel,
  onSave,
}: {
  initial: StaffUser | null;
  lockAdmin: boolean; // the last active admin keeps the admin role and stays active
  onCancel: () => void;
  onSave: (data: NewStaffUser) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [role, setRole] = useState<StaffRole>(initial?.role ?? "cashier");
  const [active, setActive] = useState(initial?.active ?? true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Ingresá el nombre.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("Ingresá un correo electrónico válido.");
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        active,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2 id="user-form-title" className="text-section">
        {initial ? "Editar usuario" : "Agregar usuario"}
      </h2>
      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Nombre</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={field}
            autoComplete="off"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Correo (con el que ingresa al panel)
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
            autoComplete="off"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Teléfono <span className="font-normal text-muted">(opcional)</span>
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={field}
            autoComplete="off"
          />
        </label>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Rol</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label
                key={r.id}
                className={`flex cursor-pointer gap-2.5 rounded-xl border p-3 text-sm transition-colors ${
                  role === r.id
                    ? "border-chestnut bg-chestnut/5"
                    : "border-walnut/15 dark:border-white/10"
                } ${lockAdmin && r.id !== "admin" ? "pointer-events-none opacity-40" : ""}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.id}
                  checked={role === r.id}
                  disabled={lockAdmin && r.id !== "admin"}
                  onChange={() => setRole(r.id)}
                  className="mt-0.5 accent-chestnut"
                />
                <span>
                  <span className="block font-medium">{r.label}</span>
                  <span className="block text-xs text-muted dark:text-zinc-400">
                    {r.description}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {lockAdmin && (
            <p className="mt-2 text-xs text-muted">
              Es el único administrador activo, así que sigue siendo
              administrador.
            </p>
          )}
        </fieldset>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium">
            Activo (puede entrar al panel)
          </span>
          <Switch
            checked={active}
            onChange={setActive}
            label="Activo"
            disabled={lockAdmin}
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={ghostBtn}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} className={primaryBtn}>
          {initial ? "Guardar" : "Agregar"}
        </button>
      </div>
    </form>
  );
}
