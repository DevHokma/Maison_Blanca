import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { StudioNav } from "./StudioNav";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s · BLANCA Studio" },
  robots: { index: false, follow: false },
  // App installable « BLANCA Studio » (portée /studio), distincte de la boutique.
  manifest: "/studio.webmanifest",
  applicationName: "BLANCA Studio",
  appleWebApp: { capable: true, title: "BLANCA Studio", statusBarStyle: "black" },
  icons: { icon: "/studio-icons/blanca-studio-clair-192.png", apple: "/studio-icons/blanca-studio-clair-apple-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#f7f7f6",
};

// Espace vendeuse : mode sombre « Dark Espresso Studio », sans la navigation de la boutique.
export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return (
    <div className="min-h-dvh bg-studio text-studio-text">
      <div className="mx-auto min-h-dvh max-w-md">{children}</div>
      {/* Lit l'URL : inconnue au pré-rendu des pages dynamiques. */}
      <Suspense fallback={null}>
        <StudioNav />
      </Suspense>
    </div>
  );
}
