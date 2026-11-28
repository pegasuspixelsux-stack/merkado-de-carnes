// Dashboard staff and what each role can open.

export type StaffRole = "admin" | "manager" | "cashier" | "driver";

// Dashboard sections. Keep in sync with the tabs in components/admin/Dashboard.tsx.
export type DashboardSection = "ordering" | "orders" | "reports" | "inventory" | "users" | "settings";

export const ROLES: { id: StaffRole; label: string; description: string; sections: DashboardSection[] }[] = [
  {
    id: "admin",
    label: "Administrador",
    description: "Acceso total, incluida la gestión de usuarios.",
    sections: ["ordering", "orders", "reports", "inventory", "users", "settings"],
  },
  {
    id: "manager",
    label: "Gerente",
    description: "Pedidos, reportes, inventario y ajustes. No gestiona usuarios.",
    sections: ["ordering", "orders", "reports", "inventory", "settings"],
  },
  {
    id: "cashier",
    label: "Cajero",
    description: "Toma pedidos, los gestiona y asigna repartidores.",
    sections: ["ordering", "orders"],
  },
  {
    id: "driver",
    label: "Repartidor",
    description: "Ve solo los envíos que tiene asignados y los marca como entregados.",
    sections: ["orders"],
  },
];

export const roleInfo = (role: StaffRole) => ROLES.find((r) => r.id === role) ?? ROLES[0];
export const canOpen = (role: StaffRole, section: DashboardSection) => roleInfo(role).sections.includes(section);

export interface StaffUser {
  id: string;
  name: string;
  email: string; // the email they sign in with
  phone: string;
  role: StaffRole;
  active: boolean; // inactive users can't open the dashboard
  createdAt: string; // ISO date
}

export type NewStaffUser = Omit<StaffUser, "id" | "createdAt">;
