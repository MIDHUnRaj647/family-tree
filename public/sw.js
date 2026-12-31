const key = 'kinfolk-shell-v28';
const shell = ['/', '/theme.js', '/app.js', '/gsap.min.js', '/styles.css', '/app.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png'];
const isChunk = pathname => /^\/chunk-[A-Za-z0-9_-]+\.js$/.test(pathname);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(key).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(name => name.startsWith('kinfolk-shell-') && name !== key).map(name => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (isChunk(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then(hit => hit || fetch(event.request).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(key).then(cache => cache.put(event.request, copy));
        }
        return res;
      }))
    );
    return;
  }
  if (!shell.includes(url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request, { ignoreSearch: true })));
});
