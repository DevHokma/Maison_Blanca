/** Chargement aux couleurs de la marque : une pièce « B » qui tourne en 3D, puis des cartes qui scintillent. */
export function BrandLoader({ label = "Un instant", cards = true }: { label?: string; cards?: boolean }) {
  return (
    <main className="px-4 pt-16" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center">
        <div className="coin-stage h-16 w-16">
          <div className="coin h-16 w-16">
            <span className="bg-wine-deep font-serif text-3xl font-bold text-gold shadow-[inset_0_0_0_3px_rgb(201_164_92/0.6)]">B</span>
            <span className="bg-wine font-serif text-[11px] font-bold tracking-[0.2em] text-ivory shadow-[inset_0_0_0_3px_rgb(201_164_92/0.6)]">
              MAISON
            </span>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-muted">
          {label}
          <span className="dot-wave text-wine" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        </p>
      </div>
      {cards && (
        <div className="mt-10 grid grid-cols-2 gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-3xl border border-outline-soft/40 bg-white">
              <div className={`shimmer bg-surface ${i % 3 === 0 ? "aspect-[3/4.4]" : "aspect-[3/3.7]"}`} />
              <div className="space-y-2 p-3">
                <div className="h-3 w-3/4 rounded-full bg-surface" />
                <div className="h-3 w-1/2 rounded-full bg-surface-high" />
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
