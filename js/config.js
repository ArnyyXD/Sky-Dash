/* ===== Tunable settings. Change numbers here to rebalance the game. ===== */

// Canvas / world (pixels)
const W = 960, H = 540;
const GY = 530;                 // "ground" line: touching it is a crash
const PX = 210;                 // plane's fixed x position

// Plane
const PWD = 114;                // drawn width of the plane
const SW = 420, SH = 132;       // plane image size (plane.png)
const kp = PWD / SW, PHD = SH * kp;
// Hit circles [x, y, radius] in plane-image pixels, relative to the image centre
const CIR = [[-172,-16,28],[-145,20,16],[-100,20,18],[-25,22,20],[45,29,24],[115,22,19],[172,24,17]];

// Physics (pixels and seconds)
const G  = 1550;                // gravity
const FL = -450;                // flap impulse (negative = up)
const VM = 650;                 // max falling speed

// Difficulty
const V    = 235;               // starting scroll speed
const ACC  = 10;                // speed added per successful crossing
const VMAX = 440;               // top scroll speed
const GAP  = 225;               // vertical gap between top and bottom building
const SPC  = 340;               // distance between building pairs at start speed
const BLD_W = 118;              // average building width

// Building image (building.png)
const IW = 300, IH = 1200;      // image size
const BT = 140;                 // image y of the main roof line
const BIN = 6;                  // width of one silhouette column in the image

// Helpers
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = (a, b) => a + Math.random() * (b - a);
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
