[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rohmansyah123/point-and-click-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/rohmansyah123/point-and-click-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Warung Senja

A point and click adventure in a small Indonesian coffee stall at dusk. Pak Darma's
last customer, Bu Sari, wants one cup of the special Kopi Senja before she goes home —
but the drawer holding the coffee is locked, the key is asleep under the cat, and the
stall lamp still needs lighting before dark.

Play it: serve `game/` from any static server and open `game/index.html` in a desktop
browser. No network, no build step.

## How to play

- **Click** a hotspot — the kettle, the old radio, Mochi the cat, the locked drawer,
  the hanging lamp, Bu Sari, or Pak Darma himself. Every click answers at once.
- **Tab / arrow keys** cycle hotspots, **Enter** uses the focused one — the whole game
  plays without a mouse.
- **1 / 2** select an item from the inventory strip; click a hotspot with an item in
  hand to use it.
- **M** toggles sound. All sounds are synthesized live with WebAudio.

## The puzzle

Wake Mochi to find the drawer key, unlock the drawer for the Kopi Spesial, brew it in
the kettle, serve it to Bu Sari — she thanks you with a jasmine flower — then light
the hanging lamp and close the stall warm.

## Files

- `game/index.html` — the page; `game/src/` holds one file per job: `config.js`
  (numbers and palette), `world.js` (state and puzzle rules), `render.js` (the painted
  dusk scene), `input.js` (mouse and keyboard), `dialogue.js` (typewriter dialogue),
  `audio.js` (synthesized sounds), `shots.js` (screenshot staging), `main.js` (boot
  and loop).
- `screenshots/` — four real renders of the game in a browser.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

All art, sounds, names and dialogue are original, drawn and written for this game.
