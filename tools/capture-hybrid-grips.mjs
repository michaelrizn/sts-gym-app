// Regression test and capture of the actual Écorché rig. Requires Three.js
// 0.180.0 (npm), and an authorized local copy of the pinned Écorché GLB
// from the public model URL in ecorche.js. Usage: node tools/capture-hybrid-grips.mjs /path/to/ecorche.meshopt.glb [--write]
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { readFile,writeFile } from 'node:fs/promises';
import { loadEcorche } from '../ecorche.js';
import { createLatPulldown } from '../lat-pulldown.js';
import { exercises } from '../exercises.js';
import { createBarGripConstraint } from '../test/grip-constraint.js';
const model=process.argv[2];if(!model)throw Error('Écorché GLB path required');
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
// Local GLB parsing; textures are unnecessary for numerical pose verification.
GLTFLoader.prototype.loadAsync=async function(url){
 const path=url.includes('ecorche.meshopt')?model:new URL(url);
 const b=await readFile(path);return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
};
const root=new URL('../',import.meta.url);
const tracks=JSON.parse(await readFile(new URL('models/lat-pulldown-poses.json',root),'utf8'));
const round=v=>v.map(x=>+x.toFixed(5));const world=b=>b.getWorldPosition(new THREE.Vector3());
const X=new THREE.Vector3(1,0,0), deg=180/Math.PI;
const data={};let samples=0,worstWrist=0,maxContactError=0,maxAxisError=0,maxTilt=0;
function segmentDistance(a,b){const d=b.clone().sub(a);return a.clone().addScaledVector(d,Math.max(0,Math.min(1,-a.dot(d)/d.lengthSq()))).length();}
for(const variant of ['wide','medium','underhand']){
 const e=exercises.find(e=>e.id==='lat-pulldown-'+variant), scene=new THREE.Scene();
 let rig;const constraint=createBarGripConstraint(e);
 const [person,apparatus]=await Promise.all([loadEcorche(scene,{...e,gripConstraint:ctx=>{constraint(ctx);rig=ctx}}),createLatPulldown(e)]);
 scene.add(apparatus.tower);const move=apparatus.attach(scene,person.grips,person.ankle);
 const bar=scene.getObjectByName('Lat_Bar'),track=tracks[e.id];data[variant]=[];
 // Continuous interpolation sampled at 97 phases per grip.
 for(let i=0;i<=96;i++){
  const p=i/96*12,j=Math.floor(p),t=p-j;
  const source=track[j].map((x,k)=>x+(track[Math.min(j+1,12)][k]-x)*t);
  person.pose(source,{},undefined,undefined,undefined,i/96);move();scene.updateMatrixWorld(true);
  const a=world(person.grips.left),b=world(person.grips.right);
  assert(Math.abs(a.y-b.y)<.0001 && Math.abs(a.z-b.z)<.0001,'bar must be symmetric');
  const tilt=Math.atan2(Math.hypot(a.y-b.y,a.z-b.z),a.x-b.x)*deg;maxTilt=Math.max(tilt,maxTilt);
  const corrected=source.slice();
  for(const [side,g] of Object.entries(person.grips)){
   const limb=rig.limbs[side],sign=side==='left'?1:-1,k=side==='left'?8:2;
   const contact=bar.worldToLocal(world(g)), error=Math.hypot(contact.x-sign*(e.spacing+.005),contact.y+.035,contact.z);
   maxContactError=Math.max(error,maxContactError);assert(error<.001,'fixed hand contact');
   const axis=X.clone().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
   const axisError=axis.angleTo(X.clone().multiplyScalar(e.palm==='up'?1:-1))*deg;
   maxAxisError=Math.max(axisError,maxAxisError);assert(axisError<.01,'palms aligned to bar');
   const wristDev=limb.wrist.bone.quaternion.angleTo(new THREE.Quaternion())*deg;
   worstWrist=Math.max(wristDev,worstWrist);assert(wristDev<30,'wrist deviation '+wristDev);
   for(const [n,joints] of Object.entries(limb.digits)){
    if(n==='thumb')continue;
    const points=joints.map(j=>bar.worldToLocal(world(j.bone)).setX(0).add(new THREE.Vector3(0,.035,0)));
    for(let j=1;j<points.length;j++)assert(segmentDistance(points[j-1],points[j])>.017,'finger bone crossing bar');
   }
   for(const [offset,bone] of [[0,limb.shoulder.bone],[1,limb.elbow.bone],[2,limb.wrist.bone]])corrected.splice((k+offset)*3,3,...round(world(bone).toArray()));
  }
  if(i%8===0)data[variant].push({pose:corrected,gripCenter:round(a.clone().lerp(b,.5).toArray())});
  samples++;
 }
}
console.log('Verified actual Three.js rig: '+samples+' samples; maximum wrist deviation '+worstWrist.toFixed(2)+'°, hand contact error '+(maxContactError*1000).toFixed(3)+' mm, axis error '+maxAxisError.toFixed(4)+'°, bar tilt '+maxTilt.toFixed(4)+'°.');
if(process.argv.includes('--write'))await writeFile(new URL('test/hybrid-poses.json',root),JSON.stringify(data)+'\n');
