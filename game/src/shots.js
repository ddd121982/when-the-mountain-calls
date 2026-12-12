// When the Mountain Calls — screenshot presets for ?shot=. Each preset
// builds a real game state through the same world builder and state shape
// the game itself uses, then renders it with the same renderer. Nothing
// here is a mock: the maps, the HUD, the log and the prompt are the game.
//
//   ?shot=start   fresh climb at the Trailhead (the cover)
//   ?shot=play    mid-run: a ridge wolf blocks the broken bridge, prompt open
//   ?shot=return  quest done, the pass changed behind you (rockfall)
//   ?shot=end     the run's end: victory and its outcome report

import { buildWorld, applyChanged } from './world.js';
import { makeRng } from './random.js';
import { PLAYER_MAX_HP } from './config.js';

function baseState(seed) {
  const world = buildWorld(seed);
  return {
    world,
    seed: String(seed),
    regionIndex: 0,
    player: { x: 3, y: 9, hp: PLAYER_MAX_HP },
    gear: [],
    questDone: false,
    log: [],
    encounter: null,
    phase: 'play',
    deathCause: '',
    turns: 0,
    kills: 0,
    regionsReached: 1,
    rng: makeRng(`${seed}:sneak`),
  };
}

export function buildShotState(shot, seed) {
  if (shot === 'start') {
    const s = baseState(seed);
    s.log = [
      'You shoulder your pack at the Trailhead.',
      'Read the signpost (?) — it carries the true clue.',
    ];
    return s;
  }

  if (shot === 'play') {
    const s = baseState(seed);
    s.regionIndex = 3; // Narrow Bridge
    s.player = { x: 20, y: 9, hp: 8 };
    s.gear = ['rope', 'torch'];
    s.turns = 31;
    s.regionsReached = 4;
    // A ridge wolf stands on the bridge planks, blocking the way east.
    const wolf = { x: 22, y: 9, type: 'wolf', hp: 4 };
    s.world.regions[3].enemies.push(wolf);
    s.encounter = {
      foe: wolf,
      isBeast: false,
      prompt: 'A ridge wolf blocks the bridge!',
      choices: [
        { key: 'a', label: 'Attack' },
        { key: 's', label: 'Sneak past' },
        { key: 'u', label: 'Toss rations' },
      ],
    };
    s.log = [
      'The bridge is broken — the middle plank is gone.',
      'A ridge wolf blocks the bridge!',
    ];
    return s;
  }

  if (shot === 'return') {
    const s = baseState(seed);
    s.questDone = true;
    s.regionIndex = 4; // Cave Mouth, heading home
    s.player = { x: 10, y: 9, hp: 9 };
    s.gear = ['rope', 'torch', 'rations', 'charm', 'pick'];
    s.turns = 58;
    s.kills = 3;
    s.regionsReached = 8;
    applyChanged(s.world, 4); // the real rockfall, applied by the real code
    s.log = [
      'The pass has changed behind you!',
      'Rubble from a rockfall blocks the way you came through the Cave Mouth.',
    ];
    return s;
  }

  if (shot === 'end') {
    const s = baseState(seed);
    s.questDone = true;
    s.phase = 'won';
    s.regionIndex = 0;
    s.player = { x: 2, y: 9, hp: 7 };
    s.gear = ['rope', 'torch', 'rations', 'charm', 'pick'];
    s.turns = 74;
    s.kills = 3;
    s.regionsReached = 9;
    return s;
  }

  return baseState(seed);
}
