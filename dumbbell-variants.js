const seated = 'Сядь с опорой на спинку и поставь стопы на пол. ';
const standing = 'Встань устойчиво, стопы на ширине таза. ';
const lowerSlow = 'Плавно верни гантели в исходное положение.';
const noSwing = 'Раскачивать туловище или подбрасывать гантели.';
const curlStart = [0, 10, 0, 10, 5, 0];
const curlEnd = [0, 10, 0, 114, 5, 0];
const pressStart = [26, 61, 73, 100, 118, 0];
const pressEnd = [14, 144, 105, 24, 114, 0];
const lateralStart = [0, 12, 0, 13, 53, 0];
const lateralEnd = [9, 75, 20, 10, 103, 0];

function curlWithTurn(id, title, setup) {
  return {
    id, title, profile: 'curl', techniqueFamily: 'supinatingCurl',
    alternate: true, start: [0, 10, 0, 10, 82, 0], end: curlEnd,
    cues: [setup + 'Опусти гантели ладонями к бёдрам.', 'Сгибай по одной руке, плавно разворачивая ладонь вверх. Локоть остаётся у корпуса.', 'Плавно опускай гантель, одновременно разворачивая предплечье ладонью к бедру. Повтори другой рукой.'],
    mistake: noSwing,
  };
}

function crossHammer(id, title, setup) {
  return {
    id, title, profile: 'hammer', techniqueFamily: 'crossHammer',
    alternate: true, start: [0, 10, 0, 10, 78, 0], end: [21, 2, -44, 110, 82, 0],
    cues: [setup + 'Держи гантели ладонями к бёдрам.', 'Подними одну гантель по диагонали к противоположной стороне груди, сохраняя нейтральный хват.', 'Медленно опусти руку и повтори с другой стороны.'],
    mistake: 'Разворачивать корпус или уводить локоть далеко вперёд.',
  };
}

function oneArmPress(id, title, setup) {
  return {
    id, title, profile: 'press', techniqueFamily: 'singlePress',
    grip: 'single', highReach: true, anatomyDistance: 2.26, start: pressStart, end: pressEnd,
    cues: [setup + 'Держи гантель у плеча, локоть немного впереди туловища.', 'Выжми гантель над плечом, сохраняя корпус вертикальным.', 'Плавно опусти гантель до комфортной глубины и повтори другой рукой.'],
    mistake: 'Наклоняться в сторону или вытягивать гантель поперёк головы.',
  };
}

function oneArmLateral(id, title, setup) {
  return {
    id, title, profile: 'lateral', techniqueFamily: 'singleLateral',
    grip: 'single', anatomyAzimuth: .53, anatomyDistance: 2.19, start: lateralStart, end: lateralEnd,
    cues: [setup + 'Опусти гантель сбоку, слегка согни рабочий локоть.', 'Подними руку в сторону и немного вперёд примерно до уровня плеча.', 'Плавно опусти руку по той же дуге и повтори с другой стороны.'],
    mistake: 'Наклоняться вбок или начинать подъём с резкого пожимания плечом.',
  };
}

export const benchVariants = [
  {
    id: 'seated-bilateral-curl', title: 'Одновременные сгибания рук с гантелями сидя',
    profile: 'curl', techniqueFamily: 'dumbbellCurl', start: curlStart, end: curlEnd,
    cues: [seated + 'Держи обе гантели ладонями вперёд.', 'Согни оба локтя одновременно, удерживая плечи у корпуса.', lowerSlow],
    mistake: noSwing,
  },
  curlWithTurn('seated-alternating-supination-curl', 'Попеременные сгибания с разворотом кисти сидя', seated),
  crossHammer('seated-cross-body-hammer', 'Молотковые сгибания по диагонали сидя', seated),
  {
    id: 'seated-neutral-grip-press', title: 'Жим гантелей нейтральным хватом сидя',
    profile: 'press', techniqueFamily: 'neutralPress', highReach: true, anatomyDistance: 2.26,
    start: [47, 39, 67, 96, 63, 0], end: [26, 136, 88, 17, 58, 0],
    cues: [seated + 'Подними гантели к плечам ладонями друг к другу.', 'Выжми гантели вверх, сохраняя нейтральный хват и кисти над локтями.', 'Под контролем опусти гантели к плечам.'],
    mistake: 'Разворачивать хват или прогибаться в пояснице.',
  },
  oneArmPress('seated-single-arm-press', 'Жим одной гантели сидя', seated),
  oneArmLateral('seated-single-arm-lateral', 'Подъём одной гантели в сторону сидя', seated),
  {
    id: 'seated-alternating-front-raise', title: 'Попеременные подъёмы гантелей перед собой сидя',
    profile: 'front', techniqueFamily: 'dumbbellFront', alternate: true,
    start: [8, 12, -8, 9, 123, 0], end: [78, 1, -22, 7, 158, 0],
    cues: [seated + 'Опусти руки у бёдер и слегка согни локти.', 'Подними одну гантель перед собой примерно до уровня плеча.', 'Плавно опусти гантель, затем повтори другой рукой.'],
    mistake: 'Отклоняться назад или поворачивать туловище вслед за гантелью.',
  },
  {
    id: 'seated-single-arm-triceps', title: 'Разгибание одной руки с гантелью из-за головы сидя',
    profile: 'triceps', techniqueFamily: 'singleTriceps', grip: 'single', highReach: true,
    startsHigh: true, anatomyAzimuth: 2.08, anatomyDistance: 2.26,
    start: [149, 3, -8, 20, 78, 0], end: [149, 3, -8, 96, 78, 0],
    cues: [seated + 'Подними гантель над рабочим плечом.', 'Держи плечо рядом с головой. Согни локоть и опусти гантель за голову до комфортной глубины.', 'Плавно разогни локоть. Затем повтори другой рукой.'],
    mistake: 'Сильно отводить локоть в сторону или прогибаться.',
  },
  {
    id: 'seated-bent-over-row', title: 'Тяга гантелей сидя в наклоне',
    profile: 'bentRow', techniqueFamily: 'seatedRow', pattern: 'bent-over-row',
    articulated: true, hingedSeat: true, palm: 'in', anatomyDistance: 2.40,
    cues: ['Сядь ближе к краю, поставь стопы на пол. Наклонись от таза с ровной спиной, опусти гантели по бокам от ног ладонями друг к другу.', 'Подтяни гантели по бокам к нижним рёбрам, сохраняя угол наклона.', 'Плавно опусти гантели под плечи.'],
    mistake: 'Резко выпрямлять корпус или поднимать плечи к ушам.',
  },
  {
    id: 'seated-bent-over-reverse-fly', title: 'Разведения гантелей сидя в наклоне',
    profile: 'reverseFly', techniqueFamily: 'seatedReverseFly', pattern: 'reverse-fly',
    articulated: true, hingedSeat: true, palm: 'in', anatomyDistance: 2.40, anatomyAzimuth: 2.32,
    cues: ['Сядь ближе к краю, поставь стопы на пол. Наклонись от таза с ровной спиной и опусти гантели под плечи.', 'Разведи руки в стороны с мягкими локтями, удерживая наклон корпуса.', 'Опусти гантели по той же дуге.'],
    mistake: 'Преобразовывать разведение в тягу, сгибая локти на подъёме.',
  },
].map((item) => ({
  equipmentId: 'uprightBench', grip: 'pair', scripted: true, mass: 3, duration: 3.8,
  anatomy: .22, overview: .22, anatomyAzimuth: .84, ...item,
}));

export const standingVariants = [
  {
    id: 'standing-dumbbell-reverse-curl', title: 'Сгибания гантелей обратным хватом стоя',
    profile: 'reverseCurl', techniqueFamily: 'dumbbellReverse',
    start: [0, 10, 0, 14, 166, 0], end: [0, 10, 0, 105, 166, 0],
    cues: [standing + 'Возьми гантели хватом сверху.', 'Согни локти, сохраняя кисти на линии предплечий.', lowerSlow],
    mistake: 'Заламывать кисти или поднимать плечи.',
  },
  {
    id: 'standing-dumbbell-arnold-press', title: 'Жим Арнольда стоя',
    profile: 'press', techniqueFamily: 'arnold', highReach: true,
    start: [36, -8, -12, 118, 3, 0], control: [42, 48, 61, 93, 134, 0], end: pressEnd,
    cues: [standing + 'Держи гантели перед плечами ладонями к себе.', 'Выжми гантели вверх, плавно разводя локти и разворачивая ладони вперёд.', 'При опускании верни локти вперёд и разверни ладони к себе.'],
    mistake: 'Подталкивать гантели коленями или прогибать поясницу.',
  },
  curlWithTurn('standing-dumbbell-alternating-supination-curl', 'Попеременные сгибания с разворотом кисти стоя', standing),
  crossHammer('standing-dumbbell-cross-body-hammer', 'Молотковые сгибания по диагонали стоя', standing),
  oneArmPress('standing-dumbbell-single-arm-press', 'Жим одной гантели стоя', standing),
  oneArmLateral('standing-dumbbell-single-arm-lateral', 'Подъём одной гантели в сторону стоя', standing),
  {
    id: 'standing-dumbbell-shrug', title: 'Шраги с гантелями стоя',
    profile: 'shrug', techniqueFamily: 'dumbbellShrug', shoulderTravel: .052,
    start: [0, 5, 0, 8, 78, 0], end: [0, 5, 0, 8, 78, 0], anatomyAzimuth: 2.55,
    cues: [standing + 'Опусти гантели по бокам, руки почти прямые.', 'Подними плечи вверх и сделай короткую паузу.', 'Медленно опусти плечи, сохраняя угол в локтях.'],
    mistake: 'Вращать плечами или тянуть гантели сгибанием локтей.',
  },
  {
    id: 'standing-dumbbell-split-squat', title: 'Сплит-приседания с гантелями',
    profile: 'splitSquat', techniqueFamily: 'splitSquat', pattern: 'split-squat',
    articulated: true, palm: 'in', startsHigh: true, fullBodyPreview: true,
    cues: ['Встань в разножку, гантели по бокам. Задняя пятка приподнята.', 'Опусти таз, сгибая оба колена. Переднее колено идёт по линии носка.', 'Поднимись через опору на переднюю стопу. Затем смени ноги.'],
    mistake: 'Заваливать переднее колено внутрь или отрывать переднюю пятку.',
  },
  {
    id: 'standing-dumbbell-reverse-lunge', title: 'Обратные выпады с гантелями',
    profile: 'splitSquat', techniqueFamily: 'reverseLunge', pattern: 'reverse-lunge',
    articulated: true, palm: 'in', startsHigh: true, fullBodyPreview: true,
    cues: ['Встань прямо, стопы на ширине таза, гантели по бокам.', 'Шагни назад и согни оба колена. Переднее колено движется по линии носка, вся передняя стопа остаётся на полу.', 'Поднимись и верни заднюю ногу в исходную стойку. Повтори другой ногой.'],
    mistake: 'Терять равновесие, ставя стопы на одну линию.',
  },
  {
    id: 'standing-dumbbell-calf-raise', title: 'Подъёмы на носки с гантелями стоя',
    profile: 'calfRaise', techniqueFamily: 'calfRaise', pattern: 'calf-raise',
    articulated: true, palm: 'in', fullBodyPreview: true, anatomyAzimuth: 2.19,
    cues: [standing + 'Держи гантели по бокам. Колени мягкие.', 'Подними обе пятки, сохраняя опору на подушечки стоп.', 'Плавно опусти пятки на пол.'],
    mistake: 'Подпрыгивать или перекатывать вес на наружный край стопы.',
  },
].map((item) => ({
  equipmentId: 'standingDumbbells', grip: 'pair', standing: true, mass: 4, duration: 3.8,
  anatomy: .22, overview: .22, anatomyAzimuth: .90, ...item,
}));
