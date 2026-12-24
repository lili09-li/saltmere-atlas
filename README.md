# Saltmere Atlas

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lili09-li/saltmere-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lili09-li/saltmere-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A tiny open world for the make.fun bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).
Built fresh for that round; original idea, art, sounds and names.

![Saltmere village under the title, ribbon road running east](screenshots/1-vista.jpg)

## The country

One continuous 4800×3600 world, no loading screens: pinewood and snowfield
in the north, saltmarsh village and terraced fields in the south, and a
river across the middle that you cross by boat. A pale **ribbon road** ties
the whole country together — it is drawn on the ground, on the minimap and
on the full atlas (TAB), so the route, the task and the landmarks always
explain each other.

- **A 5-step quest, 4–6 minutes:** talk to Mara the Mapmaker → collect the
  3 tide bells (reed shrine, scarecrow rows, bell tower steps) → deliver
  them to Old Fen the ferryman → row the river past the rapids → ring the
  bells at the Wind Gate and wake the north wind.
- **Three tall landmarks:** the Tide Lighthouse sweeping its beam over the
  pinewood, the Harvest Bell Tower above the terraces, and the Wind Gate
  in the snow, each named on screen and on the atlas.
- **Traversal with feel:** walk 260 u/s, sprint 340 u/s on a breath meter,
  sail the boat at 300 u/s with oar strokes and a bell-emblem sail. The
  river banks are soft walls on foot; the boat cannot climb ashore except
  at the docks.
- **A world that answers back:** 6 named NPCs whose lines change with the
  quest, 12 hidden shells, and 4 telegraphed hazards that slow or push but
  never kill — bee swarm, thorn brake, rapids, crown fog. Gathering the
  bells turns golden hour to dusk for the crossing and the gate.
- **HUD that proves the brief:** quest card with step 1–5 and distance to
  the marker, bell/shell counters, breath bar, timer, and a 192×144
  minimap showing all four biomes, the river, the orange route ribbon,
  landmarks, the pulsing quest diamond and you.

![Collecting the Tower Bell above the terraced fields](screenshots/2-quest.jpg)
![Mid-river in the boat, rapids to the east](screenshots/3-boat.jpg)
![The Wind Gate opening at dusk in the snowfield](screenshots/4-gate.jpg)

## How to play

- **Keyboard:** `WASD` / arrows walk, `SHIFT` sprint, `E` talk / board /
  ring, `TAB` full atlas, `P` pause, `R` restart, `M` sound.
- **Mouse / touch:** click or tap to begin and advance dialogue; drag to
  walk (push further to sprint), tap to interact.
- All sound is synthesised with WebAudio — bells, footsteps, river wash and
  the wind that arrives when the gate opens. No audio files.

## Run it

Static files, no network, no build step:

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
```

Or hand it in the make.fun way (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/worldMap.js` — the country: biomes, river, route, landmarks, scatter
- `game/src/questChain.js` — the five steps and the quest marker
- `game/src/traversalBoat.js` — walking, sprint stamina, boat, hazards
- `game/src/renderWorld.js` — terrain, ribbon road, landmarks, people, boat
- `game/src/minimapHud.js` — quest card, minimap/atlas, dialogue, title, win
- `game/src/landmarkLore.js` — NPC dialogue that changes with the quest
- `game/src/audioSynth.js` — WebAudio-synthesised sound, no audio files
- `game/src/main.js` — state, input, interactions, screenshot scenes
- `main.ts` + `vendor/makefun-game.ts` — make.fun dossier hand-in
- `screenshots/` — real renders (vista, quest, boat, gate)

## License

MIT — see `LICENSE`.
