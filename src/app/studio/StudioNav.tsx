"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ClipboardList, Shirt, SlidersHorizontal, Store } from "lucide-react";

const ITEMS = [
  { href: "/studio", label: "Tableau", icon: ClipboardList, match: (p: string) => p === "/studio" },
  { href: "/studio/tenues", label: "Tenues", icon: Shirt, match: (p: string) => p.startsWith("/studio/tenues") },
  { href: "/studio/reglages", label: "Réglages", icon: SlidersHorizontal, match: (p: string) => p === "/studio/reglages" },
];

/** Barre du bas du Studio : sur les écrans principaux (pas sur la connexion ni les formulaires). */
export function StudioNav() {
  const pathname = usePathname();
  const show = ITEMS.some((i) => i.href === pathname);
  if (!show) return null;

  return (
    <nav
      aria-label="Navigation Studio"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-studio-line bg-studio-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_-16px_rgba(0,0,0,0.25)] backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-xs ${active ? "font-bold text-studio-text" : "font-medium text-studio-muted"}`}
            >
              {active && (
                <motion.span layoutId="studio-nav" className="absolute inset-x-7 top-0 h-[3px] rounded-b-full bg-studio-accent" />
              )}
              <Icon size={24} strokeWidth={active ? 1.9 : 1.4} />
              {label}
            </Link>
          );
        })}
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex flex-col items-center gap-1 pb-2 pt-2.5 text-xs font-medium text-studio-muted"
        >
          <Store size={24} strokeWidth={1.4} />
          Boutique
        </a>
      </div>
    </nav>
  );
}
