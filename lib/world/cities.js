// The three cities. Distances are in tiles; `profile` is the ground line.
// `things` are places with something to read, `decor` is only there to look at.
import * as art from './art';
import { hash } from './noise';
import { AIR, BRICK, PAVING, PLANK } from './terrain';

const many = (list, make) => list.map((x, i) => make(x, i));

// Bamboo from column `x`, one stalk in each of `n` columns. The small shift
// keeps a stalk inside its column, so it never hangs over a step.
const grove = ([x, n, h], seed) =>
  Array.from({ length: n }, (_, i) => ({
    x: x + i + (hash(i, 1, seed) - 0.5) * 0.45,
    art: () => art.bamboo(Math.round(h * (1 - hash(i, 2, seed) * 0.3)), seed * 16 + i, i % 2 === 1),
    back: true,
  }));

const wenxi = {
  id: 'wenxi',
  W: 238,
  H: 96,
  seed: 11,
  profile: [
    [0, 12], [13, 20], [24, 23], [26, 50], [30, 55], [34, 55], [46, 47], [52, 46], [104, 46], [108, 44], [116, 44], [121, 45], [122, 45],
    [130, 49], [138, 60], [164, 61], [170, 49], [175, 45], [180, 45], [185, 46], [224, 46], [230, 36], [238, 18],
  ],
  flat: [[34, 131], [174, 226]],
  water: [
    { x0: 26, x1: 46, y: 49 },
    { x0: 127, x1: 173, y: 49 },
  ],
  flows: true,
  falls: [{ x: 25, w: 3, y0: 23, y1: 49 }],
  lamps: [[62, 42], [80, 42], [94, 42], [109, 38], [114, 38], [14, 46, 0.9], [136, 41], [150, 41], [165, 41]],
  start: 50,
  sky: 30, // right of the waterfall
  board: 186, // where a board with photos stands, once there are any
  look: {
    level: 49,
    depth: 16,
    soil: ['#3b2420', '#633c2c', '#84543a', '#a87350'],
    cap: ['#1f4a37', '#2f6d42', '#549549', '#a6cf62'],
    rock: ['#2c3a3c', '#4c6058', '#6c8574', '#93ad92'],
    wood: ['#3d251b', '#6b3f2a', '#a56a47', '#cf9466'],
    sea: ['#3f9c96', '#2f8386', '#256b75', '#1c5463', '#143f50'],
    sky: ['#6fb3c4', '#a5d3cf', '#d9ead2', '#f6edcf'],
    water: [40, 140, 140, 0.34],
    foam: '#e9fbf2',
    wave: '#a9e6da',
    light: [1, 1, 0.98],
    blades: true,
    near: ['#7db59a', '#5c9c80'],
    hills: 30,
    cloud: ['#ffffff', '#e6f3ea', '#c5e2da'],
    sun: [0.72, 0.2, '#fffbe6'],
    portal: ['#0f5a4c', '#2fae84', '#b9f5c8'],
  },
  carve(map) {
    // the cave behind the waterfall
    map.fill(10, 43, 26, 48, AIR);
    map.fill(8, 45, 10, 48, AIR);
    map.protect(6, 40, 30, 52);
    map.fill(125, 45, 175, 45, PLANK);
    map.protect(124, 45, 176, 50);
  },
  gates: [{ x: 210, to: 'madrid', art: art.gateWenxi, hole: [42, 49, 24, 37] }],
  things: [
    { id: 'home', x: 64, art: () => art.wenxiHouse(96, 2, 1) },
    { id: 'seal', x: 93, art: art.sealStall },
    { id: 'post:switching-languages', x: 112, art: () => art.camphor(7) },
    { id: 'stone', x: 13, y: 49, art: art.stoneChunk, secret: true },
  ],
  decor: [
    { x: 81, art: () => art.wenxiHouse(76, 1, 5), back: true },
    { x: 150, y: 45, sink: 46, art: () => art.coveredBridge(408) },
    { x: 146, y: 49, sink: 6, art: art.raft, float: true },
    ...[[45, 4, 78], [52, 5, 96], [120, 4, 84], [178, 5, 92], [189, 4, 78], [195, 6, 94], [219, 4, 82], [225, 5, 80]].flatMap(grove),
  ],
};

const streetTrees = [64, 116];

const madrid = {
  id: 'madrid',
  W: 270,
  H: 100,
  seed: 23,
  profile: [
    [0, 22], [6, 38], [11, 46], [154, 46], [162, 51], [176, 51], [184, 46], [252, 46], [260, 38], [270, 20],
  ],
  flat: [[8, 254]],
  water: [{ x0: 156, x1: 182, y: 47 }],
  lamps: [
    [33, 42, 0.8], [58, 42, 0.8], [76, 42, 0.8], [47, 60], [60, 60], [72, 60], [84, 60], [96, 60], [104, 61, 0.9], [113, 55, 0.8],
    [198, 42, 0.8], [224, 42, 0.8],
  ],
  start: 27,
  sky: 11,
  board: 68,
  look: {
    level: 47,
    depth: 6,
    soil: ['#5a3520', '#8a5832', '#ad773f', '#cf9d5a'],
    cap: ['#6f6a2c', '#94883a', '#b9a54a', '#dcc86c'],
    rock: ['#4a3a34', '#776052', '#99806c', '#bba28a'],
    paving: ['#9a8b78', '#c0b19b', '#d3c6b0', '#e8dcc6'],
    brick: ['#4a332c', '#7d4a38', '#9a5f47', '#b87a5c'],
    wood: ['#3d251b', '#6b3f2a', '#a56a47', '#cf9466'],
    sea: ['#5fa39a', '#4b8f8d', '#3a797d', '#2c636c'],
    sky: ['#4f9ad0', '#8cc1dc', '#dcdcc4', '#ffd9a0'],
    water: [50, 140, 140, 0.36],
    foam: '#f3fbf0',
    wave: '#bfe6d6',
    light: [1, 0.985, 0.95],
    blades: true,
    near: ['#c8a68c', '#ad8672'],
    skyline: true,
    cloud: ['#ffffff', '#fbeedd', '#e6cdb8'],
    sun: [0.63, 0.17, '#fff6d0'],
    portal: ['#6a2a0f', '#e0752a', '#ffe09a'],
  },
  carve(map) {
    for (let x = 24; x <= 248; x++) {
      if (x > 146 && x < 194) continue;
      map.fixed[46 * map.W + x] = 1;
      if (streetTrees.some((t) => Math.abs(t - x) < 2)) continue; // a square of earth around the trunk
      map.tiles[46 * map.W + x] = PAVING;
    }
    // steps down to the hall under the university
    map.room(40, 59, 106, 64, BRICK, { right: true });
    for (let x = 107; x <= 126; x++) {
      const floor = Math.min(65, 46 + (126 - x));
      for (let y = Math.max(40, floor - 6); y <= floor + 1; y++) {
        const i = y * map.W + x;
        if (y >= floor) map.tiles[i] = BRICK;
        else {
          map.tiles[i] = AIR;
          if (y >= 47) map.walls[i] = 2;
        }
      }
    }
    map.protect(38, 57, 128, 68);
    map.protect(104, 46, 130, 66);
  },
  gates: [
    { x: 21, to: 'wenxi', art: art.gateMadrid, hole: [63, 38, 22, 46] },
    { x: 238, to: 'trondheim', art: art.gateMadrid, hole: [63, 38, 22, 46] },
  ],
  things: [
    { id: 'shop', x: 45, art: art.shop },
    { id: 'uc3m', x: 92, art: art.campus },
    { id: 'project:distributed-files', x: 97, y: 65, chest: true },
    { id: 'project:compilers', x: 85, y: 65, chest: true },
    { id: 'project:heuristica', x: 73, y: 65, chest: true },
    { id: 'project:riscv', x: 61, y: 65, chest: true },
    { id: 'league', x: 47, y: 65, art: art.desk },
    { id: 'gym', x: 140, art: art.gym },
    { id: 'camera', x: 186, art: art.tripod },
    { id: 'omnesia', x: 206, art: art.tower },
    { id: 'cv', x: 220, art: art.kiosk },
  ],
  decor: [
    ...many([33, 58, 76, 198, 226], (x) => ({ x, art: () => art.lampPost(false) })),
    { x: 129, art: art.metro },
    { x: 150, art: () => art.strawberryTree(2) },
    { x: 168, y: 47, sink: 5, art: art.rowboat, float: true },
    ...[[streetTrees[0], 82], [streetTrees[1], 98], [190, 96], [251, 80]].map(([x, h], i) => ({
      x,
      art: () => art.stonePine(h, i + 2),
      back: true,
    })),
  ],
};

const trondheim = {
  id: 'trondheim',
  W: 308,
  H: 122,
  seed: 37,
  profile: [
    [0, 18], [6, 36], [10, 42], [28, 42], [36, 38], [122, 38], [136, 47], [165, 47], [175, 52], [183, 60], [204, 69], [218, 69],
    [231, 77], [249, 77], [258, 84], [264, 108], [280, 108], [288, 66], [296, 24], [308, 16],
  ],
  flat: [[8, 28], [34, 165], [206, 218], [231, 249], [264, 280]],
  water: [{ x0: 166, x1: 296, y: 49 }],
  lamps: [
    [63, 33], [78, 34], [98, 32, 0.9], [115, 26, 0.8], [140, 43, 0.8], [152, 42], [163, 43, 0.8], [240, 74, 0.95], [212, 68, 0.8], [272, 106, 0.8],
  ],
  start: 30,
  sky: 10,
  board: 26,
  bottom: { row: 107, metres: 617 },
  look: {
    level: 49,
    depth: 52,
    soil: ['#272a3a', '#43475c', '#5d6278', '#7d8398'],
    cap: ['#7f9bc6', '#b4c8e4', '#dfe9f7', '#ffffff'],
    rock: ['#1f2736', '#38445a', '#526079', '#74839c'],
    wood: ['#33231e', '#5a4034', '#836050', '#b08a72'],
    sea: ['#2f7f8a', '#22697a', '#185467', '#103f53', '#0b2d40', '#071f30', '#051724'],
    sky: ['#6aa3c0', '#a4c7d4', '#ecdcd6', '#fbc9a4'],
    water: [20, 92, 110, 0.32],
    foam: '#f3fbff',
    wave: '#b9e3ea',
    light: [0.98, 0.99, 1],
    blades: false,
    bed: ['#2b3b40', '#4d6462', '#7b8f83', '#a9b7a0'],
    near: ['#9fb6d6', '#7f9cc4'],
    forest: true,
    cloud: ['#ffffff', '#f0e4e4', '#c6d3e4'],
    sun: [0.66, 0.4, '#fff0d6'],
    snow: true,
    portal: ['#3a0f2a', '#c2412f', '#ffd9b0'],
  },
  climb: [{ x0: 114, x1: 119, y0: 24, y1: 37 }],
  carve(map) {
    map.fill(113, 24, 120, 24, PLANK);
    map.protect(110, 22, 122, 40);
    map.fill(166, 47, 184, 47, PLANK);
    map.protect(136, 46, 184, 48);
    map.fill(283, 109, 283, 109, BRICK); // out of place down here
  },
  gates: [{ x: 17, to: 'madrid', art: art.gateTrondheim, hole: [18, 24, 38, 54] }],
  things: [
    { id: 'project:snow-pole', x: 52, art: art.car },
    { id: 'uka', x: 63, art: art.concert },
    { id: 'post:hello-from-trondheim', x: 77, art: art.cabin },
    { id: 'ntnu', x: 97, art: art.ntnu },
    { id: 'climbing', x: 117, art: () => art.climbingWall(48, 112) },
    { id: 'post:simulator-lessons', x: 212, art: art.recorder },
    { id: 'project:vortex-simulator', x: 240, art: art.valves },
    { id: 'bottom', x: 272, art: art.bottle },
  ],
  decor: [
    ...many([30, 37, 44, 56, 71], (x) => ({ x, art: art.pole, tag: 'pole' })),
    { x: 152, art: art.wharves, sink: 12 },
    { x: 192, y: 49, sink: 11, art: art.boat, float: true },
    ...many([136, 163], (x) => ({ x, art: () => art.lampPost(true) })),
    ...many([33, 40, 59, 68, 84, 109, 125, 129, 133], (x, i) => ({
      x,
      art: () => art.spruce(58 + ((i * 19) % 40), i + 1),
      back: true,
    })),
  ],
  // Solid rock until somebody digs into it. Not counted, and not mentioned anywhere.
  vault: { room: [285, 111, 293, 115], brick: [283, 109], lamp: [289, 113, 0.9], thing: { id: 'study', x: 289, y: 116, art: art.study } },
  drone: { x0: 206, x1: 236, y: 63 },
  patrol: { x0: 58, x1: 69 }, // in front of the concert
  fish: 9,
};

export const cities = { wenxi, madrid, trondheim };
export const order = ['wenxi', 'madrid', 'trondheim'];
export const allThings = order.flatMap((c) => cities[c].things.map((t) => t.id));
