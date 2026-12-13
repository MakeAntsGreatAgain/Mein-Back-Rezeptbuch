/* Service-Worker: legt die App-Dateien beim ersten Besuch als Kopie ab,
   damit das Rezeptbuch auch ohne Netz startet. Nur eigene (same-origin)
   GET-Anfragen werden bearbeitet; alles andere läuft unverändert.
   Bei Änderungen an den App-Dateien die CACHE-Version hochzählen
   (z. B. "rezeptbuch-v2"), damit alte Kopien verworfen werden. */
var CACHE = "rezeptbuch-v12";
var APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;                 /* erst aus dem Cache */
      return fetch(req).then(function (res) {
        var kopie = res.clone();           /* neue Kopie für den Cache */
        caches.open(CACHE).then(function (c) { c.put(req, kopie); });
        return res;
      }).catch(function () {
        return caches.match("./index.html");  /* ohne Netz: App-Kopfseite */
      });
    })
  );
});