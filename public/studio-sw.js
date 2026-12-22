// Service worker de l'app « BLANCA Studio » (portée /studio).
// Rien n'est mis en cache : les commandes doivent toujours être à jour.
// Seul rôle : afficher un écran clair quand il n'y a pas de réseau.

const OFFLINE_HTML = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Pas de connexion · BLANCA Studio</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f7f6;color:#111111;font-family:system-ui,sans-serif;text-align:center;padding:24px}
h1{font-family:Georgia,serif;font-size:26px;margin:0 0 8px}p{color:#dbc0c4;margin:0 0 24px}
button{background:#111111;color:#ffffff;border:0;border-radius:999px;padding:14px 28px;font-weight:700;font-size:16px}</style></head>
<body><div><h1>Pas de connexion</h1><p>Vérifie ton internet, puis réessaie.</p>
<button onclick="location.reload()">Réessayer</button></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
  );
});
