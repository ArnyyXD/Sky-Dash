/* Loads the images and pre-renders the soft particle sprites. */
const IM = {};      // IM.bg, IM.b (building), IM.pl (plane)
const SPR = {};     // particle sprites
let assetsReady = false;

function softSprite(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return c;
}

function makeSprites() {
  SPR.hot   = softSprite([[0,'rgba(255,255,230,1)'],[.4,'rgba(255,220,120,.85)'],[1,'rgba(255,160,40,0)']]);
  SPR.fire  = softSprite([[0,'rgba(255,200,80,.9)'],[.5,'rgba(255,110,20,.6)'],[1,'rgba(220,50,0,0)']]);
  SPR.red   = softSprite([[0,'rgba(200,60,10,.7)'],[1,'rgba(90,10,0,0)']]);
  SPR.smoke = softSprite([[0,'rgba(45,45,50,.85)'],[.6,'rgba(70,70,76,.5)'],[1,'rgba(90,90,96,0)']]);
  SPR.dust  = softSprite([[0,'rgba(205,190,165,.7)'],[1,'rgba(205,190,165,0)']]);
  SPR.white = softSprite([[0,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']]);
}

function loadAssets() {
  const files = [['bg','assets/images/background.png'],['b','assets/images/building.png'],['pl','assets/images/plane.png']];
  return Promise.all(files.map(([k, src]) => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = res; i.src = src; IM[k] = i;
  }))).then(() => { makeSprites(); assetsReady = true; });
}
