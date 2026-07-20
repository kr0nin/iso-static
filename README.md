# iso-static

A sketchbook of generative art drafts built with [p5.js](https://p5js.org). `index.html` is a gallery shell — pick a sketch from the dropdown, use the ◀ ▶ buttons, or the left/right arrow keys. Each sketch lives in its own file under `sketches/` and is listed in `sketches/manifest.js`.

![iso-static preview](https://raw.githubusercontent.com/kr0nin/iso-static/main/preview.png)

---

## Sketchbook structure

```
index.html            gallery shell with sketch navigation
sketches/
  manifest.js         list of sketches (id, title, file, description)
  iso-static.js       classic version — free-floating tracers
  iso-runners.js      electric tracers that run along the iso grid edges
```

**Adding a sketch:** drop a p5.js global-mode `.js` file in `sketches/` and add an entry to `SKETCHES` in `sketches/manifest.js`. Each sketch is loaded on its own page (`?sketch=<id>`), so sketches don't need to worry about namespace collisions.

---

## Sketches

### `sketches/iso-static.js` — Iso-Static (classic)

The original draft. Three systems running simultaneously, with free-floating hand-drawn tracer strokes.

### `sketches/iso-runners.js` — Iso Runners

Same grid and tree, but the tracers are electric cyan runners that snap to actual isometric cell edges — they spawn on a random cell at its current noise-driven height and travel exactly along a top-face edge or a vertical face drop.

Shared systems:

Three systems running simultaneously:

| System | What it does |
|---|---|
| **Isometric grid** | 14×14 cells projected into iso space. Each cell's height, hue, and alpha are driven by Perlin noise — neighbouring cells move together so the surface breathes like terrain. |
| **Fractal tree** | 8-level binary recursive tree rooted at center. Branch angles and spread ratios are modulated by noise each frame so the shape continuously morphs. |
| **Sketch tracers** | Short strokes spawned along iso cell edges, each with a lifetime that counts down. A jittered ghost duplicate of each stroke fakes a hand-drawn tremor. |

**Mouse interaction:** moving the mouse slowly pulls the scene origin toward the cursor, giving a parallax drift.

---

## Running locally

No build step required — just serve the directory over HTTP.

**With Python:**
```bash
python -m http.server 3000
```

**With Node (npx):**
```bash
npx serve .
```

Then open `http://localhost:3000` in your browser.

---

## Key techniques

**Fading trail (ghosting effect)**
`background()` in p5.js ignores alpha. To get motion trails, draw a semi-transparent rect each frame instead:
```js
noStroke();
fill(220, 10, 8, 22);   // HSB, low alpha = long trail
rect(0, 0, width, height);
```

**Isometric projection**
Convert a 2D grid coordinate `(c, r)` to screen position:
```js
const x = (c - r) * S;
const y = (c + r) * (S * 0.5);
```

**Perlin noise for organic motion**
Pass time `t` as the third noise axis so values evolve smoothly across frames without jumping:
```js
const n = noise(c * 0.18, r * 0.18, t * 0.4);
```

**Fractal recursion**
Each branch draws itself then calls itself twice (left + right), shrinking length by `0.67` per level. Base cases stop at `depth === 0` or `len < 3px`.

---

## Tuning parameters

| Variable | Location | Effect |
|---|---|---|
| `fill(..., 22)` alpha | `draw()` | Lower = longer ghost trails |
| `zoom` speed `0.003` | `draw()` | Faster/slower zoom pulse |
| `COLS` / `ROWS` | `drawIsoGrid()` | Grid density |
| `S = 28` | `drawIsoGrid()` | Cell size |
| `depth = 8` | `drawFractalTree()` | Tree complexity (2ⁿ tips) |
| `decay` range | `spawnAndDrawTracers()` | Tracer lifespan |

---

## Stack

- [p5.js](https://p5js.org) `1.11.2` — loaded from CDN, no npm required
