import { cableExercises } from './cable-exercises.js';

export const equipment = {
  uprightBench: { slug: 'upright-bench', title: 'Скамья с вертикальной спинкой', backrestDegrees: 90 },
  cableTower: { slug: 'single-cable-tower', title: 'Одиночная блочная рама' },
};

export const muscles = {
  biceps: { name: 'Бицепс', match: /biceps brachii/, color: 0xff896e, scale: 230 },
  brachialis: { name: 'Плечевая мышца', match: /brachialis$/, color: 0xffca78, scale: 190 },
  brachioradialis: { name: 'Плечелучевая мышца', match: /brachioradialis/, color: 0xffad6c, scale: 130 },
  anterior: { name: 'Передняя часть дельтовидной мышцы', match: /clavicular part.*deltoid/, color: 0xff896e, scale: 210 },
  lateral: { name: 'Средняя часть дельтовидной мышцы', match: /acromial part.*deltoid/, color: 0xffad6c, scale: 200 },
  triceps: { name: 'Трицепс', match: /triceps brachii/, color: 0xff896e, scale: 210 },
  posterior: { name: 'Задняя часть дельтовидной мышцы', match: /spinal part.*deltoid/, color: 0xff9678, scale: 190 },
  latissimus: { name: 'Широчайшая мышца спины', match: /latissimus dorsi/, color: 0xff896e, scale: 230 },
  upperBack: { name: 'Средняя трапеция и ромбовидные мышцы', match: /transverse part.*trapezius|rhomboid/, color: 0xffb16e, scale: 200 },
  chest: { name: 'Большая грудная мышца', match: /pectoralis major/, color: 0xff896e, scale: 230 },
  wristFlexors: { name: 'Сгибатели запястья', match: /flexor carpi (radialis|ulnaris)/, color: 0xffad6c, scale: 150 },
  wristExtensors: { name: 'Разгибатели запястья', match: /extensor carpi (radialis|ulnaris)/, color: 0xffad6c, scale: 150 },
};

// Angles in degrees: shoulder flexion, abduction and rotation, elbow flexion,
// forearm pronation and wrist flexion. Zero pronation is the atlas’s supinated pose.
const wristStart = [24, -22, -16, 100, 12, -18];
const wristEnd = [24, -22, -16, 100, 12, 27];
const exercisesOnBench = [
  {
    id: 'seated-dumbbell-curl', title: 'Сгибание руки с гантелью сидя',
    targets: ['biceps', 'brachialis'], grip: 'single', mass: 5, duration: 3,
    mechanism: 'original-curl', overview: .29, anatomy: .28, anatomyAzimuth: .62,
    cues: ['Сядь с опорой на спинку и поставь стопы на пол.', 'Разверни ладонь вверх и согни руку, удерживая локоть рядом с корпусом.', 'Медленно опусти гантель, сохраняя кисть на линии предплечья.'],
    mistake: 'Выводить локоть вперёд и раскачивать корпус.',
  },
  {
    id: 'seated-hammer-curl', title: 'Молотковые сгибания с гантелями сидя',
    targets: ['brachioradialis', 'brachialis', 'biceps'], mass: 5,
    start: [0, 11, 0, 10, 78, 0], end: [0, 11, 0, 113, 78, 0],
    overview: .32, anatomy: .32,
    cues: ['Сядь прямо, опусти руки вдоль корпуса и поверни ладони друг к другу.', 'Поднимай гантели, не меняя хват и не выводя локти вперёд.', 'Опусти обе гантели под контролем.'],
    mistake: 'Разворачивать кисти вверх или помогать движению плечами.',
  },
  {
    id: 'seated-reverse-curl', title: 'Сгибания с гантелями обратным хватом сидя',
    targets: ['brachioradialis', 'brachialis', 'wristExtensors'], mass: 3,
    start: [0, 10, 0, 14, 166, 0], end: [0, 10, 0, 105, 166, 0],
    overview: .33, anatomy: .32,
    cues: ['Возьми гантели хватом сверху, тыльная сторона кисти обращена вверх при согнутом локте.', 'Сгибай локти, удерживая плечо рядом с корпусом и кисть прямо.', 'Плавно вернись к исходному положению.'],
    mistake: 'Заламывать кисти под весом гантелей.',
  },
  {
    id: 'seated-shoulder-press', title: 'Жим гантелей над головой сидя',
    targets: ['anterior', 'lateral', 'triceps'], mass: 5,
    start: [26, 61, 73, 100, 118, 0], end: [14, 144, 105, 24, 114, 0],
    overview: .37, anatomy: .24,
    cues: ['Сядь с опорой на спинку, гантели на уровне плеч, локти немного впереди корпуса.', 'Выжми гантели вверх. Держи предплечья под гантелями и запястья прямо.', 'Опусти гантели до удобной глубины.'],
    mistake: 'Сильно прогибаться в пояснице или сталкивать гантели над головой.',
  },
  {
    id: 'seated-arnold-press', title: 'Жим Арнольда сидя',
    targets: ['anterior', 'lateral', 'triceps'], mass: 4,
    start: [36, -8, -12, 118, 3, 0], middle: [38, 58, 64, 101, 131, 0], end: [14, 144, 105, 24, 114, 0],
    overview: .17, anatomy: .26,
    cues: ['Начни с гантелями у плеч, ладонями к себе и локтями перед корпусом.', 'Разводи локти, плавно разворачивай ладони вперёд и выжимай гантели вверх.', 'Опусти гантели и верни ладони к себе в обратном порядке.'],
    mistake: 'Резко разворачивать плечи в нижней точке.',
  },
  {
    id: 'seated-lateral-raise', title: 'Подъёмы гантелей в стороны сидя',
    targets: ['lateral', 'anterior'], mass: 3,
    start: [0, 12, 0, 13, 53, 0], end: [9, 75, 20, 10, 103, 0],
    overview: .47, anatomy: .41, anatomyAzimuth: .54,
    cues: ['Сядь прямо и слегка согни локти.', 'Подними руки через стороны немного впереди корпуса примерно до уровня плеч.', 'Опусти гантели, сохраняя мягкий сгиб локтя.'],
    mistake: 'Поднимать плечи к ушам или бросать гантели вниз.',
  },
  {
    id: 'seated-front-raise', title: 'Подъёмы гантелей перед собой сидя',
    targets: ['anterior', 'lateral'], mass: 3,
    start: [8, 12, -8, 9, 123, 0], end: [78, 1, -22, 7, 158, 0],
    overview: .45, anatomy: .39,
    cues: ['Сядь прямо, опусти гантели по сторонам бёдер и слегка согни локти.', 'Подними руки вперёд примерно до высоты плеч.', 'Плавно опусти гантели, сохраняя корпус устойчивым.'],
    mistake: 'Помогать себе наклоном назад.',
  },
  {
    id: 'seated-overhead-triceps-extension', title: 'Разгибание рук с гантелью из-за головы сидя',
    targets: ['triceps'], grip: 'shared', mass: 6,
    start: [154, 10, -11, 102, 92, 0], end: [149, 12, -14, 27, 90, 0],
    overview: .26, anatomy: .22, anatomyAzimuth: 2.25,
    cues: ['Возьми гантель за верхнюю головку обеими руками и подними её над головой.', 'Согни локти и опусти гантель за голову, удерживая плечи устойчивыми.', 'Разогни локти и верни гантель над головой.'],
    mistake: 'Сильно разводить локти или прогибаться в пояснице.',
  },
  {
    id: 'seated-wrist-curl', title: 'Сгибания кистей с гантелями сидя',
    targets: ['wristFlexors'], mass: 2, lean: 48,
    start: wristStart, end: wristEnd, overview: .34, anatomy: .34,
    cues: ['Наклонись вперёд, положи предплечья на бёдра ладонями вверх и вынеси кисти за колени.', 'Согни кисти вверх, удерживая предплечья на опоре.', 'Плавно опусти гантели в удобной амплитуде.'],
    mistake: 'Отрывать предплечья от бёдер или разжимать пальцы.',
  },
  {
    id: 'seated-reverse-wrist-curl', title: 'Разгибания кистей с гантелями сидя',
    targets: ['wristExtensors'], mass: 1.5, lean: 46,
    start: [26, -18, -15, 96, 170, 17], end: [26, -18, -15, 96, 170, -23],
    overview: .34, anatomy: .34,
    cues: ['Наклонись вперёд и положи предплечья на бёдра ладонями вниз, оставив кисти за коленями.', 'Подними тыльные стороны кистей, не отрывая предплечий от опоры.', 'Контролируй опускание и держи гантели всей кистью.'],
    mistake: 'Компенсировать движением локтей или плеч.',
  },
];

const benchExercises = exercisesOnBench.map((exercise) => ({
  equipmentId: 'uprightBench',
  grip: 'pair',
  duration: 3.4,
  anatomyAzimuth: 1.03,
  ...exercise,
}));

export const exercises = [...benchExercises, ...cableExercises];
