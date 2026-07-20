# iso-static

Generative art sketches built with [p5.js](https://p5js.org). The first sketch layers three animated systems: an isometric grid with noise-driven height extrusion, a recursive fractal tree with per-frame branch wobble, and short-lived sketch tracers that fade with a hand-drawn tremor effect.

![iso-static preview](https://raw.githubusercontent.com/kr0nin/iso-static/main/preview.png)

---

## Sketches

### `sketch.js` — Iso-Static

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
