// Only the public connection notice is stored. Never cache student pages or authentication.
const cacheName = "pontogeo-offline-v1";
const notice = "/assets/app/offline.html";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const response = await fetch(notice, { redirect: "error" });
      if (
        response.ok &&
        (await response.clone().text()).includes('id="pg-offline"')
      ) {
        await (await caches.open(cacheName)).put(notice, response);
      }
    })(),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (
    r.method !== "GET" ||
    r.mode !== "navigate" ||
    u.origin !== location.origin ||
    u.pathname.startsWith("/auth/")
  )
    return;
  e.respondWith(
    fetch(r).catch(
      async () => (await caches.match(notice)) || Response.error(),
    ),
  );
});
