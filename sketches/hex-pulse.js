// Global state
let t = 0;
let cx, cy;              // scene center (mouse-drifted)
let pulses = [];         // expanding shockwaves triggered by clicks

const HEX_R = 26;        // hexagon circumradius
const GRID  = 8;         // axial grid extent (-GRID..GRID)

function setup() {
  createCanvas(700, 700);
  cx = width / 2;
  cy = height / 2;
  colorMode(HSB, 360, 100, 100, 100);
  strokeWeight(0.8);
  noFill();
  background(200, 25, 5);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN LOOP
// ─────────────────────────────────────────────────────────────────────────────

function draw() {
  // Fade trail: a semi-transparent rect instead of background()
  noStroke();
  fill(200, 25, 5, 18);
  rect(0, 0, width, height);

  t += 0.01;

  push();
    translate(cx, cy);
    drawHexGrid();
  pop();

  updatePulses();
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. HEX GRID
//    Axial-coordinate hex lattice. Each cell breathes with Perlin noise and
//    reacts to any click-pulse passing through it.
// ─────────────────────────────────────────────────────────────────────────────

function drawHexGrid() {
  for (let q = -GRID; q <= GRID; q++) {
    for (let r = -GRID; r <= GRID; r++) {
      if (abs(q + r) > GRID) continue;   // keep the lattice hexagon-shaped

      // Axial → pixel (pointy-top hexagons)
      const x = HEX_R * sqrt(3) * (q + r / 2);
      const y = HEX_R * 1.5 * r;

      // Base breathing from noise
      const n = noise(q * 0.25, r * 0.25, t);
      let scaleF = map(n, 0, 1, 0.25, 0.9);
      let alp    = map(n, 0, 1, 15, 55);
      let hue    = map(n, 0, 1, 165, 285);

      // Any pulse ring passing over this cell kicks it up
      const px = x + cx, py = y + cy;   // cell in screen space
      for (const p of pulses) {
        const d    = dist(px, py, p.x, p.y);
        const band = abs(d - p.radius);
        if (band < 40) {
          const kick = (1 - band / 40) * p.life;
          scaleF = min(1.05, scaleF + kick * 0.6);
          alp    = min(95, alp + kick * 60);
          hue    = (hue + kick * 70) % 360;
        }
      }

      drawHex(x, y, HEX_R * scaleF, hue, alp);
    }
  }
}

function drawHex(x, y, r, hue, alp) {
  stroke(hue, 55, 95, alp);
  beginShape();
    for (let i = 0; i < 6; i++) {
      const a = TWO_PI / 6 * i + PI / 6;   // pointy-top orientation
      vertex(x + cos(a) * r, y + sin(a) * r);
    }
  endShape(CLOSE);
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. PULSES
//    Click shockwaves: each expands outward and fades. Cells light up as the
//    ring front crosses them (handled inside drawHexGrid).
// ─────────────────────────────────────────────────────────────────────────────

function updatePulses() {
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.radius += 4.5;
    p.life   -= 0.012;
    if (p.life <= 0) pulses.splice(i, 1);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION
//    Click to fire a shockwave; mouse drift pulls the grid center.
// ─────────────────────────────────────────────────────────────────────────────

function mouseInCanvas() {
  return mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;
}

function mousePressed() {
  if (mouseInCanvas()) pulses.push({ x: mouseX, y: mouseY, radius: 0, life: 1 });
}

function mouseMoved() {
  if (!mouseInCanvas()) return;
  cx += (mouseX - cx) * 0.03;
  cy += (mouseY - cy) * 0.03;
}
