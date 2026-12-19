/* Sound effects from assets/audio. Each play clones the element so sounds can overlap. */
const SFX = {};
const SFX_FILES = {
  wing: 'assets/audio/wing.mp3',
  point: 'assets/audio/point.wav',
  hit: 'assets/audio/hit.mp3',
  swoosh: 'assets/audio/swoosh.wav'
};
let muted = false;
Object.entries(SFX_FILES).forEach(([n, src]) => {
  const a = new Audio(src); a.preload = 'auto'; SFX[n] = a;
});

function snd(name, delaySec) {
  if (muted || !SFX[name]) return;
  const go = () => { const a = SFX[name].cloneNode(); a.play().catch(() => {}); };
  delaySec ? setTimeout(go, delaySec * 1000) : go();
}

function toggleMute() {
  muted = !muted;
  document.getElementById('m').textContent = 'Sound: ' + (muted ? 'off' : 'on');
}
