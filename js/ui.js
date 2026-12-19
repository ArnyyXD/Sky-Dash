/* Text on screen: score, title, game over panel. */
function txt(s, x, y, sz, fill) {
  ctx.font = sz + 'px "Archivo Black",Impact,sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = sz / 6; ctx.strokeStyle = '#1c2430'; ctx.lineJoin = 'round';
  ctx.strokeText(s, x, y); ctx.fillStyle = fill || '#fff'; ctx.fillText(s, x, y);
}

function drawHUD() {
  if (state === 'play' || state === 'crash') txt(score, W / 2, 84, 64);
  if (state === 'ready') {
    txt('Sky Dash', W / 2, 150, 70);
    txt('Tap, click or press Space to climb', W / 2, H * .45 + 110, 24);
    if (best) txt('Best ' + best, W / 2, H - 26, 22);
  }
  if (state === 'over') {
    ctx.globalAlpha = Math.min(1, (ct - 1.3) / .4 + .01);
    ctx.fillStyle = 'rgba(16,21,29,.62)'; ctx.fillRect(310, 130, 340, 250);
    txt('Crashed', W / 2, 200, 50, '#ff7a59'); txt('Score ' + score, W / 2, 262, 34);
    txt('Best ' + best, W / 2, 310, 26, '#ffd873'); txt('Tap to fly again', W / 2, 356, 20);
    ctx.globalAlpha = 1;
  }
}
