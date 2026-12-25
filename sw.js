// A distinct worker URL per release also bypasses GitHub Pages' CDN TTL.
const scope = new URL(self.registration.scope);
const release = new URL(self.location.href).searchParams.get('v') || 'initial';
const prefix = 'sts-gym:' + scope.pathname + ':';
const cacheName = prefix + release;
const shell = new URL('./', scope);
const inScope = url => url.origin === scope.origin && url.pathname.startsWith(scope.pathname);

self.addEventListener('install', event => {
  // Don't activate an incompletely deployed release: only the small shell is
  // required, so installation never depends on large 3D images or an external CDN.
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const freshShell = new URL(shell);
    freshShell.searchParams.set('__sts_release', release);
    const response = await fetch(freshShell, { cache: 'no-store' });
    if (!response.ok) throw new Error('App shell unavailable');
    await cache.put(shell.href, response);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Retain previous caches for offline visited pages; prune only older STS
    // versions after at least two releases, never another app's caches.
    const keys = (await caches.keys()).filter(key => key.startsWith(prefix));
    const previous = keys.filter(key => key !== cacheName).at(-1);
    await Promise.all(keys.filter(key => key !== cacheName && key !== previous).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cachedResponse(key) {
  const keys = (await caches.keys()).filter(k => k.startsWith(prefix)).reverse();
  const order = [cacheName, ...keys.filter(k => k !== cacheName)];
  for (const name of order) {
    const cache = await caches.open(name);
    const response = await cache.match(key);
    if (response) return response;
  }
}

async function networkFirst(request) {
  const original = new URL(request.url);
  const navigation = request.mode === 'navigate';
  const networkURL = new URL(original);
  // A new release always accesses a fresh CDN cache key. Navigations use a fresh
  // key each time, so even changes made without rebuilding the version manifest
  // show on next online navigation.
  networkURL.searchParams.set('__sts_release', navigation ? String(Date.now()) : release);
  const key = new URL(original);
  // Ignore only our own internal revision query, preserve actual app parameters.
  key.searchParams.delete('__sts_release');
  try {
    const response = await fetch(networkURL.href, {
      method: 'GET', cache: 'no-store', credentials: request.credentials,
      redirect: 'follow',
    });
    if (response.ok && response.type !== 'opaque') {
      try {
        const cache = await caches.open(cacheName);
        await cache.put(key.href, response.clone());
      } catch (_) {
        // A cache/storage quota problem must not block online operation.
      }
    }
    // Never hide a real 404 by returning an outdated page.
    if (response.status < 500) return response;
    const fallback = await cachedResponse(key.href);
    return fallback || response;
  } catch (error) {
    const fallback = await cachedResponse(key.href);
    if (fallback) return fallback;
    if (navigation) {
      return new Response('Нет сети. Откройте приложение после восстановления соединения.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (!inScope(url)) return;
  if (url.pathname === new URL('pwa-version.json', scope).pathname) {
    // Do not allow the update probe to be answered from offline caches.
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  event.respondWith(networkFirst(request));
});
