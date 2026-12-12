// Run after tools/build.mjs. These checks complement the visual review in AGENTS.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exercises, muscles } from '../exercises.js';
import { attachmentExercises } from '../cable-attachments.js';
import { attachmentRig } from '../attachment-motion.js';
import { referencesFor } from './technique-references.mjs';
import { muscleReferencesFor } from './muscle-references.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const catalog = [...exercises, ...attachmentExercises.map(attachmentRig)];
const tracks = Object.assign({}, ...['attachment', 'lat-pulldown', 'standing-dumbbell', 'dumbbell-variant']
  .map(name => JSON.parse(read('models/' + name + '-poses.json'))));

for (const side of ['left', 'right']) {
  assert(muscles.brachialis.match.test(side + ' brachialis'));
  assert(!muscles.brachialis.match.test(side + ' coracobrachialis'));
  const shortHead = 'short head of ' + side + ' biceps femoris';
  assert(!muscles.hipHamstrings.match.test(shortHead));
  assert(muscles.hipHamstrings.match.test('long head of ' + side + ' biceps femoris'));
  assert(muscles.hamstrings.match.test(shortHead));
}
assert.equal(new Set(catalog.map(e => e.id)).size, catalog.length);
for (const exercise of catalog) {
  const { id, targets, profile, pattern, articulated, tower } = exercise;
  const html = read('exercises/' + id + '/index.html');
  assert(html.includes(targets.map(key => muscles[key].name.toLowerCase()).join(', ')), id);
  if (profile === 'hinge') assert(targets.includes('hipHamstrings') && !targets.includes('hamstrings'), id);
  if (profile === 'kneeCurl') assert(targets.includes('hamstrings'), id);
  for (const [section, entries] of [['technique', referencesFor(exercise).entries], ['muscle', muscleReferencesFor(exercise)]]) {
    const details = html.split('<details class="' + section + '-sources">')[1].split('</details>')[0];
    assert(new Set(entries.map(([, url]) => new URL(url).hostname.replace(/^www\./, ''))).size >= 5, id);
    for (const [, url, scope] of entries) assert(scope && details.includes(url.replaceAll('&', '&amp;')), id);
  }
  if (/хватом снизу/.test(exercise.title) && articulated) assert.equal(exercise.palm, 'up', id);
  if (!articulated) continue;
  const frames = tracks[id];
  assert(frames.length === 13 && frames.every(p => p.length === 42 && p.every(Number.isFinite)), id);
  if (pattern === 'row' && /наклон/.test(exercise.cues[0])) {
    assert(frames.every(p => p[5] > p[2] + .05), id);
  }
  if (pattern === 'shrug') {
    for (const i of [7, 13, 25, 31]) assert(frames.at(-1)[i] - frames[0][i] > .04, id);
  }
  if (exercise.equipmentId !== 'cableTower' || !['crunch', 'raise', 'curl', 'hammer', 'reverseCurl', 'squat'].includes(pattern)) continue;
  // Approximate free cable length using the planned midpoint between the hands.
  const outlet = [tower[0], exercise.pulley === 'high' ? 2.105 : .167, tower[1]];
  const length = frames.map(p => Math.hypot(...outlet.map((v, i) => v - (p[12+i] + p[30+i]) / 2)));
  const sign = pattern === 'squat' ? -1 : 1;
  assert(sign * (length.at(-1) - length[0]) > .05, id);
  assert(length.every((v, i) => !i || sign * (v - length[i-1]) > -.003), id);
}
console.log('Checked ' + catalog.length + ' exercises and ' + Object.keys(tracks).length + ' pose tracks.');
