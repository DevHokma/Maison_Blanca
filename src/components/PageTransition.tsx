import { ViewTransition } from "react";

/**
 * Enveloppe d'une page de la boutique pour les transitions entre pages.
 * - Liens marqués « nav-forward » (vers une fiche) : la page tourne en 3D vers la gauche.
 * - Liens marqués « nav-back » (bouton retour) : elle tourne vers la droite.
 * - Autres navigations (onglets du bas) : l'ancienne page recule, la nouvelle monte.
 * À mettre dans chaque page.tsx (pas dans un layout : un layout ne s'en va jamais).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-in" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-out" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

export const FORWARD = ["nav-forward"];
export const BACK = ["nav-back"];
