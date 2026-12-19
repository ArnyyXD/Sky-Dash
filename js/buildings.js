/* Building obstacles: spawning, scoring, silhouette lookup and drawing. */

// Silhouette of building o at screen x: [top surface of the bottom building, lower edge of the top building].
// PROF (data.js) holds the roof height of each 6px image column, so the antenna, rooftop unit and penthouse are solid.
function col(o, x) {
  const k = o.k, j = Math.floor((x - o.x) / (BIN * k));
  if (j < 0 || j >= NB) return null;
  const d = (PROF[o.f ? NB - 1 - j : j] - BT) * k;
  return [o.gy + GAP / 2 + d, o.gy - GAP / 2 - d];
}

// Is the point inside any building? (used by wreck pieces)
function solid(x, y) {
  for (const o of obs) { const c = col(o, x); if (c && (y > c[0] || y < c[1])) return true; }
  return false;
}

function updateBuildings(dt) {
  for (const o of obs) o.x -= spd * dt;          // the world scrolls left
  if (state !== 'play') return;
  const gapX = SPC + (spd - V) * .6;             // pairs spread out a little as speed rises
  if (!obs.length || obs[obs.length - 1].x <= W - gapX)
    obs.push({ id: oid++, x: W + 10, gy: R(GAP / 2 + 82, GY - GAP / 2 - 82), k: R(.9, 1.12) * BLD_W / IW, f: Math.random() < .5, p: 0 });
  for (const o of obs) if (!o.p && o.x + IW * o.k < PX - 34) { o.p = 1; score++; snd('point'); }
  obs = obs.filter(o => o.x > -200);
}

function drawBuilding(o) {
  const k = o.k, w = IW * k, h = IH * k, rB = o.gy + GAP / 2, rT = o.gy - GAP / 2;
  const ox = o.f ? o.x + w : o.x, sx = o.f ? -1 : 1;
  ctx.save(); ctx.translate(ox, rB - BT * k); ctx.scale(sx, 1); ctx.drawImage(IM.b, 0, 0, w, h); ctx.restore();   // bottom
  ctx.save(); ctx.translate(ox, rT + BT * k); ctx.scale(sx, -1); ctx.drawImage(IM.b, 0, 0, w, h); ctx.restore();  // top (upside down)
  if (o.sc) drawScorch(o, w, rB, rT);
}

// Burn mark + glow where the plane hit this building.
function drawScorch(o, w, rB, rT) {
  const c = o.sc;
  ctx.save(); ctx.beginPath();
  if (c.top) ctx.rect(o.x, -10, w, rT + 10); else ctx.rect(o.x, rB, w, GY - rB);
  ctx.clip();
  let g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 80);
  g.addColorStop(0, 'rgba(8,5,3,.85)'); g.addColorStop(1, 'rgba(8,5,3,0)');
  ctx.fillStyle = g; ctx.fillRect(c.x - 80, c.y - 80, 160, 160);
  const a = Math.max(0, 1 - ct / 2);
  if (a > 0) {
    ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 110);
    g.addColorStop(0, 'rgba(255,150,50,' + a * .6 + ')'); g.addColorStop(1, 'rgba(255,100,20,0)');
    ctx.fillStyle = g; ctx.fillRect(c.x - 110, c.y - 110, 220, 220);
  }
  ctx.restore();
}

function drawBuildings() { for (const o of obs) drawBuilding(o); }
