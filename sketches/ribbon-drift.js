// Global state
let t = 0;
let ribbons = [];
let windX = 0;       // horizontal wind set by mouse position

const RIBBON_COUNT = 9;
const SEGMENTS     = 42;   // points per ribbon spine

function setup() {
  createCanvas(700, 700);
  colorMode(HSB, 360, 100, 100, 100);
  noFill();

  for (let i = 0; i < RIBBON_COUNT; i++) {
    ribbons.push({
      seed:  random(1000),                 // noise offset so ribbons differ
      hue:   random(150, 340),
      baseY: map(i, 0, RIBBON_COUNT - 1, 90, height - 90),
      width: random(8, 26),                // ribbon thickness
    });
  }
  background(340, 20, 5);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN LOOP
// ─────────────────────────────────────────────────────────────────────────────

function draw() {
  // Fade trail: a semi-transparent rect instead of background()
  noStroke();
  fill(340, 20, 5, 14);
  rect(0, 0, width, height);

  t += 0.006;

  // Wind eases toward the mouse's horizontal offset from center
  windX += ((mouseX - width / 2) / width - windX) * 0.02;

  for (const r of ribbons) drawRibbon(r);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. RIBBONS
//    Each ribbon is a noise-displaced horizontal spine. The two edges are
//    drawn as offset curves and cross-hatched, giving a silk-like band that
//    twists where the noise pinches the width.
// ─────────────────────────────────────────────────────────────────────────────

function drawRibbon(r) {
  const spine = [];

  for (let i = 0; i <= SEGMENTS; i++) {
    const x = map(i, 0, SEGMENTS, -20, width + 20);

    // Vertical displacement: large slow wave + finer ripple, plus wind shear
    const wave   = noise(r.seed + i * 0.09, t)       * 160 - 80;
    const ripple = noise(r.seed + i * 0.35, t * 2.2) *  30 - 15;
    const shear  = windX * (x - width / 2) * 0.25;
    const y = r.baseY + wave + ripple + shear;

    // Width pinches with its own noise — where it hits ~0 the ribbon "twists"
    const w = r.width * map(noise(r.seed * 2 + i * 0.12, t * 1.4), 0, 1, 0.05, 1);

    spine.push({ x, y, w });
  }

  const hue = (r.hue + t * 30) % 360;

  // Two edge curves
  for (const side of [-1, 1]) {
    stroke(hue, 60, 95, 40);
    strokeWeight(0.8);
    beginShape();
      for (const p of spine) curveVertex(p.x, p.y + p.w * side);
    endShape();
  }

  // Cross-hatching between the edges — sparse so the fade keeps it airy
  stroke(hue, 35, 100, 18);
  strokeWeight(0.5);
  for (let i = 0; i <= SEGMENTS; i += 2) {
    const p = spine[i];
    line(p.x, p.y - p.w, p.x, p.y + p.w);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION
//    Horizontal mouse position leans the ribbons like wind; handled in draw()
//    via windX easing so the response feels elastic.
// ─────────────────────────────────────────────────────────────────────────────
