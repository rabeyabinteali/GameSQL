/* SQL Quest offline shell + runtime cache for the SQL.js CDN files. */
const CACHE_VERSION = "sql-quest-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./js/challenges.js",
  "./js/sql-engine.js",
  "./js/app.js",
  "./manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith("sql-quest-") && key !== CACHE_VERSION)
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (!response || !response.ok) return response;
          const copy = response.clone();
          return caches.open(CACHE_VERSION)
            .then(cache => cache.put(request, copy))
            .then(() => response);
        }).catch(() => {
          if (request.mode === "navigate") return caches.match("./index.html");
          throw new Error("You are offline and this resource is not cached yet.");
        });
      })
    );
    return;
  }

  /* Cache CORS-enabled external dependencies, including sql.js and its WASM file. */
  if (url.hostname === "cdn.jsdelivr.net") {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (!response || !response.ok || response.type === "opaque") return response;
          const copy = response.clone();
          return caches.open(CACHE_VERSION)
            .then(cache => cache.put(request, copy))
            .then(() => response);
        });
      })
    );
  }
});
