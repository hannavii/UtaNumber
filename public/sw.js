// Never cache an authenticated document, API response or search term.
const cacheName = "uta-offline-v1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches.open(cacheName).then((cache) => cache.add("/offline.html")),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (
    req.method === "GET" &&
    req.mode === "navigate" &&
    new URL(req.url).origin === self.location.origin
  ) {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
  }
});
