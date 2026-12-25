/* Money: selling gems to creatures, paying with counted coins, working out what is left. */
const SELLER = { n: 'Gizmo', b: 'square', a: '#ffb3d6', t: '#fff6fb', e: 'antenna', x: 'buttons' };
const cw = n => n === 1 ? '1 coin' : n + ' coins';
const nm = (k, n) => GEMS[k].name + (n === 1 ? '' : 's');

/* ---------- paying ---------- */
/* Count out the coins, then work out how many are left. Resolves true when paid, false if they went back. */
function pay(it, price) {
  return new Promise(resolve => {
    let T = 0, O = P.coins, ct = 0, co = 0, misses = 0, done = false; if (P.coins > 20) { T = Math.floor(P.coins / 10); O = P.coins % 10; while (O < price % 10 && T > 0) { T--; O += 10; } }
    const T0 = T, O0 = O, size = P.coins > 12 ? 42 : 50; const counter = h('div', { class: 'tray counter' }), bank = h('div', { class: 'tray bank' }), totalEl = h('b', {}, '0');
    const coin = (ten, on) => h('button', { class: 'coin', 'aria-label': ten ? 'ten coins' : 'one coin', data: { say: '' }, onclick: () => move(ten, on) }, coinPic(ten ? size * 1.2 : size, ten));
    const total = () => ct * 10 + co;
    function draw(focusBank) { const f = document.activeElement?.classList.contains('coin'); counter.replaceChildren(...Array.from({ length: ct }, () => coin(true, false)), ...Array.from({ length: co }, () => coin(false, false))); bank.replaceChildren(...Array.from({ length: T }, () => coin(true, true)), ...Array.from({ length: O }, () => coin(false, true))); if (!ct && !co) counter.append(h('span', { style: 'opacity:.6' }, 'Put coins here')); totalEl.textContent = total();
      if (Pads.mode !== 'touch' && (f || focusBank)) ($('.coin', bank) || okB).focus({ preventScroll: true }); }
    function move(ten, on) { if (done) return; Snd.start(); if (ten) { on ? (T--, ct++) : (T++, ct--); } else { on ? (O--, co++) : (O++, co--); } Snd.play('coin'); buzz(8); draw(on); Voice.say(numWord(total()), { quiet: true, short: true, rate: 1.05 }); }
    async function check() {
      if (done) return; const t = total(); if (t !== price) { misses++; Snd.play('no'); const d = Math.abs(price - t); Voice.say(t < price ? `That is ${cw(t)}. We need ${price}. Add ${d} more!` : `Oops, that is ${cw(t)}. We only need ${price}. Take ${d} back!`, { quiet: true }); return; }
      done = true; Snd.play('yes'); FX.at(counter, 20, ['star', 'heart']); record('math', 'Paying with coins', misses === 0, misses ? 'paying ' + price : null); await Voice.say(`${praise()} You paid ${cw(price)}!`, { quiet: true }); L.close();
      const had = P.coins, g = coinGroup(T0, O0, ct, co);
      await ask(numQ({ skill: 'How many are left', item: `${had} − ${price}`, prompt: 'How many coins are left?', eq: `${had} − ${price} = ?`, say: `You had ${cw(had)}. You paid ${price}. How many coins do you have left?`, visual: g, answer: had - price, max: Math.max(had, 4), hint: q => had === price ? Voice.say('You used them all! That is zero.', { quiet: true }) : countAloud(live(g), 0, q), after: had === price ? 'Zero! You spent them all.' : `You have ${cw(had - price)} left!` }), { who: SELLER });
      P.coins = had - price; P.stats.bought++; save(); resolve(true);
    }
    const quit = () => { if (done) return; Voice.stop(); L.close(); resolve(false); }; const okB = btn('Pay', check, { cls: 'mint big', icon: 'ok' });
    const L = layer(h('div', { class: 'card quiz' }, h('div', { class: 'row no' }, btn('', quit, { cls: 'round white', icon: 'back', aria: 'Go back' }), pic(92, (c, t, w) => { c.translate(w / 2 - w / 2, 0); drawItem(c, it, w * .44, P, t); }), bubble(h('span', {}, it.name + ' costs ', h('b', { style: 'font-size:1.6em' }, price), price === 1 ? ' coin.' : ' coins.'), `The ${it.name} costs ${cw(price)}. Tap your coins to count out ${price}!`)),
      h('div', { class: 'two' }, h('div', {}, h('div', { class: 'lab' }, h('span', {}, 'Shop counter'), h('span', { class: 'row no', style: 'gap:6px' }, coinPic(30), totalEl)), counter), h('div', {}, h('div', { class: 'lab' }, h('span', {}, 'My piggy bank'), h('span', {}, 'I have ', h('b', {}, P.coins))), bank)), h('div', { class: 'row mid' }, okB)), { back: quit });
    draw(true); Voice.say(`The ${it.name} costs ${cw(price)}. ${P.coins > 20 ? 'The big stacks are ten coins. ' : ''}Tap your coins to count out ${price}! Then press pay.`);
  });
}
/* coins drawn with some crossed out */
function coinGroup(T, O, ct, co) { const g = group(T * 10 + O, { pic: 'coin', size: 42 }); if (T) { const els = [...Array.from({ length: T }, () => 10), ...Array.from({ length: O }, () => 1)].map(v => h('button', { class: 'thing', tabindex: '-1', data: { nonav: 1, v } }, coinPic(v > 1 ? 52 : 42, v > 1))); els.slice(T - ct, T).forEach(e => e.classList.add('x')); els.slice(T + O - co).forEach(e => e.classList.add('x')); g.replaceChildren(...els); g.els = els; } else g.els.slice(O - co).forEach(e => e.classList.add('x')); return g; }

/* ---------- not enough coins yet ---------- */
async function notEnough(it, price) {
  const have = P.coins, yes = have >= price;
  const rowOf = () => { const n = Math.max(price, have); if (n > 20) return h('div', { class: 'eq' }, `${have} , ${price}`); const g = h('div', { class: 'group' }); g.style.setProperty('--n', 5); for (let i = 0; i < price; i++) { const p = coinPic(40); if (i >= have) p.style.cssText += 'opacity:.22;filter:grayscale(1)'; g.append(h('button', { class: 'thing', tabindex: '-1', data: { nonav: 1, v: 1, need: i >= have ? 1 : '' } }, p)); } g.els = [...g.children]; return g; };
  await ask({ area: 'math', skill: 'Do I have enough?', prompt: `It costs ${price}. You have ${have}. Is that enough?`, say: `The ${it.name} costs ${cw(price)}. You have ${cw(have)}. Do you have enough?`, visual: null, answer: yes ? 'yes' : 'no', options: [{ v: 'yes', label: '👍', small: 'Yes' }, { v: 'no', label: '👎', small: 'Not yet' }], hint: q => Voice.say(yes ? `${have} is the same or more than ${price}.` : `${have} is less than ${price}.`, { quiet: true }), after: yes ? 'You have enough!' : 'Not yet!' }, { who: SELLER }); if (yes) return true;
  const g = rowOf(); await ask(numQ({ skill: 'How many more?', item: `${price} − ${have}`, prompt: 'How many more do you need?', eq: `${have} + ? = ${price}`, say: `You have ${have}. You need ${price}. How many more coins do you need?`, visual: g, answer: price - have, max: price, hint: q => g.els ? countAloud(g.els.filter(e => e.dataset.need), 0, q) : Voice.say(`Start at ${have} and count up to ${price}.`, { quiet: true }), after: `You need ${price - have} more!` }), { who: SELLER });
  await tell({ title: 'Go find more gems!', text: 'Fly to a planet and sell your gems to get more coins.', pic: gemPic('pink', 110), ok: 'Okay!' }); return false;
}

/* ---------- buying one thing ---------- */
const owns = it => P.owned.includes(it.id);
function isOn(it) { return it.paint ? P.ship.paint === it.paint : it.top ? P.ship.top === it.top : it.trail ? P.ship.trail === it.trail : it.acc ? P.look.acc === it.acc : it.suit ? P.look.suit === it.suit : it.pet ? P.pet === it.pet : it.deco ? P.deco.includes(it.deco) : it.up ? P.up[it.up[0]] >= it.up[1] : false; }
function putOn(it, toggle) {
  const on = isOn(it); if (it.paint) P.ship.paint = on && toggle ? P.ship.base : it.paint; if (it.top) P.ship.top = on && toggle ? '' : it.top; if (it.trail) P.ship.trail = on && toggle ? '' : it.trail; if (it.acc) P.look.acc = on && toggle ? 'none' : it.acc; if (it.suit) P.look.suit = on && toggle ? LOOKS.suit[0] : it.suit; if (it.pet) P.pet = on && toggle ? '' : it.pet;
  if (it.deco) P.deco = on && toggle ? P.deco.filter(d => d !== it.deco) : [...new Set([...P.deco, it.deco])]; if (it.up) { P.up[it.up[0]] = Math.max(P.up[it.up[0]], it.up[1]); if (it.up[0] in P.ship) P.ship[it.up[0]] = P.up[it.up[0]]; } save();
}
/* rocket parts come in order: Double before Triple, and so on */
const needsFirst = it => it.up && SHOP.find(o => o.up && o.up[0] === it.up[0] && o.up[1] < it.up[1] && !owns(o));
async function buy(it) {
  const price = priceOf(it); if (P.coins < price || Math.random() < .3) { if (!await notEnough(it, price)) return false; }
  if (!await pay(it, price)) return false; P.owned.push(it.id); putOn(it); await tell({ title: it.name + '!', text: 'It is all yours!', party: true, pic: pic(190, (c, t, w) => drawItem(c, it, w * .42, P, t), true) }); await checkNews(); return true;
}

/* ---------- selling gems ---------- */
async function sell(pl) {
  const who = pl.k;
  if (P.coins >= bankMax()) { await tell({ title: 'Your piggy bank is full!', text: `It holds ${bankMax()} coins. Go home and buy something fun!`, pic: coinPic(100, true), ok: 'Okay!' }); if (!pState(pl.id).trade) { await ask(MATHQ.compare(), { who }); P.gems.rock = Math.min(99, P.gems.rock + 1); return true; } return false; }
  if (!bagCount()) { await tell({ title: 'Your gem bag is empty!', text: `Here are three gems from ${who.n}. Sharing is kind!`, pic: gemPic('gold', 110), ok: 'Thank you!' }); P.gems.pink += 2; P.gems.rock += 1; save(); }
  const pickd = await scale(pl); if (!pickd) return false; const kinds = GEM_KEYS.filter(k => pickd[k]); const d = kinds.filter(k => k !== 'rock').reduce((s, k) => s + pickd[k], 0), r = pickd.rock || 0, g = ML().gem, sum = d * g + r;
  if (d && r && d * g + r <= 100) await ask(MATHQ.add({ a: d * g, b: r, pa: g === 1 ? 'pink' : 'coin', pb: g === 1 ? 'rock' : 'coin', say: g === 1 ? `${d} ${d === 1 ? 'diamond' : 'diamonds'}, plus ${r} moon ${r === 1 ? 'rock' : 'rocks'}. How many coins is that?` : `Diamonds are ${g} coins each, so that is ${d * g}. Plus ${r} for the moon rocks. How many coins?`, q: { skill: 'Selling gems', after: `${cw(sum)} for you!` } }), { who });
  else { const gr = g === 1 || !d ? group(d || r, { pic: d ? 'pink' : 'rock' }) : null; const tiles = gr || h('div', { class: 'tilew' }, Array.from({ length: d }, (_, i) => h('div', { class: 'col', style: 'gap:0;align-items:center' }, gemPic(kinds[0], 40), h('b', {}, i < d - 1 || d === 1 ? (i + 1) * g : '?')))); await ask(numQ({ skill: 'Selling gems', prompt: 'How many coins is that?', say: g === 1 || !d ? `I pay one coin for each one. How many coins is that?` : `Each diamond is ${g} coins. Count by ${g}s! How many coins is that?`, visual: tiles, answer: sum, max: Math.max(sum + 2, 5), hint: q => gr ? countAloud(gr.els, 0, q) : Voice.line(Array.from({ length: d }, (_, i) => String((i + 1) * g)).slice(0, 12)), after: `${cw(sum)} for you!` }), { who }); }
  if (P.coins > 0) { const had = P.coins; await ask(MATHQ.add({ a: had, b: sum, pa: 'coin', pb: 'coin', say: `You had ${cw(had)}. I am giving you ${sum} more. How many coins do you have now?`, q: { skill: 'Adding to the piggy bank', after: `Now you have ${cw(had + sum)}!` } }), { who }); }
  for (const k of kinds) P.gems[k] -= pickd[k]; P.coins += sum; P.stats.sold += d + r; Snd.play('coin'); FX.burst(innerWidth / 2, innerHeight / 2, 26, ['star', 'gold']); save(); return true;
}
/* Put gems on the creature's scale, one by one. */
function scale(pl) {
  return new Promise(res => {
    const on = {}, bag = { ...P.gems }, room = bankMax() - P.coins; const scaleT = h('div', { class: 'tray counter', style: 'min-height:96px' }), bagT = h('div', { class: 'tray bank', style: 'max-height:34vh;overflow:auto' }), n = h('b', {}, '0');
    const worth = () => GEM_KEYS.reduce((s, k) => s + (on[k] || 0) * gemWorth(k), 0), count = () => GEM_KEYS.reduce((s, k) => s + (on[k] || 0), 0);
    const g1 = (k, out) => h('button', { class: 'coin', 'aria-label': GEMS[k].name, onclick: () => { Snd.start(); if (out) { if (worth() + gemWorth(k) > room) { Snd.play('no'); Voice.say(`Your piggy bank only has room for ${cw(room - worth())} more!`, { quiet: true }); return; } bag[k]--; on[k] = (on[k] || 0) + 1; } else { on[k]--; bag[k]++; } Snd.play('gem', count()); buzz(8); draw(out); Voice.say(numWord(count()), { quiet: true, short: true, rate: 1.05 }); } }, gemPic(k, 46));
    function draw(foc) { const f = document.activeElement?.classList.contains('coin'); scaleT.replaceChildren(...GEM_KEYS.flatMap(k => Array.from({ length: on[k] || 0 }, () => g1(k, false)))); bagT.replaceChildren(...GEM_KEYS.flatMap(k => Array.from({ length: Math.min(bag[k], 30) }, () => g1(k, true)))); if (!count()) scaleT.append(h('span', { style: 'opacity:.6' }, 'Tap gems to put them here')); n.textContent = count(); okB.disabled = !count(); if (Pads.mode !== 'touch' && (f || foc)) ($('.coin', bagT) || okB).focus({ preventScroll: true }); }
    const quit = () => { Voice.stop(); L.close(); res(null); }, okB = btn('Sell', () => { Voice.stop(); L.close(); res(on); }, { cls: 'mint big', icon: 'ok' }); const g = ML().gem;
    const txt = g === 1 ? 'I will give you one coin for each one!' : `Diamonds are ${g} coins. Moon rocks are 1 coin.`;
    const L = layer(h('div', { class: 'card quiz' }, h('div', { class: 'row no' }, btn('', quit, { cls: 'round white', icon: 'back', aria: 'Go back' }), critPic(pl.k, 96, true), bubble(txt, `I love your gems! ${txt} Tap the gems you want to sell. Then press sell!`)),
      h('div', { class: 'two' }, h('div', {}, h('div', { class: 'lab' }, h('span', {}, pl.k.n + "'s scale"), h('span', {}, 'Gems: ', n)), scaleT), h('div', {}, h('div', { class: 'lab' }, h('span', {}, 'My gem bag'), h('span', { class: 'row no', style: 'gap:6px' }, coinPic(28), `${P.coins} of ${bankMax()}`)), bagT)), h('div', { class: 'row mid' }, okB)), { back: quit }); draw(true);
    Voice.say(`I love your gems! ${txt} Tap the gems you want to sell. Then press sell!`);
  });
}

/* ---------- the shop screen ---------- */
let shopTab = 'rocket';
function shopScreen() {
  const grid = h('div', { class: 'shop' }); const tabs = h('div', { class: 'tabs' }, SHOP_TABS.map(([id, name]) => h('button', { class: 'tab', 'aria-pressed': String(id === shopTab), data: { id }, onclick: () => { Snd.play('tap'); shopTab = id; draw(); Voice.say(name, { quiet: true }); } }, name)));
  const step = d => { const i = SHOP_TABS.findIndex(t => t[0] === shopTab); shopTab = SHOP_TABS[(i + d + SHOP_TABS.length) % SHOP_TABS.length][0]; draw(); $('[aria-pressed=true]', tabs)?.scrollIntoView({ inline: 'center', block: 'nearest' }); Voice.say(SHOP_TABS.find(t => t[0] === shopTab)[1], { quiet: true }); };
  const bank = bankPill();
  function draw() {
    $$('.tab', tabs).forEach(t => t.setAttribute('aria-pressed', String(t.dataset.id === shopTab)));
    grid.replaceChildren(...SHOP.filter(i => i.cat === shopTab).sort((a, b) => a.tier - b.tier).map((it, i) => { const mine = owns(it), on = mine && isOn(it), lock = !mine && needsFirst(it), pr = priceOf(it);
      return h('button', { class: 'item' + (on && !it.up ? ' on' : mine ? ' mine' : ''), 'aria-label': `${it.name}. ${mine ? (on ? 'You are using this.' : 'You have this.') : cw(pr) + '.'}`, data: i ? {} : { first: 1 }, onclick: () => tap(it, mine, lock) }, pic(104, (c, t, w) => drawItem(c, it, w * .42, P, t)), h('span', {}, it.name), mine ? h('span', { class: 'tag own' }, it.up ? 'On!' : on ? 'Using it' : 'Use it') : lock ? h('span', { class: 'tag own' }, icon('lock')) : h('span', { class: 'tag' }, coinPic(28), pr)); })); refocus();
  }
  async function tap(it, mine, lock) {
    Snd.start(); Snd.play('tap'); if (mine) { if (!it.up) { putOn(it, true); draw(); Voice.say(isOn(it) ? it.name + '!' : 'Put away.', { quiet: true }); } else Voice.say(`You already have the ${it.name}!`, { quiet: true }); return; }
    if (lock) { Voice.say(`First you need the ${lock.name}!`, { quiet: true }); return; } if (await buy(it)) { shopScreen(); } else bank.replaceWith(bankPill()); }
  screen('shop', { back: homeScreen, music: 'home', scene: SCENES.home }, h('div', { class: 'top' }, btn('', homeScreen, { cls: 'round white', icon: 'back', aria: 'Go home' }), h('div', { class: 'grow' }), bank),
    h('div', { class: 'card shopcard', style: 'width:min(1080px,100%);margin:10px auto 0;flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;overflow:hidden' }, h('div', { class: 'row no' }, critPic(SELLER, 84, true), bubble("Welcome! I'm Gizmo. What would you like?", "Welcome to my shop! I'm Gizmo. What would you like to buy?")), tabs, grid, h('button', { hidden: true, data: { lb: 1, nonav: 1 }, onclick: () => step(-1) }), h('button', { hidden: true, data: { rb: 1, nonav: 1 }, onclick: () => step(1) })));
  draw(); Voice.say(`Welcome to my shop! You have ${cw(P.coins)}. What would you like to buy?`);
}
const bankPill = () => h('div', { class: 'pill', 'aria-label': `${cw(P.coins)} in the piggy bank` }, coinPic(34), P.coins, h('small', {}, 'of ' + bankMax()));
