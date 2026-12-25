/* Screens, pop-up cards, controller and keyboard control, sparkles. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
/* h('div', {class:'x', onclick:fn}, child, 'text') builds an element. Text is always set as text, never as HTML. */
function h(tag, props, ...kids) {
  const e = document.createElement(tag); props = props || {};
  for (const k in props) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'data') Object.assign(e.dataset, v); else e.setAttribute(k, v === true ? '' : v); }
  for (const k of kids.flat(3)) if (k !== null && k !== undefined && k !== false && k !== true) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  if (tag === 'button' && !props.type) e.type = 'button'; return e;
}
const ICONS = {
  hear: '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.7 6a9 9 0 0 1 0 12" fill="none"/>',
  mic: '<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8 22h8" fill="none"/>',
  back: '<path d="M14.5 4.5 7 12l7.5 7.5" fill="none"/>', next: '<path d="M9.500 4.5 17 12l-7.500 7.5" fill="none"/>', ok: '<path d="m4.500 12.500 5 5.500L20 6.500" fill="none"/>', no: '<path d="M5 5l14 14M19 5 5 19" fill="none"/>',
  bulb: '<path d="M8.500 16.500C6 14.800 5 12.700 5 10a7 7 0 0 1 14 0c0 2.700-1 4.800-3.500 6.500z" fill="#fff6b8"/><path d="M9 20h6M10 22.500h4" fill="none"/>',
  gear: '<path d="M12 2.500l1.700 2.900 3.300-.700.400 3.400 3.100 1.400-1.700 2.900 1.700 2.900-3.100 1.300-.400 3.400-3.300-.700L12 22.500l-1.700-3.200-3.300.700-.400-3.400-3.100-1.300 1.700-2.900-1.700-2.900 3.100-1.400L7 4.700l3.300.700z" fill="#fff"/><circle cx="12" cy="12.400" r="3" fill="none"/>',
  home: '<path d="M3 11.500 12 3.500l9 8M5.500 10v10.500h13V10" fill="#fff"/><path d="M10 20.500v-6h4v6" fill="none"/>', pause: '<path d="M8 5v14M16 5v14" fill="none"/>', play: '<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>',
  pad: '<path d="M7 7h10c3.500 0 5 5.500 5 9.500 0 2.500-3 3-4.500 1L15.500 15h-7l-2 2.500c-1.500 2-4.500 1.500-4.500-1C2 12.500 3.500 7 7 7z" fill="#fff"/><path d="M8 9.500v4M6 11.500h4" fill="none"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><circle cx="17" cy="12.500" r=".6" fill="currentColor"/>',
  star: '<path d="m12 2.800 2.800 6 6.500.8-4.800 4.500 1.300 6.500L12 17.400l-5.800 3.200 1.300-6.500L2.700 9.600l6.500-.8z" fill="#ffd23f"/>', nostar: '<path d="m12 2.800 2.800 6 6.500.8-4.800 4.500 1.300 6.500L12 17.400l-5.800 3.200 1.300-6.500L2.700 9.600l6.500-.8z" fill="#ffffff66"/>',
  plus: '<path d="M12 4v16M4 12h16" fill="none"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="3" fill="#fff"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/>', heart: '<path d="M12 21C4 15 2.500 11 3.500 7.500 4.800 3.700 9.800 3.500 12 7.500c2.200-4 7.200-3.800 8.500 0C21.500 11 20 15 12 21z" fill="#ff5fa8"/>',
};
const icon = (n, cls = '') => { const s = h('span', { class: 'ico ' + cls, 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`; return s; };
function btn(label, fn, o = {}) {
  return h('button', { class: 'btn ' + (o.cls || ''), 'aria-label': o.aria || label || o.icon, title: o.title, data: o.data, disabled: o.disabled, onclick: e => { Snd.start(); Snd.play(o.snd || 'tap'); buzz(12); fn && fn(e); } }, o.icon && icon(o.icon), o.pic, label && h('span', {}, label));
}

/* ---------- screens and layers ---------- */
const UI = { back: null, name: '', layers: [], scene: null, t: 0 };
const ui = $('#ui'), layersEl = $('#layers');
function screen(name, o, ...kids) {
  closeLayers(); ui.className = o.cls || ''; document.body.classList.toggle('flying', name === 'fly'); ui.replaceChildren(...kids.flat(2).filter(Boolean)); UI.name = name; UI.back = o.back || null; UI.scene = o.scene || UI.scene; if (o.music) Snd.setTrack(o.music); refocus();
}
function layer(el, o = {}) {
  const L = h('div', { class: 'layer ' + (o.cls || ''), role: 'dialog', 'aria-modal': 'true' }, el); L.back = o.back || null; L.prev = document.activeElement; layersEl.append(L); UI.layers.push(L); refocus();
  L.close = () => { const i = UI.layers.indexOf(L); if (i < 0) return; UI.layers.splice(i, 1); L.remove(); if (L.prev && L.prev.isConnected && Pads.mode !== 'touch') L.prev.focus({ preventScroll: true }); else refocus(); }; return L;
}
function closeLayers() { UI.layers.forEach(l => l.remove()); UI.layers = []; }
const topLayer = () => UI.layers[UI.layers.length - 1] || ui;
function focusables() { return $$('button:not([disabled]):not([data-nonav]),input,textarea,a[href]', topLayer()).filter(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }); }
function refocus() { if (Pads.mode === 'touch') { document.activeElement?.blur?.(); return; } setTimeout(() => { const L = topLayer(); if (L.contains(document.activeElement) && document.activeElement !== document.body) return; const f = $('[data-first]', L) || focusables()[0]; f && f.focus({ preventScroll: true }); }, 30); }
let sayTimer = 0;
function moveFocus(dx, dy) {
  const all = focusables(), cur = document.activeElement; if (!all.length) return; if (!all.includes(cur)) { (($('[data-first]', topLayer())) || all[0]).focus(); return; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
  for (const e of all) { if (e === cur) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, main = dx ? x * dx : y * dy, off = dx ? Math.max(0, Math.abs(y) - (a.height + r.height) / 4) : Math.max(0, Math.abs(x) - (a.width + r.width) / 4); if (main < 6) continue; const sc = main + off * 2.6; if (sc < bs) { bs = sc; best = e; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); Snd.play('move'); clearTimeout(sayTimer); const lab = best.dataset.say !== undefined ? best.dataset.say : best.getAttribute('aria-label'); if (lab) sayTimer = setTimeout(() => { if (!Voice.talking && !Mic.busy && document.activeElement === best) Voice.say(lab, { quiet: true }); }, 550); }
}
function goBack() { const L = UI.layers[UI.layers.length - 1]; if (L) { if (L.back) L.back(); } else if (UI.back) UI.back(); }
function pressHint() { const b = $('[data-hint]', topLayer()); b && b.click(); }

/* ---------- controller and keyboard ---------- */
const Pads = {
  mode: 'touch', on: false, x: 0, y: 0, btn: [], was: [], rep: 0, dirWas: '', any: null, kx: 0, ky: 0, keys: {}, id: '',
  setMode(m) { if (this.mode === m) return; this.mode = m; document.body.dataset.input = m; if (m !== 'touch' && UI.name !== 'fly') refocus(); },
  poll(dt) {
    let g = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected) { if (!g || p.buttons.some(b => b.pressed)) g = p; } } catch (e) {}
    this.on = !!g; if (!g) { this.x = this.y = 0; this.btn = []; return; } this.id = g.id;
    const b = g.buttons.map(q => q.pressed || q.value > .5), dz = v => Math.abs(v || 0) < .28 ? 0 : v; let x = dz(g.axes[0]), y = dz(g.axes[1]);
    if (b[14]) x = -1; if (b[15]) x = 1; if (b[12]) y = -1; if (b[13]) y = 1; if (g.mapping !== 'standard' && g.axes.length > 7) { x = x || dz(g.axes[6]); y = y || dz(g.axes[7]); }
    this.x = x; this.y = y; this.was = this.btn; this.btn = b; this.raw = g; if (x || y || b.some(Boolean)) { this.setMode('pad'); }
    b.forEach((v, i) => { if (v && !this.was[i]) this.press(i); });
    if (UI.name !== 'fly' || UI.layers.length) { const d = Math.abs(x) > Math.abs(y) ? (x > .5 ? 'r' : x < -.5 ? 'l' : '') : (y > .5 ? 'd' : y < -.5 ? 'u' : ''); if (d && !this.any) { this.rep -= dt; if (d !== this.dirWas || this.rep <= 0) { this.rep = d !== this.dirWas ? .38 : .17; moveFocus(d === 'r' ? 1 : d === 'l' ? -1 : 0, d === 'd' ? 1 : d === 'u' ? -1 : 0); } } this.dirWas = d; }
  },
  press(i) {
    Snd.start(); if (this.any && this.any(i)) return; if (UI.name === 'fly' && !UI.layers.length) { if (i === 9 || i === 8) Flight.pause(); if (i === 3) Voice.say(Voice.last); return; }
    const f = document.activeElement; if (i === 0) { if (f && topLayer().contains(f) && f.click) f.click(); else refocus(); } else if (i === 1) goBack(); else if (i === 2) pressHint(); else if (i === 3) Voice.say(Voice.last); else if (i === 4 || i === 5) $(i === 4 ? '[data-lb]' : '[data-rb]', topLayer())?.click();
  },
  rumble(ms = 120, s = .4) { try { this.raw && this.on && this.raw.vibrationActuator && this.raw.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s }).catch(() => {}); } catch (e) {} },
};
const DIRKEY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || ''); if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; Snd.start();
  if (k === 'Escape') { e.preventDefault(); if (UI.name === 'fly' && !UI.layers.length) Flight.pause(); else goBack(); return; } if (typing) return;
  const fly = UI.name === 'fly' && !UI.layers.length; if (fly) { Pads.keys[k] = true; if (DIRKEY[k] || k === ' ') e.preventDefault(); if (k === 'p') Flight.pause(); return; }
  if (UI.onKey && UI.onKey(k)) { e.preventDefault(); return; }
  if (DIRKEY[k] && k.startsWith('Arrow')) { e.preventDefault(); Pads.setMode('key'); moveFocus(...DIRKEY[k]); } else if (k === 'Tab' || k === 'Enter' || k === ' ') Pads.setMode('key'); else if (k === 'r') Voice.say(Voice.last); else if (k === 'h') pressHint();
});
addEventListener('keyup', e => { Pads.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
addEventListener('blur', () => { Pads.keys = {}; });
addEventListener('pointerdown', () => { Pads.setMode('touch'); Snd.start(); }, true);
document.addEventListener('contextmenu', e => { if (!/TEXTAREA|INPUT/.test(e.target.tagName)) e.preventDefault(); });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- sparkles over everything ---------- */
const FX = {
  bits: [], cv: $('#fx'), c: $('#fx').getContext('2d'), dirty: false,
  burst(x, y, n = 16, kinds = ['star']) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(120, 460); this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: rand(6, 14), a: rand(TAU), va: rand(-6, 6), life: rand(.6, 1.2), k: pick(kinds), i: randInt(0, 5) }); } },
  at(el, n = 16, kinds) { const r = el.getBoundingClientRect(); this.burst(r.left + r.width / 2, r.top + r.height / 2, n, kinds); },
  rain(n = 70) { for (let i = 0; i < n; i++) this.bits.push({ x: rand(innerWidth), y: rand(-260, -10), vx: rand(-40, 40), vy: rand(60, 220), r: rand(7, 15), a: rand(TAU), va: rand(-5, 5), life: rand(2, 3.4), k: pick(['star', 'heart', 'bit', 'bit']), i: randInt(0, 5) }); },
  fly(from, to, draw, n = 5, done) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); for (let i = 0; i < n; i++) this.bits.push({ go: 1, x0: a.left + a.width / 2 + rand(-20, 20), y0: a.top + a.height / 2 + rand(-20, 20), x1: b.left + b.width / 2, y1: b.top + b.height / 2, p: -i * .1, draw, end: i === n - 1 ? done : null }); },
  draw(dt) {
    const c = this.c; if (!this.bits.length) { if (this.dirty) { c.clearRect(0, 0, innerWidth, innerHeight); this.dirty = false; } return; } this.dirty = true; c.clearRect(0, 0, innerWidth, innerHeight);
    this.bits = this.bits.filter(b => { c.save(); if (b.go) { b.p += dt * 1.7; const p = clamp(b.p, 0, 1), q = p * p * (3 - 2 * p); if (b.p >= 0) { c.translate(lerp(b.x0, b.x1, q), lerp(b.y0, b.y1, q) - Math.sin(q * Math.PI) * 90); b.draw(c); } c.restore(); if (b.p >= 1) { Snd.play('coin'); b.end && b.end(); return false; } return true; }
      b.life -= dt; b.vy += 520 * dt; b.vx *= .985; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; c.globalAlpha = clamp(b.life * 2.5, 0, 1); c.translate(b.x, b.y); c.rotate(b.a); if (b.k === 'star') star(c, 0, 0, b.r, RAIN[b.i]); else if (b.k === 'heart') heart(c, 0, 0, b.r, RAIN[b.i]); else if (GEMS[b.k]) drawGem(c, b.k, b.r); else { c.fillStyle = RAIN[b.i]; c.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2); } c.restore(); return b.life > 0 && b.y < innerHeight + 30; });
  },
};

/* ---------- shared bits ---------- */
const hearBtn = text => h('button', { class: 'say', 'aria-label': 'Hear it again', onclick: () => { Snd.start(); Voice.say(text || Voice.last); } }, icon('hear'));
const bubble = (text, spoken) => h('div', { class: 'bubble' }, h('span', { class: 'grow' }, text), hearBtn(spoken || text));
const gemPic = (k, s = 34) => pic(s, (c, t, w) => drawGem(c, k, w * .42));
const coinPic = (s = 34, ten) => pic(s, (c, t, w) => drawCoin(c, w * .46, ten));
const kidPic = (look, s, live) => pic([s, s * 1.12], (c, t, w) => { c.translate(0, w * .1); drawKid(c, look, w * .42, { t }); }, live);
const facePic = (look, s) => pic(s, (c, t, w) => { c.translate(0, w * .06); c.scale(w * .8, w * .8); drawHead(c, look, { blink: false }); });
const critPic = (k, s, live, st = {}) => pic([s, s * 1.14], (c, t, w) => { c.translate(0, w * .13); drawCritter(c, k, w * (k.b === 'whale' ? .32 : .36), { t, talk: st.quiet ? 0 : Voice.talking ? .35 + .35 * Math.sin(t * 17) : 0, happy: st.happy }); }, live);
const starRow = n => h('span', { class: 'stars' }, [0, 1, 2].map(i => icon(i < n ? 'star' : 'nostar')));
/* A pop-up with one big button. Resolves when it is pressed. */
function tell(o) {
  return new Promise(done => { const fin = () => { Voice.stop(); L.close(); done(); }; const L = layer(h('div', { class: 'card quiz', style: 'width:min(620px,100%);text-align:center;justify-items:center' }, o.pic && h('div', { style: 'display:grid;place-items:center' }, o.pic), o.title && h('h2', { style: 'font-size:clamp(28px,5.500vmin,46px)' }, o.title), o.text && h('p', { style: 'font-size:clamp(19px,2.800vmin + 5px,27px)' }, o.text), o.body, h('div', { class: 'row mid' }, btn(o.ok || 'Yay!', fin, { cls: 'big mint', icon: 'ok', data: { first: 1 } }))), { back: fin }); if (o.party) { FX.rain(); Snd.play('win'); } Voice.say(o.say || [o.title, o.text].filter(Boolean).join('. ')); });
}
