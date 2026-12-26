import { benchVariants, standingVariants } from './dumbbell-variants.js';
import { exerciseMuscles } from './exercise-muscles.js';
import { latPulldownExercises } from './lat-pulldown-exercises.js';
import { cableExercises } from './cable-exercises.js';
import { standingDumbbellExercises } from './standing-dumbbells.js';

export const equipment = {
  uprightBench: { slug: 'upright-bench', title: 'Скамья с вертикальной спинкой', backrestDegrees: 90 },
  standingDumbbells: { slug: 'standing-dumbbells', title: 'Гантели стоя' },
  cableTower: { slug: 'single-cable-tower', title: 'Одиночная блочная рама' },
  latPulldown: { slug: 'lat-pulldown', title: 'Верхняя тяга с сиденьем' },
};

export const muscles = {
  teresMajor: { name: 'Большая круглая мышца', match: /teres major/, color: 0xffc385, scale: 180 },
  supraspinatus: { name: 'Надостная мышца', match: /supraspinatus/, color: 0xffc385, scale: 150 },
  serratus: { name: 'Передняя зубчатая мышца', match: /serratus anterior/, color: 0xffc385, scale: 150 },
  lowerTrapezius: { name: 'Нижняя часть трапециевидной мышцы', match: /ascending part.*trapezius/, color: 0xffc385, scale: 160 },
  spinalErectors: { name: 'Разгибатели позвоночника', match: /iliocostalis|longissimus|spinalis/, color: 0xffc385, scale: 180 },
  obliques: { name: 'Наружные и внутренние косые мышцы живота', match: /(?:internal|external) oblique$/, color: 0xffc385, scale: 150 },
  tensorFasciae: { name: 'Напрягатель широкой фасции бедра', match: /tensor fasciae latae/, color: 0xffc385, scale: 150 },
  sartorius: { name: 'Портняжная мышца', match: /sartorius/, color: 0xffc385, scale: 150 },
  gracilis: { name: 'Тонкая мышца', match: /gracilis/, color: 0xffc385, scale: 150 },
  levatorScapulae: { name: 'Мышца, поднимающая лопатку', match: /levator scapulae/, color: 0xffc385, scale: 150 },

  biceps: { name: 'Бицепс', match: /biceps brachii/, color: 0xff896e, scale: 230 },
  brachialis: { name: 'Плечевая мышца', match: /\bbrachialis$/, color: 0xffca78, scale: 190 },
  brachioradialis: { name: 'Плечелучевая мышца', match: /brachioradialis/, color: 0xffad6c, scale: 130 },
  anterior: { name: 'Передняя часть дельтовидной мышцы', match: /clavicular part.*deltoid/, color: 0xff896e, scale: 210 },
  lateral: { name: 'Средняя часть дельтовидной мышцы', match: /acromial part.*deltoid/, color: 0xffad6c, scale: 200 },
  triceps: { name: 'Трицепс', match: /triceps brachii/, color: 0xff896e, scale: 210 },
  posterior: { name: 'Задняя часть дельтовидной мышцы', match: /spinal part.*deltoid/, color: 0xff9678, scale: 190 },
  latissimus: { name: 'Широчайшая мышца спины', match: /latissimus dorsi/, color: 0xff896e, scale: 230 },
  upperBack: { name: 'Средняя трапеция и ромбовидные мышцы', match: /transverse part.*trapezius|rhomboid/, color: 0xffb16e, scale: 200 },
  chest: { name: 'Большая грудная мышца', match: /pectoralis major/, color: 0xff896e, scale: 230 },
  externalRotators: { name: 'Подостная и малая круглая мышцы', match: /infraspinatus|teres minor/, color: 0xffc385, scale: 190 },
  abdominals: { name: 'Прямая мышца живота', match: /rectus abdominis/, color: 0xff896e, scale: 200 },
  gluteus: { name: 'Большая ягодичная мышца', match: /gluteus maximus/, color: 0xff896e, scale: 230 },
  abductors: { name: 'Средняя и малая ягодичные мышцы', match: /gluteus (medius|minimus)/, color: 0xffad6c, scale: 190 },
  adductors: { name: 'Большая, длинная и короткая приводящие мышцы бедра', match: /adductor (magnus|longus|brevis)/, color: 0xff896e, scale: 200 },
  hipHamstrings: { name: 'Полусухожильная, полуперепончатая и длинная головка двуглавой мышцы бедра', match: /long head.*biceps femoris|semitendinosus|semimembranosus/, color: 0xffad6c, scale: 230 },
  hamstrings: { name: 'Мышцы задней поверхности бедра', match: /biceps femoris|semitendinosus|semimembranosus/, color: 0xffad6c, scale: 230 },
  quadriceps: { name: 'Квадрицепс', match: /rectus femoris|vastus (lateralis|medialis|intermedius)/, color: 0xff896e, scale: 230 },
  iliopsoas: { name: 'Подвздошно-поясничная мышца', match: /iliacus|psoas major/, color: 0xffad6c, scale: 180 },
  rectusFemoris: { name: 'Прямая мышца бедра', match: /rectus femoris/, color: 0xff957a, scale: 190 },
  gluteMedius: { name: 'Средняя ягодичная мышца', match: /gluteus medius/, color: 0xffad6c, scale: 190 },
  calves: { name: 'Икроножная и камбаловидная мышцы', match: /gastrocnemius|soleus/, color: 0xff956b, scale: 190 },
  upperTrapezius: { name: 'Верхняя трапециевидная мышца', match: /descending part.*trapezius/, color: 0xff896e, scale: 210 },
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
    grip: 'single', mass: 5, duration: 3,
    mechanism: 'original-curl', overview: .29, anatomy: .28, anatomyAzimuth: .62,
    cues: ['Сядь с опорой на спинку, поставь стопы на пол. Опусти рабочую руку рядом с бедром ладонью вперёд.', 'Согни локоть, сохраняя хват снизу и кисть на линии предплечья.', 'Плавно опусти гантель почти до выпрямления руки, удерживая локоть у корпуса.'],
    mistake: 'Выводить локоть вперёд и раскачивать корпус.',
  },
  {
    id: 'seated-hammer-curl', title: 'Молотковые сгибания с гантелями сидя',
    mass: 5,
    start: [0, 11, 0, 10, 78, 0], end: [0, 11, 0, 113, 78, 0],
    overview: .32, anatomy: .32,
    cues: ['Сядь с опорой на спинку и поставь стопы на пол. Держи гантели у бёдер ладонями друг к другу.', 'Сгибай локти, сохраняя нейтральный хват и прямые запястья.', 'Плавно опусти обе гантели, удерживая локти у корпуса.'],
    mistake: 'Разворачивать кисти вверх или помогать движению плечами.',
  },
  {
    id: 'seated-reverse-curl', title: 'Сгибания с гантелями обратным хватом сидя',
    mass: 3,
    start: [0, 10, 0, 14, 166, 0], end: [0, 10, 0, 105, 166, 0],
    overview: .33, anatomy: .32,
    cues: ['Сядь с опорой на спинку. Держи гантели хватом сверху, ладони обращены вниз, когда предплечья горизонтальны.', 'Сгибай локти, удерживая их у корпуса и сохраняя запястья на линии предплечий.', 'Плавно опусти гантели к бёдрам, сохраняя хват.'],
    mistake: 'Заламывать кисти под весом гантелей.',
  },
  {
    id: 'seated-shoulder-press', title: 'Жим гантелей над головой сидя',
    mass: 5,
    start: [26, 61, 73, 100, 118, 0], end: [14, 144, 105, 24, 114, 0],
    overview: .37, anatomy: .24, anatomyDistance: 2.26,
    cues: ['Поставь стопы на пол и обопрись на спинку. Держи гантели у плеч ладонями вперёд, локти немного впереди корпуса.', 'Выжми гантели вверх почти до выпрямления рук. Держи запястья над локтями.', 'Под контролем опусти гантели к плечам до комфортной глубины.'],
    mistake: 'Сильно прогибаться в пояснице или сталкивать гантели над головой.',
  },
  {
    id: 'seated-arnold-press', title: 'Жим Арнольда сидя',
    mass: 4,
    start: [36, -8, -12, 118, 3, 0], control: [42, 48, 61, 93, 134, 0], end: [14, 144, 105, 24, 114, 0],
    overview: .17, anatomy: .26, anatomyDistance: 2.26,
    cues: ['Обопрись на спинку и поставь стопы на пол. Держи гантели перед плечами ладонями к себе.', 'Выжимай гантели вверх одним движением, одновременно разводя локти и разворачивая ладони вперёд.', 'Плавно опусти гантели, одновременно возвращая локти перед корпусом и ладони к себе.'],
    mistake: 'Резко разворачивать плечи в нижней точке.',
  },
  {
    id: 'seated-lateral-raise', title: 'Подъёмы гантелей в стороны сидя',
    mass: 3,
    start: [0, 12, 0, 13, 53, 0], end: [9, 75, 20, 10, 103, 0],
    overview: .47, anatomy: .41, anatomyAzimuth: .54, anatomyDistance: 2.19,
    cues: ['Сядь устойчиво, стопы на полу. Опусти гантели по бокам и слегка согни локти.', 'Веди локти в стороны и немного вперёд примерно до уровня плеч, удерживая кисти на линии предплечий.', 'Опусти гантели, сохраняя мягкий сгиб локтя.'],
    mistake: 'Раскачиваться и начинать подъём с резкого пожимания плечами.',
  },
  {
    id: 'seated-front-raise', title: 'Подъёмы гантелей перед собой сидя',
    mass: 3,
    start: [8, 12, -8, 9, 123, 0], end: [78, 1, -22, 7, 158, 0],
    overview: .45, anatomy: .39,
    cues: ['Сядь прямо, опусти гантели по сторонам бёдер и слегка согни локти.', 'Подними руки вперёд примерно до уровня плеч, сохраняя небольшой сгиб локтей и прямые запястья.', 'Плавно опусти гантели, сохраняя корпус устойчивым.'],
    mistake: 'Отклоняться назад или подбрасывать гантели корпусом.',
  },
  {
    id: 'seated-overhead-triceps-extension', title: 'Разгибание рук с гантелью из-за головы сидя',
    grip: 'shared', mass: 6,
    start: [149, 12, -14, 19, 90, 0], end: [154, 10, -11, 102, 92, 0],
    startsHigh: true, overview: .31, anatomy: .31, anatomyAzimuth: 2.25,
    cues: ['Обопрись на спинку. Поддерживай верхнюю головку гантели обеими ладонями и начни с гантелью над головой.', 'Сгибай локти и опускай гантель за голову до комфортной глубины. Держи плечи рядом с головой.', 'Плавно разогни локти и верни гантель над головой, удерживая рёбра над тазом.'],
    mistake: 'Сильно разводить локти или прогибаться в пояснице.',
  },
  {
    id: 'seated-wrist-curl', title: 'Сгибания кистей с гантелями сидя',
    mass: 2, lean: 48,
    start: wristStart, end: wristEnd, overview: .34, anatomy: .34,
    cues: ['Наклонись вперёд, положи предплечья на бёдра ладонями вверх и вынеси кисти за колени.', 'Подними гантели сгибанием запястий. Предплечья лежат неподвижно, пальцы обхватывают грифы.', 'Плавно опусти кисти в пределах комфортной амплитуды.'],
    mistake: 'Отрывать предплечья от бёдер или разжимать пальцы.',
  },
  {
    id: 'seated-reverse-wrist-curl', title: 'Разгибания кистей с гантелями сидя',
    mass: 1.5, lean: 46,
    start: [26, -18, -15, 96, 170, 17], end: [26, -18, -15, 96, 170, -23],
    overview: .34, anatomy: .34,
    cues: ['Наклонись вперёд и положи предплечья на бёдра ладонями вниз, оставив кисти за коленями.', 'Подними тыльные стороны кистей разгибанием запястий, оставляя предплечья на бёдрах.', 'Плавно опусти кисти, сохраняя закрытый хват.'],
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

export const exercises = [...benchExercises, ...benchVariants, ...standingDumbbellExercises, ...standingVariants, ...cableExercises, ...latPulldownExercises].map((exercise) => ({ ...exercise, ...exerciseMuscles(exercise) }));
