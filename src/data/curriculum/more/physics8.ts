import type { PointTuple } from '../types';

/* Physics, grade 8: examples from life, surprising facts and worked problems for every topic. */

export const PHYSICS_8_MORE: Record<string, PointTuple[]> = {
  'p8-thermal-motion': [
    ['Шкалы температуры', 'Temperature scales', 'По Цельсию вода замерзает при 0° и кипит при 100°. По Кельвину отсчёт идёт от абсолютного нуля: T = t + 273. По Фаренгейту, принятой в США, тело человека — около 98,6 °F.', 'On the Celsius scale water freezes at 0° and boils at 100°. Kelvin counts from absolute zero: T = t + 273. On the Fahrenheit scale used in the USA the human body is about 98.6 °F.'],
    ['Абсолютный нуль', 'Absolute zero', 'При −273,15 °C тепловое движение молекул почти прекращается — холоднее не бывает. Учёные охлаждали атомы до миллиардных долей градуса выше абсолютного нуля.', 'At −273.15 °C thermal motion almost stops: nothing can be colder. Scientists have cooled atoms to billionths of a degree above absolute zero.'],
    ['Почему градусник держат 5 минут', 'Why a thermometer takes 5 minutes', 'Термометр показывает свою собственную температуру. Нужно время, чтобы он пришёл в тепловое равновесие с телом, — тогда их температуры сравняются.', 'A thermometer shows its own temperature. It takes time to reach thermal equilibrium with the body; only then are the temperatures equal.'],
  ],
  'p8-internal-energy': [
    ['Ладони и спичка', 'Palms and a match', 'Потри ладони — они нагреются: работа силы трения увеличивает внутреннюю энергию. Спичка вспыхивает по той же причине.', 'Rub your palms and they warm up: the work of friction raises their internal energy. A match lights for the same reason.'],
    ['Насос нагревается', 'The pump gets hot', 'Когда накачиваешь велосипедную шину, насос становится тёплым: сжимая воздух, ты совершаешь над ним работу, и его внутренняя энергия растёт.', 'Pumping up a bicycle tyre makes the pump warm: compressing the air you do work on it and its internal energy grows.'],
    ['Метеоры', 'Meteors', 'Камешек из космоса влетает в атмосферу со скоростью десятки км/с. Трение о воздух и сжатие воздуха перед ним разогревают его до тысяч градусов — мы видим «падающую звезду».', 'A pebble from space enters the atmosphere at tens of km/s. Friction and the squeezed air ahead heat it to thousands of degrees: we see a shooting star.'],
  ],
  'p8-conduction': [
    ['Почему металл холоднее дерева', 'Why metal feels colder than wood', 'В комнате и ложка, и деревянный стол имеют одинаковую температуру. Металл кажется холоднее, потому что быстро отводит тепло от пальца.', 'In a room a spoon and a wooden table are at the same temperature. Metal feels colder because it draws heat from your finger quickly.'],
    ['Шерсть и пуховик', 'Wool and down jackets', 'Сама шерсть не греет — она держит неподвижный воздух, а воздух плохо проводит тепло. Поэтому пуховик и двойные рамы хорошо удерживают тепло.', 'Wool itself does not warm you: it traps still air, and air conducts heat poorly. That is why down jackets and double windows keep warmth in.'],
    ['Юрта', 'The yurt', 'Войлок юрты — плотная валяная шерсть с множеством воздушных пор. Он защищает от холода зимой и от жары летом — кочевники знали о теплоизоляции задолго до физиков.', 'A yurt’s felt is dense matted wool full of tiny air pockets. It keeps out the winter cold and the summer heat: nomads knew about insulation long before physicists.'],
  ],
  'p8-convection': [
    ['Почему батарея внизу', 'Why the radiator is low', 'Тёплый воздух у батареи поднимается, холодный опускается на его место — так прогревается вся комната. Если поставить батарею под потолком, тёплый воздух там и останется.', 'Warm air rises from the radiator and cold air sinks to take its place, so the whole room warms. Put the radiator under the ceiling and the warm air would stay there.'],
    ['Бризы', 'Breezes', 'Днём суша нагревается быстрее воды, воздух над ней поднимается, и с озера дует ветер. Ночью наоборот. На Иссык-Куле такие ветры хорошо заметны.', 'By day land warms faster than water, the air over it rises and a breeze blows from the lake. At night it reverses. Such winds are easy to notice on Issyk-Kul.'],
    ['Конвекции нет в невесомости', 'No convection without weight', 'На МКС тёплый воздух не поднимается — нет разницы в весе. Поэтому пламя свечи там круглое и синее, а вентиляторы постоянно гоняют воздух.', 'On the ISS warm air does not rise: there is no difference in weight. A candle flame there is round and blue, and fans keep the air moving.'],
  ],
  'p8-radiation': [
    ['Тепло Солнца', 'The Sun’s heat', 'Между Солнцем и Землёй 150 миллионов километров почти пустоты. Ни теплопроводность, ни конвекция там невозможны — тепло доходит только излучением.', 'Between the Sun and the Earth lie 150 million km of near emptiness. Neither conduction nor convection works there: heat arrives only as radiation.'],
    ['Почему летом носят светлое', 'Why we wear light colours in summer', 'Тёмная одежда поглощает больше солнечного излучения и нагревается сильнее. Светлая отражает лучи, поэтому в жару в ней прохладнее.', 'Dark clothes absorb more sunlight and get hotter. Light ones reflect the rays, so they are cooler in the heat.'],
    ['Тепловизор', 'A thermal camera', 'Все тёплые тела излучают невидимый инфракрасный свет. Тепловизор его «видит»: так находят утечки тепла в домах и людей в темноте.', 'Every warm body gives off invisible infrared light. A thermal camera sees it: that is how heat leaks in houses and people in the dark are found.'],
  ],
  'p8-heat-quantity': [
    ['Разберём: нагреть воду', 'Worked: heating water', 'Чтобы нагреть 2 кг воды от 20 до 100 °C: Q = c · m · Δt = 4200 · 2 · 80 = 672 000 Дж = 672 кДж.', 'To heat 2 kg of water from 20 to 100 °C: Q = c · m · Δt = 4200 · 2 · 80 = 672,000 J = 672 kJ.'],
    ['Почему вода — лучший теплоноситель', 'Why water carries heat best', 'У воды очень большая удельная теплоёмкость — 4200 Дж/(кг·°C), в 10 раз больше, чем у железа. Поэтому водой греют батареи, а моря смягчают климат побережий.', 'Water has a very high specific heat, 4200 J/(kg·°C), ten times that of iron. So radiators are heated with water and seas soften the climate of their coasts.'],
    ['Пустыня и озеро', 'Desert and lake', 'Песок нагревается и остывает быстро: в пустыне днём +45, ночью почти мороз. Возле Иссык-Куля перепады меньше — вода медленно отдаёт и набирает тепло.', 'Sand heats and cools fast: in a desert it is +45 by day and nearly freezing at night. Near Issyk-Kul the swings are smaller because water gains and loses heat slowly.'],
  ],
  'p8-fuel': [
    ['Разберём', 'Worked', 'При сгорании 2 кг каменного угля (q = 27 МДж/кг) выделяется Q = q · m = 27 · 2 = 54 МДж — столько нужно, чтобы вскипятить около 160 кг воды.', 'Burning 2 kg of coal (q = 27 MJ/kg) releases Q = q · m = 27 · 2 = 54 MJ, enough to boil about 160 kg of water.'],
    ['Топливо в цифрах', 'Fuels in numbers', 'Дрова дают около 10 МДж/кг, уголь — 27, бензин — 46, природный газ — около 50, водород — 120 МДж/кг. Водород — самое «энергичное» топливо на килограмм.', 'Wood gives about 10 MJ/kg, coal 27, petrol 46, natural gas about 50, hydrogen 120 MJ/kg. Hydrogen holds the most energy per kilogram.'],
    ['Пища — тоже топливо', 'Food is fuel too', 'В организме пища медленно «сгорает». 100 г хлеба дают около 1 МДж. Мышцы превращают в работу примерно 20 %, то есть 200 кДж: школьнику массой 50 кг этого хватит, чтобы подняться пешком примерно на 400 м.', 'Food slowly “burns” in the body. 100 g of bread gives about 1 MJ. Muscles turn about 20 % of it into work, 200 kJ: enough for a 50 kg pupil to climb about 400 m.'],
  ],
  'p8-heat-balance': [
    ['Разберём: смешали воду', 'Worked: mixing water', 'Смешали 1 кг воды при 80 °C и 3 кг при 20 °C. Отданное = полученное: 1 · (80 − t) = 3 · (t − 20), откуда t = 35 °C.', 'Mix 1 kg of water at 80 °C with 3 kg at 20 °C. Heat lost = heat gained: 1 · (80 − t) = 3 · (t − 20), so t = 35 °C.'],
    ['Почему чай остывает в чашке', 'Why tea cools in a cup', 'Чай отдаёт тепло чашке, воздуху и столу, пока все они не придут к одной температуре. Закрытая крышкой чашка остывает медленнее: меньше испарения.', 'Tea gives heat to the cup, the air and the table until all reach one temperature. A lidded cup cools more slowly: less evaporation.'],
    ['Калориметр дома', 'A calorimeter at home', 'Термос — почти идеальный калориметр: он почти не обменивается теплом с окружающей средой, поэтому тепловой баланс внутри него посчитать проще всего.', 'A vacuum flask is nearly a perfect calorimeter: it hardly exchanges heat with its surroundings, so the heat balance inside is easiest to calculate.'],
  ],
  'p8-melting': [
    ['Разберём: растопить лёд', 'Worked: melting ice', 'Чтобы расплавить 2 кг льда при 0 °C: Q = λm = 330 000 · 2 = 660 000 Дж. Это почти столько же, сколько нагреть эту воду от 0 до 80 °C.', 'To melt 2 kg of ice at 0 °C: Q = λm = 330,000 · 2 = 660,000 J, almost as much as heating that water from 0 to 80 °C.'],
    ['Почему снег тает медленно', 'Why snow melts slowly', 'Даже при +5 °C сугробы тают неделями: на плавление уходит огромная энергия, а температура смеси снега и воды держится около 0 °C, пока весь снег не растает.', 'Even at +5 °C snowdrifts take weeks to melt: melting takes a lot of energy, and a snow–water mix stays near 0 °C until all the snow is gone.'],
    ['Металлы и литьё', 'Metals and casting', 'Олово плавится при 232 °C, алюминий — при 660, железо — при 1538, вольфрам — при 3422 °C. Из вольфрама поэтому делали нити ламп накаливания.', 'Tin melts at 232 °C, aluminium at 660, iron at 1538, tungsten at 3422 °C. That is why lamp filaments were made of tungsten.'],
  ],
  'p8-evaporation': [
    ['Пот охлаждает', 'Sweat cools us', 'Испаряясь, пот забирает тепло у кожи. За час тренировки человек может испарить литр воды и отдать этим больше 2 МДж тепла.', 'As sweat evaporates it takes heat from the skin. In an hour of training a person can evaporate a litre of water, getting rid of over 2 MJ of heat.'],
    ['Почему мокрое бельё сохнет на ветру', 'Why washing dries in the wind', 'Ветер уносит молекулы пара, вылетевшие из ткани, и они не возвращаются обратно. Поэтому на ветру и в тепле бельё сохнет быстрее.', 'Wind carries away the vapour molecules that leave the fabric so they do not come back. That is why washing dries faster in wind and warmth.'],
    ['Глиняный кувшин', 'A clay jug', 'В жарких странах воду хранят в неглазурованных глиняных кувшинах: вода просачивается через стенки, испаряется и охлаждает содержимое.', 'In hot countries water is kept in unglazed clay jugs: it seeps through the walls, evaporates and cools what is inside.'],
  ],
  'p8-boiling': [
    ['Кипение в горах', 'Boiling in the mountains', 'На высоте 3000 м вода кипит примерно при 90 °C. Поэтому на джайлоо мясо и картошка варятся дольше, чем в Бишкеке, а альпинисты берут скороварки.', 'At 3000 m water boils at about 90 °C. So on a jailoo meat and potatoes take longer to cook than in Bishkek, and climbers carry pressure cookers.'],
    ['Скороварка', 'The pressure cooker', 'В закрытой скороварке давление выше атмосферного, и вода кипит при 120 °C. Еда варится почти вдвое быстрее.', 'In a sealed pressure cooker the pressure is above atmospheric and water boils at 120 °C. Food cooks almost twice as fast.'],
    ['Разберём', 'Worked', 'Чтобы превратить в пар 0,5 кг кипятка: Q = L · m = 2 300 000 · 0,5 = 1 150 000 Дж — почти в 3 раза больше, чем нагреть эту воду от 20 до 100 °C.', 'To turn 0.5 kg of boiling water into steam: Q = L · m = 2,300,000 · 0.5 = 1,150,000 J, almost three times the heat to warm that water from 20 to 100 °C.'],
  ],
  'p8-humidity': [
    ['Роса и туман', 'Dew and fog', 'Ночью воздух у земли остывает ниже точки росы, и лишний пар оседает каплями на траве. Если остывает весь слой воздуха — образуется туман.', 'At night the air near the ground cools below the dew point and the extra vapour settles as drops on the grass. If a whole layer of air cools, fog forms.'],
    ['Почему запотевают очки', 'Why glasses fog up', 'Холодные очки, внесённые в тёплое помещение, охлаждают воздух рядом с собой ниже точки росы, и на стёклах конденсируется пар.', 'Cold glasses brought into a warm room cool the air beside them below the dew point and vapour condenses on the lenses.'],
    ['Комфортная влажность', 'Comfortable humidity', 'Человеку удобнее всего при относительной влажности 40–60 %. Зимой в отопленных квартирах она падает до 20 %, отсюда сухость в горле и статическое электричество.', 'People feel best at 40–60 % relative humidity. In heated flats in winter it drops to 20 %, causing dry throats and static electricity.'],
  ],
  'p8-heat-engines': [
    ['Разберём: КПД двигателя', 'Worked: engine efficiency', 'Двигатель сжёг 1 кг бензина (46 МДж) и совершил работу 13,8 МДж. КПД = 13,8 / 46 · 100 % = 30 %. Остальные 70 % ушли с выхлопом и на нагрев.', 'An engine burned 1 kg of petrol (46 MJ) and did 13.8 MJ of work. Efficiency = 13.8 / 46 · 100 % = 30 %. The other 70 % left with the exhaust and as heat.'],
    ['Паровоз и турбина', 'Locomotive and turbine', 'КПД паровоза был всего 5–8 %. Современные паровые турбины на электростанциях достигают 40 %, а парогазовые установки — до 60 %.', 'A steam locomotive was only 5–8 % efficient. Modern power-station steam turbines reach 40 %, and combined-cycle plants up to 60 %.'],
    ['Реактивный двигатель', 'The jet engine', 'Самолёт летит, выбрасывая назад струю горячих газов. Чем быстрее струя, тем больше тяга. Ракетный двигатель несёт с собой и окислитель, поэтому работает даже в космосе.', 'A plane flies by throwing a jet of hot gas backward: the faster the jet, the greater the thrust. A rocket engine carries its own oxidiser, so it works even in space.'],
  ],
  'p8-electrification': [
    ['Почему щёлкает свитер', 'Why a jumper crackles', 'Снимая шерстяной свитер, ты трёшь его о волосы и синтетику, и заряды разделяются. Маленькие искры в темноте видны как вспышки — это крошечные молнии.', 'Pulling off a wool jumper rubs it against hair and synthetics and separates charges. The little sparks seen in the dark are tiny lightning bolts.'],
    ['Ксерокс и электричество', 'Photocopiers and charge', 'В копировальном аппарате барабан заряжают, и частички тонера прилипают только к заряженным местам — так на бумаге появляется изображение.', 'In a photocopier a drum is charged and toner particles stick only to the charged areas, which is how the image gets onto paper.'],
    ['Опасность на заправке', 'Danger at the petrol station', 'Искра от наэлектризованной одежды может поджечь пары бензина. Поэтому бензовозы заземляют цепью, а при заправке не садятся обратно в машину.', 'A spark from charged clothing can ignite petrol vapour. So fuel tankers are earthed with a chain and drivers do not get back in the car while filling up.'],
  ],
  'p8-electric-field': [
    ['Поле невидимо, но действует', 'Invisible but real', 'Наэлектризованная расчёска отклоняет тонкую струйку воды из крана, не касаясь её. Действует электрическое поле вокруг заряда.', 'A charged comb bends a thin stream of tap water without touching it. The electric field round the charge does it.'],
    ['Клетка Фарадея', 'The Faraday cage', 'Внутри металлического ящика электрического поля нет. Поэтому в лифте пропадает связь, а самолёт защищает пассажиров при ударе молнии.', 'There is no electric field inside a metal box. That is why phones lose signal in a lift and a plane protects its passengers when lightning strikes.'],
    ['Акулы чувствуют поле', 'Sharks sense the field', 'У акул есть органы, чувствующие слабые электрические поля мышц других рыб. Акула находит добычу, даже зарытую в песок.', 'Sharks have organs that sense the weak electric fields of other fish’s muscles. A shark finds prey even buried in sand.'],
  ],
  'p8-atom-charge': [
    ['Заряд электрона', 'The electron’s charge', 'Заряд электрона e ≈ 1,6 · 10⁻¹⁹ Кл. Чтобы набрать 1 кулон, нужно около 6 · 10¹⁸ электронов — шесть миллиардов миллиардов.', 'The electron’s charge is e ≈ 1.6 · 10⁻¹⁹ C. One coulomb takes about 6 · 10¹⁸ electrons, six billion billion.'],
    ['Атом почти пустой', 'An atom is almost empty', 'Если ядро атома увеличить до размера горошины в центре стадиона, электроны будут летать на краю трибун. Почти весь объём атома — пустота.', 'Enlarge a nucleus to a pea in the middle of a stadium and the electrons would fly round the top of the stands. Nearly all of an atom is empty space.'],
    ['Опыт Резерфорда', 'Rutherford’s experiment', 'В 1911 году Резерфорд обстреливал золотую фольгу альфа-частицами. Большинство пролетали насквозь, а некоторые отскакивали назад — так открыли маленькое плотное ядро.', 'In 1911 Rutherford fired alpha particles at gold foil. Most passed straight through but a few bounced back: that is how the small, dense nucleus was found.'],
  ],
  'p8-current': [
    ['Лимонная батарейка', 'A lemon battery', 'Воткни в лимон медную и цинковую пластинки — получится гальванический элемент около 1 В. Несколько лимонов последовательно зажгут светодиод.', 'Push copper and zinc strips into a lemon and you have a cell of about 1 V. Several lemons in series will light an LED.'],
    ['Скорость тока', 'How fast current moves', 'Электроны в проводе ползут медленно — доли миллиметра в секунду. Но электрическое поле распространяется почти со скоростью света, поэтому лампа загорается сразу.', 'Electrons in a wire crawl at fractions of a millimetre per second. But the electric field spreads almost at light speed, so the lamp lights at once.'],
    ['Ток в живых организмах', 'Current in living things', 'Сердце сокращается по электрическим сигналам, нервы передают импульсы током. Электрический скат может создать напряжение до 200 В.', 'The heart beats on electric signals and nerves carry impulses as currents. An electric ray can produce up to 200 V.'],
  ],
  'p8-circuit': [
    ['Почему ток течёт «от плюса»', 'Why current flows “from plus”', 'Направление тока договорились считать от «+» к «−» ещё до открытия электрона. На деле электроны движутся наоборот, но правило оставили.', 'Current was agreed to flow from “+” to “−” before the electron was discovered. Electrons actually move the other way, but the convention stayed.'],
    ['Три действия тока', 'The three effects of current', 'Тепловое — греет чайник, химическое — заряжает аккумулятор и покрывает металлы хромом, магнитное — двигает стрелку компаса и крутит мотор.', 'The heating effect boils a kettle, the chemical one charges a battery and chrome-plates metal, the magnetic one moves a compass needle and turns a motor.'],
    ['Разомкнутая цепь', 'An open circuit', 'Ток идёт только по замкнутой цепи. Выключатель просто разрывает цепь — и лампа гаснет, хотя батарейка остаётся заряженной.', 'Current flows only in a closed circuit. A switch simply breaks it and the lamp goes out, though the battery stays charged.'],
  ],
  'p8-current-strength': [
    ['Разберём', 'Worked', 'За 2 минуты через лампу прошёл заряд 60 Кл. Сила тока I = q / t = 60 / 120 = 0,5 А.', 'In 2 minutes a charge of 60 C passed through a lamp. The current is I = q / t = 60 / 120 = 0.5 A.'],
    ['Токи вокруг нас', 'Currents around us', 'Светодиод — 0,02 А, телефон при зарядке — 1–3 А, чайник — около 9 А, стартер машины — 200 А, молния — десятки тысяч ампер.', 'An LED takes 0.02 A, a charging phone 1–3 A, a kettle about 9 A, a car starter 200 A, lightning tens of thousands of amps.'],
    ['Как включить амперметр', 'Wiring an ammeter', 'Амперметр включают последовательно, в разрыв цепи. Если подключить его параллельно, через него пойдёт огромный ток, и прибор сгорит.', 'An ammeter goes in series, in a break in the circuit. Connected in parallel it carries a huge current and burns out.'],
  ],
  'p8-voltage': [
    ['Напряжения вокруг', 'Voltages around us', 'Батарейка АА — 1,5 В, USB — 5 В, аккумулятор машины — 12 В, розетка — 220 В, линия электропередачи — сотни тысяч вольт.', 'An AA cell gives 1.5 V, USB 5 V, a car battery 12 V, a socket 220 V, a power line hundreds of thousands of volts.'],
    ['Почему птица сидит на проводе', 'Why a bird can sit on a wire', 'Обе лапки птицы на одном проводе, между ними почти нет напряжения, и ток через неё не идёт. Опасно коснуться одновременно провода и земли.', 'Both of a bird’s feet are on one wire, with almost no voltage between them, so no current passes through it. Touching a wire and the ground together is what is dangerous.'],
    ['Как включить вольтметр', 'Wiring a voltmeter', 'Вольтметр подключают параллельно участку, на котором меряют напряжение: один щуп до лампы, другой — после.', 'A voltmeter goes in parallel with the part being measured: one probe before the lamp, the other after.'],
  ],
  'p8-resistance': [
    ['Разберём', 'Worked', 'Медный провод длиной 100 м и сечением 1 мм²: R = ρl / S = 0,017 · 100 / 1 = 1,7 Ом. Алюминиевый такой же — 2,8 Ом.', 'A copper wire 100 m long with a 1 mm² cross-section: R = ρl / S = 0.017 · 100 / 1 = 1.7 Ω. The same aluminium wire is 2.8 Ω.'],
    ['Сверхпроводимость', 'Superconductivity', 'Некоторые материалы при сильном охлаждении теряют сопротивление полностью. Сверхпроводящие магниты работают в томографах и в Большом адронном коллайдере.', 'Some materials lose all resistance when cooled hard. Superconducting magnets work in MRI scanners and the Large Hadron Collider.'],
    ['Реостат в жизни', 'Rheostats in life', 'Ручка громкости старого приёмника и регулятор яркости — переменные резисторы: поворачивая ручку, меняешь длину проводника и ток.', 'The volume knob of an old radio and a dimmer are variable resistors: turning the knob changes the conductor’s length and the current.'],
  ],
  'p8-ohm': [
    ['Разберём', 'Worked', 'Лампа сопротивлением 440 Ом в сети 220 В: I = U / R = 220 / 440 = 0,5 А.', 'A 440 Ω lamp on 220 V: I = U / R = 220 / 440 = 0.5 A.'],
    ['Почему опасно мокрыми руками', 'Why wet hands are dangerous', 'Сухая кожа имеет сопротивление сотни тысяч ом, мокрая — всего около тысячи. По закону Ома ток через тело вырастает в сотни раз, а уже 0,1 А смертельно опасен.', 'Dry skin has hundreds of thousands of ohms, wet skin only about a thousand. By Ohm’s law the body current grows hundreds of times, and 0.1 A can kill.'],
    ['Треугольник Ома', 'The Ohm triangle', 'Закрой пальцем нужную величину в треугольнике U над I·R: остаётся формула. Закрыл I — получилось U / R, закрыл R — U / I, закрыл U — I · R.', 'Cover the quantity you want in the triangle U over I·R and the formula remains: cover I and get U / R, cover R and get U / I, cover U and get I · R.'],
  ],
  'p8-connections': [
    ['Гирлянда', 'Fairy lights', 'В старых гирляндах лампочки соединены последовательно: перегорает одна — гаснут все. В доме приборы подключены параллельно, поэтому каждый работает независимо.', 'In old fairy lights the bulbs are in series: one blows and all go out. At home appliances are in parallel, so each works on its own.'],
    ['Разберём', 'Worked', 'Резисторы 6 Ом и 3 Ом. Последовательно: 6 + 3 = 9 Ом. Параллельно: 1/R = 1/6 + 1/3 = 1/2, R = 2 Ом — меньше самого маленького.', 'Resistors of 6 Ω and 3 Ω. In series: 6 + 3 = 9 Ω. In parallel: 1/R = 1/6 + 1/3 = 1/2, R = 2 Ω, less than the smallest one.'],
    ['Частая ошибка', 'A common mistake', 'При параллельном соединении общее сопротивление не складывают и не усредняют: оно всегда меньше самого маленького из резисторов, ведь току открываются дополнительные пути.', 'In parallel the total resistance is not added or averaged: it is always less than the smallest resistor, because the current gets extra paths.'],
  ],
  'p8-power-current': [
    ['Разберём: счёт за свет', 'Worked: the electricity bill', 'Чайник 2 кВт работает 15 минут в день: 2 · 0,25 = 0,5 кВт·ч в день, 15 кВт·ч в месяц. При тарифе около 1 сома за кВт·ч — около 15 сомов.', 'A 2 kW kettle runs 15 minutes a day: 2 · 0.25 = 0.5 kWh a day, 15 kWh a month. At about 1 som per kWh that is about 15 som.'],
    ['Мощности приборов', 'Appliance powers', 'Зарядка телефона — 10–20 Вт, ноутбук — 60, холодильник — 150, утюг — 2000, электроплита — до 7000 Вт.', 'A phone charger draws 10–20 W, a laptop 60, a fridge 150, an iron 2000, an electric cooker up to 7000 W.'],
    ['Как сэкономить', 'How to save', 'Замена лампы накаливания 100 Вт на светодиодную 12 Вт с тем же светом экономит 88 Вт — за год при 5 часах в день это около 160 кВт·ч.', 'Swapping a 100 W bulb for a 12 W LED with the same light saves 88 W: at 5 hours a day that is about 160 kWh a year.'],
  ],
  'p8-joule-lenz': [
    ['Почему греются провода', 'Why wires get warm', 'Q = I²Rt: тепло растёт как квадрат тока. Вдвое больший ток — вчетверо больше тепла. Поэтому для мощных приборов нужны толстые провода с малым сопротивлением.', 'Q = I²Rt: heat grows as the square of the current. Twice the current, four times the heat. So powerful appliances need thick, low-resistance wires.'],
    ['ЛЭП и высокое напряжение', 'Power lines and high voltage', 'Чтобы меньше энергии терялось в проводах, её передают при сотнях тысяч вольт: при той же мощности ток тогда в сотни раз меньше, а потери — в десятки тысяч раз меньше.', 'To lose less energy in the wires, power is sent at hundreds of thousands of volts: for the same power the current is hundreds of times smaller and the losses tens of thousands of times smaller.'],
    ['Разберём', 'Worked', 'Нагреватель 50 Ом при токе 4 А за 10 минут выделит Q = 4² · 50 · 600 = 480 000 Дж — хватит, чтобы нагреть 2 литра воды почти на 60 °C.', 'A 50 Ω heater at 4 A gives Q = 4² · 50 · 600 = 480,000 J in 10 minutes, enough to warm 2 litres of water by almost 60 °C.'],
  ],
  'p8-safety': [
    ['Автомат вместо пробок', 'Circuit breakers', 'Раньше ставили плавкие предохранители — «пробки». Теперь — автоматы: при перегрузке они сами отключают ток, а потом их можно снова включить рычажком.', 'Homes once had fuses that melted; now they have circuit breakers that switch off by themselves on overload and can be reset with a lever.'],
    ['УЗО', 'The residual-current device', 'Устройство защитного отключения сравнивает ток «туда» и «обратно». Если часть тока ушла через человека в землю, УЗО разрывает цепь за сотые доли секунды.', 'A residual-current device compares the current going out and coming back. If some current leaks through a person to earth, it breaks the circuit in hundredths of a second.'],
    ['Правила безопасности', 'Safety rules', 'Не включай много мощных приборов в один удлинитель, не тяни вилку за провод, не трогай приборы мокрыми руками. Пострадавшего от тока сначала отключают от сети, не касаясь его голыми руками.', 'Do not plug many powerful appliances into one extension, do not pull a plug by its cord, do not touch appliances with wet hands. Switch off the power before helping a shocked person, without touching them bare-handed.'],
  ],
  'p8-magnetic-field': [
    ['Опыт Эрстеда', 'Oersted’s experiment', 'В 1820 году Эрстед заметил на лекции, что стрелка компаса поворачивается, когда рядом включают ток. Так впервые обнаружили связь электричества и магнетизма.', 'In 1820 Oersted noticed during a lecture that a compass needle turned when a nearby current was switched on: the first link found between electricity and magnetism.'],
    ['Правило буравчика', 'The corkscrew rule', 'Если вкручивать буравчик по направлению тока, ручка вращается по направлению магнитных линий. Так определяют, куда направлено поле вокруг провода.', 'If a corkscrew is driven along the current, its handle turns the way the magnetic lines go. That gives the direction of the field round a wire.'],
    ['Железные опилки', 'Iron filings', 'Насыпь опилки на лист над магнитом и постучи — они выстроятся по магнитным линиям. Это самый простой способ «увидеть» поле.', 'Sprinkle filings on a sheet over a magnet and tap it: they line up along the field lines. It is the easiest way to see the field.'],
  ],
  'p8-electromagnets': [
    ['Кран на свалке', 'A scrapyard crane', 'Мощный электромагнит поднимает целые автомобили. Выключили ток — и груз падает. Постоянный магнит так бы не смог.', 'A powerful electromagnet lifts whole cars. Switch off the current and the load drops. A permanent magnet could not do that.'],
    ['Электромагнит в звонке', 'The electromagnet in a bell', 'В электрическом звонке электромагнит притягивает молоточек, тот размыкает цепь, магнит отпускает — и так много раз в секунду, получается звон.', 'In an electric bell an electromagnet pulls the hammer, which breaks the circuit, so the magnet lets go, many times a second: that is the ring.'],
    ['Поезд на магнитах', 'Maglev trains', 'Поезда на магнитной подушке парят над путём на сантиметр и разгоняются до 600 км/ч: нет трения колёс о рельсы.', 'Maglev trains float a centimetre above the track and reach 600 km/h: there is no wheel-on-rail friction.'],
  ],
  'p8-permanent-magnets': [
    ['Магнит нельзя разделить на полюса', 'You cannot split off a pole', 'Распили магнит пополам — получатся два магнита, у каждого свой север и юг. Отдельного «северного полюса» не бывает.', 'Saw a magnet in half and you get two magnets, each with its own north and south. A lone “north pole” does not exist.'],
    ['Компас и полюса Земли', 'The compass and the Earth’s poles', 'Северный магнитный полюс Земли не совпадает с географическим и медленно движется — сейчас примерно на 50 км в год, от Канады к Сибири.', 'The Earth’s north magnetic pole is not at the geographic pole and slowly drifts, now about 50 km a year, from Canada toward Siberia.'],
    ['Птицы видят поле', 'Birds sense the field', 'Перелётные птицы ориентируются по магнитному полю Земли. Учёные считают, что особые белки в глазах птиц позволяют им буквально «видеть» направление поля.', 'Migrating birds navigate by the Earth’s magnetic field. Scientists think special proteins in their eyes let them literally see the field’s direction.'],
  ],
  'p8-motor': [
    ['Правило левой руки', 'The left-hand rule', 'Расположи левую руку так, чтобы линии поля входили в ладонь, а четыре пальца шли по току, — отогнутый большой палец покажет направление силы.', 'Hold your left hand with the field lines entering the palm and four fingers along the current: the thumb shows the direction of the force.'],
    ['Моторы повсюду', 'Motors everywhere', 'В доме десятки электродвигателей: в холодильнике, стиральной машине, фене, вентиляторе компьютера, вибромоторе телефона.', 'A home has dozens of electric motors: in the fridge, the washing machine, the hairdryer, the computer fan and the phone’s vibrator.'],
    ['Электромобиль', 'The electric car', 'КПД электродвигателя около 90 %, у бензинового двигателя — около 30 %. Поэтому электромобиль тратит меньше энергии на тот же путь.', 'An electric motor is about 90 % efficient, a petrol engine about 30 %. That is why an electric car uses less energy for the same trip.'],
  ],
  'p8-light-sources': [
    ['Холодный свет', 'Cold light', 'Светлячки и некоторые медузы светятся без нагрева — это биолюминесценция. Почти вся энергия химической реакции уходит в свет.', 'Fireflies and some jellyfish glow without heating up: bioluminescence. Almost all the energy of a chemical reaction goes into light.'],
    ['Светодиод', 'The LED', 'Светодиод светится, когда электроны переходят между слоями полупроводника. Он даёт в 5–8 раз больше света на ватт, чем лампа накаливания, и служит в 25 раз дольше.', 'An LED glows when electrons cross between semiconductor layers. It gives 5–8 times the light per watt of a filament bulb and lasts 25 times longer.'],
    ['Свет от звёзд', 'Starlight', 'Свет от звёзд идёт к нам годами и тысячелетиями. Глядя на звёзды, мы видим их такими, какими они были давно — некоторых, возможно, уже нет.', 'Light from stars travels for years or millennia. Looking at the stars we see them as they were long ago; some may no longer exist.'],
  ],
  'p8-light-straight': [
    ['Камера-обскура', 'The camera obscura', 'Сквозь маленькое отверстие в тёмной комнате на стене появляется перевёрнутое изображение улицы: лучи идут прямо и перекрещиваются в отверстии.', 'Through a small hole in a dark room an upside-down image of the street appears on the wall: the rays travel straight and cross at the hole.'],
    ['Солнечные часы', 'Sundials', 'Тень от палочки движется вслед за Солнцем. Солнечные часы показывали время ещё в Древнем Египте — это прямолинейное распространение света в действии.', 'The shadow of a stick follows the Sun. Sundials told the time in ancient Egypt: straight-line propagation of light at work.'],
    ['Разберём: высота дерева', 'Worked: a tree’s height', 'Палка 1 м даёт тень 1,5 м, а дерево — 12 м. Из подобия треугольников высота дерева 12 / 1,5 = 8 м. Так ещё Фалес измерял высоту пирамид.', 'A 1 m stick casts a 1.5 m shadow and a tree 12 m. By similar triangles the tree is 12 / 1.5 = 8 m tall. Thales measured the pyramids this way.'],
  ],
  'p8-reflection': [
    ['Почему в зеркале право и лево меняются', 'Why a mirror swaps left and right', 'На самом деле зеркало меняет не право и лево, а «вперёд» и «назад»: отражение смотрит на тебя. Поэтому надпись на футболке читается наоборот.', 'A mirror really swaps front and back, not left and right: the reflection faces you. That is why the writing on a T-shirt reads backwards.'],
    ['Перископ', 'The periscope', 'Два зеркала под углом 45° позволяют видеть поверх препятствия. Так устроен перископ подводной лодки.', 'Two mirrors at 45° let you see over an obstacle. A submarine’s periscope works this way.'],
    ['Уголковый отражатель', 'The corner reflector', 'Три зеркала под прямыми углами отражают луч точно обратно. Такие отражатели оставили на Луне, и учёные посылают к ним лазер, измеряя расстояние с точностью до сантиметров.', 'Three mirrors at right angles send a ray straight back. Such reflectors were left on the Moon, and scientists bounce lasers off them to measure the distance to centimetres.'],
  ],
  'p8-refraction': [
    ['Ложка в стакане', 'A spoon in a glass', 'Ложка в стакане с водой кажется сломанной на границе воды и воздуха: лучи от её подводной части преломляются, выходя из воды.', 'A spoon in a glass of water looks broken at the surface: rays from its underwater part bend as they leave the water.'],
    ['Водоём мельче, чем кажется', 'Water is deeper than it looks', 'Из-за преломления дно кажется примерно на четверть ближе. Поэтому в незнакомом месте нельзя нырять с разбегу.', 'Because of refraction the bottom looks about a quarter nearer than it is. That is why you must never dive into unfamiliar water.'],
    ['Радуга', 'The rainbow', 'Солнечный свет преломляется в каплях дождя, и разные цвета отклоняются на разные углы. Поэтому радугу видно, только если Солнце у тебя за спиной.', 'Sunlight refracts in raindrops and each colour bends by a different angle. That is why you see a rainbow only with the Sun behind you.'],
  ],
  'p8-lenses': [
    ['Разберём', 'Worked', 'Фокусное расстояние лупы 5 см = 0,05 м. Оптическая сила D = 1 / F = 1 / 0,05 = 20 дптр. Очки «+2» — собирающая линза с F = 0,5 м.', 'A magnifier has a 5 cm = 0.05 m focal length. Its power is D = 1 / F = 20 D. “+2” glasses are a converging lens with F = 0.5 m.'],
    ['Огонь от лупы', 'Fire from a magnifier', 'Собирающая линза собирает солнечные лучи в точку — фокус. Там так жарко, что можно поджечь бумагу. Поэтому стеклянные бутылки в лесу опасны.', 'A converging lens gathers sunlight to a point, the focus. It gets hot enough to set paper alight, which is why glass bottles in a forest are dangerous.'],
    ['Линза из льда', 'A lens of ice', 'Линзу можно сделать даже изо льда: отполированный выпуклый кусок прозрачного льда фокусирует солнце и зажигает огонь.', 'A lens can even be made of ice: a polished, rounded piece of clear ice focuses sunlight and lights a fire.'],
  ],
  'p8-lens-images': [
    ['Почему изображение в глазу перевёрнуто', 'Why the image in the eye is upside down', 'Хрусталик даёт на сетчатке перевёрнутое изображение, а мозг его «переворачивает». В опытах люди в очках, переворачивающих мир, через несколько дней привыкали и видели всё нормально.', 'The lens forms an upside-down image on the retina and the brain turns it over. In experiments people wearing image-flipping glasses adapted within days and saw normally.'],
    ['Формула линзы', 'The lens formula', '1/F = 1/d + 1/f, где d — расстояние до предмета, f — до изображения. Предмет на 2F даёт изображение тоже на 2F, того же размера.', '1/F = 1/d + 1/f, where d is the distance to the object and f to the image. An object at 2F gives an image at 2F, the same size.'],
    ['Мнимое изображение', 'A virtual image', 'Если предмет ближе фокуса, лупа даёт прямое увеличенное изображение. Его нельзя поймать на экран — оно мнимое и видно только через линзу.', 'An object closer than the focus gives an upright, enlarged image in a magnifier. It cannot be caught on a screen: it is virtual and seen only through the lens.'],
  ],
  'p8-optical-devices': [
    ['Камера телефона', 'A phone camera', 'В камере телефона несколько крошечных линз фокусируют изображение на матрице из миллионов светочувствительных точек — пикселей.', 'A phone camera has several tiny lenses that focus the image on a sensor of millions of light-sensitive dots, the pixels.'],
    ['Микроскоп и телескоп', 'Microscope and telescope', 'Микроскоп увеличивает близкие маленькие предметы, телескоп — далёкие. В обоих есть объектив и окуляр. Галилей в 1609 году первым направил телескоп на небо.', 'A microscope magnifies small near things, a telescope distant ones. Both have an objective and an eyepiece. Galileo was the first to point a telescope at the sky, in 1609.'],
    ['Телескоп Джеймса Уэбба', 'The James Webb telescope', 'Вместо линзы у телескопа «Джеймс Уэбб» зеркало диаметром 6,5 м из 18 позолоченных шестиугольников. Он видит галактики, свет которых шёл к нам больше 13 миллиардов лет.', 'Instead of a lens the James Webb telescope has a 6.5 m mirror of 18 gold-coated hexagons. It sees galaxies whose light has travelled for over 13 billion years.'],
  ],
  'p8-eye': [
    ['Слепое пятно', 'The blind spot', 'Там, где зрительный нерв выходит из глаза, нет светочувствительных клеток. Это слепое пятно, но мозг «дорисовывает» картинку, и мы его не замечаем.', 'Where the optic nerve leaves the eye there are no light-sensitive cells. It is a blind spot, but the brain fills in the picture so we do not notice.'],
    ['Как беречь зрение', 'Looking after your eyes', 'Правило 20–20–20: каждые 20 минут работы с экраном смотри 20 секунд на предмет в 6 метрах (20 футах). Глазные мышцы отдыхают, и хрусталик не «застывает» в напряжении.', 'The 20–20–20 rule: every 20 minutes at a screen, look for 20 seconds at something 6 metres (20 feet) away. The eye muscles rest and the lens does not stay strained.'],
    ['Очки', 'Glasses', 'Близорукость исправляют рассеивающими линзами («минус»), дальнозоркость — собирающими («плюс»). Оптическую силу очков пишут в диоптриях.', 'Short sight is corrected with diverging lenses (“minus”), long sight with converging ones (“plus”). The power of glasses is written in dioptres.'],
  ],
};
