// данные по алматы для карты (районы, парки, решения)
// источники: наш GIS (2.1/2.2), опрос n=52 (2.3), генплан 2040, osm

window.GAA_DATA = {
  // 1 и 4 слой — существующие парки, координаты реальные [lon, lat]
  parks: [
    {
      id: "gorky",
      name: "Орталық мәдениет және демалыс саябағы",
      shortName: "Орталық саябақ (Горький)",
      address: "Гоголь көшесі, 1",
      district: "Медеу",
      kind: "park",
      areaHa: 42.0,
      coords: [76.9735, 43.2625],
      houses5: 420, houses10: 1180, houses15: 2450,
      schools: 7, clinics: 3,
      amenities: { bench: true, kids: true, sport: true, wc: true, inclusive: true },
      photo: "assets/tier_1_park.jpg",
      note: "Қаладағы ең ірі тарихи саябақ; жаяу-вело жолдар мен көл бар, бірақ кешкі жарықты жаңарту ұсынылады."
    },
    {
      id: "fpp",
      name: "ҚР Тұңғыш Президенті саябағы",
      shortName: "Тұңғыш Президент саябағы",
      address: "Әл-Фараби / Дулати қиылысы",
      district: "Бостандық",
      kind: "park",
      areaHa: 73.0,
      coords: [76.8855, 43.1955],
      houses5: 290, houses10: 940, houses15: 2100,
      schools: 5, clinics: 2,
      amenities: { bench: true, kids: true, sport: true, wc: true, inclusive: true },
      photo: "assets/tier_1_park.jpg",
      note: "Тау бөктеріндегі басты салқын аймақ; Іле Алатауынан келетін самал желді қалаға таратады."
    },
    {
      id: "botanical",
      name: "Бас ботаникалық бақ",
      shortName: "Ботаникалық бақ",
      address: "Тимирязев көшесі, 36Д",
      district: "Бостандық",
      kind: "botanic",
      areaHa: 103.6,
      coords: [76.9155, 43.2205],
      houses5: 380, houses10: 1240, houses15: 2680,
      schools: 8, clinics: 4,
      amenities: { bench: true, kids: false, sport: false, wc: true, inclusive: true },
      photo: "assets/tier_1_park.jpg",
      note: "Биоәртүрлілік орталығы. Жазғы жер беті температурасы көрші асфальт көшелерден 4–5 °C төмен."
    },
    {
      id: "panfilov",
      name: "28 гвардияшы-панфиловшылар саябағы",
      shortName: "Панфиловшылар саябағы",
      address: "Қазыбек би / Зенков қиылысы",
      district: "Медеу",
      kind: "park",
      areaHa: 18.0,
      coords: [76.9540, 43.2588],
      houses5: 510, houses10: 1420, houses15: 2890,
      schools: 9, clinics: 5,
      amenities: { bench: true, kids: true, sport: false, wc: true, inclusive: true },
      photo: "assets/tier_1_park.jpg",
      note: "Алмалы/Медеу торабындағы қолжетімділігі ең жоғары тарихи жасыл кеңістік."
    },
    {
      id: "baum",
      name: "Баум тоғайы",
      shortName: "Баум тоғайы",
      address: "Сүйінбай даңғылы, 108",
      district: "Түрксіб",
      kind: "park",
      areaHa: 130.0,
      coords: [76.9522, 43.3265],
      houses5: 310, houses10: 880, houses15: 1940,
      schools: 6, clinics: 2,
      amenities: { bench: true, kids: false, sport: true, wc: false, inclusive: false },
      photo: "assets/tier_2_corridor.jpg",
      note: "Солтүстік Алматының «өкпесі». Дәретхана, түнгі LED-жарық және инклюзивті соқпақтар жетіспейді."
    },
    {
      id: "sairan",
      name: "Сайран көлі жағалауы",
      shortName: "Сайран жағалауы",
      address: "Төле би / Өтеген батыр",
      district: "Әуезов",
      kind: "park",
      areaHa: 54.0,
      coords: [76.8633, 43.2417],
      houses5: 620, houses10: 1650, houses15: 3200,
      schools: 11, clinics: 4,
      amenities: { bench: true, kids: true, sport: true, wc: true, inclusive: false },
      photo: "assets/tier_2_corridor.jpg",
      note: "Үлкен Алматы өзеніне қосылатын маңызды су-жасыл торап. Жағалауды көлеңкелі ағаштармен нығайту қажет."
    },
    {
      id: "family",
      name: "Family Park",
      shortName: "Family Park",
      address: "Ұлықбек даңғылы, 57а",
      district: "Әуезов",
      kind: "park",
      areaHa: 14.5,
      coords: [76.8548, 43.2345],
      houses5: 540, houses10: 1490, houses15: 2950,
      schools: 10, clinics: 3,
      amenities: { bench: true, kids: true, sport: true, wc: true, inclusive: false },
      photo: "assets/tier_1_park.jpg",
      note: "Тығыз шағынауданда орналасқан танымал демалыс аймағы; инклюзивті жолдар мен көлеңкелі орындықтарды арттыру керек."
    },
    {
      id: "gandhi",
      name: "Махатма Ганди атындағы саябақ",
      shortName: "Ганди саябағы",
      address: "Жароков / Жамбыл қиылысы",
      district: "Алмалы",
      kind: "park",
      areaHa: 6.2,
      coords: [76.9022, 43.2420],
      houses5: 680, houses10: 1740, houses15: 3150,
      schools: 12, clinics: 6,
      amenities: { bench: true, kids: true, sport: true, wc: false, inclusive: true },
      photo: "assets/tier_3_pocket.jpg",
      note: "Алмалы ауданындағы үлгілі аудандық саябақ; қоғамдық дәретхана мен эко-урна қосу ұсынылады."
    },
    {
      id: "auezov_sq",
      name: "М. Әуезов атындағы театр сквері",
      shortName: "Әуезов сквері",
      address: "Абай даңғылы, 103",
      district: "Алмалы",
      kind: "square",
      areaHa: 3.1,
      coords: [76.9178, 43.2400],
      houses5: 490, houses10: 1320, houses15: 2640,
      schools: 7, clinics: 4,
      amenities: { bench: true, kids: false, sport: false, wc: false, inclusive: true },
      photo: "assets/tier_3_pocket.jpg",
      note: "Мәдени тораптағы жасыл сквер. Тазалық, су бұрқағы және кешкі жарық маңызды."
    },
    {
      id: "astana_sq",
      name: "Астана алаңы сквері",
      shortName: "Астана алаңы",
      address: "Төле би / Абылай хан",
      district: "Алмалы",
      kind: "square",
      areaHa: 4.5,
      coords: [76.9428, 43.2546],
      houses5: 530, houses10: 1410, houses15: 2790,
      schools: 8, clinics: 5,
      amenities: { bench: true, kids: false, sport: false, wc: true, inclusive: true },
      photo: "assets/tier_3_pocket.jpg",
      note: "Орталық жасыл белдеу; асфальттық қызуды азайту үшін ағаш жамылғысын кеңейту тиімді."
    },
    {
      id: "yuzhny",
      name: "Оңтүстік (Южный) саябағы",
      shortName: "Оңтүстік саябағы",
      address: "Жароков / Ходжанов қиылысы",
      district: "Бостандық",
      kind: "park",
      areaHa: 14.2,
      coords: [76.9052, 43.2185],
      houses5: 410, houses10: 1120, houses15: 2290,
      schools: 6, clinics: 3,
      amenities: { bench: true, kids: true, sport: true, wc: false, inclusive: true },
      photo: "assets/tier_1_park.jpg",
      note: "Таза, жарық, отбасылық серуенге қолайлы; модульдік эко-дәретхана жетіспейді."
    },
    {
      id: "esentai",
      name: "Есентай жағалауы (жасыл дәліз)",
      shortName: "Есентай жағалауы",
      address: "Әл-Фараби / Есентай өзені",
      district: "Бостандық",
      kind: "corridor",
      areaHa: 9.8,
      coords: [76.9295, 43.2195],
      houses5: 360, houses10: 1090, houses15: 2380,
      schools: 6, clinics: 3,
      amenities: { bench: true, kids: false, sport: true, wc: false, inclusive: true },
      photo: "assets/tier_2_corridor.jpg",
      note: "Үздіксіз өзен дәлізінің жұмыс істеп тұрған бөлігі — осыны солтүстікке ҮАК-қа дейін созу ұсынылады."
    },
    {
      id: "terrenkur",
      name: "Терренкур сауықтыру соқпағы",
      shortName: "Терренкур",
      address: "Омарова көшесі (Кіші Алматы)",
      district: "Медеу",
      kind: "corridor",
      areaHa: 11.4,
      coords: [76.9680, 43.2280],
      houses5: 240, houses10: 710, houses15: 1580,
      schools: 4, clinics: 2,
      amenities: { bench: true, kids: false, sport: true, wc: false, inclusive: false },
      photo: "assets/tier_2_corridor.jpg",
      note: "Тау самалын қалаға жеткізетін табиғи дәліз; инклюзивті бөлік пен демалыс перголасын қосу қажет."
    },
    {
      id: "zhetysu_park",
      name: "Жетісу саябағы",
      shortName: "Жетісу саябағы",
      address: "Құлагер / Айнабұлақ-2",
      district: "Жетісу",
      kind: "park",
      areaHa: 5.5,
      coords: [76.9350, 43.2930],
      houses5: 440, houses10: 1190, houses15: 2410,
      schools: 8, clinics: 2,
      amenities: { bench: true, kids: true, sport: true, wc: false, inclusive: false },
      photo: "assets/tier_3_pocket.jpg",
      note: "Ауданның солтүстік бөлігіндегі негізгі сквер; дәретхана мен пандус қажет."
    },
    {
      id: "alatau_nurkent",
      name: "Нұркент шағын сквері",
      shortName: "Нұркент сквері",
      address: "Момышұлы / Нұркент ш/а",
      district: "Алатау",
      kind: "square",
      areaHa: 2.3,
      coords: [76.8170, 43.2665],
      houses5: 390, houses10: 980, houses15: 2020,
      schools: 6, clinics: 2,
      amenities: { bench: true, kids: true, sport: false, wc: false, inclusive: false },
      photo: "assets/tier_3_pocket.jpg",
      note: "Алатау ауданындағы санаулы жасыл нүктелердің бірі. Маңындағы 5–10 мың тұрғынға көлеңке жетіспейді."
    },
    {
      id: "gulder",
      name: "Гүлдер саябағы (Жас Қанат)",
      shortName: "Гүлдер саябағы",
      address: "Жас Қанат ш/а",
      district: "Түрксіб",
      kind: "square",
      areaHa: 3.4,
      coords: [76.9885, 43.3420],
      houses5: 260, houses10: 690, houses15: 1410,
      schools: 4, clinics: 1,
      amenities: { bench: true, kids: true, sport: false, wc: false, inclusive: false },
      photo: "assets/tier_3_pocket.jpg",
      note: "Жарықтандыру, суару және көлеңкелі ағаш саны жеткіліксіз."
    },
    {
      id: "nauryzbai_sq",
      name: "Наурызбай әкімдік сквері",
      shortName: "Наурызбай сквері",
      address: "Шұғыла ш/а, 347",
      district: "Наурызбай",
      kind: "square",
      areaHa: 2.8,
      coords: [76.7845, 43.2045],
      houses5: 210, houses10: 610, houses15: 1320,
      schools: 4, clinics: 2,
      amenities: { bench: true, kids: false, sport: false, wc: false, inclusive: true },
      photo: "assets/tier_3_pocket.jpg",
      note: "Жаңа ауданның әкімшілік орталығы. Балалар мен спорт алаңын, көлеңкелі ағаштарды қосу қажет."
    }
  ],

  // 5 слой — наши предложения на карте
  proposals: [
    {
      id: "prop_sayaly_park",
      name: "«Саялы» пилоттық шағын саябағы",
      kind: "pocket",
      year: 2027,
      phase: "I кезең",
      district: "Алатау",
      address: "Саялы ш/а (бос аула жері)",
      areaHa: 0.35,
      coords: [76.8195, 43.2985],
      cooling: "−2,8 °C",
      residents: "6 200 (500 м) · 8 300 (800 м)",
      beforeAfterId: "sayaly",
      dioramaId: "pocket",
      photo: "assets/after_pocket_park.jpg?v=20261221h",
      note: "Біздің №1 пилоттық жоба. Бос, шаңды жерді көлеңкелі скверге, арықты тамшылатып суаруға, смарт-урна мен инклюзивті ортаға айналдыру."
    },
    {
      id: "prop_sayaly_anchor",
      name: "Саялы–Шаңырақ тірек саябағы",
      kind: "anchor",
      year: 2029,
      phase: "II кезең",
      district: "Алатау",
      address: "Шаңырақ-2 / Саялы маңы",
      areaHa: 8.0,
      coords: [76.8355, 43.3095],
      cooling: "−3,2 °C",
      residents: "38 000 тұрғын",
      photo: "assets/tier_1_park.jpg",
      note: "Алатау ауданындағы 17,8% қамтуды 50%+-ке көтеретін I кезекті ірі тірек саябақ."
    },
    {
      id: "prop_kalkaman_stop",
      name: "«Қалқаман» жасыл аялдамасы (Green Bus Stop)",
      kind: "busstop",
      year: 2027,
      phase: "I кезең",
      district: "Наурызбай",
      address: "Қалқаман ш/а, Әшімов көшесі",
      areaHa: 0.01,
      coords: [76.7985, 43.2268],
      cooling: "−4,0 °C (панада)",
      residents: "3 400 жолаушы/күн",
      beforeAfterId: "kalkaman",
      dioramaId: "busstop",
      photo: "assets/after_green_stop.jpg?v=20261221h",
      note: "Күн панелі, жасыл төбе (седум), вертикалды өсімдік қабырғасы, LED-жарық және сұрыптау урнасы бар пилоттық аялдама (4 көлеңкелі ағаш және тактильді жолмен бірге)."
    },
    {
      id: "prop_kalkaman_anchor",
      name: "Қалқаман–Шұғыла тірек саябағы",
      kind: "anchor",
      year: 2029,
      phase: "II кезең",
      district: "Наурызбай",
      address: "Шұғыла / Қалқаман шекарасы",
      areaHa: 6.0,
      coords: [76.7920, 43.2145],
      cooling: "−2,9 °C",
      residents: "29 000 тұрғын",
      photo: "assets/tier_1_park.jpg",
      note: "Наурызбай ауданының 18,4% төмен қамтуын жоюға арналған 6 гектарлық жаңа саябақ."
    },
    {
      id: "prop_zhaskanat",
      name: "Жас Қанат–Қайрат тірек саябағы",
      kind: "anchor",
      year: 2029,
      phase: "II кезең",
      district: "Түрксіб",
      address: "Жас Қанат ш/а солтүстік-шығысы",
      areaHa: 7.0,
      coords: [76.9950, 43.3540],
      cooling: "−2,6 °C",
      residents: "24 000 тұрғын",
      photo: "assets/tier_1_park.jpg",
      note: "Түрксіб ауданын (34,0%) Бас жоспардың 62%+ деңгейіне жеткізетін тірек парк."
    },
    {
      id: "prop_corridor_bak",
      name: "ҮАК & Есентай «Көк-жасыл дәлізі»",
      kind: "corridor",
      year: 2029,
      phase: "II кезең",
      district: "Жетісу",
      address: "ҮАК / Есентай қиылысы",
      areaHa: 14.5,
      coords: [76.9185, 43.2805],
      cooling: "−3,5 °C",
      residents: "95 000 тұрғын",
      beforeAfterId: "corridor",
      dioramaId: "corridor",
      photo: "assets/after_green_corridor.jpg?v=20261221h",
      note: "Сеулдегі Чхонгечхон үлгісімен бетон арнаны табиғи жағалауға, жаяу-вело жолға және салқын тау желі дәлізіне айналдыру."
    },
    {
      id: "prop_pocket_aqsay",
      name: "Ақсай-3 шағын сквері",
      kind: "pocket",
      year: 2027,
      phase: "I кезең",
      district: "Әуезов",
      address: "Ақсай-3 ш/а ауласы",
      areaHa: 0.25,
      coords: [76.8425, 43.2260],
      cooling: "−2,2 °C",
      residents: "4 800 тұрғын",
      photo: "assets/tier_3_pocket.jpg",
      note: "Көлеңкелі пергола, смарт-урна, LED жарық және қарттарға арналған орындықтар."
    },
    {
      id: "prop_pocket_koktobe",
      name: "Достық жасыл аялдамасы",
      kind: "busstop",
      year: 2027,
      phase: "I кезең",
      district: "Медеу",
      address: "Достық даңғылы, 128",
      areaHa: 0.01,
      coords: [76.9590, 43.2360],
      cooling: "−3,6 °C",
      residents: "4 100 жолаушы/күн",
      photo: "assets/after_green_stop.jpg?v=20261221h",
      note: "Жазғы аптапта жолаушыларды қорғайтын күн-LED жасыл павильоны."
    },
    {
      id: "prop_pocket_ainabulak",
      name: "Айнабұлақ-1 қалта-сквері",
      kind: "pocket",
      year: 2028,
      phase: "I кезең",
      district: "Жетісу",
      address: "Айнабұлақ-1 ш/а",
      areaHa: 0.30,
      coords: [76.9110, 43.3035],
      cooling: "−2,4 °C",
      residents: "5 400 тұрғын",
      photo: "assets/tier_3_pocket.jpg",
      note: "ҮАК жасыл дәлізіне жаяу жолмен қосылатын аула ішіндегі демалыс аймағы."
    },
    {
      id: "prop_pocket_almaly",
      name: "Абай/Сейфуллин жасыл аялдамасы",
      kind: "busstop",
      year: 2027,
      phase: "I кезең",
      district: "Алмалы",
      address: "Абай даңғылы, 68",
      areaHa: 0.01,
      coords: [76.9310, 43.2405],
      cooling: "−3,8 °C",
      residents: "5 600 жолаушы/күн",
      photo: "assets/after_green_stop.jpg?v=20261221h",
      note: "Ауа тазартатын мүк/седум жабындысы және QR-шағым нүктесі."
    },
    {
      id: "prop_wall_alatau",
      name: "Алатау · Саялы / Ақбұлақ тік бағы",
      kind: "wall",
      year: 2027,
      phase: "I кезең",
      district: "Алатау",
      address: "Саялы / Ақбұлақ бос қабырғасы",
      areaHa: 0.01,
      sizeLabel: "120 м² қабырға",
      coords: [76.8265, 43.2895],
      cooling: "−5…−7 °C (қабырға)",
      residents: "4 200 тұрғын",
      beforeAfterId: "greenwall",
      dioramaId: "pocket",
      photo: "assets/after_green_wall.jpg?v=20261221h",
      note: "Оңтүстік күнге қараған бос қабырғаға орнатылатын модульдік вертикалды бақ; тамшылатып суару арық суымен қосылады."
    },
    {
      id: "prop_wall_almaly",
      name: "Алмалы · Абай даңғ. жасыл фасады",
      kind: "wall",
      year: 2028,
      phase: "II кезең",
      district: "Алмалы",
      address: "Абай даңғылы, 130к3",
      areaHa: 0.01,
      sizeLabel: "160 м² қабырға",
      coords: [76.9255, 43.2412],
      cooling: "−5 °C (қабырға)",
      residents: "6 500 тұрғын/күн",
      beforeAfterId: "greenwall",
      dioramaId: "pocket",
      photo: "assets/after_green_wall.jpg?v=20261221h",
      note: "Тығыз салынған орталық көшеде жер алмай, жасыл қабатты тігінен арттыратын пилоттық фасад."
    },
    {
      id: "prop_rain_seyfullin",
      name: "Сейфуллин даңғ. · Жаңбыр бағы мен био-арық",
      kind: "rain",
      year: 2027,
      phase: "II кезең",
      district: "Алмалы",
      address: "Сейфуллин даңғылы (жол жиегі)",
      areaHa: 0.04,
      sizeLabel: "180 м арна",
      coords: [76.9348, 43.2590],
      cooling: "78% су сіңіру",
      residents: "18 000 тұрғын/күн",
      beforeAfterId: "raingarden",
      dioramaId: "pocket",
      photo: "assets/after_rain_garden.jpg?v=20261221h",
      note: "Жол жиегіндегі ашық лайлы жыраны қиыршықты био-арық пен ылғал сүйгіш өсімдіктері бар жаңбыр бағына айналдыру."
    },
    {
      id: "prop_rain_kalkaman",
      name: "Қалқаман көшесі · Био-арық желісі",
      kind: "rain",
      year: 2028,
      phase: "II кезең",
      district: "Наурызбай",
      address: "Әшімов / Қалқаман көшесі",
      areaHa: 0.03,
      sizeLabel: "140 м арна",
      coords: [76.8035, 43.2240],
      cooling: "75% су сіңіру",
      residents: "9 400 тұрғын",
      beforeAfterId: "raingarden",
      dioramaId: "busstop",
      photo: "assets/after_rain_garden.jpg?v=20261221h",
      note: "Аялдама маңындағы ағаштарды тау мен жаңбыр суымен табиғи суаратын гранит жиекті био-арық."
    },
    {
      id: "prop_bins_sairan",
      name: "Сайран жағалауы · Смарт эко-урна станциясы",
      kind: "bins",
      year: 2027,
      phase: "I кезең",
      district: "Әуезов",
      address: "Сайран жағалауы (кіреберіс)",
      areaHa: 0.01,
      sizeLabel: "3 секция + QR",
      coords: [76.8655, 43.2435],
      cooling: "50% шағым → шешім",
      residents: "14 000 келуші/күн",
      beforeAfterId: "ecobins",
      dioramaId: "pocket",
      photo: "assets/after_eco_bins.jpg?v=20261221h",
      note: "Сауалнамада 50% тұрғын атаған қоқыс мәселесін шешетін пластик/қағаз/жалпы бөліп жинау станциясы мен Open Almaty QR."
    },
    {
      id: "prop_bins_baum",
      name: "Баум тоғайы кіреберісі · Смарт эко-урналар",
      kind: "bins",
      year: 2027,
      phase: "I кезең",
      district: "Түрксіб",
      address: "Сүйінбай даңғ., 108 маңы",
      areaHa: 0.01,
      sizeLabel: "3 секция + QR",
      coords: [76.9502, 43.3210],
      cooling: "3 секция + QR",
      residents: "7 800 келуші/күн",
      beforeAfterId: "ecobins",
      dioramaId: "pocket",
      photo: "assets/after_eco_bins.jpg?v=20261221h",
      note: "Қоқысты бөлек сұрыптау, толу датчигі және жедел кері байланыс QR-белгісі."
    }
  ],

  // 6 локаций для слайдера до/после (на все 6 решений)
  beforeAfter: [
    {
      id: "sayaly",
      num: "01 · Pocket Park",
      title: "Саялы · Бос жер → Шағын саябақ",
      district: "Алатау ауданы (қамту: 17,8%)",
      coords: [76.8195, 43.2985],
      dioramaId: "pocket",
      beforeImg: "assets/before_pocket_park.jpg?v=20261221h",
      afterImg: "assets/after_pocket_park.jpg?v=20261221h",
      problems: ["Көлеңке жоқ (+42 °C асфальт)", "Шаң мен қоқыс", "Балалар/қарттарға орын жоқ"],
      solutions: [
        "Жергілікті ыстыққа төзімді 28 ағаш (қарағаш, емен, Сиверс алмасы)",
        "Арықпен тамшылатып суару және жаңбыр сіңіретін эко-плитка",
        "Көлеңкелі ағаш пергола, 12 орындық, балалар ойын аймағы",
        "10 күн-LED шам, 6 датчикті эко-урна және инклюзивті пандус"
      ],
      metrics: [
        { v: "0,35 га", l: "Аумағы" },
        { v: "2027 ж.", l: "Іске асыру" },
        { v: "−2,8 °C", l: "Салқындау" }
      ],
      note: "Алматының нақты автотұрақ референс-фотосы (Wikimedia Commons, Matti Blume, CC BY-SA 4.0) → Саялы пилотына бейімделген дизайн-концепт"
    },
    {
      id: "kalkaman",
      num: "02 · Green Bus Stop",
      title: "Қалқаман · Аялдама → Жасыл аялдама",
      district: "Наурызбай ауданы (қамту: 18,4%)",
      coords: [76.7985, 43.2268],
      dioramaId: "busstop",
      beforeImg: "assets/before_bus_stop.jpg?v=20261221h",
      afterImg: "assets/after_green_stop.jpg?v=20261221h",
      problems: ["Түскі аптапта көлеңке жоқ", "Шыны пана қызады", "Тактильді жол жоқ"],
      solutions: [
        "Седум жасыл төбе және тік (вертикалды) өсімдік қабырғасы",
        "Кіріктірілген күн панелі мен кешкі жылы LED-жарық",
        "Ағаш орындық, тактильді эко-плитка және қос сұрыптау урнасы",
        "Аялдама жанындағы арықпен суарылатын 4 көлеңкелі ағаш"
      ],
      metrics: [
        { v: "2027 ж.", l: "Іске асыру" },
        { v: "−4,0 °C", l: "Пана ішінде" },
        { v: "3 400 / күн", l: "Жолаушы" }
      ],
      note: "Алматы аялдамасының нақты референс-фотосы (Wikimedia Commons, Nikolai Bulykin, CC BY-SA 4.0) → Қалқаман пилотына бейімделген концепт"
    },
    {
      id: "corridor",
      num: "03 · Green Corridor",
      title: "ҮАК / Есентай · Бетон арна → Жасыл дәліз",
      district: "Жетісу / Алмалы (42,3% → 63%)",
      coords: [76.9185, 43.2805],
      dioramaId: "corridor",
      beforeImg: "assets/before_canal.jpg?v=20261221h",
      afterImg: "assets/after_green_corridor.jpg?v=20261221h",
      problems: ["Бетон жағалау қызу жинайды", "Көлеңкелі жаяу жол жоқ", "Тау самалы үзілген"],
      solutions: [
        "Тас-террасалы табиғи жағалау және жергілікті қамыс пен бұталар",
        "Ағаш пен болаттан жасалған заманауи жаяу көпір",
        "Үздіксіз көлеңкелі жаяу-вело жол (әлемдік үлгі: Сеул, Сингапур)",
        "Әр 150 м сайын пергола, орындық, су бұрқағы және күн шамдары"
      ],
      metrics: [
        { v: "25+ км", l: "Жалпы желі" },
        { v: "−3,5 °C", l: "Ауа салқындауы" },
        { v: "95 мың", l: "Қамтылатын халық" }
      ],
      note: "Нақты орналасқан жер — Есентай өзені, Алматы (Wikimedia Commons, Carpodacus, CC BY-SA 4.0) → жобалық дизайн-концепт"
    },
    {
      id: "raingarden",
      num: "04 · Rain Gardens",
      title: "Сейфуллин даңғ. · Лайлы жыра → Жаңбыр бағы",
      district: "Алмалы / Наурызбай (био-арық)",
      coords: [76.9348, 43.2590],
      dioramaId: "pocket",
      beforeImg: "assets/before_rain_garden.jpg?v=20261221h",
      afterImg: "assets/after_rain_garden.jpg?v=20261221h",
      problems: ["Жол жиегі лай мен шаңға айналған", "Нөсер суы жиналады", "Ағаш тамырына ылғал жетпейді"],
      solutions: [
        "Гранит жиекпен нығайтылған 180 м био-арық және тас бөгеттер",
        "Арна түбіне өзен қиыршығы мен табиғи дренаж төсемі",
        "Ылғал сүйгіш шөптер, қырыққұлақ, қамыс және ирис өсімдіктері",
        "Артық жаңбыр суын сіңіріп, жас ағаштарды табиғи суару"
      ],
      metrics: [
        { v: "180 м", l: "Ұзындығы" },
        { v: "78%", l: "Су сіңіру (модель)" },
        { v: "2027–2029", l: "Кезең" }
      ],
      note: "Нақты орналасқан жер — Сейфуллин даңғылы, Алматы (Wikimedia Commons, Matti Blume, CC BY-SA 4.0) → дизайн-концепт"
    },
    {
      id: "greenwall",
      num: "05 · Green Walls",
      title: "Абай даңғ. 130 · Бос қабырға → Вертикалды бақ",
      district: "Алмалы / Алатау (тік көгалдандыру)",
      coords: [76.9255, 43.2412],
      dioramaId: "pocket",
      beforeImg: "assets/before_green_wall.jpg?v=20261221h",
      afterImg: "assets/after_green_wall.jpg?v=20261221h",
      problems: ["Оңтүстік қабырға қатты қызады", "Тығыз құрылыста бос жер жоқ", "Көшеде жасыл қабат жетіспейді"],
      solutions: [
        "Болат торлы каркас пен модульдік тірі өсімдік кассеталары",
        "Плющ, седум, қырыққұлақ сияқты төзімді көпжылдық өсімдіктер",
        "Био-арық суымен қосылатын автоматты тамшылатып суару",
        "Терезелер мен дүкен маңдайшаларын жаппайтын қауіпсіз монтаж"
      ],
      metrics: [
        { v: "160 м²", l: "Аумағы" },
        { v: "−5…−7 °C", l: "Қабырға салқ." },
        { v: "2027–2029", l: "Кезең" }
      ],
      note: "Нақты орналасқан жер — Абай даңғылы 130к3, Алматы (Wikimedia Commons, Lijingys, CC0 1.0) → дизайн-концепт"
    },
    {
      id: "ecobins",
      num: "06 · Smart Eco Bins",
      title: "Желтоқсан–Әйтеке би · Ескі урна → Смарт станция",
      district: "Барлық 8 аудан (n=52: 50% қоқыс шағымы)",
      coords: [76.8655, 43.2435],
      dioramaId: "pocket",
      beforeImg: "assets/before_eco_bins.jpg?v=20261221h",
      afterImg: "assets/after_eco_bins.jpg?v=20261221h",
      problems: ["Тот басқан, тасыған ескі урна", "Қоқыс бөлінбейді", "Сауалнамада 50% басты проблема"],
      solutions: [
        "3 секциялы болат станция: ПЛАСТИК · ҚАҒАЗ · ЖАЛПЫ",
        "Толғанда белгі беретін қуат үнемді датчик қақпағы",
        "Open Almaty жедел кері байланыс QR-тақтайшасы",
        "Қар мен жаңбырдан қорғайтын көлбеу қалқа және таза тас төсем"
      ],
      metrics: [
        { v: "3 секция", l: "Сұрыптау" },
        { v: "50,0%", l: "n=52 шағым" },
        { v: "2026–2027", l: "I кезең" }
      ],
      note: "Нақты орналасқан жер — Желтоқсан–Әйтеке би, Алматы (Wikimedia Commons, Nikolai Bulykin, CC BY-SA 4.0) → дизайн-концепт"
    },
    {
      id: "rooftop",
      num: "07 · Green Roof & Greenhouse",
      title: "Dostyk Plaza · Бос шатыр → Бақша мен қысқы жылыжай",
      district: "Медеу / Алмалы (жер тапшы тығыз аудандар)",
      coords: [76.9565, 43.2335],
      dioramaId: "ecohub",
      mapAction: { type: "prop", target: "prop_wall_almaly" },
      beforeImg: "assets/before_rooftop.jpg?v=20261221h",
      afterImg: "assets/after_rooftop.jpg?v=20261221h",
      problems: ["Ірі жалпақ шатыр жазда қатты қызады", "Тығыз орталықта жаңа саябаққа жер жоқ", "Қыста ашық көгалдандыру тоқтайды"],
      solutions: [
        "Седум жасыл жабын, ағаш жәшіктердегі бұталар мен көпжылдық өсімдіктер",
        "Жыл бойы жұмыс істейтін шыны-болат қысқы жылыжай (көшет өсіру)",
        "Ағаш пергола, демалыс орындықтары және қауіпсіз шыны қоршау",
        "Тамшылатып суаруды жаңбыр мен еріген қар суы резервуарына қосу"
      ],
      metrics: [
        { v: "4 маусым", l: "Жұмыс режимі" },
        { v: "−20 °C", l: "Қысқы төзімділік" },
        { v: "2029–2035", l: "Кезең" }
      ],
      note: "Нақты орналасқан жер — Dostyk Plaza, Алматы (Wikimedia Commons, Uderbay, CC BY-SA 4.0) → жобалық дизайн-концепт"
    },
    {
      id: "dome",
      num: "08 · Indoor Botanical Dome",
      title: "Алматы әуежайы · Бос аумақ → Жабық биокүмбез",
      district: "Түрксіб / Алатау (Jewel Changi үлгісі)",
      coords: [76.9125, 43.2015],
      dioramaId: "ecohub",
      mapAction: { type: "park", target: "botanical" },
      beforeImg: "assets/before_dome.jpg?v=20261221h",
      afterImg: "assets/after_dome.jpg?v=20261221h",
      problems: ["Қысқы аяз бен түтінде жасыл демалыс жоқ", "Көлік торабы маңында бос бетон қабырғалар", "Қалаға кіреберіс экологиялық бейнесі әлсіз"],
      solutions: [
        "Тороидалды шыны-болат ботаникалық атриум (Jewel Changi үлгісі)",
        "Ішкі көпдеңгейлі жасыл бақша, мәңгі жасыл ағаштар мен ағаш жолдар",
        "Орталық Rain Vortex жаңбыр суын қайта айналдыратын сарқырама",
        "Тас төсем, қауіпсіз металл қоршау және қысқы кіру аймағы"
      ],
      metrics: [
        { v: "4 маусым", l: "Ашық атриум" },
        { v: "Rain Vortex", l: "Су циклі" },
        { v: "2029–2035", l: "Кезең" }
      ],
      note: "Нақты орналасқан жер — Алматы әуежайы (Wikimedia Commons, Matti Blume, CC BY-SA 4.0) → жобалық дизайн-концепт"
    },
    {
      id: "reservoir",
      num: "09 · Rain & Snowmelt Reservoir",
      title: "Республика алаңы · Бос жер → Қар-жаңбыр резервуары",
      district: "Бостандық / Сейфуллин (Benthemplein үлгісі)",
      coords: [76.9348, 43.2590],
      dioramaId: "ecohub",
      mapAction: { type: "prop", target: "prop_rain_seyfullin" },
      beforeImg: "assets/before_reservoir.jpg?v=20261221h",
      afterImg: "assets/after_reservoir.jpg?v=20261221h",
      problems: ["Алаң жиегіндегі қураған бос жер", "Көктемгі қар мен нөсер суы босқа ағады", "Жазғы аптапта ағаш суаруға ылғал жетпейді"],
      solutions: [
        "3 сатылы гранит террасалы су жинау алаңы (Benthemplein үлгісі)",
        "Жол жиегінен су қабылдайтын болат торлар мен тас арналар",
        "Ылғал сүйгіш өсімдіктер, ағаш орындықтар және өткізгіш эко-плитка",
        "Жерасты резервуарда сақтап, жазда шатыр бағы мен жылыжайды суару"
      ],
      metrics: [
        { v: "Көктем → Жаз", l: "Су сақтау" },
        { v: "Тұйық цикл", l: "Қайта суару" },
        { v: "2027–2035", l: "Кезең" }
      ],
      note: "Нақты орналасқан жер — Республика алаңы, Алматы (Wikimedia Commons, Igor Savin, Public domain) → жобалық дизайн-концепт"
    }
  ],

  // 6 решений от команды — на каждое отвечаем Қайда / Қашан / Қалай
  solutions6: [
    {
      id: "busstop",
      num: "01",
      en: "Green Bus Stop",
      title: "Жасыл аялдама",
      phase: "p1",
      phaseLabel: "I кезең · 2026–2027",
      summary: "Автобус аялдамаларының шатырын және айналасын өсімдіктермен көгалдандыру.",
      where: "Қалқаман (Әшімов көш.), Абай/Сейфуллин, Достық даңғылы — күн астындағы негізгі аялдамалар.",
      when: "I кезең (2026–2027 ж.) — 3 пилоттық аялдамадан бастап, кейін қала бойынша кеңейту.",
      how: "Седум жасыл төбе, тік мүк қабырғасы, күн панелі мен LED-жарық, жанына 4 көлеңкелі ағаш пен тактильді жол.",
      materials: "Болат каркас, седум жасыл жабын, тік өсімдік кассетасы, күн панелі, LED-шам, ағаш орындық, тактильді плитка",
      funding: "Аудандық әкімдік бағдарламасы · ЖШС демеушілік · «Халық қатысатын бюджет»",
      result: "Көлеңке, шаңды азайту және аптапта жайлы қоғамдық кеңістік.",
      mapPropId: "prop_kalkaman_stop",
      dioramaId: "busstop",
      beforeAfterId: "kalkaman"
    },
    {
      id: "walls",
      num: "02",
      en: "Green Walls",
      title: "Вертикалды бақ",
      phase: "p2",
      phaseLabel: "II кезең · 2027–2029",
      summary: "Ғимараттардың бос қабырғаларына вертикалды жасыл бақтар орнату.",
      where: "Алатау, Алмалы және Әуезов аудандарындағы күнге қараған бос тұрғын үй мен мектеп қабырғалары.",
      when: "II кезең (2027–2029 жж.) — пилоттық аулалар мен аялдама маңындағы ғимараттарда.",
      how: "Қабырғаға болат тор мен модульдік өсімдік кассеталарын бекітіп, арық суынан тамшылатып суару қосу.",
      materials: "Тот баспайтын болат тор, модульдік өсімдік кассетасы, плющ/седум, тамшылатып суару түтігі",
      funding: "Мектеп пен тұрғын үй абаттандыру бағдарламасы · бизнес-серіктестік",
      result: "Бос жер жоқ тығыз аудандарда жасыл кеңістікті көбейтіп, қабырға қызуын азайту.",
      mapPropId: "prop_wall_alatau",
      dioramaId: "pocket",
      beforeAfterId: "greenwall"
    },
    {
      id: "pocket",
      num: "03",
      en: "Pocket Parks",
      title: "Шағын саябақтар",
      phase: "p1",
      phaseLabel: "I кезең · 2026–2027",
      summary: "Бос жатқан кішкентай жерлерді 5–10 минут жаяу жететін шағын саябаққа айналдыру.",
      where: "Саялы ш/а (Алатау, №1 пилот), Ақсай-3 (Әуезов), Айнабұлақ-1 (Жетісу) — жасыл тапшылығы жоғары аудандар.",
      when: "I кезең (2026 күз — жобалау, 2027 көктем–жаз — ағаш отырғызу және ашу).",
      how: "Ыстыққа төзімді жергілікті ағаштар (қарағаш, емен, Сиверс алмасы), ағаш пергола, орындық, ойын алаңы және өткізгіш эко-плитка.",
      materials: "Жергілікті ағаштар (қарағаш, емен, Сиверс алмасы), өткізгіш эко-плитка, ағаш пергола, күн-LED шам, инклюзивті пандус",
      funding: "Open Almaty «Халық қатысатын бюджет» (budget.open-almaty.kz) · аудандық әкімдік",
      result: "Әр ауданда балалар, қарттар мен отбасылар демалатын жақын жасыл орын.",
      mapPropId: "prop_sayaly_park",
      dioramaId: "pocket",
      beforeAfterId: "sayaly"
    },
    {
      id: "rain",
      num: "04",
      en: "Rain Gardens",
      title: "Жаңбыр бақтары мен био-арық",
      phase: "p2",
      phaseLabel: "II кезең · 2027–2029",
      summary: "Жаңбыр мен тау суын жинайтын өсімдіктері бар арнайы бақтар мен био-арықтар жасау.",
      where: "Саялы пилоттық сквері, Қалқаман көшесі және нөсерде су жиналатын тротуар-аула жиектері.",
      when: "II кезең (2027–2029 жж.) — әр жаңа шағын сквер мен көше жөндеуімен қатар салынады.",
      how: "Арық түбіне өзен қиыршығы мен ылғал сүйгіш өсімдіктер (қырыққұлақ, қамыс) отырғызып, суды ағаш тамырына сіңіру.",
      materials: "Гранит бордюр, өзен қиыршығы мен тас бөгет, сүзгіш геотекстиль, ылғал сүйгіш шөптер (ирис, қамыс)",
      funding: "Жол және арық желісін жөндеу бағдарламасы аясында",
      result: "Жаңбыр суын тиімді пайдалану, көшеде су жиналуын азайту және ағаштарды табиғи суару.",
      mapPropId: "prop_rain_seyfullin",
      dioramaId: "pocket",
      beforeAfterId: "raingarden"
    },
    {
      id: "corridor",
      num: "05",
      en: "Green Corridors",
      title: "Жасыл дәліздер",
      phase: "p2",
      phaseLabel: "II–III кезең · 2027–2040",
      summary: "Көшелер мен өзен бойына ағаштар отырғызып, саябақтарды жасыл жолдармен байланыстыру.",
      where: "Үлкен Алматы каналы (ҮАК), Есентай және Кіші Алматы өзендері бойы (Жетісу, Алмалы, Бостандық, Медеу).",
      when: "II–III кезең (2027–2040 жж.) — Алматының 2040 Бас жоспары аясында кезең-кезеңімен.",
      how: "Бетон арнаны табиғи тас-террасаға ауыстыру, үздіксіз көлеңкелі жаяу-вело жол және ағаш көпірлер орнату.",
      materials: "Табиғи тас терраса, ағаш-болат жаяу көпір, жаяу-вело жабын, күн шамдары, ауызсу бұрқағы",
      funding: "Алматының 2040 Бас жоспары және өзен арналарын қайта құру бағдарламасы",
      result: "Үздіксіз жасыл инфрақұрылым және тау самалының қала ішіне еркін өтуі.",
      mapPropId: "prop_corridor_bak",
      dioramaId: "corridor",
      beforeAfterId: "corridor"
    },
    {
      id: "bins",
      num: "06",
      en: "Smart Eco Bins",
      title: "Смарт эко-урналар",
      phase: "p1",
      phaseLabel: "I кезең · 2026–2027",
      summary: "Қоқысты бөлек жинайтын, толу датчигі мен QR-шағым нүктесі бар контейнерлер орнату.",
      where: "Барлық пилоттық скверлер, жасыл аялдамалар, Сайран жағалауы және Баум тоғайы.",
      when: "I кезең (2027 ж.) — сауалнамада 50% тұрғын бірінші орынға қойған қоқыс мәселесін дереу шешу.",
      how: "Пластик/қағаз/жалпы 3 секциялы жәшік, толу сигналы бар датчик және Open Almaty QR-кері байланыс белгісі.",
      materials: "3 секциялы болат жәшік (Пластик/Қағаз/Жалпы), толу датчигі, Open Almaty QR-тақтайшасы",
      funding: "«Халық қатысатын бюджет» · қалалық экология басқармасы · ЖШС демеушілік",
      result: "Саябақтарда тазалықты сақтау және сұрыптау мәдениетін қалыптастыру.",
      mapPropId: "prop_bins_sairan",
      dioramaId: "pocket",
      beforeAfterId: "ecobins",
      researchJump: true
    }
  ],

  // один конкретный пилот — материалы, механизм финансирования и эффект (пункт 4 тз)
  pilotPassport: {
    title: "«Саялы» шағын саябағы (Алатау ауданы, 0,35 га)",
    subtitle: "Алатау ауданында қазір аумақтың тек 17,8%-ы ғана саябаққа 10 минут жаяу (700 м) жете алады. Саялы ш/а бос аула жерін №1 пилот ретінде көгалдандыру жоспары",
    materials: [
      {
        group: "Өсімдік пен ағаш",
        items: "28 ыстыққа төзімді ағаш (қарағаш, емен, Сиверс алмасы), бұталар мен көпжылдық шөп",
        role: "38% көлеңке және ауаны −2,8\u00a0°C салқындату"
      },
      {
        group: "Жабын және суару",
        items: "Өткізгіш эко-плитка, гранит жиекті био-арық, өзен қиыршығы, тамшылатып суару",
        role: "Жаңбыр суын сіңіріп, ағаш тамырын табиғи суару"
      },
      {
        group: "Демалыс және жарық",
        items: "Ағаш пергола, 12 арқалы орындық, балалар ойын аймағы, 10 күн-LED шам",
        role: "Отбасылық демалыс және кешкі қауіпсіздік"
      },
      {
        group: "Тазалық және инклюзия",
        items: "6 датчикті 3-секциялы эко-урна, Open Almaty QR-белгі, тактильді жол және пандус",
        role: "50% қоқыс шағымын шешу және кедергісіз қолжетімділік"
      }
    ],
    fundingHeading: "Қаржыландыру көзі (неге нақты теңге сомасы берілмеді?)",
    fundingNote: "Нақты теңгелік смета мемлекеттік жобалық-сметалық құжаттама (ЖСҚ) сатысында есептеледі, сондықтан зерттеу жұмысында ойдан шығарылған баға қойылмады. Іске асырудың нақты көзі — Алматы қаласының «Халық қатысатын бюджет» бағдарламасы (budget.open-almaty.kz), Алатау ауданы әкімдігі және жергілікті бизнес серіктестігі.",
    outcomes: [
      "0,35 га бос шаңды жер → көлеңкелі аула саябағы",
      "500 м радиуста 6 200 тұрғынға 5–7 мин жаяу жол",
      "Беткі қызу төмендеуі −7,6 °C, ауа −2,8 °C",
      "Толық инклюзивті орта және тәуліктік LED-жарық"
    ]
  },

  // 3 этапа реализации на дорожную карту (по слайду 19 в canva)
  roadmapPhases: [
    {
      step: "I кезең",
      period: "2026–2027 жж.",
      title: "Жылдам пилот",
      where: "Алатау, Наурызбай, Саялы, Қалқаман",
      what: "Қолданыстағы саябақтарда урна мен LED-жарықты жаңарту, 5 шағын сквер және 3 жасыл аялдама.",
      how: "Open Almaty «Халық қатысатын бюджет» арқылы аула өтінімдерімен бастау (қанағаттану: 61,5% → 75%)."
    },
    {
      step: "II кезең",
      period: "2027–2029 жж.",
      title: "Өзен дәліздері",
      where: "ҮАК, Есентай, Кіші/Үлкен Алматы, Саялы, Қалқаман, Жас Қанат",
      what: "25+ км жаяу-вело жол, био-арық желісі және 3 ірі тірек саябақ.",
      how: "Қалалық көгалдандыру мен жол-аула жөндеу жұмыстарын біріктіру (жаяу қамту: 34,1% → 52%)."
    },
    {
      step: "III кезең",
      period: "2029–2040 жж.",
      title: "Біртұтас желі",
      where: "Барлық 8 аудан (әсіресе Алатау, Наурызбай, Түрксіб)",
      what: "Жаңа тұрғын кешендерде міндетті сквер және 2040 Бас жоспар (+90 га жаңа саябақ).",
      how: "Тұрақты күтім, тамшылатып суару және QR-бақылау (қамту: 68%+ · 16,3 м²/адам)."
    }
  ],

  // опрос n=52
  surveyProblems: [
    { label: "Қоқыс пен тазалық",     pct: 50.0, count: 26, total: 52, color: "#b84a3b", action: "Датчикті 3-секциялы эко-урна + Open Almaty QR-шағым" },
    { label: "Жарық пен қауіпсіздік", pct: 34.6, count: 18, total: 52, color: "#6e665b", action: "Күн-LED шамдар + кешкі бейнебақылау" },
    { label: "Орындық пен демалыс",   pct: 28.8, count: 15, total: 52, color: "#6e665b", action: "Әр 150 м сайын көлеңкелі пергола мен орындық" },
    { label: "Ағаш пен көгал аздығы", pct: 23.1, count: 12, total: 52, color: "#6e665b", action: "Ыстыққа төзімді жергілікті ағаш + био-арық суаруы" },
    { label: "Жаяу жүргінші жолы",    pct: 13.5, count: 7,  total: 52, color: "#6e665b", action: "Өткізгіш эко-плитка + инклюзивті пандус" }
  ],

  worldCases: [
    {
      city: "Сингапур · Bishan–Ang Mo Kio",
      img: "assets/case_singapore.jpg",
      txt: "Бетон каналды 3 км табиғи өзен-саябаққа айналдырып, маңайындағы ауаны 1–3 °C салқындатты. Бүгінде үй шаруашылықтарының 96%-ы саябаққа 10 мин жаяу жетеді [15]."
    },
    {
      city: "Қытай · Чэнду «Саябақ-қала»",
      img: "assets/case_china.jpg",
      txt: "7 000+ км жаяу-вело жасыл жол (Tianfu Greenway) және «300–500 м» шағын скверлер жүйесі. Жаңбыр суын сіңіру мен ағаш белдеулері қала микроклиматын жақсартады."
    },
    {
      city: "Сеул · Чхонгечхон өзен дәлізі",
      img: "assets/case_seoul.jpg",
      txt: "5,8 км жабық арнаны ашық өзен-дәлізге айналдырған соң, температура 3,3–5,9 °C түсіп, шаң 35%-ға азайды (Сеул қалалық мониторингі)."
    }
  ],

  // 4-сезонный замкнутый цикл (снег/дождь -> резервуар -> полив крыши и теплицы -> круглый год)
  archCycle: [
    { step: "01 · Жинау", text: "Көктемгі еріген қар мен жазғы нөсер суы" },
    { step: "02 · Сақтау", text: "Жерасты резервуар мен су алаңында сүзу" },
    { step: "03 · Суару", text: "Шатыр бақшасы мен жылыжайға тамшылатып беру" },
    { step: "04 · 4 маусым", text: "Қыста да ашық ботаникалық атриум мен оранжерея" }
  ],

  archRefs: [
    {
      id: "green_roof",
      num: "01 · Green Roof",
      title: "Үй үстіндегі жасыл бақша (Жасыл шатыр)",
      tag: "Жазғы салқындау · Су ұстау",
      img: "assets/ref_green_roof.jpg?v=20261221h",
      worldRef: "Базель (Швейцария) — 2002 жылдан бері барлық жаңа және жөнделген жалпақ шатырларда жасыл жабын міндетті; Чикаго қалалық әкімдігі шатыры (суретте) жаңбыр суын ұстап, ғимараттың қызуын азайтады [18].",
      almatyWhere: "Жер тапшы тығыз аудандар (Алмалы, Әуезов, Бостандық) — көпқабатты тұрғын үй, мектеп пен сауда орталықтарының жалпақ төбелері.",
      projectLink: "Шағын саябақ пен вертикалды бақты толықтырады: қосымша жер сатып алмай-ақ жоғары қабатта демалыс бақшасын ашу.",
      dioramaId: "ecohub",
      beforeAfterId: "rooftop",
      actionType: "prop",
      actionTarget: "prop_wall_almaly",
      actionLabel: "Картадан қарау (Алмалы)"
    },
    {
      id: "greenhouse",
      num: "02 · Urban Greenhouse",
      title: "Қалалық қысқы жылыжай",
      tag: "−20 °C қыста жұмыс істейді",
      img: "assets/ref_greenhouse.jpg?v=20261221h",
      worldRef: "Lufa Farms (Монреаль, Канада) — қысқы аязда төменгі ғимарат жылуын пайдаланып, жаңбыр мен еріген қар суын (140 000 л резервуар) айналдырып өсімдік өсіреді [19].",
      almatyWhere: "Мектеп, университет (ҚазҰПУ) пен аудандық саябақ жанындағы немесе ірі ғимарат төбесіндегі қысқы жылыжай мен көшетхана.",
      projectLink: "Алматының суық қысында да жасыл ортаны сақтап, қалаға қажетті жергілікті көшеттерді (қарағаш, емен, ирис) өзімізде өсіру.",
      dioramaId: "ecohub",
      beforeAfterId: "rooftop",
      actionType: "prop",
      actionTarget: "prop_sayaly_park",
      actionLabel: "Картадан қарау (Саялы)"
    },
    {
      id: "botanical_dome",
      num: "03 · Indoor Botanical Atrium",
      title: "Жабық ботаникалық бақ (Биокүмбез)",
      tag: "4 маусым · Таза ауа",
      img: "assets/ref_botanical_dome.jpg?v=20261221h",
      worldRef: "Jewel Changi Airport (Сингапур) — 40 м Rain Vortex сарқырамасы мен 900–2 000 ағаш, 60 000+ бұта өсетін жабық орман алқабы; жаңбыр суын сүзіп, қайта суаруға қолданады [18].",
      almatyWhere: "Алматы әуежайының жаңа терминалы, ірі көлік тораптары немесе Алатау/Наурызбай қоғамдық орталығындағы қысқы ботаникалық атриум.",
      projectLink: "Қысқы түтін мен аяз кезеңінде отбасылар, балалар мен қарттар демалатын жыл бойғы қоғамдық жасыл кеңістік.",
      dioramaId: "ecohub",
      beforeAfterId: "dome",
      actionType: "park",
      actionTarget: "botanical",
      actionLabel: "Картадан қарау (Ботаникалық бақ)"
    },
    {
      id: "water_reservoir",
      num: "04 · Rain & Snowmelt Reservoir",
      title: "Жаңбыр мен еріген қар суы резервуары",
      tag: "Көктемгі қар → Жазғы суару",
      img: "assets/ref_water_reservoir.jpg?v=20261221h",
      worldRef: "Benthemplein Water Square (Роттердам, Нидерланд, 1 700–1 800 м³) және Монреальдың көшелік су сүзу арнасы (суретте): нөсерде суды ұстап, құрғақ кезде ағаштарды суаруға береді [20].",
      almatyWhere: "Сейфуллин, ҮАК бойы және Алатау/Наурызбай жаңа тірек саябақтарының астындағы көктемгі қар суын жинау цистерналары.",
      projectLink: "Био-арықтар мен жаңбыр бақтарын біртұтас циклге қосады: көктемгі еріген қар суын сақтап, шілде–тамыз аптабында саябақ пен шатыр бағын суару.",
      dioramaId: "ecohub",
      beforeAfterId: "reservoir",
      actionType: "prop",
      actionTarget: "prop_rain_seyfullin",
      actionLabel: "Картадан қарау (Сейфуллин)"
    }
  ],

  // быстрая таблица до -> после
  matrix: [
    { b: "Бос жатқан жер",           a: "Шағын парк (Pocket Park)" },
    { b: "Ағашсыз ыстық аялдама",    a: "Жасыл аялдама (Green Bus Stop)" },
    { b: "Жалаңаш ғимарат қабырғасы", a: "Вертикалды бақ" },
    { b: "Қоқыс шашылған орын",      a: "Датчикті сұрыптау урналары" },
    { b: "Көлеңкесіз бетон көше",    a: "Ағашты жасыл дәліз" }
  ],

  // таймлайн по годам
  timelineKpis: {
    2026: { cov: 34.1, dist: 1094, m2: 12.4, sat: 61.5, note: "Қазіргі жағдай (2026): 8 аудан арасында 4× алшақтық" },
    2029: { cov: 52.0, dist: 720,  m2: 14.1, sat: 75.0, note: "II кезең (2029): Өзен дәліздері мен 3 ірі тірек саябақ" },
    2035: { cov: 62.5, dist: 500,  m2: 15.6, sat: 82.0, note: "2035 мақсат: Барлық аудандар жаяу жететін желіге қосылады" },
    2040: { cov: 68.0, dist: 450,  m2: 16.3, sat: 85.0, note: "2040 Бас жоспар: Біртұтас жасыл Алматы (+90 га саябақ)" }
  },

  sources: [
    "[1] Konijnendijk (2023) — «3–30–300» стандарты, J. Forestry Res., 34(3), 821–830.",
    "[2] Nieuwenhuijsen et al. (2022) — Барселона зерттеуі, Environ. Res., 215, 114387.",
    "[3] Iungman et al. (2023) — The Lancet, 401, 577–589 (Еуропаның 93 қаласы).",
    "[4] Chen et al. (2022) — Nature Communications, 13, 4636 (1 028 қала).",
    "[5] WHO Regional Office for Europe (2016) — Urban green spaces and health.",
    "[6] UN-Habitat / UN (2024) — SDG 11 (Target 11.7) қолжетімді қоғамдық орындар.",
    "[7] Wolch et al. (2014) — «Just Green Enough» экологиялық әділеттілігі.",
    "[8] Kabylbek, M. (2026) — Алматының NDVI–LST жылу теңсіздігі, Eur. J. Public Health.",
    "[9] Dedova et al. (2024) — Алматыдағы ауа тоқырауы (WRF), Atmosphere, 15(6), 633.",
    "[10] Mussabayev et al. (2026) — Астана рекреациялық аймақтары, Int. J. Civil Eng.",
    "[11] Atakhanova & Baigaliyeva (2025) — Астана тұрақты дамуы, Urban Science, 9(4).",
    "[12] Driscoll et al. (2025) — Астана жасыл белдеуі, Remote Sens. Appl. Soc. Environ.",
    "[13] ҚР Үкіметінің 2023 ж. 3 мамырдағы №349 қаулысы — Алматының 2040 Бас жоспары.",
    "[14] ҚР Ұлттық статистика бюросы (2025) — Алматы мен Астана демографиясы.",
    "[15] Singapore Green Plan 2030 / NParks — Bishan–Ang Mo Kio, 10 мин (96%).",
    "[16] UNEP (2021) — Beating the Heat: A Sustainable Cooling Handbook for Cities (Медельин жасыл дәліздері, 36 дәліз, −2…−4 °C).",
    "[17] Mueller et al. (2020) — Барселона Superilles моделі, Environ. Int., 134.",
    "[18] Basel Building & Construction Law (Green Roofs, 2002+) & Jewel Changi Airport / NParks Skyrise Greenery (Singapore) — шатыр және жабық ботаникалық орта.",
    "[19] Lufa Farms (Montreal) — қысқы шатыр-жылыжайларда еріген қар мен жаңбыр суын тұйық циклде айналдыру тәжірибесі.",
    "[20] De Urbanisten (2013) — Water Square Benthemplein (Rotterdam, 1 700–1 800 м³ нөсер суын жинау алаңы).",
    "[OSM] OpenStreetMap — Алматының 8 ауданы мен 5 өзен геометриясы; budget.open-almaty.kz («Халық қатысатын бюджет» бағдарламасы)."
  ]
};
