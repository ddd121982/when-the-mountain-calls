// When the Mountain Calls — ASCII canvas rendering: the HUD (seed, region,
// quest, clue, gear), the map, the message log, the encounter prompt, the
// title and ending screens, and the credits line. Pure drawing; all game
// decisions live in main.js.
//
// Layout on the 1280x800 canvas: HUD lines at y 14..112, map at y 140
// (48 cols x 20px = 960 wide, 18 rows x 24px = 432 high), log at 588..636,
// encounter box at 660, credits at 752.

import { MAP_W, MAP_H, TILE, COLOR, GEAR, PLAYER_MAX_HP } from './config.js';

const CELL_W = 20;
const CELL_H = 24;
const MAP_X = 160;
const MAP_Y = 140;
const FONT = '18px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';
const FONT_BIG = 'bold 18px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';
const FONT_TITLE = 'bold 20px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';

function tileColor(ch) {
  switch (ch) {
    case TILE.WALL: return COLOR.WALL;
    case TILE.CHASM: return COLOR.CHASM;
    case TILE.WATER: return COLOR.WATER;
    case TILE.EXIT_DOWN:
    case TILE.EXIT_UP: return COLOR.EXIT;
    case TILE.SIGN: return COLOR.SIGN;
    case TILE.ITEM: return COLOR.ITEM;
    case TILE.ALTAR: return COLOR.ALTAR;
    case TILE.BELL: return COLOR.BELL;
    case '*': return COLOR.EXIT;
    default: return COLOR.FLOOR;
  }
}

export function gearName(id) {
  const g = GEAR.find((x) => x.id === id);
  return g ? g.name : id;
}

export function render(ctx, state) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = '#10141a';
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top';

  if (state.phase === 'title') {
    drawTitle(ctx, state);
    return;
  }
  if (state.phase === 'dead' || state.phase === 'won') {
    drawEnding(ctx, state);
    return;
  }

  const world = state.world;
  const region = world.regions[state.regionIndex];
  const quest = world.quest;

  // --- HUD ---
  ctx.font = FONT_TITLE;
  ctx.fillStyle = COLOR.TEXT;
  ctx.fillText('WHEN THE MOUNTAIN CALLS', 24, 14);
  ctx.font = FONT;
  ctx.fillStyle = COLOR.DIM;
  const changedTag = region.changed ? '  ·  PASS CHANGED' : '';
  ctx.fillText(
    `seed ${world.seed}   Region ${state.regionIndex + 1}/9: ${region.name}${changedTag}   HP ${state.player.hp}/${PLAYER_MAX_HP}   Turn ${state.turns}`,
    24, 40,
  );
  ctx.fillStyle = COLOR.TEXT;
  ctx.fillText(`Quest: ${quest.title} — ${quest.target}`, 24, 64);
  ctx.fillStyle = COLOR.DIM;
  ctx.fillText(`Clue: ${quest.clue}`, 24, 88);
  const gearList = state.gear.length ? state.gear.map(gearName).join(', ') : 'nothing yet';
  ctx.fillText(`Gear: ${gearList}`, 24, 112);

  // --- Map ---
  ctx.font = FONT;
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const ch = region.grid[y][x];
      ctx.fillStyle = tileColor(ch);
      ctx.fillText(ch, MAP_X + x * CELL_W, MAP_Y + y * CELL_H);
    }
  }
  for (const item of region.items) {
    ctx.fillStyle = COLOR.ITEM;
    ctx.fillText('!', MAP_X + item.x * CELL_W, MAP_Y + item.y * CELL_H);
  }
  for (const foe of region.enemies) {
    ctx.fillStyle = COLOR.ENEMY;
    ctx.fillText(foe.type === 'wolf' ? 'w' : foe.type === 'bat' ? 'b' : 's', MAP_X + foe.x * CELL_W, MAP_Y + foe.y * CELL_H);
  }
  if (region.beast) {
    ctx.fillStyle = COLOR.BEAST;
    ctx.font = FONT_BIG;
    ctx.fillText('B', MAP_X + region.beast.x * CELL_W, MAP_Y + region.beast.y * CELL_H);
    ctx.font = FONT;
  }
  ctx.fillStyle = COLOR.PLAYER;
  ctx.font = FONT_BIG;
  ctx.fillText('@', MAP_X + state.player.x * CELL_W, MAP_Y + state.player.y * CELL_H);
  ctx.font = FONT;

  // --- Message log ---
  const log = state.log.slice(-3);
  ctx.fillStyle = COLOR.TEXT;
  log.forEach((line, i) => ctx.fillText(line, 24, 588 + i * 24));

  // --- Encounter prompt ---
  if (state.encounter) {
    const enc = state.encounter;
    const boxY = 660;
    ctx.fillStyle = '#1c222c';
    ctx.fillRect(24, boxY, W - 48, 56);
    ctx.strokeStyle = COLOR.BAD;
    ctx.strokeRect(24, boxY, W - 48, 56);
    ctx.fillStyle = COLOR.TEXT;
    ctx.fillText(enc.prompt, 40, boxY + 6);
    ctx.fillStyle = COLOR.GOOD;
    ctx.fillText(enc.choices.map((c) => `[${c.key}] ${c.label}`).join('    '), 40, boxY + 30);
  }

  // --- Credits line ---
  ctx.fillStyle = COLOR.DIM;
  ctx.font = FONT;
  ctx.fillText('Move: arrows / WASD  ·  [e] eat rations  ·  When the Mountain Calls — an original ASCII roguelike.', 24, 752);
}

function drawTitle(ctx, state) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = COLOR.TEXT;
  ctx.font = 'bold 44px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WHEN THE MOUNTAIN CALLS', W / 2, H / 2 - 140);
  ctx.font = FONT;
  ctx.fillStyle = COLOR.DIM;
  ctx.fillText('An original ASCII roguelike — nine regions, one @, one quest.', W / 2, H / 2 - 70);
  ctx.fillStyle = COLOR.TEXT;
  ctx.fillText(`Seed ${state.world.seed} — ${state.world.quest.title}`, W / 2, H / 2 - 30);
  ctx.fillText(`Clue: ${state.world.quest.clue}`, W / 2, H / 2 + 5);
  ctx.fillStyle = COLOR.GOOD;
  ctx.fillText('Press Enter to climb. Move: arrows / WASD. Death ends the run.', W / 2, H / 2 + 70);
  ctx.fillStyle = COLOR.DIM;
  ctx.fillText('When the Mountain Calls — an original ASCII roguelike, no external assets.', W / 2, H - 40);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, state) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const won = state.phase === 'won';
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? COLOR.GOOD : COLOR.BAD;
  ctx.font = 'bold 44px ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';
  ctx.fillText(won ? 'THE MOUNTAIN LETS YOU GO' : 'YOU DIED', W / 2, H / 2 - 150);
  ctx.font = FONT;
  ctx.fillStyle = COLOR.TEXT;
  const lines = won
    ? [
        `Quest complete: ${state.world.quest.title}.`,
        'You carried the pass behind you and came home.',
      ]
    : [
        `${state.deathCause}`,
        'The mountain keeps its secret — this time.',
      ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 - 70 + i * 30));
  ctx.fillStyle = COLOR.DIM;
  const report = [
    `Outcome: ${won ? `Victory — ${state.world.quest.title} — returned to the Trailhead` : 'Defeat'}`,
    `Seed ${state.world.seed} · Regions reached ${state.regionsReached}/9 · Turns ${state.turns} · Foes driven off ${state.kills}`,
    `Gear carried: ${state.gear.length ? state.gear.map(gearName).join(', ') : 'none'}`,
  ];
  report.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 + 20 + i * 30));
  ctx.fillStyle = COLOR.GOOD;
  ctx.fillText('Press R to climb again with the same seed.', W / 2, H / 2 + 130);
  ctx.fillStyle = COLOR.DIM;
  ctx.fillText('When the Mountain Calls — an original ASCII roguelike, no external assets.', W / 2, H - 40);
  ctx.textAlign = 'left';
}
