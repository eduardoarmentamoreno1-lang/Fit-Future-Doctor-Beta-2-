// Guarda una copia de la app para que abra sin señal (gym).
// Abre al instante con la copia y baja la versión nueva por detrás: un cambio se ve a la SEGUNDA apertura.
// Solo toca archivos de este mismo sitio: Apps Script, videos y fuentes pasan directo.
const CACHE = "ffd-beta-v3";
const ES_PREVIEW = self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1" || self.location.hostname.endsWith(".run.app");

self.addEventListener("install", e => {
  if (!ES_PREVIEW) {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "manifest.json", "icon-192.png", "logo.svg"])).catch(() => {}));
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
  const red = fetch(url.href, { cache: "no-store", credentials: "same-origin" }).then(async r => {
    // Cloudflare quita el ".html" redirigiendo: el navegador no acepta esa respuesta tal cual
    if (r.redirected) return Response.redirect(r.url, 302);
    if (r.ok && r.type === "basic") await (await caches.open(CACHE)).put(url.origin + url.pathname, r.clone());
    return r;
  });
  e.waitUntil(red.catch(() => {}));   // la copia se renueva aunque ya hayamos respondido
  e.respondWith((async () => {
    const copia = await caches.match(e.request, { ignoreSearch: true });
    if (copia) return copia;
    try { return await red; }
    catch (_) { return (e.request.mode === "navigate" && await caches.match("./")) || Response.error(); }
  })());
});
