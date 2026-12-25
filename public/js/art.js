/* All drawing. Everything is drawn with canvas shapes, so there are no image files.
   Each draw function works around (0,0) at size 1, and callers scale it. */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function seeded(n) { let s = (n * 9301 + 49297) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h1, h2, t) { const a = hexRgb(h1), b = hexRgb(h2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }
const dark = (h, t = .25) => mix(h, '#2b1038', t);
const light = (h, t = .3) => mix(h, '#ffffff', t);
const RAIN = ['#ff5f6d', '#ff9f45', '#ffd23f', '#5fd98a', '#3ec6ff', '#a66bff'];

/* ---------- small shape helpers ---------- */
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }
function rrect(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } }
function poly(c, pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
function line(c, col, w, fn) { c.beginPath(); fn(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function edge(c, col, w = .05) { c.strokeStyle = dark(col, .42); c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
function starPath(c, x, y, r, n = 5, inner = .5, rot = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
function star(c, x, y, r, fill, inner = .5) { starPath(c, x, y, r, 5, inner); c.fillStyle = fill; c.fill(); c.strokeStyle = fill; c.lineWidth = r * .22; c.lineJoin = 'round'; c.stroke(); }
function heart(c, x, y, r, fill) { c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .8, y - r * 1.15, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.15, x + r * 1.5, y - r * .1, x, y + r * .9); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
function flower(c, x, y, r, col, mid = '#ffd23f') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; circ(c, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .45, col); } circ(c, x, y, r * .36, mid); }
function bowShape(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(d * .3, -.6, d * 1, -.6, d * .95, 0); c.bezierCurveTo(d * 1, .6, d * .3, .5, 0, 0); c.fillStyle = col; c.fill(); edge(c, col, .1); }
  circ(c, 0, 0, .22, light(col, .25)); edge(c, col, .1); c.restore();
}
function crownShape(c, x, y, s, col = '#ffc93c') {
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-.8, .4], [-.95, -.5], [-.42, -.05], [0, -.75], [.42, -.05], [.95, -.5], [.8, .4]], col); edge(c, col, .1);
  circ(c, 0, .12, .14, '#ff5fa8'); circ(c, -.45, .16, .1, '#3ec6ff'); circ(c, .45, .16, .1, '#5fe0b5'); c.restore();
}

/* ---------- gems, coins, rocks ---------- */
function drawGem(c, kind, s = 1) {
  const g = GEMS[kind]; c.save(); c.scale(s, s);
  if (kind === 'rock') {
    c.beginPath(); c.moveTo(-.8, .1); c.bezierCurveTo(-.9, -.6, -.3, -.85, .15, -.75); c.bezierCurveTo(.75, -.7, .95, -.1, .8, .35); c.bezierCurveTo(.6, .85, -.1, .8, -.45, .7); c.bezierCurveTo(-.75, .6, -.8, .4, -.8, .1); c.closePath();
    c.fillStyle = g.c; c.fill(); edge(c, g.d, .1);
    circ(c, -.25, -.2, .2, g.d); circ(c, .35, .15, .26, g.d); circ(c, -.2, .4, .12, g.d);
    ell(c, .1, -.52, .26, .09, g.l, .1);
  } else {
    const o = [[-.55, -.7], [.55, -.7], [.95, -.18], [0, .9], [-.95, -.18]];
    poly(c, o, g.c);
    poly(c, [[-.55, -.7], [-.95, -.18], [-.38, -.18]], light(g.c, .35));
    poly(c, [[-.55, -.7], [0, -.7], [-.38, -.18]], g.l);
    poly(c, [[0, -.7], [.38, -.18], [-.38, -.18]], light(g.c, .5));
    poly(c, [[.55, -.7], [.95, -.18], [.38, -.18]], mix(g.c, g.d, .35));
    poly(c, [[-.38, -.18], [.38, -.18], [0, .9]], light(g.c, .18));
    poly(c, [[.38, -.18], [.95, -.18], [0, .9]], mix(g.c, g.d, .55));
    poly(c, o); c.strokeStyle = g.d; c.lineWidth = .11; c.lineJoin = 'round'; c.stroke();
    star(c, -.35, -.42, .11, '#ffffff', .35);
  }
  c.restore();
}
function drawCoin(c, s = 1, ten = false) {
  c.save(); c.scale(s, s);
  if (ten) {
    for (let i = 4; i >= 0; i--) { const y = .62 - i * .26; ell(c, 0, y + .12, .85, .3, '#c77f00'); ell(c, 0, y, .85, .3, '#ffd23f'); c.strokeStyle = '#9a5f00'; c.lineWidth = .06; c.stroke(); }
    ell(c, 0, -.42, .6, .19, '#ffe58a');
  } else { circ(c, 0, .07, .88, '#c77f00'); circ(c, 0, 0, .86, '#ffd23f'); c.strokeStyle = '#9a5f00'; c.lineWidth = .08; c.stroke(); circ(c, 0, 0, .64, '#ffe27a'); star(c, 0, .02, .34, '#f0a400'); ell(c, -.35, -.45, .2, .09, '#fffbe0', -.7); }
  c.restore();
}

/* ---------- faces ---------- */
function cuteEyes(c, x, y, gap, r, o = {}) {
  const blink = o.blink ? .1 : 1, col = o.col || '#2b1038';
  for (const d of [-1, 1]) {
    const ex = x + d * gap;
    if (o.sleepy) { line(c, col, r * .35, q => q.arc(ex, y - r * .2, r * .8, .15 * Math.PI, .85 * Math.PI)); continue; }
    if (o.happy) { line(c, col, r * .4, q => q.arc(ex, y + r * .3, r * .75, 1.1 * Math.PI, 1.9 * Math.PI)); continue; }
    if (o.white) ell(c, ex, y, r * 1.35, r * 1.45 * blink, '#ffffff');
    ell(c, ex, y, r, r * 1.12 * blink, col);
    if (!o.blink) { circ(c, ex - r * .32, y - r * .4, r * .4, '#ffffff'); circ(c, ex + r * .34, y + r * .35, r * .2, 'rgba(255,255,255,.75)'); }
  }
}
function mouth(c, x, y, r, o = {}) {
  if (o.sad) return line(c, '#2b1038', r * .3, q => q.arc(x, y + r * .8, r * .8, 1.2 * Math.PI, 1.8 * Math.PI));
  if (o.talk > .15) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * (.7 + 1.9 * o.talk), x + r, y); c.quadraticCurveTo(x, y + r * .25, x - r, y); c.fillStyle = '#7a1b3f'; c.fill(); ell(c, x, y + r * (.35 + .6 * o.talk), r * .42, r * .25 * o.talk + .001, '#ff7a94'); }
  else line(c, '#2b1038', r * .32, q => q.arc(x, y - r * .4, r * .9, .2 * Math.PI, .8 * Math.PI));
}
const cheeks = (c, y, gap, r, col = 'rgba(255,90,140,.42)') => { ell(c, -gap, y, r, r * .65, col); ell(c, gap, y, r, r * .65, col); };

/* ---------- creatures ----------
   k = {b body, a colour, t tummy, e ears, x extra}, o = {t time, talk 0..1, blink, wave, sad} */
function drawCritter(c, k, s = 1, o = {}) {
  const t = o.t || 0, A = k.a, T = k.t, ed = dark(A, .35);
  const blink = o.blink !== undefined ? o.blink : (t % 3.7) < .13;
  const sq = 1 + Math.sin(t * 3) * .025;
  c.save(); c.scale(s, s); c.translate(0, .9); c.scale(1 / sq, sq); c.translate(0, -.9);
  let top = -.72, half = .8, faceY = -.12;           /* where ears and the face go */
  if (k.b === 'tall') { top = -.95; half = .58; faceY = -.32; }
  if (k.b === 'egg') { top = -.88; half = .66; faceY = -.3; }
  if (k.b === 'octo') { top = -.85; half = .7; faceY = -.2; }
  if (k.b === 'drop') { top = -.9; half = .55; faceY = 0; }
  if (k.b === 'square') { top = -.7; half = .72; faceY = -.15; }
  if (k.b === 'cloud') { top = -.65; half = .7; faceY = .02; }
  if (k.b === 'star') { top = -.9; half = .5; faceY = .02; }
  if (k.b === 'snowman') { top = -1.02; half = .5; faceY = -.5; }
  if (k.b === 'whale') { top = -.6; half = .8; faceY = .05; }
  const ear = (fn) => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); fn(d); c.restore(); } };
  const w = Math.sin(t * 5) * .12;

  /* behind the body */
  if (k.x === 'wings') ear(() => { ell(c, half * .95, .12, .22, .5, dark(A, .18), -.25 - w); edge(c, A); });
  if (k.x === 'bfly') ear(() => { ell(c, .72, -.25, .5, .4, '#ffb3dc', -.5 - w); edge(c, '#ffb3dc'); ell(c, .62, .35, .34, .28, '#ffe08a', .5 + w); edge(c, '#ffe08a'); circ(c, .78, -.3, .14, '#ffffff'); });
  if (k.x === 'dragon' ) ear(() => { poly(c, [[.4, .1], [1.15, -.55 - w], [1.05, -.05], [1.2, .2], [.9, .25], [.75, .5]], '#ffb84d'); edge(c, '#ffb84d'); });
  if (k.x === 'bee') ear(() => { ell(c, .7, -.2, .42, .26, 'rgba(255,255,255,.85)', -.6 - w); edge(c, '#cfe8ff', .04); });
  if (k.x === 'cape') { c.beginPath(); c.moveTo(-.55, -.2); c.quadraticCurveTo(-1.25, .5, -1.05, .95); c.lineTo(1.05, .95); c.quadraticCurveTo(1.25, .5, .55, -.2); c.closePath(); c.fillStyle = '#ff5f7d'; c.fill(); edge(c, '#ff5f7d'); }
  if (k.x === 'shell') { ell(c, 0, .12, 1.02, .82, '#3f9e6b'); edge(c, '#3f9e6b'); for (const [x, y] of [[-.8, -.1], [.8, -.1], [-.7, .45], [.7, .45]]) circ(c, x, y, .14, '#79d69a'); }
  if (k.e === 'mane') { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; circ(c, Math.cos(a) * .86, faceY + .1 + Math.sin(a) * .8, .27, i % 2 ? '#ff8a2f' : '#ffa03d'); } }
  if (k.e === 'petals') for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .1; ell(c, Math.cos(a) * .88, faceY + .1 + Math.sin(a) * .84, .32, .22, i % 2 ? '#ff8fc0' : '#ffb3d6', a); }
  if (k.x === 'mane') ['#ff8fc0', '#ffd166', '#7ee0c8', '#8ec9ff'].forEach((q, i) => ell(c, -.72 - i * .05, -.45 + i * .34, .24, .3, q));
  if (k.x === 'claws') ear(() => { line(c, ed, .12, q => { q.moveTo(.7, .2); q.lineTo(1.02, -.1); }); c.save(); c.translate(1.08, -.32); c.rotate(w); circ(c, 0, 0, .28, A); edge(c, A); poly(c, [[0, -.02], [-.12, -.36], [.16, -.36]], light(A, .5)); c.restore(); });

  /* ears and hats that sit behind the head */
  c.lineJoin = 'round';
  if (k.e === 'cat') ear(() => { poly(c, [[.18, top + .18], [.72, top - .32], [half * .98, top + .5]], A); edge(c, A); poly(c, [[.38, top + .12], [.65, top - .1], [.7, top + .3]], '#ff9dbb'); });
  if (k.e === 'bunny') ear(() => { ell(c, .33, top - .32, .19, .55, A, .16 + w * .4); edge(c, A); ell(c, .33, top - .3, .09, .38, '#ff9dbb', .16 + w * .4); });
  if (k.e === 'bear') ear(() => { circ(c, half * .72, top + .16, .27, A); edge(c, A); circ(c, half * .72, top + .16, .14, '#ff9dbb'); });
  if (k.e === 'monkey') ear(() => { circ(c, half * 1.02, faceY, .3, A); edge(c, A); circ(c, half * 1.02, faceY, .17, T); });
  if (k.e === 'floppy') ear(() => { ell(c, half * .98, faceY + .1, .22, .46, dark(A, .25), -.25 - w * .5); edge(c, A); });
  if (k.e === 'antenna') ear(() => { line(c, ed, .06, q => { q.moveTo(.2, top + .12); q.quadraticCurveTo(.25, top - .3, .42 + w * .3, top - .42); }); circ(c, .42 + w * .3, top - .46, .12, '#ffd23f'); edge(c, '#ffd23f'); });
  if (k.e === 'stalk') ear(() => { line(c, ed, .11, q => { q.moveTo(.3, top + .2); q.lineTo(.34, top - .2); }); });
  if (k.e === 'spikes') for (let i = -2; i <= 2; i++) { const h = .32 - Math.abs(i) * .05; poly(c, [[i * .24 - .14, top + .16 + Math.abs(i) * .1], [i * .28, top - h + Math.abs(i) * .1], [i * .24 + .14, top + .16 + Math.abs(i) * .1]], '#ffb84d'); edge(c, '#ffb84d'); }
  if (k.e === 'tuft') ear(() => { poly(c, [[.2, top + .16], [.58, top - .24], [.62, top + .36]], dark(A, .15)); edge(c, A); });
  if (k.e === 'horns') ear(() => { c.beginPath(); c.moveTo(.2, top + .12); c.quadraticCurveTo(.3, top - .3, .55, top - .34); c.quadraticCurveTo(.56, top - .02, .5, top + .26); c.closePath(); c.fillStyle = '#fff1c9'; c.fill(); edge(c, '#d9a441'); });
  if (k.e === 'antlers') ear(() => line(c, '#8a5a34', .12, q => { q.moveTo(.28, top + .15); q.lineTo(.5, top - .45); q.moveTo(.4, top - .15); q.lineTo(.72, top - .3); q.moveTo(.45, top - .3); q.lineTo(.3, top - .55); }));
  if (k.e === 'bells') ear(() => { circ(c, .42, top + .02, .27, '#ffc93c'); edge(c, '#ffc93c'); });
  if (k.e === 'crystal') for (const [x, h, r] of [[-.26, .3, -.35], [0, .5, 0], [.26, .3, .35]]) { c.save(); c.translate(x, top + .12); c.rotate(r); poly(c, [[-.12, 0], [-.14, -h], [0, -h - .18], [.14, -h], [.12, 0]], '#7ee8ff'); edge(c, '#5fc4e8'); c.restore(); }
  if (k.e === 'spout') { line(c, '#bfeaff', .1, q => { q.moveTo(0, top + .1); q.lineTo(0, top - .28); q.moveTo(0, top - .2); q.quadraticCurveTo(-.1, top - .5, -.34, top - .3); q.moveTo(0, top - .2); q.quadraticCurveTo(.1, top - .5, .34, top - .3); }); }
  if (k.e === 'flame') { c.beginPath(); c.moveTo(-.3, top + .3); c.quadraticCurveTo(-.35, top - .25, 0, top - .5 + w); c.quadraticCurveTo(.4, top - .2, .3, top + .3); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); edge(c, '#ffb020'); }

  /* body */
  const feet = (x, y, r, col) => ear(() => { ell(c, x, y, r, r * .6, col); edge(c, col); });
  c.beginPath();
  if (k.b === 'octo') {
    for (let i = -2; i <= 2; i++) { const q = Math.sin(t * 4 + i) * .06; c.save(); c.translate(i * .34, .45); c.rotate(-i * .22 + q); rrect(c, -.15, -.2, .3, .68, .15, A); edge(c, A); c.restore(); }
    ell(c, 0, -.1, .78, .74, A); edge(c, A);
  } else if (k.b === 'tall') { feet(.26, .92, .2, dark(A, .2)); rrect(c, -.58, -.95, 1.16, 1.86, .56, A); edge(c, A); }
  else if (k.b === 'egg') { feet(.3, .9, .24, k.x === 'beak' ? '#ffb02e' : dark(A, .2)); c.moveTo(0, -.92); c.bezierCurveTo(.62, -.92, .82, -.2, .8, .3); c.bezierCurveTo(.78, .78, .4, .92, 0, .92); c.bezierCurveTo(-.4, .92, -.78, .78, -.8, .3); c.bezierCurveTo(-.82, -.2, -.62, -.92, 0, -.92); c.closePath(); c.fillStyle = A; c.fill(); edge(c, A); }
  else if (k.b === 'drop') { c.moveTo(0, -1); c.bezierCurveTo(.2, -.55, .85, -.25, .85, .28); c.bezierCurveTo(.85, .72, .45, .92, 0, .92); c.bezierCurveTo(-.45, .92, -.85, .72, -.85, .28); c.bezierCurveTo(-.85, -.25, -.2, -.55, 0, -1); c.closePath(); c.fillStyle = A; c.fill(); edge(c, A); }
  else if (k.b === 'square') { feet(.34, .82, .22, dark(A, .3)); rrect(c, -.76, -.72, 1.52, 1.46, .26, A); edge(c, A); }
  else if (k.b === 'cloud') { c.beginPath(); for (const [x, y, r] of [[-.55, .3, .42], [.55, .3, .42], [-.32, -.12, .46], [.34, -.15, .48], [0, .35, .55], [0, -.3, .42]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.strokeStyle = dark(A, .35); c.lineWidth = .1; c.stroke(); c.fillStyle = A; c.fill(); }
  else if (k.b === 'star') { starPath(c, 0, 0, 1, 5, .62); c.fillStyle = A; c.lineJoin = 'round'; c.strokeStyle = dark(A, .42); c.lineWidth = .32; c.stroke(); c.strokeStyle = A; c.lineWidth = .22; c.stroke(); c.fill(); }
  else if (k.b === 'snowman') { circ(c, 0, .4, .62, A); edge(c, '#8fbfe0'); circ(c, 0, -.48, .54, A); edge(c, '#8fbfe0'); circ(c, 0, .3, .06, '#3b4a78'); circ(c, 0, .55, .06, '#3b4a78'); }
  else if (k.b === 'whale') { c.moveTo(.82, .1); c.bezierCurveTo(.95, -.1, 1.02, -.35, .85, -.6); c.bezierCurveTo(1.05, -.6, 1.12, -.48, 1.14, -.42); c.bezierCurveTo(1.2, -.55, 1.35, -.6, 1.45, -.52); c.bezierCurveTo(1.38, -.2, 1.1, .2, .95, .5); c.closePath(); c.fillStyle = A; c.fill(); edge(c, A); ell(c, -.04, .15, .98, .74, A); edge(c, A); }
  else if (k.b === 'round') { feet(.36, .84, .23, dark(A, .2)); circ(c, 0, .04, .84, A); edge(c, A); }
  else { c.moveTo(0, -.8); c.bezierCurveTo(.6, -.8, .8, -.4, .86, .2); c.bezierCurveTo(.94, .78, .6, .92, 0, .92); c.bezierCurveTo(-.6, .92, -.94, .78, -.86, .2); c.bezierCurveTo(-.8, -.4, -.6, -.8, 0, -.8); c.closePath(); c.fillStyle = A; c.fill(); edge(c, A); }

  /* tummy and body details */
  if (k.b === 'whale') { c.save(); ell(c, -.04, .15, .95, .7); c.clip(); ell(c, -.1, .75, .9, .4, T); c.restore(); }
  else if (!['cloud', 'star', 'snowman', 'octo'].includes(k.b)) { c.save(); if (k.b === 'tall') ell(c, 0, .42, .4, .42, T); else if (k.b === 'square') rrect(c, -.5, .28, 1, .34, .12, T); else if (k.b === 'egg') ell(c, 0, .28, .55, .58, T); else ell(c, 0, .5, .5, .34, T); c.restore(); }
  if (k.x === 'sprinkle') [[-.55, -.32, 1], [.5, -.45, 2], [-.62, .2, .4], [.64, .1, 2.4], [-.2, -.62, .2], [.2, -.55, 1.3]].forEach(([x, y, r], i) => { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -.09, -.035, .18, .07, .035, ['#ff5fa8', '#3ec6ff', '#ffd23f', '#5fe0b5'][i % 4]); c.restore(); });
  if (k.x === 'spots') [[-.55, -.3, .12], [.5, -.42, .1], [.6, .15, .13], [-.62, .22, .1]].forEach(([x, y, r]) => circ(c, x, y, r, dark(A, .25)));
  if (k.x === 'stripes') for (const d of [-1, 0, 1]) line(c, dark(A, .25), .08, q => { q.moveTo(d * .18, top + .12 + Math.abs(d) * .04); q.lineTo(d * .16, top + .34); });
  if (k.x === 'swirl') line(c, '#ff5f7d', .08, q => { for (let a = 0; a < 9; a += .3) q.lineTo(Math.cos(a) * a * .035, .45 + Math.sin(a) * a * .035); });
  if (k.x === 'bee') { c.save(); c.beginPath(); c.ellipse(0, .25, .78, .68, 0, 0, TAU); c.clip(); c.fillStyle = '#5a3a14'; c.fillRect(-1, .22, 2, .17); c.fillRect(-1, .56, 2, .17); c.restore(); }
  if (k.x === 'buttons') { circ(c, -.28, .45, .08, '#ff5f6d'); circ(c, 0, .45, .08, '#ffd23f'); circ(c, .28, .45, .08, '#5fd98a'); }
  if (k.x === 'ribbon') { c.fillStyle = '#fff'; c.fillRect(-.1, .2, .2, .52); }
  if (k.x === 'prickles') [[-.4, -.6], [.4, -.55], [-.46, .1], [.46, .05], [-.42, .55], [.42, .6]].forEach(([x, y]) => line(c, '#ffffff', .045, q => { q.moveTo(x - .06, y - .06); q.lineTo(x, y); q.lineTo(x + .06, y - .06); }));
  if (k.x === 'clock') { circ(c, 0, .5, .3, '#fff'); edge(c, '#d9a441'); line(c, '#2b1038', .05, q => { q.moveTo(0, .34); q.lineTo(0, .5); q.lineTo(.13, .56); }); }
  if (k.x === 'patch') ell(c, .3, faceY, .27, .31, dark(A, .28));
  if (k.x === 'shine' || k.b === 'drop') ell(c, -.45, .1, .09, .22, 'rgba(255,255,255,.7)', .4);
  if (k.x === 'scarf') { rrect(c, -.62, .42, 1.24, .2, .1, '#ff5f7d'); edge(c, '#ff5f7d'); rrect(c, .22, .5, .2, .4, .08, '#ff5f7d'); edge(c, '#ff5f7d'); }
  if (k.x === 'cocoa') { rrect(c, -.62, .3, 1.24, .62, .2, '#8a5338'); edge(c, '#8a5338'); heart(c, 0, .62, .14, '#ffb3c9'); }

  /* face */
  const big = k.b === 'whale' ? .13 : .165;
  if (k.e === 'stalk') { ear(() => { circ(c, .34, top - .26, .2, '#fff'); edge(c, A, .04); circ(c, .33, top - .25, .12, blink ? A : '#2b1038'); if (!blink) circ(c, .29, top - .3, .045, '#fff'); }); }
  else cuteEyes(c, 0, faceY, k.b === 'tall' ? .25 : .32, big, { blink, sleepy: k.x === 'sleepy' && !(o.talk > .1), happy: o.happy });
  if (k.x === 'eyepatch') { ell(c, .32, faceY, .2, .22, '#2b1038'); line(c, '#2b1038', .05, q => { q.moveTo(-.7, faceY - .22); q.lineTo(.8, faceY - .12); }); }
  if (k.x === 'beak') { ell(c, 0, faceY + .24, .16, .1 + (o.talk || 0) * .06, '#ffb02e'); edge(c, '#ffb02e', .04); }
  else if (k.x === 'wings') { poly(c, [[-.1, faceY + .12], [.1, faceY + .12], [0, faceY + .32 + (o.talk || 0) * .08]], '#ffb02e'); edge(c, '#ffb02e', .04); }
  else if (k.x === 'carrot') { poly(c, [[-.02, faceY + .08], [.42, faceY + .2], [-.02, faceY + .24]], '#ff8a3d'); edge(c, '#ff8a3d', .04); mouth(c, -.05, faceY + .34, .1, o); }
  else { if (k.x === 'rednose') circ(c, 0, faceY + .2, .13, '#ff4f5e'); mouth(c, 0, faceY + (k.x === 'rednose' ? .38 : .26), .14, o); }
  cheeks(c, faceY + .24, k.b === 'tall' ? .4 : .52, .11);

  /* on top of the head */
  if (k.e === 'bow') bowShape(c, .3, top + .02, .32, '#ff4f98');
  if (k.e === 'unicorn') { c.save(); c.translate(0, top + .16); poly(c, [[-.13, 0], [0, -.62], [.13, 0]], '#ffd23f'); edge(c, '#ffd23f'); line(c, '#fff', .045, q => { q.moveTo(-.08, -.14); q.lineTo(.08, -.2); q.moveTo(-.05, -.32); q.lineTo(.05, -.38); }); c.restore(); ear(() => { poly(c, [[.3, top + .16], [.52, top - .16], [.66, top + .3]], A); edge(c, A); }); }
  if (k.e === 'point') { poly(c, [[-.42, top + .22], [0, top - .42], [.42, top + .22]], light(A, .55)); edge(c, A); poly(c, [[-.12, top - .22], [0, top - .42], [.12, top - .22]], '#ff5f6d'); }
  if (k.e === 'flower') flower(c, .22, top + .04, .3, '#ff8fc0');
  if (k.e === 'phones') { line(c, '#5a1846', .13, q => q.arc(0, faceY, .88, 1.12 * Math.PI, 1.88 * Math.PI)); ear(() => { rrect(c, .72, faceY - .2, .28, .46, .13, '#3ec6ff'); edge(c, '#3ec6ff'); }); }
  if (k.e === 'nightcap') { c.beginPath(); c.moveTo(-.5, top + .2); c.quadraticCurveTo(-.1, top - .6, .75, top - .25); c.quadraticCurveTo(.4, top - .1, .5, top + .2); c.closePath(); c.fillStyle = '#5b7be0'; c.fill(); edge(c, '#5b7be0'); circ(c, .78, top - .2, .13, '#fff'); rrect(c, -.56, top + .1, 1.12, .18, .09, '#fff'); }
  if (k.e === 'beanie') { c.beginPath(); c.arc(0, top + .22, .46, Math.PI, TAU); c.closePath(); c.fillStyle = '#ff5f7d'; c.fill(); edge(c, '#ff5f7d'); rrect(c, -.52, top + .14, 1.04, .17, .08, '#fff'); circ(c, 0, top - .26, .13, '#fff'); }
  if (k.e === 'bandana') { c.beginPath(); c.moveTo(-.72, top + .36); c.quadraticCurveTo(0, top - .4, .72, top + .36); c.quadraticCurveTo(0, top + .12, -.72, top + .36); c.fillStyle = '#ff5f6d'; c.fill(); edge(c, '#ff5f6d'); for (const x of [-.3, 0, .3]) circ(c, x, top + .08 + Math.abs(x) * .2, .05, '#fff'); }
  if (k.e === 'crown') crownShape(c, 0, top - .08, .42);
  c.restore();
}

/* ---------- the player ---------- */
function drawHair(c, L, back) {
  const h = L.hairColor, st = L.hair, e = q => edge(c, q || h, .035);
  const two = fn => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); fn(d); c.restore(); } };
  if (back) {
    if (st === 'long') { c.beginPath(); c.moveTo(0, -.62); c.bezierCurveTo(.75, -.62, .62, .1, .68, .62); c.quadraticCurveTo(.35, .74, 0, .62); c.quadraticCurveTo(-.35, .74, -.68, .62); c.bezierCurveTo(-.62, .1, -.75, -.62, 0, -.62); c.fillStyle = h; c.fill(); e(); }
    if (st === 'bob') { rrect(c, -.6, -.6, 1.2, 1.06, [.6, .6, .3, .3], h); e(); }
    if (st === 'pigtails') two(() => { ell(c, .66, .12, .2, .36, h, -.3); e(); circ(c, .52, -.16, .09, '#ffd23f'); });
    if (st === 'braids') two(() => { for (let i = 0; i < 4; i++) { ell(c, .56 + i * .01, .1 + i * .18, .15 - i * .012, .12, h); e(); } circ(c, .59, .78, .07, '#ff5fa8'); });
    if (st === 'buns') two(() => { circ(c, .4, -.56, .23, h); e(); });
    if (st === 'puffs') two(() => { circ(c, .48, -.42, .33, h); e(); });
    if (st === 'pony') { ell(c, .5, -.3, .24, .5, h, -.7); e(); circ(c, .3, -.52, .09, '#ffd23f'); }
    if (st === 'curly') { for (let i = 0; i < 13; i++) { const a = Math.PI * .82 + i * (Math.PI * 1.36) / 12; circ(c, Math.cos(a) * .54, Math.sin(a) * .54 - .02, .23, h); e(); } circ(c, 0, -.1, .52, h); }
    if (st === 'spiky') { for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * .36; poly(c, [[Math.cos(a - .24) * .46, Math.sin(a - .24) * .46], [Math.cos(a) * .8, Math.sin(a) * .8], [Math.cos(a + .24) * .46, Math.sin(a + .24) * .46]], h); e(); } }
  } else {
    c.save(); circ(c, 0, 0, .525); c.clip();
    c.fillStyle = h; c.beginPath();
    if (st === 'spiky' || st === 'short') { c.moveTo(-.6, -.05); c.lineTo(-.46, -.18); c.quadraticCurveTo(-.3, -.1, -.22, -.26); c.quadraticCurveTo(-.05, -.12, .06, -.27); c.quadraticCurveTo(.2, -.12, .32, -.24); c.quadraticCurveTo(.4, -.1, .6, -.05); c.lineTo(.6, -.7); c.lineTo(-.6, -.7); }
    else if (st === 'curly' || st === 'puffs') { c.fillRect(-.6, -.7, 1.2, .4); for (let i = 0; i <= 5; i++) { const x = -.45 + i * .18; circ(c, x, -.27 + Math.abs(x) * .32, .15, h); } c.restore(); return; }
    else if (st === 'bob') { c.moveTo(-.6, .3); c.lineTo(-.44, .28); c.quadraticCurveTo(-.46, -.1, -.4, -.14); c.lineTo(.4, -.14); c.quadraticCurveTo(.46, -.1, .44, .28); c.lineTo(.6, .3); c.lineTo(.6, -.7); c.lineTo(-.6, -.7); }
    else { c.moveTo(-.6, .22); c.quadraticCurveTo(-.42, .1, -.4, -.1); c.quadraticCurveTo(-.12, -.12, .1, -.36); c.quadraticCurveTo(.2, -.14, .42, -.08); c.quadraticCurveTo(.44, .1, .6, .22); c.lineTo(.6, -.7); c.lineTo(-.6, -.7); }
    c.closePath(); c.fill(); c.strokeStyle = dark(h, .4); c.lineWidth = .03; c.stroke();
    line(c, light(h, .35), .05, q => q.arc(0, 0, .42, 1.2 * Math.PI, 1.42 * Math.PI));
    c.restore();
  }
}
function drawHeadgear(c, acc) {
  if (acc === 'bow') bowShape(c, .3, -.66, .3, '#ff4f98');
  if (acc === 'star') { star(c, .34, -.62, .2, '#ffd23f'); }
  if (acc === 'flower') flower(c, .34, -.6, .3, '#ff9dcb');
  if (acc === 'crown') crownShape(c, 0, -.78, .42);
  if (acc === 'party') { poly(c, [[-.28, -.6], [.02, -1.2], [.3, -.6]], '#3ec6ff'); edge(c, '#3ec6ff', .04); circ(c, .02, -1.2, .1, '#ffd23f'); circ(c, -.05, -.76, .06, '#ffd23f'); circ(c, .1, -.88, .06, '#ff5fa8'); }
  if (acc === 'horn') { poly(c, [[-.14, -.62], [0, -1.24], [.14, -.62]], '#ffd23f'); edge(c, '#ffd23f', .04); line(c, '#fff', .045, q => { q.moveTo(-.08, -.76); q.lineTo(.08, -.82); q.moveTo(-.05, -.94); q.lineTo(.05, -1); }); }
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1);
    if (acc === 'cat') { poly(c, [[.12, -.62], [.5, -1], [.62, -.38]], '#4a3a5e'); edge(c, '#4a3a5e', .04); poly(c, [[.28, -.62], [.47, -.82], [.54, -.5]], '#ff9dbb'); }
    if (acc === 'bunny') { ell(c, .26, -.98, .14, .42, '#ffffff', .14); edge(c, '#e6b9cf', .04); ell(c, .26, -.96, .065, .28, '#ff9dbb', .14); }
    c.restore(); }
}
function drawHead(c, L, o = {}) {   /* head radius about .5 */
  drawHair(c, L, true);
  for (const d of [-1, 1]) { circ(c, d * .48, .06, .1, L.skin); edge(c, L.skin, .03); }
  circ(c, 0, 0, .5, L.skin); edge(c, L.skin, .035);
  drawHair(c, L, false);
  const blink = o.blink !== undefined ? o.blink : ((o.t || 0) % 3.1) < .12;
  cuteEyes(c, 0, .08, .2, .098, { blink, white: true, col: L.eyes, happy: o.happy });
  if (!blink && !o.happy) for (const d of [-1, 1]) circ(c, d * .2, .08, .05, '#1d0f28'), circ(c, d * .2 - .035, .035, .035, '#fff');
  mouth(c, 0, .27, .1, o); cheeks(c, .25, .33, .08);
}
function suitFill(c, suit) {
  if (suit === 'rainbow') { const g = c.createLinearGradient(-.4, 0, .4, 1); RAIN.forEach((q, i) => g.addColorStop(i / 5, q)); return g; }
  if (suit === 'gold') { const g = c.createLinearGradient(-.4, 0, .4, 1); g.addColorStop(0, '#fff0a8'); g.addColorStop(.5, '#ffc93c'); g.addColorStop(1, '#e89a12'); return g; }
  return suit;
}
const suitBase = s => s === 'rainbow' ? '#ff7fb8' : s === 'gold' ? '#ffc93c' : s;
function drawKid(c, L, s = 1, o = {}) {   /* about 2 tall, feet at y=1 */
  const t = o.t || 0, sb = suitBase(L.suit), bob = Math.sin(t * 2.4) * .015;
  c.save(); c.scale(s, s); c.translate(0, bob);
  const fill = suitFill(c, L.suit), ec = sb === '#ffffff' ? '#b9b3c6' : sb;
  for (const d of [-1, 1]) { rrect(c, d * .19 - .15, .66 - bob, .3, .26, .1); c.fillStyle = fill; c.fill(); edge(c, ec, .035); rrect(c, d * .2 - .18, .84 - bob, .36, .16, .08, dark(sb, .28)); edge(c, ec, .035); }
  /* arms */
  for (const d of [-1, 1]) { c.save(); c.translate(d * .32, .32); const up = d === 1 && o.wave ? -2.35 + Math.sin(t * 9) * .3 : -.45 - Math.sin(t * 2.4) * .05; c.scale(d, 1); c.rotate(up); rrect(c, -.1, -.02, .2, .42, .1); c.fillStyle = fill; c.fill(); edge(c, ec, .035); circ(c, 0, .42, .11, '#fff'); edge(c, '#cfc3da', .03); c.restore(); }
  rrect(c, -.36, .18, .72, .62, .24); c.fillStyle = fill; c.fill(); edge(c, ec, .035);
  rrect(c, -.2, .38, .4, .24, .08, '#ffffff'); star(c, 0, .5, .07, '#ffd23f'); circ(c, -.12, .5, .03, '#ff5f6d'); circ(c, .12, .5, .03, '#5fd98a');
  c.translate(0, -.35);
  circ(c, 0, 0, .74, 'rgba(190,235,255,.30)');   /* helmet glass */
  c.save(); c.scale(.96, .96); drawHead(c, L, o); c.restore();
  circ(c, 0, 0, .74); c.strokeStyle = '#ffffff'; c.lineWidth = .055; c.stroke();
  line(c, 'rgba(255,255,255,.85)', .06, q => q.arc(0, 0, .62, 1.12 * Math.PI, 1.3 * Math.PI));
  rrect(c, -.34, .6, .68, .13, .06, '#ffffff'); edge(c, '#b9b3c6', .03);
  drawHeadgear(c, L.acc);
  c.restore();
}

/* ---------- the ship: nose up, about 2.4 tall ----------
   v = {base, paint, top, blast, engine}, pilot = look */
function drawShip(c, v, pilot, s = 1, o = {}) {
  const P = PAINTS[v.paint] || PAINTS[v.base], t = o.t || 0, girl = v.base === 'pink';
  c.save(); c.scale(s, s);
  if (o.flame) {
    const n = v.engine || 1, xs = n === 1 ? [0] : n === 2 ? [-.2, .2] : [-.34, 0, .34];
    for (const x of xs) { const f = .55 + Math.sin(t * 34 + x * 9) * .09 + Math.sin(t * 21) * .07; for (const [w, h, q] of [[.2, 1, '#ff7a3d'], [.13, .72, '#ffd23f'], [.06, .42, '#fffbe0']]) { c.beginPath(); c.moveTo(x - w, .92); c.quadraticCurveTo(x - w * .7, .92 + f * h * .7, x, .92 + f * h); c.quadraticCurveTo(x + w * .7, .92 + f * h * .7, x + w, .92); c.closePath(); c.fillStyle = q; c.fill(); } }
  }
  const body = () => { c.beginPath(); c.moveTo(0, -1.18); c.bezierCurveTo(.52, -.92, .62, -.3, .58, .2); c.bezierCurveTo(.56, .55, .46, .78, .36, .88); c.lineTo(-.36, .88); c.bezierCurveTo(-.46, .78, -.56, .55, -.58, .2); c.bezierCurveTo(-.62, -.3, -.52, -.92, 0, -1.18); c.closePath(); };
  /* wings */
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1);
    c.beginPath();
    if (girl) { c.moveTo(.42, .05); c.bezierCurveTo(.95, -.05, 1.22, .38, 1.05, .74); c.bezierCurveTo(.98, .98, .7, .95, .4, .78); }
    else { c.moveTo(.42, -.05); c.lineTo(1.12, .56); c.quadraticCurveTo(1.18, .7, 1.12, .94); c.quadraticCurveTo(.8, .74, .4, .78); }
    c.closePath(); c.fillStyle = P.d; c.fill(); edge(c, P.d);
    if (girl) heart(c, .82, .5, .14, P.c); else star(c, .84, .56, .11, P.c);
    if ((v.blast || 1) >= 2) { rrect(c, .82, -.22, .22, .5, .1, '#fff'); edge(c, '#b9b3c6', .04); star(c, .93, -.26, .1, P.c); }
    if ((v.blast || 1) >= 4) { rrect(c, .56, -.42, .2, .42, .1, '#fff'); edge(c, '#b9b3c6', .04); star(c, .66, -.46, .09, '#5fe0b5'); }
    c.restore(); }
  /* nozzle */
  rrect(c, -.3, .8, .6, .2, .07, '#8d86a0'); edge(c, '#8d86a0', .04);
  /* hull */
  body();
  if (P.pat === 'rainbow') { const g = c.createLinearGradient(0, -1.1, 0, .9); RAIN.forEach((q, i) => g.addColorStop(i / 5, q)); c.fillStyle = g; } else c.fillStyle = P.a;
  c.fill();
  c.save(); body(); c.clip();
  if (P.pat === 'seeds') for (let i = 0; i < 16; i++) ell(c, -.45 + (i % 4) * .3 + (Math.floor(i / 4) % 2) * .13, -.75 + Math.floor(i / 4) * .45, .03, .055, '#ffe9a8');
  if (P.pat === 'stripes') for (let i = 0; i < 5; i++) for (const d of [-1, 1]) poly(c, [[d * .7, -.55 + i * .33], [d * .28, -.44 + i * .33], [d * .7, -.38 + i * .33]], P.c);
  if (P.pat === 'stars') [[-.35, -.6], [.34, -.72], [.42, .1], [-.42, .22], [.1, .72], [-.2, -.92]].forEach(([x, y], i) => star(c, x, y, i % 2 ? .06 : .09, i % 3 ? '#ffffff' : '#ffd23f'));
  c.fillStyle = P.b; c.fillRect(-1, .42, 2, .2); c.fillStyle = P.c; c.fillRect(-1, .62, 2, .06);
  c.beginPath(); c.moveTo(-1, -1.3); c.lineTo(1, -1.3); c.lineTo(1, -.8); c.quadraticCurveTo(0, -.62, -1, -.8); c.closePath(); c.fillStyle = P.d; c.fill();
  ell(c, -.4, -.05, .1, .7, 'rgba(255,255,255,.35)', .06); ell(c, .52, 0, .12, .9, 'rgba(43,16,56,.12)');
  c.restore();
  body(); edge(c, P.a, .055);
  if (girl) heart(c, 0, .56, .15, P.d); else { star(c, 0, .53, .11, P.d); }
  /* window */
  circ(c, 0, -.18, .41, P.c); edge(c, P.c, .04); circ(c, 0, -.18, .335, '#bdeeff');
  if (pilot) { c.save(); circ(c, 0, -.18, .335); c.clip(); c.translate(0, -.13); c.scale(.56, .56); drawHead(c, pilot, { t, happy: o.happy }); c.restore(); }
  line(c, 'rgba(255,255,255,.9)', .05, q => q.arc(0, -.18, .27, 1.1 * Math.PI, 1.35 * Math.PI));
  circ(c, 0, -.18, .335); c.strokeStyle = dark(P.c, .35); c.lineWidth = .035; c.stroke();
  drawTopper(c, v.top);
  c.restore();
}
function drawTopper(c, top) {
  if (top === 'bow') bowShape(c, 0, -1.08, .32, '#ff4f98');
  if (top === 'crown') crownShape(c, 0, -1.26, .36);
  if (top === 'horn') { poly(c, [[-.14, -1.06], [0, -1.7], [.14, -1.06]], '#ffd23f'); edge(c, '#ffd23f', .045); line(c, '#fff', .045, q => { q.moveTo(-.08, -1.22); q.lineTo(.08, -1.28); q.moveTo(-.05, -1.4); q.lineTo(.05, -1.46); }); }
  if (top === 'party') { poly(c, [[-.26, -1.02], [0, -1.6], [.26, -1.02]], '#5fe0b5'); edge(c, '#5fe0b5', .045); circ(c, 0, -1.6, .1, '#ff5fa8'); circ(c, -.06, -1.16, .05, '#ffd23f'); circ(c, .07, -1.3, .05, '#ff5fa8'); }
  if (top === 'fin') { c.beginPath(); c.moveTo(-.2, -.98); c.quadraticCurveTo(-.05, -1.5, .3, -1.56); c.quadraticCurveTo(.14, -1.25, .26, -.96); c.closePath(); c.fillStyle = '#7d93ad'; c.fill(); edge(c, '#7d93ad', .045); }
  if (top === 'bunny') for (const d of [-1, 1]) { ell(c, d * .22, -1.36, .12, .36, '#fff', d * .2); edge(c, '#e6b9cf', .04); ell(c, d * .22, -1.34, .055, .24, '#ff9dbb', d * .2); }
}

/* ---------- alien saucer ---------- */
const SAUCERS = [ ['#7ee0c8', '#a5f28c'], ['#ff9dcb', '#ffe08a'], ['#8ec9ff', '#ffb3dc'], ['#ffc46b', '#b7f0a0'] ];
function drawSaucer(c, i, s = 1, o = {}) {
  const [a, b] = SAUCERS[i % 4], t = o.t || 0; c.save(); c.scale(s, s); c.rotate(Math.sin(t * 2) * .08);
  circ(c, 0, -.12, .56, 'rgba(210,245,255,.55)');
  c.save(); c.translate(0, -.12); ell(c, 0, .12, .36, .4, b); edge(c, b, .04);
  for (const d of [-1, 1]) { line(c, dark(b, .4), .045, q => { q.moveTo(d * .12, -.22); q.lineTo(d * .2, -.42); }); circ(c, d * .2, -.44, .065, '#ff5fa8'); }
  if (i % 3 === 0) { circ(c, 0, .02, .17, '#fff'); circ(c, 0, .03, .11, '#2b1038'); circ(c, -.04, -.02, .04, '#fff'); } else cuteEyes(c, 0, .02, .14, .085, { blink: t % 2.9 < .12, happy: o.happy });
  mouth(c, 0, .22, .08, o); c.restore();
  circ(c, 0, -.12, .56); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .045; c.stroke();
  ell(c, 0, .36, .98, .32, a); edge(c, a, .05); ell(c, 0, .27, .8, .16, light(a, .4));
  for (let j = -2; j <= 2; j++) circ(c, j * .34, .44 - Math.abs(j) * .035, .075, (Math.floor(t * 4) + j) % 2 ? '#ffffff' : '#ffd23f');
  c.restore();
}
/* A big friendly grump who wants to be tickled until he laughs. mood 0 grumpy .. 1 laughing */
function drawGrump(c, s, o) {
  const t = o.t || 0, m = o.mood || 0, A = mix('#8a78c9', '#ff9dcb', m); c.save(); c.scale(s, s); c.rotate(Math.sin(t * (2 + m * 10)) * (.03 + m * .06));
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); ell(c, 1, .1 + Math.sin(t * 4) * .1, .24, .42, dark(A, .15), -.7); edge(c, A); c.beginPath(); c.moveTo(.3, -.75); c.quadraticCurveTo(.4, -1.2, .72, -1.18); c.quadraticCurveTo(.7, -.8, .62, -.6); c.closePath(); c.fillStyle = '#fff1c9'; c.fill(); edge(c, '#d9a441'); c.restore(); }
  c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = .95 + Math.sin(i * 1.571 * 2) * .035; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .92); } c.closePath(); c.fillStyle = A; c.fill(); edge(c, A, .06);
  ell(c, 0, .45, .55, .36, light(A, .45));
  cuteEyes(c, 0, -.12, .32, .17, { white: true, happy: m > .85, blink: t % 3 < .1 });
  if (m < .85) for (const d of [-1, 1]) line(c, '#2b1038', .09, q => { q.moveTo(d * .14, -.36 + (1 - m) * .1); q.lineTo(d * .52, -.42 - (1 - m) * .1); });
  mouth(c, 0, .2, .24, m < .4 ? { sad: 1 } : { talk: m > .85 ? .6 + Math.sin(t * 14) * .3 : (m - .4) * .7 });
  cheeks(c, .16, .58, .13); c.restore();
}

/* ---------- asteroids ---------- */
const ROCK_COL = ['#b08d7a', '#9a8fb0', '#8fa3b5', '#c29a6b'];
function drawAsteroid(c, seed, s = 1, face = false, o = {}) {
  const r = seeded(seed + 3), col = ROCK_COL[seed % 4]; c.save(); c.scale(s, s);
  c.beginPath(); const n = 10, pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = .84 + r() * .2; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? c.quadraticCurveTo(p[0], p[1], mx, my) : c.moveTo(mx, my); } c.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  c.closePath(); c.fillStyle = col; c.fill(); edge(c, col, .07);
  c.save(); c.clip(); ell(c, .45, .5, .9, .75, dark(col, .16)); ell(c, -.12, -.12, .84, .8, col); c.restore();
  if (!face) [[-.4, -.35, .2], [.36, -.3, .14], [.1, .42, .22], [-.5, .3, .11]].forEach(([x, y, q]) => { circ(c, x, y, q, dark(col, .24)); ell(c, x, y + q * .25, q * .8, q * .7, dark(col, .12)); });
  else { circ(c, -.48, -.5, .13, dark(col, .24)); circ(c, .5, -.42, .1, dark(col, .24)); circ(c, .42, .55, .14, dark(col, .24)); cuteEyes(c, 0, -.08, .26, .13, { sleepy: seed % 2 === 0, blink: o.blink }); mouth(c, 0, .2, .11, o); cheeks(c, .16, .44, .1); }
  ell(c, -.35, -.62, .24, .09, light(col, .4), -.5); c.restore();
}

/* ---------- planets ---------- */
function drawPlanet(c, p, r, o = {}) {
  const R = seeded(p.a.charCodeAt(2) * 7 + p.t.length * 13 + p.b.charCodeAt(3)); c.save(); c.scale(r, r);
  if (p.ring) { c.save(); c.rotate(-.32); c.beginPath(); c.ellipse(0, 0, 1.62, .44, 0, Math.PI, TAU); c.strokeStyle = p.ring; c.lineWidth = .2; c.stroke(); c.restore(); }
  if (p.t === 'rays') for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + (o.t || 0) * .1; poly(c, [[Math.cos(a - .14) * .98, Math.sin(a - .14) * .98], [Math.cos(a) * 1.28, Math.sin(a) * 1.28], [Math.cos(a + .14) * .98, Math.sin(a + .14) * .98]], '#ffd23f'); }
  circ(c, 0, 0, 1, p.a); c.save(); c.clip();
  const T = p.t;
  if (T === 'sprinkle') { c.beginPath(); c.moveTo(-1.1, .25); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-1.1 + i * .37 + .18, i % 2 ? .1 : .72, -1.1 + (i + 1) * .37, .25); c.lineTo(1.2, 1.2); c.lineTo(-1.2, 1.2); c.closePath(); c.fillStyle = p.b; c.fill(); for (let i = 0; i < 18; i++) { c.save(); c.translate(R() * 1.8 - .9, R() * 1.05 - .95); c.rotate(R() * 3); rrect(c, -.09, -.035, .18, .07, .035, ['#ffffff', p.c, '#ffd23f', '#3ec6ff'][i % 4]); c.restore(); } }
  if (T === 'spots' || T === 'crater') for (let i = 0; i < 11; i++) { const x = R() * 1.8 - .9, y = R() * 1.8 - .9, q = .08 + R() * .17; circ(c, x, y, q, p.b); if (T === 'crater') ell(c, x + q * .15, y + q * .2, q * .75, q * .7, p.c === '#ffffff' ? light(p.b, .25) : mix(p.a, p.b, .5)); }
  if (T === 'waves') for (let j = 0; j < 5; j++) { c.beginPath(); const y = -.75 + j * .4; c.moveTo(-1.1, y); for (let x = -1.1; x <= 1.1; x += .1) c.lineTo(x, y + Math.sin(x * 7 + j * 1.7) * .08); for (let x = 1.1; x >= -1.1; x -= .1) c.lineTo(x, y + .17 + Math.sin(x * 7 + j * 1.7) * .08); c.closePath(); c.fillStyle = j % 2 ? p.c : p.b; c.fill(); }
  if (T === 'swirl') { c.lineCap = 'round'; for (const [q, off] of [[p.b, 0], [p.c, 2.1], [p.b, 4.2]]) line(c, q, .17, z => { for (let a = .3; a < 8.5; a += .15) z.lineTo(Math.cos(a + off) * a * .14, Math.sin(a + off) * a * .14); }); }
  if (T === 'stripe') { c.rotate(-.18); [[-.8, .2, p.b], [-.42, .16, p.c], [-.1, .24, p.b], [.32, .14, p.c], [.6, .22, p.b]].forEach(([y, h, q]) => { c.fillStyle = q; c.fillRect(-1.3, y, 2.6, h); }); c.rotate(.18); }
  if (T === 'rainbow') RAIN.forEach((q, i) => { circ(c, 0, 1.15, 1.75 - i * .2); c.fillStyle = light(q, .45); c.fill(); });
  if (T === 'hearts') for (let i = 0; i < 11; i++) heart(c, -.8 + (i % 4) * .52 + (Math.floor(i / 4) % 2) * .26, -.66 + Math.floor(i / 4) * .62, .14, i % 3 === 1 ? p.c : p.b);
  if (T === 'stars') for (let i = 0; i < 14; i++) star(c, R() * 1.8 - .9, R() * 1.8 - .9, .05 + R() * .11, i % 3 ? p.b : p.c);
  if (T === 'flowers') for (let i = 0; i < 12; i++) flower(c, -.8 + (i % 4) * .53 + (Math.floor(i / 4) % 2) * .24, -.68 + Math.floor(i / 4) * .62, .2, p.b, p.c);
  if (T === 'clouds') for (let i = 0; i < 6; i++) { const x = R() * 1.7 - .85, y = -.75 + i * .3; for (const [a, b, q] of [[0, 0, .15], [.17, .03, .12], [-.17, .04, .12], [.04, -.1, .11]]) circ(c, x + a, y + b, q, i % 3 === 2 ? p.c : p.b); }
  if (T === 'melon') for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, 0, Math.abs(i) * .3 + .02, 1.02, 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2); c.strokeStyle = i % 2 ? p.b : p.c; c.lineWidth = .1; c.stroke(); }
  if (T === 'cracks') { for (let i = 0; i < 7; i++) { const x = R() * 1.6 - .8, y = R() * 1.6 - .8; poly(c, [[x, y - .2], [x + .2, y - .05], [x + .14, y + .18], [x - .14, y + .18], [x - .2, y - .04]], i % 2 ? p.b : p.c); } }
  if (T === 'ice' || T === 'snow') { c.beginPath(); c.moveTo(-1.1, -.42); for (let i = 0; i < 7; i++) { c.lineTo(-1.1 + i * .34 + .17, i % 2 ? -.06 : -.36); c.lineTo(-1.1 + (i + 1) * .34, -.45); } c.lineTo(1.2, -1.2); c.lineTo(-1.2, -1.2); c.closePath(); c.fillStyle = p.b; c.fill(); for (let i = 0; i < 9; i++) { const x = R() * 1.6 - .8, y = R() * .9 - .02, q = .09 + R() * .08; if (T === 'ice') poly(c, [[x, y - q * 1.5], [x + q, y], [x, y + q * 1.5], [x - q, y]], i % 2 ? p.c : light(p.a, .5)); else for (let j = 0; j < 3; j++) line(c, p.b, .03, z => { const a = j * Math.PI / 3; z.moveTo(x - Math.cos(a) * q, y - Math.sin(a) * q); z.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }); } }
  if (T === 'lava') for (let i = 0; i < 6; i++) { let x = R() * 1.4 - .7, y = -1 + R() * .5; const pts = [[x, y]]; for (let j = 0; j < 5; j++) pts.push([x += R() * .5 - .25, y += .2 + R() * .18]); for (const [q, w] of [[p.b, .13], [p.c, .05]]) line(c, q, w, z => pts.forEach((u, j) => j ? z.lineTo(u[0], u[1]) : z.moveTo(u[0], u[1]))); }
  if (T === 'grid') { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const X = x * .34 + (y % 2 ? .17 : 0), Y = y * .29; starPath(c, X, Y, .165, 3, 1); c.fillStyle = (x + y * 2 + 20) % 5 === 0 ? p.c : (x + y + 20) % 2 ? p.b : light(p.a, .18); c.fill(); } }
  if (T === 'notes') for (let i = 0; i < 8; i++) { const x = -.72 + (i % 3) * .66 + (Math.floor(i / 3) % 2) * .3, y = -.6 + Math.floor(i / 3) * .6; ell(c, x, y + .14, .1, .075, i % 2 ? p.b : p.c, -.3); line(c, i % 2 ? p.b : p.c, .045, z => { z.moveTo(x + .09, y + .12); z.lineTo(x + .09, y - .2); z.quadraticCurveTo(x + .22, y - .16, x + .22, y - .02); }); }
  if (T === 'rays') { circ(c, 0, 0, .82, light(p.a, .25)); }
  /* soft shadow and shine */
  c.beginPath(); c.arc(0, 0, 1.02, 0, TAU); c.arc(-.3, -.26, 1.02, 0, TAU, true); c.fillStyle = 'rgba(43,16,56,.17)'; c.fill();
  ell(c, -.45, -.6, .3, .13, 'rgba(255,255,255,.45)', -.6);
  c.restore();
  circ(c, 0, 0, 1); c.strokeStyle = dark(p.a, .35); c.lineWidth = .045; c.stroke();
  if (o.face) { const bl = ((o.t || 0) + (p.b.charCodeAt(2) % 5)) % 4 < .14; ell(c, 0, .1, .46, .33, 'rgba(255,255,255,.55)'); cuteEyes(c, 0, .05, .2, .1, { blink: bl, sleepy: o.sleepy }); mouth(c, 0, .22, .09, { talk: o.talk }); cheeks(c, .2, .34, .07); }
  if (p.ring) { c.save(); c.rotate(-.32); c.beginPath(); c.ellipse(0, 0, 1.62, .44, 0, 0, Math.PI); c.strokeStyle = p.ring; c.lineWidth = .2; c.stroke(); c.beginPath(); c.ellipse(0, .02, 1.62, .44, 0, 0, Math.PI); c.strokeStyle = light(p.ring, .5); c.lineWidth = .06; c.stroke(); c.restore(); }
  c.restore();
}
const HOME_PLANET = { t: 'clouds', a: '#4aa8f0', b: '#6fd08c', c: '#ffffff' };

/* ---------- space backgrounds ---------- */
const skyCache = {};
function skyImage(gal, w, h) {
  const key = gal + '|' + Math.round(w / 40) + '|' + Math.round(h / 40); if (skyCache.key === key) return skyCache.img;
  const G = GALAXIES[gal], cv = document.createElement('canvas'), k = .5; cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'), R = seeded(gal * 31 + 5); c.scale(k, k);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, G.sky[0]); g.addColorStop(1, G.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const x = R() * w, y = R() * h, r = (.25 + R() * .3) * Math.max(w, h), q = c.createRadialGradient(x, y, 0, x, y, r), col = hexRgb(G.glow[i % 2]).join(','); q.addColorStop(0, `rgba(${col},.2)`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  skyCache.key = key; skyCache.img = cv; return cv;
}
const STARS = Array.from({ length: 150 }, (_, i) => { const r = seeded(i * 17 + 11); return { x: r(), y: r(), z: .25 + r() * .75, s: r(), k: r() < .16 }; });
function drawSky(c, gal, w, h, t, scroll = 0) {
  c.drawImage(skyImage(gal, w, h), 0, 0, w, h);
  const n = Math.min(STARS.length, Math.round(w * h / 5200) + 40), G = GALAXIES[gal];
  for (let i = 0; i < n; i++) { const s = STARS[i], y = ((s.y * h * 1.1 + scroll * s.z) % (h * 1.1)) - h * .05, tw = .55 + .45 * Math.sin(t * (1 + s.s * 2) + i); c.globalAlpha = .35 + tw * .6; if (s.k) { starPath(c, s.x * w, y, 3 + s.z * 5, 4, .28); c.fillStyle = i % 2 ? '#ffffff' : G.glow[1]; c.fill(); } else circ(c, s.x * w, y, .7 + s.z * 1.5, '#ffffff'); }
  c.globalAlpha = 1;
}

/* ---------- ground scenes ---------- */
function decor(c, kind, i, s, t) {   /* stands on y=0 */
  const R = seeded(i * 13 + kind.length), q = Math.floor(R() * 4), sway = Math.sin(t * 1.2 + i) * .03, col = ['#ff7fb8', '#3ec6ff', '#ffd23f', '#5fe0b5'][q];
  c.save(); c.scale(s, s); c.rotate(sway);
  const stem = (h, w, k) => { rrect(c, -w / 2, -h, w, h, w / 2, k); edge(c, k, .05); };
  switch (kind) {
    case 'candy': if (i % 3 === 0) { line(c, '#fff', .24, z => { z.moveTo(0, 0); z.lineTo(0, -1.3); z.arc(.3, -1.3, .3, Math.PI, 0); }); c.setLineDash([.16, .2]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.3); c.arc(.3, -1.3, .3, Math.PI, 0); c.strokeStyle = '#ff5f6d'; c.lineWidth = .24; c.stroke(); c.setLineDash([]); } else { stem(1.1, .12, '#fff'); circ(c, 0, -1.4, .48, col); edge(c, col, .06); line(c, '#fff', .1, z => { for (let a = 0; a < 10; a += .3) z.lineTo(Math.cos(a) * a * .04, -1.4 + Math.sin(a) * a * .04); }); } break;
    case 'cookie': stem(.9, .16, '#fff0d8'); circ(c, 0, -1.2, .5, '#d99452'); edge(c, '#d99452', .06); [[-.2, -1.35], [.2, -1.3], [0, -1.05], [-.25, -1.02]].forEach(([x, y]) => circ(c, x, y, .08, '#6b3a1c')); break;
    case 'mushroom': stem(.7, .34, '#fff4e0'); c.beginPath(); c.arc(0, -.65, .62, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill(); edge(c, col, .06); circ(c, -.25, -.9, .1, '#fff'); circ(c, .2, -.95, .13, '#fff'); break;
    case 'yarn': circ(c, 0, -.45, .46, col); edge(c, col, .06); for (let j = -2; j < 3; j++) line(c, light(col, .5), .05, z => z.arc(j * .1, -.45 + j * .1, .3, .4 + j * .3, 2.4 + j * .3)); break;
    case 'flowers': line(c, '#3d9c4f', .1, z => { z.moveTo(0, 0); z.quadraticCurveTo(.1, -.4, 0, -.85); }); ell(c, .18, -.35, .18, .08, '#5fc46b', -.5); flower(c, 0, -1, .42, col === '#ffd23f' ? '#ffffff' : col, '#ffd23f'); break;
    case 'trees': stem(.8, .26, '#9a6a42'); for (const [x, y, r] of [[-.35, -1, .42], [.35, -1, .42], [0, -1.4, .5], [0, -.95, .45]]) circ(c, x, y, r + .05, '#2c7a45'); for (const [x, y, r] of [[-.35, -1, .42], [.35, -1, .42], [0, -1.4, .5], [0, -.95, .45]]) circ(c, x, y, r, '#4bbd68'); circ(c, -.2, -1.5, .1, '#8be09a'); if (i % 2) { circ(c, .25, -1.1, .1, '#ff5f6d'); circ(c, -.3, -.95, .1, '#ff5f6d'); } break;
    case 'shells': if (i % 2) { c.beginPath(); c.moveTo(0, 0); for (let j = 0; j <= 6; j++) { const a = Math.PI + j * Math.PI / 6; c.lineTo(Math.cos(a) * .52, Math.sin(a) * .62); } c.closePath(); c.fillStyle = '#ffb8d2'; c.fill(); edge(c, '#ffb8d2', .06); for (let j = 1; j < 6; j++) line(c, '#ff8db5', .04, z => { const a = Math.PI + j * Math.PI / 6; z.moveTo(0, -.03); z.lineTo(Math.cos(a) * .44, Math.sin(a) * .52); }); } else { for (const x of [-.24, 0, .24]) line(c, x ? '#ff8a6b' : '#ffb36b', .15, z => { z.moveTo(x * .4, 0); z.quadraticCurveTo(x * 2, -.5, x * 1.4 + sway * 5, -1.05); }); } break;
    case 'ice': poly(c, [[-.4, 0], [-.3, -.8], [0, -1.3], [.22, -.85], [.4, 0]], '#bfeaff'); edge(c, '#8fcdf0', .06); poly(c, [[-.22, -.1], [-.18, -.75], [0, -1.12], [-.02, -.1]], '#f2fcff'); break;
    case 'clouds': for (const [x, y, r] of [[-.42, -.25, .3], [.42, -.25, .3], [0, -.45, .42]]) circ(c, x, y, r, '#ffffff'); star(c, 0, -.4, .16, '#ffd23f'); break;
    case 'pencils': c.rotate((q - 1.5) * .1); rrect(c, -.2, -1.2, .4, 1.2, .04, col); edge(c, col, .06); poly(c, [[-.2, -1.2], [0, -1.62], [.2, -1.2]], '#ffe3b8'); edge(c, '#e0b070', .05); poly(c, [[-.07, -1.48], [0, -1.62], [.07, -1.48]], col); break;
    case 'castle': for (const x of [-.45, .45]) { rrect(c, x - .2, -1.1, .4, 1.1, .03, '#ffd0e6'); edge(c, '#ffb3d6', .05); poly(c, [[x - .28, -1.1], [x, -1.65], [x + .28, -1.1]], '#8ec9ff'); edge(c, '#8ec9ff', .05); } rrect(c, -.35, -.75, .7, .75, .03, '#fff0f8'); edge(c, '#ffb3d6', .05); rrect(c, -.14, -.42, .28, .42, [.14, .14, 0, 0], '#a66bff'); break;
    case 'gears': c.save(); c.translate(0, -.6); c.rotate(t * .5 * (i % 2 ? 1 : -1)); for (let j = 0; j < 8; j++) { c.save(); c.rotate(j * TAU / 8); rrect(c, -.12, -.62, .24, .3, .05, col); c.restore(); } circ(c, 0, 0, .46, col); circ(c, 0, 0, .2, '#fff'); c.restore(); break;
    case 'volcano': poly(c, [[-.8, 0], [-.26, -1.05], [.26, -1.05], [.8, 0]], '#8a5148'); edge(c, '#8a5148', .06); c.beginPath(); c.moveTo(-.26, -1.05); c.lineTo(.26, -1.05); c.lineTo(.3, -.75); c.quadraticCurveTo(.18, -.55, .1, -.8); c.quadraticCurveTo(0, -.5, -.12, -.78); c.quadraticCurveTo(-.24, -.62, -.3, -.8); c.closePath(); c.fillStyle = '#ffa03d'; c.fill(); for (let j = 0; j < 3; j++) { const a = (t * .5 + j / 3) % 1; circ(c, Math.sin(j * 4) * .14, -1.15 - a * .7, .12 * (1 - a), '#ffd23f'); } break;
    case 'chest': rrect(c, -.55, -.5, 1.1, .5, .06, '#a8693a'); edge(c, '#a8693a', .06); c.beginPath(); c.arc(0, -.5, .55, Math.PI, 0); c.closePath(); c.fillStyle = '#c17f48'; c.fill(); edge(c, '#a8693a', .06); rrect(c, -.12, -.62, .24, .28, .05, '#ffd23f'); break;
    case 'cactus': rrect(c, -.2, -1.25, .4, 1.25, .2, '#5cb85f'); edge(c, '#5cb85f', .06); line(c, '#3f8f48', .27, z => { z.moveTo(-.2, -.55); z.lineTo(-.5, -.55); z.lineTo(-.5, -.9); }); line(c, '#5cb85f', .2, z => { z.moveTo(-.15, -.55); z.lineTo(-.5, -.55); z.lineTo(-.5, -.9); }); flower(c, 0, -1.3, .2, '#ff8fc0'); break;
    case 'crystals': for (const [x, h, r, k] of [[-.3, .8, -.25, '#8f7bff'], [.3, .9, .22, '#5de0f0'], [0, 1.3, 0, '#c9a8ff']]) { c.save(); c.translate(x, 0); c.rotate(r); poly(c, [[-.17, 0], [-.2, -h], [0, -h - .25], [.2, -h], [.17, 0]], k); edge(c, k, .05); poly(c, [[-.1, -.08], [-.12, -h], [0, -h - .14], [-.02, -.08]], light(k, .5)); c.restore(); } break;
    case 'notes': c.translate(0, -Math.abs(Math.sin(t * 2 + i)) * .2); ell(c, -.12, -.2, .26, .19, col, -.3); edge(c, col, .05); line(c, dark(col, .3), .1, z => { z.moveTo(.1, -.24); z.lineTo(.1, -1.15); z.quadraticCurveTo(.45, -1.05, .42, -.65); }); break;
    case 'gifts': rrect(c, -.45, -.75, .9, .75, .06, col); edge(c, col, .06); c.fillStyle = '#fff'; c.fillRect(-.08, -.75, .16, .75); rrect(c, -.52, -.86, 1.04, .22, .05, light(col, .25)); edge(c, col, .05); bowShape(c, 0, -.95, .3, '#ff4f98'); break;
    case 'pines': case 'xmas': stem(.4, .22, '#8a5a34'); for (let j = 0; j < 3; j++) { const y = -.3 - j * .42, w = .68 - j * .15; poly(c, [[-w, y], [0, y - .72], [w, y]], '#2f9a68'); edge(c, '#2f9a68', .05); } if (kind === 'pines') { poly(c, [[-.2, -1.62], [0, -1.86], [.2, -1.62]], '#fff'); } else { star(c, 0, -1.9, .17, '#ffd23f'); [[-.35, -.42], [.3, -.5], [0, -.75], [-.2, -1.02], [.22, -1.08], [0, -1.35]].forEach(([x, y], j) => circ(c, x, y, .08, Math.floor(t * 2 + j) % 2 ? RAIN[j % 6] : light(RAIN[j % 6], .5))); } break;
    case 'flag': rrect(c, -.05, -1.6, .1, 1.6, .05, '#fff'); c.beginPath(); c.moveTo(.05, -1.55); c.quadraticCurveTo(.4, -1.68 + sway * 2, .95, -1.5); c.lineTo(.95, -.98); c.quadraticCurveTo(.4, -1.14, .05, -1); c.closePath(); c.fillStyle = '#ff5fa8'; c.fill(); edge(c, '#ff5fa8', .05); star(c, .45, -1.3, .15, '#ffd23f'); break;
    case 'lamp': rrect(c, -.05, -1.2, .1, 1.2, .05, '#fff'); circ(c, 0, -1.4, .5, 'rgba(255,240,150,.25)'); c.beginPath(); c.arc(0, -1.4, .32, .6, 5.2); c.quadraticCurveTo(-.05, -1.4, .26, -1.22); c.closePath(); c.fillStyle = '#fff0a0'; c.fill(); edge(c, '#e8b03a', .05); break;
    case 'tele': line(c, '#8d86a0', .09, z => { z.moveTo(0, -.7); z.lineTo(-.35, 0); z.moveTo(0, -.7); z.lineTo(.35, 0); z.moveTo(0, -.7); z.lineTo(0, 0); }); c.save(); c.translate(0, -.8); c.rotate(-.6); rrect(c, -.55, -.17, .8, .34, .08, '#a66bff'); edge(c, '#a66bff', .05); rrect(c, .2, -.22, .5, .44, .08, '#ffd23f'); edge(c, '#ffd23f', .05); c.restore(); break;
    case 'slide': RAIN.slice(0, 5).forEach((k, j) => line(c, k, .11, z => { z.moveTo(-.5 + j * .02, -1.35 + j * .1); z.bezierCurveTo(-.1, -1.3 + j * .1, .1, -.12 + j * .02, .95, -.05 + j * .02); })); rrect(c, -.72, -1.35, .12, 1.35, .05, '#fff'); rrect(c, -.45, -1.2, .12, 1.2, .05, '#fff'); for (let j = 0; j < 4; j++) rrect(c, -.7, -1.05 + j * .28, .34, .08, .04, '#ffd23f'); break;
    case 'fountain': ell(c, 0, -.12, .8, .2, '#dfe3f5'); edge(c, '#aab2d4', .05); ell(c, 0, -.18, .66, .13, '#6fd3ff'); rrect(c, -.1, -.8, .2, .65, .05, '#dfe3f5'); star(c, 0, -.95, .24, '#ffd23f'); for (let j = 0; j < 8; j++) { const a = (t * .8 + j / 8) % 1, d = j % 2 ? 1 : -1; circ(c, d * a * .6, -1 - Math.sin(a * Math.PI) * .45 + a * .85, .06, '#bfeaff'); } break;
  }
  c.restore();
}
function drawGround(c, w, h, g, dec, t, o = {}) {
  const hy = h * (o.hy || .68), s = Math.min(w, h) * .13;
  const q = c.createLinearGradient(0, 0, 0, hy); q.addColorStop(0, g[0]); q.addColorStop(1, g[1]); c.fillStyle = q; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const z = STARS[i]; c.globalAlpha = .5; starPath(c, z.x * w, z.y * hy * .55, 2 + z.z * 3.5, 4, .3); c.fillStyle = '#fff'; c.fill(); } c.globalAlpha = 1;
  if (o.moon) { c.save(); c.translate(w * .84, h * .2); drawPlanet(c, o.moon, Math.min(w, h) * .08, { t }); c.restore(); }
  const hill = (y, a, f, col) => { c.beginPath(); c.moveTo(0, h); c.lineTo(0, y); for (let x = 0; x <= w; x += 12) c.lineTo(x, y + Math.sin(x / w * f + a) * h * .035); c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill(); };
  hill(hy - h * .06, 1, 5, mix(g[2], g[1], .5)); const R = seeded(dec.length * 5 + 3);
  const n = clamp(Math.round(w / 150), 3, 9);
  for (let i = 0; i < n; i++) { const x = (i + .2 + R() * .6) / n * w; c.save(); c.translate(x, hy - h * .035 + R() * h * .02); decor(c, dec, i, s * (.55 + R() * .25), t); c.restore(); }
  hill(hy, 0, 4, g[2]); hill(hy + h * .12, 2, 5, dark(g[2], .06));
  for (let i = 0; i < 2; i++) { c.save(); c.translate(i ? w * .95 : w * .04, hy + h * (i ? .16 : .13)); decor(c, dec, i + 7, s * 1.15, t); c.restore(); }
}

/* ---------- shop item pictures ---------- */
function drawItem(c, it, s, prof, t = 0) {
  const look = prof ? prof.look : null; c.save();
  if (it.paint) { c.translate(0, s * .08); drawShip(c, { base: prof.ship.base, paint: it.paint, top: '' }, look, s * .72, { t }); }
  else if (it.top) { c.translate(0, s * .22); drawShip(c, { ...prof.ship, blast: 1, top: it.top }, look, s * .66, { t }); }
  else if (it.trail) { c.translate(0, -s * .3); drawShip(c, { ...prof.ship, blast: 1 }, look, s * .46, { t }); for (let i = 0; i < 5; i++) { c.save(); c.translate(Math.sin(i * 2.2) * s * .3, s * (.66 + i * .14)); trailBit(c, it.trail, s * .13, i); c.restore(); } }
  else if (it.acc || it.suit) { c.translate(0, s * .12); drawKid(c, { ...look, acc: it.acc || look.acc, suit: it.suit || look.suit }, s * .8, { t }); }
  else if (it.pet) { drawPet(c, it.pet, s * .72, t); }
  else if (it.deco) { c.translate(0, s * .8); decor(c, it.deco, 2, s * .95, t); }
  else if (it.up) upIcon(c, it.up, s, prof, t);
  c.restore();
}
const PETS = {
  cat: { b: 'round', a: '#c9b8ff', t: '#f3edff', e: 'cat', x: 'stripes' }, pup: { b: 'round', a: '#ffd9a0', t: '#fff6e5', e: 'floppy', x: 'patch' },
  bun: { b: 'round', a: '#ffd3e6', t: '#ffffff', e: 'bunny', x: 'none' }, dragon: { b: 'egg', a: '#7fe0a0', t: '#fff3b8', e: 'horns', x: 'dragon' },
};
function drawPet(c, id, s, t) { drawCritter(c, PETS[id], s, { t }); c.save(); c.scale(s, s); circ(c, 0, -.02, 1.08); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .05; c.stroke(); c.restore(); }
function trailBit(c, k, s, i) {
  if (k === 'heart') heart(c, 0, 0, s, i % 2 ? '#ff5fa8' : '#ffb3d6'); else if (k === 'star') star(c, 0, 0, s, i % 2 ? '#ffd23f' : '#fff3b0');
  else if (k === 'bubble') { circ(c, 0, 0, s, 'rgba(190,240,255,.45)'); c.strokeStyle = '#fff'; c.lineWidth = s * .16; c.stroke(); } else if (k === 'flower') flower(c, 0, 0, s * 1.1, i % 2 ? '#ff9dcb' : '#ffffff');
  else if (k === 'rainbow') circ(c, 0, 0, s * .9, RAIN[i % 6]); else circ(c, 0, 0, s * .7, i % 2 ? '#fff3b0' : '#ffb36b');
}
function upIcon(c, [k, n], s, prof, t) {
  c.scale(s, s);
  if (k === 'blast') { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .42; star(c, Math.cos(a) * .72, .45 + Math.sin(a) * .95, .2, n > 3 ? RAIN[i] : '#ffd23f'); } rrect(c, -.28, .2, .56, .6, .18, '#ff7fb8'); edge(c, '#ff7fb8', .06); }
  if (k === 'magnet') { line(c, '#a3223a', .42, z => { z.arc(0, -.05, .45, Math.PI, 0); z.lineTo(.45, .5); z.moveTo(-.45, -.05); z.lineTo(-.45, .5); }); line(c, '#ff5f6d', .3, z => { z.arc(0, -.05, .45, Math.PI, 0); z.lineTo(.45, .5); z.moveTo(-.45, -.05); z.lineTo(-.45, .5); }); for (const d of [-1, 1]) rrect(c, d * .45 - .17, .42, .34, .24, .05, '#fff'); if (n > 1) star(c, 0, -.82, .16, '#ffd23f'); }
  if (k === 'bag') { c.beginPath(); c.moveTo(-.3, -.4); c.bezierCurveTo(-1, .1, -.8, .85, 0, .85); c.bezierCurveTo(.8, .85, 1, .1, .3, -.4); c.closePath(); c.fillStyle = n > 20 ? '#ffc93c' : '#a66bff'; c.fill(); edge(c, '#7436d6', .06); rrect(c, -.36, -.52, .72, .18, .08, '#ffd23f'); c.save(); c.translate(0, .25); drawGem(c, 'pink', .34); c.restore(); for (const x of [-.22, .05, .28]) { c.save(); c.translate(x, -.66); drawGem(c, x ? 'blue' : 'green', .18); c.restore(); } }
  if (k === 'shield') { circ(c, 0, 0, .85, 'rgba(150,230,255,.4)'); c.lineWidth = .09; c.strokeStyle = n > 4 ? '#ff7fb8' : '#fff'; c.stroke(); if (n > 4) { circ(c, 0, 0, .74); c.strokeStyle = '#ffd23f'; c.stroke(); } heart(c, 0, .02, .4, '#ff5fa8'); }
  if (k === 'engine') { rrect(c, -.34, -.7, .68, .75, .2, '#8ea3c9'); edge(c, '#8ea3c9', .06); rrect(c, -.45, -.05, .9, .22, .08, '#ffd23f'); edge(c, '#ffd23f', .05); const f = .1 * Math.sin(t * 20); for (const [w, h, q] of [[.32, .75 + f, '#ff7a3d'], [.18, .5 + f, '#ffd23f']]) { c.beginPath(); c.moveTo(-w, .17); c.quadraticCurveTo(0, .17 + h * 2, w, .17); c.closePath(); c.fillStyle = q; c.fill(); } if (n > 2) for (const d of [-1, 1]) star(c, d * .7, -.35, .15, '#ff7fb8'); }
}

/* ---------- a tiny shape for shape questions ---------- */
function drawShape(c, name, s, col) {
  c.save(); c.scale(s, s); const e = () => edge(c, col, .08);
  if (name === 'circle') circ(c, 0, 0, .8, col); if (name === 'square') rrect(c, -.7, -.7, 1.4, 1.4, .06, col); if (name === 'triangle') poly(c, [[0, -.8], [.85, .7], [-.85, .7]], col);
  if (name === 'star') { starPath(c, 0, .05, .95, 5, .45); c.fillStyle = col; c.fill(); } if (name === 'heart') heart(c, 0, .05, .85, col); if (name === 'rectangle') rrect(c, -.92, -.5, 1.84, 1, .06, col);
  if (name === 'diamond') poly(c, [[0, -.95], [.62, 0], [0, .95], [-.62, 0]], col); if (name === 'oval') ell(c, 0, 0, .92, .6, col); e(); c.restore();
}

/* A <canvas> element with something drawn on it; animated ones redraw while on the page. */
const liveCanvases = new Set();
function pic(size, draw, live = false, cls = '') {
  const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1), [w, h] = Array.isArray(size) ? size : [size, size];
  cv.width = w * d; cv.height = h * d; cv.style.aspectRatio = w + ' / ' + h; cv.style.width = w + 'px'; cv.className = 'pic ' + cls; cv.setAttribute('aria-hidden', 'true');
  const c = cv.getContext('2d'); cv.paint = t => { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2); draw(c, t, w, h); };
  cv.paint(1); if (live) liveCanvases.add(cv); return cv;
}
function paintLive(t) { for (const cv of liveCanvases) { if (cv.isConnected) { cv.seen = 1; cv.paint(t); } else if (cv.seen || (cv.age = (cv.age || 0) + 1) > 600) liveCanvases.delete(cv); } }
