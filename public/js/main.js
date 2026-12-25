/* Starts the game and runs the picture loop. */
{
  const cv = $('#space'), c = cv.getContext('2d', { alpha: false }), fx = $('#fx'); let W = 0, H = 0, last = 0, liveT = 0, q = 1, slow = 0, n = 0;
  function resize() {
    W = innerWidth; H = innerHeight; const area = W * H, d = Math.min(devicePixelRatio || 1, area > 1.6e6 ? 1.25 : 2) * q; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); fx.width = W; fx.height = H;
    clearTimeout(resize.t); resize.t = setTimeout(() => { if (UI.name === 'map' && !UI.layers.length) mapScreen(mapGal); else if (UI.name === 'maker') { const s = $('.show .pic'); if (s) s.style.maxHeight = '100%'; } }, 250);
  }
  function frame(now) {
    requestAnimationFrame(frame); const t = now / 1000, dt = Math.min(.05, t - last || .016); last = t; Pads.poll(dt);
    /* on slower tablets, draw a little softer so flying stays smooth */
    if (UI.name === 'fly' && !UI.layers.length && !document.hidden) { n++; slow += dt; if (n === 90) { if (slow / n > .026 && q > .5) { q = Math.max(.5, q * .75); resize(); } n = slow = 0; } } if (UI.scene) UI.scene.draw(c, W, H, t, dt); FX.draw(dt); if (t - liveT > .033) { liveT = t; paintLive(t); }
  }
  addEventListener('resize', resize); resize(); loadAll(); Voice.init(); Pads.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'; Pads.mode = 'touch'; document.body.dataset.input = 'touch';
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Voice.stop(); if (P) save(); if (Flight.on) Flight.pause(); } else if (Snd.ctx) Snd.start(); });
  addEventListener('pagehide', () => { if (P) { P.savedAt = Date.now(); Store.all[P.id] = P; saveLocal(); } });
  titleScreen(); requestAnimationFrame(frame);
  /* keep a copy of the game on the device, so it opens with no internet */
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
