/* The flying part: dodge and shoot asteroids, tickle aliens, collect gems, and fly into the right answers. */
const spriteCache = new Map();
function sprite(key, size, draw) {   /* draw once, reuse */
  const k = key + '|' + Math.round(size); let s = spriteCache.get(k); if (!s) { if (spriteCache.size > 160) spriteCache.clear(); const d = Math.min(2, devicePixelRatio || 1); s = document.createElement('canvas'); s.width = s.height = Math.ceil(size * 2.6 * d); const c = s.getContext('2d'); c.scale(d, d); c.translate(size * 1.3, size * 1.3); draw(c, size); s.lw = size * 2.6; spriteCache.set(k, s); } return s;
}
const put = (c, s, x, y, k = 1) => c.drawImage(s, x - s.lw * k / 2, y - s.lw * k / 2, s.lw * k, s.lw * k);

const Flight = {
  on: false,
  start(pl) {
    return new Promise(done => {
      const F = this; Object.assign(F, { on: true, pl, done, t: 0, prog: 0, shots: [], rocks: [], aliens: [], gems: [], bubs: [], blobs: [], pows: [], parts: [], texts: [], drift: [], loot: { pink: 0, blue: 0, green: 0, gold: 0, rock: 0 }, inv: 0, fire: 0, spawn: 1.5, gemT: 1, alienT: 6, scroll: 0, phase: 'count', phT: 0, goal: null, boss: null, touch: null, power: '', powT: 0, trailT: 0, land: 0, full: false, asking: false, down: false, powNext: .3, bags: bagCount() });
      F.max = hearts(); F.hp = F.max; F.goals = F.makeGoals(); F.crew = P.team.map(i => ({ p: PLANET[i], x: 0, y: 0 })); F.pet = P.pet ? { x: 0, y: 0 } : null; F.x = innerWidth / 2; F.y = innerHeight * .78; F.tx = F.x; F.ty = F.y; F.size(innerWidth, innerHeight);
      F.hud(); F.count();
    });
  },
  size(w, h) { this.w = w; this.h = h; this.U = clamp(Math.sqrt(w * h) / 8, 60, 128); },

  /* ---------- goals to do while flying ---------- */
  makeGoals() {
    const pl = this.pl, L = P.math, R = P.read, g = []; const count = () => { const k = pick(GEM_KEYS), n = L === 1 ? randInt(2, 4) : L === 2 ? randInt(3, 6) : randInt(4, 8); return { type: 'count', k, n, got: 0, area: 'math', skill: 'Counting', head: () => gemPic(k, 44), text: `Get ${n} ${nm(k, n)}!`, say: `Get ${n} ${nm(k, n)}!` }; };
    const bubs = o => ({ type: 'bub', got: 0, need: 2, waves: 0, misses: 0, ...o });
    const letter = () => { const l = pick(EASY_LETTERS); return bubs({ area: 'read', skill: 'Letter names', item: bigL(l), want: l, pool: EASY_LETTERS.filter(x => x !== l), head: () => h('b', {}, bigL(l)), show: bigL, text: 'Fly into this letter!', say: `Find the letter ${l.toUpperCase()}! ${l.toUpperCase()} says ${LETTERS[l][0]}.`, yes: `${l.toUpperCase()}! ${LETTERS[l][0]}, ${LETTERS[l][1]}!`, no: v => `That is ${v.toUpperCase()}. Find ${l.toUpperCase()}!` }); };
    const starts = () => { const l = pick(EASY_LETTERS), snd = LETTERS[l][0]; return bubs({ area: 'read', skill: 'First sounds', item: bigL(l), want: l, pool: EASY_LETTERS.filter(x => LETTERS[x][0] !== snd), head: () => h('b', {}, bigL(l)), show: v => LETTERS[v][2], text: 'What starts with this?', say: `Find something that starts with ${l.toUpperCase()}! ${snd}, ${snd}.`, yes: `${LETTERS[l][1]}! ${LETTERS[l][1]} starts with ${l.toUpperCase()}!`, no: v => `${LETTERS[v][1]} starts with ${v.toUpperCase()}. Find ${l.toUpperCase()}!`, need: 1 }); };
    const word = () => { const w = pick(WORDS.filter(x => x.lvl === clamp(R, 2, 3))); return bubs({ area: 'read', skill: 'Reading words', item: w.w, want: w.w, pool: WORDS.filter(x => x.lvl === w.lvl && x.w !== w.w).map(x => x.w), head: () => h('b', {}, w.pic), show: v => v, wide: 1, text: 'Fly into the word!', say: `Find the word ${w.w}! ${w.parts.map((p, i) => chunkSay(w, i)).join(', ')}.`, yes: `${w.w}! You read it!`, no: v => `That says ${v}. Find ${w.w}!` }); };
    const number = () => { const hi = L === 1 ? 10 : L === 2 ? 20 : 100, n = randInt(1, hi); return bubs({ area: 'math', skill: 'Reading numbers', item: String(n), want: n, pool: [n + 1, n - 1, n + 3, n + 10, n - 2, n + 5, n - 10].filter(x => x >= 0 && x <= hi + 5), head: () => icon('hear'), show: String, text: 'Listen for the number!', say: `Find the number ${n}!`, yes: `${n}! That is right!`, no: v => `That is ${v}. Find ${n}!` }); };
    const sum = () => { const S = Math.min(ML().sum, 20), minus = Math.random() < .4; let a, b, r; if (minus) { a = randInt(2, S); b = randInt(1, Math.min(a, 9)); r = a - b; } else { r = randInt(2, S); a = randInt(Math.max(1, r - 9), r - 1); b = r - a; } return bubs({ area: 'math', skill: minus ? 'Taking away' : 'Adding', item: `${a} ${minus ? '−' : '+'} ${b}`, want: r, pool: [r + 1, r - 1, r + 2, r - 2, r + 3].filter(x => x >= 0), head: () => h('b', {}, `${a} ${minus ? '−' : '+'} ${b}`), show: String, text: 'Fly into the answer!', say: `${a} ${minus ? 'take away' : 'plus'} ${b}. Find the answer!`, yes: `${a} ${minus ? 'take away' : 'plus'} ${b} is ${r}!`, no: v => `That is ${v}. What is ${a} ${minus ? 'take away' : 'plus'} ${b}?`, need: 1 }); };
    const shape = () => { const s = pick(SHAPES.slice(0, L === 1 ? 5 : 8)); return bubs({ area: 'math', skill: 'Shapes', item: s, want: s, pool: SHAPES.filter(x => x !== s), head: () => icon('hear'), draw: (c, v, r) => drawShape(c, v, r * .62, RAIN[SHAPES.indexOf(v) % 6]), text: `Find the ${s}!`, say: `Find the ${s}!`, yes: `${s}!`, no: v => `That is ${/^[aeiou]/.test(v) ? 'an' : 'a'} ${v}. Find the ${s}!` }); };
    const reads = R === 1 ? [letter, letter, starts] : R < 4 ? [letter, starts, word, word] : [word, word, starts], maths = L === 1 ? [number, shape, count, sum] : [sum, sum, number, shape];
    if (!P.stats.flights) { g.push({ at: .12, ...count() }, { at: .55, ...letter() }); g[0].k = 'pink'; g[0].n = 3; g[0].text = 'Get 3 pink diamonds!'; g[0].say = 'Get 3 pink diamonds! Fly into them!'; g[0].head = () => gemPic('pink', 44); }
    else { g.push({ at: .1, ...count() }, { at: .4, ...pick(reads)() }, { at: .7, ...pick(maths)() }); if (Math.random() < .4) [g[1], g[2]] = [{ ...g[2], at: .4 }, { ...g[1], at: .7 }]; }
    if (pl.i % 5 === 4) { if (g.length > 2) g.splice(randInt(1, 2), 1); g.push({ at: .9, type: 'boss' }); } return g;
  },
  nextGoal() {
    const g = this.goals[0]; if (!g || this.goal || this.prog < g.at) return; this.goals.shift(); this.goal = g; g.t0 = this.t; this.waveT = .4;
    if (g.type === 'boss') { const hp = (24 + this.pl.gal * 5) * (.6 + .4 * P.up.blast); this.boss = { x: this.w / 2, y: -this.U * 2, hp, max: hp, t: 0, r: this.U * 1.5, throwT: 3, done: 0 }; this.goalEl.replaceChildren(h('div', { class: 'goal' }, icon('star'), 'Tickle Grumpus with stars!')); Voice.say('Uh oh! It is Grumpus, and he is so grumpy! Shoot stars to tickle him until he laughs!'); return; }
    this.drawGoal(); Voice.say(g.say);
  },
  drawGoal() {
    const g = this.goal; if (!g) { this.goalEl.replaceChildren(); return; } const n = g.type === 'count' ? g.n : g.need;
    this.goalEl.replaceChildren(h('div', { class: 'goal' }, g.head(), h('span', {}, g.text), h('span', { class: 'got' }, Array.from({ length: n }, (_, i) => h('span', { class: i < g.got ? 'on' : '' }, g.type === 'count' ? gemPic(g.k, 26) : icon('star'))))));
  },
  goalDone(txt) {
    const g = this.goal; this.goal = null; Snd.play('win'); FX.burst(this.w / 2, this.h * .25, 30, ['star', 'heart']); record(g.area, g.skill, !g.misses, g.item); this.goalEl.replaceChildren(); this.bubs.forEach(b => this.popBub(b)); this.bubs = []; Voice.say(`${txt} ${pick(PRAISE)}`); for (let i = 0; i < 4; i++) this.addGem(pick(['pink', 'blue', 'green', 'gold']), this.w * (.3 + i * .13), -this.U * .5 - (i % 2) * 30); },

  /* ---------- screen parts ---------- */
  hud() {
    this.heartEl = h('div', { class: 'pill', style: 'gap:2px;padding:4px 8px' }); this.bagEl = h('div', { class: 'pill', style: 'padding:4px 10px 4px 6px' }); this.goalEl = h('div', { style: 'display:grid;place-items:center' }); this.fillEl = h('i');
    this.shipEl = pic(40, (c, t, w) => { c.rotate(Math.PI / 2); drawShip(c, { ...P.ship, blast: 1 }, null, w * .34, { t: 1 }); }); this.shipEl.style.left = '0%'; const goalPl = pic(44, (c, t, w) => drawPlanet(c, this.pl.p, w * .32, { t })); goalPl.style.left = '100%';
    screen('fly', { cls: 'fly', music: 'fly', scene: this, back: () => this.pause() }, h('div', { class: 'hud' }, btn('', () => this.pause(), { cls: 'round white small', icon: 'pause', aria: 'Pause' }), h('div', { class: 'trip' }, this.fillEl, goalPl, this.shipEl), this.heartEl, this.bagEl), this.goalEl); this.stat();
  },
  stat() { this.heartEl.replaceChildren(...Array.from({ length: this.max }, (_, i) => { const e = icon('heart'); if (i >= this.hp) e.style.cssText = 'opacity:.2;filter:grayscale(1)'; if (this.max > 4) e.style.width = '18px'; return e; })); this.bagEl.replaceChildren(pic(32, (c, t, w) => upIcon(c, ['bag', P.up.bag], w * .5)), `${bagCount()}`, h('small', {}, 'of ' + P.up.bag)); },
  async count() {
    this.big = ''; const pad = Pads.mode === 'pad', key = Pads.mode === 'key'; const tip = !P.seen.fly; if (tip) { P.seen.fly = 1; await wait(200); const text = pad ? 'Push the stick to fly. Your ship shoots stars by itself!' : key ? 'Use the arrow keys to fly. Your ship shoots stars by itself!' : 'Touch the screen and slide your finger to fly. Your ship shoots stars by itself!'; await tell({ title: 'How to fly', text: P.set.auto ? text : text.replace('Your ship shoots stars by itself!', pad ? 'Hold A to shoot!' : key ? 'Hold the space bar to shoot!' : 'Your ship shoots while you touch!'), pic: pic(170, (c, t, w) => { c.save(); c.translate(Math.sin(t * 2) * w * .22, -w * .02); drawShip(c, P.ship, P.look, w * .28, { t, flame: 1 }); c.restore(); if (!pad && !key) { c.translate(Math.sin(t * 2) * w * .22, w * .4); circ(c, 0, 0, w * .07, 'rgba(255,95,168,.8)'); circ(c, 0, 0, w * (.09 + .03 * Math.sin(t * 6))); c.strokeStyle = '#ff5fa8'; c.lineWidth = 4; c.stroke(); } }, true), ok: 'Let\'s go!' }); }
    if (!this.on) return; for (const n of ['3', '2', '1']) { this.big = n; this.bigT = this.t; Snd.play('tap'); Voice.say(n, { quiet: true, short: true }); await wait(800); while (UI.layers.length && this.on) await wait(100); if (!this.on) return; }
    this.big = 'Blast off!'; this.bigT = this.t; Snd.play('launch'); Pads.rumble(500, .5); Voice.say('Blast off!', { quiet: true }); this.phase = 'go'; P.stats.flights++; setTimeout(() => { this.big = ''; }, 1100);
  },
  pause() {
    if (!this.on || UI.layers.length || this.phase === 'land') return; Voice.stop(); const L = layer(h('div', { class: 'card quiz', style: 'width:min(420px,100%)' }, h('h2', { style: 'text-align:center;font-size:38px' }, 'Paused'), btn('Keep flying', () => L.close(), { cls: 'big mint', icon: 'play', data: { first: 1 } }), btn('Sounds', () => { P.set.music = !P.set.music; Snd.setMusic(P.set.music); save(); }, { cls: 'white', icon: 'hear', aria: 'Music on or off' }), btn('Go home', () => { this.stop(null); }, { cls: 'sky', icon: 'home' })), { back: () => L.close() });
  },
  stop(res) { this.on = false; closeLayers(); Voice.stop(); save(); this.done(res); },

  /* ---------- adding things ---------- */
  addGem(k, x, y, vy) { this.gems.push({ k, x: clamp(x, this.U * .4, this.w - this.U * .4), y, vy: vy || this.U * 1.9, vx: 0, a: rand(TAU) }); },
  addRock(size, x, y, vx = 0) { const r = this.U * [.34, .52, .74][size]; this.rocks.push({ x: x ?? rand(r, this.w - r), y: y ?? -r, r, size, hp: size + 1, vy: this.U * rand(1.4, 2.3) * (1 + this.pl.gal * .05), vx: vx || rand(-.3, .3) * this.U, a: rand(TAU), va: rand(-.8, .8), seed: randInt(0, 40), face: size > 0 && Math.random() < .55, hit: 0 }); },
  addAlien() { const s = Math.random() < .5 ? -1 : 1; this.aliens.push({ i: randInt(0, 3), x: this.w / 2 + s * this.w * .3, y: -this.U, r: this.U * .62, hp: 2 + Math.floor(this.pl.gal / 3), t: 0, s, mode: randInt(0, 1), cx: rand(this.w * .25, this.w * .75), throwT: rand(2.5, 4), out: 0, hit: 0 }); },
  gemPattern(want) {
    const n = randInt(2, 4), k = want || pick(GEM_KEYS.slice(0, 4)), U = this.U, x = rand(U * 1.5, this.w - U * 1.5), m = randInt(0, 3);
    if (want) { const c = randInt(1, 2); for (let i = 0; i < c; i++) this.addGem(k, rand(U, this.w - U), -U * (.5 + i * 1.2)); if (Math.random() < .5) this.addGem(pick(GEM_KEYS.filter(q => q !== k)), rand(U, this.w - U), -U * 1.4); return; }
    for (let i = 0; i < n; i++) { if (m === 0) this.addGem(k, x, -U * (.5 + i * .8)); else if (m === 1) this.addGem(k, x + Math.sin(i * .9) * U * 1.1, -U * (.5 + i * .75)); else if (m === 2) this.addGem(k, this.w / 2 + (i - (n - 1) / 2) * U * .9, -U * (.5 + Math.abs(i - (n - 1) / 2) * .5)); else { const a = i / n * TAU; this.addGem(k, x + Math.cos(a) * U * .85, -U * 1.5 + Math.sin(a) * U * .85); } }
  },
  wave() { const g = this.goal, r = this.U * (g.wide ? .82 : .7), n = this.w < this.U * 5.4 ? 2 : 3, vals = shuffle([g.want, ...shuffle([...new Set(g.pool)]).slice(0, n - 1)]); g.waves++; vals.forEach((v, i) => this.bubs.push({ v, x: this.w * (i + .5) / n, x0: this.w * (i + .5) / n, y: -r - rand(0, this.U * .5), r: Math.min(r, this.w / n / 2 - 4), t: rand(TAU), ok: v === g.want, col: i })); },
  popBub(b) { for (let i = 0; i < 10; i++) this.part(b.x, b.y, '#ffffff', 'dot'); },
  part(x, y, col, k = 'dot', v = 1) { if (this.parts.length > 160) return; const a = rand(TAU), s = rand(40, 210) * v; this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(3, 8), life: rand(.35, .8), col, k, a }); },
  text(x, y, s, col = '#ffffff') { this.texts.push({ x, y, s, col, t: 0 }); },

  hurt() {
    if (this.inv > 0 || this.power === 'rainbow' || this.asking || this.phase !== 'go') return; this.hp--; this.inv = 2.4; Snd.play('bonk'); buzz(80); Pads.rumble(260, .6); this.shake = .35; this.text(this.x, this.y - this.U, 'Bonk!', '#ffd23f'); this.stat(); if (this.hp <= 0) this.repair(); },
  async repair() {
    this.asking = true; await tell({ title: 'Bubble shield needs a fix!', text: 'Answer a question, and Gizmo will fix it!', pic: critPic(SELLER, 130, true), ok: 'Fix it!' }); if (!this.on) return; await ask(makeQ(Math.random() < .5 ? 'math' : 'read'), { who: SELLER }); if (!this.on) return; this.hp = this.max; this.inv = 3; this.asking = false; this.stat(); Snd.play('power'); if (this.goal && this.goal.say) Voice.say(this.goal.say); },
  getGem(g) {
    const k = g.k; Snd.play('gem', (this.combo = (this.t - (this.lastGem || 0) < 1.1 ? (this.combo || 0) + 1 : 0))); this.lastGem = this.t; for (let i = 0; i < 5; i++) this.part(g.x, g.y, GEMS[k].l, 'star', .8); addXp(1); const q = this.goal;
    const add = () => { if (bagCount() < P.up.bag) { P.gems[k]++; this.loot[k]++; return true; } return false; };
    if (add()) { if (hasPerk('lucky') && Math.random() < .2 && add()) this.text(g.x, g.y - 20, 'Lucky!', '#ffd23f'); if (bagCount() >= P.up.bag && !this.full) { this.full = true; this.text(this.w / 2, this.h * .4, 'Bag is full!', '#ffd23f'); if (!q) Voice.say('Your gem bag is full! You can sell your gems soon.'); } } this.stat();
    if (q && q.type === 'count' && k === q.k) { q.got++; this.text(g.x, g.y, String(q.got)); this.drawGoal(); if (q.got >= q.n) this.goalDone(`${numWord(q.n)}! You got ${q.n} ${nm(k, q.n)}!`); else Voice.say(numWord(q.got), { quiet: true, short: true, rate: 1.1 }); } },
  getBub(b) {
    const g = this.goal; if (!g) return; this.popBub(b); if (b.ok) { g.got++; Snd.play('yes'); this.drawGoal(); this.bubs.forEach(x => x !== b && this.popBub(x)); this.bubs = []; this.waveT = 1.5; if (g.got >= g.need) this.goalDone(g.yes); else Voice.say(g.yes + ' One more!', { quiet: true }); }
    else { g.misses++; Snd.play('no'); this.bubs = this.bubs.filter(x => x !== b); Voice.say(g.no(b.v), { quiet: true }); } },
  breakRock(r) {
    Snd.play('boom'); for (let i = 0; i < 9; i++) this.part(r.x, r.y, ROCK_COL[r.seed % 4]); if (r.size === 2) { this.addRock(0, r.x - r.r * .4, r.y, -this.U * .9); this.addRock(0, r.x + r.r * .4, r.y, this.U * .9); } const q = Math.random(); if (r.size && q < .55) this.addGem('rock', r.x, r.y, this.U * 1.4); else if (q < .75) this.addGem(pick(GEM_KEYS.slice(0, 4)), r.x, r.y, this.U * 1.4); addXp(1); },

  /* ---------- every frame ---------- */
  update(dt) {
    const F = this, U = F.U, w = F.w, h_ = F.h, sp = P.set.speed; F.t += dt; F.inv -= dt; F.shake = Math.max(0, (F.shake || 0) - dt); const d = dt * sp;
    /* steering */
    const kx = (Pads.keys.ArrowRight || Pads.keys.d ? 1 : 0) - (Pads.keys.ArrowLeft || Pads.keys.a ? 1 : 0), ky = (Pads.keys.ArrowDown || Pads.keys.s ? 1 : 0) - (Pads.keys.ArrowUp || Pads.keys.w ? 1 : 0), px = Pads.x || kx, py = Pads.y || ky, ox = F.x;
    if (px || py) { const v = U * (6 + P.up.engine * 1.3); F.x += px * v * dt; F.y += py * v * dt; F.tx = F.x; F.ty = F.y; if (kx || ky) Pads.setMode('key'); } else { const e = 1 - Math.exp(-dt * (8 + P.up.engine * 2)); F.x += (F.tx - F.x) * e; F.y += (F.ty - F.y) * e; }
    F.x = clamp(F.x, U * .5, w - U * .5); F.y = clamp(F.y, h_ * .3, h_ - U * .85); F.tilt = lerp(F.tilt || 0, clamp((F.x - ox) / dt / (U * 14), -.4, .4), .15);
    F.scroll += (F.phase === 'count' ? 40 : 190 + P.up.engine * 40) * d; const spots = [[-1.35, .75], [1.35, .75], [0, 1.6]]; F.crew.forEach((c, i) => { const e = 1 - Math.exp(-dt * 5); c.x += (F.x + spots[i][0] * U - c.x) * e; c.y += (F.y + spots[i][1] * U - c.y) * e; }); if (F.pet) { const e = 1 - Math.exp(-dt * 3.5); F.pet.x += (F.x + U * .8 - F.pet.x) * e; F.pet.y += (F.y + U * 1.35 - F.pet.y) * e; }
    /* trail */
    F.trailT -= dt; if (F.trailT < 0 && P.ship.trail) { F.trailT = .09; F.parts.push({ x: F.x + rand(-8, 8), y: F.y + U * .85, vx: rand(-15, 15), vy: 150, r: U * .1, life: .9, k: 'trail', i: F.tn = (F.tn || 0) + 1, a: 0 }); }
    F.parts = F.parts.filter(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life > 0; }); F.texts = F.texts.filter(t => (t.t += dt) < 1.1); if (F.phase === 'count') return;
    if (F.phase === 'land') { F.landing(dt); return; }

    /* shooting */
    F.fire -= dt; const hold = P.set.auto || F.down || Pads.btn[0] || Pads.btn[7] || Pads.keys[' ']; if (F.fire <= 0 && hold) { const b = F.power === 'triple' ? Math.max(4, P.up.blast + 1) : P.up.blast; F.fire = .34; Snd.play('shoot'); for (let i = 0; i < b; i++) { const o = i - (b - 1) / 2; F.shots.push({ x: F.x + o * U * .3, y: F.y - U * .75, vx: b > 2 ? o * U * .9 : 0, i }); } F.crew.forEach(c => { if (c.p.perk === 'shoot') F.shots.push({ x: c.x, y: c.y - U * .3, vx: 0, i: 2 }); }); }
    F.shots = F.shots.filter(s => { s.y -= U * 10.5 * dt; s.x += s.vx * dt; return s.y > -20 && !s.dead; });
    const hitBy = (o, r) => { let n = 0; for (const s of F.shots) if (!s.dead && (s.x - o.x) ** 2 + (s.y - o.y) ** 2 < (r + U * .14) ** 2) { s.dead = 1; n++; F.part(s.x, s.y, '#ffd23f', 'star', .5); } return n; }, touch = (o, r) => (F.x - o.x) ** 2 + (F.y - o.y) ** 2 < (r + U * .42) ** 2;

    /* what comes next */
    const quiet = F.goal && F.goal.type === 'bub', boss = !!F.boss;
    if (!F.goal) F.prog = Math.min(1, F.prog + d / (46 / (1 + .13 * (P.up.engine - 1)))); if (F.goals[0] && F.prog >= F.goals[0].at) F.nextGoal(); F.fillEl.style.width = F.prog * 100 + '%'; F.shipEl.style.left = F.prog * 100 + '%';
    if (!boss && !quiet) { F.spawn -= d; if (F.spawn <= 0) { F.spawn = rand(1, 1.9) * (1.15 - F.pl.gal * .05) * clamp(760 / w, .55, 1.25); F.addRock(pick([0, 0, 1, 1, 2])); } F.alienT -= d; if (F.alienT <= 0) { F.alienT = rand(5, 8.5); F.addAlien(); } }
    F.gemT -= d; if (F.gemT <= 0 && !boss) { const q = F.goal && F.goal.type === 'count'; F.gemT = q ? 1.3 : quiet ? 5 : rand(3, 4.8); F.gemPattern(q ? F.goal.k : null); }
    if (F.prog > F.powNext && !F.goal) { F.powNext += .35; F.pows.push({ k: pick(['rainbow', 'triple', 'magnet']), x: rand(U, w - U), y: -U, t: 0 }); }
    if (F.goal && F.goal.type === 'bub' && !F.bubs.length) { F.waveT -= dt; if (F.waveT <= 0) { F.wave(); F.waveT = .8; if (F.goal.waves > 1 && F.goal.got === 0 && !Voice.talking) Voice.say(F.goal.say); } }
    if (F.powT > 0 && (F.powT -= dt) <= 0) F.power = '';

    /* rocks */
    F.rocks = F.rocks.filter(r => { r.x += r.vx * d; r.y += r.vy * d; r.a += r.va * d; r.hit -= dt; if (r.x < r.r || r.x > w - r.r) r.vx = Math.abs(r.vx) * (r.x < r.r ? 1 : -1); const n = hitBy(r, r.r); if (n) { r.hp -= n; r.hit = .12; if (r.hp <= 0) { F.breakRock(r); return false; } } if (touch(r, r.r * .86)) { if (F.power === 'rainbow') { F.breakRock(r); return false; } if (F.inv <= 0) { F.hurt(); F.breakRock(r); return false; } } return r.y < h_ + r.r; });
    /* aliens */
    F.aliens = F.aliens.filter(a => { a.t += d; a.hit -= dt; if (a.out) { a.out += dt; a.y -= U * 2.4 * dt; a.x += Math.sin(a.t * 5) * U * dt; return a.y > -U * 1.5; }
      if (a.mode) { a.x = a.cx + Math.sin(a.t * 1.5) * Math.min(w * .3, U * 3) * a.s; a.y = -U + Math.min(a.t * U * 1.2, h_ * .27) + Math.sin(a.t * 2.2) * U * .3 + Math.max(0, a.t - 9) * U * 2; } else { a.x += a.s * -U * .9 * d + Math.sin(a.t * 3) * U * .6 * d; a.y += U * 1.05 * d; if (a.x < a.r) a.s = -1; if (a.x > w - a.r) a.s = 1; }
      const n = hitBy(a, a.r); if (n) { a.hp -= n; a.hit = .12; if (a.hp <= 0) { a.out = .01; Snd.play('pop'); F.text(a.x, a.y, pick(['Tee hee!', 'That tickles!', 'Bye bye!', 'Wheee!'])); F.addGem(pick(['pink', 'blue', 'green', 'gold']), a.x, a.y, U * 1.4); addXp(2); } }
      if (F.pl.gal > 0 && !quiet) { a.throwT -= d; if (a.throwT <= 0) { a.throwT = rand(3, 5); F.blobs.push({ x: a.x, y: a.y + U * .4, vy: U * 2.1, r: U * .2, a: 0 }); } } if (!a.out && touch(a, a.r * .8)) { F.hurt(); } return a.y < h_ + U; });
    F.blobs = F.blobs.filter(b => { b.y += b.vy * d; b.a += dt * 2; if (hitBy(b, b.r)) { F.part(b.x, b.y, '#fff'); Snd.play('pop'); return false; } if (touch(b, b.r * .8)) { F.hurt(); return false; } return b.y < h_ + 40; });
    /* gems */
    const mag = U * (.55 + [0, 1.5, 2.5][P.up.magnet] + (hasPerk('magnet') ? 1 : 0) + (F.power === 'magnet' ? 6 : 0)); F.gems = F.gems.filter(g => { const dx = F.x - g.x, dy = F.y - g.y, q = Math.hypot(dx, dy); if (q < mag + U * .4) { const v = U * 9 * dt; g.x += dx / q * Math.min(v, q); g.y += dy / q * Math.min(v, q); } else g.y += g.vy * d; if (q < U * .72) { F.getGem(g); return false; } return g.y < h_ + 40; });
    /* learning bubbles */
    let hitB = null; F.bubs = F.bubs.filter(b => { b.t += dt; b.y += U * 1.25 * d; b.x = b.x0 + Math.sin(b.t * 1.4) * U * .1; if (!hitB && touch(b, b.r * .72)) hitB = b; return b.y < h_ + b.r; }); if (hitB) F.getBub(hitB);
    F.pows = F.pows.filter(p => { p.t += dt; p.y += U * 1.6 * d; if (touch(p, U * .45)) { F.power = p.k; F.powT = 8; Snd.play('power'); const nme = { rainbow: 'Rainbow power!', triple: 'Super star shooter!', magnet: 'Gem magnet!' }[p.k]; F.text(F.x, F.y - U, nme, '#ffd23f'); if (!F.goal) Voice.say(nme, { quiet: true }); return false; } return p.y < h_ + U; });
    /* Grumpus */
    if (F.boss) { const b = F.boss; b.t += dt; if (!b.done) { b.y = lerp(b.y, h_ * .3, 1 - Math.exp(-dt * 1.6)); b.x = w / 2 + Math.sin(b.t * .8) * Math.min(w * .3, U * 3); const n = hitBy(b, b.r * .85); if (n) { b.hp -= n; b.hit = .1; if (Math.random() < .25) F.text(b.x + rand(-U, U), b.y - U, pick(['Hee!', 'Ha!', 'Hoo hoo!'])); } b.throwT -= d; if (b.throwT <= 0) { b.throwT = 1.9; F.blobs.push({ x: b.x, y: b.y + U, vy: U * 2, r: U * .24, a: 0 }); } if (touch(b, b.r * .7)) F.hurt(); if (b.hp <= 0) { b.done = .01; Snd.play('win'); FX.rain(60); addXp(25); Voice.say('Ha ha ha! That tickles! Thank you for cheering me up. I am not grumpy anymore!'); for (let i = 0; i < 9; i++) F.addGem(pick(GEM_KEYS.slice(0, 4)), w * (i + 1) / 10, -U * (.4 + (i % 3) * .6)); F.goalEl.replaceChildren(); } } else { b.done += dt; if (b.done > 3.6) b.y -= U * 5 * dt; if (b.y < -U * 3) { F.boss = null; F.goal = null; } } }
    if (F.prog >= 1 && !F.goal && !F.goals.length) { F.phase = 'land'; F.land = 0; F.lx = F.x; F.ly = F.y; Voice.say(`You made it to ${F.pl.name}!`); Snd.play('launch'); F.rocks.forEach(r => F.part(r.x, r.y, '#fff')); F.rocks = []; F.blobs = []; F.aliens = []; F.bubs = []; F.pows = []; }
  },
  landing(dt) { const F = this; F.land += dt; const q = clamp(F.land / 2.6, 0, 1), e = q * q * (3 - 2 * q); F.gems = F.gems.filter(g => (g.y += F.U * 3 * dt) < F.h); F.x = lerp(F.lx, F.w / 2, e); F.y = lerp(F.ly, F.h * .33 + F.U * 2.1, e); F.shrink = 1 - e * .75; if (F.land > 3 && F.on) { F.shrink = 1; F.on = false; save(); F.done(F.loot); } },

  /* ---------- drawing ---------- */
  draw(c, w, h_, t, dt) {
    const F = this; if (w !== F.w || h_ !== F.h) { F.size(w, h_); F.tx = clamp(F.tx, 0, w); F.ty = clamp(F.ty, 0, h_); } if (F.on && !UI.layers.length && dt > 0) F.update(Math.min(dt, .04)); const U = F.U;
    c.save(); if (F.shake > 0) c.translate(Math.sin(t * 60) * F.shake * 16, Math.cos(t * 51) * F.shake * 12); drawSky(c, F.pl.gal, w, h_, t, F.scroll);
    for (let i = 0; i < 3; i++) { const span = h_ * 2.4, y = ((F.scroll * .16 + i * span / 3) % span) - h_ * .5, p = PLANETS[(F.pl.i + 1 + i * 2) % 5 + F.pl.gal * 5]; c.globalAlpha = .55; c.save(); c.translate(w * [.12, .86, .3][i], y); drawPlanet(c, p.p, U * [.75, .5, .32][i], { t }); c.restore(); c.globalAlpha = 1; }
    if (F.phase === 'land') { const q = clamp(F.land / 2.6, 0, 1); c.save(); c.translate(w / 2, lerp(-U * 3, h_ * .33, q * (2 - q))); drawPlanet(c, F.pl.p, U * lerp(1.2, 2.5, q), { t, face: true }); c.restore(); }
    for (const g of F.gems) put(c, sprite('g' + g.k, U * .27, (q, s) => drawGem(q, g.k, s)), g.x, g.y + Math.sin(t * 4 + g.a) * 3);
    for (const r of F.rocks) { c.save(); c.translate(r.x, r.y); c.rotate(r.face ? Math.sin(r.a) * .3 : r.a); const k = r.hit > 0 ? 1.1 : 1; put(c, sprite('r' + r.seed + r.face + r.size, r.r, (q, s) => drawAsteroid(q, r.seed, s, r.face)), 0, 0, k); c.restore(); }
    for (const b of F.blobs) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); rrect(c, -b.r, -b.r * .8, b.r * 2, b.r * 1.6, b.r * .5, '#fff'); edge(c, '#ffb3d6', 3); c.restore(); }
    for (const a of F.aliens) { c.save(); c.translate(a.x, a.y); const k = a.hit > 0 ? 1.12 : 1; drawSaucer(c, a.i, a.r * k, { t: t + a.cx, happy: a.out, talk: a.out ? .7 : 0 }); if (a.out) { circ(c, 0, 0, a.r * 1.25, 'rgba(255,255,255,.22)'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } c.restore(); }
    if (F.boss) { const b = F.boss, m = b.done ? 1 : 1 - b.hp / b.max; c.save(); c.translate(b.x, b.y); b.hit = (b.hit || 0) - dt; drawGrump(c, b.r * (b.hit > 0 ? 1.04 : 1), { t, mood: m }); c.restore(); if (!b.done) { const W = U * 2.6; rrect(c, b.x - W / 2, b.y - b.r * 1.55, W, 16, 8, '#fff'); rrect(c, b.x - W / 2, b.y - b.r * 1.55, Math.max(16, W * m), 16, 8, '#ff5fa8'); rrect(c, b.x - W / 2, b.y - b.r * 1.55, W, 16, 8); c.strokeStyle = '#2b1038'; c.lineWidth = 4; c.stroke(); } }
    for (const p of F.pows) { c.save(); c.translate(p.x, p.y); circ(c, 0, 0, U * .46, 'rgba(255,255,255,.3)'); c.strokeStyle = RAIN[Math.floor(t * 6) % 6]; c.lineWidth = 5; c.stroke(); if (p.k === 'rainbow') RAIN.slice(0, 5).forEach((q, i) => { c.beginPath(); c.arc(0, U * .14, U * (.3 - i * .045), Math.PI, 0); c.strokeStyle = q; c.lineWidth = U * .05; c.stroke(); }); else upIcon(c, p.k === 'triple' ? ['blast', 3] : ['magnet', 1], U * .3, P, t); c.restore(); }
    const g = F.goal; for (const b of F.bubs) { c.save(); c.translate(b.x, b.y); const show = b.ok && (g.misses > 1 || g.waves > 2 || (hasPerk('helper') && b.y > h_ * .18)); if (show) circ(c, 0, 0, b.r * (1.18 + Math.sin(t * 7) * .07), 'rgba(255,210,63,.65)'); circ(c, 0, 0, b.r, ['#ffe0ee', '#dff3ff', '#e0fbe9'][b.col % 3]); c.strokeStyle = '#2b1038'; c.lineWidth = 4; c.stroke(); ell(c, -b.r * .42, -b.r * .56, b.r * .24, b.r * .11, '#fff', -.6);
      if (g && g.draw) g.draw(c, b.v, b.r); else { const s = String(g ? g.show(b.v) : b.v); c.fillStyle = '#2b1038'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${b.r * (s.length > 5 ? .5 : s.length > 3 ? .62 : s.length > 2 ? .76 : .95)}px "Comic Relief","Comic Sans MS",sans-serif`; c.fillText(s, 0, b.r * .05); } c.restore(); }
    for (const s of F.shots) { c.save(); c.translate(s.x, s.y); c.rotate(t * 8); put(c, sprite('s' + (P.up.blast > 3 ? s.i % 6 : 'y'), U * .15, (q, z) => star(q, 0, 0, z, P.up.blast > 3 ? RAIN[s.i % 6] : '#ffd23f')), 0, 0); c.restore(); }
    for (const p of F.parts) { c.globalAlpha = clamp(p.life * 2.4, 0, 1); if (p.k === 'trail') { c.save(); c.translate(p.x, p.y); trailBit(c, P.ship.trail, p.r * (1.3 - p.life * .3), p.i); c.restore(); } else if (p.k === 'star') { starPath(c, p.x, p.y, p.r * 1.2, 5, .5); c.fillStyle = p.col; c.fill(); } else circ(c, p.x, p.y, p.r, p.col); } c.globalAlpha = 1;
    if (F.pet) { c.save(); c.translate(F.pet.x, F.pet.y); drawPet(c, P.pet, U * .2, t); c.restore(); }
    for (const q of F.crew) { c.save(); c.translate(q.x, q.y + Math.sin(t * 3 + q.p.i) * 4); circ(c, 0, 0, U * .4, 'rgba(255,255,255,.22)'); drawCritter(c, q.p.k, U * .27, { t: t + q.p.i }); circ(c, 0, 0, U * .4); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke(); c.restore(); }
    /* the ship */
    if (!(F.inv > 0 && Math.floor(t * 10) % 2)) { c.save(); c.translate(F.x, F.y); c.rotate(F.tilt || 0); const k = U * .56 * (F.phase === 'land' ? F.shrink || 1 : 1); if (F.power === 'rainbow') { RAIN.forEach((q, i) => { circ(c, 0, 0, k * (1.75 - i * .06)); c.strokeStyle = q; c.lineWidth = k * .07; c.stroke(); }); } drawShip(c, P.ship, P.look, k, { t, flame: true, happy: F.phase === 'land' }); c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const q of F.texts) { c.globalAlpha = clamp((1.1 - q.t) * 2.5, 0, 1); c.font = `700 ${U * .38}px "Comic Relief",sans-serif`; const x = clamp(q.x, U * 1.2, w - U * 1.2); c.strokeStyle = '#2b1038'; c.lineWidth = U * .09; c.strokeText(q.s, x, q.y - q.t * U * .7); c.fillStyle = q.col; c.fillText(q.s, x, q.y - q.t * U * .7); } c.globalAlpha = 1;
    if (F.big) { const a = Math.min(1, (t - (F.bs || t)) * 5); if (F.bk !== F.big) { F.bk = F.big; F.bs = t; } const s = Math.min(w * (F.big.length > 2 ? .15 : .42), h_ * .32) * (.7 + .3 * a); c.font = `700 ${s}px "Comic Relief",sans-serif`; c.strokeStyle = '#2b1038'; c.lineWidth = s * .16; c.strokeText(F.big, w / 2, h_ * .42); c.fillStyle = '#ffd23f'; c.fillText(F.big, w / 2, h_ * .42); }
    c.restore();
  },
};
/* finger or mouse steering */
{
  const cv = $('#space'), aim = e => { if (!Flight.on || UI.layers.length) return; Flight.tx = e.clientX; Flight.ty = e.clientY - (e.pointerType === 'mouse' ? 0 : Flight.U * .95); };
  cv.addEventListener('pointerdown', e => { Flight.down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} aim(e); }); cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || Flight.down) aim(e); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { Flight.down = false; }); cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
