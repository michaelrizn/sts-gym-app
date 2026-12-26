export const orbitViews = Object.freeze({
  front: [0, .08], side: [Math.PI / 2, .06], back: [Math.PI, .08], angle: [1.08, .14],
});
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
export function createOrbit() {
  let [azimuth,elevation]=orbitViews.angle;
  let zoom=1;
  return {
    get state(){return {azimuth,elevation,zoom}},
    preset(view, resetZoom=false){
      if(!orbitViews[view])return;
      [azimuth,elevation]=orbitViews[view];
      if(resetZoom)zoom=1;
    },
    turn(dx,dy){
      azimuth=(azimuth-dx*.009)%(2*Math.PI);
      elevation=clamp(elevation+dy*.006,-.40,.75);
    },
    magnify(factor){
      if(Number.isFinite(factor)&&factor>0)zoom=clamp(zoom*factor,.48,1.8);
    },
    camera(origin,aspect){
      const radius=4.65*Math.max(1,.82/Math.max(.1,aspect))*zoom;
      const focusY=1.07;
      const ground=radius*Math.cos(elevation);
      return {
        position:[origin.x+ground*Math.sin(azimuth),focusY+radius*Math.sin(elevation),origin.z+ground*Math.cos(azimuth)],
        target:[origin.x,focusY,origin.z],
        clipFront:Math.cos(azimuth)>.90,
      };
    }
  };
}

// A single pointer rotates; two pointers pinch. Releasing either pointer
// retains the remaining pointer's latest location, avoiding camera jumps.
export function bindOrbit(canvas,orbit,onChange) {
  const pointers=new Map();
  const distance=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
  let pinch=0;
  const down=e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(pointers.size>=2)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture?.(e.pointerId);
    pinch=distance();
    canvas.classList.add('orbit-dragging');
  };
  const move=e=>{
    const before=pointers.get(e.pointerId);
    if(!before)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){
      const next=distance();
      if(pinch>0&&next>0)orbit.magnify(pinch/next);
      pinch=next;
    }else orbit.turn(e.clientX-before.x,e.clientY-before.y);
    onChange();
  };
  const up=e=>{
    pointers.delete(e.pointerId);pinch=distance();
    if(!pointers.size)canvas.classList.remove('orbit-dragging');
  };
  const wheel=e=>{e.preventDefault();orbit.magnify(Math.exp(clamp(e.deltaY,-150,150)*.002));onChange();};
  const key=e=>{
    const turns={ArrowLeft:[25,0],ArrowRight:[-25,0],ArrowUp:[0,-25],ArrowDown:[0,25]};
    if(turns[e.key])orbit.turn(...turns[e.key]);
    else if(e.key==='+'||e.key==='=')orbit.magnify(.85);
    else if(e.key==='-')orbit.magnify(1.18);
    else if(e.key==='Home')orbit.preset('angle',true);
    else return;
    e.preventDefault();onChange();
  };
  const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,wheel,keydown:key};
  for(const [name,fn] of Object.entries(handlers))canvas.addEventListener(name,fn,name==='wheel'?{passive:false}:undefined);
  return ()=>{for(const [name,fn] of Object.entries(handlers))canvas.removeEventListener(name,fn);pointers.clear();};
}
