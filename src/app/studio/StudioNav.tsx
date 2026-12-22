"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ExternalLink, LayoutDashboard, Settings, Shirt } from "lucide-react";

const ITEMS = [
  { href: "/studio", label: "Tableau", icon: LayoutDashboard, match: (p: string) => p === "/studio" },
  { href: "/studio/tenues", label: "Tenues", icon: Shirt, match: (p: string) => p.startsWith("/studio/tenues") },
  { href: "/studio/reglages", label: "Réglages", icon: Settings, match: (p: string) => p === "/studio/reglages" },
];

/** Barre du bas du Studio : sur les écrans principaux (pas sur la connexion ni les formulaires). */
export function StudioNav() {
  const pathname = usePathname();
  const show = ITEMS.some((i) => i.href === pathname);
  if (!show) return null;

  return (
    <nav
      aria-label="Navigation Studio"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-studio-line/60 bg-studio/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${active ? "text-studio-text" : "text-studio-muted"}`}
            >
              {active && (
                <motion.span layoutId="studio-nav" className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-studio-accent" />
              )}
              <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
              {label}
            </Link>
          );
        })}
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-studio-muted"
        >
          <ExternalLink size={21} strokeWidth={1.8} />
          Boutique
        </a>
      </div>
    </nav>
  );
}
