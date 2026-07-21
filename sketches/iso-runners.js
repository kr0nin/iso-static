// Global state
let t = 0;
let zoom = 1;
let zoomDir = 1;
let cx, cy;          // canvas center (set in setup)
let tracers = [];    // short-lived sketch lines

function setup() {
  createCanvas(700, 700);
  cx = width / 2;
  cy = height / 2;
  colorMode(HSB, 360, 100, 100, 100);
  strokeWeight(0.8);
  noFill();
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN LOOP
// ─────────────────────────────────────────────────────────────────────────────

function draw() {
  // Fade trail: a semi-transparent rect instead of background()
  // background() ignores alpha — this is the correct way to get ghosting
  noStroke();
  fill(220, 10, 8, 22);
  rect(0, 0, width, height);

  t += 0.012;

  // Zoom pulses in and out over time
  zoom += 0.003 * zoomDir;
  if (zoom > 2.2 || zoom < 0.7) zoomDir *= -1;

  // All drawing is centered and scaled
  push();
    translate(cx, cy);
    scale(zoom);

    drawIsoGrid();
    drawFractalTree(0, 0, 110, -HALF_PI, 8);
    spawnAndDrawTracers();
  pop();
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. ISOMETRIC GRID
//    Each cell is an iso diamond whose raised height oscillates with noise.
//    Hue and brightness also vary per cell so the grid shimmers.
// ─────────────────────────────────────────────────────────────────────────────

function drawIsoGrid() {
  const COLS = 14;
  const ROWS = 14;
  const S    = 28;         // half-width of each diamond

  for (let c = -COLS / 2; c < COLS / 2; c++) {
    for (let r = -ROWS / 2; r < ROWS / 2; r++) {
      // Iso projection: convert grid col/row → screen x/y
      const x = (c - r) * S;
      const y = (c + r) * (S * 0.5);

      // Perlin noise drives height so neighbouring cells move together
      const n   = noise(c * 0.18, r * 0.18, t * 0.4);
      const h   = n * S * 1.6;                        // extrusion height
      const hue = map(n, 0, 1, 180, 310);
      const alp = map(n, 0, 1, 30, 75);

      drawIsoCell(x, y, S, h, hue, alp);
    }
  }
}

function drawIsoCell(x, y, S, h, hue, alp) {
  // Top face (diamond, raised by h)
  stroke(hue, 50, 95, alp * 1.3);
  beginShape();
    vertex(x,      y - h - S * 0.5);
    vertex(x + S,  y - h);
    vertex(x,      y - h + S * 0.5);
    vertex(x - S,  y - h);
  endShape(CLOSE);

  // Left face
  stroke(hue, 65, 70, alp);
  beginShape();
    vertex(x - S, y - h);
    vertex(x,     y - h + S * 0.5);
    vertex(x,     y + S * 0.5);
    vertex(x - S, y);
  endShape(CLOSE);

  // Right face
  stroke(hue, 40, 85, alp);
  beginShape();
    vertex(x + S, y - h);
    vertex(x,     y - h + S * 0.5);
    vertex(x,     y + S * 0.5);
    vertex(x + S, y);
  endShape(CLOSE);
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. FRACTAL TREE
//    Binary recursive tree. Branch angles and length ratios are modulated
//    by noise each frame so the tree continuously morphs.
// ─────────────────────────────────────────────────────────────────────────────

function drawFractalTree(x, y, len, angle, depth) {
  if (depth === 0 || len < 3) return;

  // Noise-wobble on the angle so branches drift organically
  const wobble = map(noise(x * 0.005, y * 0.005, t + depth), 0, 1, -0.25, 0.25);
  const a2 = angle + wobble;

  const x2 = x + cos(a2) * len;
  const y2 = y + sin(a2) * len;

  const hue   = map(depth, 0, 8, 50, 155);
  const alp   = map(depth, 0, 8, 12, 60);
  const sw    = map(depth, 0, 8, 0.3, 1.6);

  stroke(hue, 65, 92, alp);
  strokeWeight(sw);
  line(x, y, x2, y2);
  strokeWeight(0.8);   // reset for next call

  // Branching spread also drifts with noise
  const spread = map(noise(t * 0.3, depth * 1.7), 0, 1, 0.3, 0.6);
  const shrink = 0.67;

  drawFractalTree(x2, y2, len * shrink, a2 - spread, depth - 1);
  drawFractalTree(x2, y2, len * shrink, a2 + spread, depth - 1);
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. SKETCH TRACERS
//    Short strokes spawned around the canvas. Each has a lifetime and
//    drifts slightly — the double-offset line fakes a hand-drawn tremor.
// ─────────────────────────────────────────────────────────────────────────────

function spawnAndDrawTracers() {
  const COLS = 14, ROWS = 14, S = 28;
  const faceEdgeLen = sqrt(S * S + (S * 0.5) * (S * 0.5)); // top-face edge length ≈ 31
  const A_NE = atan2(S * 0.5,  S);   // top→right direction
  const A_SE = atan2(S * 0.5, -S);   // right→bottom direction

  if (frameCount % 2 === 0) {
    const c = floor(random(-COLS / 2, COLS / 2));
    const r = floor(random(-ROWS / 2, ROWS / 2));
    const x = (c - r) * S;
    const y = (c + r) * (S * 0.5);
    const h = noise(c * 0.18, r * 0.18, t * 0.4) * S * 1.6;

    // All edges of this iso cell: {start vertex, angle, length}
    const edges = [
      { x: x,      y: y - h - S * 0.5, angle: A_NE,        len: faceEdgeLen }, // top → right
      { x: x + S,  y: y - h,           angle: A_SE,         len: faceEdgeLen }, // right → bottom
      { x: x,      y: y - h + S * 0.5, angle: A_NE + PI,   len: faceEdgeLen }, // bottom → left
      { x: x - S,  y: y - h,           angle: A_SE + PI,    len: faceEdgeLen }, // left → top
      { x: x + S,  y: y - h,           angle: HALF_PI,      len: h },           // right-face drop
      { x: x - S,  y: y - h,           angle: HALF_PI,      len: h },           // left-face drop
    ];

    const e = random(edges);
    if (e.len > 1) {
      tracers.push({
        x: e.x, y: e.y,
        angle: e.angle,
        len:   e.len,
        hue:   random(175, 215),  // electric cyan/blue
        life:  1.0,
        decay: random(0.025, 0.055),
      });
    }
  }

  // Update and draw each tracer
  for (let i = tracers.length - 1; i >= 0; i--) {
    const tr = tracers[i];
    tr.life -= tr.decay;

    if (tr.life <= 0) { tracers.splice(i, 1); continue; }

    const x2 = tr.x + cos(tr.angle) * tr.len;
    const y2 = tr.y + sin(tr.angle) * tr.len;
    const a  = tr.life * tr.life;

    // Primary stroke
    stroke(tr.hue, 70, 100, 80 * a);
    strokeWeight(map(tr.life, 0, 1, 0.2, 1.4));
    line(tr.x, tr.y, x2, y2);

    // Ghost duplicate — electric jitter
    stroke(tr.hue, 30, 100, 30 * a);
    strokeWeight(0.3);
    line(tr.x + random(-1.2, 1.2), tr.y + random(-1.2, 1.2),
         x2   + random(-1.2, 1.2), y2   + random(-1.2, 1.2));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION
//    Mouse slowly pulls the scene center toward the cursor.
// ─────────────────────────────────────────────────────────────────────────────

function mouseInCanvas() {
  return mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;
}

function mouseMoved() {
  if (!mouseInCanvas()) return;
  cx += (mouseX - cx) * 0.05;
  cy += (mouseY - cy) * 0.05;
}
