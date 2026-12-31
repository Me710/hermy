/* Hermy PWA — coquille hors-ligne, données toujours fraîches */
const SHELL = "hermy-shell-v28";
const ASSETS = [
  "/",
  "/index.html",
  "/styles.css?v=27",
  "/theme.js?v=27",
  "/app.js?v=27",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/avatars/hermy.jpg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

const store = (key, res) => {
  // clone() AVANT de rendre la réponse : plus tard, le corps peut être déjà consommé.
  if (res.ok) {
    const copy = res.clone();
    caches.open(SHELL).then((c) => c.put(key, copy));
  }
  return res;
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // Données et authentification : jamais en cache (sinon /auth/state périmé).
  if (/^\/(api|auth|sync)\//.test(url.pathname)) return;

  if (req.mode === "navigate") {
    // Réseau d'abord : index.html toujours frais en ligne, coquille hors ligne.
    // Rangé sous "/" : ni ?token=… ni #route ne deviennent des clés de cache.
    e.respondWith(
      fetch(req)
        .then((res) => store("/", res))
        .catch(() => caches.match("/"))
    );
    return;
  }

  // Fichiers versionnés (?v=N), icônes, avatars : cache d'abord.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => store(req, res))));
});
