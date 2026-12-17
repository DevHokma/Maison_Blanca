import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s · BLANCA Studio" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#19120e",
};

// Espace vendeuse : mode sombre « Dark Espresso Studio », sans la navigation de la boutique.
export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return (
    <div className="min-h-dvh bg-studio text-studio-text">
      <div className="mx-auto min-h-dvh max-w-md">{children}</div>
    </div>
  );
}
