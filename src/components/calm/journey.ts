// The calm journey through the seasons: an autumn storm, winter, spring and summer.
// All times are seconds in the song, so the landscape and the weather follow the music.
// Pure data and maths, no components.

export const SONG_DURATION = 258.8; // length of calm-after-outburst.m4a in seconds
export const JOURNEY_END = SONG_DURATION + 240; // the summer goes on for a while after the song

// -1 = we travel from left to right, so the scenery slides to the left. 1 = the other way around.
export const DIRECTION: 1 | -1 = -1;

// The picture is drawn on a virtual screen of this height and scaled to the real one.
export const STAGE_HEIGHT = 852;

// Constant speed per layer in units per second, from back to front.
// The further away, the slower: this gives the depth.
export const SPEED = { ridge: 1.1, far: 2.4, cloudFar: 3.4, mid: 5, cloud: 7.5, hills: 9, ground: 15, front: 27 } as const;
export type LayerName = keyof typeof SPEED;

export const captions = [
  { text: 'That was a big wave. And that’s okay.', start: 2.5, end: 7.3 },
  { text: 'Feel your feet on the floor.', start: 7.3, end: 11.34 },
  { text: 'Breathe in slowly...', start: 11.34, end: 15.23 },
  { text: 'and let it all the way out.', start: 15.23, end: 20.37 },
  { text: 'Nothing to fix right now.', start: 20.37, end: 23.92 },
  { text: 'The wave is passing.', start: 23.92, end: 27.54 },
  { text: 'Be gentle with yourself.', start: 27.54, end: 31 }, // stays a little longer than the voice
];

// ---------------------------------------------------------------- seasons

export type Season = 'autumn' | 'winter' | 'spring' | 'summer';

/** `from` to `to`: the time in which the landscape gradually changes into this season. */
export const seasons: { name: Season; from: number; to: number }[] = [
  { name: 'autumn', from: -2, to: -1 },
  { name: 'winter', from: 48, to: 76 },
  { name: 'spring', from: 114, to: 142 },
  { name: 'summer', from: 176, to: 204 },
];

// ---------------------------------------------------------------- helpers

/** Position on a layer that is in the centre of the screen at this time. */
export const placeAt = (layer: LayerName, seconds: number) => -DIRECTION * SPEED[layer] * seconds;

const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/** Always the same "random" numbers, so the landscape looks the same on every visit. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

// ---------------------------------------------------------------- terrain (hills and ground)

/** Reached at the end of the winter, so the ice melts while it passes by. */
export const LAKE = { from: 110, to: 144, waterY: 716, height: 90 };
export const lakeLeft = Math.min(placeAt('ground', LAKE.from), placeAt('ground', LAKE.to));
export const lakeWidth = SPEED.ground * (LAKE.to - LAKE.from);

type TerrainLayer = 'hills' | 'ground';

/** Height of the terrain (y on the stage) at position x. */
function terrainY(layer: TerrainLayer, x: number) {
  if (layer === 'hills') return 640 + 22 * Math.sin(x / 120) + 12 * Math.sin(x / 53 + 2);
  const seconds = (-DIRECTION * x) / SPEED.ground;
  const lake = smooth((seconds - LAKE.from) / 7) * smooth((LAKE.to - seconds) / 7);
  return 698 + 9 * Math.sin(x / 95) + 5 * Math.sin(x / 41 + 1) + lake * 86;
}

export const TILE = 240; // the terrain is drawn in tiles of this width
const TERRAIN_TOP = { hills: 600, ground: 676 };
const TERRAIN_BOTTOM = { hills: 780, ground: STAGE_HEIGHT + 4 };

export function terrainTile(layer: TerrainLayer, index: number) {
  const left = index * TILE;
  const top = TERRAIN_TOP[layer];
  const height = TERRAIN_BOTTOM[layer] - top;
  const points: string[] = [];
  for (let x = 0; x <= TILE + 8; x += 8) points.push(`${x} ${(terrainY(layer, left + x) - top).toFixed(2)}`);
  return { left, top, height, path: `M${points.join('L')}V${height}H0Z` };
}

/** The indexes of all tiles between two positions. */
export const tileIndexes = (from: number, to: number) => {
  const first = Math.floor(from / TILE);
  return Array.from({ length: Math.floor(to / TILE) - first + 1 }, (_, i) => first + i);
};

// ---------------------------------------------------------------- mountains, plants and clouds

const MARGIN = 700; // units before the start and after the end, enough for the widest screen

/** Walks along a whole layer and calls `add` for every next position. */
function spread(layer: LayerName, gap: () => number, add: (seconds: number, x: number, index: number) => void) {
  const end = SPEED[layer] * JOURNEY_END + MARGIN;
  let index = 0;
  for (let distance = -MARGIN; distance < end; distance += gap()) {
    const seconds = distance / SPEED[layer];
    add(seconds, placeAt(layer, seconds), index++);
  }
}

export type MountainLayer = 'ridge' | 'far' | 'mid';
export type Mountain = { key: string; x: number; width: number; height: number; base: number; layer: MountainLayer; group: number };

const mountainShapes = {
  ridge: { height: 235, width: 1.5, gap: 95, base: 700 },
  far: { height: 160, width: 1.9, gap: 150, base: 705 },
  mid: { height: 85, width: 2.3, gap: 130, base: 725 },
};

function createMountains(layer: MountainLayer, seed: number) {
  const random = createRandom(seed);
  const shape = mountainShapes[layer];
  const list: Mountain[] = [];
  spread(layer, () => shape.gap + random() * 110, (_, x, index) => {
    const height = shape.height + random() * 85;
    list.push({ key: `${layer}${index}`, x, width: height * shape.width + random() * 60, height, base: shape.base, layer, group: index % 6 });
  });
  return list;
}

export type PlantKind =
  | 'autumnTree' | 'goldenTree' | 'bareTree' | 'blossomTree' | 'tree'
  | 'pine' | 'snowPine'
  | 'autumnBush' | 'snowBush' | 'bush'
  | 'dryGrass' | 'snowGrass' | 'springGrass' | 'grass' | 'springFlowers' | 'flowers' | 'reeds'
  | 'frontDryGrass' | 'frontSpringGrass' | 'frontGrass' | 'frontSpringFlowers' | 'frontFlowers';

/** What every plant looks like in autumn, winter, spring and summer. */
export const looks = {
  tree: ['autumnTree', 'bareTree', 'blossomTree', 'tree'],
  birch: ['goldenTree', 'bareTree', 'tree', 'tree'],
  pine: ['pine', 'snowPine', 'pine', 'pine'],
  bush: ['autumnBush', 'snowBush', 'bush', 'bush'],
  grass: ['dryGrass', 'snowGrass', 'springGrass', 'grass'],
  flowers: ['dryGrass', 'snowBush', 'springFlowers', 'flowers'],
  reeds: ['reeds', 'reeds', 'reeds', 'reeds'],
  frontGrass: ['frontDryGrass', 'snowBush', 'frontSpringGrass', 'frontGrass'],
  frontFlowers: ['frontDryGrass', 'snowBush', 'frontSpringFlowers', 'frontFlowers'],
} satisfies Record<string, [PlantKind, PlantKind, PlantKind, PlantKind]>;

export type Species = keyof typeof looks;
export type Plant = { key: string; species: Species; x: number; y: number; scale: number; variant: number };

function createPlants(layer: TerrainLayer | 'front', seed: number) {
  const random = createRandom(seed);
  const list: Plant[] = [];
  const add = (species: Species, x: number, y: number, scale: number) =>
    list.push({ key: `${layer}${list.length}`, species, x, y, scale, variant: list.length });
  const pick = (options: Species[]) => options[Math.floor(random() * options.length)];

  if (layer === 'hills') {
    // small trees in the distance
    spread('hills', () => 16 + random() * 66, (_, x) => {
      add(pick(['pine', 'tree', 'pine', 'birch']), x, terrainY('hills', x) + 3, 0.26 + random() * 0.16);
    });
    return list;
  }
  if (layer === 'front') {
    // large plants right in front of the viewer, partly below the edge of the screen
    spread('front', () => 70 + random() * 190, (_, x) => {
      add(pick(['frontGrass', 'frontFlowers']), x, STAGE_HEIGHT + 14 + random() * 26, 2.1 + random() * 1.1);
    });
    return list;
  }
  const nearLake = (seconds: number) => seconds > LAKE.from && seconds < LAKE.to;
  spread('ground', () => 58 + random() * 62, (seconds, x) => {
    const species = nearLake(seconds) ? pick(['reeds', 'grass']) : pick(['tree', 'pine', 'birch', 'bush', 'grass', 'tree', 'flowers', 'bush', 'pine']);
    add(species, x, terrainY('ground', x) + 5 + random() * 12, 0.75 + random() * 0.5);
  });
  // a row of small plants closer to the viewer
  spread('ground', () => 44 + random() * 60, (seconds, x) => {
    const lake = nearLake(seconds);
    const sink = lake ? 12 + random() * 14 : 40 + random() * 70;
    add(lake ? pick(['reeds', 'reeds', 'grass']) : pick(['grass', 'flowers', 'flowers']), x, terrainY('ground', x) + sink, 0.7 + random() * 0.45);
  });
  return list;
}

export type Cloud = { key: string; x: number; y: number; width: number; storm: boolean };

function createClouds(layer: 'cloudFar' | 'cloud', seed: number) {
  const random = createRandom(seed);
  const distant = layer === 'cloudFar';
  const list: Cloud[] = [];
  spread(layer, () => 62 + random() * 45, (seconds, x, index) => {
    const storm = seconds < 46 + 200 / SPEED[layer]; // everything that comes into view during the storm
    if (!storm && index % (seconds > 185 ? 4 : 3) !== 0) return; // the sky clears after the storm
    if (seconds > 188 && seconds < 208) return; // open sky for the sun and the rainbow
    const width = (storm ? 175 : 105) + random() * 75;
    list.push({
      key: `${layer}${index}`,
      x,
      y: (distant ? 250 : storm ? 40 : 90) + random() * (distant ? 110 : 160), // the distant ones hang lower
      width: distant ? width * 0.5 : width,
      storm,
    });
  });
  return list;
}

export const mountains = { ridge: createMountains('ridge', 3), far: createMountains('far', 7), mid: createMountains('mid', 21) };
export const plants = { hills: createPlants('hills', 5), ground: createPlants('ground', 11), front: createPlants('front', 17) };
export const clouds = { cloudFar: createClouds('cloudFar', 43), cloud: createClouds('cloud', 31) };
