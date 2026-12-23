/* Vectores Estatal PWA v3.22 */
var CACHE = 'vectores-estatal-v3.22';
var SHELL = ['./', 'index.html', 'datos.js', 'manifest.webmanifest',
             'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(SHELL);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin)
    return; /* Drive, clima y tiles van directo a la red */
  /* v3.19: caché primero y actualización en fondo. Antes era red
     primero: cada apertura en iPhone re-bajaba el index completo
     (~5 MB) antes de mostrar nada («se tarda en cargar»). Ahora
     abre al instante desde caché y la versión nueva entra en la
     siguiente apertura. */
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (cache) {
      var red = fetch(e.request).then(function (r) {
        var copia = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        return r;
      });
      return cache || red.catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (lista) {
    if (lista.length) return lista[0].focus();
    return clients.openWindow('./');
  }));
});
