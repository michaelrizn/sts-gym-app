// One persistent prepared mesh pack, automatically replaced if the rig changes.
// Missing/evicted/blocked IndexedDB is a normal case, never a scene failure.
const DB='sts-gym-prepared-rig';
const STORE='mesh-packs';
const ID='lat-bar-hybrid';
let dbPromise;
function openDB(){
  if(!globalThis.indexedDB)return Promise.resolve(null);
  if(!dbPromise)dbPromise=new Promise(resolve=>{
    let finished=false;
    const finish=db=>{if(finished){db?.close();return;}finished=true;clearTimeout(timer);resolve(db)};
    const timer=setTimeout(()=>finish(null),1500);
    try{
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
      req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();finish(req.result)};
      req.onerror=req.onblocked=()=>finish(null);
    }catch(_){finish(null)}
  });
  return dbPromise;
}
async function run(mode,action){
  const db=await openDB();if(!db)return null;
  return new Promise(resolve=>{
    let done=false;const finish=v=>{if(!done){done=true;clearTimeout(t);resolve(v)}};
    const t=setTimeout(()=>finish(null),4000);
    try{
      const tx=db.transaction(STORE,mode),req=action(tx.objectStore(STORE));
      let result;req.onsuccess=()=>{result=req.result??true};
      req.onerror=tx.onerror=tx.onabort=()=>finish(null);
      tx.oncomplete=()=>finish(result);
    }catch(_){finish(null)}
  });
}
const packId=(key,catalog)=>catalog?'catalog-'+key.split(':').at(-1):ID;
const versionId=(key,catalog)=>catalog?'version-'+packId(key,catalog):'version';
export async function readPreparedRig(key,surfaces,catalog=false){
  const data=await run('readonly',store=>store.get(packId(key,catalog)));
  if(!data||data.key!==key||!data.meshes)return null;
  for(const name of surfaces){
    const g=data.meshes[name];
    if(!g||!g.attributes||!g.index?.array||['position','normal','color','skinIndex','skinWeight'].some(a=>!g.attributes[a]?.array))return null;
  }
  return data.meshes;
}
export async function hasPreparedRig(key,catalog=false){
  return (await run('readonly',store=>store.get(versionId(key,catalog))))===key;
}
export async function writePreparedRig(key,meshes,catalog=false){
  // The key entry is written in the same transaction, so readiness is atomic.
  return Boolean(await run('readwrite',store=>{
    store.put({key,meshes},packId(key,catalog));
    return store.put(key,versionId(key,catalog));
  }));
}
export function geometryRecord(geometry){
  return {
    attributes:Object.fromEntries(Object.entries(geometry.attributes).map(([name,a])=>[name,{array:a.array,itemSize:a.itemSize,normalized:a.normalized}])),
    index:{array:geometry.index.array,itemSize:1},
  };
}
export function preparedGeometry(THREE,record){
  const g=new THREE.BufferGeometry();
  for(const [name,a] of Object.entries(record.attributes))g.setAttribute(name,new THREE.BufferAttribute(a.array,a.itemSize,a.normalized));
  g.setIndex(new THREE.BufferAttribute(record.index.array,1));
  return g;
}
