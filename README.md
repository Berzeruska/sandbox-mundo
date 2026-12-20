# Sandbox Mundo

[🇧🇷 Leia em português](README.pt-BR.md)

![CI](https://github.com/Berzeruska/sandbox-mundo/actions/workflows/ci.yml/badge.svg)

**Play in the browser:** https://berzeruska.github.io/sandbox-mundo/ · latest preview: https://berzeruska.github.io/sandbox-mundo/previa/atual/

A god-game sandbox on a round planet, written from scratch in TypeScript and WebGL2, with no game engine. The long-term goal is civilizations that evolve through history, with economy, politics and war. **What exists today (v2.0)** is the living planet underneath: procedural worlds, plate tectonics, climate and natural disasters, all running at 60 fps on a mid-range laptop and installable as a PWA.

![Archipelago world](docs/img/m2-arquipelago-pronto.png)

## What it does (v2.0)

- **Cube-sphere planet:** 6 faces × 256² cells (~393k cells) projected onto a sphere (equiangular projection), so there is no polar distortion. You get continuous zoom from the whole globe down to a flat close-up, with no mode switch.
- **Plate tectonics:** the supercontinent rifts, continents drift, collide and weld, and ridges open oceans (Wilson cycle). Plate speed is adjustable from 0 to 100%.
- **Climate:** it follows the plates and the global temperature, with glacial cycles, sea level and impact winter.
- **Disasters:** earthquakes, volcanoes, tsunamis, meteors that leave real craters, hurricanes, sandstorms, wildfires, lightning, droughts and floods.
- **World seeds and world types:** the same seed always produces the same world, checked byte for byte.
- **Geological time mode:** at high speed the date advances 500 or 1,000 years per step while the globe keeps rendering.

## Engineering highlights

| Topic | How |
|---|---|
| Rendering | A WebGL2 fragment shader ray-casts the sphere for each pixel and reads cell state from a 6-layer texture array. Only changed cells are re-uploaded. |
| Concurrency | The simulation runs in Web Workers, with a fixed-tick "clock" worker plus a "geology" worker for heavy, infrequent jobs. They share memory through `SharedArrayBuffer`; COOP/COEP headers are injected by the service worker, because GitHub Pages cannot set them. |
| Determinism | Background results apply at a fixed future tick, so the world is identical whether a job ran on the clock or on a helper. |
| Performance budget | 60 fps in all 15 benchmark scenarios, worst frame 17 ms, zero stalls ([measurement](docs/medicao-2026-11-05-final.txt)). An in-game "Measure performance" panel records stalls. |
| Quality gates | Strict TypeScript, ESLint and **478 Vitest tests** run on every push (`npm run check`), and pushes to `main` deploy to Pages. |

## Stack

TypeScript (strict) · Vite · WebGL2 · Canvas 2D (UI overlay) · Web Workers · Vitest · ESLint · GitHub Actions → GitHub Pages · PWA

## Run locally

```bash
npm install
npm run dev -- --host   # open the printed URL (also works on a phone on the same Wi-Fi)
npm run check           # typecheck + lint + tests
```

## Roadmap

| Milestone | Status |
|---|---|
| M1 The globe · M1.1 visual pass | ✅ v1.0 / v1.1 |
| M2 Living geology | ✅ v2.0 |
| M3 Ecology (animals, food chains, diorama close-up view) | in progress (`marco-3` branch) |
| M4–M7 Humans and economy → politics → war → military tech | planned |
| M8 Visual polish | planned |

The design docs are in Portuguese, in [`docs/`](docs/): the vision, the architecture, the milestones, and the decisions taken and why.

## How it was built

I designed the game and its mechanics and ran every test. The code was written with [Claude Code](https://claude.com/claude-code), working under the rules in [`CLAUDE.md`](CLAUDE.md), one task and one commit at a time. Every milestone is gated by automated tests and by a test session on the target device.

## License

No license has been chosen yet.
