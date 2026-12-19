/* Particles: fire, sparks, smoke, dust, glass, shockwave ring, exhaust. */
function add(o) { P.push(Object.assign({ l: 0, vx: 0, vy: 0, g: 0, d: 0 }, o)); }

// Explosion at (x,y). wall = hit a building side, gr = hit the ground.
function boom(x, y, wall, gr) {
  for (let i = 0; i < 34; i++) add({ k:'f', x:x+R(-14,14), y:y+R(-14,14), vx:R(-1,1)*R(30,260)-(wall?60:0), vy:R(-1,1)*R(30,200)-40, g:-70, d:1.8, m:R(.5,1.3), r:R(24,52) });
  for (let i = 0; i < 50; i++) { const a = R(0, 6.28), s = R(150, 650); add({ k:'s', x, y, vx:Math.cos(a)*s-(wall?150:0), vy:Math.sin(a)*s-120, g:900, d:.6, m:R(.4,1.2) }); }
  for (let i = 0; i < 20; i++) add({ k:'m', x:x+R(-20,20), y:y+R(-20,20), vx:R(-60,60), vy:R(-90,-10), g:-30, d:.8, m:R(2.5,4.5), r:R(30,58) });
  for (let i = 0; i < 16; i++) add({ k:'d', x:x+R(-25,25), y:y+R(-25,25), vx:R(-120,120), vy:R(-110,30), d:1.2, m:R(1.4,2.4), r:R(30,60) });
  if (!gr) for (let i = 0; i < 34; i++) add({ k:'g', x, y:y+R(-40,40), vx:R(-260,120), vy:R(-300,60), g:900, d:.3, m:R(1.5,3), r:R(2,5), a:R(0,6), va:R(-12,12), c:i%3?'#9cc3e0':'#f2f8ff' });
  add({ k:'r', x, y, m:.4, r:10 });
}

function updateParticles(dt) {
  for (const p of P) {
    p.l += dt; p.vy += p.g * dt;
    const f = Math.exp(-p.d * dt); p.vx *= f; p.vy *= f;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'g') p.a += p.va * dt;
    if ((p.k === 's' || p.k === 'g') && p.y > GY) { p.y = GY; p.vy *= -.3; p.vx *= .6; }
  }
  P = P.filter(p => p.l < p.m);
  if (P.length > 650) P.splice(0, P.length - 650);
}

// addv=false: normal blending (smoke, dust, glass, exhaust). addv=true: additive glow (fire, sparks, ring).
function drawParticles(addv) {
  for (const p of P) {
    const q = p.l / p.m, al = 1 - q, k = p.k;
    if ((k === 'f' || k === 's' || k === 'r') !== addv) continue;
    if (k === 'f') { const r = p.r * (.8 + q * .8); ctx.globalAlpha = Math.min(1, al * 1.3); ctx.drawImage(q < .3 ? SPR.hot : q < .65 ? SPR.fire : SPR.red, p.x - r, p.y - r, r * 2, r * 2); }
    else if (k === 's') { ctx.globalAlpha = al; ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke(); }
    else if (k === 'r') { ctx.globalAlpha = al * .8; ctx.strokeStyle = '#ffe6be'; ctx.lineWidth = 2 + 6 * al; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + q * 190, 0, 6.28); ctx.stroke(); }
    else if (k === 'g') { ctx.globalAlpha = Math.min(1, al * 2); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); ctx.restore(); }
    else { const r = p.r * (1 + q * (k === 'm' ? 1.8 : k === 'd' ? 1.2 : 2)); ctx.globalAlpha = k === 'm' ? Math.min(1, al * 1.6) : k === 'w' ? al * .5 : al * .8; ctx.drawImage(k === 'm' ? SPR.smoke : k === 'd' ? SPR.dust : SPR.white, p.x - r, p.y - r, r * 2, r * 2); }
  }
  ctx.globalAlpha = 1;
}

// Bright flash at the impact point.
function drawFlash() {
  if (fl <= 0) return;
  const r = 300, g = ctx.createRadialGradient(ix, iy, 0, ix, iy, r);
  g.addColorStop(0, 'rgba(255,240,200,' + fl + ')'); g.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = g; ctx.fillRect(ix - r, iy - r, r * 2, r * 2);
}
