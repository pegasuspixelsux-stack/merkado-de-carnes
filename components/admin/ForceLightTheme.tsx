"use client";

import { useEffect } from "react";

// Keeps the page in light mode while an admin page is open, also when arriving by in-app
// navigation (the theme script in app/layout.tsx only runs on a full page load). Leaving the
// admin restores the visitor's saved shop theme (dark by default).
export default function ForceLightTheme() {
  useEffect(() => {
    const c = document.documentElement.classList;
    c.remove("dark");
    c.add("light");
    return () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme-v2");
      } catch {
        // Storage blocked: fall back to the default.
      }
      const theme = saved === "light" ? "light" : "dark";
      c.remove("light", "dark");
      c.add(theme);
    };
  }, []);
  return null;
}
