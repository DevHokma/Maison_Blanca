"use client";

// Dernier filet : remplace toute l'app si même la mise en page plante. Pas de styles globaux ici,
// donc tout est en style intégré aux couleurs de la marque.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          padding: 24,
          background: "radial-gradient(120% 90% at 50% 30%, #7a1e3a, #5c0325 50%, #19120e)",
          color: "#fff8f6",
          fontFamily: "Georgia, serif",
        }}
      >
        <title>Maison Blanca</title>
        <div>
          <p style={{ margin: 0, letterSpacing: "0.6em", fontSize: 11, color: "#c9a45c", fontFamily: "system-ui, sans-serif" }}>MAISON</p>
          <p style={{ margin: "4px 0 0", fontSize: 40, fontWeight: 700, letterSpacing: "0.08em" }}>BLANCA</p>
          <h1 style={{ fontSize: 22, margin: "28px 0 8px" }}>La boutique fait une petite pause</h1>
          <p style={{ margin: 0, opacity: 0.8, fontFamily: "system-ui, sans-serif", fontSize: 15 }}>
            Vérifie ta connexion puis réessaie. Ton panier est bien gardé.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 28,
              border: 0,
              borderRadius: 999,
              padding: "14px 28px",
              background: "#c9a45c",
              color: "#19120e",
              fontWeight: 700,
              fontSize: 16,
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
