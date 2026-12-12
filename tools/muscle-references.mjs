import { techniques } from './technique-references.mjs';

const from = (family, publisher, scope) => {
  const match = techniques[family].entries.find(([author]) => author === publisher);
  if (!match) throw new Error('Missing reference: ' + family + ' / ' + publisher);
  return [publisher, match[1], scope];
};
const upper = (scope) => ['OpenStax', 'https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs', scope];
const lower = (scope) => ['OpenStax', 'https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs', scope];
const hip = (scope) => ['Kenhub', 'https://www.kenhub.com/en/library/anatomy/hip-joint', scope];
const medialThigh = (scope) => ['TeachMeAnatomy', 'https://teachmeanatomy.info/lower-limb/muscles/thigh/medial-compartment/', scope];
const gluteal = (scope) => ['TeachMeAnatomy', 'https://teachmeanatomy.info/lower-limb/muscles/gluteal-region/', scope];
const cuff = (scope) => from('hipBack', 'MakeIt', scope);
const aceShoulder = (scope) => ['ACE', 'https://www.acefitness.org/continuing-education/certified/september-2025/8951/a-pro-s-guide-to-muscle-mechanics-the-shoulders/', scope];
const curlGrips = ['Marcolin и соавт. · PeerJ', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6047503/', 'ЭМГ бицепса и плечелучевой мышцы, хват и снаряд различаются'];
const raiseStudy = (scope) => ['Coratella и соавт. · IJERPH', 'https://www.mdpi.com/1660-4601/17/17/6015', scope];
const upperLimb = (scope) => ['Kenhub', 'https://www.kenhub.com/en/library/anatomy/upper-limb-muscles-and-movements', scope];

const evidence = {
  splitSquat: [
    from('splitSquat', 'StrengthLog', 'квадрицепс и ягодичные при сплит-приседе'),
    from('reverseLunge', 'Muscle & Strength', 'квадрицепс и ягодичные при сплит-приседе с гантелями'),
    from('reverseLunge', 'BarBend', 'роль передней ноги и стабилизация туловища'),
    from('splitSquat', 'NASM', 'разгибатели бедра и колена в близком суставном движении'),
    lower('разгибание бедра, разгибание колена и стабилизация таза'),
  ],
  calfRaise: [
    from('calfRaise', 'StrengthLog', 'икроножная и камбаловидная при подъёме стоя'),
    from('calfRaise', 'Muscle & Fitness', 'целевая область в подъёме с гантелями'),
    from('calfRaise', 'BarBend', 'мышцы голени при подъёме пяток стоя'),
    from('calfRaise', 'PureGym', 'работа икр при подъёме стоя'),
    lower('подошвенное сгибание и мышечная анатомия голени'),
  ],
  curl: [
    from('standingCurl', 'StrengthLog', 'бицепс и другие сгибатели локтя при сгибании с гантелями'),
    ['MAJOR FITNESS', 'https://www.majorfitness.com/blogs/training-tips/dumbbell-curls', 'участие бицепса, плечевой и плечелучевой мышц'],
    ['RepCount', 'https://www.repcountapp.com/exercises/dumbbell-biceps-curl', 'те же сгибатели локтя при хвате ладонью вверх'],
    upper('анатомия сгибателей локтя'), curlGrips,
  ],
  hammer: [
    from('standingHammer', 'StrengthLog', 'сгибатели локтя при нейтральном хвате'),
    from('standingHammer', 'Legion Athletics', 'бицепс, плечевая и плечелучевая мышцы'),
    ['Your PT', 'https://www.your-pt.com/exercises/hammer-curl/', 'роль нейтрального хвата и сгибателей локтя'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/hammer-curl/', 'сгибатели локтя при молотковом сгибании'],
    upper('анатомия трёх сгибателей локтя'),
  ],
  reverseCurl: [
    from('dumbbellReverse', 'StrengthLog', 'сгибатели локтя при пронации'),
    from('dumbbellReverse', 'A Human Web', 'плечевая, плечелучевая и бицепс при обратном хвате'),
    ['MAJOR FITNESS', 'https://www.majorfitness.com/blogs/training-tips/dumbbell-curls', 'вклад бицепса при пронации относительно других хватов'],
    ['RepCount', 'https://www.repcountapp.com/exercises/reverse-dumbbell-curl', 'мышцы в варианте с гантелями'],
    upperLimb('разгибатели кисти и их функция'),
  ],
  press: [
    from('shoulderPress', 'StrengthLog', 'передняя и средняя дельта, трицепс при жиме'),
    from('shoulderPress', 'Legion Athletics', 'основные мышцы жима гантелей'),
    from('arnold', 'BarBend', 'дельтовидная мышца и трицепс в жиме с разворотом'),
    aceShoulder('действия дельтовидной мышцы и мышц лопатки'),
    upper('разгибание локтя и вращение лопатки'),
  ],
  lateral: [
    from('dumbbellLateral', 'StrengthLog', 'работа средней дельты при отведении плеча'),
    from('standingLateral', 'Legion Athletics', 'средняя дельта при подъёме гантелей'),
    from('cableLateral', 'Gravitus', 'средняя дельта при отведении на блоке'),
    raiseStudy('ЭМГ частей дельты в разных вариантах отведения с гантелями'),
    upper('действия надостной, трапециевидной и передней зубчатой мышц'),
  ],
  front: [
    from('dumbbellFront', 'StrengthLog', 'передняя дельта при подъёме перед собой'),
    from('standingFront', 'IFA', 'основные мышцы подъёма рук вперёд'),
    from('cableFront', 'MAJOR FITNESS', 'передняя дельта и верх грудной мышцы на блоке'),
    raiseStudy('ЭМГ передней дельты и большой грудной мышцы при подъёме перед собой'),
    upperLimb('сгибание плеча ключичной частью большой грудной мышцы'),
  ],
  triceps: [
    from('pushdown', 'StrengthLog', 'трицепс при разгибании с канатом'),
    from('pushdown', 'BarBend', 'трицепс при разгибаниях с разными рукоятями'),
    from('standingOverhead', 'Muscle & Strength', 'трицепс в разгибании с гантелью над головой'),
    from('standingOverhead', 'PureGym', 'целевая мышца разгибания из-за головы'),
    upper('трицепс и локтевая мышца разгибают локоть'),
  ],
  wristFlex: [
    from('wristFlex', 'IFA', 'сгибатели запястья и пальцев в упражнении'),
    from('wristFlex', 'StrengthLog', 'сгибатели предплечья при работе с гантелью'),
    from('wristFlex', 'ACE', 'целевое движение в запястье'),
    upper('анатомия лучевого и локтевого сгибателей кисти'), upperLimb('глубокие и поверхностные сгибатели предплечья'),
  ],
  wristExtend: [
    from('wristExtend', 'ACE', 'разгибание запястья с опорой предплечья'),
    from('wristExtend', 'Muscle & Fitness', 'работа мышц предплечья при разгибании кисти с гантелями'),
    ['PureGym', 'https://www.puregym.com/exercises/arms-and-shoulders/forearm-and-grip-exercises/wrist-extensions/', 'мышцы в разгибании кисти'],
    upper('анатомия разгибателей запястья'), upperLimb('действия разгибателей кисти и пальцев'),
  ],
  latPull: [
    from('latPull', 'NASM', 'широчайшая, большая круглая и сгибатели локтя при разных хватах'),
    from('seatedLatPronated', 'StrengthLog', 'широчайшая и мышцы-помощники при тяге к груди'),
    from('seatedLatSingle', 'PureGym', 'работа широчайшей и руки при тяге одной рукой'),
    ['BarBend', 'https://barbend.com/lat-pulldown/', 'роль широчайшей, бицепса и предплечья при тяге'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/one-arm-lat-pulldown/', 'большая круглая, ромбовидные и сгибатели локтя при тяге одной рукой'],
  ],
  straightPull: [
    from('straightPull', 'StrengthLog', 'широчайшая при тяге с почти прямыми руками'),
    from('straightPull', 'PT²', 'широчайшая, большая круглая и задняя дельта'),
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-straight-arm-pulldowns', 'синергисты разгибания плеча, включая длинную головку трицепса'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/straight-arm-lat-pulldown/', 'задняя дельта и длинная головка трицепса'],
    upper('анатомия мышц, разгибающих плечо'),
  ],
  row: [
    from('row', 'REP Fitness', 'мышцы спины и рук при горизонтальной тяге'),
    from('row', 'PT²', 'широчайшая, ромбовидные, средняя и нижняя трапеция в нижней тяге стоя'),
    ['StrengthLog', 'https://www.strengthlog.com/dumbbell-row/', 'широчайшая, мышцы лопатки и сгибатели локтя в близкой тяге'],
    ['PureGym', 'https://www.puregym.com/exercises/back/rows/dumbbell-bent-over-row/', 'ромбовидные, трапециевидная, широчайшая, задняя дельта и бицепс'],
    upper('сведение лопаток и сгибание локтя'),
  ],
  bentRow: [
    from('standingRow', 'Fitness Volt', 'двусторонняя тяга в наклоне и работа корпуса'),
    ['StrengthLog', 'https://www.strengthlog.com/dumbbell-row/', 'широчайшая и мышцы-помощники тяги'],
    ['PureGym', 'https://www.puregym.com/exercises/back/rows/dumbbell-bent-over-row/', 'мышцы плеча и лопатки, стабилизация туловища'],
    from('standingRow', 'RepCount', 'мышцы при тяге в наклоне двумя руками'),
    upper('действия мышц плеча, лопатки и локтя'),
  ],
  highRow: [
    from('highRow', 'StrengthLog', 'задняя дельта и трапециевидная мышца'),
    from('highRow', 'Weight Training Guide', 'целевая задняя дельта и синергисты тяги с высокими локтями'),
    from('highRow', 'MAJOR FITNESS', 'задняя дельта и мышцы между лопатками'),
    from('highRow', 'LiftManual', 'тяга с верхнего блока одной рукой'),
    upper('сведение лопаток и сгибание локтя'),
  ],
  reverseFly: [
    from('standingReverseFly', 'Mayo Clinic', 'мышцы задней части плеча и верх спины в наклоне'),
    from('standingReverseFly', 'StrengthLog', 'задняя дельта и мышцы вокруг лопаток'),
    from('standingReverseFly', 'Muscle & Strength', 'целевая задняя дельта'),
    from('standingReverseFly', 'PureGym', 'задняя дельта и верх спины'),
    upper('роль подостной и малой круглой мышц в положении плеча'),
  ],
  facePull: [
    from('facePull', 'NASM', 'задняя дельта, средняя трапеция и подостная мышца'),
    from('facePull', 'StrengthLog', 'задняя дельта, трапеция и ротаторы плеча'),
    from('facePull', 'PureGym', 'задняя дельта и мышцы между лопатками'),
    from('facePull', 'Healthline', 'задняя дельта в варианте с канатом'),
    upper('наружное вращение плеча и сгибатели локтя'),
  ],
  fly: [
    from('fly', 'NASM', 'грудная мышца и передняя дельта в сведении рук'),
    from('fly', 'Legion Athletics', 'грудные мышцы в траектории сверху вниз'),
    from('fly', 'Reckoner', 'сведение одной руки сверху вниз'),
    ['Weight Training Guide', 'https://weighttraining.guide/exercises/standing-high-to-low-cable-fly/', 'грудь и передняя дельта в варианте двумя руками'],
    upperLimb('приведение плеча большой грудной мышцей'),
  ],
  crunch: [
    ['StrengthLog', 'https://www.strengthlog.com/cable-crunch/', 'прямая мышца живота и косые мышцы'],
    from('crunch', 'BarBend', 'основная роль прямой мышцы живота'),
    from('crunch', 'Muscle & Fitness', 'напряжение мышц живота на коленях, в источнике есть дополнительная тяга руками'),
    from('crunch', 'RPM', 'целевая область в скручивании с канатом'),
    ['OpenStax', 'https://openstax.org/books/anatomy-and-physiology/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax', 'сгибание туловища прямой и косыми мышцами'],
  ],
  hinge: [
    from('deadlift', 'ACE', 'ягодичная и задняя поверхность бедра при румынской тяге'),
    from('standingDeadlift', 'NASM', 'мышцы румынской тяги с гантелями'),
    from('pullThrough', 'StrengthLog', 'ягодичная и задняя поверхность бедра при тяге каната между ног'),
    ['Kenhub', 'https://www.kenhub.com/en/library/anatomy/biceps-femoris-muscle', 'бедро разгибает длинная головка двуглавой мышцы, короткая действует только на колено'],
    medialThigh('участие задней части большой приводящей в разгибании бедра'),
  ],
  squat: [
    ['NASM', 'https://www.nasm.org/resource-center/blog/training/biomechanics-of-the-squat', 'основные разгибатели колена и бедра в приседе'],
    from('standingSquat', 'PureGym', 'квадрицепс и ягодичные при гантелях по бокам'),
    from('squat', 'Seto', 'целевые мышцы приседа с тросом'),
    ['BarBend', 'https://barbend.com/dumbbell-squat/', 'разгибатели колена и бедра в приседании с гантелями'],
    lower('анатомия квадрицепса и разгибателей тазобедренного сустава'),
  ],
  shrug: [
    from('shrug', 'Muscle & Strength', 'трапециевидная мышца при подъёме плеч'),
    ['Fitness Volt', 'https://fitnessvolt.com/HOW-TO-DO-THE-CABLE-SHRUG/', 'трапециевидная и мышца, поднимающая лопатку'],
    from('shrug', 'Reckoner', 'целевая верхняя трапеция при шрагах на блоке'),
    ['VALDA', 'https://valda.fit/exercises/cable-shrug', 'верхняя трапеция и мышца, поднимающая лопатку'],
    upperLimb('анатомия подъёма лопатки'),
  ],
  hipBack: [
    cuff('большая ягодичная и задняя поверхность бедра при отведении назад'),
    from('hipBack', 'PureGym', 'основная работа большой ягодичной мышцы на блоке'),
    from('hipBack', 'Glute Compass', 'разгибание бедра с манжетой и мышечные помощники'),
    hip('разгибатели тазобедренного сустава'), gluteal('разгибание бедра большой ягодичной мышцей'),
  ],
  hipOut: [
    cuff('мышцы, отводящие бедро на блоке'),
    from('hipOut', 'Weight Training Guide', 'средняя и малая ягодичные и напрягатель широкой фасции при отведении на блоке'),
    hip('средняя, малая ягодичные и напрягатель широкой фасции'),
    lower('анатомия отводящих мышц бедра'), gluteal('действия отводящих мышц бедра'),
  ],
  hipIn: [
    cuff('внутренняя группа мышц бедра при приведении'),
    ['Weight Training Guide', 'https://weighttraining.guide/exercises/cable-hip-adduction/', 'длинная, короткая и большая приводящие, участие тонкой и гребенчатой мышц'],
    hip('приводящие мышцы, включая тонкую и гребенчатую'),
    lower('функции мышц медиальной части бедра'), medialThigh('приведение бедра и роль тонкой мышцы'),
  ],
  kneeDrive: [
    cuff('сгибатели бедра при подъёме колена с манжетой'),
    from('kneeDrive', 'PhysioPrint', 'подвздошно-поясничная, прямая бедра и напрягатель широкой фасции'),
    ['Klemy', 'https://www.klemix.com/en/klemy/exercises/standing-hip-flexion-cable', 'подвздошно-поясничная и прямая мышца бедра на блоке'],
    hip('анатомия сгибателей бедра'), lower('функции сгибателей тазобедренного сустава'),
  ],
  kneeCurl: [
    cuff('задняя поверхность бедра при сгибании колена с манжетой'),
    from('kneeCurl', 'PhysioPrint', 'задняя группа бедра и икроножная мышца в тяге стоя'),
    from('kneeCurl', 'Muscle & Strength', 'основные мышцы сгибания голени на блоке'),
    ['NASM', 'https://www.nasm.org/resource-center/exercise-library/seated-leg-curl', 'задняя поверхность бедра и икроножная при том же действии колена'],
    lower('анатомия сгибателей колена'),
  ],
  kneeExtension: [
    cuff('квадрицепс при разгибании ноги с манжетой'),
    ['DCFT', 'https://dcft.hohl.dev/en/exercises/standing-leg-extension/', 'нагрузка на квадрицепс в разгибании ноги стоя'],
    from('kneeExtension', 'Klemy', 'квадрицепс при движении на блоке'),
    lower('четыре части квадрицепса и разгибание колена'),
    ['TeachMeAnatomy', 'https://teachmeanatomy.info/lower-limb/muscles/thigh/anterior-compartment/', 'анатомия разгибательного аппарата колена'],
  ],
  diagonal: [
    cuff('большая и средняя ягодичные мышцы при диагональном движении'),
    from('diagonal', 'Athlemove', 'сочетание разгибания и отведения на блоке'),
    from('diagonal', 'The Workout Mag', 'участие средней ягодичной при движении назад и в сторону'),
    hip('анатомия разгибателей и отводящих'), gluteal('действия мышц в разных плоскостях тазобедренного сустава'),
  ],
};

export function muscleReferencesFor(exercise) {
  const sources = evidence[exercise.profile];
  if (!sources || sources.length !== 5 || new Set(sources.map(([name]) => name)).size !== 5 ||
      new Set(sources.map(([, url]) => url)).size !== 5 ||
      sources.some(([, url]) => new URL(url).hostname.endsWith('.ua'))) {
    throw new Error('Expected five independent muscle references for ' + exercise.id);
  }
  return sources;
}
