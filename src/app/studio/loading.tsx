export default function Loading() {
  return (
    <main className="min-h-dvh bg-studio px-4 pt-14" aria-busy="true">
      <div className="flex flex-col items-center">
        <div className="coin-stage h-14 w-14">
          <div className="coin h-14 w-14">
            <span className="bg-studio-accent font-serif text-2xl font-bold text-studio-on-accent">B</span>
            <span className="bg-studio-text text-[9px] font-bold tracking-[0.2em] text-studio-on-accent">STUDIO</span>
          </div>
        </div>
      </div>
      <div className="mt-10 space-y-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="shimmer h-24 rounded-2xl border border-studio-line bg-studio-high" />
        ))}
      </div>
    </main>
  );
}
