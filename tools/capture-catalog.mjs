import * as THREE from 'three';
import {readFileSync,writeFileSync} from 'node:fs';
import {catalog,hybridExercise,angularFrame,cableOutlet,nominalLoad} from '../catalog-hybrid.js';
import {loadEcorche} from '../ecorche.js';
const tracks=Object.assign({},...['attachment','lat-pulldown','standing-dumbbell','dumbbell-variant']
 .map(n=>JSON.parse(readFileSync(new URL('../models/'+n+'-poses.json',import.meta.url)))));
export function frameAt(e,phase){
 if(!e.articulated)return angularFrame(e,phase);
 const p=(1-Math.cos(phase*Math.PI*2))/2,frames=tracks[e.id],pos=p*(frames.length-1);
 const a=frames[Math.floor(pos)],b=frames[Math.min(Math.floor(pos)+1,frames.length-1)];
 return {pose:a.map((x,i)=>x+(b[i]-x)*(pos%1)),progress:p};
}
const result=[];
for(const e of catalog){
 const scene=new THREE.Scene(), rig=await loadEcorche(scene,hybridExercise(e,{captureOnly:true}));
 const samples=[];
 for(let index=0;index<=24;index++){
  const phase=index/24,f=frameAt(e,phase);rig.pose(f.pose,{},undefined,undefined,f.secondaryPose,f.progress);
  samples.push(rig.snapshot());
 }
 result.push({id:e.id,title:e.title,profile:e.profile,pattern:e.pattern,attachment:e.attachment,grip:e.grip,cuff:!!e.cuff,
   seated:!!e.seated||e.equipmentId==='uprightBench',standing:!!e.standing,alternate:!!e.alternate,variant:e.variant,
   targets:e.targets,helpers:hybridExercise(e).hybridHelpers,load:nominalLoad(e),outlet:cableOutlet(e),samples});
}
writeFileSync(process.argv[2]??'/tmp/gym-catalog-poses.json',JSON.stringify(result));
console.log('Captured',result.length,'rigs,',result.length*25,'frames');
