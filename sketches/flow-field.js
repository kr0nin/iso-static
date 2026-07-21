// Global state
let t = 0;
let particles = [];
let flowScale = 0.004;   // noise sampling scale for the field
let mouseRepel = 0;      // strength of mouse repulsion (eases toward target)

const PARTICLE_COUNT = 420;

function setup() {
  createCanvas(700, 700);
  colorMode(HSB, 360, 100, 100, 100);
  strokeWeight(0.8);
  noFill();

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(spawnParticle());
  background(230, 15, 6);
}

function spawnParticle() {
  return {
    x:    random(width),
    y:    random(height),
    px:   0, py: 0,          // previous position (set on first update)
    hue:  random(160, 320),
    life: random(80, 260),   // frames until respawn
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN LOOP
// ─────────────────────────────────────────────────────────────────────────────

function draw() {
  // Fade trail: a semi-transparent rect instead of background()
  noStroke();
  fill(230, 15, 6, 6);
  rect(0, 0, width, height);

  t += 0.004;
  mouseRepel *= 0.96;   // repulsion decays after the mouse stops

  for (const p of particles) {
    p.px = p.x;
    p.py = p.y;

    // The field: noise angle, doubled so vectors can point any direction
    const a = noise(p.x * flowScale, p.y * flowScale, t) * TWO_PI * 2;
    p.x += cos(a) * 1.6;
    p.y += sin(a) * 1.6;

    // Mouse pushes nearby particles away while it's moving
    if (mouseRepel > 0.01) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const d2 = dx * dx + dy * dy;
      if (d2 < 120 * 120 && d2 > 1) {
        const f = (mouseRepel * 60) / d2;
        p.x += dx * f;
        p.y += dy * f;
      }
    }

    // Draw the segment travelled this frame
    const speedHue = (p.hue + t * 40) % 360;
    stroke(speedHue, 60, 95, 28);
    line(p.px, p.py, p.x, p.y);

    // Respawn when life runs out or the particle leaves the canvas
    if (--p.life <= 0 || p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) {
      Object.assign(p, spawnParticle());
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTION
//    Moving the mouse stirs the field — nearby particles scatter.
// ─────────────────────────────────────────────────────────────────────────────

function mouseMoved() {
  mouseRepel = 1;
}
