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


const localWarmPaths=[
  'catalog-warm.js','catalog-hybrid.js','catalog-grip.js','attachment-motion.js','cable-attachments.js','test/compare.js','test/compare.css','test/orbit.js','test/grip-constraint.js','test/hybrid-assets.js','test/rig-cache.js','test/rig-key.js',
  'test/myosim-data.json','test/hybrid-poses.json','test/hybrid-wide.webp','test/hybrid-medium.webp','test/hybrid-underhand.webp',
  'models/lat-pulldown-poses.json','models/lat-pulldown.glb','ecorche.js','physics.js','curl-physics.js','exercises.js','exercise-muscles.js',
  'lat-pulldown.js','lat-pulldown-exercises.js','cable-accessory.js','cable-exercises.js','dumbbell-variants.js','standing-dumbbells.js'
];
const localWarm=new Set(localWarmPaths.map(path=>new URL(path,scope).pathname));
const threeCDN='https://cdn.jsdelivr.net/npm/three@0.180.0/';
const anatomyCDN='https://cdn.jsdelivr.net/gh/Charleeh/ecorche@320805e06aee51e2e6f6b22533eb2a59d43f2d4d/model/ecorche.meshopt.glb';
const pinnedCDN=url=>url.href===anatomyCDN||url.href.startsWith(threeCDN);
const externalWarm=[anatomyCDN,...['build/three.module.js','build/three.core.js','examples/jsm/loaders/GLTFLoader.js',
 'examples/jsm/libs/meshopt_decoder.module.js','examples/jsm/utils/BufferGeometryUtils.js'].map(path=>threeCDN+path)];
const inflight=new Map();
async function warmAsset(url){
  const key=url.href;
  // Only immutable pinned external URLs may reuse a previous release cache.
  if(inflight.has(key))return (await inflight.get(key)).clone();
  const promise=(async()=>{
    let cache;try{cache=await caches.open(cacheName);}catch(_){}
    const cached=cache?await cache.match(key):null;if(cached)return cached;
    if(pinnedCDN(url)){
      const old=await cachedResponse(key);if(old){try{await cache?.put(key,old.clone())}catch(_){}return old;}
    }
    const networkURL=new URL(url);
    if(inScope(url))networkURL.searchParams.set('__sts_release',release);
    const response=await fetch(networkURL.href,{cache:'no-store',mode:'cors',credentials:inScope(url)?'same-origin':'omit'});
    if(response.ok&&response.type!=='opaque'){try{await cache?.put(key,response.clone())}catch(_){}}
    return response;
  })();
  inflight.set(key,promise);
  try{return (await promise).clone()}finally{if(inflight.get(key)===promise)inflight.delete(key)}
}
let warmInProgress;
function prewarm(){
  if(!warmInProgress)warmInProgress=(async()=>{
    const urls=[...localWarmPaths.map(p=>new URL(p,scope)),...externalWarm.map(p=>new URL(p))];
    // Limit parallel transfers; never block activation of the PWA or navigation.
    for(let i=0;i<urls.length;i+=4)await Promise.allSettled(urls.slice(i,i+4).map(warmAsset));
  })().finally(()=>{warmInProgress=null});
  return warmInProgress;
}
self.addEventListener('message',event=>{
  if(event.data?.type!=='PREWARM_HYBRID'||!event.source?.url||!inScope(new URL(event.source.url)))return;
  event.waitUntil(prewarm());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if(pinnedCDN(url)){event.respondWith(warmAsset(url).catch(()=>fetch(request)));return;}
  if (!inScope(url)) return;
  if(request.mode!=='navigate'&&(localWarm.has(url.pathname)||url.pathname.startsWith(new URL('models/myosim/',scope).pathname))){event.respondWith(warmAsset(url).catch(()=>networkFirst(request)));return;}
  if (url.pathname === new URL('pwa-version.json', scope).pathname) {
    // Do not allow the update probe to be answered from offline caches.
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  event.respondWith(networkFirst(request));
});
