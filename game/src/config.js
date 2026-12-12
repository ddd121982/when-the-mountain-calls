// When the Mountain Calls — configuration: tiles, colours, regions, quests,
// gear and enemies. All the game's fixed data lives here; the seeded world
// in world.js picks from it.

// Map size in characters.
export const MAP_W = 48;
export const MAP_H = 18;

// Tile characters.
export const TILE = {
  WALL: '#',
  FLOOR: '.',
  CHASM: '^', // broken bridge gap in the Narrow Bridge (region 4)
  WATER: '~', // frozen tarn in region 7 (walkable, decorative)
  EXIT_DOWN: '>', // stairs to the next region
  EXIT_UP: '<', // stairs back to the previous region
  SIGN: '?', // signpost carrying the true clue
  ITEM: '!', // a piece of gear on the ground
  ALTAR: 'A', // the curse altar in the Old Mine (region 6)
  BELL: 'O', // the Sunken Bell in the Frozen Tarn (region 7)
};

// Colours for the ASCII render.
export const COLOR = {
  WALL: '#8a8f98',
  FLOOR: '#3d4450',
  CHASM: '#7a5a2e',
  WATER: '#5f8ea8',
  EXIT: '#e8c15a',
  SIGN: '#e8c15a',
  ITEM: '#57c8e8',
  ALTAR: '#c07fe8',
  BELL: '#e8c15a',
  PLAYER: '#ffd94a',
  ENEMY: '#e85a5a',
  BEAST: '#ff7a3c',
  TEXT: '#dfe6ee',
  DIM: '#8a93a3',
  GOOD: '#7fe08a',
  BAD: '#e85a5a',
};

// The nine regions of the pass, west to east.
export const REGIONS = [
  { name: 'Trailhead', blurb: 'The path starts here. The mountain is waiting.' },
  { name: 'Pinewood', blurb: 'Wind in the pines. Something left rope here.' },
  { name: 'Old Shrine', blurb: 'A cold shrine. A torch still burns.' },
  { name: 'Narrow Bridge', blurb: 'The bridge is broken. Mind the gap.' },
  { name: 'Cave Mouth', blurb: 'The dark breathes out of the rock.' },
  { name: 'Old Mine', blurb: 'Pick-marks on the walls. A curse hangs here.' },
  { name: 'Frozen Tarn', blurb: 'Water that never thaws. Something glints under the ice.' },
  { name: 'High Pass', blurb: 'Thin air. Something large nests here.' },
  { name: 'Summit Shrine', blurb: 'The top of the world. The way back is the way down.' },
];

// One quest per seed. gearNeeded names the gear that opens the way.
export const QUESTS = [
  {
    id: 'relic',
    title: 'Recover the Sunken Bell',
    target: 'the Frozen Tarn (region 7)',
    clue: 'The bell sleeps where the water never thaws — bring something that bites ice.',
    gearNeeded: 'Climbing Pick',
    objective: 'Free the bell from the ice in the Frozen Tarn.',
  },
  {
    id: 'curse',
    title: 'Break the Curse of the Old Mine',
    target: 'the Old Mine (region 6)',
    clue: 'Only silver unbinds what the mine remembers — carry the charm to the altar.',
    gearNeeded: 'Silver Charm',
    objective: 'Use the Silver Charm at the altar in the Old Mine.',
  },
  {
    id: 'beast',
    title: 'Drive Out the Beast of the High Pass',
    target: 'the High Pass (region 8)',
    clue: 'The beast fears flame more than steel — carry fire to the High Pass.',
    gearNeeded: 'Torch',
    objective: 'Drive the beast from the High Pass.',
  },
];

// Gear found in the pass, in the order the regions hand it out.
export const GEAR = [
  { id: 'rope', name: 'Rope', region: 1, blurb: 'Cross broken ground safely.' },
  { id: 'torch', name: 'Torch', region: 2, blurb: 'Light for dark places; beasts fear flame.' },
  { id: 'rations', name: 'Iron Rations', region: 3, blurb: 'Toss to distract a hungry foe. Heals 3 HP when eaten.' },
  { id: 'charm', name: 'Silver Charm', region: 4, blurb: 'Unbinds the curse at the altar.' },
  { id: 'pick', name: 'Climbing Pick', region: 5, blurb: 'Bites ice. +2 damage in a fight.' },
];

// Ordinary foes. The beast is separate: it is the quest, not a random foe.
export const ENEMIES = {
  wolf: { ch: 'w', name: 'ridge wolf', hp: 3, dmg: 1 },
  bat: { ch: 'b', name: 'cave bat', hp: 2, dmg: 1 },
  sprite: { ch: 's', name: 'rock sprite', hp: 2, dmg: 1 },
};
export const BEAST = { ch: 'B', name: 'the beast of the High Pass', hp: 8, dmg: 2 };

export const PLAYER_MAX_HP = 10;
export const PLAYER_BASE_DMG = 2;
export const PICK_BONUS_DMG = 2;
export const RATION_HEAL = 3;
export const CHASM_DMG = 3;
export const SNEAK_CHANCE = 0.6;
