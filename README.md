# Sky Dash

A vanilla HTML5 Canvas arcade flight game with realistic airliner and skyscraper art, triangle-shatter crash physics, and a speed-reactive dynamic sky and climate system. Fly a commercial airliner between modern skyscrapers while the world speeds up and the climate evolves.

## Run it
Double-click `index.html`. No install or server needed.
(Optional: `python -m http.server` in this folder, then open http://localhost:8000)

Controls: Space / Up / W / click / tap to climb. M mutes.

## Folder map
```
index.html              page + script order
css/style.css           page styling
assets/images/          background.png, building.png, plane.png
assets/audio/           wing.mp3, hit.mp3, point.wav, swoosh.wav
js/
  config.js             ALL tunable numbers (speed, gap, gravity, sizes, hitbox)
  data.js               generated: building outline + plane mask (do not edit)
  assets.js             image loading + soft particle sprites
  audio.js              sound effects + mute
  background.js         dynamic climate sky, morphing clouds, weather, skyline + haze
  buildings.js          spawning, scoring, outline lookup, drawing, scorch marks
  plane.js              flap, flight physics, contrail, drawing
  collision.js          plane vs buildings / ground
  crash.js              the crash moment (sound, flash, shake, explosion, wreck)
  effects/particles.js  fire, sparks, smoke, dust, glass, shockwave
  effects/wreck.js      plane breaks into pieces that fall, bounce and burn
  ui.js                 score, title, game over panel
  input.js              keyboard / pointer / mute
  game.js               state machine (ready > play > crash > over), update + draw loop
  main.js               start-up
```

## Common tweaks (js/config.js)
| Want | Change |
|---|---|
| Bigger / smaller gap | `GAP` |
| Faster start / top speed | `V`, `VMAX` |
| Speeds up quicker | `ACC` |
| Floatier / heavier plane | `G`, `FL` |
| More forgiving hitbox | radii in `CIR` |

Crash feel (freeze, slow motion, shake) is in `game.js` (`update`) and `crash.js`.

## Swapping art
Replace the files in `assets/images/`. If the building or plane image has a different size or roof shape, update the sizes in `config.js` and regenerate `data.js` (outline + mask).
Sound effects are from the original Flappy-bird-python project.
