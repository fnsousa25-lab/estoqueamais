// A+ Estoque: service worker simples.
// Páginas e arquivos do próprio site: tenta a internet primeiro e guarda uma cópia para abrir mesmo se a conexão cair.
// Os dados (Firebase) nunca passam por aqui: continuam sempre ao vivo.
const CACHE = 'a-estoque-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/googleapis\.com|firebaseio\.com|gstatic\.com\/firebasejs|identitytoolkit|securetoken/.test(url.host + url.pathname)) return;
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./') : undefined)))
  );
});
