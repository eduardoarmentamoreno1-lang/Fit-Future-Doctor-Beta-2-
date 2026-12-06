// Guarda una copia de la app para que abra sin señal (gym).
// Primero intenta la red (siempre la versión más nueva); si falla o tarda y hay copia, usa la copia.
// Solo toca archivos de este mismo sitio: Apps Script, videos y fuentes pasan directo.
const CACHE = "ffd-beta-v2";
const ES_PREVIEW = self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1" || self.location.hostname.endsWith(".run.app");

self.addEventListener("install", e => {
  if (!ES_PREVIEW) {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "index.html", "manifest.json", "icon-192.png", "logo.svg"])).catch(() => {}));
  }
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => ES_PREVIEW || k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (ES_PREVIEW) return;
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    // sin copia no se corta: con datos lentos es mejor esperar que mostrar error
    const t = ctrl && cached ? setTimeout(() => ctrl.abort(), 2500) : null;
    try {
      const r = await fetch(url.href, { cache: "no-store", credentials: "same-origin", signal: ctrl ? ctrl.signal : undefined });
      if (t) clearTimeout(t);
      if (r.ok && !r.redirected && r.type === "basic") {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
      }
      return r;
    } catch (_) {
      if (t) clearTimeout(t);
      return cached || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error());
    }
  })());
});
