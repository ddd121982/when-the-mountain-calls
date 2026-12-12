// When the Mountain Calls — world generation. One seeded pass of nine
// connected regions, one quest, one true clue, gear that gates danger,
// and a pass that changes on the way back. Written fresh for this entry.
//
// Layouts are hand-set wall blocks (pillars and rooms) so every region
// stays connected; the seed picks the quest, the clue, enemy spots and
// which return-trip changes fire.

import { MAP_W, MAP_H, TILE, REGIONS, QUESTS, GEAR, ENEMIES, BEAST } from './config.js';
import { makeRng } from './random.js';

// Wall blocks per region: [x, y, w, h]. Nothing spans the whole map, so
// the west-to-east path along the middle always stays open.
const WALL_BLOCKS = [
  [[12, 4, 2, 2], [30, 12, 2, 2], [20, 14, 3, 1]], // Trailhead
  [[10, 3, 2, 3], [24, 5, 2, 2], [34, 12, 2, 3], [16, 13, 3, 2]], // Pinewood
  [[20, 5, 8, 1], [20, 12, 8, 1], [20, 5, 1, 8], [27, 5, 1, 8]], // Old Shrine (ring; gaps below)
  [[14, 3, 3, 2], [32, 13, 3, 2]], // Narrow Bridge
  [[10, 4, 6, 1], [30, 4, 8, 1], [14, 13, 8, 1], [32, 12, 6, 1]], // Cave Mouth
  [[8, 3, 1, 5], [8, 11, 1, 5], [40, 3, 1, 5], [40, 11, 1, 5]], // Old Mine (shaft walls, gaps mid)
  [[10, 3, 4, 2], [36, 13, 4, 2]], // Frozen Tarn
  [[12, 5, 2, 2], [30, 3, 2, 3], [18, 13, 3, 2]], // High Pass
  [[20, 5, 8, 1], [20, 12, 8, 1], [20, 5, 1, 8], [27, 5, 1, 8]], // Summit Shrine (ring; gaps below)
];

// Gaps in the two shrine rings: [x, y] tiles that stay floor.
const RING_GAPS = { 2: [[23, 5], [24, 12]], 8: [[23, 5], [24, 12]] };

// What changes on the way back, once the quest is done and the player
// re-enters a region heading home. Applied once per region.
const CHANGED = {
  1: {
    note: 'A pine has fallen across the path in the Pinewood.',
    tiles: [[14, 8, '#'], [15, 8, '#'], [16, 8, '#'], [17, 8, '#'], [18, 8, '#']],
    enemies: [],
  },
  3: {
    note: 'A ridge wolf now guards the Narrow Bridge.',
    tiles: [],
    enemies: [{ x: 21, y: 9, type: 'wolf' }],
  },
  4: {
    note: 'Rubble from a rockfall blocks the way you came through the Cave Mouth.',
    tiles: [[24, 9, '#'], [25, 9, '#'], [24, 10, '#']],
    enemies: [],
  },
  6: {
    note: 'The tarn ice has refrozen into ridges behind you.',
    tiles: [[20, 7, '#'], [21, 7, '#'], [28, 10, '#'], [29, 10, '#']],
    enemies: [{ x: 30, y: 6, type: 'sprite' }],
  },
};

// Where each piece of gear waits: [regionIndex, x, y].
const GEAR_SPOTS = { rope: [1, 10, 5], torch: [2, 23, 8], rations: [3, 40, 5], charm: [4, 10, 14], pick: [5, 30, 9] };

function newGrid() {
  const g = [];
  for (let y = 0; y < MAP_H; y++) {
    const row = [];
    for (let x = 0; x < MAP_W; x++) {
      row.push(x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1 ? TILE.WALL : TILE.FLOOR);
    }
    g.push(row);
  }
  return g;
}

function setTile(g, x, y, ch) {
  if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1) g[y][x] = ch;
}

function isFloor(g, x, y) {
  return g[y] && g[y][x] === TILE.FLOOR;
}

// A random floor tile in a region, away from the exits.
function randomFloor(rng, g, minX, maxX) {
  for (let tries = 0; tries < 60; tries++) {
    const x = rng.int(minX, maxX);
    const y = rng.int(2, MAP_H - 3);
    if (isFloor(g, x, y) && !(x <= 3 && y === 9) && !(x >= 44 && y === 9)) return { x, y };
  }
  return { x: 24, y: 9 };
}

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const quest = QUESTS[rng.int(0, QUESTS.length - 1)];
  const regions = [];

  for (let i = 0; i < REGIONS.length; i++) {
    const g = newGrid();
    for (const [x, y, w, h] of WALL_BLOCKS[i]) {
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) setTile(g, x + dx, y + dy, TILE.WALL);
    }
    // Shrine ring gaps.
    for (const [x, y] of RING_GAPS[i] || []) setTile(g, x, y, TILE.FLOOR);

    // The Narrow Bridge: a north-south chasm, crossed only by a broken
    // bridge of planks at rows 8-10 (its middle plank is missing).
    if (i === 3) {
      for (let y = 1; y < MAP_H - 1; y++) {
        setTile(g, 22, y, TILE.CHASM);
        setTile(g, 23, y, TILE.CHASM);
        setTile(g, 24, y, TILE.CHASM);
      }
      for (const y of [8, 9, 10]) {
        setTile(g, 22, y, TILE.FLOOR);
        setTile(g, 24, y, TILE.FLOOR);
      }
    }
    // The Frozen Tarn: a pool of frozen water in the middle.
    if (i === 6) {
      for (let y = 5; y <= 12; y++) for (let x = 18; x <= 30; x++) setTile(g, x, y, TILE.WATER);
    }

    const region = {
      index: i,
      name: REGIONS[i].name,
      blurb: REGIONS[i].blurb,
      grid: g,
      entry: i === 0 ? null : { x: 1, y: 9 },
      exit: i === REGIONS.length - 1 ? null : { x: MAP_W - 2, y: 9 },
      items: [],
      enemies: [],
      beast: null,
      bell: null,
      altar: null,
      sign: null,
      changed: false,
      changedNote: (CHANGED[i] || {}).note || '',
    };

    // Exits and entries.
    if (region.exit) setTile(g, region.exit.x, region.exit.y, TILE.EXIT_DOWN);
    if (region.entry) setTile(g, region.entry.x, region.entry.y, TILE.EXIT_UP);
    if (i === 0) setTile(g, 1, 9, TILE.EXIT_UP); // the trailhead home stair

    // The signpost with the true clue, at the Trailhead.
    if (i === 0) {
      region.sign = { x: 6, y: 9 };
      setTile(g, 6, 9, TILE.SIGN);
    }
    // The curse altar in the Old Mine, off the main path.
    if (i === 5) {
      region.altar = { x: 44, y: 5 };
      setTile(g, 44, 5, TILE.ALTAR);
    }
    // The Sunken Bell on the frozen tarn.
    if (i === 6) {
      region.bell = { x: 24, y: 8 };
      setTile(g, 24, 8, TILE.BELL);
    }
    // The summit cairn.
    if (i === 8) setTile(g, 24, 9, '*');

    // Gear, one piece per region, where the pass leaves it.
    for (const gear of GEAR) {
      if (GEAR_SPOTS[gear.id][0] === i) {
        const [, x, y] = GEAR_SPOTS[gear.id];
        region.items.push({ x, y, gearId: gear.id });
        setTile(g, x, y, TILE.ITEM);
      }
    }

    // Ordinary foes, seeded spots. Region 7 (High Pass) holds the beast
    // instead, plus one wolf; the summit holds none.
    if (i >= 1 && i <= 6) {
      const types = i <= 2 ? ['wolf'] : i <= 4 ? ['bat', 'wolf'] : ['sprite', 'bat'];
      const count = 2;
      for (let n = 0; n < count; n++) {
        const spot = randomFloor(rng, g, 8, 40);
        const type = rng.pick(types);
        const def = ENEMIES[type];
        region.enemies.push({ x: spot.x, y: spot.y, type, hp: def.hp });
      }
    }
    if (i === 7) {
      region.beast = { x: 40, y: 9, type: 'beast', hp: BEAST.hp };
      const spot = randomFloor(rng, g, 8, 30);
      region.enemies.push({ x: spot.x, y: spot.y, type: 'wolf', hp: ENEMIES.wolf.hp });
    }

    regions.push(region);
  }

  return { seed: String(seed), quest, regions };
}

export function tileAt(world, regionIndex, x, y) {
  const g = world.regions[regionIndex].grid;
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return TILE.WALL;
  return g[y][x];
}

export function setTileAt(world, regionIndex, x, y, ch) {
  world.regions[regionIndex].grid[y][x] = ch;
}

// Apply a region's return-trip change once, when the player re-enters it
// heading home after the quest is done.
export function applyChanged(world, regionIndex) {
  const region = world.regions[regionIndex];
  const change = CHANGED[regionIndex];
  if (!change || region.changed) return null;
  region.changed = true;
  for (const [x, y, ch] of change.tiles) setTileAt(world, regionIndex, x, y, ch);
  for (const e of change.enemies) {
    region.enemies.push({ x: e.x, y: e.y, type: e.type, hp: ENEMIES[e.type].hp });
  }
  return change.note;
}
