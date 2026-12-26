import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => readFile(resolve(root,p),'utf8');
const {version} = JSON.parse(await read('pwa-version.json'));
assert.match(version,/^[a-f0-9]{16}$/);
const base = 'https://example.test/gym/';
const manifest = JSON.parse(await read('manifest.webmanifest'));
assert.equal(new URL(manifest.start_url,base).href,base);
assert.equal(new URL(manifest.scope,base).href,base);
for (const icon of manifest.icons) await readFile(resolve(root,icon.src));
let count = 0;
async function walk(dir='') {
  for (const entry of await readdir(resolve(root,dir),{withFileTypes:true})) {
    if (entry.name.startsWith('.') || ['tools','docs','node_modules'].includes(entry.name)) continue;
    const path = dir + entry.name;
    if (entry.isDirectory()) await walk(path+'/');
    else if (entry.name==='index.html') {
      const html=await read(path);
      for (const [pattern,expected] of [
        [/<script type="module" src="([^"]*pwa\.js)"/,'pwa.js'],
        [/<link rel="manifest" href="([^"]+)"/,'manifest.webmanifest'],
        [/<link rel="apple-touch-icon" href="([^"]+)"/,'icons/apple-touch-icon.png'],
      ]) {
        const match=html.match(pattern);
        assert(match,path+' missing '+expected);
        assert.equal(resolve(root,dirname(path),match[1]),resolve(root,expected),path);
      }
      count++;
    }
  }
}
await walk();
assert.equal(count,134);
// Simulate service worker lifecycle, with multiple applications sharing CacheStorage.
const events={}, cacheMap=new Map(), requested=[];
let offline=false, responseStatus=200, claimed=0, skipped=0;
const keyOf = key => typeof key==='string'?key:key.url;
const caches={
  async keys(){return [...cacheMap.keys()]},
  async open(name) {
    if (!cacheMap.has(name)) cacheMap.set(name,new Map());
    const cache=cacheMap.get(name);
    return { async put(key,value){cache.set(keyOf(key),value.clone())}, async match(key){return cache.get(keyOf(key))?.clone()} };
  },
  async delete(name){return cacheMap.delete(name)}
};
const fetcher=async (url,options)=>{
  requested.push([keyOf(url),options]);
  if(offline) throw Error('offline');
  return new Response('fresh',{status:responseStatus,headers:{'Content-Type':'text/html'}});
};
const self={ registration:{scope:base},location:{href:base+'sw.js?v='+version},
  addEventListener:(name,fn)=>events[name]=fn,
  skipWaiting:async()=>{skipped++},clients:{claim:async()=>{claimed++}} };
const env={self,caches,fetch:fetcher,URL,Response,Date,Promise};
vm.runInNewContext(await read('sw.js'),env);
await caches.open('other-app');
await caches.open('sts-gym:/gym/:older');
await caches.open('sts-gym:/gym/:previous');
async function lifecycle(name){let result;events[name]({waitUntil:p=>result=p});await result}
await lifecycle('install'); assert.equal(skipped,1);
await lifecycle('activate'); assert.equal(claimed,1);
assert.deepEqual(await caches.keys(), ['other-app','sts-gym:/gym/:previous','sts-gym:/gym/:'+version]);
async function request(path,mode='navigate') {
  let response; events.fetch({request:{url:new URL(path,base).href,mode,method:'GET',credentials:'same-origin',headers:new Headers()},respondWith:p=>response=p});
  return response;
}
assert.equal(await (await request('./')).text(),'fresh');
assert.match(requested.at(-1)[0],/__sts_release=/);
assert.equal(requested.at(-1)[1].cache,'no-store');
assert.equal(await request('https://cdn.example/thing.js','cors'),undefined);
assert.equal(await request('https://example.test/other/'),undefined);
await request('test/myosim-data.json','cors');
assert.match(requested.at(-1)[0],new RegExp('__sts_release='+version));
await request('pwa-version.json?check=42','cors');
assert.equal(requested.at(-1)[0],base+'pwa-version.json?check=42');
offline=true;
assert.equal(await (await request('./')).text(),'fresh');
assert.equal(await (await request('test/myosim-data.json','cors')).text(),'fresh');
assert.equal((await request('unknown/')).status,503);
await assert.rejects(request('pwa-version.json?check=43','cors'));
offline=false;responseStatus=404;
assert.equal((await request('./')).status,404);
responseStatus=503;
assert.equal(await (await request('./')).text(),'fresh');
responseStatus=200;
let warmResult;
events.message({data:{type:'PREWARM_HYBRID'},source:{url:'https://example.test/other/'},waitUntil:p=>warmResult=p});
assert.equal(warmResult,undefined,'out-of-scope clients cannot prewarm');
events.message({data:{type:'PREWARM_HYBRID'},source:{url:base},waitUntil:p=>warmResult=p});
await warmResult;
const warmCount=requested.length;
const pinned='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
assert.equal(await (await request(pinned,'cors')).text(),'fresh');
assert.equal(await (await request('test/compare.js','cors')).text(),'fresh');
assert.equal(requested.length,warmCount,'prewarmed assets use current cache');
assert.equal(await request('https://cdn.jsdelivr.net/npm/not-three@1/file.js','cors'),undefined);
assert.equal(await request('https://cdn.example/thing.js','cors'),undefined);

console.log('PWA checks passed: '+count+' pages, scoped caches, first activation, online freshness, offline fallback, update probe.');

// Client-side update wiring: launches with the deployed release URL, rechecks
// on resume/online, and reloads once after worker takeover.
const clientEvents={}, docEvents={}, swEvents={};
let reloads=0, clientVersion='0123456789abcdef', registrations=[], updateCalls=0;
const clientSW={
 addEventListener:(name,fn)=>swEvents[name]=fn,
 register:async(url,options)=>{
   registrations.push([url,options]);
   return {active:{},update:async()=>{updateCalls++}};
 }
};
const document={visibilityState:'visible',addEventListener:(name,fn)=>docEvents[name]=fn};
const window={isSecureContext:true,location:{reload:()=>reloads++},addEventListener:(name,fn)=>clientEvents[name]=fn};
const clock={now:()=>10000};
const src=(await read('pwa.js')).replace('import.meta.url',JSON.stringify(base+'pwa.js'));
vm.runInNewContext(src,{navigator:{serviceWorker:clientSW,onLine:true},document,window,location:{pathname:'/gym/'},URL,Date:clock,console,setInterval:()=>0,fetch:async(url,opts)=>{
 assert.match(url.href,/pwa-version\.json\?check=/);
 assert.equal(opts.cache,'no-store');
 return {ok:true,json:async()=>({version:clientVersion})};
}});
await new Promise(r=>setImmediate(r));
assert.equal(registrations[0][0],base+'sw.js?v='+clientVersion);
assert.equal(registrations[0][1].scope,base);
assert.equal(registrations[0][1].updateViaCache,'none');
assert.equal(updateCalls,1);
clientVersion='fedcba9876543210';clock.now=()=>20000;
document.visibilityState='hidden';docEvents.visibilitychange();
assert.equal(registrations.length,1);
document.visibilityState='visible';docEvents.visibilitychange();
await new Promise(r=>setImmediate(r));
assert.equal(registrations[1][0],base+'sw.js?v='+clientVersion);
document.visibilityState='hidden';swEvents.controllerchange();
assert.equal(reloads,0);
document.visibilityState='visible';docEvents.visibilitychange();
assert.equal(reloads,1);swEvents.controllerchange();assert.equal(reloads,1);
console.log('PWA client checks passed: launch, resume, version change, one reload after activation.');
