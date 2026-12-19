/* The crash moment: sound, flash, shake, zoom punch, explosion and wreck. */
function crash(h) {
  state = 'crash'; ct = 0;
  decay = h.g ? 3.2 : 45;             // ground: world skids to a stop. building: stops at once
  ix = h.x; iy = h.y;
  zp = 1; sh = RM ? 0 : 22; fl = 1;
  snd('hit');
  if (h.o) h.o.sc = { x: ix, y: iy, top: h.top };   // scorch mark on the building
  boom(ix, iy, !!h.w, !!h.g);
  spawnWreck(h);
}
