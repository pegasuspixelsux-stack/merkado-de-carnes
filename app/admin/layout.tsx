import ForceLightTheme from "@/components/admin/ForceLightTheme";

// Every admin page (login and dashboard) is always light: a white background with neutral grey
// tones (the .admin-theme palette in app/globals.css).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-theme flex min-h-full flex-1 flex-col">
      <ForceLightTheme />
      {children}
    </div>
  );
}
