import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BACK, PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Guide des tailles" };

// Mesures indicatives : à valider avec la cliente.
const ROWS = [
  ["S", "84–88", "66–70", "90–94"],
  ["M", "88–92", "70–74", "94–98"],
  ["L", "92–98", "74–80", "98–104"],
  ["XL", "98–104", "80–86", "104–110"],
  ["2XL", "104–112", "86–94", "110–118"],
  ["3XL", "112–120", "94–102", "118–126"],
  ["4XL", "120–128", "102–110", "126–134"],
];

export default function Page() {
  return (
    <PageTransition>
      <main className="px-4 pb-16">
        <header className="flex items-center gap-3 py-3">
          <Link href="/" transitionTypes={BACK} aria-label="Retour" className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-serif text-2xl font-semibold">Guide des tailles</h1>
        </header>
        <p className="mt-2 text-sm text-muted">Mesures du corps en centimètres. Entre deux tailles ? Prends la plus grande, nos coupes sont fluides.</p>
        <div className="mt-5 overflow-hidden rounded-2xl border border-outline-soft/60 bg-white">
          <table className="tabular w-full text-sm">
            <thead className="bg-wine-deep text-white">
              <tr>
                {["Taille", "Poitrine", "Taille", "Hanches"].map((h, i) => (
                  <th key={i} className="px-3 py-3 text-left font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r[0]} className="border-t border-outline-soft/40 even:bg-surface-low">
                  {r.map((c, i) => (
                    <td key={i} className={`px-3 py-3 ${i === 0 ? "font-mono font-semibold text-wine" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">Un doute ? Écris-nous sur WhatsApp avec tes mesures, on te conseille.</p>
      </main>
    </PageTransition>
  );
}
