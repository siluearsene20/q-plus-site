import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { ScrollytellingProvider } from "@/components/experience/ScrollytellingProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { OrderProvider } from "@/components/shop/Order";
import { brand } from "@/lib/brand";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: { default: "Q+ — Elevate your style · Polos, chemises, t-shirts, tricots", template: "%s — Q+" },
  description: "Q+, maison de polos, chemises, t-shirts et tricots. Smart casual premium, élégance contemporaine. Elevate your style.",
  openGraph: {
    type: "website",
    siteName: "Q+",
    locale: "fr_FR",
    images: [{ url: "/media/hero-poster.jpg", width: 1920, height: 1080, alt: "Le label brodé Q+" }],
  },
  icons: { icon: "/brand/mark.png" },
};

export const viewport: Viewport = { themeColor: "#0c0c0c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <noscript>
          <style>{`[data-beat]{opacity:1!important;position:relative!important}`}</style>
        </noscript>
        <a href="#contenu" className="sr-only-focusable label fixed left-4 top-4 z-[60] bg-gold px-4 py-3 text-noir">
          Aller au contenu
        </a>
        <ScrollytellingProvider>
          <OrderProvider>
            <Header />
            <main id="contenu">{children}</main>
            <Footer />
          </OrderProvider>
        </ScrollytellingProvider>
      </body>
    </html>
  );
}
