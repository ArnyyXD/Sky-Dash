/* The plane breaks into pieces cut from its own image. Pieces fall, bounce, burn and settle. */
const TRI = [];

// Alpha test using the pre-computed mask in data.js (works from file:// too).
function onPlane(a, b) {
  const i = Math.min(MASK_W - 1, Math.max(0, Math.floor(a / SW * MASK_W)));
  const j = Math.min(MASK_H - 1, Math.max(0, Math.floor(b / SH * MASK_H)));
  return PLANE_MASK[j][i] === '1';
}

// Cut the plane image into irregular triangles (a jittered 5x2 grid).
function initTris() {
  const C = 5, Rw = 2, v = [];
  for (let j = 0; j <= Rw; j++) { v[j] = []; for (let i = 0; i <= C; i++)
    v[j][i] = [i * SW / C + ((i > 0 && i < C) ? R(-.3, .3) * SW / C : 0), j * SH / Rw + ((j > 0 && j < Rw) ? R(-.3, .3) * SH / Rw : 0)]; }
  for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) {
    const a = v[j][i], b = v[j][i + 1], e = v[j + 1][i + 1], f = v[j + 1][i];
    for (const p of [[a, b, e], [a, e, f]]) {
      const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
      if (onPlane(cx, cy) || p.some(q => onPlane(q[0], q[1]))) TRI.push({ p, cx, cy });
    }
  }
}

// Launch the pieces from the impact point (ix, iy).
function spawnWreck(h) {
  const c = Math.cos(pl.rot), s = Math.sin(pl.rot);
  for (const T of TRI) {
    const lx = (T.cx - SW / 2) * kp, ly = (T.cy - SH / 2) * kp;
    const x = pl.x + lx * c - ly * s, y = pl.y + lx * s + ly * c;
    const dx = x - ix, dy = y - iy, L = Math.hypot(dx, dy) || 1, o = R(60, 260);
    let vx = dx / L * o, vy = dy / L * o;
    if (h.g) { vx += R(-40, 200); vy -= R(150, 380); }          // ground: bounce up and skid forward
    else if (h.w) { vx -= R(40, 240); vy -= R(60, 260); }       // wall: thrown back
    else { vx += R(-80, 150); vy -= R(80, 360); }               // roof: bounce up
    S.push({ T, x, y, vx, vy, a: pl.rot, va: R(-9, 9), age: 0, bn: Math.random() < .6 ? R(2, 3.6) : 0 });
  }
}

function updateWreck(dt) {
  for (const s of S) {
    s.age += dt; s.vy += 1100 * dt;
    const px = s.x, py = s.y;
    s.x += s.vx * dt; if (solid(s.x, s.y)) { s.x = px; s.vx *= -.35; }
    s.y += s.vy * dt; if (solid(s.x, s.y)) { s.y = py; s.vy *= -.25; s.vx *= .7; s.va *= .5; }
    if (s.y > GY - 5) { s.y = GY - 5; s.vy *= -.3; s.vx *= .65; s.va *= .55; if (Math.abs(s.vy) < 40) s.vy = 0; const f = Math.exp(-dt * 3); s.vx *= f; s.va *= f; }
    s.a += s.va * dt;
    if (s.age < s.bn) {                                          // burning pieces smoke, then flame out
      if (Math.random() < dt * 8) add({ k:'m', x:s.x, y:s.y, vx:R(-12,12)-spd*.5, vy:-35, g:-12, m:R(1.4,2.4), r:R(10,20) });
      if (s.age < 1.4 && Math.random() < dt * 11) add({ k:'f', x:s.x, y:s.y, vx:R(-15,15), vy:-30, g:-60, d:1, m:.4, r:R(12,22) });
    }
  }
}

function drawWreck() {
  for (const s of S) {
    const T = s.T;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.scale(kp, kp);
    ctx.beginPath(); T.p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0] - T.cx, q[1] - T.cy)); ctx.closePath();
    ctx.clip(); ctx.drawImage(IM.pl, -T.cx, -T.cy);
    ctx.fillStyle = 'rgba(22,12,6,' + Math.min(.62, s.age * .45) + ')'; ctx.fill();   // scorching
    ctx.restore();
  }
}
