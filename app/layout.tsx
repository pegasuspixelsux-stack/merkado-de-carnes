import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/store/useCart";

// The app uses the system font stack (SF Pro on Apple devices), set in globals.css.

export const metadata: Metadata = {
  title: "Merkado",
  description:
    "Pasta fresca, salsas y quesos. Buscá en el catálogo, filtrá por categoría y pedí por WhatsApp.",
};

export const viewport: Viewport = {
  // Draw under the iPhone home indicator; the floating tab bar adds the safe-area inset itself.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#1c130d" },
  ],
};

// Runs before first paint so the saved theme never flashes. Dark is the default. The key is
// versioned ("theme-v2") so choices saved before dark became the default don't carry over.
const themeScript = `(function(){try{var t=localStorage.getItem('theme-v2');document.documentElement.classList.add(t==='light'?'light':'dark')}catch(e){document.documentElement.classList.add('dark')}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-UY"
      className="h-full"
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
