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
      pulpit: [266, 186], preacher: [273, 152], khutbah: [318, 190], friday: [322, 142], imam: [205, 224], row: [200, 306], worshipper: [250, 273], 'prayer-mat': [293, 264],
      entrance: [333, 262], 'wudu-area': [103, 275], 'shoe-rack': [384, 222], shoes: [384, 268],
    },
  },
  {
    id: 'market', label: 'Market stall', art: 'market', view: [0, 0, 440, 330],
    spots: { ...CRATES, stall: [220, 30], basket: [61, 300], scale: [190, 300], bag: [286, 304], seller: [408, 128], customer: [408, 240] },
    also: { market: 'stall' },
  },
  {
    id: 'kitchen', label: 'Kitchen', art: 'kitchen', view: [0, 0, 460, 330],
    spots: {
      freezer: [49, 92], fridge: [49, 225], cupboard: [154, 56], ladle: [130, 150], grater: [176, 152],
      'cutting-board': [226, 152], knife: [276, 152], lid: [324, 150], colander: [376, 148], apron: [432, 82],
      tap: [126, 210], kettle: [170, 222], blender: [214, 220], toaster: [257, 226], microwave: [311, 217],
      dishwasher: [151, 280], pot: [372, 186], 'frying-pan': [421, 194], cooker: [395, 217], oven: [395, 265],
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
      mountain: [62, 160], cave: [42, 198], volcano: [195, 170], valley: [140, 205], hill: [300, 185], forest: [306, 232],
      desert: [40, 262], oasis: [116, 300], waterfall: [213, 245], lake: [240, 304], river: [345, 305],
      coast: [396, 240], sea: [412, 168, 68, 168], horizon: [440, 152], island: [450, 238], rock: [455, 308],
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
      whiteboard: [100, 56], blackboard: [263, 56], bookcase: [390, 110], book: [50, 156], notebook: [103, 156],
      desk: [130, 176], chair: [168, 190], keyboard: [241, 184], 'computer-mouse': [294, 180], globe: [330, 140],
      pen: [36, 263], pencil: [96, 262], eraser: [150, 262], ruler: [222, 265], 'pencil-case': [305, 264],
      calculator: [367, 260], 'school-bag': [404, 238],
    },
    also: { page: 'notebook' },
  },
  {
    id: 'street', label: 'Street', art: 'street', view: [0, 0, 440, 330],
    spots: {
      building: [57, 84], tower: [130, 70], 'petrol-station': [235, 108], bridge: [360, 112], pavement: [0, 130, 440, 26],
      'traffic-light': [170, 88], 'pedestrian-crossing': [213, 200], bus: [68, 190], taxi: [160, 200], truck: [282, 192], car: [400, 204],
      bicycle: [58, 292], motorbike: [158, 282], windscreen: [336, 247], headlight: [271, 276], 'number-plate': [340, 294], tyre: [258, 311],
    },
  },
  {
    id: 'hospital', label: 'Hospital', art: 'hospital', view: [0, 0, 520, 310],
    spots: {
      temperature: [126, 52], 'blood-pressure': [180, 50], 'emergency-room': [480, 38], surgeon: [470, 185],
      operation: [480, 224], 'first-aid': [402, 268], patient: [62, 156], bed: [122, 172], nurse: [176, 125], injection: [214, 104], doctor: [262, 125], 'x-ray': [272, 40],
      medicine: [190, 182], 'reception-desk': [372, 198], stretcher: [288, 262], ambulance: [82, 266],
    },
  },
  {
    id: 'tools', label: 'Tool wall', art: 'tools', view: [0, 0, 420, 300],
    spots: {
      hammer: [43, 50], saw: [121, 42], screwdriver: [196, 66], paintbrush: [254, 74],
      spanner: [45, 112], pliers: [112, 118], drill: [186, 104], 'measuring-tape': [248, 118],
      ladder: [346, 130], nail: [232, 180], screw: [270, 182], bucket: [50, 252], broom: [120, 280], mop: [190, 280], toolbox: [270, 266],
      bulb: [400, 36], tap: [400, 122], leak: [400, 176],
    },
  },
  {
    id: 'wudu', label: 'Wudu', art: 'wudu', view: [0, 0, 380, 300],
    spots: {
      face: [130, 128], wudu: [130, 168], hand: [194, 142], elbow: [100, 176], foot: [121, 217], water: [200, 112],
      'wudu-area': [228, 212], 'shoe-rack': [48, 186], shoes: [50, 262], clothes: [322, 104], bag: [317, 184], phone: [352, 186],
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
      referee: [230, 156], whistle: [270, 150], player: [290, 200], ball: [322, 238], captain: [400, 180], coach: [130, 284], trophy: [361, 293], medal: [440, 312],
    },
    also: { football: 'ball' },
  },
  {
    id: 'hotel', label: 'Hotel', art: 'hotel', view: [0, 0, 480, 330],
    spots: {
      hotel: [240, 25], receptionist: [86, 155], key: [43, 119], price: [137, 99], reception: [95, 210], passport: [132, 172], lift: [228, 156],
      room: [298, 193], night: [368, 109], bed: [338, 212], breakfast: [410, 186], bathroom: [451, 190], luggage: [43, 282], 'room-service': [258, 266], pool: [390, 290], pillow: [337, 194],
    },
    lead: { pillow: [338, 168] },
    also: { mattress: 'bed', bedding: 'bed', 'bed-sheet': 'bed' },
  },
  {
    id: 'dentist', label: 'At the dentist', art: 'dentist', view: [0, 0, 480, 320],
    spots: {
      gum: [190, 66], molar: [75, 104], tooth: [120, 104], cavity: [210, 104], filling: [255, 104], braces: [135, 214], teeth: [270, 214],
      mouth: [190, 186], dentist: [420, 185], 'x-ray': [430, 53], injection: [418, 258], extraction: [360, 260],
    },
  },
  {
    id: 'bakery', label: 'Bakery and butcher', art: 'bakery', view: [0, 0, 520, 340],
    spots: {
      bakery: [130, 29], oven: [42, 128], baker: [118, 128], bread: [50, 228], 'pita-bread': [105, 226], 'thin-bread': [161, 232], loaf: [220, 223],
      pastry: [70, 284], biscuit: [144, 282], lamb: [306, 108], beef: [366, 110], chicken: [426, 96], butcher: [488, 135],
      fish: [298, 230], 'minced-meat': [351, 220], kofta: [405, 229], bone: [455, 228], meat: [326, 286], kilo: [419, 284],
    },
  },
]
