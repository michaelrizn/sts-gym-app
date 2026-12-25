import assert from 'node:assert/strict';
import { readFile,access } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const model=await read('test/myosim-data.json');
const poses=await read('models/lat-pulldown-poses.json');
const index=await readFile(new URL('index.html',root),'utf8');
assert.match(index,/href="\.\/test\/"/);
assert.deepEqual(Object.keys(model.variants),['wide','medium','underhand']);
let frames=0;
for(const [variant,list] of Object.entries(model.variants)){
 assert.equal(list.length,poses['lat-pulldown-'+variant].length);
 for(const frame of list){
  assert.equal(frame.points.length,11);
  assert(frame.points.every(p=>p.length===3&&p.every(Number.isFinite)));
  assert.equal(Object.keys(frame.forces).length,8);
  assert.equal(Object.keys(frame.activation).length,8);
  for(const force of Object.values(frame.forces))assert(Number.isFinite(force)&&force>=0);
  for(const act of Object.values(frame.activation))assert(Number.isFinite(act)&&act>=0&&act<=1);
  assert(frame.angleErrorDeg<=4 && frame.residualNm<.01);
  frames++;
 }
 await access(new URL('previews/lat-pulldown-'+variant+'-loop.webp',root));
 await access(new URL('test/hybrid-'+variant+'.webp',root));
}
console.log('Checked '+frames+' MyoSim frames, 3 catalog tracks, 3 local fallback atlases.');
