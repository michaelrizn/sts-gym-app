import { access, mkdir, writeFile } from 'node:fs/promises';
import { equipment, exercises, muscles } from '../exercises.js';
import { cableAttachments, attachmentExercises } from '../cable-attachments.js';

const root = new URL('../', import.meta.url);
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const credits = `
  <p>Анатомическая модель <a href="https://github.com/Charleeh/ecorche">Écorché</a> доступна по <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Основана на <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a> © Database Center for Life Science (CC BY 4.0) и <a href="https://www.z-anatomy.com/">Z-Anatomy</a> Готье Кервена (CC BY-SA 4.0). Позы, анимация, окраска и анатомические превью в этом каталоге распространяются под CC BY-SA 4.0. <a href="https://github.com/Charleeh/ecorche/blob/320805e06aee51e2e6f6b22533eb2a59d43f2d4d/ATTRIBUTION.md">Полная атрибуция</a>.</p>
  <p>Скамья <a href="https://tevy.dev/models/weight-bench">tevy Adjustable Weight Bench</a> · CC0.</p>
  <p>Одиночная блочная рама адаптирована из <a href="https://www.innerscene.com/tools/library/3d-parts/cable-crossover-gym-machine-with-twin-weight-stacks-b49bb811">модели Innerscene</a> · CC0.</p>
  <p>Движок <a href="https://github.com/google-deepmind/mujoco/blob/main/LICENSE">MuJoCo</a> · графика <a href="https://github.com/mrdoob/three.js/blob/dev/LICENSE">Three.js</a>.</p>`;

function document(name, css, body, extra = '', attributes = '') {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#201e1c">
  <title>${escape(name)}</title>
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
  if (exercise.sources) {
    return `      <li><a class="card instruction-card" href="${href}" aria-labelledby="card-${exercise.id}" aria-describedby="cue-${exercise.id}">
        <p class="card-block">${escape(exercise.block)}</p>
        <h2 class="card-title" id="card-${exercise.id}">${escape(numberedTitle(exercise))} <span class="arrow" aria-hidden="true">›</span></h2>
        <p class="card-cue" id="cue-${exercise.id}">${escape(exercise.cues[1])}</p>
      </a></li>`;
  }
  const lazy = exercise.number === 1 ? '' : ' loading="lazy"';
  const targets = exercise.targets.map((id) => muscles[id].name).join(', ');
  return `      <li><a class="card exercise-card" href="${href}" aria-labelledby="card-${exercise.id}" aria-describedby="cue-${exercise.id}">
        <div class="exercise-preview" data-sprite="${base}previews/${exercise.id}-loop.webp" data-duration="${exercise.duration}">
          <img src="${base}previews/${exercise.id}-anatomy.webp" width="640" height="480" alt="${escape(targets)}"${lazy}>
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
${groups.map((group) => `    <li><a class="card equipment-card" href="./equipment/${group.slug}/" aria-labelledby="${group.slug}-title">
      <img src="./previews/${group.slug}.webp" width="720" height="450" alt="">
      <h2 class="card-title" id="${group.slug}-title">${escape(group.title)} <span class="arrow" aria-hidden="true">›</span></h2>
      <span class="count">${group.slug === cable.slug ? attachmentCount : group.exercises.length} упражнений</span>
    </a></li>`).join('\n')}
  </ul>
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

const imports = `
  <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}</script>
  <script type="module" src="../../exercise.js"></script>`;

function instructionPage(exercise, attachment) {
  return `<main>
  <header>
    <a class="back" href="../../equipment/${cable.slug}/${attachment.id}/">‹ ${escape(attachment.title)}</a>
    <h1>${escape(numberedTitle(exercise))}</h1>
  </header>
  <section class="technique">
    <p class="card-block">${escape(exercise.block)}</p>
    <h2>Техника</h2>
    <ol>${exercise.cues.map((cue) => `<li>${escape(cue)}</li>`).join('')}</ol>
    <p><strong>Типичная ошибка.</strong> ${escape(exercise.mistake)}</p>
    <p><strong>Целевые мышцы</strong> · ${escape(exercise.muscleNames)}.</p>
    <details>
      <summary>Источники по технике</summary>
      <ul>${exercise.sources.map(([label, url]) => `<li><a href="${escape(url)}">${escape(label)}</a></li>`).join('')}</ul>
    </details>
  </section>
</main>`;
}

function exercisePage(exercise, back) {
  const targetNames = exercise.targets.map((id) => muscles[id].name.toLowerCase()).join(', ');
  return `<main>
  <header>
    <a class="back" href="${back}">‹ К списку упражнений</a>
    <h1>${escape(numberedTitle(exercise))}</h1>
  </header>
  <section class="stage" id="stage" aria-label="Симуляция упражнения">
    <p id="status" role="status">Загрузка симуляции…</p>
  </section>
  <aside class="information">
    <details>
      <summary>Техника</summary>
      <ol>${exercise.cues.map((cue) => `<li>${escape(cue)}</li>`).join('')}</ol>
      <p><strong>Типичная ошибка.</strong> ${escape(exercise.mistake)}</p>
      <p class="exercise-muscles"><strong>Целевые мышцы</strong> · ${escape(targetNames)}.</p>
    </details>
    <details class="credits">
      <summary>Модели и лицензии</summary>
      <p>${exercise.pulley
        ? 'Анимация показывает траекторию движения. Подсветка отмечает целевые мышцы схематически.'
        : 'Подсветка показывает усилие в расчётной модели. Изменение формы мышц показано схематически.'}</p>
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

async function writeExercises(items, back, attachment) {
  for (const exercise of items) {
    const title = numberedTitle(exercise);
    const html = exercise.sources
      ? document(title, '../../catalog.css', instructionPage(exercise, attachment))
      : document(title, '../../exercise.css', exercisePage(exercise, back), imports, ` data-exercise="${exercise.id}"`);
    await writePage(`exercises/${exercise.id}/`, html);
  }
}

await Promise.all(attachments.map(({ preview }) => access(new URL(preview, root))));
await writePage('./', document('Тренажёры', './catalog.css', landing));
for (const group of groups) {
  const path = `equipment/${group.slug}/`;
  if (group.slug === cable.slug) {
    await writePage(path, document(group.title, '../../catalog.css', cablePage()));
    continue;
  }
  await writePage(path, document(group.title, '../../catalog.css',
    exerciseListing(group, '<a class="back" href="../../">‹ Тренажёры</a>', '../../'),
    '\n  <script type="module" src="../../catalog-motion.js"></script>'));
  await writeExercises(group.exercises, `../../${path}`);
}
for (const attachment of attachments) {
  const path = `equipment/${cable.slug}/${attachment.id}/`;
  const hasAnimations = attachment.id === 'single-handle';
  await writePage(path, document(attachment.title, '../../../catalog.css',
    exerciseListing(attachment, `<a class="back" href="../">‹ ${escape(cable.title)}</a>`, '../../../'),
    hasAnimations ? '\n  <script type="module" src="../../../catalog-motion.js"></script>' : ''));
  await writeExercises(attachment.exercises, `../../${path}`, attachment);
}
