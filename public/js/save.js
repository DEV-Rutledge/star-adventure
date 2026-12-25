/* Player profiles. Everything stays in this browser on this device: there is no server, no account and no sign-in. */
const SAVE_KEY = 'star-adventure-v1';
let P = null;                       /* the player who is playing now */
const Store = { all: {}, last: null };

function newProfile(name) {
  return {
    v: 1, id: 'p' + Date.now().toString(36) + randInt(10, 99), name: name || 'Captain', made: Date.now(), savedAt: 0,
    look: { skin: LOOKS.skin[1], hair: 'long', hairColor: LOOKS.hairColor[0], eyes: LOOKS.eyes[0], suit: LOOKS.suit[0], acc: 'bow' },
    ship: { base: 'pink', paint: 'pink', top: '', trail: '', blast: 1, engine: 1 },
    up: { blast: 1, engine: 1, shield: 3, magnet: 0, bag: 15 },
    coins: 0, gems: { pink: 0, blue: 0, green: 0, gold: 0, rock: 0 }, owned: [], crew: [], team: [], pet: '', deco: [],
    planets: {}, dots: {}, xp: 0, level: 1, math: 1, read: 1, auto: true, recent: { math: [], read: [] },
    stats: { right: 0, tries: 0, skill: {}, tricky: {}, flights: 0, bought: 0, sold: 0 }, seen: {},
    set: { voice: true, music: true, sfx: true, mic: false, auto: true, speed: 1 },
  };
}
/* Fill in anything missing, so saves from older versions (or odd data) still load. */
function mend(o) {
  if (!o || typeof o !== 'object' || !o.id) return null;
  const base = newProfile(String(o.name || 'Captain').slice(0, 14)), fill = (b, x) => { for (const k in b) { if (x[k] === undefined || x[k] === null || typeof x[k] !== typeof b[k] || Array.isArray(x[k]) !== Array.isArray(b[k])) x[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) fill(b[k], x[k]); } return x; };
  const p = fill(base, JSON.parse(JSON.stringify(o))); p.name = String(p.name).slice(0, 14); p.coins = clamp(Math.round(p.coins) || 0, 0, 100); p.math = clamp(p.math | 0, 1, 5); p.read = clamp(p.read | 0, 1, 5);
  for (const k of GEM_KEYS) p.gems[k] = clamp(p.gems[k] | 0, 0, 99); if (!LOOKS.hair.includes(p.look.hair)) p.look.hair = 'long'; for (const k of ['skin', 'hairColor', 'eyes']) if (!/^#[0-9a-f]{6}$/i.test(p.look[k])) p.look[k] = base.look[k]; if (!/^(#[0-9a-f]{6}|rainbow|gold)$/i.test(p.look.suit)) p.look.suit = base.look.suit;
  if (!PAINTS[p.ship.base]) p.ship.base = 'pink'; if (!PAINTS[p.ship.paint]) p.ship.paint = p.ship.base; p.crew = p.crew.filter(i => PLANET[i]); p.team = p.team.filter(i => p.crew.includes(i)).slice(0, 3); p.owned = p.owned.filter(i => ITEM[i]); return p;
}
function loadAll() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d) { for (const k in d.all) { const m = mend(d.all[k]); if (m) Store.all[m.id] = m; } Store.last = Store.all[d.last] ? d.last : Object.keys(Store.all)[0] || null; } } catch (e) {}
}
function saveLocal() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ all: Store.all, last: Store.last })); Store.bad = false; } catch (e) { Store.bad = true; } }
function save() { if (!P) return; P.savedAt = Date.now(); Store.all[P.id] = P; Store.last = P.id; saveLocal(); }
/* Ask the browser not to clear the saved game when the device runs low on space. */
function keepSaves() { try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {} }
function removeProfile(id) { delete Store.all[id]; if (Store.last === id) Store.last = Object.keys(Store.all)[0] || null; saveLocal(); }
const toCode = p => 'STAR1.' + btoa(unescape(encodeURIComponent(JSON.stringify(p))));
function fromCode(s) { try { const m = String(s).trim().match(/^STAR1\.([A-Za-z0-9+/=\s]+)$/); return m ? mend(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, '')))))) : null; } catch (e) { return null; } }

/* ---------- little helpers about the player ---------- */
const ML = () => MATH_LEVELS[P.math - 1];
const bankMax = () => Math.max(ML().bank, 0);
const gemWorth = k => k === 'rock' ? 1 : ML().gem;
const bagCount = () => GEM_KEYS.reduce((s, k) => s + P.gems[k], 0);
const priceOf = it => { const [a, b] = ML().price; return Math.round(lerp(a, b, it.tier / 10)); };
const pState = id => P.planets[id] || (P.planets[id] = { fly: 0, learn: 0, trade: 0 });
const pStars = id => { const s = P.planets[id]; return s ? (s.fly ? 1 : 0) + (s.learn ? 1 : 0) + (s.trade ? 1 : 0) : 0; };
const starCount = () => PLANETS.reduce((n, p) => n + pStars(p.id), 0) + Object.keys(P.dots).length;
const galOpen = g => starCount() >= GATE[g];
const planetOpen = p => galOpen(p.gal) && (p.i % 5 === 0 || pStars(PLANETS[p.i - 1].id) > 0 || pStars(p.id) > 0);
const xpFor = lv => 60 + (lv - 1) * 35;           /* points needed to finish level lv */
function levelProgress() { let x = P.xp, l = 1; while (x >= xpFor(l)) { x -= xpFor(l); l++; } return { level: l, part: x / xpFor(l) }; }
function addXp(n) { P.xp += n; }
const hearts = () => P.up.shield + (P.team.some(i => PLANET[i].perk === 'shield') ? 1 : 0);
const hasPerk = k => P.team.some(i => PLANET[i].perk === k);

/* Record an answer and quietly move the learning level up or down. */
function record(area, skill, first, item) {
  const s = P.stats; s.tries++; if (first) s.right++; const k = s.skill[skill] || (s.skill[skill] = { n: 0, ok: 0 }); k.n++; if (first) k.ok++;
  if (item) { if (!first) s.tricky[item] = (s.tricky[item] || 0) + 1; else if (s.tricky[item]) { s.tricky[item]--; if (!s.tricky[item]) delete s.tricky[item]; } }
  addXp(first ? 10 : 5); if (area !== 'math' && area !== 'read') return; const r = P.recent[area]; r.push(first ? 1 : 0); if (r.length > 14) r.shift();
  if (!P.auto) return; const ok = r.reduce((a, b) => a + b, 0);
  if (r.length >= 14 && ok >= 12 && P[area] < 5) { P[area]++; P.recent[area] = []; P.news = P.news || []; P.news.push(area); }
  else if (r.length >= 8 && r.slice(-8).reduce((a, b) => a + b, 0) <= 2 && P[area] > 1) { P[area]--; P.recent[area] = []; }
}
