import { equipment, exercises } from './exercises.js';
import { calculateFrames, radians, samplePose } from './physics.js';

const byId = (id) => document.getElementById(id);
const exercise = exercises.find(({ id }) => id === document.body.dataset.exercise);

async function loadBench(renderer) {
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

async function createScene(THREE, loadEcorche) {
  const stage = byId('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x272421);
  renderer.domElement.setAttribute('aria-label', `Трёхмерная модель · ${exercise.title}`);
  renderer.domElement.setAttribute('role', 'img');
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20);
  const overhead = exercise.targets.includes('triceps');
  const views = { front: [0, 0.08], side: [Math.PI / 2, 0.06], angle: [0.79, 0.18] };
  let [azimuth, elevation] = views.angle;
  const key = new THREE.DirectionalLight(0xffeee0, 2.5);
  key.position.set(3, 5, 4);
  const rim = new THREE.DirectionalLight(0xe4cbb9, 1.5);
  rim.position.set(-3, 3, -2);
  scene.add(key, rim, new THREE.HemisphereLight(0xeee3d7, 0x372f29, 1.75));

  const material = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.79 });
  const steel = material(0xa49a91);
  const rubber = material(0x2a2623);
  scene.add(new THREE.GridHelper(4, 20, 0x675c51, 0x403833));
  const cable = Boolean(exercise.pulley);
  const equipmentModel = cable
    ? import('./cable-tower.js').then(({ createCableTower }) => createCableTower(exercise))
    : loadBench(renderer);
  const [{ grips, pose }, apparatus] = await Promise.all([loadEcorche(scene, exercise), equipmentModel]);
  scene.add(cable ? apparatus.tower : apparatus);
  const moveCable = cable ? apparatus.attach(scene, grips.left) : null;
  const shared = exercise.grip === 'shared' ? new THREE.Group() : null;
  if (shared) scene.add(shared);
  const mounts = cable ? [] : shared ? [shared] : exercise.grip === 'single' ? [grips.left] : Object.values(grips);
  for (const mount of mounts) {
    const handle = shared ? .162 : exercise.lean ? .112 : .16;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, handle, 16), steel);
    bar.rotation.z = Math.PI / 2;
    mount.add(bar);
    const plateScale = .71 + exercise.mass * .045;
    for (const side of [-1, 1]) {
      const radius = shared ? .054 : .049;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, .035, 8), rubber);
      plate.rotation.z = Math.PI / 2;
      plate.position.x = side * (handle / 2 - .007);
      plate.scale.set(plateScale, 1, plateScale);
      mount.add(plate);
    }
  }
  const leftHand = new THREE.Vector3();
  const rightHand = new THREE.Vector3();
  const transverse = new THREE.Vector3(1, 0, 0);
  const axis = new THREE.Vector3();
  let anatomyPreview = false;

  const focusPoint = new THREE.Vector3();
  const viewDirection = new THREE.Vector3();
  const screenRight = new THREE.Vector3();
  const screenUp = new THREE.Vector3();
  const cornerOffset = new THREE.Vector3();
  const apparatusCorners = [];
  let cableRestLength;
  if (moveCable) {
    pose(samplePose(exercise, 0), {});
    cableRestLength = grips.left.getWorldPosition(leftHand).distanceTo(apparatus.outlet);
    // Keep the tower on the far side of the athlete for the default three-quarter view.
    views.angle = [exercise.tower[0] < 0 ? .98 : -.96, .14];
    [azimuth, elevation] = views.angle;
    const bounds = new THREE.Box3().setFromObject(apparatus.tower);
    bounds.expandByPoint(new THREE.Vector3(-.3, 0, -.19))
      .expandByPoint(new THREE.Vector3(.73, 1.92, .63));
    bounds.getCenter(focusPoint);
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          apparatusCorners.push(new THREE.Vector3(x, y, z));
        }
      }
    }
  }

  function draw() {
    if (cable) {
      viewDirection.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation));
      if (anatomyPreview) {
        const [x, z] = exercise.tower;
        const height = exercise.pulley === 'high' ? 1.33 : 1.19;
        camera.position.set(x * .12, height, z * .12)
          .addScaledVector(viewDirection, 2.43 * Math.max(1, .81 / camera.aspect));
        camera.lookAt(x * .12, height, z * .12);
      } else {
        screenRight.crossVectors(camera.up, viewDirection).normalize();
        screenUp.crossVectors(viewDirection, screenRight);
        const vertical = Math.tan(radians(camera.fov) / 2) * .91;
        const horizontal = vertical * camera.aspect;
        let radius = 0;
        for (const corner of apparatusCorners) {
          cornerOffset.subVectors(corner, focusPoint);
          radius = Math.max(radius, cornerOffset.dot(viewDirection) + Math.max(
            Math.abs(cornerOffset.dot(screenRight)) / horizontal,
            Math.abs(cornerOffset.dot(screenUp)) / vertical,
          ));
        }
        camera.position.copy(focusPoint).addScaledVector(viewDirection, radius);
        camera.lookAt(focusPoint);
      }
      renderer.render(scene, camera);
      return;
    }
    const radius = anatomyPreview ? (exercise.anatomyDistance ?? (overhead ? 2.08 : 1.88)) : overhead || exercise.targets.includes('lateral') ? 3.16 : 2.87;
    const focusY = anatomyPreview ? (exercise.lean ? .70 : overhead ? 1.04 : .91) : overhead ? .82 : .71;
    const focusZ = (anatomyPreview && exercise.lean ? .39 : .04) - .14 * Math.sin(azimuth) ** 2;
    camera.position.set(
      radius * Math.sin(azimuth) * Math.cos(elevation),
      focusY + radius * Math.sin(elevation),
      focusZ + radius * Math.cos(azimuth) * Math.cos(elevation),
    );
    camera.lookAt(0, focusY, focusZ);
    renderer.render(scene, camera);
  }

  const drag = { id: null, x: 0 };
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag.id = event.pointerId;
    drag.x = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag.id) return;
    azimuth -= (event.clientX - drag.x) * 0.009;
    drag.x = event.clientX;
    document.querySelectorAll('[data-view]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => { drag.id = null; });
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

  return (frame, preview) => {
    anatomyPreview = preview === 'anatomy';
    if (preview) [azimuth, elevation] = anatomyPreview ? [exercise.anatomyAzimuth, .08] : views.angle;
    pose(frame.pose, frame.forces, preview, frame.activity);
    if (moveCable) {
      const length = grips.left.getWorldPosition(leftHand).distanceTo(apparatus.outlet);
      moveCable(THREE.MathUtils.clamp((length - cableRestLength) * .5, 0, .67));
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
}

async function start() {
  const [three, { loadEcorche }] = await Promise.all([import('three'), import('./ecorche.js')]);
  const cable = Boolean(exercise.pulley);
  const [render, mj] = await Promise.all([
    createScene(three, loadEcorche),
    cable ? null : import('https://cdn.jsdelivr.net/npm/@mujoco/mujoco@4.0.1/mujoco.js')
      .then(({ default: loadMujoco }) => loadMujoco()),
  ]);
  const play = byId('play');
  const timeline = byId('timeline');
  const phaseLabel = byId('phase');
  const frames = cable ? Array.from({ length: 241 }, (_, index) => {
    const phase = index / 240;
    return {
      pose: samplePose(exercise, phase),
      activity: .47 + .42 * (1 - Math.cos(phase * 2 * Math.PI)) / 2,
    };
  }) : calculateFrames(mj, exercise);
  const phases = cable ? ['Рабочая фаза', 'Конец движения', 'Возврат']
    : exercise.startsHigh ? ['Опускание', 'Нижняя точка', 'Подъём']
      : ['Подъём', 'Верхняя точка', 'Опускание'];
  let position = 0;
  let previous = null;
  let animation = null;

  function display() {
    const frame = frames[Math.round(position * (frames.length - 1))];
    render(frame);
    timeline.value = Math.round(position * 1000);
    const phase = position < 0.035 || position > 0.965 ? 'Старт'
      : position < .47 ? phases[0] : position < .53 ? phases[1] : phases[2];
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
    document.body.classList.add('preview');
    function renderPreview() {
      const mode = location.hash === '#anatomy' ? 'anatomy' : preview;
      const phase = exercise[mode];
      render(frames[Math.round(phase * (frames.length - 1))], mode);
      document.body.dataset.preview = mode;
    }
    // Wait for the canvas to lay out at preview size before committing the frame.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    renderPreview();
    window.addEventListener('hashchange', renderPreview);
  } else {
    display();
    resume();
  }
  byId('controls').disabled = false;
  byId('status').hidden = true;
}

start().catch((error) => {
  console.error(error);
  byId('status').textContent = 'Не удалось запустить 3D. Проверь подключение и поддержку WebGL.';
});
