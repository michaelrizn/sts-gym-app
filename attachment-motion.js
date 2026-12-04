const hipOutTower = [-.96, .31];
const hipInTower = [.94, .13];
const towardTower = [.26, .91];
const facePullTower = [.26, 1.30];
const awayFromTower = [.25, -.91];

const musclesByMotion = {
  pushdown: ['triceps'],
  ropePush: ['triceps'],
  vPush: ['triceps'],
  overhead: ['triceps'],
  curl: ['biceps', 'brachialis'],
  hammer: ['brachioradialis', 'brachialis', 'biceps'],
  reverseCurl: ['brachioradialis', 'brachialis'],
  facePull: ['posterior', 'upperBack', 'externalRotators'],
  crunch: ['abdominals'],
  pullThrough: ['gluteus', 'hamstrings'],
  straightPull: ['latissimus'],
  latPull: ['latissimus', 'biceps'],
  row: ['latissimus', 'upperBack', 'biceps'],
  highRow: ['posterior', 'upperBack'],
  raise: ['anterior'],
  deadlift: ['gluteus', 'hamstrings'],
  squat: ['quadriceps', 'gluteus'],
  shrug: ['upperTrapezius'],
  hipBack: ['gluteus', 'hamstrings'],
  hipOut: ['abductors'],
  hipIn: ['adductors'],
  kneeDrive: ['hipFlexors'],
  kneeCurl: ['hamstrings'],
  kneeExtension: ['quadriceps'],
  diagonal: ['gluteus', 'abductors'],
};

export function attachmentRig(exercise) {
  const { pattern, variant, attachment } = exercise;
  const cuff = attachment === 'ankle-cuff';
  const faceAway = ['overhead', 'pullThrough', 'kneeDrive', 'kneeExtension'].includes(pattern)
    || (pattern === 'raise' && attachment === 'rope');
  const tower = pattern === 'hipOut' ? hipOutTower : pattern === 'hipIn' ? hipInTower
    : pattern === 'facePull' ? facePullTower : faceAway ? awayFromTower : towardTower;
  const palm = /underhand/.test(variant) || pattern === 'curl' ? 'up'
    : attachment === 'rope' || attachment === 'parallel-grip' ? 'in' : 'down';
  return {
    ...exercise, articulated: true, cuff, palm,
    pulley: exercise.block.startsWith('Верхний') ? 'high' : 'low',
    tower, grip: 'pair', targets: musclesByMotion[pattern],
    anatomy: .31, overview: .31,
    anatomyAzimuth: pattern === 'facePull' || pattern === 'highRow' ? 1.87
      : pattern === 'hipIn' ? -.82 : pattern === 'crunch' || faceAway || cuff ? 1.13 : 1.54,
  };
}

export async function articulatedFrames(exercise) {
  const moduleUrl = new URL(import.meta.url);
  const file = exercise.equipmentId === 'latPulldown' ? 'lat-pulldown-poses.json'
    : exercise.standing ? 'standing-dumbbell-poses.json' : 'attachment-poses.json';
  const posesUrl = new URL('./models/' + file, moduleUrl);
  posesUrl.search = moduleUrl.search;
  const response = await fetch(posesUrl);
  if (!response.ok) throw new Error('Could not load attachment trajectories');
  const poses = (await response.json())[exercise.id];
  if (!poses) throw new Error('Missing trajectory for ' + exercise.id);
  return Array.from({ length: 241 }, (_, index) => {
    const progress = (1 - Math.cos(index / 240 * 2 * Math.PI)) / 2;
    const position = progress * (poses.length - 1);
    const start = Math.floor(position);
    const end = Math.min(start + 1, poses.length - 1);
    return {
      pose: poses[start].map((value, i) => value + (poses[end][i] - value) * (position - start)),
      activity: .47 + .42 * progress,
    };
  });
}
