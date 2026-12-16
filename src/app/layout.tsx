import type { Metadata, Viewport } from "next";
import { Playfair_Display, Raleway, Spline_Sans_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import { BottomNav, FlyLayer } from "@/components/ui";
import { Splash } from "@/components/Splash";
import "./globals.css";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["500", "600", "700"] });
const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin"] });
const mono = Spline_Sans_Mono({ variable: "--font-spline-mono", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: { default: "BLANCA Collection · Pour toutes", template: "%s · BLANCA Collection" },
  description:
    "Combinaisons, robes longues et ensembles en wax, bogolan et tie-dye, du S au 4XL. Vus en live sur TikTok, commandés sur WhatsApp.",
  applicationName: "BLANCA Collection",
};

export const viewport: Viewport = {
  themeColor: "#5c0325",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${playfair.variable} ${raleway.variable} ${mono.variable} antialiased`}>
      <body className="min-h-dvh">
        <Providers>
          <Splash />
          <div className="mx-auto min-h-dvh max-w-md bg-ivory shadow-[0_0_80px_-30px_rgba(34,26,22,0.25)]">{children}</div>
          <BottomNav />
          <FlyLayer />
        </Providers>
      </body>
    </html>
  );
}
