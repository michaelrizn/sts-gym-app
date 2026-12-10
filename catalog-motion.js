const columns = 4;
const frames = columns ** 2;
const loopSteps = 2 * (frames - 1);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visible = new Set();
const states = new WeakMap();
let animation = null;

function schedule() {
  if (animation === null && !reducedMotion.matches && !document.hidden && visible.size) {
    animation = requestAnimationFrame(draw);
  }
}

function draw(time) {
  animation = null;
  let playing = false;
  for (const element of visible) {
    const state = states.get(element);
    if (!state.ready) continue;
    playing = true;
    state.start ??= time;
    const steps = state.fullCycle ? frames : loopSteps;
    const step = Math.floor((time - state.start) * steps / state.duration) % steps;
    const frame = state.fullCycle ? step : Math.min(step, steps - step);
    if (state.frame === frame) continue;
    state.frame = frame;
    const { width, height } = state.canvas;
    state.context.drawImage(state.sprite, (frame % columns) * width,
      Math.floor(frame / columns) * height, width, height, 0, 0, width, height);
    state.canvas.hidden = false;
  }
  if (playing) schedule();
}

function prepare(element) {
  if (states.has(element) || reducedMotion.matches) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  const sprite = new Image();
  const state = { canvas, context, sprite, duration: Number(element.dataset.duration) * 1000, fullCycle: element.dataset.cycle === 'loop' };
  states.set(element, state);
  element.append(canvas);
  sprite.addEventListener('load', () => {
    canvas.width = sprite.naturalWidth / columns;
    canvas.height = sprite.naturalHeight / columns;
    state.ready = true;
    schedule();
  }, { once: true });
  sprite.src = element.dataset.sprite;
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(target);
        prepare(target);
      } else {
        visible.delete(target);
      }
    }
    schedule();
  }, { rootMargin: '0px', threshold: 0 });

  document.querySelectorAll('.exercise-preview').forEach((preview) => observer.observe(preview));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    if (reducedMotion.matches) {
      document.querySelectorAll('.exercise-preview canvas').forEach((canvas) => { canvas.hidden = true; });
      for (const element of visible) {
        const state = states.get(element);
        if (state) {
          state.frame = null;
          state.start = null;
        }
      }
    } else {
      for (const element of visible) {
        const state = states.get(element);
        if (state) state.frame = null;
        prepare(element);
      }
      schedule();
    }
  });
}
