import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-8 text-center">
      <div>
        <p className="font-mono text-sm font-semibold text-wine">404</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold">Cette tenue n&apos;est plus là</h1>
        <p className="mt-2 text-sm text-muted">Elle a peut-être été vendue pendant le live.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-wine-deep px-6 py-3.5 font-bold text-white">
          Voir la boutique
        </Link>
      </div>
    </main>
  );
}
