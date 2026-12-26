import { exercises, muscles } from '../exercises.js';
import { createOrbit, bindOrbit } from './orbit.js';

const asset = path => new URL(path, import.meta.url).href;
const query = new URLSearchParams(location.search);
const dedicatedScene = document.body.hasAttribute('data-hybrid-full');
let fullScene=dedicatedScene;

const $ = id => document.getElementById(id);
const range = $('phase');
const grip = $('grip');
const play = $('play');
const baseline = $('baseline-canvas');
const ctx = baseline?.getContext('2d');
const skeleton = $('skeleton');
const sk = skeleton?.getContext('2d');
const groups = ['latissimus','biceps','brachialis','brachioradialis','posterior','chest','externalRotators','triceps'];
if (['wide','medium','underhand'].includes(query.get('grip'))) grip.value = query.get('grip');
const phaseParam = Number(query.get('phase'));
let variant = grip.value, view = 'angle', position = Number.isFinite(phaseParam) ? Math.min(1,Math.max(0,phaseParam/240)) : 0, running = false, lastTime, raf;
const orbit = createOrbit();
let dataset, trajectories, correctedTrajectories, currentSprite, hybridSprite, hybrid, hybridGeneration=0, hybridLoading=false;
const fallbackCanvas=$("hybrid-preview"), fallbackContext=fallbackCanvas.getContext("2d");
const spriteCache = new Map();

const mix = (a,b,t) => a+(b-a)*t;
function interpolate(list, p) {
  const pos = p * (list.length - 1), i = Math.floor(pos);
  return [list[i],list[Math.min(i+1,list.length-1)],pos-i];
}
const lerpArr = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));
function sample(progress) {
  const [a,b,t]=interpolate(trajectories['lat-pulldown-'+variant],progress);
  const [x,y,k]=interpolate(dataset.variants[variant],progress);
  const [u,v,w]=interpolate(correctedTrajectories[variant],progress);
  return {
    pose:lerpArr(a,b,t), correctedPose:lerpArr(u.pose,v.pose,w), gripCenter:lerpArr(u.gripCenter,v.gripCenter,w), progress,
    points:x.points.map((v,i)=>lerpArr(v,y.points[i],k)),
    forces:Object.fromEntries(groups.map(g=>[g,mix(x.forces[g],y.forces[g],k)])),
    activation:Object.fromEntries(groups.map(g=>[g,mix(x.activation[g],y.activation[g],k)])),
    residual:mix(x.residualNm,y.residualNm,k),
    error:mix(x.angleErrorDeg,y.angleErrorDeg,k),
  };
}
function loadSprite(name) {
  if (!spriteCache.has(name)) {
    const img = new Image();
    const promise = new Promise((resolve,reject)=>{
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('Preview unavailable'));
      img.src=asset('../previews/lat-pulldown-'+name+'-loop.webp');
    });
    spriteCache.set(name,promise);
  }
  return spriteCache.get(name);
}
function chooseSprite(name) {
  if(!baseline)return;
  currentSprite=null;
  baseline.hidden=true;
  $('baseline-image').src='../previews/lat-pulldown-'+name+'-anatomy.webp';
  $('original-link').href='../exercises/lat-pulldown-'+name+'/';
  loadSprite(name).then(img=>{
    if (variant!==name) return;
    currentSprite=img;
    baseline.width=img.naturalWidth/4; baseline.height=img.naturalHeight/4;
    render();
  }).catch(()=>{});
}
function chooseHybridSprite(name) {
  hybridSprite=null;fallbackCanvas.hidden=true;
  const img=new Image();
  img.onload=()=>{
    if(variant!==name)return;
    hybridSprite=img;
    fallbackCanvas.width=img.naturalWidth/4;fallbackCanvas.height=img.naturalHeight/4;
    render();
  };
  img.src=asset('./hybrid-'+name+'.webp');
}
function drawFallback(progress) {
  if(hybrid||!hybridSprite||!fallbackContext)return;
  const n=Math.round(progress*15),w=fallbackCanvas.width,h=fallbackCanvas.height;
  fallbackContext.drawImage(hybridSprite,n%4*w,Math.floor(n/4)*h,w,h,0,0,w,h);
  fallbackCanvas.hidden=false;
}
function drawBaseline(progress) {
  if (!currentSprite||!ctx) return;
  const n=Math.round(progress*15), w=baseline.width,h=baseline.height;
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(currentSprite,n%4*w,Math.floor(n/4)*h,w,h,0,0,w,h);
  baseline.hidden=false;
}
const views={front:0,side:Math.PI/2,back:Math.PI,angle:.76};
function drawSkeleton(frame) {
  if (!sk) return;
  const w=skeleton.width,h=skeleton.height;
  const a=views[view],c=Math.cos(a),s=Math.sin(a);
  const project=([x,y,z])=>[w/2 + (x*c-z*s)*210,h-18-y*210];
  function line(a,b,color,width=4,dash=[]) {
    const [x,y]=project(a),[xx,yy]=project(b);
    sk.beginPath();sk.moveTo(x,y);sk.lineTo(xx,yy);sk.strokeStyle=color;sk.lineWidth=width;sk.setLineDash(dash);sk.stroke();sk.setLineDash([]);
  }
  function dot(p,color,r=5){
    const [x,y]=project(p);sk.beginPath();sk.arc(x,y,r,0,Math.PI*2);sk.fillStyle=color;sk.fill();
  }
  sk.clearRect(0,0,w,h);
  sk.fillStyle='#272421';sk.fillRect(0,0,w,h);
  const p=Array.from({length:14},(_,i)=>frame.correctedPose.slice(i*3,i*3+3));
  const reference='#6e9aaf', myo='#e7c7a6';
  // Catalog has pelvis, trunk, then right and left 6-point limbs.
  [[0,1],[1,2],[2,3],[3,4],[1,8],[8,9],[9,10],[0,5],[5,6],[6,7],[0,11],[11,12],[12,13]].forEach(([i,j])=>line(p[i],p[j],reference,3,[7,5]));
  [2,3,4,8,9,10].forEach(i=>dot(p[i],reference,4));
  const q=frame.points;
  [[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[6,7],[7,8],[8,9],[9,10]].forEach(([i,j])=>line(q[i],q[j],myo,5));
  q.forEach(v=>dot(v,myo));
  // Cable in the recorded catalog, not a MyoSim contact model.
  const center=frame.gripCenter;
  line(center,[0,2.159,.116],'#a79a8b',2);
  const half=exercises.find(e=>e.id==='lat-pulldown-'+variant).spacing+.005;
  line([center[0]-half,center[1],center[2]],[center[0]+half,center[1],center[2]],'#a79a8b',3);
}
const rows={};
for(const id of groups){
  const row=document.createElement('div');row.className='muscle-row';
  const label=document.createElement('span');label.textContent=muscles[id].name;
  const output=document.createElement('output');
  const meter=document.createElement('progress');meter.max=1;meter.value=0;meter.setAttribute('aria-label','Расчётная активация: '+muscles[id].name);
  row.append(label,output,meter);$('forces').append(row);rows[id]={output,meter};
}
let lastFrame;
function render() {
  if(!dataset||!trajectories||!correctedTrajectories)return;
  range.value=Math.round(position*240);
  const progress=(1-Math.cos(position*2*Math.PI))/2;
  const f=sample(progress);
  lastFrame=f;
  $('phase-label').textContent=position<.02||position>.98?'Старт':position<.48?'Тяга':position<.52?'Нижняя точка':'Возврат';
  if(!fullScene){drawBaseline(progress);drawSkeleton(f);}
  drawFallback(progress);
  for(const id of groups){
    rows[id].output.textContent=Math.round(f.forces[id])+' Н';
    rows[id].meter.value=f.activation[id];
  }
  $('fit').textContent='Ошибка подгонки направления рук: '+f.error.toFixed(1)+'° · остаток равновесия: '+f.residual.toFixed(3)+' Н·м. Полосы показывают оценочную активацию модели, не долю нагрузки.';
  const link=$('hybrid-full-link');
  if(link)link.href=asset('./hybrid/')+'?grip='+variant+'&phase='+range.value;
  hybrid?.draw(f);
}
function tick(time){
  if(!running)return;
  if(lastTime!==undefined)position=(position+Math.min(time-lastTime,100)/3800)%1;
  lastTime=time;
  render();raf=requestAnimationFrame(tick);
}
function pause(){
  running=false;cancelAnimationFrame(raf);lastTime=undefined;play.textContent='Пуск';play.setAttribute('aria-pressed','false');
}
play.addEventListener('click',()=>{
  if(running)pause();else {running=true;lastTime=undefined;play.textContent='Пауза';play.setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick);}
});
range.addEventListener('input',()=>{pause();position=Number(range.value)/240;render();});
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
  view=button.dataset.view;orbit.preset(view);
  document.querySelectorAll('[data-view]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  render();
}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function markFreeView(){document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed','false'));}
$('zoom-in')?.addEventListener('click',()=>{orbit.magnify(.82);hybrid?.draw(lastFrame);});
$('zoom-out')?.addEventListener('click',()=>{orbit.magnify(1.22);hybrid?.draw(lastFrame);});
$('reset-orbit')?.addEventListener('click',()=>{orbit.preset('angle',true);view='angle';document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view==='angle')));render();});
grip.addEventListener('change',()=>{
  pause();variant=grip.value;chooseSprite(variant);
  if(hybrid)hybrid.select(variant);else {chooseHybridSprite(variant);loadHybrid(variant);}
  render();
});
async function loadHybrid(name){
  if(hybrid){hybrid.select(name);return;}
  if(hybridLoading)return;
  hybridLoading=true;
  const generation=++hybridGeneration;
  document.querySelectorAll('[data-orbit-control]').forEach(el=>el.disabled=true);
  const status=$('hybrid-status');status.hidden=false;status.textContent='Подготовка интерактивной 3D-сцены…';
  let renderer,scene,observer,unbind;
  function dispose(){
    observer?.disconnect();unbind?.();
    if(scene){
      const geoms=new Set(),mats=new Set();
      scene.traverse(o=>{if(o.geometry)geoms.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));});
      geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
    }
    renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();
  }
  try{
    const [THREE,{loadEcorche},{createLatPulldown},{hybridExercise}]=await Promise.all([import('three'),import('../ecorche.js'),import('../lat-pulldown.js'),import('./hybrid-assets.js')]);
    if(generation!==hybridGeneration)return;
    const exercise=hybridExercise(variant);
    scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(33,4/3,.1,20);
    const key=new THREE.DirectionalLight(0xffeee0,2.5);key.position.set(3,5,4);
    const rim=new THREE.DirectionalLight(0xe4cbb9,1.5);rim.position.set(-3,3,-2);
    scene.add(key,rim,new THREE.HemisphereLight(0xeee3d7,0x372f29,1.75),new THREE.GridHelper(4,20,0x675c51,0x403833));
    const [person,apparatus]=await Promise.all([loadEcorche(scene,exercise),createLatPulldown(exercise)]);
    scene.add(apparatus.tower);
    const move=apparatus.attach(scene,person.grips,person.ankle);
    if(generation!==hybridGeneration){dispose();return;}
    renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0x272421);renderer.localClippingEnabled=true;
    const stage=$('hybrid-stage');stage.append(renderer.domElement);fallbackCanvas.hidden=true;
    stage.dataset.prepared=String(person.loadedFromPrepared);
    renderer.domElement.setAttribute('aria-label','Интерактивная 3D-модель Écorché. Перетаскивайте для вращения, используйте два пальца для масштаба.');
    renderer.domElement.tabIndex=0;
    renderer.domElement.classList.add('orbit-canvas');
    function draw(frame){
      if(!frame)return;
      const forces=Object.fromEntries(groups.map(id=>[id,frame.activation[id]*muscles[id].scale]));
      person.pose(frame.pose,forces,undefined,undefined,undefined,frame.progress);
      move();
      const cameraPose=orbit.camera(person.orbitOrigin,camera.aspect);
      apparatus.showFront(cameraPose.clipFront);
      camera.position.set(...cameraPose.position);camera.lookAt(...cameraPose.target);
      renderer.render(scene,camera);
    }
    observer=new ResizeObserver(()=>{
      const {width,height}=stage.getBoundingClientRect();
      if(width&&height){camera.aspect=width/height;camera.fov=camera.aspect<.85?39:33;camera.updateProjectionMatrix();renderer.setSize(width,height,false);draw(lastFrame);}
    });
    unbind=bindOrbit(renderer.domElement,orbit,()=>{markFreeView();draw(lastFrame);});
    observer.observe(stage);
    // All three variants share one rig, one bar, one WebGL context. Only pose,
    // palm constraint and activation data change; don't dispose/reparse the model.
    hybrid={draw,dispose,select(next){Object.assign(exercise,hybridExercise(next));}};
    hybrid.select(variant);draw(lastFrame);status.hidden=true;
    document.querySelectorAll('[data-orbit-control]').forEach(el=>el.disabled=false);
  }catch(error){
    dispose();
    if(generation===hybridGeneration){console.error(error);status.textContent='3D недоступно. Готовая анимация под углом; вращение временно недоступно.';render();}
  }finally{hybridLoading=false;}
}
// The comparison already owns a scene; expanding it is a layout change, not a navigation/reload.
if(!dedicatedScene){
  const link=$('hybrid-full-link'),back=$('comparison-back'),title=document.querySelector('header h1'),intro=document.querySelector('header .intro');
  const normalIntro=intro.textContent;
  function showLayout(expanded){
    fullScene=expanded;document.body.classList.toggle('hybrid-expanded',expanded);
    back.textContent=expanded?'‹ Сравнение':'‹ Тренажёры';
    title.textContent=expanded?'Верхняя тяга':'Тест';
    intro.textContent=expanded?'Écorché + MyoSim + MuJoCo · интерактивная 3D-сцена':normalIntro;
    if(dataset)$('status').textContent=expanded?'20 кг · оценочная активация восьми групп мышц':'Общая фаза повтора. В гибриде уточнены хват и положение локтей; расчёт MyoSim пересчитан по исправленной траектории.';
    render();window.scrollTo(0,0);
  }
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();history.pushState({hybridView:true},'', '#hybrid');showLayout(true);
  });
  back.addEventListener('click',event=>{
    if(!fullScene)return;
    event.preventDefault();
    if(history.state?.hybridView)history.back();
    else{history.replaceState(null,'',location.pathname+location.search);showLayout(false);}
  });
  window.addEventListener('popstate',()=>showLayout(location.hash==='#hybrid'));
  if(location.hash==='#hybrid')showLayout(true);
}
async function init(){
  // Model and small data files load concurrently.
  loadHybrid(variant);
  const [data,poses,corrected]=await Promise.all(['./myosim-data.json','../models/lat-pulldown-poses.json','./hybrid-poses.json'].map(url=>fetch(asset(url)).then(r=>{if(!r.ok)throw new Error(url);return r.json();})));
  dataset=data;trajectories=poses;correctedTrajectories=corrected;
  $('status').textContent=fullScene?'20 кг · оценочная активация восьми групп мышц':'Общая фаза повтора. В гибриде уточнены хват и положение локтей; расчёт MyoSim пересчитан по исправленной траектории.';
  chooseSprite(variant);chooseHybridSprite(variant);render();loadHybrid(variant);
}
init().catch(error=>{console.error(error);$('status').textContent='Не удалось загрузить данные сравнения.';play.disabled=true;range.disabled=true;grip.disabled=true;});
