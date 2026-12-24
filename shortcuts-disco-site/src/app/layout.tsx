import React from "react";
import localFont from "next/font/local";
import "@/app/globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { cn } from "@/lib/utils";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth/auth-provider";

/**
 * Font configuration for the application
 */
const fontSans = localFont({
  src: "../assets/fonts/Geist-latin.woff2",
  weight: "100 900",
  variable: "--font-geist-sans",
});
const fontMono = localFont({
  src: "../assets/fonts/GeistMono-latin.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  preload: false,
});
const fontDisplay = localFont({
  src: "../assets/fonts/NationalPark-latin.woff2",
  weight: "200 800",
  variable: "--font-national-park",
});
/**
 * Only the key symbols, such as ⌘ and ↩. The other fonts lack most of them, and
 * then every device picks its own: iPhones draw ↩ as an emoji.
 */
const fontKeySymbols = localFont({
  src: "../assets/fonts/KeySymbols.woff2",
  weight: "100 900",
  variable: "--font-key-symbols",
  display: "block",
  adjustFontFallback: false,
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#160a1c" },
  ],
};

/**
 * Metadata for the application
 */
export const metadata: Metadata = {
  title: {
    template: "%s | Hotkys",
    default: "Hotkys",
  },
  description:
    "Free, searchable keyboard shortcut cheat sheets for popular macOS, Windows, and Linux apps: productivity tools, design apps, and dev software.",
  metadataBase: new URL("https://hotkys.com"),
  openGraph: {
    type: "website",
    siteName: "Hotkys",
  },
  twitter: {
    card: "summary_large_image",
  },
};

/**
 * Root layout component for the application
 * Provides the basic structure for all pages including header, main content area, and footer
 */
const RootLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "flex flex-col min-h-dvh bg-background text-foreground font-sans antialiased",
          fontSans.variable,
          fontMono.variable,
          fontDisplay.variable,
          fontKeySymbols.variable,
        )}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <Header />

            <main id="main-content" className="flex-1 px-5 py-8 md:py-10">
              {children}
            </main>

            <Footer />
          </AuthProvider>
        </ThemeProvider>
        <GoogleAnalytics gaId="G-RKBKYV49KC" />
      </body>
    </html>
  );
};

export default RootLayout;
