/* Game state, the state machine (ready -> play -> crash -> over) and the main update / draw. */
let state = 'ready';
let pl, obs, P, S;                       // plane, buildings, particles, wreck pieces
let score = 0, best = 0, oid = 0;
let t = 0, bgx = 0, spd = 0, decay = 3;  // clock, background scroll, world speed, slow-down rate after a crash
let ct = 0, overAt = 0, trT = 0;         // crash clock, time game over began, exhaust timer
let sh = 0, fl = 0, zp = 0, ix = 0, iy = 0;   // shake, flash, zoom punch, impact point
try { best = +localStorage.getItem('skydash-best') || 0; } catch (e) {}

function reset() {
  pl = { x: PX, y: H * .45, vy: 0, rot: 0 };
  obs = []; P = []; S = [];
  score = 0; sh = 0; fl = 0; zp = 0; spd = 0; bgx = 0;
  if (typeof clim !== 'undefined') clim = 0;
}

function update(dr) {
  dr = Math.min(dr, .05); t += dr;
  // Crash timeline: brief freeze on impact, then slow motion easing back to normal speed.
  let ts = 1;
  if (state === 'crash' || state === 'over') { ct += dr; ts = ct < .07 ? 0 : Math.min(1, .28 + (ct - .07) * .8); }
  const dt = dr * ts;

  // World speed: rises with every crossing, drops to a stop after a crash.
  if (state === 'play') spd = Math.min(V + score * ACC, VMAX);
  else if (state === 'crash' || state === 'over') spd *= Math.exp(-dt * decay);
  else spd = 0;
  bgx += (state === 'ready' ? 16 * dr : spd * dt * .12);

  updateBackground(dt);
  updatePlane(dt);
  updateBuildings(dt);
  if (state === 'play') { const h = hit(); if (h) crash(h); }
  else if (state === 'crash' && ct > 1.3) {
    state = 'over'; overAt = performance.now();
    if (score > best) { best = score; try { localStorage.setItem('skydash-best', best); } catch (e) {} }
  }
  updateWreck(dt);
  updateParticles(dt);
  sh *= Math.exp(-dr * 5); fl = Math.max(0, fl - dr * 3.2); zp *= Math.exp(-dr * 6);
}

function draw() {
  ctx.save();
  if (zp > .01) { const z = 1 + .045 * zp; ctx.translate(ix, iy); ctx.scale(z, z); ctx.translate(-ix, -iy); }
  if (sh > .3) ctx.translate(R(-sh, sh), R(-sh, sh));
  drawBG();
  drawBuildings();
  drawFog();
  if (state === 'play' || state === 'ready') drawPlane();
  drawWreck();
  drawParticles(false);
  ctx.globalCompositeOperation = 'lighter';
  drawParticles(true);
  drawFlash();
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
  drawHUD();
}

let last = 0;
function loop(now) {
  const d = last ? (now - last) / 1000 : 0; last = now;
  update(d); draw();
  requestAnimationFrame(loop);
}
