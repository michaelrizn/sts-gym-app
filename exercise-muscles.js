const profiles = {
  splitSquat: [['quadriceps', 'gluteus'], 'большая приводящая и задняя группа мышц бедра помогают разгибать бедро. Средняя ягодичная и мышцы корпуса стабилизируют таз'],
  calfRaise: [['calves'], 'мышцы стопы и голени помогают сохранять равновесие'],
  curl: [['biceps', 'brachialis'], 'плечелучевая мышца'],
  hammer: [['brachioradialis', 'brachialis', 'biceps'], 'мышцы предплечья удерживают рукоять и стабилизируют запястье'],
  reverseCurl: [['brachioradialis', 'brachialis'], 'бицепс помогает сгибать локоть, разгибатели кисти стабилизируют запястье'],
  press: [['anterior', 'lateral', 'triceps'], 'верхняя и нижняя части трапециевидной мышцы и передняя зубчатая мышца участвуют во вращении лопатки'],
  lateral: [['lateral'], 'надостная мышца помогает отводить плечо. Трапециевидная и передняя зубчатая мышцы вращают лопатку вверх'],
  front: [['anterior'], 'ключичная часть большой грудной мышцы помогает сгибать плечо. Средняя часть дельтовидной мышцы также участвует в подъёме руки'],
  triceps: [['triceps'], 'локтевая мышца помогает разгибать локоть'],
  wristFlex: [['wristFlexors'], 'длинные сгибатели пальцев помогают сгибать кисть и удерживают гантель'],
  wristExtend: [['wristExtensors'], 'разгибатели пальцев могут помогать разгибанию кисти'],
  latPull: [['latissimus'], 'большая круглая и задняя часть дельтовидной мышцы помогают вести плечо вниз. Бицепс, плечевая и плечелучевая мышцы сгибают локоть. Трапециевидная и ромбовидные контролируют движение лопатки'],
  straightPull: [['latissimus'], 'большая круглая и задняя часть дельтовидной мышцы, длинная головка трицепса помогает разгибать плечо'],
  row: [['latissimus', 'upperBack'], 'задняя часть дельтовидной мышцы и сгибатели локтя (бицепс, плечевая и плечелучевая мышцы)'],
  bentRow: [['latissimus', 'upperBack'], 'задняя часть дельтовидной мышцы и сгибатели локтя (бицепс, плечевая и плечелучевая мышцы), разгибатели позвоночника удерживают наклон'],
  highRow: [['posterior', 'upperBack'], 'сгибатели локтя (бицепс, плечевая и плечелучевая мышцы)'],
  reverseFly: [['posterior', 'upperBack'], 'подостная и малая круглая мышцы помогают удерживать положение плеча'],
  facePull: [['posterior', 'upperBack', 'externalRotators'], 'сгибатели локтя помогают притянуть канат'],
  fly: [['chest'], 'передняя часть дельтовидной мышцы помогает сводить руку'],
  crunch: [['abdominals'], 'наружные и внутренние косые мышцы живота помогают сгибать туловище'],
  hinge: [['gluteus', 'hipHamstrings'], 'большая приводящая мышца помогает разгибать бедро, разгибатели позвоночника удерживают положение туловища'],
  squat: [['quadriceps', 'gluteus'], 'большая приводящая мышца помогает разгибать бедро, мышцы корпуса удерживают положение туловища'],
  shrug: [['upperTrapezius'], 'мышца, поднимающая лопатку'],
  hipBack: [['gluteus'], 'полусухожильная, полуперепончатая и длинная головка двуглавой мышцы бедра помогают разгибать бедро'],
  hipOut: [['abductors'], 'мышца, напрягающая широкую фасцию бедра, помогает отводить бедро'],
  hipIn: [['adductors'], 'тонкая и гребенчатая мышцы помогают приводить бедро'],
  kneeDrive: [['iliopsoas', 'rectusFemoris'], 'портняжная мышца и напрягатель широкой фасции помогают сгибать бедро'],
  kneeCurl: [['hamstrings'], 'икроножная мышца помогает сгибать колено'],
  kneeExtension: [['quadriceps'], 'сгибатели бедра удерживают приподнятое бедро, мышцы корпуса стабилизируют таз'],
  diagonal: [['gluteus', 'gluteMedius'], 'малая ягодичная и напрягатель широкой фасции помогают отведению, полусухожильная, полуперепончатая и длинная головка двуглавой мышцы бедра помогают разгибанию'],
};

const profilesById = {
  'seated-dumbbell-curl': 'curl',
  'seated-hammer-curl': 'hammer',
  'seated-reverse-curl': 'reverseCurl',
  'seated-shoulder-press': 'press',
  'seated-arnold-press': 'press',
  'seated-lateral-raise': 'lateral',
  'seated-front-raise': 'front',
  'seated-overhead-triceps-extension': 'triceps',
  'seated-wrist-curl': 'wristFlex',
  'seated-reverse-wrist-curl': 'wristExtend',
  'standing-dumbbell-biceps-curl': 'curl',
  'standing-dumbbell-hammer-curl': 'hammer',
  'standing-dumbbell-shoulder-press': 'press',
  'standing-dumbbell-lateral-raise': 'lateral',
  'standing-dumbbell-front-raise': 'front',
  'standing-dumbbell-triceps-extension': 'triceps',
  'standing-dumbbell-bent-over-row': 'bentRow',
  'standing-dumbbell-reverse-fly': 'reverseFly',
  'standing-dumbbell-squat': 'squat',
  'standing-dumbbell-romanian-deadlift': 'hinge',
  'cable-triceps-pushdown': 'triceps',
  'cable-high-pulldown': 'latPull',
  'cable-straight-arm-pulldown': 'straightPull',
  'cable-high-row': 'highRow',
  'cable-high-fly': 'fly',
  'cable-biceps-curl': 'curl',
  'cable-hammer-curl': 'hammer',
  'cable-front-raise': 'front',
  'cable-lateral-raise': 'lateral',
  'cable-low-row': 'row',
  'cable-parallel-grip-hinged-row': 'bentRow',
};

const profilesByPattern = {
  pushdown: 'triceps', ropePush: 'triceps', vPush: 'triceps', overhead: 'triceps',
  raise: 'front', deadlift: 'hinge', pullThrough: 'hinge',
};

const rearAnatomyViews = {
  latPull: 2.14, row: 2.21, bentRow: 2.25, hipBack: 2.12, diagonal: 2.12,
};

export function exerciseMuscles(exercise) {
  const profile = exercise.profile ?? profilesById[exercise.id] ?? profilesByPattern[exercise.pattern] ?? exercise.pattern;
  const entry = profiles[profile];
  if (!entry) throw new Error('Missing muscle profile for ' + exercise.id);
  const [targets, helpers] = entry;
  const assistingMuscles = profile === 'row' && ['rope', 'straight-bar', 'v-bar', 'lat-bar'].includes(exercise.attachment)
    ? helpers + ', разгибатели позвоночника удерживают наклон' : helpers;
  return { profile, targets, assistingMuscles, muscleView: rearAnatomyViews[profile] };
}
