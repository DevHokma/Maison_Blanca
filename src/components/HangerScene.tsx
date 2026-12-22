/**
 * Décor des pages d'erreur : un cintre vide qui se balance en 3D, et un morceau de wax qui flotte
 * (« la tenue s'est envolée »). CSS seulement.
 */
export function HangerScene() {
  return (
    <div className="hanger-stage relative mx-auto h-48 w-64" aria-hidden>
      <div className="absolute left-1/2 top-0 h-2 w-40 -translate-x-1/2 rounded-full bg-espresso/80" />
      <div className="hanger-swing absolute left-1/2 top-1 -ml-[70px] w-[140px]">
        <svg viewBox="0 0 140 90" className="w-full drop-shadow-[0_12px_14px_rgb(34_26_22/0.25)]">
          <path d="M70 4 a9 9 0 1 1 -9 9" fill="none" stroke="#c9a45c" strokeWidth="4" strokeLinecap="round" />
          <path d="M70 22 L8 70 Q4 74 10 76 L130 76 Q136 74 132 70 Z" fill="none" stroke="#5c0325" strokeWidth="5" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="cloth-fly absolute right-2 top-16 h-16 w-12 rounded-xl sp-wax-1 shadow-xl" />
    </div>
  );
}
