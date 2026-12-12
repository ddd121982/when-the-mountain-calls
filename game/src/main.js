// When the Mountain Calls — game logic: the state machine, movement,
// encounters, gear gating, the pass changing on the way back, and the
// death/victory endings. Rendering lives in render.js, input in input.js,
// the world in world.js. Written fresh for this entry.

import { buildWorld, tileAt, setTileAt, applyChanged } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { buildShotState } from './shots.js';
import { makeRng } from './random.js';
import {
  TILE, ENEMIES, BEAST, GEAR,
  PLAYER_MAX_HP, PLAYER_BASE_DMG, PICK_BONUS_DMG,
  RATION_HEAL, CHASM_DMG, SNEAK_CHANCE,
} from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newGame(seed) {
  const world = buildWorld(seed);
  return {
    world,
    seed: String(seed),
    regionIndex: 0,
    player: { x: 3, y: 9, hp: PLAYER_MAX_HP },
    gear: [],
    questDone: false,
    log: [
      'You shoulder your pack at the Trailhead.',
      'Read the signpost (?) — it carries the true clue.',
    ],
    encounter: null,
    phase: 'title',
    deathCause: '',
    turns: 0,
    kills: 0,
    regionsReached: 1,
    rng: makeRng(`${seed}:sneak`),
  };
}

let state = null;

function logMsg(msg) {
  state.log.push(msg);
  if (state.log.length > 24) state.log.shift();
}

function hasGear(id) {
  return state.gear.includes(id);
}

function region() {
  return state.world.regions[state.regionIndex];
}

function foeAt(x, y) {
  return region().enemies.find((e) => e.x === x && e.y === y) || null;
}

function beastAt(x, y) {
  const b = region().beast;
  return b && b.x === x && b.y === y ? b : null;
}

function foeDef(foe) {
  return foe.type === 'beast' ? BEAST : ENEMIES[foe.type];
}

function enemyDamage(foe) {
  // In the Old Mine without a torch, the dark makes every hit hurt more.
  const darkMine = state.regionIndex === 5 && !hasGear('torch');
  return foeDef(foe).dmg + (darkMine ? 1 : 0);
}

function hurtPlayer(dmg, cause) {
  state.player.hp -= dmg;
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.phase = 'dead';
    state.deathCause = cause;
    state.encounter = null;
  }
}

function setQuestDone(reason) {
  state.questDone = true;
  logMsg(`Quest complete! ${reason} The pass has changed behind you — head home.`);
}

function enterRegion(nextIndex, headingHome) {
  state.regionIndex = nextIndex;
  state.regionsReached = Math.max(state.regionsReached, nextIndex + 1);
  const r = region();
  if (headingHome && state.questDone) {
    const note = applyChanged(state.world, nextIndex);
    if (note) logMsg(`The pass has changed behind you! ${note}`);
  }
  logMsg(`${r.name} — ${r.blurb}`);
}

function enemiesAct(excludeFoe) {
  if (state.phase !== 'play') return;
  // Foes move at half the player's speed: they act only on even turns.
  // A moving player can always outrun a chasing foe; standing next to one
  // is what costs health. That keeps the chase as pressure, not a death
  // sentence for walking past.
  if (state.turns % 2 === 1) return;
  const r = region();
  for (const foe of r.enemies.slice()) {
    if (foe === excludeFoe) continue;
    const dist = Math.abs(foe.x - state.player.x) + Math.abs(foe.y - state.player.y);
    if (dist > 5) continue;
    if (dist === 1) {
      // Already next to you when its turn starts: it hits instead of moving.
      // One that only just closed in does not hit the same turn, so a moving
      // player can always slip away — standing next to a foe is the risk.
      const dmg = enemyDamage(foe);
      logMsg(`A ${foeDef(foe).name} hits you! (-${dmg} HP)`);
      hurtPlayer(dmg, `A ${foeDef(foe).name} tore you down in the ${r.name}.`);
      if (state.phase !== 'play') return;
      continue;
    }
    // Step toward the player along the wider axis, onto open ground only.
    const dx = Math.sign(state.player.x - foe.x);
    const dy = Math.sign(state.player.y - foe.y);
    const steps = Math.abs(foe.x - state.player.x) >= Math.abs(foe.y - state.player.y)
      ? [[dx, 0], [0, dy]]
      : [[0, dy], [dx, 0]];
    for (const [sx, sy] of steps) {
      const nx = foe.x + sx;
      const ny = foe.y + sy;
      const ch = tileAt(state.world, state.regionIndex, nx, ny);
      const occupied = foeAt(nx, ny) || beastAt(nx, ny) || (nx === state.player.x && ny === state.player.y);
      if (!occupied && (ch === TILE.FLOOR || ch === TILE.WATER)) {
        foe.x = nx;
        foe.y = ny;
        break;
      }
    }
  }
}

function openEncounter(foe, isBeast) {
  const def = foeDef(foe);
  const choices = [
    { key: 'a', label: 'Attack' },
    { key: 's', label: 'Sneak past' },
    { key: 'u', label: 'Toss rations' },
  ];
  if (isBeast && hasGear('torch')) {
    choices.push({ key: 'f', label: 'Drive it off with flame' });
  }
  state.encounter = {
    foe,
    isBeast,
    prompt: isBeast
      ? `The beast of the High Pass bars the way!`
      : `A ${def.name} blocks your way!`,
    choices,
  };
  logMsg(state.encounter.prompt);
}

function resolveChoice(key) {
  const enc = state.encounter;
  if (!enc) return;
  const foe = enc.foe;
  const def = foeDef(foe);
  const r = region();

  if (key === 'a') {
    const dmg = PLAYER_BASE_DMG + (hasGear('pick') ? PICK_BONUS_DMG : 0);
    foe.hp -= dmg;
    logMsg(`You hit the ${def.name} for ${dmg}.`);
    if (foe.hp <= 0) {
      removeFoe(foe);
      state.kills++;
      logMsg(`The ${def.name} is driven off!`);
      if (enc.isBeast && state.world.quest.id === 'beast') {
        setQuestDone('The beast is gone from the High Pass.');
      }
      state.player.x = foe.x;
      state.player.y = foe.y;
      state.encounter = null;
      state.turns++;
      enemiesAct(null);
    } else {
      const back = enemyDamage(foe);
      logMsg(`The ${def.name} hits you back! (-${back} HP)`);
      hurtPlayer(back, `The ${def.name} ended your climb in the ${r.name}.`);
      state.turns++;
      if (state.phase === 'play') enemiesAct(foe);
    }
    return;
  }

  if (key === 's') {
    if (state.rng.chance(SNEAK_CHANCE)) {
      logMsg(`You slip past the ${def.name}.`);
      removeFoe(foe);
      state.player.x = foe.x;
      state.player.y = foe.y;
      state.encounter = null;
      state.turns++;
      enemiesAct(null);
    } else {
      const dmg = enemyDamage(foe);
      logMsg(`The ${def.name} spots you! (-${dmg} HP)`);
      hurtPlayer(dmg, `The ${def.name} caught you in the ${r.name}.`);
      state.turns++;
      if (state.phase === 'play') enemiesAct(foe);
    }
    return;
  }

  if (key === 'u') {
    if (!hasGear('rations')) {
      logMsg('You have no rations.');
      return;
    }
    state.gear = state.gear.filter((g) => g !== 'rations');
    logMsg(`The ${def.name} snatches the rations and wanders off.`);
    removeFoe(foe);
    state.player.x = foe.x;
    state.player.y = foe.y;
    state.encounter = null;
    state.turns++;
    enemiesAct(null);
    return;
  }

  if (key === 'f' && enc.isBeast && hasGear('torch')) {
    logMsg('The beast shies from the flame and flees into the mist!');
    removeFoe(foe);
    if (state.world.quest.id === 'beast') {
      setQuestDone('The beast is gone from the High Pass.');
    }
    state.player.x = foe.x;
    state.player.y = foe.y;
    state.encounter = null;
    state.turns++;
    enemiesAct(null);
    return;
  }
}

function removeFoe(foe) {
  const r = region();
  if (foe.type === 'beast') {
    r.beast = null;
  } else {
    r.enemies = r.enemies.filter((e) => e !== foe);
  }
}

function eatRations() {
  if (state.phase !== 'play' || state.encounter) return;
  if (!hasGear('rations')) {
    logMsg('You have no rations.');
    return;
  }
  if (state.player.hp >= PLAYER_MAX_HP) {
    logMsg('You are already hale.');
    return;
  }
  state.gear = state.gear.filter((g) => g !== 'rations');
  state.player.hp = Math.min(PLAYER_MAX_HP, state.player.hp + RATION_HEAL);
  logMsg(`You eat the Iron Rations. (+${RATION_HEAL} HP)`);
  state.turns++;
  enemiesAct(null);
}

function move(dx, dy) {
  if (state.phase !== 'play' || state.encounter) return;
  const r = region();
  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  const ch = tileAt(state.world, state.regionIndex, nx, ny);

  if (ch === TILE.WALL) {
    logMsg('You bump into the rock.');
    return;
  }

  const foe = foeAt(nx, ny);
  if (foe) {
    openEncounter(foe, false);
    return;
  }
  const beast = beastAt(nx, ny);
  if (beast) {
    openEncounter(beast, true);
    return;
  }

  // Quest fixtures: the bell, the altar, the signpost.
  if (ch === TILE.BELL) {
    if (state.world.quest.id !== 'relic') {
      logMsg('A bell sleeps under the ice. It is not your quest.');
      return;
    }
    if (!hasGear('pick')) {
      logMsg('The bell is frozen solid. You need something that bites ice.');
      return;
    }
    setTileAt(state.world, state.regionIndex, nx, ny, TILE.WATER);
    state.player.x = nx;
    state.player.y = ny;
    setQuestDone('You chip the Sunken Bell free from the ice.');
    state.turns++;
    enemiesAct(null);
    return;
  }
  if (ch === TILE.ALTAR) {
    if (state.world.quest.id !== 'curse') {
      logMsg('An old altar. Nothing answers.');
      return;
    }
    if (!hasGear('charm')) {
      logMsg('The altar waits for silver.');
      return;
    }
    setQuestDone('The Silver Charm burns cold. The curse lifts!');
    state.turns++;
    enemiesAct(null);
    return;
  }
  if (ch === TILE.SIGN) {
    state.player.x = nx;
    state.player.y = ny;
    logMsg(`The signpost reads: “${state.world.quest.clue}”`);
    state.turns++;
    enemiesAct(null);
    return;
  }

  // Gear on the ground.
  const item = r.items.find((it) => it.x === nx && it.y === ny);
  if (item) {
    const gear = GEAR.find((g) => g.id === item.gearId);
    r.items = r.items.filter((it) => it !== item);
    setTileAt(state.world, state.regionIndex, nx, ny, TILE.FLOOR);
    state.gear.push(item.gearId);
    state.player.x = nx;
    state.player.y = ny;
    logMsg(`You take the ${gear.name}. ${gear.blurb}`);
    state.turns++;
    enemiesAct(null);
    return;
  }

  // Stairs.
  if (ch === TILE.EXIT_DOWN) {
    state.player.x = 2;
    state.player.y = 9;
    enterRegion(state.regionIndex + 1, false);
    state.turns++;
    return;
  }
  if (ch === TILE.EXIT_UP) {
    if (state.regionIndex === 0) {
      if (state.questDone) {
        state.phase = 'won';
        return;
      }
      logMsg('The way home is behind you — finish the quest first.');
      return;
    }
    state.player.x = 45;
    state.player.y = 9;
    enterRegion(state.regionIndex - 1, true);
    state.turns++;
    return;
  }

  // The summit cairn.
  if (ch === '*') {
    state.player.x = nx;
    state.player.y = ny;
    logMsg('The summit cairn. The way back is the way down.');
    state.turns++;
    enemiesAct(null);
    return;
  }

  // Broken ground: the chasm hurts without a rope.
  if (ch === TILE.CHASM) {
    state.player.x = nx;
    state.player.y = ny;
    if (hasGear('rope')) {
      logMsg('You cross the gap on your rope.');
    } else {
      logMsg(`You scramble across the broken bridge, scraping yourself. (-${CHASM_DMG} HP)`);
      hurtPlayer(CHASM_DMG, 'You fell from the broken bridge in the Narrow Bridge.');
    }
    state.turns++;
    if (state.phase === 'play') enemiesAct(null);
    return;
  }

  // Open ground and frozen water.
  state.player.x = nx;
  state.player.y = ny;
  state.turns++;
  enemiesAct(null);
}

function handleAction(action) {
  if (!state) return;
  if (action.type === 'start') {
    if (state.phase === 'title') state.phase = 'play';
    render(ctx, state);
    return;
  }
  if (action.type === 'restart') {
    if (state.phase === 'dead' || state.phase === 'won') {
      const seed = state.seed;
      state = newGame(seed);
      state.phase = 'play';
    }
    render(ctx, state);
    return;
  }
  if (state.phase !== 'play') {
    render(ctx, state);
    return;
  }
  if (action.type === 'choice') {
    if (state.encounter) resolveChoice(action.key);
    else if (action.key === 'a' || action.key === 's') {
      // A/S are also movement keys when no prompt is open.
      const moves = { a: [-1, 0], s: [0, 1] };
      const [dx, dy] = moves[action.key];
      move(dx, dy);
    }
    render(ctx, state);
    return;
  }
  if (action.type === 'eat') {
    eatRations();
    render(ctx, state);
    return;
  }
  if (action.type === 'move') {
    move(action.dx, action.dy);
    render(ctx, state);
  }
}

function init() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get('seed') || '1';
  const shot = params.get('shot') || '';
  if (shot) {
    state = buildShotState(shot, seed);
  } else {
    state = newGame(seed);
  }
  attachInput(handleAction);
  render(ctx, state);
}

init();
