# The Cutest Puppy — drawn entirely with code

[![u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/h05meigames/cutest-puppy-01/rank.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/h05meigames/cutest-puppy-01/reward.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

A program that draws one cute puppy — a golden puppy sitting on the grass,
floppy ears, big glossy eyes, tongue out, red collar with a gold bell, a bone
and floating hearts — and writes it as a single 1024×1024 PNG.

Bounty: [Draw the Cutest Puppy](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
on [make.fun](https://make.fun/r/0ene8b3q).

## The puppy

- **First glance:** oversized glossy eyes with highlights, pink blush cheeks,
  tongue sticking out, floppy ears framing a big round head.
- **Craft:** warm cream gradient background with soft polka dots, green grass
  strip, red collar with gold bell, bone prop, hearts and sparkles; every
  edge anti-aliased by 2× supersampling.
- **Originality:** the whole scene is procedural — ellipses, polygons,
  bézier curves and a parametric heart, drawn pixel by pixel. No photo, no
  copied artwork, no network.

## How it works

`node main.ts` renders the puppy with no dependencies and no network: a
pure-Node PNG encoder (`node:zlib` + a hand-rolled CRC32) and small geometric
drawing helpers (ellipse, polygon, capsule, bézier, heart, sparkle).
Output is `output/entry.png` — 1024×1024, under the 1 MiB gate. Two runs
produce byte-identical output (same sha256).

## Run it

```sh
node main.ts   # writes output/entry.png
```
