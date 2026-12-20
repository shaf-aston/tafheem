/**
 * The place boards behind WordPicture: a masjid, a market stall, a kitchen, a farm, a landscape,
 * a beach, an airport, a classroom, a street, a hospital room and a tool wall. Pure data in the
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

export const PLACES = [
  {
    id: 'masjid', label: 'Masjid', art: 'masjid', view: [0, 0, 420, 320],
    spots: {
      minaret: [35, 170], muezzin: [35, 72], library: [101, 165], mushaf: [152, 180], qibla: [205, 165],
      pulpit: [266, 186], imam: [205, 224], row: [200, 306], worshipper: [250, 273], 'prayer-mat': [293, 264],
      entrance: [333, 262], 'wudu-area': [103, 275], 'shoe-rack': [384, 222], shoes: [384, 268],
    },
  },
  {
    id: 'market', label: 'Market stall', art: 'market', view: [0, 0, 440, 330],
    spots: { ...CRATES, basket: [61, 300], scale: [190, 300], bag: [286, 304], seller: [408, 128], customer: [408, 240] },
  },
  {
    id: 'kitchen', label: 'Kitchen', art: 'kitchen', view: [0, 0, 460, 330],
    spots: {
      freezer: [49, 92], fridge: [49, 225], cupboard: [154, 56], ladle: [130, 150], grater: [176, 152],
      'cutting-board': [226, 152], knife: [276, 152], lid: [324, 150], colander: [376, 148], apron: [432, 82],
      tap: [126, 210], kettle: [170, 222], blender: [214, 220], toaster: [257, 226], microwave: [311, 217],
      dishwasher: [151, 280], pot: [372, 186], 'frying-pan': [421, 194], cooker: [395, 217], oven: [395, 265],
    },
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
    },
  },
]
