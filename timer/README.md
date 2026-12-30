# Pixel Timer

A countdown timer you can watch, live at **[bobbylo.dk/timer/](https://bobbylo.dk/timer/)**. Old doors open into a round hall, and every
stained-glass window leads into a world whose picture tells the time. It runs in the browser, can be installed, and works without a network.

| World | What the time does |
|---|---|
| The Castle | badgers build it stone by stone |
| The Hoard | thieves carry off the gold of a sleeping dragon |
| The Dive | a diving bell sinks to something that sleeps at the bottom |
| The Larder | a mouse family eats every shelf empty |
| The Magpie Bridge | birds build the bridge on which two lovers meet |
| The Star Keeper | a keeper grows old beside a star |
| The Rift Warden | a lone fighter brings down a giant |
| The Angel Mech | a song frees a winged machine from a crystal |

## Files

- `next-src/`: the source. TypeScript, three.js and Vite; models from Blender (`art/`); tests in `tests/`.
- Everything else in this folder is the finished build. The site has no build step, so it is committed. Do not change it by hand.

```bash
cd next-src
npm install
npm run dev        # the app at /, a test page for single moments at /harness.html
npm test
npm run build      # checks the types, builds, and puts the result into this folder
```

The pixel art version that stood here until December 2026 is in the git history.
Licences of three.js and the typefaces: `licences.txt`.
