/* Dynamic realistic sky, morphing volumetric clouds, climate weather, and parallax city skyline. */

const CLIMATES = [
  { // 0: Clear Crisp Day
    top: [26, 98, 184], mid: [78, 154, 224], hor: [195, 226, 248],
    cLit: [255, 255, 255], cShd: [152, 178, 206],
    skyTint: [210, 232, 248, 0.08],
    sunA: 0.48, sunY: 0.18, sunCol: [255, 246, 214],
    starA: 0, rain: 0, stretchX: 1.0, stretchY: 1.02, puff: 1.0
  },
  { // 1: Golden Afternoon
    top: [42, 88, 156], mid: [188, 128, 108], hor: [246, 194, 122],
    cLit: [255, 232, 196], cShd: [136, 114, 136],
    skyTint: [245, 180, 110, 0.24],
    sunA: 0.60, sunY: 0.44, sunCol: [255, 204, 122],
    starA: 0, rain: 0, stretchX: 1.42, stretchY: 0.72, puff: 0.85
  },
  { // 2: Crimson Sunset
    top: [28, 34, 76], mid: [132, 66, 104], hor: [228, 108, 82],
    cLit: [248, 156, 132], cShd: [76, 58, 92],
    skyTint: [180, 74, 78, 0.38],
    sunA: 0.45, sunY: 0.68, sunCol: [255, 122, 74],
    starA: 0.12, rain: 0.08, stretchX: 1.92, stretchY: 0.48, puff: 0.68
  },
  { // 3: Stormfront Squall
    top: [20, 30, 44], mid: [44, 64, 88], hor: [92, 114, 134],
    cLit: [138, 156, 176], cShd: [38, 50, 66],
    skyTint: [34, 48, 68, 0.56],
    sunA: 0, sunY: 0.75, sunCol: [180, 195, 210],
    starA: 0, rain: 1.0, stretchX: 2.25, stretchY: 0.54, puff: 0.92
  },
  { // 4: Starry Midnight
    top: [8, 14, 30], mid: [18, 36, 68], hor: [46, 74, 114],
    cLit: [88, 114, 152], cShd: [20, 32, 54],
    skyTint: [14, 24, 48, 0.68],
    sunA: 0, sunY: 0.22, sunCol: [200, 220, 255],
    starA: 0.95, rain: 0, stretchX: 2.45, stretchY: 0.38, puff: 0.52
  }
];

const STARS = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 197 + 43) % 950) + 5,
  y: ((i * 131 + 19) % 240) + 10,
  r: 0.6 + (i % 3) * 0.45,
  ph: i * 1.37
}));

const CLOUDS = Array.from({ length: 11 }, (_, i) => {
  const depth = i < 5 ? 0.35 : 0.72;
  const lobes = [];
  const count = 7;
  for (let k = 0; k < count; k++) {
    const f = k / (count - 1) - 0.5;
    const arch = 1 - f * f * 2.4;
    lobes.push({
      dx: f * 1.55 + Math.sin(i * 3.1 + k * 2.2) * 0.12,
      dy: -arch * 0.34 + Math.cos(i * 1.7 + k * 1.9) * 0.08,
      r: 0.46 + arch * 0.42 + (k % 2) * 0.08
    });
  }
  return {
    x: (i / 11) * (W + 320) - 160,
    y: (depth < 0.5 ? 55 : 105) + ((i * 73) % 145),
    baseW: (depth < 0.5 ? 110 : 145) + (i % 3) * 26,
    baseH: (depth < 0.5 ? 42 : 58) + (i % 2) * 12,
    depth,
    lobes
  };
});

const RAIN = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137) % W,
  y: (i * 89) % GY,
  l: 12 + (i % 4) * 5,
  v: 460 + (i % 5) * 55
}));

let clim = 0, bolt = 0, nextBolt = 4;
let cloudLitC, cloudShdC, skyBuf, lastBakeKey = '';

function mix(a, b, t) { return a + (b - a) * t; }
function mixRGB(a, b, t) { return [Math.round(mix(a[0], b[0], t)), Math.round(mix(a[1], b[1], t)), Math.round(mix(a[2], b[2], t))]; }
function rgb(c, a) { return a === undefined ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

function getTheme() {
  const n = CLIMATES.length;
  const wrapped = ((clim % n) + n) % n;
  const i0 = Math.floor(wrapped), i1 = (i0 + 1) % n, f = wrapped - i0;
  const s = f * f * (3 - 2 * f);
  const A = CLIMATES[i0], B = CLIMATES[i1];
  return {
    top: mixRGB(A.top, B.top, s),
    mid: mixRGB(A.mid, B.mid, s),
    hor: mixRGB(A.hor, B.hor, s),
    cLit: mixRGB(A.cLit, B.cLit, s),
    cShd: mixRGB(A.cShd, B.cShd, s),
    skyTint: [Math.round(mix(A.skyTint[0], B.skyTint[0], s)), Math.round(mix(A.skyTint[1], B.skyTint[1], s)), Math.round(mix(A.skyTint[2], B.skyTint[2], s)), mix(A.skyTint[3], B.skyTint[3], s)],
    sunA: mix(A.sunA, B.sunA, s),
    sunY: mix(A.sunY, B.sunY, s),
    sunCol: mixRGB(A.sunCol, B.sunCol, s),
    starA: mix(A.starA, B.starA, s),
    rain: mix(A.rain, B.rain, s),
    stretchX: mix(A.stretchX, B.stretchX, s),
    stretchY: mix(A.stretchY, B.stretchY, s),
    puff: mix(A.puff, B.puff, s)
  };
}

function makePuffCanvas(col, alphaPeak) {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 2, 48, 48, 48);
  g.addColorStop(0, rgb(col, alphaPeak));
  g.addColorStop(0.45, rgb(col, alphaPeak * 0.72));
  g.addColorStop(0.78, rgb(col, alphaPeak * 0.22));
  g.addColorStop(1, rgb(col, 0));
  x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  return c;
}

function syncBackgroundCaches(th) {
  const key = `${th.cLit.join(',')}|${th.cShd.join(',')}|${th.skyTint.slice(0, 3).join(',')},${th.skyTint[3].toFixed(2)}`;
  if (key === lastBakeKey && skyBuf) return;
  lastBakeKey = key;

  cloudLitC = makePuffCanvas(th.cLit, 0.92);
  cloudShdC = makePuffCanvas(th.cShd, 0.85);

  if (!skyBuf) { skyBuf = document.createElement('canvas'); skyBuf.width = W; skyBuf.height = H; }
  if (IM.bg && IM.bg.complete && IM.bg.naturalWidth > 0) {
    const sx = skyBuf.getContext('2d');
    sx.clearRect(0, 0, W, H);
    sx.globalCompositeOperation = 'source-over';
    sx.drawImage(IM.bg, 0, 0, W, H);
    sx.globalCompositeOperation = 'source-atop';
    sx.fillStyle = rgb(th.skyTint, th.skyTint[3]);
    sx.fillRect(0, 0, W, H);
    sx.globalCompositeOperation = 'source-over';
  }
}

function updateBackground(dt) {
  const speedNorm = state === 'ready' ? 0 : Math.max(0, Math.min(1, (spd - V) / (VMAX - V)));
  // Speed raises climate from Day (0) -> Golden (1) -> Sunset (2) -> Storm (3);
  // ongoing skyline loops & extra score continue cycling smoothly into Night (4) and back to Day (0).
  const loopAdvance = state === 'play' ? Math.max(0, (bgx - 900) / (W * 1.4)) + Math.max(0, score - 20) * 0.14 : 0;
  const target = state === 'ready' ? 0 : speedNorm * 2.85 + loopAdvance;
  if (state === 'play') clim += (target - clim) * Math.min(1, dt * 1.4);
  else if (state === 'ready') clim = 0;

  const th = getTheme();
  const driftBase = state === 'ready' ? 10 : (spd * 0.14 + 14);
  for (const c of CLOUDS) {
    c.x -= driftBase * c.depth * dt;
    const span = c.baseW * th.stretchX * 2.2;
    if (c.x < -span) c.x = W + span * 0.65;
  }

  if (th.rain > 0.05) {
    const wind = spd * 0.45 + 90;
    for (const r of RAIN) {
      r.x -= wind * dt;
      r.y += r.v * dt;
      if (r.y > GY) { r.y -= GY; r.x = (r.x + W * 2) % W; }
      if (r.x < 0) r.x += W;
    }
    if (!RM) {
      nextBolt -= dt * th.rain;
      if (nextBolt <= 0) { bolt = 0.55; nextBolt = R(3.2, 7.5); }
    }
  }
  bolt = Math.max(0, bolt - dt * 3.5);
}

function drawBG() {
  const th = getTheme();
  syncBackgroundCaches(th);

  // 1. Sky gradient
  const sg = ctx.createLinearGradient(0, 0, 0, GY);
  sg.addColorStop(0, rgb(th.top));
  sg.addColorStop(0.55, rgb(th.mid));
  sg.addColorStop(1, rgb(th.hor));
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // 2. Stars & moon glow at night/dusk
  if (th.starA > 0.02) {
    for (const st of STARS) {
      const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + st.ph);
      ctx.fillStyle = `rgba(235,244,255,${(th.starA * tw * 0.85).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.28); ctx.fill();
    }
    const mx = W * 0.78, my = H * 0.18;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 90);
    mg.addColorStop(0, `rgba(220,234,255,${th.starA * 0.45})`);
    mg.addColorStop(0.25, `rgba(180,205,245,${th.starA * 0.16})`);
    mg.addColorStop(1, 'rgba(180,205,245,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - 90, my - 90, 180, 180);
  }

  // 3. Atmospheric sun glow
  if (th.sunA > 0.02) {
    const sx = W * 0.76, sy = H * th.sunY;
    const rg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 230);
    rg.addColorStop(0, rgb(th.sunCol, th.sunA));
    rg.addColorStop(0.22, rgb(th.sunCol, th.sunA * 0.42));
    rg.addColorStop(1, rgb(th.sunCol, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(sx - 230, Math.max(0, sy - 230), 460, 460);
  }

  // Subtle storm sheet lightning
  if (bolt > 0.01) {
    ctx.fillStyle = `rgba(215,230,255,${(bolt * 0.28).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H * 0.65);
  }

  // 4. Morphing realistic volumetric clouds (far layer then near layer)
  const speedNorm = state === 'ready' ? 0 : Math.max(0, Math.min(1, (spd - V) / (VMAX - V)));
  const windStretch = 1 + speedNorm * 0.28;
  for (const pass of [0, 1]) {
    for (const c of CLOUDS) {
      if ((c.depth > 0.5 ? 1 : 0) !== pass) continue;
      const cw = c.baseW * th.stretchX * windStretch;
      const ch = c.baseH * th.stretchY;
      ctx.globalAlpha = c.depth < 0.5 ? 0.68 : 0.9;
      for (const lb of c.lobes) {
        const px = c.x + lb.dx * cw * 0.52;
        const py = c.y + lb.dy * ch * 0.72;
        const rx = lb.r * cw * 0.46;
        const ry = lb.r * ch * (0.58 + th.puff * 0.34);
        ctx.drawImage(cloudShdC, px - rx, py - ry + ch * 0.18, rx * 2, ry * 2);
      }
      for (const lb of c.lobes) {
        const px = c.x + lb.dx * cw * 0.52;
        const py = c.y + lb.dy * ch * 0.72;
        const rx = lb.r * cw * 0.44;
        const ry = lb.r * ch * (0.55 + th.puff * 0.32);
        ctx.drawImage(cloudLitC, px - rx, py - ry - ch * 0.06, rx * 2, ry * 2);
      }
    }
  }
  ctx.globalAlpha = 1;

  // 5. Distant realistic city skyline (mirrored seamless tiles)
  const off = bgx % (2 * W);
  for (let k = 0; k < 3; k++) {
    const x = k * W - off;
    if (x > W || x + W < 0) continue;
    ctx.save();
    if (k % 2) { ctx.translate(x + W, 0); ctx.scale(-1, 1); ctx.drawImage(skyBuf, 0, 0, W, H); }
    else ctx.drawImage(skyBuf, x, 0, W, H);
    ctx.restore();
  }

  // 6. Storm rain streaks
  if (th.rain > 0.05) {
    const count = Math.floor(RAIN.length * th.rain);
    const slant = -(spd * 0.45 + 90) * 0.032;
    ctx.strokeStyle = `rgba(205,222,240,${(0.28 * th.rain).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const r = RAIN[i];
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + slant, r.y + r.l);
    }
    ctx.stroke();
  }
}

// Light haze at the bottom matched to the current climate's horizon color.
function drawFog() {
  const th = getTheme();
  const g = ctx.createLinearGradient(0, GY - 76, 0, H);
  g.addColorStop(0, rgb(th.hor, 0));
  g.addColorStop(0.82, rgb(th.hor, 0.45));
  g.addColorStop(1, rgb(th.hor, 0.72));
  ctx.fillStyle = g;
  ctx.fillRect(0, GY - 76, W, H - (GY - 76));
}
