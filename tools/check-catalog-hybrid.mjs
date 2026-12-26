import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {catalog,hybridExercise,sampleHybrid,nominalLoad} from '../catalog-hybrid.js';
import {muscles} from '../exercises.js';
const root=new URL('../',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const records=JSON.parse(readFileSync(process.argv[2]??'/tmp/gym-catalog-poses.json','utf8'));
assert.equal(catalog.length,120);assert.equal(records.length,catalog.length);
assert.equal(readdirSync(new URL('models/myosim/',root)).filter(p=>p.endsWith('.json')).length,catalog.length);
let samples=0,full=0,partial=0,unavailable=0,worstWrist=0,maxSpanVariation=0,unsupported=[];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
for(const e of catalog){
 const d=read('models/myosim/'+e.id+'.json'),r=records.find(x=>x.id===e.id);
 assert.equal(d.model,'myofullbody');assert.equal(d.id,e.id);
 assert.equal(d.load.kg,nominalLoad(e).kg);assert.equal(d.samples.length,25);
 const h=hybridExercise(e),label=[...h.targets,...h.hybridHelpers];
 for(const g of label)assert(muscles[g],e.id+' '+g);
 let numeric=0;
 for(const s of d.samples){
  samples++;assert(Number.isFinite(s.angleErrorDeg)&&Number.isFinite(s.residualNm)&&Number.isFinite(s.handErrorDeg),e.id);
  if(s.available){
    assert(s.angleErrorDeg<=12.01,e.id);
    if(s.scope==='partial'){partial++;assert(s.partialResidualNm!==null,e.id);}
    else {full++;assert(s.residualNm<=Math.max(3,.15*s.demandNm)+.002,e.id);}
  } else unavailable++;
  for(const side of ['left','right'])for(const [g,v] of Object.entries(s.bySide[side])){
    numeric++;assert(s.available,e.id);assert(label.includes(g),e.id+' '+g);
    assert(v.activation>=0&&v.activation<=1&&Number.isFinite(v.force)&&v.force>=0,e.id);
    if(e.grip==='single'||e.cuff)assert.equal(side,'left',e.id);
  }
  if(!s.available)assert(!Object.keys(s.bySide.left).length&&!Object.keys(s.bySide.right).length,e.id);
 }
 if(!numeric)unsupported.push(e.id);
 for(let i=0;i<=240;i++){
  const sampled=sampleHybrid(d,i/240);
  if(!sampled.available)assert(!Object.keys(sampled.bySide.left).length&&!Object.keys(sampled.bySide.right).length,e.id);
 }
 if(r.attachment&&r.grip!=='single'&&!r.cuff){
  const spans=r.samples.map(f=>distance(f.sides.left.grip,f.sides.right.grip));
  const wrists=r.samples.map(f=>Math.max(f.sides.left.wristDeviation,f.sides.right.wristDeviation)*180/Math.PI);
  assert(Math.min(...spans)>=.12,e.id+' intersecting palms');
  assert(Math.max(...wrists)<=30.5,e.id+' wrist deviation');
  worstWrist=Math.max(worstWrist,...wrists);
  if(r.attachment!=='rope'){
   const v=Math.max(...spans)-Math.min(...spans);
   maxSpanVariation=Math.max(maxSpanVariation,v);assert(v<.005,e.id+' fixed handle span');
  }
 }
 const html=readFileSync(new URL('exercises/'+e.id+'/index.html',root),'utf8');
 assert(html.includes('Écorché + MyoSim + MuJoCo'),e.id);assert(html.includes('id="model-muscles"'),e.id);
}
assert.equal(samples,3000);
assert.deepEqual(unsupported.sort(),['cable-lat-bar-shrug','standing-dumbbell-shrug']);
console.log(JSON.stringify({exercises:catalog.length,samples,full,partial,unavailable,unsupported,maxSpanVariationMm:Math.round(maxSpanVariation*10000)/10,worstWristDeg:Math.round(worstWrist*100)/100},null,2));
