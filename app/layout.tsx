import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/store/useCart";

// Inter for the interface (headings, buttons, labels, prices); Newsreader for running text
// (descriptions, answers, the about story) via the `font-serif` utility. Both are variable fonts,
// self-hosted by next/font.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = {
  title: "Merkado",
  description:
    "Pasta fresca, salsas y quesos. Buscá en el catálogo, filtrá por categoría y pedí por WhatsApp.",
};

export const viewport: Viewport = {
  // Draw under the iPhone home indicator; the floating tab bar adds the safe-area inset itself.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdf7e7" },
    { media: "(prefers-color-scheme: dark)", color: "#1c130d" },
  ],
};

// Runs before first paint so the saved theme never flashes. Dark is the default. The key is
// versioned ("theme-v2") so choices saved before dark became the default don't carry over.
// The admin pages (/admin) are always light (see app/admin/layout.tsx).
const themeScript = `(function(){var c=document.documentElement.classList;if(location.pathname.indexOf('/admin')===0){c.add('light');return}try{var t=localStorage.getItem('theme-v2');c.add(t==='light'?'light':'dark')}catch(e){c.add('dark')}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-UY"
      className={`${inter.variable} ${newsreader.variable} h-full`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-app-bg text-label antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
