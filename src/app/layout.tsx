import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Providers } from "@/components/Providers";
import { SHOP_NAME, SHOP_SLOGAN, SITE_URL } from "@/lib/shop-info";
import "./globals.css";

// Une seule famille, Archivo : large et grasse pour la marque et les titres, normale pour le texte.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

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
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Coquille commune à la boutique (groupe « (boutique) ») et au Studio (/studio).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${archivo.variable} antialiased`}>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
