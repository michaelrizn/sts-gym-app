import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { equipment, exercises, muscles } from '../exercises.js';
import { cableAttachments, attachmentExercises } from '../cable-attachments.js';
import { referencesFor } from './technique-references.mjs';
import { muscleReferencesFor } from './muscle-references.mjs';
import {hybridExercise} from '../catalog-hybrid.js';

const root = new URL('../', import.meta.url);
const sceneSources = await Promise.all([
  'exercise.js', 'catalog-hybrid.js', 'catalog-grip.js', 'catalog-warm.js', 'test/grip-constraint.js', 'test/orbit.js','catalog-motion.js', 'ecorche.js', 'cable-tower.js', 'attachment-motion.js', 'cable-attachments.js', 'exercises.js', 'models/attachment-poses.json',
  'standing-dumbbells.js', 'dumbbell.js', 'models/standing-dumbbell-poses.json',
  'lat-pulldown-exercises.js', 'lat-pulldown.js', 'cable-accessory.js', 'models/lat-pulldown-poses.json',
  'exercise-muscles.js', 'cable-exercises.js', 'dumbbell-variants.js', 'models/dumbbell-variant-poses.json',
].map((path) => readFile(new URL(path, root))));
const sceneHash = createHash('sha256');
sceneSources.forEach((source) => sceneHash.update(source));
const sceneRevision = `?v=${sceneHash.digest('hex').slice(0, 10)}`;
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const credits = `
  <p>Анатомическая модель <a href="https://github.com/Charleeh/ecorche">Écorché</a> доступна по <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Основана на <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a> © Database Center for Life Science (CC BY 4.0) и <a href="https://www.z-anatomy.com/">Z-Anatomy</a> Готье Кервена (CC BY-SA 4.0). Позы, анимация, окраска и анатомические превью в этом каталоге распространяются под CC BY-SA 4.0. <a href="https://github.com/Charleeh/ecorche/blob/320805e06aee51e2e6f6b22533eb2a59d43f2d4d/ATTRIBUTION.md">Полная атрибуция</a>.</p>
  <p>Скамья <a href="https://tevy.dev/models/weight-bench">tevy Adjustable Weight Bench</a> · CC0.</p>
  <p>Одиночная блочная рама адаптирована из <a href="https://www.innerscene.com/tools/library/3d-parts/cable-crossover-gym-machine-with-twin-weight-stacks-b49bb811">модели Innerscene</a> · CC0.</p>
  <p>Тренажёр <a href="https://vinish.dev/free-3d-models/gym-equipment">Lat Pulldown, Vinish.Dev</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Трос и сменные рукояти адаптированы для анимации.</p>
  <p>Движок <a href="https://github.com/google-deepmind/mujoco/blob/main/LICENSE">MuJoCo</a> · графика <a href="https://github.com/mrdoob/three.js/blob/dev/LICENSE">Three.js</a>.</p>`;

function document(name, css, body, extra = '', attributes = '') {
  const base = css.replace(/[^/]+$/, '');
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#201e1c">
  <title>${escape(name)}</title>
  <link rel="manifest" href="${base}manifest.webmanifest">
  <link rel="apple-touch-icon" href="${base}icons/apple-touch-icon.png">
  ${base==='./' ? '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}</script>\n  ' : ''}<script type="module" src="${base}pwa.js"></script>
  <link rel="stylesheet" href="${css.replace(/[^/]+$/, 'theme.css')}">
  <link rel="stylesheet" href="${css}">${extra}
</head>
<body${attributes}>
${body}
</body>
</html>
`;
}

function numberedTitle(exercise) {
  return `${exercise.number}. ${exercise.title}`;
}

function listingCard(exercise, base) {
  const href = `${base}exercises/${exercise.id}/`;
  const lazy = exercise.number === 1 ? '' : ' loading="lazy"';
  const targets = exercise.targets.map((id) => muscles[id].name).join(', ');
  return `      <li><a class="card exercise-card" href="${href}" aria-labelledby="card-${exercise.id}" aria-describedby="cue-${exercise.id}">
        <div class="exercise-preview" data-sprite="${base}previews/${exercise.id}-loop.webp${sceneRevision}" data-duration="${exercise.duration}"${exercise.alternate ? ' data-cycle="loop"' : ''}>
          <img src="${base}previews/${exercise.id}-anatomy.webp${sceneRevision}" width="640" height="480" alt="${escape(targets)}"${lazy}>
        </div>
        <div class="exercise-copy">
          <h2 class="card-title" id="card-${exercise.id}">${escape(numberedTitle(exercise))} <span class="arrow" aria-hidden="true">›</span></h2>
          <p id="cue-${exercise.id}">${escape(exercise.cues[1])}</p>
        </div>
      </a></li>`;
}

const numberExercises = (items) => items.map((exercise, index) => ({ ...exercise, number: index + 1 }));
const groups = Object.entries(equipment).map(([id, item]) => ({
  ...item,
  exercises: numberExercises(exercises.filter((exercise) => exercise.equipmentId === id)),
}));
const cable = equipment.cableTower;
const attachments = cableAttachments.map((attachment) => ({
  ...attachment,
  preview: `previews/attachments/${attachment.id}.webp`,
  exercises: numberExercises(attachment.id === 'single-handle'
    ? exercises.filter((exercise) => exercise.equipmentId === 'cableTower')
    : attachmentExercises.filter((exercise) => exercise.attachment === attachment.id)),
}));
const attachmentCount = attachments.reduce((sum, attachment) => sum + attachment.exercises.length, 0);

const licensing = `<footer><details><summary>Модели и лицензии</summary>${credits}</details></footer>`;
const landing = `<main>
  <header><h1>Тренажёры</h1></header>
  <ul class="equipment-list">
${groups.map((group) => `    <li><a class="card exercise-card equipment-card" href="./equipment/${group.slug}/" aria-labelledby="${group.slug}-title">
      <div class="exercise-preview"><img src="./previews/${group.slug}.webp" width="720" height="450" alt=""></div>
      <div class="exercise-copy">
        <h2 class="card-title" id="${group.slug}-title">${escape(group.title)} <span class="arrow" aria-hidden="true">›</span></h2>
        <p class="count">${group.slug === cable.slug ? attachmentCount : group.exercises.length} упражнений</p>
      </div>
    </a></li>`).join('\n')}
  </ul>
  <section class="attachment-section test-section" aria-labelledby="test-title">
    <h2 id="test-title">Тест</h2>
    <a class="card exercise-card equipment-card" href="./test/">
      <div class="exercise-preview"><img src="./previews/lat-pulldown.webp" width="720" height="450" alt=""></div>
      <div class="exercise-copy">
        <h3 class="card-title">Сравнение верхней тяги <span class="arrow" aria-hidden="true">›</span></h3>
        <p>3 метода · 3 варианта хвата</p>
      </div>
    </a>
  </section>
  ${licensing}
</main>`;

function exerciseListing(group, back, base) {
  return `<main>
  <header>
    ${back}
    <h1>${escape(group.title)}</h1>
  </header>
  <ul class="exercise-list" aria-label="Упражнения">
${group.exercises.map((exercise) => listingCard(exercise, base)).join('\n')}
  </ul>
  ${licensing}
</main>`;
}

function cablePage() {
  return `<main>
  <header>
    <a class="back" href="../../">‹ Тренажёры</a>
    <h1>${escape(cable.title)}</h1>
  </header>
  <section class="attachment-section" aria-labelledby="attachments-title">
    <h2 id="attachments-title">Насадки</h2>
    <ul class="attachment-list">
${attachments.map((item) => `      <li><a class="card exercise-card" href="./${item.id}/">
        <div class="exercise-preview">
          <img src="../../${item.preview}" width="432" height="288" alt="">
        </div>
        <div class="exercise-copy">
          <h3 class="card-title">${escape(item.title)} <span class="arrow" aria-hidden="true">›</span></h3>
          <p>${item.exercises.length} упражнений</p>
        </div>
      </a></li>`).join('\n')}
    </ul>
  </section>
  ${licensing}
</main>`;
}

function exerciseImports() {
  const imports = {
    three: 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js',
    'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/',
  };
  for (const module of ['ecorche', 'exercises', 'cable-tower', 'cable-attachments', 'attachment-motion',
    'standing-dumbbells', 'dumbbell', 'lat-pulldown-exercises', 'lat-pulldown', 'cable-accessory',
    'exercise-muscles', 'cable-exercises', 'dumbbell-variants', 'catalog-hybrid', 'catalog-grip', 'test/grip-constraint', 'test/orbit']) {
    const url = `../../${module}.js`;
    imports[url] = url + sceneRevision;
  }
  return `
  <script type="importmap">${JSON.stringify({ imports })}</script>
  <script type="module" src="../../exercise.js${sceneRevision}"></script>`;
}

function exercisePage(exercise, back) {
  const hybrid=hybridExercise(exercise);
  const rows=[...exercise.targets,...hybrid.hybridHelpers].filter((v,i,a)=>a.indexOf(v)===i).map(id=>'<li data-muscle="'+id+'"><span>'+escape(muscles[id].name)+' <small>('+ (exercise.targets.includes(id)?'целевая':hybrid.hybridStabilizers.includes(id)?'стабилизатор':'помощник')+')</small></span><output>—</output></li>').join('');
  const targetNames = exercise.targets.map((id) => muscles[id].name.toLowerCase()).join(', ');
  const references = referencesFor(exercise).entries.map(([label, url, scope]) =>
    `<li><a href="${escape(url)}">${escape(label)}</a> · ${escape(scope)}</li>`).join('');
  const muscleReferences = muscleReferencesFor(exercise).map(([label, url, scope]) =>
    `<li><a href="${escape(url)}">${escape(label)}</a> · ${escape(scope)}</li>`).join('');
  const attachment = exercise.equipmentId === 'latPulldown'
    ? cableAttachments.find(({ id }) => id === exercise.attachment)
    : null;
  return `<main>
  <header>
    <a class="back" href="${back}">‹ К списку упражнений</a>
    <h1>${escape(numberedTitle(exercise))}</h1>
    <p class="model-subtitle">Écorché + MyoSim + MuJoCo · интерактивная 3D-сцена</p>
  </header>
  <section class="stage" id="stage" aria-label="Симуляция упражнения">
    <img id="stage-poster" src="../../previews/${exercise.id}-anatomy.webp${sceneRevision}" alt="">
    <p id="status" role="status">Подготовка интерактивной 3D-сцены…</p>
  </section>
  <div class="orbit-controls"><p>Один палец — вращение, два — масштаб. На компьютере: мышь и колесо.</p>
    <div><button id="zoom-in" type="button" aria-label="Приблизить">+</button><button id="zoom-out" type="button" aria-label="Отдалить">−</button><button id="zoom-reset" type="button">Сброс камеры</button></div>
  </div>
  <aside class="information">
    <details open class="model-panel"><summary>Мышцы · <span id="load-title">Расчёт</span></summary>
      <p>Оранжевый — целевые, золотистый — помощники, голубой — стабилизаторы. Числа: расчётная активная сила, левая / правая сторона; «—» — нет надёжной оценки.</p>
      <p id="model-status" role="status">Подготовка данных…</p><ul id="model-muscles">${rows}</ul>
      <p>Модель выполняет расчёт при заданной позе, без индивидуальной калибровки и без динамических сил. Не является измеренной активностью мышц или рекомендацией по весу.</p>
    </details>
    <details>
      <summary>Техника</summary>
      ${exercise.block ? `<p class="exercise-muscles">${escape(exercise.block)}</p>` : ''}
      ${attachment ? `<figure class="exercise-attachment">
        <img src="../../previews/attachments/${attachment.id}.webp" alt="" width="160" height="120" loading="lazy">
        <figcaption>${escape(attachment.title)}</figcaption>
      </figure>` : ''}
      <ol>${exercise.cues.map((cue) => `<li>${escape(cue)}</li>`).join('')}</ol>
      <p><strong>Типичная ошибка.</strong> ${escape(exercise.mistake)}</p>
      <p class="exercise-muscles"><strong>Целевые мышцы</strong> · ${escape(targetNames)}.</p>
      ${exercise.assistingMuscles ? `<p class="exercise-muscles"><strong>Также участвуют</strong> · ${escape(exercise.assistingMuscles)}.</p>` : ''}
      <details class="muscle-sources">
        <summary>Источники по мышцам</summary>
        <ul>${muscleReferences}</ul>
      </details>
      <details class="technique-sources">
        <summary>Источники по технике</summary>
        <ul>${references}</ul>
      </details>
    </details>
    <details class="credits">
      <summary>Модели и лицензии</summary>
      <p>Переход между позами задан траекторией. Нагрузка рассчитана офлайн в MyoSim (0.3.0, myofullbody) и MuJoCo 4.2.0; неподдерживаемые мышцы показаны качественно.</p>
      <p><a href="https://github.com/MyoHub/myo_sim">MyoSim</a> · используемые расчёты и ограничения описаны в журнале проекта.</p>
      ${credits}
    </details>
  </aside>
</main>
<div class="dock">
  <fieldset id="controls" disabled class="controls" aria-label="Управление симуляцией">
    <div class="timeline">
      <input id="timeline" type="range" min="0" max="1000" value="0" aria-label="Фаза повтора">
      <span id="phase">Старт</span>
    </div>
    <div class="buttons">
      <button id="play" type="button">Пуск</button>
      <div class="views" role="group" aria-label="Ракурс">
        <button type="button" data-view="front" aria-pressed="false">Спереди</button>
        <button type="button" data-view="side" aria-pressed="false">Сбоку</button>
        <button type="button" data-view="back" aria-pressed="false">Сзади</button>
        <button type="button" data-view="angle" aria-pressed="true">Под углом</button>
      </div>
    </div>
  </fieldset>
</div>`;
}

async function writePage(path, html) {
  const directory = new URL(path, root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

async function writeExercises(items, back) {
  for (const exercise of items) {
    await writePage(`exercises/${exercise.id}/`, document(
      numberedTitle(exercise), '../../exercise.css', exercisePage(exercise, back),
      exerciseImports(), ` data-exercise="${exercise.id}"`,
    ));
  }
}

const previewFiles = [
  ...groups.map(({ slug }) => `previews/${slug}.webp`),
  ...attachments.map(({ preview }) => preview),
  ...[...exercises, ...attachmentExercises].flatMap(({ id }) =>
    [`previews/${id}-anatomy.webp`, `previews/${id}-loop.webp`]),
];
await Promise.all(previewFiles.map((path) => access(new URL(path, root))));
await writePage('./', document('Тренажёры', './catalog.css', landing));
for (const group of groups) {
  const path = `equipment/${group.slug}/`;
  if (group.slug === cable.slug) {
    await writePage(path, document(group.title, '../../catalog.css', cablePage()));
    continue;
  }
  await writePage(path, document(group.title, '../../catalog.css',
    exerciseListing(group, '<a class="back" href="../../">‹ Тренажёры</a>', '../../'),
    `\n  <script type="module" src="../../catalog-motion.js${sceneRevision}"></script>`));
  await writeExercises(group.exercises, `../../${path}`);
}
for (const attachment of attachments) {
  const path = `equipment/${cable.slug}/${attachment.id}/`;
  await writePage(path, document(attachment.title, '../../../catalog.css',
    exerciseListing(attachment, `<a class="back" href="../">‹ ${escape(cable.title)}</a>`, '../../../'),
    `\n  <script type="module" src="../../../catalog-motion.js${sceneRevision}"></script>`));
  await writeExercises(attachment.exercises, `../../${path}`);
}

await import('./update-pwa-version.mjs');
