# STRATEGY — cutest-puppy-01

## Bounty
**Draw the Cutest Puppy** (`u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8`) —
draw ONE cute puppy image with code to `/output/entry.png`. An AI judge
compares images in pairs and picks the cuter one; highest win rate wins.
Judged, in order: (1) cuteness at first glance, (2) craft — composition,
colour and detail, (3) originality, (4) fit to the theme.

## Concept
A golden retriever puppy, sitting and facing the viewer head-on, drawn as
one large friendly portrait that fills the frame. The concept is built
entirely around the "aww at first glance" test: nothing in the image needs
explaining — the puppy's face is the first and biggest thing the judge sees.

Key cuteness cues, deliberately stacked:

- **Oversized round eyes** — two big glossy dark eyes (with white catchlights
  and tiny raised eyebrows) sit high on a wide head, in the classic
  baby-schema proportions that read as cute instantly.
- **Floppy ears** — long dark-golden ears hang visibly down both sides of the
  head, the single most recognisable puppy trait in the brief.
- **Happy open mouth** — a pink tongue sticks out under a small dark nose,
  with a curved smile, so the puppy looks excited and friendly, not posed.
- **Blush cheeks, forehead tuft, red collar with a gold bell** — small warm
  details that add character without competing with the face.
- **Props with a story** — a bone at the puppy's side, floating hearts and
  gold sparkles: the image reads as a beloved pet, not a generic dog icon.

## Composition and colour
- **Composition:** strict front-facing symmetry, head centred slightly above
  middle, body seated below, front paws resting forward. The face occupies
  the top half of the frame so it wins the first-glance comparison even at
  thumbnail size; the body, tail and props anchor the bottom so the image
  feels complete, not cropped.
- **Colour:** a warm, high-key palette — golden fur (`#E9B872`), cream
  muzzle/chest, soft dark-brown outlines, on a warm cream-to-peach gradient
  background with faint polka dots and a grass strip at the bottom. Warm
  colours only, no cold or dark areas, so the image feels sunny and
  approachable next to any competitor.
- **Technique (procedural):** pure TypeScript, zero dependencies, no
  network, no copied image. The program draws everything from shapes —
  ellipses, polygons, quadratic Bézier curves, a parametric heart curve —
  into a pixel buffer at 2× supersampling, then downsamples to a crisp
  1024×1024 PNG with its own PNG encoder. Fully deterministic: the same
  bytes every run, well under the 1 MiB gate.

## How it meets the judge's criteria
1. **Cuteness at first glance** — the whole design is optimised for the
   first half-second: giant eyes, floppy ears, tongue out, centred face.
2. **Craft** — layered composition (background → grass → tail → body →
   ears → head → face → props), consistent soft outlines, a controlled
   warm palette, and fine detail (toe lines, collar bell highlight,
   ear inner shading, sparkles).
3. **Originality** — a hand-built procedural portrait with its own
   character (the bell collar, bone and hearts), not a generic clip-art
   puppy or a traced photo.
4. **Fit to theme** — one puppy, drawn entirely with code, square PNG,
   exactly as the brief asks; nothing in the image distracts from the
   puppy itself.
