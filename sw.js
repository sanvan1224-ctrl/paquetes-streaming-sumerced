/* Service worker de Paquetes Streaming Sumerced.
   Permite instalar la pagina como app y abrirla aunque falle el internet.
   - Pagina, estilos y datos: primero internet (para ver siempre precios y
     tendencias nuevas); si no hay conexion, la copia guardada.
   - Fotos propias, iconos y musica: la copia guardada y se refresca sola.
   Al cambiar este archivo, subir el numero de VERSION. */
const VERSION = "pss-v2"; // v2: pagina sin librerias externas, lista de precios
const BASICOS = [
  "./",
  "index.html",
  "css/estilos.css",
  "js/datos.js",
  "js/app.js",
  "js/animaciones.js",
  "manifest.webmanifest",
  "img/iconos/icono-192.png",
  "img/iconos/icono-512.png",
  "img/iconos/favicon-32.png",
  "img/qr-nequi.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASICOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function primeroInternet(req) {
  return fetch(req).then((res) => {
    if (res && res.ok) { const copia = res.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html")));
}

function primeroGuardado(req) {
  return caches.match(req).then((guardado) => {
    const red = fetch(req).then((res) => {
      if (res && res.ok) { const copia = res.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
      return res;
    }).catch(() => guardado);
    return guardado || red;
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return; // audio y video por partes: directo a internet
  const url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  const mismoSitio = url.origin === self.location.origin;
  if (req.mode === "navigate" || (mismoSitio && /\.(html|css|js|webmanifest)$/.test(url.pathname)) || (mismoSitio && url.pathname.endsWith("/"))) {
    e.respondWith(primeroInternet(req));
    return;
  }
  // Fotos de Unsplash y librerias externas van directo a internet
  // (guardarlas ocuparia mucho espacio en el celular).
  if (mismoSitio) e.respondWith(primeroGuardado(req));
});
