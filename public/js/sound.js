/* Voice, sound effects, music and the microphone. */

/* ---------- sound effects and music (made with WebAudio, no files) ---------- */
const Snd = {
  ctx: null, sfxOn: true, musicOn: true, track: null, step: 0, next: 0, timer: 0,
  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.out = this.ctx.createGain(); this.out.gain.value = .55; this.out.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = this.musicOn ? .3 : 0; this.mus.connect(this.out);
      this.timer = setInterval(() => this.tick(), 60);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  tone(f, d = .15, type = 'sine', v = .3, when = 0, slide = 0, bus) {
    const c = this.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(bus || this.out); o.start(t); o.stop(t + d + .03);
  },
  noise(d = .2, v = .2, f = 900) {
    const c = this.ctx; if (!c || c.state !== 'running') return; const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q); q.connect(g); g.connect(this.out); s.start();
  },
  play(name, n = 0) {
    if (!this.sfxOn) return; const p = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
    switch (name) {
      case 'tap': this.tone(620, .08, 'triangle', .22, 0, 180); break;
      case 'move': this.tone(440, .05, 'sine', .14); break;
      case 'shoot': this.tone(880, .09, 'sine', .05, 0, 500); break;
      case 'gem': this.tone(p[n % 10], .18, 'triangle', .26); this.tone(p[n % 10] * 2, .2, 'sine', .1, .04); break;
      case 'coin': this.tone(988, .08, 'square', .07); this.tone(1319, .22, 'square', .07, .07); break;
      case 'pop': this.tone(300, .1, 'sine', .3, 0, 500); break;
      case 'boom': this.noise(.28, .28, 700); this.tone(160, .22, 'sine', .3, 0, -90); break;
      case 'bonk': this.tone(220, .2, 'triangle', .35, 0, -110); this.tone(330, .12, 'sine', .15, .02, -120); break;
      case 'yes': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', .24, i * .08)); break;
      case 'no': this.tone(392, .16, 'sine', .22); this.tone(330, .24, 'sine', .22, .14); break;
      case 'power': [440, 554, 659, 880, 1109].forEach((f, i) => this.tone(f, .16, 'square', .06, i * .05)); break;
      case 'win': [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => this.tone(f, i > 6 ? .7 : .2, 'triangle', .26, [0, .13, .26, .39, .6, .81, .94, 1.07][i])); break;
      case 'launch': this.noise(1.2, .3, 420); this.tone(110, 1.2, 'sawtooth', .07, 0, 340); break;
      case 'star': [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, .3, 'sine', .16, i * .07)); break;
    }
  },
  /* gentle looping tunes: chords + a wandering melody */
  tracks: {
    home:   { bpm: 92,  ch: [[261, 329, 392], [220, 261, 329], [174, 220, 261], [196, 247, 294]], mel: [523, 587, 659, 784, 880] },
    fly:    { bpm: 118, ch: [[293, 369, 440], [246, 293, 369], [196, 246, 293], [220, 277, 329]], mel: [587, 659, 740, 880, 988] },
    planet: { bpm: 84,  ch: [[349, 440, 523], [293, 349, 440], [233, 293, 349], [261, 329, 392]], mel: [698, 784, 880, 1047, 1175] },
  },
  setTrack(t) { this.track = t; },
  tick() {
    const c = this.ctx, T = this.tracks[this.track]; if (!c || c.state !== 'running' || !T || !this.musicOn || document.hidden) return;
    const beat = 30 / T.bpm; if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .2) {
      const s = this.step++, w = this.next - c.currentTime, ch = T.ch[Math.floor(s / 16) % 4];
      if (s % 8 === 0) this.tone(ch[0] / 2, beat * 6, 'sine', .3, w, 0, this.mus);
      this.tone(ch[[0, 1, 2, 1][s % 4]], beat * 1.6, 'triangle', .1, w, 0, this.mus);
      if ((s % 16 < 12) && [0, 3, 4, 6, 8, 11].includes(s % 16) && Math.random() < .72) this.tone(T.mel[(s * 7 + Math.floor(s / 16) * 3) % 5], beat * 2.2, 'sine', .15, w, 0, this.mus);
      this.next += beat;
    }
  },
  duck(on) { if (this.mus) this.mus.gain.setTargetAtTime(!this.musicOn || on === 'off' ? 0 : on ? .1 : .3, this.ctx.currentTime, .12); },
  setMusic(on) { this.musicOn = on; this.duck(false); },
};

/* ---------- the voice ---------- */
const Voice = {
  on: true, best: null, last: '', id: 0, talking: false,
  init() {
    const ss = window.speechSynthesis; if (!ss) return;
    const load = () => { this.best = this.choose(ss.getVoices()); }; load(); ss.addEventListener?.('voiceschanged', load);
  },
  choose(vs) {
    let en = vs.filter(v => /^en([-_]|$)/i.test(v.lang)); if (!en.length) return null;
    const here = en.filter(v => v.localService); if (here.length) en = here;   /* voices on the device send nothing over the internet */
    const want = [/ana.*online/i, /samantha/i, /(aria|jenny|ava|emma).*online/i, /\bava\b|allison|susan|zoe|nicky/i, /google us english/i, /zira|karen|moira|tessa/i, /female/i];
    for (const w of want) { const v = en.find(q => w.test(q.name) && /us/i.test(q.lang)) || en.find(q => w.test(q.name)); if (v) return v; }
    return en.find(v => /en[-_]us/i.test(v.lang)) || en[0];
  },
  stop() { this.id++; this.talking = false; try { window.speechSynthesis?.cancel(); } catch (e) {} Snd.duck(false); },
  /* Say something. Resolves when finished (or when something newer is said). */
  say(text, o = {}) {
    if (!o.quiet) this.last = text;
    this.stop(); const id = this.id; if (!this.on || !text) return new Promise(r => setTimeout(r, o.short ? 200 : 500));
    this.talking = true; Snd.duck(true); const rate = o.rate || .92;
    return new Promise(done => {
      let over = false; const end = () => { if (over) return; over = true; clearTimeout(lim); if (id === this.id) { this.talking = false; Snd.duck(false); } done(); };
      const lim = setTimeout(end, 1600 + text.length * 105);
      if (this.best && !this.best.localService && P && P.name) text = text.split(P.name).join('Captain');   /* an online voice never hears the player's name */
      const ss = window.speechSynthesis; if (!ss || typeof SpeechSynthesisUtterance === 'undefined') { setTimeout(end, 300 + text.length * 45); return; }
      const u = new SpeechSynthesisUtterance(text); if (this.best) u.voice = this.best; u.lang = 'en-US'; u.rate = rate; u.pitch = 1.12;
      u.onend = end; u.onerror = end; this.u = u;
      setTimeout(() => { if (id === this.id) { try { ss.resume(); ss.speak(u); } catch (e) { end(); } } else end(); }, 20);
    });
  },
  /* Say several things one after another; stops if something newer is said. fn(i) runs as each part starts. */
  async line(parts, fn) {
    let mine = null; const all = parts.map(p => p.t || p).join(' '); this.last = all;
    for (let i = 0; i < parts.length; i++) { if (mine !== null && this.id !== mine) return false; fn && fn(i); const p = this.say(parts[i].t || parts[i], { ...(parts[i].o || {}), quiet: true }); mine = this.id; await p; if (this.id !== mine) return false; await new Promise(r => setTimeout(r, 90)); if (this.id !== mine) return false; }
    return true;
  },
};

/* ---------- the microphone: listens for a word or number ----------
   Off until a grown-up turns it on, because browsers may send the sound to their maker to turn it into words. */
const Mic = {
  SR: window.SpeechRecognition || window.webkitSpeechRecognition, on: false, srBad: false, busy: false, rec: null,
  can() { return this.on && !!this.SR && !this.srBad; },
  /* Must be called straight from a tap or button press. ok(list of heard words) returns true when it matches. */
  listen(ok, cb) {
    Voice.stop(); if (this.busy) return; this.busy = true; Snd.duck('off');   /* music off while listening */
    let heard = '', won = false, closed = false;
    const finish = (r) => { if (closed) return; closed = true; clearTimeout(lim); this.busy = false; this.stopNow(); Snd.duck(false); cb(r, heard); };
    const test = arr => { for (const s of arr) { heard = s || heard; if (s && ok(s)) { won = true; finish('yes'); return true; } } return false; };
    const lim = setTimeout(() => finish(heard ? 'no' : 'quiet'), 6500);
    if (this.SR && !this.srBad) {
      const r = this.rec = new this.SR(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 6; r.continuous = false;
      r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (test(Array.from(e.results[i], a => a.transcript))) return; };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { this.srBad = true; finish('blocked'); } else finish(heard ? 'no' : 'quiet'); };
      r.onend = () => { if (!won) finish(heard ? 'no' : 'quiet'); };
      try { r.start(); } catch (e) { finish('quiet'); }
    } else finish('blocked');
  },
  stopNow() { try { this.rec && this.rec.abort(); } catch (e) {} this.rec = null; },
};
const cleanWords = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
function heardNumber(n) {
  const w = numWord(n).replace('-', ' '), extra = NUM_SOUNDS[n] || [];
  return s => { const a = cleanWords(s), j = a.join(' '); if (a.includes(String(n))) return true; if (n > 20 || n < 0) return (' ' + j + ' ').includes(' ' + w + ' ');
    if (a.includes(w)) return true; return a.length <= 2 && extra.some(x => a.includes(x)); };
}
function heardWord(word) {
  const t = word.toLowerCase().split(' ').pop();
  return s => { const a = cleanWords(s), j = a.join(''); if (a.includes(t) || a.includes(t + 's') || j === t) return true;
    /* be kind: one letter different is close enough for a little kid */
    return a.length <= 2 && a.some(x => x.length === t.length && t.length > 2 && x[0] === t[0] && [...x].filter((q, i) => q !== t[i]).length <= 1); };
}
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
