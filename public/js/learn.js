/* The learning engine: makes questions that fit the player's level, shows them, reads them aloud, and helps after a miss. */

/* ---------- pictures to count ---------- */
const THINGS = ['🍎', '⭐', '🐟', '🌸', '🎈', '🍪', '🐥', '🦋', '🍓', '🚀', '🐞', '🧁'];
/* A group of n things. o: pic (emoji or gem kind or 'coin'), cross (how many are taken away), tens (stack tens), b (second colour) */
function group(n, o = {}) {
  const els = [], mk = (v, inner) => { const e = h('button', { class: 'thing', tabindex: '-1', 'aria-hidden': 'true', data: { nonav: 1, v } }, inner); els.push(e); return e; };
  const big = n > 20 || o.tens, one = () => o.pic === 'coin' || (big && !GEMS[o.pic]) ? coinPic(o.size || 40) : GEMS[o.pic] ? gemPic(o.pic, o.size || 40) : (o.pic || '⭐');
  const box = h('div', { class: 'group' + (o.b ? ' b' : '') }); let T = 0, O = n; if (n > 20 || o.tens) { T = Math.floor(n / 10); O = n % 10; }
  let ct = 0, co = o.cross || 0; if (T) { ct = Math.min(T, Math.floor(co / 10)); co -= ct * 10; if (co > O && T > ct) { T--; O += 10; } }
  for (let i = 0; i < T; i++) mk(10, o.pic === 'coin' || !o.pic || !GEMS[o.pic] ? coinPic(52, true) : tenGems(o.pic)); for (let i = 0; i < O; i++) mk(1, one());
  box.style.setProperty('--n', n <= 3 && !T ? n || 1 : 5); box.append(...els); const tens = els.slice(0, T), ones = els.slice(T); tens.slice(T - ct).forEach(e => e.classList.add('x')); ones.slice(O - co).forEach(e => e.classList.add('x'));
  let run = 0; const seen = new Set(); els.forEach(e => e.addEventListener('click', () => { if (e.classList.contains('x') || seen.has(e)) return; seen.add(e); run += +e.dataset.v; Snd.play('gem', run); mark(e, run); Voice.say(numWord(run), { quiet: true, short: true }); }));
  box.els = els; box.reset = () => { run = 0; seen.clear(); els.forEach(e => { e.classList.remove('hit'); $('i', e)?.remove(); }); }; return box;
}
const tenGems = k => pic(52, (c, t, w) => { for (let i = 0; i < 10; i++) { c.save(); c.translate((i % 5 - 2) * w * .185, (Math.floor(i / 5) - .5) * w * .3); drawGem(c, k, w * .1); c.restore(); } });
function mark(e, n) { $('i', e)?.remove(); e.append(h('i', {}, n)); e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 420); }
/* Count things out loud, one at a time. start = number we already have */
async function countAloud(els, start = 0, alive = () => true) {
  let n = start; for (const e of els) { if (!alive()) return; n += +e.dataset.v; mark(e, n); Snd.play('gem', n); await Voice.say(numWord(n), { quiet: true, short: true, rate: 1.05 }); if (!e.isConnected) return; }
}
const live = box => box.els.filter(e => !e.classList.contains('x'));

/* ---------- number answers ---------- */
function numOpts(a, max, n = P.math > 3 ? 4 : 3) {
  const s = new Set([a]), near = shuffle([a - 1, a + 1, a - 2, a + 2, a > 12 ? a - 10 : a + 3, a > 12 ? a + 10 : a - 3]); for (const v of near) if (s.size < n && v >= 0 && v <= Math.max(max, a + 2)) s.add(v); let k = 1; while (s.size < n) s.add(a + 3 + k++);
  return [...s].sort((x, y) => x - y).map(v => ({ v, label: v }));
}
const numQ = (o) => ({ area: 'math', sayOk: heardNumber(o.answer), sayable: true, options: numOpts(o.answer, o.max || ML().sum), ...o });
const eq = (...parts) => h('div', { class: 'eq' }, parts.map(p => p === '?' ? h('em', {}, '?') : p + ' '));

const MATHQ = {
  count() { const n = randInt(P.math === 1 ? 1 : 4, Math.min(ML().count, 20)), pc = pick(THINGS), g = group(n, { pic: pc }); return numQ({ skill: 'Counting', prompt: 'How many do you see?', say: 'How many do you see? Touch them to count!', visual: g, answer: n, max: ML().count, hint: q => countAloud(live(g), 0, q) }); },
  add(o = {}) {
    let S = ML().sum, a, b; if (o.a !== undefined) { a = o.a; b = o.b; } else if (P.math < 4) { const t = randInt(2, S); a = randInt(1, t - 1); b = t - a; if (P.math === 3 && b > 9) { b = randInt(1, 9); a = Math.min(a, S - b); } } else { b = Math.random() < .5 ? randInt(1, 9) : 10 * randInt(1, 3); a = randInt(11, S - b); }
    const c = P.math > 3 ? 'coin' : null, g = group(a, { pic: o.pa || c || pick(THINGS), tens: a > 12 }), k = group(b, { pic: o.pb || o.pa || c || pick(THINGS), b: 1, tens: b > 12 || (P.math > 3 && b > 9) }), small = a + b <= 10;
    return numQ({ skill: 'Adding', item: `${a} + ${b}`, prompt: 'How many all together?', eq: `${a} + ${b} = ?`, say: o.say || `${a} plus ${b}. How many is that all together?`, visual: [g, h('span', { class: 'sign' }, '+'), k], answer: a + b, max: Math.max(S, a + b), ...o.q,
      hint: async q => { if (small) await countAloud([...g.els, ...k.els], 0, q); else { live(g).forEach(e => mark(e, '')); await Voice.say(`Start at ${a}.`, { quiet: true }); if (q()) await countAloud(k.els, a, q); } } });
  },
  sub(o = {}) {
    let S = ML().sum, a, b; if (o.a !== undefined) { a = o.a; b = o.b; } else if (P.math < 4) { a = randInt(2, S); b = randInt(1, Math.min(a, P.math === 3 ? 9 : a)); } else { a = randInt(20, S); b = Math.random() < .5 ? randInt(1, 9) : 10 * randInt(1, Math.floor(a / 10)); }
    const g = group(a, { pic: o.pic || pick(THINGS), cross: b, tens: a > 20 });
    return numQ({ skill: 'Taking away', item: `${a} − ${b}`, prompt: 'How many are left?', eq: `${a} − ${b} = ?`, say: o.say || `${a} take away ${b}. How many are left?`, visual: g, answer: a - b, max: S, ...o.q, hint: q => countAloud(live(g), 0, q) });
  },
  next() {
    const k = ML().skip === 1 ? 1 : pick([1, ML().skip]), hi = P.math === 1 ? 6 : P.math === 2 ? 12 : Math.min(ML().sum, 60), s = k * randInt(1, Math.max(1, Math.floor(hi / k) - 3)), seq = [s, s + k, s + 2 * k], a = s + 3 * k;
    const tiles = h('div', { class: 'tilew' }, seq.map(n => h('div', { class: 'lt' }, n)), h('div', { class: 'lt slot' }, '?'));
    return numQ({ skill: k > 1 ? 'Skip counting' : 'Number order', prompt: 'What number comes next?', say: `${seq.join(', ')}. What number comes next?`, visual: tiles, answer: a, max: a + 4, hint: async q => { for (const [i, e] of [...tiles.children].slice(0, 3).entries()) { if (!q()) return; e.classList.add('hit'); await Voice.say(String(seq[i]), { quiet: true, short: true }); e.classList.remove('hit'); } if (q()) await Voice.say(k > 1 ? `We are counting by ${k}s!` : 'What do you say next?', { quiet: true }); } });
  },
  compare() {
    let a, b, hi = P.math === 1 ? 6 : P.math === 2 ? 10 : ML().sum; do { a = randInt(1, hi); b = randInt(1, hi); } while (Math.abs(a - b) < (P.math < 3 ? 1 : 2)); const more = Math.random() < .65, A = more ? Math.max(a, b) : Math.min(a, b), pc = pick(THINGS), pics = P.math < 3;
    return { area: 'math', skill: 'More and less', prompt: more ? 'Which one is MORE?' : 'Which one is LESS?', say: `${a}, or ${b}. Which one is ${more ? 'more' : 'less'}?`, visual: null, sayable: true, sayOk: heardNumber(A), answer: A, options: [a, b].map(v => ({ v, label: v, node: pics ? h('span', { style: 'display:grid;grid-template-columns:repeat(5,auto);font-size:clamp(17px,3vmin,25px);line-height:1.1;letter-spacing:0' }, Array.from({ length: v }, () => h('span', {}, pc))) : null })), hint: q => Voice.say(more ? 'More means the bigger number. Which group has extra?' : 'Less means the smaller number. Which group has fewer?', { quiet: true }) };
  },
  ten() {
    const a = randInt(P.math === 1 ? 5 : 2, 9), f = h('div', { class: 'ten' }, Array.from({ length: 10 }, (_, i) => h('span', {}, i < a ? gemPic('pink', 34) : null)));
    return numQ({ skill: 'Making ten', item: `${a} + ? = 10`, prompt: 'How many more to make ten?', eq: `${a} + ? = 10`, say: `The box holds ten gems. There are ${a}. How many more do we need to make ten?`, visual: f, answer: 10 - a, max: 9, hint: async q => { let n = 0; for (const s of [...f.children].slice(a)) { if (!q()) return; n++; s.style.background = '#ffd23f'; await Voice.say(numWord(n), { quiet: true, short: true, rate: 1.05 }); } } });
  },
  shape() {
    const pool = P.math === 1 ? SHAPES.slice(0, 5) : SHAPES, o = shuffle(pool).slice(0, 3), a = pick(o), cols = shuffle(RAIN); const sides = { triangle: 'A triangle has three sides.', square: 'A square has four sides that are all the same.', rectangle: 'A rectangle has four sides. Two are long, and two are short.', circle: 'A circle is round, like a cookie.', star: 'A star has five points.', heart: 'A heart means love!', diamond: 'A diamond is like a square standing on its corner.', oval: 'An oval is round and long, like an egg.' };
    return { area: 'math', skill: 'Shapes', item: a, prompt: `Find the ${a}!`, say: `Find the ${a}!`, visual: null, answer: a, options: o.map((s, i) => ({ v: s, node: pic(84, (c, t, w) => drawShape(c, s, w * .44, cols[i])), aria: 'shape ' + (i + 1) })), hint: q => Voice.say(sides[a], { quiet: true }) };
  },
  pattern() {
    const s = shuffle(['🔴', '🔵', '🟡', '🟢', '🟣', '⭐', '🌙', '🌸']), three = P.math > 2, base = three ? [s[0], s[1], s[2]] : pick([[s[0], s[1]], [s[0], s[0], s[1]]]), n = base.length * 2 + randInt(0, base.length - 1), seq = Array.from({ length: n }, (_, i) => base[i % base.length]), a = base[n % base.length];
    return { area: 'math', skill: 'Patterns', prompt: 'What comes next?', say: 'Look at the pattern. What comes next?', visual: h('div', { class: 'tilew', style: 'font-size:clamp(34px,6vmin,54px)' }, seq.map(x => h('span', {}, x)), h('span', { class: 'lt slot', style: 'min-width:54px;min-height:54px' }, '?')), answer: a, options: shuffle([...new Set(base), s[4]].slice(0, 3)).map(v => ({ v, label: v })), hint: q => Voice.say('The pattern goes again and again. Say the colors out loud with me!', { quiet: true }) };
  },
};
const MATH_KINDS = [['count', 'count', 'add', 'sub', 'next', 'compare', 'shape', 'pattern'], ['count', 'add', 'add', 'sub', 'sub', 'next', 'ten', 'compare', 'shape', 'pattern'], ['add', 'add', 'sub', 'sub', 'next', 'ten', 'compare', 'pattern', 'shape'], ['add', 'add', 'sub', 'sub', 'next', 'compare'], ['add', 'add', 'sub', 'sub', 'next', 'compare']];

/* ---------- reading ---------- */
const CHUNKS = { sh: 'shh', oo: 'oo', ar: 'are', ck: 'kuh', ee: 'ee', ear: 'air', or: 'or', ng: 'ng', ai: 'ay', ea: 'ee', ir: 'er', oa: 'oh', ll: 'luh', oe: 'oo', gg: 'guh', et: 'it', bow: 'boh', ap: 'ap', ple: 'pull', ba: 'buh', na: 'nah', bit: 'bit', ti: 'tie', ger: 'gur', piz: 'peet', za: 'suh', ie: 'ee', cas: 'cass', tle: 'tull', on: 'un', u: 'you', ni: 'nih', der: 'der', tur: 'tur', guin: 'gwin', ro: 'row', bot: 'bot', kin: 'kin', plan: 'plan', spi: 'spy', key: 'key' };
function chunkSay(w, i) { const p = w.parts[i], magic = w.lvl === 3 && w.parts.length === 4 && w.w.endsWith('e'); if (magic && i === 3) return 'quiet e'; if (magic && i === 1) return { a: 'ay', i: 'eye', o: 'oh' }[p] || p; if (w.lvl === 4) return CHUNKS[p] || p; return p.length === 1 ? LETTERS[p][0] : (CHUNKS[p] || p); }
const wordsAt = l => WORDS.filter(w => w.lvl === l);
const trickyWord = l => { const t = WORDS.filter(w => w.lvl <= l && P.stats.tricky[w.w]); return t.length && Math.random() < .3 ? pick(t) : null; };
const wordOpt = w => ({ v: w.w, label: w.pic, aria: 'picture ' + w.w, small: null });
async function sayParts(w, tiles, q) { for (let i = 0; i < w.parts.length; i++) { if (q && !q()) return; tiles[i] && tiles[i].classList.add('hit'); await Voice.say(chunkSay(w, i), { quiet: true, short: true, rate: .8 }); tiles[i] && tiles[i].classList.remove('hit'); } }
const bigL = l => l.toUpperCase() + l;

const READQ = {
  starts() {
    const l = pick(EASY_LETTERS), [snd, word, pc] = LETTERS[l], bad = shuffle(EASY_LETTERS.filter(x => LETTERS[x][0] !== snd)).slice(0, 2);
    return { area: 'read', skill: 'First sounds', item: bigL(l), prompt: 'What letter does this start with?', say: [word + '.', `${snd}, ${snd}, ${word}.`, `What letter does ${word} start with?`], visual: h('div', { style: 'font-size:clamp(70px,15vmin,120px);line-height:1' }, pc), answer: l, options: shuffle([l, ...bad]).map(v => ({ v, label: bigL(v), aria: 'letter ' + v })), after: `Yes! ${l.toUpperCase()} says ${snd}. ${word}!`, hint: q => Voice.line([{ t: `Listen. ${word}.` }, { t: `It starts with ${snd}.` }, { t: `Find the letter ${l.toUpperCase()}.` }]) };
  },
  little() {
    const l = pick(EASY_LETTERS), bad = shuffle(EASY_LETTERS.filter(x => x !== l)).slice(0, 2);
    return { area: 'read', skill: 'Big and little letters', item: bigL(l), prompt: 'Find the matching little letter!', say: `This is big ${l.toUpperCase()}. Can you find little ${l.toUpperCase()}?`, visual: h('div', { class: 'lt' }, l.toUpperCase()), answer: l, options: shuffle([l, ...bad]).map(v => ({ v, label: v, aria: 'letter ' + v })), after: `Yes! ${l.toUpperCase()} says ${LETTERS[l][0]}, like ${LETTERS[l][1]}!`, hint: q => Voice.say(`Listen for the name. ${l.toUpperCase()}. ${l.toUpperCase()} says ${LETTERS[l][0]}.`, { quiet: true }) };
  },
  hearLetter() {
    const l = pick(EASY_LETTERS), bad = shuffle(EASY_LETTERS.filter(x => x !== l)).slice(0, 2);
    return { area: 'read', skill: 'Letter names', item: bigL(l), prompt: 'Listen! Tap the letter you hear.', say: `Find the letter ${l.toUpperCase()}!`, visual: null, answer: l, options: shuffle([l, ...bad]).map(v => ({ v, label: bigL(v), aria: 'letter ' + v })), after: `Yes! That is ${l.toUpperCase()}! ${l.toUpperCase()} says ${LETTERS[l][0]}.`, hint: q => Voice.say(`${l.toUpperCase()}. It is the first letter in ${LETTERS[l][1]}.`, { quiet: true }) };
  },
  sound(lvl) {
    const L = lvl || clamp(P.read, 2, 4), w = trickyWord(L) || pick(wordsAt(L)), bad = shuffle(wordsAt(w.lvl).filter(x => x.w !== w.w)).slice(0, 2), tiles = w.parts.map((p, i) => h('button', { class: 'lt', data: { nonav: 1 }, tabindex: '-1', onclick: async e => { e.currentTarget.classList.add('hit'); const t = e.currentTarget; await Voice.say(chunkSay(w, i), { quiet: true, short: true, rate: .8 }); t.classList.remove('hit'); } }, p));
    return { area: 'read', skill: L === 4 ? 'Reading long words' : 'Sounding out words', item: w.w, sayWord: 1, prompt: 'Sound it out! What word is this?', say: Mic.can() ? 'Sound it out! Touch each part to hear it. Then say the word out loud, or tap the picture.' : 'Sound it out! Touch each part to hear it. Say the word out loud, and then tap the picture.', visual: h('div', { class: 'tilew' }, tiles), sayable: true, sayOk: heardWord(w.w), answer: w.w, options: shuffle([w, ...bad]).map(wordOpt), hint: q => sayParts(w, tiles, q), after: `Yes! That word is ${w.w}!` };
  },
  build() {
    const L = clamp(P.read, 2, 3), w = trickyWord(L) || pick(wordsAt(L)); return { area: 'read', skill: 'Spelling', item: w.w, build: w, prompt: `Can you spell it?`, say: `${w.w}. Can you spell ${w.w}? Tap the letters in order!`, after: `You spelled ${w.w}! Can you say it? ${w.w}!` };
  },
  rhyme() {
    const r = pick(RHYMES), others = shuffle(RHYMES.filter(x => x !== r && x[0].slice(-2) !== r[0].slice(-2) && x[2].slice(-2) !== r[2].slice(-2))).slice(0, 2), one = [r[2], r[3]], o = shuffle([one, ...others.map(x => [x[0], x[1]])]);
    return { area: 'read', skill: 'Rhyming', item: r[0], prompt: `What rhymes with ${r[0]}?`, say: `What sounds like ${r[0]}?`, readOpts: true, visual: h('div', { style: 'text-align:center;font-size:clamp(56px,11vmin,90px);line-height:1' }, r[1]), answer: r[2], sayable: true, sayOk: heardWord(r[2]), options: o.map(([w, pc]) => ({ v: w, label: pc, small: w })), hint: q => Voice.say(`${r[0]}, ${r[2]}. They sound the same at the end!`, { quiet: true }), after: `Yes! ${r[0]}, ${r[2]}. They rhyme!` };
  },
  sight() {
    const set = SIGHT[P.read >= 4 ? 1 : 0], o = shuffle(set).slice(0, 3), a = pick(o); return { area: 'read', skill: 'Sight words', item: a, prompt: 'Listen! Tap the word you hear.', say: [`Find the word: ${a}.`, `${a}.`], visual: null, answer: a, options: o.map(v => ({ v, label: v, word: 1, aria: 'a word' })), hint: q => Voice.say(`${a}. It starts with the letter ${a[0].toUpperCase()}.`, { quiet: true }), after: `Yes! That says ${a}!` };
  },
  sentence() {
    const s = pick(SENTENCES), ws = s[0].split(' ').map(w => h('button', { class: 'lt', style: 'font-size:clamp(23px,4.500vmin,38px);min-height:52px;min-width:0;border-width:3px;padding:2px 9px', data: { nonav: 1 }, tabindex: '-1', onclick: () => Voice.say(w, { quiet: true, short: true }) }, w));
    return { area: 'read', skill: 'Reading sentences', item: s[0], prompt: 'Read it out loud! Then tap the picture.', say: 'Read the words out loud. Touch a word if you need help. Then tap the picture that matches!', visual: h('div', { class: 'tilew' }, ws), answer: s[1], options: shuffle([s[1], s[2], s[3]]).map((v, i) => ({ v, label: v, word: 1, aria: 'picture ' + (i + 1) })), hint: async q => { for (const e of ws) { if (!q()) return; e.classList.add('hit'); await Voice.say(e.textContent, { quiet: true, short: true }); e.classList.remove('hit'); } }, after: s[0] };
  },
};
const READ_KINDS = [['starts', 'starts', 'hearLetter', 'little', 'rhyme'], ['sound', 'sound', 'build', 'starts', 'rhyme', 'sight'], ['sound', 'sound', 'build', 'rhyme', 'sight'], ['sound', 'sound', 'build', 'sight', 'rhyme'], ['sentence', 'sentence', 'sound', 'sight', 'build']];
const lastKinds = [];
function makeQ(area) { const list = (area === 'math' ? MATH_KINDS[P.math - 1] : READ_KINDS[P.read - 1]); let k, n = 0; do { k = pick(list); } while (lastKinds.includes(k) && n++ < 8); lastKinds.push(k); if (lastKinds.length > 3) lastKinds.shift(); return (area === 'math' ? MATHQ : READQ)[k](); }
const factQ = p => ({ area: 'science', skill: 'Space and nature facts', prompt: p.q, say: p.q, readOpts: true, visual: null, answer: p.o[0][1], options: shuffle(p.o).map(([pc, w]) => ({ v: w, label: pc, small: w })), sayable: true, sayOk: heardWord(p.o[0][1]), hint: q => Voice.say('Remember? ' + p.f, { quiet: true }), after: 'Yes! ' + p.f });

/* ---------- asking a question ---------- */
const PRAISE = ['Great job!', 'You did it!', 'Super smart!', 'Wow!', 'Fantastic!', 'You are amazing!', 'High five!', 'Yes! That is right!'];
const praise = () => Math.random() < .25 ? `Way to go, ${P.name}!` : pick(PRAISE);
/* o: who (creature look), dots [done, total], title. Resolves {first: true when right on the first try} */
function ask(q, o = {}) {
  return new Promise(resolve => {
    let misses = 0, over = false, busy = false; const alive = () => !over && L.isConnected; const st = {};
    const opts = (q.options || []).map(op => { const b = h('button', { class: 'opt' + (op.word ? ' word' : ''), 'aria-label': op.aria || [op.small || op.label].join(' '), data: { say: op.aria && /^(a word|picture \d|shape|picture)/.test(op.aria) ? '' : String(op.small || op.label) }, onclick: () => choose(op, b) }, op.node || h('span', {}, op.label), op.node && op.label !== undefined ? h('small', { style: 'font-size:28px' }, op.label) : null, op.small ? h('small', {}, op.small) : null); op.b = b; return b; });
    const micB = q.sayable && Mic.can() ? btn('Say it!', () => listen(), { cls: 'pink mic', icon: 'mic' }) : null;
    const helpB = btn('Help me', () => help(), { cls: 'white', icon: 'bulb', data: { hint: 1 } });
    const promptText = q.prompt, spoken = () => sayQ();
    const body = q.build ? buildBox(q, alive, ok => { if (ok === 'done') win(); else { misses++; } }) : h('div', { class: 'opts' }, opts);
    const card = h('div', { class: 'card quiz' }, o.dots && h('div', { class: 'dots' }, Array.from({ length: o.dots[1] }, (_, i) => h('i', { class: i < o.dots[0] ? 'on' : '' }))),
      h('div', { class: 'ask' }, critPic(o.who || SELLER, 104, true, st), h('div', { class: 'bubble' }, h('span', { class: 'grow' }, promptText), h('button', { class: 'say', 'aria-label': 'Hear it again', onclick: spoken }, icon('hear')))),
      (q.visual || q.eq) && h('div', { class: 'vis' }, q.eq && h('div', { class: 'eq' }, q.eq.split('?').flatMap((s, i) => i ? [h('em', {}, '?'), s] : [s])), q.visual), body, h('div', { class: 'row mid' }, helpB, micB));
    const L = layer(card, { back: o.back || (() => spoken()) }); opts[0] && (opts[0].dataset.first = 1); refocus();
    async function sayQ() { const parts = Array.isArray(q.say) ? q.say : [q.say || q.prompt]; if (!q.readOpts) { await Voice.line(parts); return; }
      await Voice.line([...parts, ...q.options.map(x => String(x.small || x.label))], i => { opts.forEach(b => b.classList.remove('on')); const k = i - parts.length; if (k >= 0 && opts[k]) opts[k].classList.add('on'); }); opts.forEach(b => b.classList.remove('on')); }
    async function help(auto) { if (busy || !alive()) return; busy = true; if (q.visual) [].concat(q.visual).forEach(v => v.reset && v.reset()); if (q.build) await body.help(); else await q.hint(alive); busy = false; if (!auto) misses = Math.max(misses, 0); }
    function choose(op, b) {
      if (over || b.classList.contains('off')) return; Snd.start(); if (op.v === q.answer) { b.classList.add('right'); FX.at(b, 22, ['star', 'heart']); return win(); }
      miss(b); }
    async function miss(b) {
      misses++; Snd.play('no'); buzz(30); Pads.rumble(90, .2); if (b) { b.classList.add('wig'); setTimeout(() => { b.classList.remove('wig'); b.classList.add('off'); b.disabled = true; refocus(); }, 420); }
      if (misses >= 2) q.options.find(x => x.v === q.answer).b.classList.add('glow'); const id = misses; busy = false; await Voice.say(pick(['Good try! Let\'s look together.', 'Almost! Let\'s try again.', 'Not that one. I will help you!']), { quiet: true }); if (alive() && id === misses) help(true); }
    function listen() {
      if (Mic.busy) { Mic.stopNow(); return; } save(); micB.classList.add('live'); $('span:last-child', micB).textContent = 'Listening';
      Mic.listen(q.sayOk, (r, heard) => { if (!micB.isConnected) return; micB.classList.remove('live'); $('span:last-child', micB).textContent = 'Say it!'; if (over) return;
        if (r === 'yes') { const op = q.options.find(x => x.v === q.answer); op.b.classList.add('right'); FX.at(op.b, 26, ['star', 'heart']); win(true); }
        else if (r === 'blocked') { micB.remove(); Voice.say('The microphone is resting. Tap your answer!', { quiet: true }); } else { st.tries = (st.tries || 0) + 1; Voice.say(st.tries > 1 ? 'I love your voice! Now tap the answer.' : r === 'no' ? 'I did not quite hear it. Say it again, or tap the answer!' : 'Say it nice and loud! Press the button and try again.', { quiet: true }); } });
    }
    async function win(voice) {
      if (over) return; over = true; Mic.busy && Mic.stopNow(); const first = misses === 0; st.happy = true; Snd.play('yes'); Pads.rumble(140, .35); opts.forEach(b => { b.disabled = true; b.classList.remove('glow'); }); record(q.area, q.skill, first, q.item); save();
      await Voice.say((voice ? 'I heard you! ' : '') + (first ? praise() + ' ' : 'You got it! ') + (q.after || ''), { quiet: true }); await wait(120); L.close(); resolve({ first, voice });
    }
    if (o.quietStart) return; spoken();
  });
}
/* Spell a word by tapping letters in order. */
function buildBox(q, alive, cb) {
  const w = q.build, abc = w.parts, extra = P.read > 2 ? 1 : 0, pool = shuffle([...abc.map((p, i) => ({ p, i })), ...Array.from({ length: extra }, () => ({ p: pick(EASY_LETTERS.filter(l => !abc.includes(l))), i: -1 }))]); let at = 0, bad = 0;
  const slots = abc.map(() => h('div', { class: 'lt slot' }, '')); const letters = pool.map(x => { const b = h('button', { class: 'lt', onclick: () => put(x, b) }, x.p); x.b = b; return b; }); if (letters[0]) letters[0].dataset.first = 1;
  async function put(x, b) { if (at >= abc.length || b.disabled || !alive()) return; if (x.p === abc[at]) { const i = at++; bad = 0; slots[i].textContent = x.p; slots[i].className = 'lt fill'; b.disabled = true; b.style.visibility = 'hidden'; letters.forEach(l => l.classList.remove('hit')); Snd.play('gem', i * 2); refocus(); await Voice.say(chunkSay(w, i), { quiet: true, short: true, rate: .8 }); if (at === abc.length && i === at - 1) { await sayParts(w, slots, alive); cb('done'); } }
    else { cb('miss'); Snd.play('no'); b.animate?.([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 240 }); if (++bad > 1) glowNext(); Voice.say(x.p.length === 1 ? `That one says ${LETTERS[x.p][0]}. We need ${chunkSay(w, at)}.` : `Listen for ${chunkSay(w, at)}.`, { quiet: true }); } }
  const glowNext = () => { const n = pool.find(x => x.p === abc[at] && !x.b.disabled); n && n.b.classList.add('hit'); };
  const box = h('div', { class: 'bld' }, h('div', { style: 'text-align:center;font-size:clamp(64px,13vmin,108px);line-height:1' }, w.pic), h('div', { class: 'tilew' }, slots), h('div', { class: 'tilew' }, letters));
  box.help = async () => { glowNext(); await Voice.say(`The next sound is ${chunkSay(w, at)}.`, { quiet: true }); }; return box;
}
/* A short run of questions with one creature. */
async function mission(list, who) { let first = 0; for (let i = 0; i < list.length; i++) { const r = await ask(list[i], { who, dots: [i, list.length] }); if (r.first) first++; } return first; }
