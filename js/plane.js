/* The plane: flap, flight physics, engine trail and drawing. */
function flap() { pl.vy = FL; snd('wing'); }

function updatePlane(dt) {
  if (state === 'ready') {                       // gentle hover on the start screen
    pl.y = H * .45 + Math.sin(t * 4.5) * 9; pl.rot = Math.sin(t * 4.5) * .07;
  } else if (state === 'play') {
    pl.vy = Math.min(pl.vy + G * dt, VM);
    pl.y += pl.vy * dt;
    const target = Math.max(-.45, Math.min(.95, pl.vy / 520));   // nose up when climbing, down when falling
    pl.rot += (target - pl.rot) * Math.min(1, dt * 9);
    if (pl.y < 26) { pl.y = 26; pl.vy = Math.max(pl.vy, 0); }     // soft ceiling
    trT -= dt;
    if (trT <= 0) {                                              // engine contrail puffs
      trT = .055;
      const c = Math.cos(pl.rot), s = Math.sin(pl.rot);
      add({ k:'w', x: pl.x - 16 * c - 9 * s, y: pl.y - 16 * s + 9 * c, vx: -spd * .95, m: .9, r: R(5, 9) });
    }
  }
}

function drawPlane() {
  ctx.save(); ctx.translate(pl.x, pl.y); ctx.rotate(pl.rot);
  ctx.drawImage(IM.pl, -PWD / 2, -PHD / 2, PWD, PHD);
  ctx.restore();
}
