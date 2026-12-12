const guide = (finding, entries) => ({ finding, entries });
const ace = (path) => 'https://www.acefitness.org/resources/everyone/exercise-library/' + path + '/';
const log = (slug) => 'https://www.strengthlog.com/' + slug + '/';
const ms = (slug) => 'https://www.muscleandstrength.com/exercises/' + slug + '.html';
const mf = (region, slug) => 'https://www.muscleandfitness.com/exercise/workouts/' + region + '/' + slug + '/';
const pure = (path) => 'https://www.puregym.com/exercises/' + path + '/';
const body = (page) => 'https://www.bodycraft.com/media/product_custom_files/e/x/exercisebook_1.pdf#page=' + page;
const xft = 'https://www.bodycraft.com/pdfs/exercise/xft-workout-posters.pdf#page=4';
const bow = 'https://download.bowflex.com/supportdocs/OM/Bowflex/BFX_Xtreme2_SE_OM.pdf#page=';
const cuff = 'https://www.nowmakeit.eu/en-en/blogs/makeit-blog/kabel-cuffs-oevelser';
const kent = 'https://www.kentcht.nhs.uk/leaflet/wrist-strength/';
const overheadAdvice = 'https://www.coachweb.com/tricep-exercises/6053/how-to-do-an-overhead-dumbbell-tricep-extension';

const nasmLat = ['NASM', 'https://www.nasm.org/resource-center/blog/training/the-biomechanics-of-the-lat-pulldown-muscles-grip-and-form', 'биомеханика тяги, направление локтя и варианты хвата'];
const seatedLat = ['ACE', ace('158/seated-lat-pulldown'), 'опора бёдер, движение к груди и возврат'];
const barBendLat = ['BarBend', 'https://barbend.com/lat-pulldown/', 'исходное положение и варианты хвата'];
const strengthLat = ['StrengthLog', log('lat-pulldown-with-pronated-grip'), 'тяга сидя хватом сверху и возврат'];
const coachLat = ['Jim Stoppani', 'https://www.jimstoppani.com/training/lat-pulldown', 'ширина хвата, направление локтей и возврат'];

export const techniques = {
  supinatingCurl: guide('Нейтральное начало, плавный разворот ладони вверх и неподвижное плечо.', [
    ['Muscle & Strength', ms('alternating-standing-dumbbell-curl'), 'поочерёдная работа стоя с ладонями вверх уже на старте'],
    ['StrengthLog', log('dumbbell-curl'), 'контроль локтя при постоянном хвате снизу'],
    ['MAJOR FITNESS', 'https://www.majorfitness.com/blogs/training-tips/dumbbell-curls', 'супинация предплечья во время подъёма'],
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675', 'контролируемое сгибание одной рукой'],
    ['ACE', ace('44/seated-biceps-curl'), 'разворот предплечья из нейтрального положения при подъёме сидя'],
  ]),
  crossHammer: guide('Нейтральный хват и диагональ к противоположной стороне груди.', [
    ['RepCount', 'https://www.repcountapp.com/exercises/cross-body-hammer-curl', 'диагональная траектория стоя'],
    ['Legion Athletics', 'https://legionathletics.com/hammer-curls/', 'нейтральный хват в обычном молотковом сгибании'],
    ['StrengthLog', log('hammer-curl'), 'сгибание локтя и возврат при том же хвате'],
    ['PureGym', pure('arms-and-shoulders/bicep-curl/hammer-curls'), 'нейтральный хват, неподвижное плечо'],
    ['ACE', ace('10/hammer-curl'), 'работа локтя без раскачивания'],
  ]),
  neutralPress: guide('Ладони друг к другу, кисти над локтями, опора спины.', [
    ['Muscle & Fitness', mf('shoulder-exercises', 'neutral-grip-dumbbell-shoulder-press'), 'жим нейтральным хватом'],
    ['ACE', ace('45/seated-overhead-press'), 'опора и движение над головой сидя'],
    ['StrengthLog', log('seated-dumbbell-shoulder-press'), 'посадка и положение локтей при жиме'],
    ['PureGym', pure('arms-and-shoulders/shoulder-press/dumbbell-shoulder-press'), 'устойчивое положение корпуса и плавное опускание'],
    ['Legion Athletics', 'https://legionathletics.com/dumbbell-shoulder-press/', 'положение гантелей и опора спины'],
  ]),
  singlePress: guide('Гантель над рабочим плечом, корпус устойчив, возврат к плечу.', [
    ['Muscle & Fitness', mf('shoulder-exercises', 'single-arm-dumbbell-shoulder-press'), 'жим одной рукой и положение корпуса'],
    ['ACE', ace('45/seated-overhead-press'), 'опора и траектория в двустороннем варианте'],
    ['RX Fitness Lab', 'https://www.rxfitnesslab.com/en/exercises/db-shoulder-press', 'стойка и контроль корпуса'],
    ['PureGym', pure('arms-and-shoulders/shoulder-press/dumbbell-shoulder-press'), 'контроль корпуса в двустороннем жиме'],
    ['Legion Athletics', 'https://legionathletics.com/dumbbell-shoulder-press/', 'амплитуда и возврат гантели'],
  ]),
  singleLateral: guide('Одна рука поднимается чуть вперёд от фронтальной плоскости, корпус остаётся устойчивым.', [
    ['Muscle & Strength', ms('one-arm-dumbbell-lateral-raise'), 'подъём одной рукой'],
    ['StrengthLog', log('dumbbell-lateral-raise'), 'подъём до горизонтали и подконтрольное опускание'],
    ['Legion Athletics', 'https://legionathletics.com/lateral-raises/', 'плоскость подъёма'],
    ['PureGym', pure('arms-and-shoulders/lateral-raises/seated-lateral-raise'), 'посадка, рабочая дуга'],
    ['Erika Kehrwald', 'https://www.erikakehrwaldfitness.com/exercise-library/seated-dumbbell-lateral-raise', 'устойчивый корпус сидя'],
  ]),
  singleTriceps: guide('Плечо рядом с головой, локоть контролирует опускание и разгибание.', [
    ['Muscle & Fitness', mf('arm-exercises','single-arm-dumbbell-overhead-triceps-extension'), 'гантель в одной руке'],
    ['Macros Inc', 'https://macrosinc.net/exercises/arms/single-arm-overhead-dumbbell-triceps-extension/', 'траектория одной руки'],
    ['PureGym', pure('arms-and-shoulders/tricep-extension/overhead-tricep-extension'), 'контроль локтя в близком варианте'],
    ['Coach', overheadAdvice, 'комфортная глубина за головой'],
    ['[P]rehab', 'https://theprehabguys.com/vimeo-video/seated-overhead-tricep-extension-dumbbell-3/', 'положение сидя и работа локтей'],
  ]),
  seatedRow: guide('Наклон от таза на краю сиденья, локти к нижним рёбрам, контролируемый возврат.', [
    ['Muscle & Strength', ms('dumbbell-reverse-fly'), 'близкое упражнение, подтверждает посадку и свободный ход рук в наклоне'],
    ['Fitness Volt', 'https://fitnessvolt.com/bent-over-two-arm-dumbbell-row/', 'траектория двусторонней тяги в наклоне стоя'],
    ['Trainaq', 'https://trainaq.com/exercises/two-arm-dumbbell-row', 'направление локтей в варианте стоя'],
    ['WorkoutLabs', 'https://workoutlabs.com/exercise-guide/standing-two-armed-bent-over-dumbbell-rows/', 'работа обеих рук и контролируемый возврат стоя'],
    ['RepCount', 'https://www.repcountapp.com/exercises/two-arm-dumbbell-row', 'удержание наклона при схожей траектории стоя'],
  ]),
  seatedReverseFly: guide('Посадка в наклоне и неизменный мягкий сгиб локтя в разведении.', [
    ['Muscle & Strength', ms('dumbbell-reverse-fly'), 'точный вариант сидя'],
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/reverse-fly/vid-20084679', 'дуга и мягкие локти стоя'],
    ['StrengthLog', log('reverse-dumbbell-flyes'), 'положение плеч и возврат'],
    ['PureGym', pure('arms-and-shoulders/rear-delt-exercises/rear-delt-flyes'), 'траектория и устойчивый наклон'],
    ['Gymler', 'https://www.gymler.app/exercises/dumbbell-bent-over-reverse-fly-standing/', 'тот же суставной ход стоя'],
  ]),
  dumbbellShrug: guide('Плечи идут вверх и вниз, локти почти прямые.', [
    ['StrengthLog', log('dumbbell-shrug'), 'шраги с гантелями'],
    ['BarBend', 'https://barbend.com/dumbbell-shrug/', 'рабочая амплитуда и возврат'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/dumbbell-shrug/', 'положение гантелей и стойка'],
    ['MuscleWiki', 'https://musclewiki.com/exercise/dumbbell-shrug', 'демонстрация подъёма плеч'],
    ['The Manual', 'https://www.themanual.com/fitness/how-to-do-dumbbell-shrugs/', 'стойка и движение плеч'],
  ]),
  splitSquat: guide('Разножка сохраняется, колени сгибаются совместно, вес опирается на переднюю стопу.', [
    ['StrengthLog', log('bulgarian-split-squat'), 'близкое движение с приподнятой задней ногой'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/exercises/dumbbell-split-squat', 'фиксированная разножка'],
    ['BarBend', 'https://barbend.com/split-squat/', 'ориентиры коленей и глубины'],
    ['NASM', 'https://www.nasm.org/resource-center/blog/training/biomechanics-of-the-squat', 'ориентиры стопы и колена в близком движении'],
    ['PureGym', 'https://www.puregym.com/exercises/legs/quad-exercises/squats/', 'контроль коленей и подъём в вариациях приседа'],
  ]),
  reverseLunge: guide('Шаг назад, сгибание двух коленей и возврат через переднюю стопу.', [
    ['StrengthLog', log('dumbbell-lunge'), 'хват по бокам и работа коленей в близком варианте'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/exercises/dumbbell-split-squat', 'работа ног после шага, близкая фиксированная разножка'],
    ['BarBend', 'https://barbend.com/reverse-lunge/', 'шаг назад, опора и баланс'],
    ['NASM', 'https://www.nasm.org/resource-center/blog/training/biomechanics-of-the-squat', 'соосность колена и стопы при сгибании под нагрузкой'],
    ['PureGym', 'https://www.puregym.com/exercises/legs/quad-exercises/lunges/reverse-lunges/', 'ориентиры выпада и контролируемый подъём'],
  ]),
  calfRaise: guide('Подъём пяток с опорой на переднюю часть стопы, возврат на пол.', [
    ['StrengthLog', log('standing-calf-raise'), 'подъём пяток стоя'],
    ['Muscle & Fitness', mf('leg-exercises', 'standing-dumbbell-calf-raise'), 'подъём пяток с гантелями, в источнике передняя часть стопы на диске'],
    ['BarBend', 'https://barbend.com/calf-raise/', 'контроль опускания и работа голеностопа'],
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/calf-raise/vid-20084681', 'опора на переднюю часть стопы'],
    ['PureGym', 'https://www.puregym.com/exercises/legs/calf-exercises/', 'ориентиры поднимания пяток стоя'],
  ]),
  seatedLatPronated: guide('Стопы на полу, валики удерживают бёдра, рукоять проходит перед лицом к верхней части груди.', [
    seatedLat, nasmLat, barBendLat, strengthLat, coachLat,
  ]),
  seatedLatUnderhand: guide('Супинированный хват примерно на ширине плеч, локти к бокам без рывков.', [
    nasmLat, seatedLat, barBendLat, coachLat,
    ['Muscle & Fitness', 'https://www.muscleandfitness.com/exercise/workouts/back-exercises/kneeling-underhand-grip-lat-pulldown/', 'хват снизу и тяга к груди в варианте на коленях'],
  ]),
  seatedLatNeutral: guide('Валики удерживают бёдра. Ладони направлены друг к другу, локти опускаются к бокам.', [
    nasmLat, seatedLat,
    ['PureGym', pure('back/lat-exercises/close-grip-lat-pulldown'), 'узкий хват, фиксация и контролируемый возврат'],
    ['BarBend', 'https://barbend.com/neutral-grip-pulldown/', 'параллельный хват и движение локтей'],
    ['Kraftwerk Academy', 'https://www.kraftwerk-fitness.ch/en/academy/lat-pulldown-narrow-v-grip', 'тяга сидя с V-рукоятью'],
  ]),
  seatedLatSingle: guide('Односторонняя тяга с отдельной ручкой, локоть идёт к боку, таз остаётся устойчивым.', [
    ['PureGym', pure('back/lat-exercises/single-arm-lat-pulldown'), 'вариант сидя с D-рукоятью'],
    ['Legion Athletics', 'https://legionathletics.com/single-arm-lat-pulldown/', 'тяга одной рукой, направление локтя вниз и варианты хвата'],
    ['BarBend', 'https://barbend.com/single-arm-lat-pulldown/', 'рабочая рука и траектория локтя'],
    ['PR Grip', 'https://www.prgrip.com/blogs/news/single-arm-lat-pulldown-form-seated-kneeling', 'нейтральная рукоять и вариант сидя'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/one-arm-lat-pulldown/', 'посадка и контроль корпуса'],
  ]),
  standingCurl: guide('Устойчивая стойка, ладони вперёд, локоть возле корпуса, плавное опускание.', [
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675', 'удержание локтя и движение одной рукой'],
    ['Muscle & Strength', ms('standing-dumbbell-curl'), 'сгибание двух рук стоя'],
    ['StrengthLog', log('dumbbell-curl'), 'стойка, рабочий хват и возврат'],
    ['Muscle & Fitness', mf('arm-exercises', 'standing-dumbbell-biceps-curl'), 'стойка и положение локтей'],
    ['Adam Yale', 'https://form.adamyale.com/exercises/dumbbell-biceps-curl/', 'демонстрация подъёма ладонями вверх'],
  ]),
  standingHammer: guide('Ладони друг к другу, локти рядом с корпусом, движение без раскачивания.', [
    ['ACE', ace('10/hammer-curl'), 'вариант стоя с нейтральным хватом'],
    ['StrengthLog', log('hammer-curl'), 'исходная стойка, локти и возврат'],
    ['Legion Athletics', 'https://legionathletics.com/hammer-curls/', 'демонстрация стоя, варианты положения рук'],
    ['Erika Kehrwald', 'https://www.erikakehrwaldfitness.com/exercise-library/dumbbell-hammer-curl', 'одновременное сгибание обеих рук и фиксация корпуса'],
    ['PureGym', pure('arms-and-shoulders/bicep-curl/hammer-curls'), 'нейтральный хват и движение в локтях'],
  ]),
  standingPress: guide('Стопы устойчивы, локти чуть впереди, гантели над плечами. Жим без толчка ногами.', [
    ['Muscle & Strength', ms('standing-dumbbell-press'), 'жим гантелей стоя'],
    ['Erika Kehrwald', 'https://www.erikakehrwaldfitness.com/exercise-library/standing-dumbbell-overhead-press', 'мягкие колени и напряжение мышц корпуса при жиме стоя'],
    ['PureGym', pure('arms-and-shoulders/shoulder-press/dumbbell-shoulder-press'), 'движение над головой и плавный возврат'],
    ['RX Fitness Lab', 'https://www.rxfitnesslab.com/en/exercises/db-shoulder-press', 'стойка и контроль корпуса в жиме стоя'],
    ['GYMKC', 'https://gymkc.org/en/exercise/standing-dumbbell-shoulder-press/', 'демонстрация стоя с двумя гантелями'],
  ]),
  standingLateral: guide('Мягкие локти, подъём в стороны и немного вперёд до уровня плеч, медленный возврат.', [
    ['StrengthLog', log('dumbbell-lateral-raise'), 'стойка, высота и контроль опускания'],
    ['Legion Athletics', 'https://legionathletics.com/lateral-raises/', 'подъём слегка впереди фронтальной плоскости'],
    ['Julie Lohre', 'https://julielohre.com/dumbbell-lateral-raise/', 'лёгкий сгиб локтя и устойчивый корпус'],
    ['Rogue Fitness', 'https://www.roguecanada.ca/theindex/movement-library/movement-demo-lateral-raises', 'видеодемонстрация стоя'],
    ['Muscle & Strength', ms('dumbbell-lateral-raise'), 'подъём до уровня плеч без рывков'],
  ]),
  standingFront: guide('Движение перед собой примерно до уровня плеч, корпус устойчив, локти мягкие.', [
    ['PureGym', pure('arms-and-shoulders/front-raises/dumbbell-front-raise'), 'ориентиры подъёма стоя'],
    ['StrengthLog', log('dumbbell-front-raise'), 'стойка и высота подъёма'],
    ['Muscle & Strength', ms('dumbbell-front-raise'), 'подъём стоя и медленное опускание'],
    ['IFA', 'https://www.ifafitness.com/wttrain/frontraises.htm', 'положение локтей, подъём перед корпусом'],
    ['Trainaq', 'https://trainaq.com/exercises/dumbbell-front-raise', 'устойчивый корпус и опускание без рывков'],
  ]),
  standingOverhead: guide('Одна гантель в двух руках. Плечи устойчивы, локти сгибаются за головой и разгибаются вверх.', [
    ['Muscle & Strength', ms('two-arm-standing-dumbbell-extension'), 'две руки на одной гантели, стойка'],
    ['PureGym', pure('arms-and-shoulders/tricep-extension/overhead-tricep-extension'), 'положение локтей и траектория вверх'],
    ['Coach', overheadAdvice, 'комфортная глубина и удержание плеч'],
    ['Your PT', 'https://www.your-pt.com/exercises/overhead-tricep-extension/', 'траектория и контроль корпуса'],
    ['RepCount', 'https://www.repcountapp.com/exercises/overhead-dumbbell-triceps-extension', 'хват двумя руками, подконтрольный возврат'],
  ]),
  standingRow: guide('Наклон от таза и мягкие колени. Локти идут назад к нижним рёбрам, наклон сохраняется.', [
    ['Fitness Volt', 'https://fitnessvolt.com/bent-over-two-arm-dumbbell-row/', 'тяга двух гантелей в наклоне'],
    ['Trainaq', 'https://trainaq.com/exercises/two-arm-dumbbell-row', 'наклон от таза, положение кистей и локтей'],
    ['WorkoutLabs', 'https://workoutlabs.com/exercise-guide/standing-two-armed-bent-over-dumbbell-rows/', 'исходное положение и движение двух рук'],
    ['PureGym', 'https://www.puregym.com/exercises/back/rows/dumbbell-bent-over-row/', 'наклон и тяга двух гантелей к корпусу'],
    ['RepCount', 'https://www.repcountapp.com/exercises/two-arm-dumbbell-row', 'две гантели и незаваливающийся корпус'],
  ]),
  standingReverseFly: guide('Наклон корпуса удерживается, локти мягкие, руки расходятся по дуге.', [
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/reverse-fly/vid-20084679', 'демонстрация в наклоне стоя'],
    ['StrengthLog', log('reverse-dumbbell-flyes'), 'сгиб локтя и разведение в наклоне'],
    ['Muscle & Strength', ms('bent-over-dumbbell-reverse-fly'), 'точная стойка и траектория'],
    ['PureGym', pure('arms-and-shoulders/rear-delt-exercises/rear-delt-flyes'), 'удержание наклона и контролируемый возврат'],
    ['Gymler', 'https://www.gymler.app/exercises/dumbbell-bent-over-reverse-fly-standing/', 'вариант стоя с двумя гантелями'],
  ]),
  standingSquat: guide('Две гантели по бокам, движение в тазобедренных суставах и коленях, стопы полностью на полу.', [
    ['Coach', 'https://www.coachweb.com/exercises/dumbbell-exercises/dumbbell-squat', 'стойка с двумя гантелями по бокам'],
    ['PureGym', pure('legs/quad-exercises/squats/suitcase-squat'), 'положение гантелей и опора стоп'],
    ['Your PT', 'https://www.your-pt.com/exercises/dumbbell-squat/', 'подготовка, направление коленей и подъём'],
    ['RepCount', 'https://www.repcountapp.com/exercises/dumbbell-squat', 'гантели по бокам, движение коленей и глубина приседа'],
    ['TIFFxDAN', 'https://tiffxdan.com/exercises/suitcase-squat', 'сохранение стойки и положения гантелей'],
  ]),
  standingDeadlift: guide('Мягкие колени, таз назад, гантели близко к ногам, амплитуда в пределах контроля спины.', [
    ['NASM', 'https://www.nasm.org/resource-center/exercise-library/dumbbell-romanian-deadlift', 'точный вариант, траектория и исходная стойка'],
    ['ACE', 'https://www.acefitness.org/continuing-education/certified/may-2025/8865/the-ace-do-it-better-series-the-romanian-deadlift/', 'тазобедренный сгиб и баланс, варианты со свободными весами'],
    ['Corebound Fitness', 'https://coreboundfit.com/technique/romanian-deadlift/', 'две гантели, амплитуда и типичные ошибки'],
    ['Joy2Move', 'https://www.joy2move.net/exercises/romanian-deadlift-dumbbell', 'демонстрация работы с гантелями'],
    ['StrengthLog', log('home-dumbbell-workout'), 'румынская тяга с гантелями, колени и движение таза'],
  ]),
  dumbbellCurl: guide('Опора и хват сидя, устойчивое плечо, сгибание локтя и контролируемое опускание.', [
    ['ACE', ace('44/seated-biceps-curl'), 'сидя, хват и опора'],
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675', 'одной рукой, локоть рядом с телом'],
    ['Muscle & Fitness', mf('arm-exercises','seated-dumbbell-biceps-curl'), 'вариант сидя'],
    ['Erika Kehrwald', 'https://www.erikakehrwaldfitness.com/exercise-library/seated-dumbbell-biceps-curl', 'опора спины для ограничения раскачивания'],
    ['PT²', 'https://www.pt2austin.com/movement-library/seated-dumbbell-bicep-curls', 'демонстрация сидя'],
  ]),
  dumbbellHammer: guide('Нейтральный хват сохраняется на всём повторе. Плечо остаётся у корпуса.', [
    ['Muscle & Strength', ms('seated-hammer-curl'), 'посадка и нейтральный хват'],
    ['FitMetrics', 'https://www.fitmetrics.ch/en/exercise/6522abac98d91-seated-dumbbell-hammer-curl', 'вариант сидя'],
    ['ACE', ace('10/hammer-curl'), 'тот же хват и положение запястья стоя'],
    ['StrengthLog', log('hammer-curl'), 'локоть и контролируемый возврат'],
    ['Legion Athletics', 'https://legionathletics.com/hammer-curls/', 'нейтральный хват и техника'],
  ]),
  dumbbellReverse: guide('Хват сверху, сгибание в локте без сгибания или разгибания кисти. Локти возле туловища.', [
    ['Muscle & Fitness', mf('arm-exercises','seated-reverse-dumbbell-curl'), 'сидя с гантелями'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/exercises/seated-dumbbell-reverse-curl', 'сидя с гантелями'],
    ['StrengthLog', log('reverse-dumbbell-curl'), 'гантели и пронация'],
    ['PureGym', pure('arms-and-shoulders/bicep-curl/pronated-bicep-curls'), 'хват сверху и траектория локтя'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-reverse-curls', 'пронация и положение кисти'],
  ]),
  shoulderPress: guide('Опора на спинку, стопы на полу, локти немного впереди. Запястья над локтями.', [
    ['ACE', ace('45/seated-overhead-press'), 'жим сидя с опорой'],
    ['StrengthLog', log('seated-dumbbell-shoulder-press'), 'посадка и траектория гантелей'],
    ['PureGym', pure('arms-and-shoulders/shoulder-press/dumbbell-shoulder-press'), 'жим гантелей и возврат'],
    ['Legion Athletics', 'https://legionathletics.com/dumbbell-shoulder-press/', 'положение локтей и предплечий'],
    ['BarBend', 'https://barbend.com/dumbbell-shoulder-press/', 'демонстрация и контроль корпуса'],
  ]),
  arnold: guide('Начало ладонями к себе с локтями впереди. Разворот совмещён с жимом, при возврате фазы обращаются.', [
    ['PureGym', pure('arms-and-shoulders/shoulder-press/arnold-press'), 'траектория и разворот'],
    ['Muscle & Strength', ms('seated-arnold-press'), 'вариант сидя'],
    ['Reckoner', 'https://reckoner.fit/exercises/arnold-press', 'разворот в ходе жима и обратный путь'],
    ['BarBend', 'https://barbend.com/arnold-press/', 'локти, хват и фазы'],
    ['WebMD', 'https://www.webmd.com/fitness-exercise/how-to-do-dumbbell-arnold-press', 'жест и рабочая амплитуда'],
  ]),
  dumbbellLateral: guide('Подъём немного впереди фронтальной плоскости, мягкий локоть, высота примерно до плеч.', [
    ['PureGym', pure('arms-and-shoulders/lateral-raises/seated-lateral-raise'), 'вариант сидя'],
    ['Muscle & Strength', ms('seated-dumbbell-lateral-raise'), 'устойчивый корпус и возврат сидя'],
    ['StrengthLog', log('dumbbell-lateral-raise'), 'направление подъёма и амплитуда'],
    ['Erika Kehrwald', 'https://www.erikakehrwaldfitness.com/exercise-library/seated-dumbbell-lateral-raise', 'вариант сидя'],
    ['Trainaq', 'https://trainaq.com/exercises/seated-lateral-raise', 'опора, локоть и положение кисти'],
  ]),
  dumbbellFront: guide('Подъём вперёд до уровня плеч с мягким локтем и без отклонения туловища.', [
    ['Muscle & Strength', ms('seated-dumbbell-front-raise'), 'вариант сидя'],
    ['Trainaq', 'https://trainaq.com/exercises/dumbbell-seated-front-raise', 'вариант сидя'],
    ['Muscle & Fitness', mf('shoulder-exercises','seated-alternating-dumbbell-front-raise'), 'чередование рук сидя и небольшой сгиб локтя, в источнике подъём выше плеч'],
    ['StrengthLog', log('dumbbell-front-raise'), 'подъём до уровня плеч и возврат, в источнике руки прямые'],
    ['PureGym', pure('arms-and-shoulders/front-raises/dumbbell-front-raise'), 'устойчивость корпуса и возврат'],
  ]),
  dumbbellOverhead: guide('Гантель над головой в начале, затем сгибание локтей за голову и спокойный возврат.', [
    ['Muscle & Strength', ms('two-arm-dumbbell-extension'), 'одна гантель двумя руками сидя'],
    ['Muscle & Fitness', mf('arm-exercises','single-dumbbell-seated-overhead-triceps-extension'), 'одна гантель сидя'],
    ['Coach', overheadAdvice, 'опора, амплитуда и положение плеч'],
    ['PureGym', pure('arms-and-shoulders/tricep-extension/overhead-tricep-extension'), 'траектория локтей'],
    ['[P]rehab', 'https://theprehabguys.com/vimeo-video/seated-overhead-tricep-extension-dumbbell-3/', 'одна гантель двумя руками, положение плеч'],
  ]),
  wristFlex: guide('Предплечье опирается на бедро, ладонь вверх, кисть движется свободно за краем опоры.', [
    ['ACE', ace('30/wrist-curl-flexion'), 'ладонь вверх, опора на скамью'],
    ['StrengthLog', log('dumbbell-wrist-curl'), 'гантель и опора предплечья'],
    ['IFA', 'https://www.ifafitness.com/wttrain/wristcurl.htm', 'упражнение сидя'],
    ['PureGym', 'https://www.puregym.com/exercises/arms-and-shoulders/forearm-and-grip-exercises/wrist-curls/', 'сгибание запястья с неподвижным предплечьем'],
    ['Kent Community Health NHS', kent, 'позиция предплечья и контролируемое движение кисти'],
  ]),
  wristExtend: guide('Предплечье опирается на бедро, ладонь вниз. Подъём тыльной стороны кисти без подъёма локтя.', [
    ['ACE', ace('29/wrist-curl-extension'), 'ладонь вниз, опора на скамью'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/node/3857', 'сидячий вариант хватом сверху'],
    ['Muscle & Fitness', mf('arm-exercises','dumbbell-reverse-wrist-curl'), 'разгибание с гантелями'],
    ['PureGym', 'https://www.puregym.com/exercises/arms-and-shoulders/forearm-and-grip-exercises/wrist-extensions/', 'разгибание запястья с неподвижным предплечьем'],
    ['Kent Community Health NHS', kent, 'опора и движение кисти вверх'],
  ]),
  pushdown: guide('Разгибание локтей от верхнего блока. Плечи у корпуса, корпус устойчив, кисть на линии предплечья.', [
    ['BodyCraft', body(44), 'верхний блок, смена хвата и вариант одной рукой, в описании фазы вниз ошибочно сказано о сгибании локтя'],
    ['BarBend', 'https://barbend.com/triceps-pushdown/', 'положение плеч у корпуса и варианты рукоятей'],
    ['StrengthLog', log('tricep-pushdown-with-rope'), 'канат, положение плеча и возврат'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-tricep-pushdowns', 'канат, прямая и V-рукоять'],
    ['Totality', 'https://totality360.com.au/exercises/single-arm-tricep-pushdown.html', 'одиночная рукоять и локоть'],
  ]),
  overhead: guide('Плечи около головы, движение в локтях и стабильные рёбра над тазом. Высота блока определяет стойку и наклон.', [
    ['StrengthLog', log('overhead-cable-triceps-extension-upper-position'), 'вариант от верхнего блока'],
    ['Muscle & Strength', ms('standing-low-pulley-overhead-tricep-extension'), 'вариант от нижнего блока'],
    ['Motra', 'https://www.motra.com/exercises/cableOverheadTriExtensionOutBar', 'верхний блок с прямой рукоятью'],
    ['Mirafit', 'https://mirafit.co.uk/blog/how-to-use-a-cable-machine-tricep-rope-attachment/', 'положение плеч и разгибание локтя с канатом от блока на уровне груди'],
    ['Reckoner', 'https://reckoner.fit/exercises/cable-overhead-triceps-extension', 'локти, положение корпуса и возврат'],
  ]),
  cableCurl: guide('Трос натянут, локоть находится у корпуса. Хват выбран в исходном положении и сохраняется.', [
    ['BodyCraft', body(40), 'хват снизу и неподвижное плечо при сгибании сидя'],
    ['Muscle & Strength', ms('one-arm-cable-curl'), 'нижний блок одной рукой'],
    ['BarBend', 'https://barbend.com/cable-biceps-curl/', 'прямая рукоять, молотковый и обратный хват'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-cable-curls', 'прямая рукоять, канат и одна рука'],
    ['StrengthLog', log('cable-curl-with-rope'), 'локти у корпуса и нейтральный хват при работе с канатом'],
  ]),
  reverseCableCurl: guide('Ладони вниз в середине амплитуды, кисть держится прямо, сгибается локоть.', [
    ['Muscle & Strength', ms('standing-cable-reverse-curl'), 'точная техника с обратным хватом'],
    ['BodyCraft', body(40), 'сгибание с неподвижными плечами, хват сверху указан среди вариантов сидя'],
    ['BarBend', 'https://barbend.com/cable-biceps-curl/', 'переход на хват сверху'],
    ['PureGym', pure('arms-and-shoulders/bicep-curl/pronated-bicep-curls'), 'положение запястий и локтей'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-reverse-curls', 'пронация, контроль и амплитуда'],
  ]),
  facePull: guide('Середина каната идёт к лицу, концы расходятся, плечи и шея не поднимаются рывком.', [
    ['NASM', 'https://www.nasm.org/resource-center/exercise-library/face-pull', 'траектория каната'],
    ['StrengthLog', log('face-pull'), 'высота блока, локти и возврат'],
    ['PureGym', pure('arms-and-shoulders/rear-delt-exercises/face-pulls'), 'разведение локтей и возврат, в источнике блок на уровне груди'],
    ['Mirafit', 'https://mirafit.co.uk/blog/how-to-use-a-cable-machine-tricep-rope-attachment/', 'высота локтей и тяга двумя руками от блока на уровне лица'],
    ['Healthline', 'https://www.healthline.com/health/face-pulls', 'вариант стоя с канатом'],
  ]),
  crunch: guide('Таз устойчив, руки держат канат возле головы, движение начинается со сближения рёбер и таза.', [
    ['StrengthLog', log('best-cable-exercises'), 'скручивания на коленях с канатом'],
    ['BarBend', 'https://barbend.com/cable-crunch/', 'положение таза и фиксация рукояти'],
    ['Muscle & Fitness', 'https://www.muscleandfitness.com/workouts/abs-and-core-exercises/shred-your-abdominals-kneeling-cable-crunch/', 'сближение груди и таза на коленях, в источнике дополнительно тянут руками'],
    ['BodyCraft', body(49), 'сгибание туловища на блоке, другая опора'],
    ['RPM', 'https://www.rpmgym.net/exercises/cable-crunch', 'канат, колени и типичные ошибки'],
  ]),
  pullThrough: guide('Трос между ног, таз движется назад и вперёд. Руки направляют рукоять, поясница сохраняет нейтральное положение.', [
    ['StrengthLog', log('cable-pull-through'), 'исходное положение и движение таза'],
    ['BarBend', 'https://barbend.com/cable-pull-through/', 'канат на нижнем блоке'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-cable-pull-throughs', 'тазобедренный сгиб и возврат'],
    ['GYMKC', 'https://gymkc.org/en/exercise/cable-pull-through/', 'канат на нижнем блоке и работа таза'],
    ['The Workout Mag', 'https://theworkoutmag.com/training/cable-pull-through-exercise-form-guide', 'нейтральная спина и ошибки'],
  ]),
  straightPull: guide('Дуга к бёдрам и обратно. Сгиб локтя остаётся небольшим и почти постоянным.', [
    ['StrengthLog', log('straight-arm-lat-pulldown'), 'рабочая дуга'],
    ['Muscle & Fitness', mf('back-exercises','straight-arm-pulldown'), 'движение верхней части руки'],
    ['PureGym', pure('back/lat-exercises/straight-arm-lat-pulldown'), 'положение корпуса и локтя'],
    ['PT²', 'https://www.pt2austin.com/movement-library/cable-straight-arm-pulldown', 'демонстрация тяги'],
    ['BodyCraft', body(36), 'та же траектория с прямой рукоятью'],
  ]),
  latPull: guide('Локоть движется вниз к рёбрам, рукоять проходит перед лицом. Хват и стойка меняют траекторию предплечья.', [
    ['NASM', 'https://www.nasm.org/resource-center/blog/training/the-biomechanics-of-the-lat-pulldown-muscles-grip-and-form', 'варианты хвата и направление локтя'],
    ['PureGym', pure('back/lat-exercises/kneeling-lat-pulldown'), 'тяга на коленях и направление локтей для разных хватов'],
    ['Muscle & Fitness', mf('back-exercises','kneeling-underhand-grip-lat-pulldown'), 'на коленях хватом снизу'],
    ['BarBend', 'https://barbend.com/lat-pulldown/', 'средний хват сверху и направление тяги к груди'],
    ['Fortabo', 'https://fortabo.com/en/exercises/standing-one-arm-cable-pulldown/', 'верхний блок стоя одной рукой'],
  ]),
  row: guide('Тяга к корпусу без рывка. Угол наклона и направление локтя сохраняются для выбранной стойки.', [
    ['PT²', 'https://www.pt2austin.com/movement-library/standing-low-row-cable-stack', 'нижний блок стоя'],
    ['Speediance', 'https://www.speediance.com/blogs/fitness/standing-cable-row-neutral-grip-form-mistakes', 'стойка, нейтральный хват и возврат в тяге стоя'],
    ['Your PT', 'https://www.your-pt.com/exercises/single-arm-cable-row/', 'одной рукой, направление локтя'],
    ['BodyCraft', body(33), 'траектория нижней тяги, другой вариант опоры'],
    ['REP Fitness', 'https://repfitness.com/blogs/training/how-to-do-a-seated-cable-low-row', 'параллельная рукоять, возврат, локоть'],
  ]),
  highRow: guide('Локоть идёт в сторону и назад, рукоять — к груди или рабочему плечу. Корпус остаётся устойчивым.', [
    ['StrengthLog', log('cable-rear-delt-row'), 'рабочая траектория для задних дельт'],
    ['Weight Training Guide', 'https://weighttraining.guide/exercises/standing-cable-rear-delt-row-with-rope/', 'стоя с канатом'],
    ['LiftManual', 'https://liftmanual.com/cable-single-arm-high-row/', 'стоя одной рукой'],
    ['Fortabo', 'https://fortabo.com/en/exercises/standing-cable-rope-rear-delt-row/', 'контроль корпуса и локтя'],
    ['MAJOR FITNESS', 'https://www.majorfitness.com/blogs/training-tips/how-to-do-a-cable-rear-delt-row', 'направление локтя и общая механика'],
  ]),
  fly: guide('Высокий блок, мягкий фиксированный локоть, дуга вниз и к середине при устойчивом корпусе.', [
    ['Reckoner', 'https://reckoner.fit/exercises/single-arm-high-to-low-cable-fly', 'одной рукой сверху вниз'],
    ['Stigaa', 'https://stigaa.com/exercise/one-arm-high-to-low-cable-fly', 'направление движения одной рукой сверху вниз'],
    ['Mirafit', 'https://mirafit.co.uk/cable-chest-exercises/', 'варианты сверху вниз и одной рукой'],
    ['NASM', 'https://www.nasm.org/resource-center/exercise-library/cable-crossover', 'контроль плеча, вариант с двумя тросами'],
    ['Legion Athletics', 'https://legionathletics.com/lower-chest-cable-fly/', 'направление линии тяги и амплитуда'],
  ]),
  cableFront: guide('Рука поднимается перед собой примерно до уровня плеч. Положение корпуса зависит от направления троса.', [
    ['Weight Training Guide', 'https://weighttraining.guide/exercises/cable-front-raise/', 'прямая рукоять, спиной к нижнему блоку, трос между ног'],
    ['Muscle & Strength', ms('one-arm-cable-front-raise'), 'одна рука, положение корпуса'],
    ['MAJOR FITNESS', 'https://www.majorfitness.com/blogs/training-tips/how-to-do-the-cable-front-raise', 'лёгкий сгиб локтя и подъём прямой рукояти до горизонтали'],
    ['Jase Stuart', 'https://www.jasestuart.com/standing-one-arm-cable-front-raises', 'одной рукой от нижнего блока'],
    ['PureGym', pure('arms-and-shoulders/front-raises/dumbbell-front-raise'), 'угол локтя и траектория, вариант с гантелями'],
  ]),
  cableLateral: guide('Трос в дальней руке пересекает переднюю плоскость. Локоть мягкий, подъём в сторону примерно до плеча.', [
    ['Muscle & Strength', ms('one-arm-cable-lateral-raise'), 'вариант поперёк корпуса'],
    ['Muscle & Fitness', mf('shoulder-exercises','one-arm-cable-lateral-raise'), 'нижний блок и исходная стойка'],
    ['BodyCraft', body(25), 'стойка и подъём одной рукой от нижнего блока'],
    ['A Human Web', 'https://www.ahumanweb.com/training/how-to-do-cable-lateral-raises', 'высота, локоть и линия троса'],
    ['Gravitus', 'https://gravitus.com/guides/exercises/one-arm-cable-lateral-raise/', 'траектория одной руки'],
  ]),
  deadlift: guide('Движение от тазобедренных суставов, колени мягкие, позвоночник устойчив.', [
    ['ACE', 'https://www.acefitness.org/continuing-education/certified/may-2025/8865/the-ace-do-it-better-series-the-romanian-deadlift/', 'тазобедренный сгиб, баланс и варианты со свободными весами'],
    ['LiftManual', 'https://liftmanual.com/cable-romanian-deadlift/', 'низкая тяга и отвод таза'],
    ['GYMKC', 'https://gymkc.org/en/exercise/cable-romanian-deadlift/', 'отведение таза при тяге спиной к блоку, направление троса отличается'],
    ['StrengthLog', log('romanian-deadlift'), 'тазобедренный сгиб со штангой'],
    ['BarBend', 'https://barbend.com/romanian-deadlift/', 'упор, амплитуда и возврат'],
  ]),
  squat: guide('Таз и колени сгибаются совместно, стопы опираются полностью, колени идут по линии носков.', [
    ['REP Fitness', 'https://repfitness.com/blogs/training/transform-your-lower-body-with-the-ares-2-0-attachment-full-cable-machine-workout', 'опора и разгибание ног при приседе с рукоятью нижнего блока'],
    ['BodyCraft', xft, 'механика приседа с другой опорой'],
    ['Seto', 'https://seto.fit/exercises/cable-squat/', 'кабельный присед'],
    ['Fit Girl Nikki', 'https://fitgirlnikki.com/2018/06/04/cable-goblet-squats-with-v-grip-attachment/', 'стойка у нижнего блока, в этом варианте рукоять у груди'],
    ['Speediance', 'https://www.speediance.com/pages/goblet-squat', 'ориентиры коленей и стоп в приседе от нижнего блока'],
  ]),
  shrug: guide('Плечи поднимаются вверх и опускаются под контролем. Локти почти прямые и сохраняют угол.', [
    ['Muscle & Strength', ms('cable-shrug'), 'нижний блок и направление плеч'],
    ['Fitness Volt', 'https://fitnessvolt.com/exercise-vs-exercise/cable-shrug-vs-upright-cable-row/', 'разница рабочей амплитуды и движения локтя'],
    ['Reckoner', 'https://reckoner.fit/exercises/cable-shrug', 'вертикальное движение плеч'],
    ['A Human Web', 'https://www.ahumanweb.com/moves/open-cable-shrugs', 'стойка и разгрузка локтей'],
    ['Kysero', 'https://kysero.io/exercise-library/cable-bar-shrugs/', 'пауза вверху и вертикальная траектория'],
  ]),
  hipBack: guide('Разгибается бедро, корпус и таз устойчивы, поясничный прогиб не увеличивается.', [
    ['PureGym', pure('glutes/glute-kickbacks/cable-kickbacks'), 'манжета и положение таза'],
    ['BodyCraft', xft, 'нижний блок с манжетой'],
    ['Bowflex', bow+'59', 'разгибание бедра с опорой'],
    ['Glute Compass', 'https://glutecompass.com/exercises/cable-kickback', 'разгибание бедра на блоке и контроль таза'],
    ['MakeIt', cuff, 'нижний блок и амплитуда'],
  ]),
  hipOut: guide('Дальняя нога отводится в сторону без разворота таза. Положение туловища фиксируется на весь повтор.', [
    ['BodyCraft', xft, 'нижний блок с рукой на опоре'],
    ['Bowflex', bow+'62', 'отведение в сторону стоя'],
    ['Muscle & Fitness', mf('abs-and-core-exercises','standing-cable-hip-abduction'), 'точный вариант с манжетой'],
    ['Weight Training Guide', 'https://weighttraining.guide/exercises/cable-hip-abduction/', 'манжета на дальней ноге, движение от блока'],
    ['MakeIt', cuff, 'устойчивость таза и контролируемый возврат'],
  ]),
  hipIn: guide('Ближняя к блоку нога движется к средней линии. Стопа проходит перед опорной, корпус устойчив.', [
    ['BodyCraft', xft, 'направление троса и опора'],
    ['Bowflex', bow+'62', 'приведение бедра стоя'],
    ['ACE', ace('104/standing-hip-adduction'), 'приведение бедра стоя с сопротивлением'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/exercises/cable-hip-adduction.html', 'манжета на ближней ноге и приведение бедра'],
    ['MakeIt', cuff, 'вариант с манжетой и возврат'],
  ]),
  kneeDrive: guide('Колено поднимается сгибанием бедра, таз остаётся устойчивым. Манжета движется по линии рабочей ноги.', [
    ['BodyCraft', xft, 'подъём колена на блоке'],
    ['MakeIt', cuff, 'подъём колена с манжетой'],
    ['Bowflex', bow+'60', 'сгибание бедра стоя'],
    ['PhysioPrint', 'https://www.physioprint.org/en/exercise/standing-cable-hip-flexion', 'сгибание бедра со встречным сопротивлением'],
    ['Physitrack', 'https://na.physitrack.com/home-exercise-video/cable-straight-leg-hip-flexion', 'то же суставное действие, прямая нога'],
  ]),
  kneeCurl: guide('Голень сгибается вокруг неподвижного колена, бедро и таз удерживаются на месте.', [
    ['BodyCraft', xft, 'сгибание колена с манжетой в положении лёжа'],
    ['Muscle & Strength', 'https://www.muscleandstrength.com/node/3928', 'вариант с манжетой'],
    ['PhysioPrint', 'https://www.physioprint.org/en/exercise/standing-cable-hamstring-curl', 'стойка, сопротивление и движение колена'],
    ['Mayo Clinic', 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/hamstring-curl/vid-20084673', 'тот же сгиб колена, эластичное сопротивление'],
    ['MakeIt', cuff, 'стабильность таза и контролируемый возврат'],
  ]),
  kneeExtension: guide('Голень разгибается вперёд при неподвижном бедре, сопротивление тянет голень назад.', [
    ['BodyCraft', body(54), 'разгибание колена и медленный возврат в варианте сидя с валиком'],
    ['ACE', ace('133/standing-leg-extension'), 'стойка и неподвижное бедро'],
    ['DCFT', 'https://dcft.hohl.dev/en/exercises/standing-leg-extension/', 'разгибание на нижнем блоке стоя'],
    ['Klemy', 'https://www.klemix.com/en/klemy/exercises/standing-leg-extension-cable', 'вариант с манжетой'],
    ['MakeIt', cuff, 'разгибание колена с манжетой'],
  ]),
  diagonal: guide('Отведение назад и в сторону выполняется в тазобедренном суставе, таз не поворачивается вслед за ногой.', [
    ['MakeIt', cuff, 'диагональная траектория с манжетой'],
    ['Athlemove', 'https://athlemove.com/exercises/cable-diagonal-kickback', 'точный диагональный вариант'],
    ['The Workout Mag', 'https://theworkoutmag.com/training-guide/glute-medius-kickbacks-form-guide', 'диагональ и устойчивость таза'],
    ['PureGym', pure('glutes/glute-kickbacks/cable-kickbacks'), 'близкая задняя траектория'],
    ['Bowflex', bow+'59', 'разгибание бедра и стабилизация таза в близком варианте'],
  ]),
};

const exerciseFamilies = {
  'lat-pulldown-wide': 'seatedLatPronated',
  'lat-pulldown-medium': 'seatedLatPronated',
  'lat-pulldown-underhand': 'seatedLatUnderhand',
  'lat-pulldown-straight': 'seatedLatPronated',
  'lat-pulldown-parallel': 'seatedLatNeutral',
  'lat-pulldown-v-grip': 'seatedLatNeutral',
  'lat-pulldown-single': 'seatedLatSingle',
  'standing-dumbbell-biceps-curl': 'standingCurl',
  'standing-dumbbell-hammer-curl': 'standingHammer',
  'standing-dumbbell-shoulder-press': 'standingPress',
  'standing-dumbbell-lateral-raise': 'standingLateral',
  'standing-dumbbell-front-raise': 'standingFront',
  'standing-dumbbell-triceps-extension': 'standingOverhead',
  'standing-dumbbell-bent-over-row': 'standingRow',
  'standing-dumbbell-reverse-fly': 'standingReverseFly',
  'standing-dumbbell-squat': 'standingSquat',
  'standing-dumbbell-romanian-deadlift': 'standingDeadlift',
  'seated-dumbbell-curl': 'dumbbellCurl',
  'seated-hammer-curl': 'dumbbellHammer',
  'seated-reverse-curl': 'dumbbellReverse',
  'seated-shoulder-press': 'shoulderPress',
  'seated-arnold-press': 'arnold',
  'seated-lateral-raise': 'dumbbellLateral',
  'seated-front-raise': 'dumbbellFront',
  'seated-overhead-triceps-extension': 'dumbbellOverhead',
  'seated-wrist-curl': 'wristFlex',
  'seated-reverse-wrist-curl': 'wristExtend',
  'cable-triceps-pushdown': 'pushdown',
  'cable-high-pulldown': 'latPull',
  'cable-straight-arm-pulldown': 'straightPull',
  'cable-high-row': 'highRow',
  'cable-high-fly': 'fly',
  'cable-biceps-curl': 'cableCurl',
  'cable-hammer-curl': 'cableCurl',
  'cable-front-raise': 'cableFront',
  'cable-lateral-raise': 'cableLateral',
  'cable-low-row': 'row',
};

const patternFamilies = {
  ropePush: 'pushdown',
  vPush: 'pushdown',
  curl: 'cableCurl',
  hammer: 'cableCurl',
  reverseCurl: 'reverseCableCurl',
  raise: 'cableFront',
};

const variants = {
  'lat-pulldown-rope-pushdown': {
    'Totality': ['Muscle & Strength', 'https://www.muscleandstrength.com/exercises/rope-tricep-extension.html', 'канат, нейтральный хват и разгибание обеих рук'],
  },
  'cable-hammer-curl': {
    'BodyCraft': ['FINNLO', 'https://www.insportline.eu/upload/file/6958_manual_Bio_force_EN.pdf#page=70', 'молотковое сгибание на блоке'],
    'Muscle & Strength': ['Mirafit', 'https://mirafit.co.uk/blog/how-to-use-a-cable-machine-tricep-rope-attachment/', 'одна рука, нейтральный хват на одиночном канате'],
  },
  'cable-low-row': {
    'BodyCraft': ['Klemy', 'https://www.klemix.com/en/klemy/exercises/standing-single-arm-low-row-cable', 'тяга нижнего блока одной рукой стоя'],
  },
  'cable-straight-bar-underhand-pushdown': {
    'Totality': ['FINNLO', 'https://www.insportline.eu/upload/file/6958_manual_Bio_force_EN.pdf#page=73', 'прямая рукоять нижним хватом'],
  },
};

export function referencesFor(exercise) {
  const family = exercise.techniqueFamily ?? exerciseFamilies[exercise.id] ?? patternFamilies[exercise.pattern] ?? exercise.pattern;
  const entry = techniques[family];
  if (!entry) throw new Error(`Отсутствуют источники для ${exercise.id}`);

  const entries = entry.entries.map((reference) => variants[exercise.id]?.[reference[0]] ?? reference);
  const owners = new Set(entries.map(([publisher]) => publisher));
  const domains = new Set(entries.map(([, url]) => new URL(url).hostname.replace(/^www\./, '')));
  if (owners.size < 5 || domains.size < 5 || [...domains].some((domain) => domain.endsWith('.ua'))) {
    throw new Error(`Нужно пять независимых источников по технике для ${exercise.id}`);
  }
  return { family, finding: entry.finding, entries };
}
