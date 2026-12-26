import { equipment, exercises } from './exercises.js';
import { radians } from './physics.js';
import { hybridExercise, angularFrame, sampleHybrid, muscleLabel, nominalLoad } from './catalog-hybrid.js';
import { bindOrbit } from './test/orbit.js';

const byId = (id) => document.getElementById(id);
const exerciseId = document.body.dataset.exercise;

async function getExercise() {
  const existing = exercises.find(({ id }) => id === exerciseId);
  if (existing) return existing;
  const [{ attachmentExercises }, { attachmentRig }] = await Promise.all([
    import('./cable-attachments.js'), import('./attachment-motion.js'),
  ]);
  const item = attachmentExercises.find(({ id }) => id === exerciseId);
  if (!item) throw new Error('Unknown exercise ' + exerciseId);
  return attachmentRig(item);
}

async function loadBench(renderer, exercise) {
  const [{ GLTFLoader }, { MeshoptDecoder }, { KTX2Loader }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    import('three/addons/loaders/KTX2Loader.js'),
  ]);
  const textures = new KTX2Loader()
    .setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/')
    .detectSupport(renderer);
  try {
    const { scene: bench } = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader(textures)
      .loadAsync('https://tevy.dev/models/weight-bench/v1/lod1.glb');
    // Tevy supplies the pad flat, with its hinge already at the seat end.
    const backrest = bench.getObjectByName('backrest');
    if (!backrest) throw new Error('Weight bench is missing its backrest pivot');
    backrest.rotation.x = radians(equipment[exercise.equipmentId].backrestDegrees);
    bench.position.z = -.303;
    return bench;
  } finally {
    textures.dispose();
  }
}

async function createScene(THREE, loadEcorche, exercise) {
  const stage = byId('stage');
  const capture = new URLSearchParams(location.search).has('preview');
  const renderer = new THREE.WebGLRenderer({ antialias: !capture, preserveDrawingBuffer: capture });
  renderer.setPixelRatio(capture?1:Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x272421);
  renderer.domElement.setAttribute('aria-label', `Трёхмерная модель · ${exercise.title}`);
  renderer.domElement.setAttribute('role', 'img');
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20);
  const overhead = exercise.highReach || exercise.targets.includes('triceps');
  const views = { front: [0, 0.08], side: [Math.PI / 2, 0.06], back: [Math.PI,.08], angle: [0.79, 0.18] };
  let [azimuth, elevation] = views.angle;
  let zoom=1;
  const key = new THREE.DirectionalLight(0xffeee0, 2.5);
  key.position.set(3, 5, 4);
  const rim = new THREE.DirectionalLight(0xe4cbb9, 1.5);
  rim.position.set(-3, 3, -2);
  scene.add(key, rim, new THREE.HemisphereLight(0xeee3d7, 0x372f29, 1.75));

  scene.add(new THREE.GridHelper(4, 20, 0x675c51, 0x403833));
  const cable = Boolean(exercise.pulley);
  const latPulldown = exercise.equipmentId === 'latPulldown';
  if (latPulldown) renderer.localClippingEnabled = true;
  const equipmentModel = latPulldown
    ? import('./lat-pulldown.js').then(({ createLatPulldown }) => createLatPulldown(exercise))
    : cable ? import('./cable-tower.js').then(({ createCableTower }) => createCableTower(exercise))
      : exercise.standing ? null : loadBench(renderer, exercise);
  const [{ grips, pose, orbitOrigin, ankle }, apparatus] = await Promise.all([loadEcorche(scene, exercise), equipmentModel]);
  if (apparatus) scene.add(cable ? apparatus.tower : apparatus);
  const moveCable = cable ? apparatus.attach(scene, exercise.articulated ? grips : grips.left, ankle) : null;
  const shared = exercise.grip === 'shared' ? new THREE.Group() : null;
  if (shared) scene.add(shared);
  const mounts = cable ? [] : shared ? [shared] : exercise.grip === 'single' ? [grips.left] : Object.values(grips);
  if (mounts.length) {
    const { createDumbbell } = await import('./dumbbell.js');
    for (const mount of mounts) {
      mount.add(createDumbbell({
        handle: shared ? .162 : exercise.lean ? .112 : .16,
        radius: shared ? .054 : .049,
        plateScale: .71 + exercise.mass * .045,
      }));
    }
  }
  const leftHand = new THREE.Vector3();
  const rightHand = new THREE.Vector3();
  const transverse = new THREE.Vector3(1, 0, 0);
  const axis = new THREE.Vector3();
  let anatomyPreview = false;

  let cableRestLength;
  if (moveCable) {
    if (!exercise.articulated) {
      pose(angularFrame(exercise,0).pose, {});
      cableRestLength = grips.left.getWorldPosition(leftHand).distanceTo(apparatus.outlet);
    }
    // Keep the tower on the far side of the athlete for the default three-quarter view.
    views.angle = [latPulldown ? 1.08 : exercise.tower[0] < 0 ? .98 : -.96, .14];
    [azimuth, elevation] = views.angle;
  }

  const kneeling = exercise.variant?.includes('kneeling') || exercise.pattern === 'crunch';

  function draw() {
    // All viewing angles share the same vertical axis through the figure.
    // Viewport size may change the distance; the viewing angle never does.
    const narrowScreen = Math.max(1, .82 / camera.aspect);
    const upperBodyPreview = anatomyPreview && exercise.standing && !exercise.articulated && !exercise.fullBodyPreview;
    const radius = zoom*(latPulldown ? (anatomyPreview ? 3.2 : 4.65) * narrowScreen
      : cable
      ? (anatomyPreview ? (exercise.articulated ? 2.83 : 2.43) : exercise.articulated ? 4.00 : 4.75) * narrowScreen
      : exercise.standing ? (upperBodyPreview
        ? (exercise.highReach ? 2.98 : 2.69)
        : (exercise.highReach ? 4.08 : 3.42) * narrowScreen)
      : anatomyPreview ? (exercise.anatomyDistance ?? (overhead ? 2.08 : 1.88))
        : overhead || exercise.targets.includes('lateral') ? 3.16 : 2.87);
    const focusY = latPulldown ? (anatomyPreview ? 1.12 : 1.07)
      : cable
      ? anatomyPreview
        ? (exercise.cuff ? .72 : kneeling ? .86 : exercise.pulley === 'high' ? 1.32 : 1.15)
        : (exercise.articulated && kneeling ? .86 : 1.02)
      : exercise.standing ? (upperBodyPreview
        ? (exercise.highReach ? 1.52 : 1.27)
        : (exercise.highReach ? 1.10 : .89))
      : anatomyPreview ? (exercise.hingedSeat ? .74 : exercise.lean ? .70 : overhead ? 1.04 : .91)
        : overhead ? .82 : .71;
    const groundDistance = radius * Math.cos(elevation);
    camera.position.set(
      orbitOrigin.x + groundDistance * Math.sin(azimuth),
      focusY + radius * Math.sin(elevation),
      orbitOrigin.z + groundDistance * Math.cos(azimuth),
    );

    // A close-up can aim at the working limb while using the same orbit axis.
    const [previewX, previewZ] = cable && anatomyPreview && exercise.tower ? exercise.tower : [0, 0];
    const wristFraming = anatomyPreview && !cable && exercise.lean ? .35 : 0;
    camera.lookAt(orbitOrigin.x + .12 * previewX, focusY, orbitOrigin.z + .12 * previewZ + wristFraming);
    if (latPulldown) apparatus.showFront(Math.cos(azimuth) > .90);
    renderer.render(scene, camera);
  }

  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  const orbit={
    turn(dx,dy){azimuth=(azimuth-dx*.009)%(2*Math.PI);elevation=THREE.MathUtils.clamp(elevation+dy*.006,-.4,.75);},
    magnify(factor){if(Number.isFinite(factor)&&factor>0)zoom=THREE.MathUtils.clamp(zoom*factor,.48,1.8);},
    preset(view,reset=false){if(views[view])[azimuth,elevation]=views[view];if(reset)zoom=1;}
  };
  bindOrbit(canvas,orbit,()=>{document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));draw();});
  for(const [id,factor] of [['zoom-in',.85],['zoom-out',1.18]])byId(id)?.addEventListener('click',()=>{orbit.magnify(factor);draw();});
  byId('zoom-reset')?.addEventListener('click',()=>{orbit.preset('angle',true);draw();});
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      [azimuth, elevation] = views[button.dataset.view];
      document.querySelectorAll('[data-view]').forEach((view) =>
        view.setAttribute('aria-pressed', String(view === button)));
      draw();
    });
  });

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    camera.aspect = width / height;
    camera.fov = camera.aspect < 0.85 ? 39 : 33;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const renderFrame=(frame, preview) => {
    anatomyPreview = preview === 'anatomy'||preview==='loop';
    if (preview) [azimuth, elevation] = anatomyPreview ? [exercise.muscleView ?? exercise.anatomyAzimuth, .08] : views.angle;
    pose(frame.pose, frame.forces, preview==='overview'||preview==='loop'?undefined:preview, undefined, frame.secondaryPose, frame.progress);
    if (moveCable) {
      if (exercise.articulated) {
        moveCable();
      } else {
        const length = grips.left.getWorldPosition(leftHand).distanceTo(apparatus.outlet);
        moveCable(THREE.MathUtils.clamp((length - cableRestLength) * .5, 0, .67));
      }
    }
    if (shared) {
      grips.left.getWorldPosition(leftHand);
      grips.right.getWorldPosition(rightHand);
      shared.position.copy(leftHand).lerp(rightHand, .5);
      // Both palms cradle the upper head. Tilt the lower head away from the bench
      // as it passes behind the skull, and restore the vertical grip at the top.
      const rearTilt = THREE.MathUtils.clamp((.12 - shared.position.z) * 4.3, 0, 1.1);
      axis.set(0, 1, rearTilt).normalize();
      shared.position.y += .018;
      shared.position.addScaledVector(axis, -.064);
      shared.quaternion.setFromUnitVectors(transverse, axis);
    }
    draw();
  };
  if(capture)renderFrame.atlas=(frames,mode)=>{
    const original=renderer.getSize(new THREE.Vector2()),width=160,height=120;
    renderer.setSize(width*4,height*4,false);
    camera.aspect=width/height;camera.fov=33;camera.updateProjectionMatrix();
    renderer.setScissorTest(true);
    frames.forEach((frame,i)=>{
      const x=i%4*width,y=(3-Math.floor(i/4))*height;
      renderer.setViewport(x,y,width,height);renderer.setScissor(x,y,width,height);
      renderFrame(frame,mode);
    });
    const data=renderer.domElement.toDataURL('image/png');
    renderer.setScissorTest(false);renderer.setSize(original.x,original.y,false);
    renderer.setViewport(0,0,original.x,original.y);
    resize();
    return data;
  };
  return renderFrame;
}

async function start() {
  const [three, { loadEcorche }, source] = await Promise.all([
    import('three'), import('./ecorche.js'), getExercise(),
  ]);
  const exercise=hybridExercise(source);
  const cable=Boolean(exercise.pulley);
  const modelUrl=new URL('./models/myosim/'+exercise.id+'.json',import.meta.url);
  modelUrl.search=new URL(import.meta.url).search;
  const [render,dataset,jointFrames] = await Promise.all([
    createScene(three,loadEcorche,exercise),
    fetch(modelUrl).then(r=>{if(!r.ok)throw Error('Missing model data');return r.json()}).catch(()=>null),
    exercise.articulated?import('./attachment-motion.js').then(m=>m.articulatedFrames(exercise)):null
  ]);
  const play=byId('play'),timeline=byId('timeline'),phaseLabel=byId('phase');
  const frames=jointFrames??Array.from({length:241},(_,i)=>angularFrame(exercise,i/240));
  const frameAt=(phase)=>({...frames[Math.round(phase*(frames.length-1))],forces:dataset?sampleHybrid(dataset,phase):{}});
  const displayLoads=(phase)=>{
    const forces=dataset?sampleHybrid(dataset,phase):null;
    const active=exercise.grip==='single'||exercise.cuff?['left']:['left','right'];
    byId('load-title').textContent=nominalLoad(exercise).label;
    byId('model-status').textContent=!forces?'Данные модели не загружены. Показаны анатомические группы.':
      !forces.available?'Для этой фазы достоверная расчётная оценка недоступна. Показаны анатомические роли.':
      forces.scope==='partial'?'Оценка только рабочих суставов; остальные условно зафиксированы. Не измерение ЭМГ.':
      'Квазистатическая оценка при заданной позе · не измерение ЭМГ.';
    for(const row of byId('model-muscles').querySelectorAll('[data-muscle]')){
      const values=active.map(s=>forces?.bySide?.[s]?.[row.dataset.muscle]).filter(Boolean);
      const target=row.querySelector('output');
      target.textContent=values.length&&forces.available?values.map(x=>Math.round(x.force)).join(' / ')+' Н':'—';
      row.title=values.length?'Активная составляющая силы модели, '+active.map(s=>s==='left'?'левая':'правая').join(' / '):'Без численной оценки';
    }
  };
  if(cable&&exercise.pattern==='squat')render(frameAt(.5));
  const phases = cable && exercise.pattern === 'squat' ? ['Опускание', 'Нижняя точка', 'Подъём']
    : cable ? ['Рабочая фаза', 'Конец движения', 'Возврат']
    : exercise.startsHigh ? ['Опускание', 'Нижняя точка', 'Подъём']
      : ['Подъём', 'Верхняя точка', 'Опускание'];
  let position = 0;
  let previous = null;
  let animation = null;

  function display() {
    const frame = frameAt(position);
    render(frame);
    displayLoads(position);
    timeline.value = Math.round(position * 1000);
    const localPhase = exercise.alternate ? (position * 2) % 1 : position;
    const phase = localPhase < .035 || localPhase > .965 ? 'Старт'
      : localPhase < .47 ? phases[0] : localPhase < .53 ? phases[1] : phases[2];
    if (phaseLabel.textContent !== phase) phaseLabel.textContent = phase;
  }

  function tick(time) {
    if (previous !== null) {
      position = (position + Math.min(time - previous, 80) / (exercise.duration * 1000)) % 1;
    }
    previous = time;
    display();
    animation = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(animation);
    animation = null;
    previous = null;
    play.textContent = 'Пуск';
  }

  function resume() {
    play.textContent = 'Пауза';
    animation = requestAnimationFrame(tick);
  }

  play.addEventListener('click', () => {
    if (animation === null) resume();
    else pause();
  });
  timeline.addEventListener('input', () => {
    pause();
    position = Number(timeline.value) / 1000;
    display();
  });
  const preview = new URLSearchParams(location.search).get('preview');
  if (preview === 'overview' || preview === 'anatomy') {
    render(frameAt(0));
    document.body.classList.add('preview');
    function renderPreview() {
      const mode = location.hash === '#anatomy' ? 'anatomy' : preview;
      const phase = exercise[mode];
      render(frameAt(phase), mode);
      document.body.dataset.preview = mode;
    }
    // Wait for the canvas to lay out at preview size before committing the frame.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    renderPreview();
    window.addEventListener('hashchange',renderPreview);
    document.body.dataset.alternate=String(!!exercise.alternate);
    window.__gymAtlas=()=>render.atlas(Array.from({length:16},(_,i)=>frameAt(i/(exercise.alternate?16:30))),'loop');
    window.__gymPreview=(phase,mode='overview')=>{render(frameAt(phase??exercise[mode]??.31),mode);return document.querySelector('#stage canvas').toDataURL('image/png');};
  } else {
    display();
    resume(); // Start the repeat as soon as the interactive scene is ready.
  }
  byId('stage-poster')?.remove();
  byId('controls').disabled = false;
  byId('status').hidden = true;
}

start().catch((error) => {
  console.error(error);
  byId('status').textContent = 'Не удалось запустить 3D. Проверь подключение и поддержку WebGL.';
});
