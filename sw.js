// Raummaß – offline: App-Dateien und Bibliotheken zwischenspeichern
const C = 'raummass-2026-12-05.1500';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // App selbst: zuerst Netz (immer neueste Version), sonst Cache
  if (u.origin === location.origin && u.search) { e.respondWith(fetch(e.request).catch(() => caches.match('./index.html'))); return; }   // Update-Prüfung: nie zwischenspeichern
  if (u.origin === location.origin) { e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))); return; }
  // Bibliotheken (jsPDF, three.js, pdf.js) von cdnjs: Cache zuerst
  if (u.hostname === 'cdnjs.cloudflare.com') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); return res; })));
});
