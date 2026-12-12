# When the Mountain Calls

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ddd121982/when-the-mountain-calls/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ddd121982/when-the-mountain-calls/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original ASCII roguelike for the make.fun bounty
[When the Mountain Calls: The ASCII Roguelike](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
($8, entries close 2026-12-16 21:00 CST).

## The game

A seeded mountain pass of nine connected regions, one `@` adventurer, keyboard
turns. Each seed sets exactly one quest — recover the Sunken Bell, break the
Curse of the Old Mine, or drive out the Beast of the High Pass — and the pass
leaves a true clue on a signpost at the Trailhead. Gear found on the way gates
danger: a rope crosses the broken bridge, a torch lights the dark mine and
scares the beast, iron rations distract a hungry foe, a silver charm unbinds
the curse, a climbing pick bites the ice. Once the quest is done, the pass has
changed behind you — a fallen pine, a rockfall, a new guard on the bridge —
and you must walk home through it. Death ends the run, and the run reports
its outcome.

Ordinary encounters are a real choice, not a dice roll in disguise: bump into
a foe and decide — attack, sneak past, toss it your rations, or (for the beast,
with a torch) drive it off with flame. Every option changes how the encounter
ends, and the gear you carry changes which options are good.

## How to play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

- **Move:** arrow keys, WASD, or vi keys (h/j/k/l)
- **Encounter:** `[a]` attack · `[s]` sneak past · `[u]` toss rations · `[f]` drive the beast off with flame (torch only)
- **`[e]`:** eat iron rations (+3 HP)
- **Enter:** start · **`[r]`:** climb again with the same seed after an ending

`?seed=N` picks the pass; `?shot=start|play|return|end&seed=1` jumps to a
screenshot scene (see `shots.json`).

## Files

- `game/index.html` — the page; loads the game as ES modules, no network.
- `game/src/config.js` — tiles, colours, regions, quests, gear, enemies.
- `game/src/random.js` — seeded random numbers (mulberry32).
- `game/src/world.js` — the seeded pass: nine regions, quest, clue, gear, foes, and the return-trip changes.
- `game/src/input.js` — keyboard input.
- `game/src/render.js` — ASCII canvas rendering: HUD, map, log, prompt, title and ending screens.
- `game/src/shots.js` — the `?shot=` screenshot presets.
- `game/src/main.js` — the game logic: turns, encounters, gear gating, death and victory.
- `vendor/makefun-game.ts` — make.fun's game library, unchanged from the kit.
- `main.ts` — the dossier entrypoint (Node 22+): copies `game/` and
  `screenshots/` to `/output` and writes `/output/dossier.json`.
- `serve.ts` — the kit's local static server.
- `screenshots/` — four real renders of the game's own code in a browser.

## License

MIT — see `LICENSE`.
