import type { Metadata, Viewport } from "next";
import { Alegreya, Nunito } from "next/font/google";
import "./globals.css";

// Self-hosted at build time by next/font: no requests to Google at runtime.
// "Meja Keluarga": a warm calligraphic serif for headings, a rounded sans for everything else.
const alegreya = Alegreya({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

const nunito = Nunito({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: { default: "Rantang", template: "%s · Rantang" },
  description: "Masak apa sekarang? Teman masak harian keluarga dengan si kecil.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: ["/favicon.svg"],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { title: "Rantang", capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FBF7F0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // suppressHydrationWarning covers only <html>'s own attributes, which browsers and extensions
  // sometimes add before React hydrates (e.g. `__gcrremoteframetoken`); mismatches below it still show.
  return (
    <html lang="id" className={`${alegreya.variable} ${nunito.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
