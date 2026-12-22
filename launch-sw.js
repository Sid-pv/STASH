// Cache only public launch files. Never store user records or intercept exports.
const root = new URL('./', self.location.href).href;
const cacheName = 'stash-launch-1';
const assets = [root, root+'stash.js?startup=2', root+'splash.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url,{cache:'reload'})))));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && /^\?v=\d+$/.test(url.search)) url.search = '';
  const key = url.href === root+'index.html' ? root : url.href;
  if (!assets.includes(key)) return;
  const storage = caches.open(cacheName);
  const cached = storage.then(cache => cache.match(key)).catch(() => null);
  // Return the last successful launch immediately and refresh for next time.
  const refresh = fetch(key,{cache:'no-cache'}).then(async response => {
    if (response.ok && !response.redirected && response.status === 200) {
      const copy = response.clone();
      await storage.then(cache => cache.put(key,copy)).catch(()=>{});
    }
    return response;
  });
  event.waitUntil(refresh.catch(()=>{}));
  event.respondWith(cached.then(hit => hit || refresh));
});
