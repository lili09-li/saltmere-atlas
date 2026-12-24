// Saltmere Atlas — the world itself: one continuous 4800x3600 map, four biomes,
// a river you cross by boat, three tall landmarks and a route that ties them together.
// Everything here is data + seeded scatter; rendering lives in renderWorld.js.

export const WORLD = { w: 4800, h: 3600 };
export const RIVER_Y = 1780;          // centre line of the river band
export const riverHalf = (x) => 150 + 46 * Math.sin(x / 620) + 22 * Math.sin(x / 231 + 1.7);
export const inRiver = (x, y) => Math.abs(y - (RIVER_Y + 60 * Math.sin(x / 900))) < riverHalf(x);

export const BIOMES = [
  { id: 'pinewood', name: 'Pinewood Reach', x: 0,    y: 0,    w: 2400, h: 1780, ground: '#3d6b46', ground2: '#35603e', accent: '#274d33' },
  { id: 'snowfield', name: 'Snowfield Crown', x: 2400, y: 0,   w: 2400, h: 1780, ground: '#dfe9ee', ground2: '#cfdde6', accent: '#a9c3d4' },
  { id: 'saltmarsh', name: 'Saltmarsh Village', x: 0, y: 1780, w: 2400, h: 1820, ground: '#7fae6d', ground2: '#739f60', accent: '#5d8a52' },
  { id: 'terraces', name: 'Terraced Fields', x: 2400, y: 1780, w: 2400, h: 1820, ground: '#c9a959', ground2: '#bb9a4c', accent: '#9a7c39' },
];
export function biomeAt(x, y) {
  if (y < RIVER_Y) return x < 2400 ? BIOMES[0] : BIOMES[1];
  return x < 2400 ? BIOMES[2] : BIOMES[3];
}

// The three landmarks are deliberately >=3x character height so a screenshot
// proves scale at a glance.
export const LANDMARKS = [
  { id: 'lighthouse', name: 'Tide Lighthouse', x: 560, y: 760, h: 340, lore: 'Its lamp turns with the tide, not the clock.' },
  { id: 'belltower', name: 'Harvest Bell Tower', x: 4080, y: 2620, h: 300, lore: 'Rung once for rain, twice for weddings, never for war.' },
  { id: 'windgate', name: 'The Wind Gate', x: 3320, y: 560, h: 320, lore: 'North wind sleeps behind it all winter.' },
];

// The route ribbon: the road the quest walks, drawn on the ground and the minimap.
export const ROUTE = [
  [760, 2920], [980, 2720], [620, 2380], [520, 2140],          // village -> marsh shrine bell
  [1250, 2380], [2050, 2620], [2980, 2760], [3560, 2880],       // across the south to the fields
  [4080, 2760], [4080, 2620],                                    // bell tower
  [3560, 2400], [2620, 2140], [2380, 1980],                      // back to the south dock
  [2400, 1780], [2420, 1560],                                    // the boat crossing
  [2780, 1180], [3180, 820], [3320, 640],                        // north to the Wind Gate
];

export const DOCKS = { south: { x: 2400, y: 2020 }, north: { x: 2420, y: 1520 } };

export const NPCS = [
  { id: 'mara', name: 'Mara the Mapmaker', x: 820, y: 2860, color: '#b8452e', hat: '#f2c14e', role: 'quest' },
  { id: 'ferryman', name: 'Old Fen, Ferryman', x: 2280, y: 2060, color: '#2e5f6b', hat: '#e8e3d3', role: 'ferry' },
  { id: 'warden', name: 'Warden Sella', x: 3180, y: 700, color: '#5b4a8a', hat: '#dfe9ee', role: 'gate' },
  { id: 'pip', name: 'Pip', x: 1120, y: 3020, color: '#2e7d5b', hat: '#e4572e', role: 'hint' },
  { id: 'bram', name: 'Bram the Miller', x: 3720, y: 2980, color: '#8a6d3b', hat: '#f2e3c6', role: 'hint' },
  { id: 'noor', name: 'Noor the Fisher', x: 1680, y: 2100, color: '#31517d', hat: '#f2c14e', role: 'hint' },
];

// Three tide bells drive the main quest; twelve shells are optional treasure.
export const BELLS = [
  { id: 'bell-marsh', name: 'Marsh Bell', x: 520, y: 2140, place: 'the reed shrine' },
  { id: 'bell-field', name: 'Field Bell', x: 3560, y: 2880, place: 'the scarecrow rows' },
  { id: 'bell-tower', name: 'Tower Bell', x: 4080, y: 2760, place: 'the bell tower steps' },
];
export const SHELLS = [
  [340, 3220], [1420, 3180], [1980, 2860], [2680, 3220], [4480, 3180], [4520, 2280],
  [1180, 2060], [700, 1180], [1560, 640], [2280, 420], [3920, 980], [4420, 420],
].map(([x, y], i) => ({ id: 'shell-' + i, x, y }));

export const HAZARDS = [
  { id: 'bees', kind: 'bees', name: 'Bee swarm', x: 1500, y: 2620, r: 130 },
  { id: 'thorns', kind: 'thorns', name: 'Thorn brake', x: 3000, y: 2920, r: 150 },
  { id: 'rapids', kind: 'rapids', name: 'Rapids', x: 2760, y: 1760, r: 210 },
  { id: 'fog', kind: 'fog', name: 'Crown fog', x: 2860, y: 980, r: 260 },
];

export const HOUSES = [
  [640, 3000, '#e8dcc0', '#b8452e'], [940, 3080, '#f0e6cc', '#2e5f6b'], [560, 2760, '#e3d3ae', '#8a6d3b'],
  [1080, 2820, '#eadfc4', '#b8452e'], [760, 3220, '#e8dcc0', '#5d8a52'],
  [3400, 3060, '#f0e2c0', '#9a5a2e'], [3920, 3120, '#e8d8b0', '#b8452e'], [4280, 2960, '#f0e6cc', '#2e5f6b'],
  [1300, 980, '#d8c8a8', '#4a5d3a'], [3980, 760, '#e6eef2', '#31517d'],
];

// Deterministic scatter so every run (and every screenshot) is identical.
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function scatterWorld() {
  const rnd = mulberry(20261224);
  const trees = [], rocks = [], tufts = [], flowers = [], reeds = [], snowPines = [];
  const clearOfRoute = (x, y) => ROUTE.every(([rx, ry]) => (x - rx) ** 2 + (y - ry) ** 2 > 150 ** 2);
  for (let i = 0; i < 520; i++) {
    const x = 80 + rnd() * (WORLD.w - 160), y = 80 + rnd() * (WORLD.h - 160);
    if (inRiver(x, y) || !clearOfRoute(x, y)) continue;
    const b = biomeAt(x, y).id;
    if (b === 'pinewood' && rnd() < 0.85) trees.push({ x, y, s: 0.8 + rnd() * 0.7, pine: true });
    else if (b === 'snowfield' && rnd() < 0.5) snowPines.push({ x, y, s: 0.8 + rnd() * 0.6 });
    else if (b === 'saltmarsh' && rnd() < 0.45) trees.push({ x, y, s: 0.7 + rnd() * 0.6, pine: false });
    else if (b === 'terraces' && rnd() < 0.22) trees.push({ x, y, s: 0.7 + rnd() * 0.5, pine: false });
  }
  for (let i = 0; i < 260; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    if (inRiver(x, y)) continue;
    rocks.push({ x, y, s: 0.5 + rnd() * 1.1, rot: rnd() * 6.28 });
  }
  for (let i = 0; i < 900; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    if (inRiver(x, y)) continue;
    tufts.push({ x, y, s: 0.6 + rnd() * 0.9 });
    if (rnd() < 0.3) flowers.push({ x: x + 20, y: y + 14, c: ['#f2c14e', '#e4572e', '#f6f0dd', '#d96c9e'][i % 4] });
  }
  for (let x = 60; x < WORLD.w; x += 46) {
    const cy = RIVER_Y + 60 * Math.sin(x / 900);
    if (rnd() < 0.8) reeds.push({ x: x + rnd() * 30, y: cy - riverHalf(x) - 8 - rnd() * 26 });
    if (rnd() < 0.8) reeds.push({ x: x + rnd() * 30, y: cy + riverHalf(x) + 8 + rnd() * 26 });
  }
  return { trees, rocks, tufts, flowers, reeds, snowPines };
}
