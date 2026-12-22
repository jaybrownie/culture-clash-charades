/* Culture Clash service worker — release 0.2.5.
 * A new release is pre-cached before activation. Running games are not interrupted:
 * the page requests SKIP_WAITING when it is safe to reload.
 */
const CACHE = "culture-clash-v0.2.5";
const APP_SHELL = [
  "./", "./index.html", "./styles.css", "./app.js",
  "./expansion.js", "./cards.js", "./icon.svg", "./manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      // Explicit reload prevents HTTP cache from serving stale assets during a release.
      await cache.addAll(APP_SHELL.map(url => new Request(url, {cache: "reload"})));
    })
  );
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("culture-clash-") && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Update checks are handled by the browser's SW registration, not this fetch handler.
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && url.pathname.startsWith(new URL(self.registration.scope).pathname)) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
      }
      return response;
    } catch (error) {
      if (request.mode === "navigate") {
        return (await caches.match("./index.html")) || Response.error();
      }
      return Response.error();
    }
  })());
});

