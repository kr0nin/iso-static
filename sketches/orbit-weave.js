// Global state
let t = 0;
let cx, cy;          // scene center (mouse-drifted like iso-static)

const RINGS   = 7;    // concentric orbit rings
const PER_RING = 16;  // orbiters per ring

function setup() {
  createCanvas(700, 700);
  cx = width / 2;
  cy = height / 2;
  colorMode(HSB, 360, 100, 100, 100);
  strokeWeight(0.8);
  noFill();
  background(260, 20, 5);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN LOOP
// ─────────────────────────────────────────────────────────────────────────────

function draw() {
  // Fade trail: a semi-transparent rect instead of background()
  noStroke();
  fill(260, 20, 5, 10);
  rect(0, 0, width, height);

  t += 0.008;

  push();
    translate(cx, cy);

    // Orbiter positions for every ring, kept so we can weave between rings
    const rings = [];
    for (let r = 0; r < RINGS; r++) rings.push(ringPositions(r));

    drawRings(rings);
    weaveBetweenRings(rings);
  pop();
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. ORBIT RINGS
//    Each ring rotates at its own speed and its radius breathes with noise,
//    so rings slide past each other and the weave constantly re-knots.
// ─────────────────────────────────────────────────────────────────────────────

function ringPositions(r) {
  const baseRadius = 45 + r * 38;
  // Alternate ring direction; inner rings spin faster
  const spin = t * (r % 2 === 0 ? 1 : -1) * (1.4 - r * 0.12);
  const pts = [];

  for (let i = 0; i < PER_RING; i++) {
    const a = (TWO_PI / PER_RING) * i + spin;
    // Radius breathes per-orbiter so rings wobble out of circular
    const breathe = map(noise(r * 0.7, i * 0.3, t * 0.6), 0, 1, -14, 14);
    const rad = baseRadius + breathe;
    pts.push({ x: cos(a) * rad, y: sin(a) * rad });
  }
  return pts;
}

function drawRings(rings) {
  for (let r = 0; r < rings.length; r++) {
    const hue = map(r, 0, RINGS - 1, 190, 330);
    stroke(hue, 55, 95, 40);
    beginShape();
      for (const p of rings[r]) curveVertex(p.x, p.y);
      // Close the curve by repeating the first three points
      for (let i = 0; i < 3; i++) curveVertex(rings[r][i].x, rings[r][i].y);
    endShape();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. WEAVE
//    Connect each orbiter to the matching orbiter on the next ring out.
//    Because rings counter-rotate, the connections shear into a moiré weave.
// ─────────────────────────────────────────────────────────────────────────────

function weaveBetweenRings(rings) {
  for (let r = 0; r < rings.length - 1; r++) {
    const hue = map(r, 0, RINGS - 2, 200, 320);
    for (let i = 0; i < PER_RING; i++) {
      const a = rings[r][i];
      const b = rings[r + 1][i];
      // Fade spokes by how stretched they are — long shears go faint
      const d   = dist(a.x, a.y, b.x, b.y);
      const alp = map(d, 30, 160, 45, 6, true);
      stroke(hue, 45, 90, alp);
      line(a.x, a.y, b.x, b.y);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION
//    Mouse slowly pulls the scene center toward the cursor.
// ─────────────────────────────────────────────────────────────────────────────

function mouseMoved() {
  // Ignore movement outside the canvas so the scene can't drift offscreen
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
  cx += (mouseX - cx) * 0.05;
  cy += (mouseY - cy) * 0.05;
}
