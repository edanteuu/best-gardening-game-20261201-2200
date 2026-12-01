# Sprout & Ember — Emberwick Allotments

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/edanteuu/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/edanteuu/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser
from static files. No network, no downloads, no build step.

**6 original crops × 4 growth stages · 4 beds, 48 plots · 28-day season
calendar with weather · refillable watering can · soil moisture that carries
between days · seed shop · market stall · a growth-boosting bee · foraged
wildcap mushrooms · day-28 festival goal**

You keep the Emberwick allotments for one Sprout Season: 28 days to turn
60 coins and a handful of seeds into a festival triumph. Plant six crops that
pay off on different schedules — quick Frostmint fruits again and again, the
nine-day Moonmelon is the festival star — water them from a can you refill at
the well, watch the soil darken and dry with the weather, hoe the weeds and
pests that creep in overnight, forage wildcaps at the garden edge, and let
the bee hurry whichever bed she settles on. Sell your basket at the market
stall for coins, or ship it to the festival: ship 40 crops (or earn 900
coins) before day 28 ends and Emberwick feasts.

## How to play

| Action | Controls |
| --- | --- |
| Walk | WASD / arrow keys, or click where to go |
| Use the tool in hand | Space or E, or click a plot |
| Swap tool (seeds · water · harvest · hoe) | Keys 1–4, or click the tool belt |
| Cycle seed in hand | Q, or click a seed pouch chip |
| Buy seeds, sell or ship the basket | Click the shop and stall buttons |
| Refill the watering can | Click the well (or stand by it, can in hand, Space) |
| Forage wildcap mushrooms | Click a mushroom patch |
| End the day | Sleep button, or Enter |
| Mute | M |

## The garden

- **Six crops, four visible stages each** — Frostmint (3 days, regrows),
  Sunpetal (4), Emberberry (5, regrows), Goldwheat (6), Violetsquash (7) and
  Moonmelon (9), every one drawn seed → sprout → leafy → fruiting with its
  own silhouette, so a ripe plot reads at a glance and sparkles when ready.
- **Water and soil carry between days** — each plot holds moisture; sun
  dries it, rain soaks every bed, and a crop only grows overnight on wet
  soil. Yesterday's watering is visible in today's darker earth.
- **A real planting choice** — fast regrowing crops bank steady coins early,
  slow heavy crops win the festival late; the 28-day calendar strip across
  the top always shows the day, the weather and the festival countdown.
- **A living allotment** — a bee boosts one bed's growth by half, weeds and
  pests halve a plot until hoed, wildcap mushrooms regrow at the edge, and
  energy runs out if you try to do everything in one day.
- **Feel** — the gardener walks to whatever you click and acts on arrival,
  planting pops, watering splashes, harvests chime with +1 floaters, and
  every sound is a generated WebAudio phrase: no audio files, fully offline.

## Screenshots

The cover shows day 12 mid-watering: four lush beds with crops at every
growth stage, the gardener's can arcing droplets onto the Emberberries, the
seed pouch and harvest basket stocked, the calendar strip on day 12 with the
festival 16 days out. The others show day-3 planting with the seed shop
open, a day-20 harvest with ripe Moonmelons and a full basket, and the
day-28 festival triumph screen.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server (`node serve.ts`). To build the entry dossier, run
`node main.ts` (Node 22); it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`.

Entry for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) — best gardening game.
