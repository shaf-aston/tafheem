/**
 * The place boards behind WordPicture: a masjid with its wudu corner and study circle, a market
 * stall, a kitchen, a farm, a zoo, a landscape, a beach, the sea and sky, an airport, a classroom,
 * a street, a town, a hospital room, a dentist, a hotel, a bakery with a butcher, a football pitch
 * and a tool wall. Pure data in the
 * shape of sceneBoards.js SCENES (built by the same sceneBoard); words/picture/PlaceArt.jsx draws
 * each one to the same view. Move a part of a drawing there and move its spot here.
 */

// The stall's crates: three shelves of six, left to right (place/MarketArt.jsx SHELVES).
const SHELVES = [
  ['tomato', 'cucumber', 'onion', 'garlic', 'potato', 'carrot'],
  ['aubergine', 'bell-pepper', 'lettuce', 'cabbage', 'lemon', 'apple'],
  ['banana', 'orange-fruit', 'grapes', 'watermelon', 'fig', 'pomegranate'],
]
const CRATES = Object.fromEntries(SHELVES.flatMap((row, r) => row.map((id, i) => [id, [52 + i * 62, 110 + r * 60]])))

// The town's places, a row at a time, left to right (place/TownArt.jsx draws them in this order).
export const TOWN = [
  'hospital', 'school', 'bank', 'restaurant', 'cafe', 'masjid',
  'market', 'bakery', 'pharmacy', 'hotel', 'library', 'museum',
  'cinema', 'post-office', 'police-station', 'park', 'station', 'airport',
]
const TOWN_SPOTS = Object.fromEntries(TOWN.map((id, i) => [id, [45 + (i % 6) * 86, 66 + Math.floor(i / 6) * 100]]))

export const PLACES = [
  {
    id: 'masjid', label: 'Masjid', art: 'masjid', view: [0, 0, 420, 320],
    spots: {
      minaret: [35, 170], muezzin: [35, 72], library: [101, 165], mushaf: [152, 180], qibla: [205, 165],
      pulpit: [265, 193], preacher: [274, 145], khutbah: [318, 190], friday: [322, 142], imam: [205, 224], row: [200, 306], worshipper: [244, 274], 'prayer-mat': [291, 263],
      entrance: [339, 261], 'wudu-area': [103, 275], 'shoe-rack': [384, 221], shoes: [387, 270],
    },
  },
  {
    id: 'market', label: 'Market stall', art: 'market', view: [0, 0, 440, 330],
    spots: { ...CRATES, stall: [220, 30], basket: [61, 300], scale: [190, 300], bag: [286, 304], seller: [408, 136], customer: [408, 252] },
    also: { market: 'stall' },
  },
  {
    id: 'kitchen', label: 'Kitchen', art: 'kitchen', view: [0, 0, 460, 330],
    spots: {
      freezer: [49, 92], fridge: [49, 225], cupboard: [154, 56], ladle: [119, 149], grater: [172, 153],
      'cutting-board': [225, 152], knife: [278, 153], lid: [330, 145], colander: [383, 139], apron: [432, 82],
      tap: [116, 207], kettle: [164, 228], blender: [215, 214], toaster: [266, 231], microwave: [317, 216],
      dishwasher: [151, 280], pot: [362, 188], 'frying-pan': [430, 183], cooker: [399, 225], oven: [394, 278],
    },
    also: { water: 'tap', dishes: 'dishwasher' },
  },
  {
    id: 'farm', label: 'Farm', art: 'farm', view: [0, 0, 440, 320],
    spots: {
      stable: [66, 125], shepherd: [170, 125], camel: [266, 128], horse: [372, 130],
      cow: [56, 212], calf: [114, 236], bull: [168, 210], sheep: [240, 214], lamb: [290, 236], goat: [338, 214], donkey: [396, 214],
      hen: [40, 284], rooster: [96, 284], chick: [146, 296], duck: [200, 288], dog: [266, 288], cat: [326, 292], rabbit: [386, 296],
    },
  },
  {
    id: 'landscape', label: 'Land and sky', art: 'landscape', view: [0, 0, 480, 340],
    spots: {
      sky: [0, 0, 480, 36], sun: [50, 72], moon: [112, 72], star: [172, 74], cloud: [240, 72], rainbow: [325, 87],
      mountain: [65, 155], cave: [39, 203], volcano: [195, 170], valley: [140, 205], hill: [300, 181], forest: [306, 236],
      desert: [40, 262], oasis: [116, 300], waterfall: [213, 245], lake: [240, 304], river: [345, 305],
      coast: [395, 240], sea: [412, 168, 68, 168], horizon: [440, 152], island: [451, 238], rock: [455, 308],
    },
  },
  {
    id: 'beach', label: 'Beach', art: 'beach', view: [0, 0, 400, 300],
    spots: {
      sun: [52, 48], sea: [0, 98, 400, 96], sand: [0, 198, 400, 100], boat: [300, 148], wave: [176, 172],
      sunshade: [118, 200], lifeguard: [328, 222], sandcastle: [240, 268], shell: [170, 274], sunscreen: [66, 268],
    },
  },
  {
    id: 'airport', label: 'Airport', art: 'airport', view: [0, 0, 440, 320],
    spots: {
      flight: [107, 59], aeroplane: [300, 90], 'take-off': [388, 46], 'check-in': [74, 180], gate: [171, 170],
      customs: [250, 200], border: [370, 166], passport: [48, 274], ticket: [115, 271], suitcase: [206, 278], baggage: [316, 258],
    },
  },
  {
    id: 'classroom', label: 'Classroom', art: 'classroom', view: [0, 0, 440, 300],
    spots: {
      whiteboard: [100, 56], blackboard: [263, 56], bookcase: [390, 110], book: [46, 157], notebook: [95, 146],
      desk: [130, 183], chair: [180, 193], keyboard: [241, 184], 'computer-mouse': [294, 180], globe: [330, 140],
      pen: [36, 263], pencil: [96, 262], eraser: [150, 262], ruler: [222, 265], 'pencil-case': [305, 264],
      calculator: [364, 262], 'school-bag': [407, 236],
    },
    also: { page: 'notebook' },
  },
  {
    id: 'street', label: 'Street', art: 'street', view: [0, 0, 440, 330],
    spots: {
      building: [57, 84], tower: [127, 69], 'petrol-station': [235, 108], bridge: [360, 112], pavement: [0, 130, 440, 26],
      'traffic-light': [173, 89], 'pedestrian-crossing': [213, 200], bus: [68, 190], taxi: [160, 200], truck: [282, 192], car: [400, 204],
      bicycle: [58, 292], motorbike: [158, 282], windscreen: [336, 245], headlight: [273, 270], 'number-plate': [340, 296], tyre: [256, 317],
    },
  },
  {
    id: 'hospital', label: 'Hospital', art: 'hospital', view: [0, 0, 520, 310],
    spots: {
      temperature: [123, 52], 'blood-pressure': [182, 49], 'emergency-room': [480, 38], surgeon: [468, 176],
      operation: [482, 233], 'first-aid': [402, 268], patient: [62, 156], bed: [122, 172], nurse: [167, 129], injection: [217, 97], doctor: [268, 129], 'x-ray': [272, 40],
      medicine: [191, 183], 'reception-desk': [372, 198], stretcher: [288, 262], ambulance: [82, 266],
    },
  },
  {
    id: 'tools', label: 'Tool wall', art: 'tools', view: [0, 0, 420, 300],
    spots: {
      hammer: [43, 50], saw: [121, 42], screwdriver: [197, 62], paintbrush: [254, 72],
      spanner: [45, 112], pliers: [112, 118], drill: [185, 108], 'measuring-tape': [248, 120],
      ladder: [346, 130], nail: [227, 180], screw: [275, 182], bucket: [50, 252], broom: [120, 280], mop: [190, 280], toolbox: [270, 266],
      bulb: [400, 36], tap: [400, 122], leak: [400, 176],
    },
  },
  {
    id: 'wudu', label: 'Wudu', art: 'wudu', view: [0, 0, 380, 300],
    spots: {
      face: [130, 126], wudu: [137, 169], hand: [193, 149], elbow: [93, 177], foot: [121, 217], water: [201, 105],
      'wudu-area': [228, 212], 'shoe-rack': [48, 186], shoes: [50, 262], clothes: [322, 104], bag: [313, 184], phone: [356, 186],
    },
  },
  {
    id: 'study-circle', label: 'Study circle', art: 'halaqa', view: [0, 0, 440, 300],
    spots: {
      library: [39, 100], timetable: [116, 60], quran: [203, 59], lesson: [318, 67], teacher: [400, 141], sheikh: [190, 188],
      mushaf: [250, 187], student: [110, 225], child: [160, 242], question: [310, 158], 'study-circle': [220, 272],
    },
  },
  {
    id: 'zoo', label: 'Zoo', art: 'zoo', view: [0, 0, 540, 340],
    spots: {
      zoo: [498, 24], giraffe: [84, 128], elephant: [204, 124], zebra: [322, 122], rhinoceros: [400, 126], hippopotamus: [506, 142],
      lion: [60, 220], lioness: [150, 222], tiger: [240, 220], cheetah: [332, 220], wolf: [422, 222], bear: [504, 224],
      fox: [58, 310], deer: [150, 304], monkey: [226, 292], kangaroo: [296, 296], snake: [376, 306], crocodile: [490, 306],
    },
  },
  {
    id: 'sealife', label: 'Sea and sky', art: 'sealife', view: [0, 0, 520, 340],
    spots: {
      owl: [36, 62], parrot: [96, 72], nest: [160, 76], eagle: [300, 50], seagull: [410, 84], bird: [230, 112], butterfly: [450, 30], bee: [350, 112],
      whale: [96, 222], dolphin: [236, 186], shark: [392, 210], jellyfish: [476, 166], turtle: [180, 274], octopus: [322, 256],
      crab: [62, 312], coral: [252, 306], pearl: [400, 314], shell: [470, 312],
    },
  },
  { id: 'town', label: 'Town', art: 'town', view: [0, 0, 520, 340], spots: TOWN_SPOTS },
  {
    id: 'pitch', label: 'Football pitch', art: 'pitch', view: [0, 0, 520, 330],
    spots: {
      stadium: [64, 30], points: [260, 26], supporter: [422, 40], goal: [28, 206], goalkeeper: [96, 208], team: [184, 247], pitch: [250, 250],
      referee: [220, 157], whistle: [278, 142], player: [286, 201], ball: [327, 244], captain: [400, 180], coach: [130, 284], trophy: [361, 293], medal: [440, 312],
    },
    also: { football: 'ball' },
  },
  {
    id: 'hotel', label: 'Hotel', art: 'hotel', view: [0, 0, 480, 330],
    spots: {
      hotel: [240, 25], receptionist: [84, 155], key: [42, 118], price: [137, 99], reception: [95, 210], passport: [136, 173], lift: [228, 156],
      room: [291, 192], night: [368, 109], bed: [343, 218], breakfast: [403, 185], bathroom: [458, 191], luggage: [43, 282], 'room-service': [258, 266], pool: [390, 290], pillow: [337, 194],
    },
    lead: { pillow: [340, 163] },
    also: { mattress: 'bed', bedding: 'bed', 'bed-sheet': 'bed' },
  },
  {
    id: 'dentist', label: 'At the dentist', art: 'dentist', view: [0, 0, 480, 320],
    spots: {
      gum: [187, 60], molar: [70, 104], tooth: [125, 104], cavity: [207, 111], filling: [261, 103], braces: [135, 214], teeth: [270, 214],
      mouth: [190, 186], dentist: [420, 185], 'x-ray': [430, 53], injection: [418, 258], extraction: [360, 260],
    },
  },
  {
    id: 'bakery', label: 'Bakery and butcher', art: 'bakery', view: [0, 0, 520, 340],
    spots: {
      bakery: [130, 29], oven: [42, 128], baker: [118, 128], bread: [45, 228], 'pita-bread': [105, 225], 'thin-bread': [164, 230], loaf: [223, 223],
      pastry: [70, 284], biscuit: [143, 285], lamb: [306, 108], beef: [366, 110], chicken: [426, 96], butcher: [488, 135],
      fish: [290, 232], 'minced-meat': [347, 216], kofta: [406, 229], bone: [465, 228], meat: [326, 286], kilo: [420, 287],
    },
  },
]
