# Sprout & Ember — Emberwick Allotments

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/edanteuu/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/edanteuu/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser
from static files. No network, no downloads, no build step.

**16 original crops × 5 growth stages · 4 seasons in 28 days · 4 beds on 4
soils, 48 plots · rootlink beds that share water · straw mulch & trellis
vines · price almanac · village order board · compost & companion
planting · golden crops · daily garden events · 15 feats · season
calendar with a 3-day forecast · refillable, upgradeable watering can ·
day-28 festival with judging ribbons**

You keep the Emberwick allotments for one full year of four seasons —
Sprout, Sun, Ember and Frost, seven days each. Every crop belongs to a
season: in season it grows 40% faster and sells for half again, out of
season it sulks. Plant for the season you are in, or gamble on the next
one. Water from a can you refill at the well (and upgrade at the smith),
watch each soil — Loam, Sandy, Clay, Rich — dry at its own pace, hoe
weeds into compost and work the compost back into hungry plots, plant
different neighbours side by side so companions hurry each other along,
fill the village order board for premium pay, forage wildcaps at the
garden edge, and keep an eye out for golden crops that sell for triple.
Beds are rootlinked: water one and a share trickles along the roots to
its neighbours, and linked beds share moisture overnight. Lay straw
mulch to slow evaporation, raise trellis vines for a growth boost, and
read the price almanac's daily trend arrows before you sell. Ship 40
crops (or earn 900 coins) before day 28 ends and Emberwick feasts —
with judging ribbons for the finest beds.

## How to play

| Action | Controls |
| --- | --- |
| Walk | WASD / arrow keys, or click where to go |
| Use the tool in hand | Space or E, or click a plot |
| Swap tool (seeds · water · harvest · hoe · mulch) | Keys 1–5, or click the tool belt |
| Lay straw mulch | Mulch tool (key 5): 1 compost covers a plot for 3 days |
| Cycle seed in hand | Q, or click a seed pouch chip |
| Buy seeds | Click a crop's price in the seed shop |
| Fill a village order | Click Fulfil when the basket holds the crop |
| Sell or ship the basket | Click the market stall buttons |
| Bigger watering can | Click "Bigger can" (120c, then 260c) |
| Hoe weeds into compost / work compost in | Hoe tool: weeds first, clean soil next |
| Refill the watering can | Click the well (or stand by it, can in hand, Space) |
| Forage wildcap mushrooms | Click a mushroom patch |
| End the day | Sleep button, or Enter |
| Mute | M |

## The garden

- **Sixteen crops, five visible stages each** — four per season, from
  two-day Dewlettuce to the ten-day Velvetgrape vine, every one drawn
  seed → sprout → leafy → budding → fruiting with its own fruit silhouette
  (bean pods, carrot tops, onion bulbs, plum clusters, grape bunches…),
  so a ripe plot reads at a glance and sparkles when ready. Pea Vine,
  Starplum Vine and Velvetgrape climb trellises for +30% growth.
- **Rootlink beds** — neighbouring beds are joined by living root links:
  watering one bed trickles moisture along the link to the next, and
  linked beds share moisture overnight. The banner shows each link's
  flow percentage, so one can of water can serve two beds.
- **Mulch and the price almanac** — one compost lays straw mulch that
  slows evaporation to a third for three days; the almanac prints a
  seeded daily price trend per crop (sell price = base × season ×
  trend), so holding a harvest for a rising arrow is a real decision.
- **The season is the choice** — in-season crops grow ×1.4 and sell ×1.5;
  the opposite season slows growth to ×0.7. The calendar strip shows all
  four season bands, today's weather and a three-day forecast, so planting
  ahead of a season change is a real decision.
- **Water, soil and compost carry between days** — each plot holds
  moisture and fertility; Sandy beds dry fast, Clay holds water, Rich
  beds feed growth. Hoed weeds become compost; compost worked into a plot
  speeds it up. Yesterday's watering is visible in today's darker earth.
- **Companions, bees and golden crops** — a crop beside a different crop
  grows a fifth faster (watch for the pink sparkles); the bee boosts one
  bed by half; a ripe crop occasionally turns golden and sells for triple.
- **A living allotment** — six village regulars post three orders a day at
  premium pay; each morning brings an event (Golden Hour doubles stall
  prices, aphids drift in, the crow clears pests, the bee works every
  bed…); fifteen named feats reward playing the whole system, and the
  day-28 festival awards three judging ribbons to the finest beds.
- **Feel** — the gardener walks to whatever you click and acts on arrival,
  planting pops, watering splashes in widening rings, harvests chime with
  +1 floaters, butterflies and seasonal petals drift over the beds, and
  every sound is a generated WebAudio phrase: no audio files, fully offline.

## Screenshots

The cover shows day 12 of Sun Season mid-watering: four big beds holding
the sixteen crops at five growth stages with READY! pills tucked into
the ripe plots' corners, fine rootlink threads between the beds with
flow chips in the path gaps and the ROOTLINKS 96% FLOW banner under
the beds, the gardener centre-frame arcing a bold splash from her can
onto a golden crop, the village order board with two fulfillable
orders, and the four-band season calendar on day 12 with the festival
16 days out. The others
show day-3 Sprout Season planting, a day-20 Ember Season harvest with
ripe Moonmelons and a full basket, and the day-28 festival triumph
screen with judging ribbons, orders and feats tallied.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server (`node serve.ts`). To build the entry dossier, run
`node main.ts` (Node 22); it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`.

Entry for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) — best gardening game.
