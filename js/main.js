/* Start-up: load images, cut the wreck pieces, reset, run. */
reset();
loadAssets().then(() => { initTris(); requestAnimationFrame(loop); });
