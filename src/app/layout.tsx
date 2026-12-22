import type { Metadata, Viewport } from "next";
import { Playfair_Display, Raleway, Spline_Sans_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import { SHOP_NAME, SHOP_SLOGAN, SITE_URL } from "@/lib/shop-info";
import "./globals.css";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["500", "600", "700"] });
const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin"] });
const mono = Spline_Sans_Mono({ variable: "--font-spline-mono", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SHOP_NAME} · ${SHOP_SLOGAN}`, template: `%s · ${SHOP_NAME}` },
  description:
    "Combinaisons, robes longues et ensembles en wax, bogolan et tie-dye, du S au 4XL. Vus en live sur TikTok, commandés sur WhatsApp.",
  applicationName: SHOP_NAME,
  // Aperçu des liens partagés (l'image vient de opengraph-image.tsx)
  openGraph: { type: "website", siteName: SHOP_NAME, locale: "fr_CI", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#5c0325",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Coquille commune à la boutique (groupe « (boutique) ») et au Studio (/studio).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${playfair.variable} ${raleway.variable} ${mono.variable} antialiased`}>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
