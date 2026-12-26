// The same script is loaded by all catalog, exercise and test pages.
const base = new URL('./', import.meta.url);
const versionURL = new URL('pwa-version.json', base);
const serviceWorker = navigator.serviceWorker;

if (serviceWorker && window.isSecureContext) {
  let checking = false;
  let pendingReload = false;
  let reloading = false;
  let lastCheck = 0;
  let registration;
  let warmScheduled=false;
  const isCatalog=location.pathname===base.pathname||location.pathname===base.pathname+'index.html';
  function warmCatalogScene(){
    if(!isCatalog||warmScheduled||!serviceWorker.controller||document.visibilityState==='hidden')return;
    if(navigator.connection?.saveData)return;
    warmScheduled=true;
    const run=()=>{
      if(reloading||document.visibilityState==='hidden'){warmScheduled=false;return;}
      serviceWorker.controller?.postMessage({type:'PREWARM_HYBRID'});
      import('./catalog-warm.js').then(async m=>{await m.prepareCatalogRig('lat-pulldown-wide');if(document.visibilityState==='visible'&&!reloading)await m.prepareCatalogRig('seated-hammer-curl');}).catch(()=>{});
    };
    if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:3500});
    else setTimeout(run,1200);
  }

  const reloadWhenVisible = () => {
    if (!pendingReload || reloading || document.visibilityState === 'hidden') return;
    reloading = true;
    window.location.reload();
  };

  serviceWorker.addEventListener('controllerchange', () => {
    // Includes first installation, ensuring the old document is replaced once.
    pendingReload = true;
    reloadWhenVisible();
  });

  async function check(force = false) {
    if (checking || reloading || !navigator.onLine || document.visibilityState === 'hidden') return;
    if (!force && Date.now() - lastCheck < 1500) return;
    checking = true;
    lastCheck = Date.now();
    try {
      // GitHub Pages serves max-age=600; a unique URL avoids a stale CDN entry.
      const probe = new URL(versionURL);
      probe.searchParams.set('check', String(Date.now()));
      const response = await fetch(probe, { cache: 'no-store' });
      if (!response.ok) throw new Error('Release unavailable');
      const { version } = await response.json();
      if (!/^[a-f0-9]{16}$/.test(version)) throw new Error('Invalid release');
      const workerURL = new URL('sw.js', base);
      workerURL.searchParams.set('v', version);
      registration = await serviceWorker.register(workerURL.href, {
        scope: base.href,
        updateViaCache: 'none',
      });
      // If the current registration is already activated, the normal controller
      // change event above handles updates. Recheck even for the same URL.
      if (registration.active && !registration.installing && !registration.waiting) {
        await registration.update();
        warmCatalogScene();
      }
    } catch (error) {
      // Offline/temporary deployment failure must not stop existing exercises.
      console.debug('STS Gym update check:', error.message);
    } finally {
      checking = false;
    }
  }

  window.addEventListener('pageshow', () => check());
  window.addEventListener('focus', () => check());
  window.addEventListener('online', () => check(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      reloadWhenVisible();
      check();
    }
  });
  // When the catalog is left on screen, discover new releases without interrupting
  // an exercise in progress. Every other page checks when opened or resumed.
  if (location.pathname === base.pathname || location.pathname === base.pathname + 'index.html') {
    setInterval(() => check(), 60_000);
  }
  check(true);
}
