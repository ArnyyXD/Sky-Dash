/* Plane vs world. The plane is five circles; buildings use their real outline (see col()).
   Returns null, or an impact: {x, y, g:ground, w:wall, o:building, top:hit the top building}. */
function hit() {
  const c = Math.cos(pl.rot), s = Math.sin(pl.rot);
  for (const [a, b, r0] of CIR) {
    const r = r0 * kp, x = pl.x + (a * c - b * s) * kp, y = pl.y + (a * s + b * c) * kp;
    if (y + r >= GY) return { x, y: GY, g: 1 };
    for (const o of obs) for (const m of [-1, -.7, 0, .7, 1]) {
      const sx = x + m * r, ci = col(o, sx); if (!ci) continue;
      const e = Math.sqrt(r * r * (1 - m * m));
      if (y + e > ci[0]) { const w = y > ci[0]; return { x: w ? o.x : sx, y: w ? y : ci[0], w, o, top: 0 }; }
      if (y - e < ci[1]) { const w = y < ci[1]; return { x: w ? o.x : sx, y: w ? y : ci[1], w, o, top: 1 }; }
    }
  }
  return null;
}
