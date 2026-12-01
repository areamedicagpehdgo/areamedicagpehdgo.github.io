// Agenda Área médica — funciona sin señal (muestra lo último cargado) y recibe los avisos de citas.
const VERSION = "agenda-1.1.0";
const ARCHIVOS = ["./", "index.html", "supabase.js", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png",
  "fuentes/poppins-latin-300-normal.woff2", "fuentes/poppins-latin-400-normal.woff2", "fuentes/poppins-latin-500-normal.woff2", "fuentes/poppins-latin-600-normal.woff2", "fuentes/poppins-latin-700-normal.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => Promise.all(ARCHIVOS.map((a) => c.add(a).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // los datos de la agenda siempre van a internet
  // primero internet (para recibir actualizaciones de la app), si no hay señal usa la copia guardada
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(VERSION).then((k) => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { d = { title: "Cita próxima", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Cita próxima", { body: d.body || "", icon: "icono-192.png", badge: "icono-192.png", tag: d.tag, data: { url: "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => { for (const c of cs) if ("focus" in c) return c.focus(); return self.clients.openWindow("./"); }));
});
