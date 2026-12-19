/* Tap / click / Space / Up / W to flap. M or the button mutes. */
function act() {
  if (!assetsReady) return;
  if (state === 'ready') { state = 'play'; snd('swoosh'); flap(); }
  else if (state === 'play') flap();
  else if (state === 'over' && performance.now() - overAt > 500) { reset(); state = 'ready'; snd('swoosh'); }
}

cv.addEventListener('pointerdown', e => { e.preventDefault(); act(); });
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); if (!e.repeat) act(); }
  else if (e.code === 'KeyM') toggleMute();
});
document.getElementById('m').onclick = toggleMute;
