const CACHE_NAME = "altamira-fs-cache-v9";
const ARCHIVOS_BASE = [
  "/",
  "/index.html",
  "/manifest.json",
  "/escudo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(ARCHIVOS_BASE.map(ruta=>new Request(ruta,{cache:"reload"})));
        const pagina = await cache.match("/index.html");
        const html = await pagina.text();
        const recursos = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"'?#]+\.(?:js|css))["']/g)];
        await cache.addAll([...new Set(recursos.map(coincidencia => coincidencia[1]))]);
      })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("altamira-fs-cache-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/api") return;

  const esArchivoEstatico =
    (url.pathname.startsWith("/assets/") &&
      ["script", "style", "font", "image"].includes(request.destination)) ||
    url.pathname === "/manifest.json" ||
    url.pathname === "/escudo.png";

  if (esArchivoEstatico) {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache=>cache.match(request)).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const copia = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copia));
          }
          return response;
        });
      })
    );
    return;
  }

  if (request.mode !== "navigate") return;

  event.respondWith(
    fetch(request, { cache: "no-store" })
      .then(async (response) => {
        if (response && response.status === 200 && !response.redirected &&
            (url.pathname === "/" || url.pathname === "/index.html") && !url.search &&
            (response.headers.get("content-type") || "").includes("text/html")) {
          const copia = response.clone();
          await caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copia));
        }
        return response;
      })
      .catch(async () => (await caches.open(CACHE_NAME).then(cache=>cache.match(request))) ||
        (request.mode === "navigate" && await caches.open(CACHE_NAME).then(cache=>cache.match("/index.html"))) ||
        Response.error())
  );
});
