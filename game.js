// Menu, questions, run loop, sound and saved progress.
{
const $ = id => document.getElementById(id), KEY = 'english-trail-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TOPICS = Object.keys(TOPICS_RAW), MODES = ['pic', 'abc', 'hear', 'tr', 'en', 'spell', 'sent', 'phon', 'read'];
const PRICE = { cap: 0, safari: 80, beanie: 40, crown: 200, round: 0, sun: 60, backpack: 0, cape: 120 };
const WEAR = { hat: ['none', 'cap', 'beanie', 'safari', 'crown'], glasses: ['none', 'round', 'sun'], back: ['none', 'backpack', 'cape'] };
const SP = ['slow', 'two', 'nolose', 'read', 'wait', 'calm', 'wide'];
const modesFor = g => g <= 0 ? ['pic', 'abc'] : g <= 3 ? ['pic', 'abc', 'hear', 'tr', 'phon'] : g <= 4 ? ['hear', 'tr', 'en', 'spell', 'read'] : ['hear', 'tr', 'en', 'spell', 'sent', 'read'];

const TABLES = [...Array.from({ length: 20 }, (_, i) => i + 1), 25, 50, 100], tablesFor = g => g <= 2 ? [2, 5, 10] : TABLES.slice(0, 10), SUBJECTS = ['en', 'mul', 'both'];
const WAYS = { x: '7 × 8 = ?', gap: '7 × ? = 56', div: '56 ÷ 7 = ?', rev: '56 = ?', cmp: '7 × 8 □ 54', sq: '7² = ?', tens: '7 × 80 = ?', tri: '2 × 3 × 4 = ?', word: '' }; // kinds of multiplication exercise

// ---- saved state
const navLang = (navigator.language || 'he').slice(0, 2).replace('iw', 'he');
const S = {
  lang: LANGS.some(l => l.id === navLang) ? navLang : 'he', name: '', hero: 'labrador', shirt: 0, hat: 'cap', glasses: 'none', back: 'none',
  grade: 3, age: 8, special: false, sp: { slow: true, two: true, nolose: true, read: true, wait: false, calm: false, wide: false }, level: 0,
  modes: modesFor(3), subject: 'en', tables: tablesFor(3), ways: ['x'], topics: ['animals', 'colors', 'food', 'home', 'nature'], pace: 2, place: 'park', stars: 0, owned: ['cap', 'round', 'backpack'], best: 0, words: {}, phon: {}, sound: true, helped: false,
};
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { const sp = { ...S.sp, ...o.sp }; Object.assign(S, o, { sp }); } } catch (e) {}
if (!HEROES.includes(S.hero)) S.hero = 'labrador'; // heroes from the older, drawn version
// Progress saved before runs and modes were counted: words already known stay known.
for (const id in S.words) { const s = S.words[id]; if (s.length < 4) { const old = s[0] >= 3 ? ['old1', 'old2'] : []; S.words[id] = [s[0], s[1], old, [...old]]; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const L = () => LANGS.findIndex(l => l.id === S.lang), t = (k, n) => (UI[k] ? UI[k][L()] : k).replace('{n}', n);
const level = () => S.level || (S.grade <= 3 ? 1 : S.grade <= 6 ? 2 : S.grade <= 9 ? 3 : 4);
const sp = k => S.special && S.sp[k], calm = () => sp('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
const gradeName = g => g === 0 ? t('gradeK') : g === 13 ? t('gradeA') : t('gradeN', S.lang === 'he' ? HE_GRADES[g] : g);
const ic = (p, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  star: ic('<path d="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/>', 'f'), heart: '<path d="M12 21S3 14.500 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 14.500 12 21 12 21z"/>',
  snd: ic('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'), mute: ic('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.500l5 5M22 9.500l-5 5"/>'),
  full: ic('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'), pause: ic('<path d="M8 5v14M16 5v14"/>'), bars: ic('<path d="M5 20v-7M12 20V5M19 20v-10"/>'), play: ic('<path d="M7 4l13 8-13 8z"/>', 'f flip'), lr: ic('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18"/>'), up: ic('<path d="M12 20V4M6 10l6-6 6 6"/>'),
};

// ---- sound
let AC = null;
const audio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} };
function tone(f, at, len, vol = .12, type = 'sine') {
  if (!AC || !S.sound) return; const o = AC.createOscillator(), g = AC.createGain(), T = AC.currentTime + at; o.type = type; o.frequency.value = f; vol *= calm() ? .45 : 1;
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + len); o.connect(g).connect(AC.destination); o.start(T); o.stop(T + len + .05);
}
const FX = {
  star: () => { tone(1319, 0, .16, .07); tone(1976, .05, .22, .05); }, ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .4, .1, 'triangle')),
  bad: () => { tone(294, 0, .3, .1, 'triangle'); tone(247, .14, .42, .1, 'triangle'); }, hop: () => { tone(330, 0, .12, .07); tone(494, .05, .16, .06); }, bonk: () => { tone(120, 0, .22, .22, 'triangle'); tone(82, .03, .25, .2); },
  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .11, .6, .1, 'triangle')),
};
const synth = window.speechSynthesis; let voices = [];
const loadV = () => { try { voices = synth ? synth.getVoices() : []; } catch (e) {} }; loadV(); if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', loadV);
const canHear = () => !!synth && S.sound && voices.some(v => /^en/i.test(v.lang));
const canRead = () => voices.some(v => v.lang.slice(0, 2).replace('iw', 'he') === S.lang);
function say(list) { // [[text, 'en-US'], ...]
  if (!synth || !S.sound) return; try { synth.cancel(); for (const [text, lang] of list) { const c = lang.slice(0, 2), v = voices.filter(v => v.lang.slice(0, 2).replace('iw', 'he') === c); if (!v.length && c !== 'en') continue; const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.voice = v.find(x => /natural|google|samantha/i.test(x.name) && (c !== 'en' || /US/.test(x.lang))) || v.find(x => x.lang.replace('_', '-') === lang) || v[0] || null; u.rate = sp('slow') ? .7 : level() === 1 ? .8 : .9; synth.speak(u); } } catch (e) {}
}
const en = w => [w, 'en-US'], mine = w => [w, LANGS[L()].voice], voiceOf = q => q.m === 'mul' ? mine : en; // multiplication is read in the player's own language

// ---- phone and PC extras
const buzz = p => { if (!calm() && LOW && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch (e) {} };
const full = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}); };
let lock = null; const awake = on => { // the screen stays lit during a run
  if (!on) { if (lock) lock.release().catch(() => {}); lock = null; } else if (navigator.wakeLock && !document.hidden && !(lock && !lock.released)) navigator.wakeLock.request('screen').then(l => { if (st.mode === 'run') lock = l; else l.release(); }, () => {});
};

// ---- questions
// S.words[id] = [right answers in a row, mistakes to revisit, runs it was right in, modes it was right in, known 0/1]
// "Known" is decided when an answer is given and then stored, so changing the practice modes later never removes it.
// A word needs two modes, or fewer when only one of the chosen modes can ask it on this device.
const WORD_MODES = { pic: w => !!w.pic, tr: () => true, en: () => true, hear: () => canHear(), spell: w => w.id.length > 2 };
const modesNeeded = w => Math.max(1, Math.min(2, S.modes.filter(m => WORD_MODES[m] && WORD_MODES[m](w)).length));
const isMul = id => id.startsWith('x ');
const earned = id => { if (isMul(id)) { const s = S.words[id]; return s[0] >= 3 && s[2].length >= 2; } const w = WORDS.find(x => x.id === id), s = S.words[id]; return !!w && s[0] >= 3 && s[2].length >= 2 && s[3].length >= modesNeeded(w); };
const known = id => { const s = S.words[id]; return !!s && !!s[4]; };
for (const id in S.words) { const s = S.words[id]; if (s.length < 5) s[4] = s[0] >= 3 && s[2].length >= 2 && s[3].length >= 2 ? 1 : 0; }
function pool() {
  const lv = level(), inT = WORDS.filter(w => S.topics.includes(w.topic)); let p = inT.filter(w => w.level <= lv && w.level >= lv - 1); if (p.length < 6) p = inT.filter(w => w.level <= lv); return p;
}
const weight = w => { const s = S.words[w.id] || [0, 0]; return (s[1] > 0 ? 4 : s[0] >= 3 ? .35 : s[0] ? 1.3 : 1) * (w.level === level() ? 1.6 : 1); };
function weighted(a) { let r = Math.random() * a.reduce((s, w) => s + weight(w), 0); for (const w of a) if ((r -= weight(w)) <= 0) return w; return a[a.length - 1]; }
function near(w, list, text) { // wrong answers: same topic first, never the same text
  const seen = new Set([text(w)]), out = []; for (const c of [...shuffle(list.filter(x => x.topic === w.topic && x !== w)), ...shuffle(WORDS.filter(x => x.topic === w.topic && x !== w && x.level <= level())), ...shuffle(WORDS.filter(x => x.level <= Math.max(2, level()) && x.topic !== w.topic))]) { const k = text(c); if (k && !seen.has(k)) { seen.add(k); out.push(k); if (out.length === 2) break; } } return out;
}
const ALSO_RIGHT = ['grey']; // other correct spellings of our words: never offered as a mistake
// Phonics: opening sound, then short words one sound apart, then sh/ch/th.
// A stage opens after 6 right answers in the one before it.
function phonQ(run) {
  const ear = canHear(), top = (S.phon[1] || 0) < 6 ? 1 : (S.phon[2] || 0) < 6 ? 2 : 3, stage = Math.random() < .65 ? top : 1 + Math.floor(Math.random() * top);
  const choose = list => { const ok = list.filter(w => ear || PH_PIC[w]), f = ok.filter(w => !run.recent.includes('ph ' + w)); return pick(f.length ? f : ok); };
  let w, main = '', right, wrong;
  if (stage === 1) { w = choose(PH_START); right = w[0]; main = '_' + w.slice(1); const letters = [...new Set(PH_START.map(x => x[0]))]; wrong = shuffle(letters.filter(c => c !== right && !(PH_CLASH[right] || '').includes(c))).slice(0, 2); }
  if (stage === 2) { w = choose(PH_CVC.flat()); right = w; wrong = pick(PH_CVC.filter(s => s.includes(w))).filter(x => x !== w); }
  if (stage === 3) { w = choose(PH_DI); right = w.match(/sh|ch|th/)[0]; main = w.replace(right, '__'); wrong = ['sh', 'ch', 'th'].filter(x => x !== right); }
  return { m: 'phon', stage, id: 'ph ' + w, title: 'q_ph' + stage, main, pic: PH_PIC[w] || '', right, wrong, say: w, sol: w };
}
// Multiplication: 7 × 8 and 8 × 7 count as the same fact, "x 7.8".
const factId = (a, b) => `x ${Math.min(a, b)}.${Math.max(a, b)}`, factText = id => { const v = id.slice(2).split('.'); return `${v.join(' × ')} = ${v.reduce((p, n) => p * n, 1)}`; };
function mulQ(run) {
  const choose = list => { const fresh = list.filter(f => !run.recent.includes(f.id)); return weighted(fresh.length ? fresh : list); }, fact = (a, b) => ({ id: factId(a, b), level: level(), a, b });
  let way = pick(S.ways); const tens = way === 'tens' ? 10 : 1, facts = S.tables.flatMap(a => TABLES.slice(0, 10).map(b => fact(a, b * tens))), worded = facts.filter(f => f.a > 1 && f.b > 1), x = t('times');
  // Two wrong numbers near the right one; "more" is used when those are not positive or repeat.
  const beside = (right, list, step) => { const out = []; for (const n of [...shuffle(list), right + step * 2, right + step * 3, right + step * 4]) if (n > 0 && n !== right && !out.includes(n) && out.length < 2) out.push(n); return out.map(String); };
  if (way === 'word' && !worded.length) way = 'x';
  const q = (title, main, right, wrong, say, sol, more = {}) => ({ m: 'mul', way, title, main, right: String(right), wrong, say, sol, load: 3, ...more });
  if (way === 'sq') { // with only a few tables chosen, the squares of 1-10 join in so it does not repeat
    const ns = S.tables.length < 5 ? [...new Set([...S.tables, ...TABLES.slice(0, 10)])] : S.tables, { id, a } = choose(ns.map(n => fact(n, n))), p = a * a;
    return q('q_mul', `${a}² = ?`, p, beside(p, [(a - 1) ** 2, (a + 1) ** 2, a * 2, p + a], a), `${a} ${x} ${a}`, `${a}² = ${a} × ${a} = ${p}`, { id, after: `${a} ${x} ${a}, ${p}` });
  }
  if (way === 'tri') {
    const top = Math.max(...S.tables) > 12 ? 4 : 5, list = []; for (const a of S.tables) for (let b = 2; b <= top; b++) for (let c = b; c <= top; c++) list.push({ id: 'x ' + [a, b, c].sort((m, n) => m - n).join('.'), level: level(), v: [a, b, c] });
    const { id, v } = choose(list), [a, b, c] = shuffle(v), p = a * b * c; return q('q_mul', `${a} × ${b} × ${c} = ?`, p, beside(p, [p - a * b, p + a * b, p - b * c, p + b * c], a * b), `${a} ${x} ${b} ${x} ${c}`, `${a} × ${b} × ${c} = ${p}`, { id, load: 5, after: `${a} ${x} ${b} ${x} ${c}, ${p}` });
  }
  const f = choose(way === 'word' ? worded : facts), flip = Math.random() < .5, A = f.a, B = f.b, p = A * B, [a, b] = flip ? [B, A] : [A, B];
  const id = factId(A, B), sol = `${a} × ${b} = ${p}`, after = `${a} ${x} ${b}, ${p}`, round = A >= 25, near = beside(p, round ? [p - A * tens, p + A * tens] : [p - A * tens, p + A * tens, p - B, p + B], A * tens), other = () => beside(f.b, [f.b - 1, f.b + 1, f.b - 2, f.b + 2], 1);
  if (way === 'gap') return q('q_gap', flip ? `? × ${A} = ${p}` : `${A} × ? = ${p}`, B, other(), `${A} ${x} ${t('gapSay', p)}`, sol, { id, after });
  if (way === 'div') return q('q_mul', `${p} ÷ ${A} = ?`, B, other(), `${p} ${t('over_')} ${A}`, `${p} ÷ ${A} = ${B}`, { id, after: `${p} ${t('over_')} ${A}, ${B}` });
  if (way === 'rev') { const wrong = shuffle([[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]).filter(([m, n]) => m > 0 && n > 0 && m * n !== p).slice(0, 2).map(([m, n]) => `${m} × ${n}`); return q('q_rev', `${p} = ?`, `${a} × ${b}`, wrong, String(p), sol, { id, after, load: 5 }); }
  if (way === 'cmp') { const k = Math.random() < .34 ? p : +pick(near), s = p > k ? '>' : p < k ? '<' : '='; return q('q_cmp', `${a} × ${b} □ ${k}`, s, ['>', '<', '='].filter(c => c !== s), `${a} ${x} ${b}. ${k}`, s === '=' ? sol : `${sol} ${s} ${k}`, { id, after, load: 5 }); }
  if (way === 'word') { const main = t('word' + (1 + Math.floor(Math.random() * 3))).replace('{a}', a).replace('{b}', b); return q('w_word', main, p, near, main, sol, { id, after, own: true, long: true, load: main.split(' ').length * .7 }); }
  return q('q_mul', `${a} × ${b} = ?`, p, near, `${a} ${x} ${b}`, sol, { id, after }); // x and tens
}
function makeQ(run) {
  const again = run.retry.length && run.retry[0].at <= run.n ? run.retry.shift().q : null, n = sp('two') ? 2 : 3; let q;
  if (again) q = { ...again, again: true }; else if (S.subject === 'mul' || (S.subject === 'both' && Math.random() < .5)) q = mulQ(run); else {
    let ms = S.modes.filter(m => (m !== 'hear' || canHear()) && (m !== 'read' || level() > 1)); if (!ms.length) ms = [S.grade < 2 ? 'pic' : 'tr'];
    const P = pool(), fresh = P.filter(w => !run.recent.includes(w.id)), src = fresh.length > 3 ? fresh : P; let m = pick(ms), i = L(), w = weighted(src);
    if (m === 'pic') { const pics = src.filter(x => x.pic); if (pics.length < 1) m = 'tr'; else w = weighted(pics); }
    if (m === 'spell') { const long = src.filter(x => x.id.length > 2); if (long.length) w = weighted(long); }
    if (m === 'pic') q = { m, id: w.id, main: w.id, right: w.pic, wrong: near(w, P, x => x.pic), say: w.id, sol: `${w.id} = ${w.tr[i]}` };
    if (m === 'tr') q = { m, id: w.id, main: w.id, right: w.tr[i], wrong: near(w, P, x => x.tr[i]), say: w.id, sol: `${w.id} = ${w.tr[i]}` };
    if (m === 'en') q = { m, id: w.id, main: w.tr[i], own: true, right: w.id, wrong: near(w, P, x => x.tr[i] === w.tr[i] ? '' : x.id), after: w.id, sol: `${w.id} = ${w.tr[i]}` };
    if (m === 'hear') q = { m, id: w.id, main: '', right: w.id, wrong: near(w, P, x => x.id), say: w.id, sol: `${w.id} = ${w.tr[i]}` };
    if (m === 'spell') { const k = 1 + Math.floor(Math.random() * (w.id.length - 1)), c = w.id[k], set = 'aeiou'.includes(c) ? 'aeiou' : 'bcdfghklmnprstvwy'; q = { m, id: w.id, main: w.id.slice(0, k) + '_' + w.id.slice(k + 1), note: w.tr[i], right: c, wrong: shuffle([...set].filter(x => x !== c && !ALSO_RIGHT.includes(w.id.slice(0, k) + x + w.id.slice(k + 1)))).slice(0, 2), after: w.id, sol: `${w.id} = ${w.tr[i]}` }; }
    if (m === 'abc') { let c; do c = String.fromCharCode(97 + Math.floor(Math.random() * 26)); while (run.recent.includes('abc ' + c)); const look = { b: 'dp', d: 'bq', p: 'qb', q: 'pg', m: 'nw', n: 'mh', u: 'vn', v: 'uw', i: 'lj', l: 'it', g: 'qj', a: 'eo', e: 'ac' }[c]; q = { m, id: 'abc ' + c, main: c.toUpperCase(), right: c, wrong: look ? [...look] : shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(x => x !== c)).slice(0, 2), say: c, sol: `${c.toUpperCase()} ${c}` }; }
    if (m === 'sent') { const lv = level(), b = SENTENCES[lv > 1 && Math.random() < .3 ? lv - 2 : lv - 1], s = pick(b.filter(x => !run.recent.includes(x.q)).concat(b.length ? [] : b)) || pick(b); const full = s.q.replace('___', s.a[0]); q = { m, id: s.q, main: s.q, long: true, right: s.a[0], wrong: s.a.slice(1), after: full, sol: full }; }
    if (m === 'phon') q = phonQ(run);
    if (m === 'read') {
      const lv = level(), all = READ_ITEMS.filter(x => x.level === lv || (x.level === lv - 1 && Math.random() < .2)), left = all.filter(x => !run.read.includes(x.id.slice(0, x.id.lastIndexOf('.')))), it = pick(left.length ? left : all);
      run.read.push(it.id.slice(0, it.id.lastIndexOf('.'))); q = { m, id: it.id, text: it.text, main: it.q, long: true, right: it.a[0], wrong: it.a.slice(1), say: `${it.text} ${it.q}`, after: it.a[0], sol: it.a[0] };
    }
  }
  run.recent.push(q.id); if (run.recent.length > 7) run.recent.shift();
  q.opts = shuffle([q.right, ...shuffle(q.wrong).slice(0, n - 1)]); return q;
}

// ---- 3D setup
let R, scene, cam, W, hero, spin = 0, heroKey = '';
const loadP = p => $('loadP').style.setProperty('--p', p + '%'), tick = () => new Promise(r => setTimeout(r, 30));
const st = { mode: 'menu', dist: 0, speed: 0, x: 0, y: 0, vy: 0, lean: 0, tab: 'me', paused: false, camX: 0 };
let run = null, dpr = Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2);
function refreshHero() {
  const k = JSON.stringify(['hero', 'shirt', 'hat', 'glasses', 'back'].map(x => S[x])); if (k === heroKey) return; heroKey = k;
  const old = hero; hero = buildHero(S); hero.userData.setEnv(W.envI); scene.add(hero);
  if (old) { const drop = () => { scene.remove(old); old.userData.dispose(); }; hero.userData.ready.then(drop, drop); } // the old one stays until the new one can be seen
}
function layout() {
  const w = innerWidth, h = innerHeight; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; const menu = st.mode === 'menu', small = sheet();
  cam.fov = menu ? 32 : w / h < .8 ? 70 : 55;
  if (menu) { const pw = Math.min(480, w * .5) / 2; cam.setViewOffset(w, h, small ? 0 : (LANGS[L()].rtl ? pw : -pw), small ? h * .3 : 0, w, h); } else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}

// ---- menu
const opt = (act, v, label, on, extra = '') => `<button class="o" data-a="${act}" data-v="${v}" aria-pressed="${!!on}" ${extra}>${label}</button>`;
const row = (h, inner) => `<div class="row"><h3>${h}</h3><div class="opts">${inner}</div></div>`;
const sw = (act, arr, cur) => arr.map((c, i) => `<button class="sw" data-a="${act}" data-v="${i}" aria-pressed="${i === cur}" aria-label="${i + 1}" style="background:${c}"></button>`).join('');
const sheet = () => innerWidth < 720 && innerHeight >= innerWidth; // the menu is a sheet at the bottom of an upright phone
document.documentElement.style.setProperty('--faces', `url(${FACES.src})`);
const tile = k => { const i = FACES.order.indexOf(k); return i < 0 ? `<i class="no">${ic('<circle cx="12" cy="12" r="9"/><path d="M5.600 5.600l12.800 12.800"/>')}</i>` : `<i style="--at:${i % 5 * 25}% ${Math.floor(i / 5) * 100 / 3}%"></i>`; };
const tiles = (h, inner, n = 4) => `<div class="row"><h3>${h}</h3><div class="tiles" style="--n:${n}">${inner}</div></div>`;
const heroName = h => /2$/.test(h) ? t(h.slice(0, -1)) + ' 2' : t(h) + (h === 'girl' || h === 'boy' ? ' 1' : '');
const TABS = {
  me: () => `<div class="row"><label for="name">${t('name')}</label><input type="text" id="name" maxlength="14" autocomplete="off" placeholder="${t('namePh')}" value="${esc(S.name)}"></div>`
    + tiles(t('pick'), HEROES.map(h => `<button class="o tile" data-a="hero" data-v="${h}" aria-pressed="${S.hero === h}">${tile(h)}${heroName(h)}</button>`).join(''))
    + (isChild(S.hero) ? row(t('shirt'), sw('shirt', SHIRTS, S.shirt)) : ''),
  learn: () => `<div class="pair"><div class="row"><label for="grade">${t('grade')}</label><select id="grade">${Array.from({ length: 14 }, (_, g) => `<option value="${g}" ${g === S.grade ? 'selected' : ''}>${gradeName(g)}</option>`).join('')}</select></div>
    <div class="row"><label for="age">${t('age')}</label><select id="age">${Array.from({ length: 16 }, (_, i) => i + 4).map(a => `<option value="${a}" ${a === S.age ? 'selected' : ''}>${a === 19 ? '19+' : a}</option>`).join('')}</select></div></div>`
    + row(t('kind'), opt('special', 0, t('regular'), !S.special) + opt('special', 1, t('special'), S.special))
    + (S.special ? `<div class="sp"><p style="margin:0 0 6px">${t('spNote')}</p>${SP.map(k => `<button class="ck" role="switch" data-a="sp" data-v="${k}" aria-checked="${S.sp[k]}"><b></b>${t(k)}</button>`).join('')}</div>` : '')
    + row(t('subject'), SUBJECTS.map(k => opt('subject', k, t('s_' + k), S.subject === k)).join(''))
    + (S.subject === 'en' ? '' : row(t('tables'), opt('table', 'all', t('all'), S.tables.length === TABLES.length) + TABLES.map(n => opt('table', n, n, S.tables.includes(n))).join('')) + row(t('ways'), opt('way', 'all', t('all'), S.ways.length === Object.keys(WAYS).length) + Object.keys(WAYS).map(k => opt('way', k, WAYS[k] ? `<span dir="ltr">${WAYS[k]}</span>` : t('w_word'), S.ways.includes(k))).join('')))
    + (S.subject === 'mul' ? '' : row(t('level'), [0, 1, 2, 3, 4].map(l => opt('level', l, l ? t('lv' + l) : t('auto'), S.level === l)).join(''))
    + row(t('how'), MODES.map(m => m === 'read' && level() < 2 ? opt('mode', m, t('m_read'), false, 'disabled aria-describedby="readLater"') : opt('mode', m, t('m_' + m), S.modes.includes(m))).join('') + (level() < 2 ? `<p id="readLater" style="margin:2px 0 0;width:100%">${t('readLater')}</p>` : ''))
    + row(t('topics'), opt('topic', 'all', t('all'), S.topics.length === TOPICS.length) + TOPICS.map(k => opt('topic', k, t(k), S.topics.includes(k))).join('')))
    + row(t('pace'), [1, 2, 3].map(p => opt('pace', p, t('p' + p), S.pace === p)).join('')) + row(t('place'), Object.keys(THEMES).filter(k => !THEMES[k].place).map(k => opt('place', k, t(k), S.place === k)).join(''))
    + tiles(t('world'), Object.keys(PLACES).map(k => `<button class="o tile view" data-a="place" data-v="${k}" aria-pressed="${S.place === k}"><i style="background-image:url(data:image/webp;base64,${PLACES[k].pic})"></i>${t(k)}</button>`).join(''), 3),
  wear: () => Object.keys(WEAR).map(slot => tiles(t(slot), WEAR[slot].map(k => { const own = k === 'none' || S.owned.includes(k); return `<button class="o tile ${own ? '' : 'lock'}" data-a="wear" data-slot="${slot}" data-v="${k}" aria-pressed="${S[slot] === k}">${tile(k)}${t(k)}${own ? '' : `<small>${I.star}${PRICE[k]}</small>`}</button>`; }).join(''), Math.max(4, WEAR[slot].length))).join('') + row(t('shirt'), sw('shirt', SHIRTS, S.shirt)),
};
function drawMenu(keep) {
  const lang = LANGS[L()], y = keep && $('body') ? $('body').scrollTop : 0, f = document.activeElement, fk = f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : f && f.id && f !== document.body ? '#' + f.id : '';
  document.documentElement.lang = lang.id; document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr'; document.title = t('title');
  $('menu').innerHTML = `<header><div class="top"><h1>${t('title')}</h1><select id="lang" aria-label="${t('lang')}">${LANGS.map(l => `<option value="${l.id}" ${l.id === S.lang ? 'selected' : ''}>${l.name}</option>`).join('')}</select></div>
    <div class="stat"><span class="pill">${I.star}${S.stars}</span><button class="pill" data-a="board">${I.bars}<span class="lbl">${t('board')}</span></button><button class="pill" data-a="sound" aria-label="${t('sound')}" aria-pressed="${S.sound}">${S.sound ? I.snd : I.mute}</button>${document.fullscreenEnabled ? `<button class="pill" data-a="full" aria-label="${t('full')}" title="${t('full')}">${I.full}</button>` : ''}</div>
    <div class="tabs" role="tablist">${[['me', 'tabMe'], ['learn', 'tabLearn'], ['wear', 'tabWear']].map(([k, l]) => `<button role="tab" data-a="tab" data-v="${k}" aria-selected="${st.tab === k}">${t(l)}</button>`).join('')}</div></header>
    <div id="body">${TABS[st.tab]()}</div><footer><button class="go" data-a="play">${t('play')}${I.play}</button></footer>`;
  $('body').scrollTop = y; if (fk) { const e = $('menu').querySelector(fk); if (e) e.focus({ preventScroll: true }); }
  $('tag').textContent = S.name; $('tag').hidden = !S.name || st.mode !== 'menu';
}
let toastT; const toast = s => { $('toast').className = ''; $('toast').textContent = s; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2200); };
const toggle = (arr, v) => { const i = arr.indexOf(v); if (i < 0) arr.push(v); else if (arr.length > 1) arr.splice(i, 1); };
const ACT = {
  tab: v => { st.tab = v; drawMenu(); return 1; }, hero: v => { S.hero = v; }, shirt: v => S.shirt = +v,
  special: v => S.special = v === '1', sp: v => S.sp[v] = !S.sp[v], level: v => S.level = +v, mode: v => { toggle(S.modes, v); if (level() < 2 && S.modes.every(m => m === 'read')) S.modes.push(v); }, pace: v => S.pace = +v, place: v => { S.place = v; W.setTheme(v); },
  subject: v => S.subject = v, way: v => { const all = Object.keys(WAYS); if (v === 'all') S.ways = S.ways.length === all.length ? ['x'] : all; else toggle(S.ways, v); }, table: v => { if (v === 'all') S.tables = S.tables.length === TABLES.length ? tablesFor(S.grade) : [...TABLES]; else toggle(S.tables, +v); },
  topic: v => { if (v === 'all') S.topics = S.topics.length === TOPICS.length ? ['animals'] : [...TOPICS]; else toggle(S.topics, v); }, sound: () => { S.sound = !S.sound; if (!S.sound && synth) synth.cancel(); },
  wear: (v, b) => { if (v !== 'none' && !S.owned.includes(v)) { if (S.stars < PRICE[v]) { toast(t('more', PRICE[v] - S.stars)); return 1; } S.stars -= PRICE[v]; S.owned.push(v); FX.ok(); } S[b.dataset.slot] = v; },
  board: () => { board(); return 1; }, play: () => { S.helped ? startRun() : help(); return 1; }, close: () => { closeDlg(); return 1; }, got: () => { S.helped = true; save(); closeDlg(); startRun(); return 1; },
  say: (v, b) => { say([b.dataset.own ? mine(v) : en(v)]); return 1; }, again: () => { closeDlg(); startRun(); return 1; }, resume: () => { closeDlg(); countIn(); return 1; }, full: () => { full(); return 1; }, mute: () => { ACT.sound(); save(); pauseDlg(); return 1; }, quit: () => { closeDlg(); toMenu(); return 1; }, pause: () => { pause(); return 1; }, lane: v => { choose(+v); return 1; }, hear: () => { speakQ(); return 1; },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; audio(); const a = ACT[b.dataset.a]; if (a(b.dataset.v, b) !== 1) after(); });
function after() { save(); refreshHero(); drawMenu(true); }
document.addEventListener('change', e => { const v = e.target.value; if (e.target.id === 'lang') { S.lang = v; after(); layout(); } if (e.target.id === 'grade') { S.grade = +v; S.age = Math.min(19, S.grade === 13 ? 19 : S.grade + 5); S.modes = modesFor(S.grade); S.tables = tablesFor(S.grade); after(); } if (e.target.id === 'age') { S.age = +v; after(); } });
document.addEventListener('input', e => { if (e.target.id === 'name') { S.name = e.target.value.trimStart(); $('tag').textContent = S.name; $('tag').hidden = !S.name.trim(); hero.userData.setName(S.name.trim()); save(); } });

// ---- dialogs
let back = null;
const openDlg = html => { back = document.activeElement; $('dlg').innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; $('dlg').hidden = false; const b = $('dlg').querySelector('.go'); if (b) b.focus({ preventScroll: true }); };
const closeDlg = () => { $('dlg').hidden = true; $('dlg').innerHTML = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); };
const go = (a, l, alt) => `<button class="go ${alt ? 'alt' : ''}" data-a="${a}">${l}</button>`;
const help = () => openDlg(`<div class="how"><span>${I.lr}</span>${t('help1')}</div><div class="how"><span>${I.up}</span>${t('help2')}</div><div class="how"><span class="sign">dog</span>${t('help3')}</div>${go('got', t('got'))}`);
const wordRow = id => { if (isMul(id)) { const s = factText(id); return `<button class="w" data-a="say" data-own="1" data-v="${s.replace(/×/g, t('times')).replace(' =', ',')}">${I.snd}<b dir="ltr">${s}</b><span></span></button>`; } const w = WORDS.find(x => x.id === id), r = READ_ITEMS.find(x => x.id === id), s = r ? { q: r.q + ' ___', a: r.a } : id.startsWith('abc ') ? id[4] : id.startsWith('ph ') ? id.slice(3) : w ? w.id : (SENTENCES.flat().find(x => x.q === id) || { q: id, a: [''] }), text = typeof s === 'string' ? s : s.q.replace('___', s.a[0]); return `<button class="w" data-a="say" data-v="${esc(text)}">${I.snd}<b>${esc(text)}</b><span>${w ? w.tr[L()] : ''}</span></button>`; };
function board() {
  const bad = Object.keys(S.words).filter(k => S.words[k][1] > 0 && (S.subject === 'both' || isMul(k) === (S.subject === 'mul'))).slice(0, 12), lv = level();
  const bar = (name, n, all) => `<div class="prog"><span>${name}</span><i style="--p:${n / all * 100}%"></i><em>${n}/${all}</em></div>`, note = k => `<p style="margin:0 0 12px;color:var(--soft)">${t(k)}</p>`;
  const mul = S.subject === 'en' ? '' : note('mulNote') + [...S.tables].sort((a, b) => a - b).map(a => bar(`<span dir="ltr">× ${a}</span>`, TABLES.slice(0, 10).filter(b => known(factId(a, b))).length, 10)).join('');
  openDlg(`<h2>${t('board')}</h2>${mul}${S.subject === 'mul' ? '' : (mul ? '<br>' : '') + note('boardNote') + TOPICS.map(k => { const ws = WORDS.filter(w => w.topic === k && w.level <= lv), n = ws.filter(w => known(w.id)).length; return bar(t(k), n, ws.length); }).join('')}
    <h3 style="margin-top:18px">${t('tricky')}</h3>${bad.length ? bad.map(wordRow).join('') : `<p style="margin:0">${t('noTricky')}</p>`}${go('close', t('close'), 1)}<p dir="ltr" style="margin:14px 0 0;font-size:12px;color:var(--soft);text-align:center">3D models by Feral Motion (feralmotion.itch.io) · Microsoft Rocketbox, MIT © Microsoft · Scenery: Poly Haven · Backpack: Google Scanned Objects, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a>, © 2020 Google LLC, reduced in size</p>`);
}
const pauseDlg = () => openDlg(`<h2>${t('pause')}</h2>${go('resume', t('resume'))}${go('mute', (S.sound ? I.snd : I.mute) + t('sound'), 1)}${go('quit', t('quit'), 1)}`);
let counting = 0; const stopCount = () => { clearTimeout(counting); counting = 0; $('count').hidden = true; };
function pause() { if (st.mode !== 'run' || (st.paused && !counting) || !run || run.over) return; stopCount(); st.paused = true; if (synth) synth.cancel(); pauseDlg(); }
function countIn(n = 3) { if (!n) { stopCount(); st.paused = false; return; } $('count').textContent = n; $('count').hidden = false; counting = setTimeout(() => countIn(n - 1), 520); } // time to find the runner again
// Android's back button pauses a run first, and leaves it on the second press.
addEventListener('popstate', () => { if (st.mode !== 'run') return; if (run.over || (st.paused && !counting)) { closeDlg(); toMenu(); } else { pause(); history.pushState({ run: 1 }, ''); } });

// ---- run
const lanes = () => sp('two') ? [-1.55, 1.55] : [-2.3, 0, 2.3];
function startRun() {
  audio(); if (synth) synth.getVoices(); if (!history.state || !history.state.run) try { history.pushState({ run: 1 }, ''); } catch (e) {} stopCount(); st.mode = 'run'; st.paused = false; awake(true); Object.assign(st, { x: 0, y: 0, vy: 0, camX: 0 });
  let v = sp('slow') ? 5.5 : [7.5, 10, 13][S.pace - 1]; if (S.age < 8) v *= .85; if (S.age > 13) v *= 1.1;
  run = { v, n: 0, total: S.special ? 10 : 20, right: 0, hearts: 3, streak: 0, stars: 0, start: st.dist, lane: sp('two') ? 0 : 1, q: null, wait: 1.1, retry: [], recent: [], missed: [], read: [], start0: Date.now(), gap: GATE, stumble: 0, picked: false, over: false, items: [] };
  W.setLanes(lanes()); W.gate.visible = false; W.stars.concat(W.logs).forEach(o => o.visible = false); if (S.special) st.x = lanes()[run.lane];
  $('menu').hidden = true; $('tag').hidden = true; $('hud').hidden = false; document.body.classList.toggle('wide', !!sp('wide')); $('q').hidden = true; $('ans').innerHTML = ''; layout(); hudBar();
}
function toMenu() { stopCount(); awake(false); st.mode = 'menu'; st.paused = false; run = null; spin = 0; document.body.classList.remove('reading'); if (synth) synth.cancel(); W.gate.visible = false; W.stars.concat(W.logs).forEach(o => o.visible = false); $('hud').hidden = true; $('menu').hidden = false; document.body.classList.remove('wide'); drawMenu(); layout(); }
function hudBar() {
  $('hudL').innerHTML = `<button class="chip" data-a="pause" aria-label="${t('pause')}">${I.pause}</button>${sp('nolose') ? '' : `<span class="chip">${[0, 1, 2].map(i => ic(I.heart, 'f heart ' + (i < run.hearts ? '' : 'off'))).join('')}</span>`}`;
  $('hudR').innerHTML = `<span class="chip">${run.n}/${run.total}</span><span class="chip">${I.star}${run.stars}</span>`;
}
const GATE = 50; // metres to the gate for a short question
function ask() {
  const q = run.q = makeQ(run), rd = q.m === 'read'; run.n++; run.picked = false; run.locked = false; run.rise = 0; run.gap = rd ? 26 : gateGap(q); run.qAt = st.dist + run.gap; W.gate.visible = true; q.signs = rd ? ['A', 'B', 'C'].slice(0, q.opts.length) : q.opts; q.signs.forEach((o, i) => W.drawSign(i, o));
  const spk = q.say && S.sound && synth && (q.m !== 'mul' || canRead()) ? `<button data-a="hear" aria-label="${t('hear')}">${I.snd}</button>` : '';
  document.body.classList.toggle('reading', rd); $('q').className = ''; $('q').hidden = false; $('q').scrollTop = 0;
  $('q').innerHTML = `<div class="t">${t(q.title || 'q_' + q.m)}</div>${rd ? `<p class="txt" dir="ltr">${esc(q.text)}</p>` : ''}<div class="m ${q.long ? 's' : ''}">${spk}${q.pic ? show(q.pic) : ''}${q.main ? `<span dir="${q.own ? 'auto' : 'ltr'}">${esc(q.main)}</span>` : ''}</div>${q.note ? `<div class="n">${esc(q.note)}</div>` : ''}`;
  $('ans').innerHTML = q.opts.map((o, i) => `<button data-a="lane" data-v="${i}" class="${q.m === 'pic' ? 'pic' : ''} ${i === run.lane && !rd ? 'on' : ''}" dir="${q.m === 'mul' ? 'ltr' : 'auto'}"><kbd aria-hidden="true">${i + 1}</kbd>${rd ? `<b>${q.signs[i]}</b>` : ''}${show(o)}</button>`).join('');
  hudBar(); speakQ(true); place();
}
const show = o => o[0] === '#' ? `<i class="blot" style="background:${o}"></i>` : `<span>${esc(o)}</span>`; // a colour is shown as a flat patch
// Longer questions get a longer way to the gate: extra time for each word beyond a two-word question.
function gateGap(q) { const words = s => String(s).trim().split(/\s+/).length, n = q.m === 'mul' ? q.load : words(q.main) + (q.note ? words(q.note) : 0) + q.opts.reduce((s, o) => s + words(o) - 1, 0); return Math.max(GATE, run.v * 4.5) + Math.max(0, n - 2) * (level() <= 2 ? .75 : .55) * run.v; }
function speakQ(auto) { const q = run && run.q; if (!q || (auto && (q.m === 'read' || q.m === 'mul') && !sp('read'))) return; const l = []; if (sp('read') && canRead()) l.push(mine(t(q.title || 'q_' + q.m))); if (q.m === 'read') l.push(...q.say.match(/[^.!?]+[.!?]+["']?/g).map(x => en(x.trim()))); else if (q.say) l.push(voiceOf(q)(q.say)); else if (sp('read')) l.push(q.own ? mine(q.main) : en(q.after && q.m === 'spell' ? q.after : q.main.replace(/_+/g, ', blank, '))); if (l.length) say(l); }
function place() { // stars and a log on the way to the gate
  const xs = lanes(), li = Math.floor(Math.random() * xs.length), k = run.gap / 80, s0 = (24 + Math.random() * 8) * k; run.items = []; W.stars.concat(W.logs).forEach(o => o.visible = false); if (run.q.m === 'read') return;
  W.stars.forEach((s, i) => { s.visible = i < 6; if (i < 6) run.items.push({ o: s, x: xs[li], at: st.dist + s0 + i * 2.6, y: .85 }); });
  const n = sp('calm') || sp('slow') || S.age < 6 ? 0 : S.pace === 3 ? 2 : 1; W.logs.forEach((g, i) => { g.visible = i < n; if (i < n) run.items.push({ o: g, log: 1, x: xs[(li + 1 + i) % xs.length], at: st.dist + (30 + i * 17 + Math.random() * 6) * k, y: .25 }); });
}
function choose(i) { if (!run || run.over || st.paused || !run.q || run.locked) return; if (run.q.m === 'read') { if (run.picked) return; document.body.classList.remove('reading'); $('q').querySelector('.txt').remove(); if (synth) synth.cancel(); } run.picked = true; move(i); }
const reading = () => !!run && !!run.q && run.q.m === 'read' && !run.locked; // the runner waits, then the chosen answer is final
function move(i) { const n = lanes().length, was = run.lane; run.lane = clamp(i, 0, n - 1); if (run.lane !== was) buzz(8); [...$('ans').children].forEach((b, k) => b.classList.toggle('on', k === run.lane)); }
function hop() { if (st.mode === 'run' && !(reading() && !run.picked) && !st.paused && !run.over && st.y <= 0) { st.vy = 6.4; st.y = .01; FX.hop(); } }
function answer() {
  const q = run.q, i = lanes().reduce((b, x, k, a) => Math.abs(x - st.x) < Math.abs(a[b] - st.x) ? k : b, 0), ok = q.opts[i] === q.right, s = S.words[q.id] = S.words[q.id] || [0, 0, [], [], 0]; let heart = false; run.locked = true; run.ok = ok;
  q.opts.forEach((o, k) => { if (o === q.right) W.drawSign(k, q.signs[k], 'ok'); else if (k === i) W.drawSign(k, q.signs[k], 'bad'); });
  if (ok) { run.right++; run.streak++; const g = 5 + Math.min(5, run.streak); run.stars += g; s[0]++; s[1] = Math.max(0, s[1] - 1); if (s[2].length < 2 && !s[2].includes(run.start0)) s[2].push(run.start0); if (!s[3].includes(q.m)) s[3].push(q.m); if (earned(q.id)) s[4] = 1; if (q.stage) S.phon[q.stage] = (S.phon[q.stage] || 0) + 1;
    if (q.again && !sp('nolose') && run.hearts < 3) { run.hearts++; heart = true; } FX.ok(); buzz(25); if (!calm()) W.burst(lanes()[i]); }
  else { run.streak = 0; s[0] = 0; s[1] = 2; s[4] = 0; if (!sp('nolose')) run.hearts--; run.retry.push({ at: run.n + 2, q }); if (!run.missed.includes(q.id)) run.missed.push(q.id); FX.bad(); buzz([50, 40, 50]); }
  $('q').className = ok ? 'ok' : 'bad'; $('q').innerHTML = `<div class="t">${t(ok ? 'yes' : 'no')}${heart ? ` ${ic(I.heart, 'f')} +1` : ''}</div><div class="m ${q.long ? 's' : ''}">${q.pic ? show(q.pic) : ''}<span dir="${q.m === 'mul' ? 'ltr' : 'auto'}">${esc(q.sol)}</span></div>`; $('ans').innerHTML = ''; hudBar();
  const w = q.after || q.say; if (w) setTimeout(() => { if (run && run.q === q) say([voiceOf(q)(w)]); }, 420); save();
  run.wait = ok ? 1.3 : 2.4; if (S.special) run.wait += .8; if (q.long) run.wait += 1;
}
let bumps = 0; function bump() { // running into a log costs a heart, except when the class setting says nobody can lose
  const msg = t('log' + (1 + bumps++ % 3)), safe = sp('nolose'); if (!safe) run.hearts--; hudBar(); if (run.hearts <= 0) return finish(msg);
  toast(''); $('toast').className = 'hit'; $('toast').innerHTML = `${esc(msg)}${safe ? '' : ` <span dir="ltr" style="white-space:nowrap">−1 ${ic(I.heart, 'f')}</span>`}`;
}
function finish(why) {
  $('ans').innerHTML = ''; $('toast').hidden = true; if (why) W.gate.visible = false;
  run.over = true; const m = Math.round(st.dist - run.start), won = run.hearts > 0; S.stars += run.stars; S.best = Math.max(S.best, m); save(); if (won) { FX.win(); if (!calm()) W.burst(0); } $('q').hidden = true;
  openDlg(`<h2>${S.name.trim() ? `${esc(S.name.trim())}, ` : ''}${t(won ? 'win' : 'over')}</h2>${why ? `<p style="margin:0 0 12px">${esc(why)}</p>` : ''}<div class="nums"><div><b dir="ltr">${run.right}/${run.n}</b>${t('right')}</div><div><b>${run.stars}</b>${t('stars')}</div><div><b>${m}</b>${t('meters')}</div></div>${run.missed.length ? `<h3>${t('tricky')}</h3>${run.missed.slice(0, 6).map(wordRow).join('')}` : ''}${go('again', t('again'))}${go('quit', t('quit'), 1)}`);
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('dlg').hidden) { const b = $('dlg').querySelector('[data-a=close],[data-a=resume]'); if (b) b.click(); } else pause(); return; }
  if (!/INPUT|SELECT/.test(e.target.tagName || '') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { if (e.code === 'KeyM') { ACT.sound(); save(); if (st.mode === 'menu') drawMenu(true); toast(t('sound') + (S.sound ? ' ✓' : ' ✕')); return; } if (e.code === 'KeyP' && st.mode === 'run') { if (st.paused && !counting) { if ($('dlg').querySelector('[data-a=resume]')) ACT.resume(); } else pause(); return; } }
  if (st.mode !== 'run' || st.paused || !run || run.over) return; const k = e.key.toLowerCase(), c = e.code; if (e.repeat) { if (/^(arrow| )/.test(k)) e.preventDefault(); return; }
  if (reading()) { if (run.picked) return; const d = { arrowup: -1, arrowleft: -1, arrowdown: 1, arrowright: 1 }[k], bs = [...$('ans').children]; if (/^[1-3]$/.test(k) && +k <= bs.length) choose(+k - 1); else if (d) { const i = bs.indexOf(document.activeElement); bs[clamp(i < 0 ? 0 : i + d, 0, bs.length - 1)].focus(); } else return; e.preventDefault(); return; }
  if (k === 'arrowleft' || c === 'KeyA') { run.picked = true; move(run.lane - 1); } else if (k === 'arrowright' || c === 'KeyD') { run.picked = true; move(run.lane + 1); } else if (k === 'arrowup' || c === 'KeyW' || c === 'Space') { run.picked = true; hop(); } else if (/^[1-3]$/.test(k)) choose(+k - 1); else return; e.preventDefault();
});
let px = 0, py = 0, drag = null, held = false, swiped = false;
addEventListener('pointerdown', e => { if (!e.isPrimary) return; held = true; swiped = false; px = e.clientX; py = e.clientY; drag = e.target === $('view') ? px : null; });
addEventListener('pointermove', e => { // a swipe counts while the finger is still moving; keep going to cross two lanes
  if (!e.isPrimary || !held) return; if (drag !== null && st.mode === 'menu') { spin += (e.clientX - drag) * .012; drag = e.clientX; return; }
  if (st.mode !== 'run' || st.paused || !run || run.over || reading()) return; const dx = e.clientX - px, dy = e.clientY - py, far = swiped ? 70 : 26; if (Math.max(Math.abs(dx), Math.abs(dy)) < far) return;
  px = e.clientX; py = e.clientY; swiped = true; run.picked = true; if (Math.abs(dx) > Math.abs(dy)) move(run.lane + Math.sign(dx)); else if (dy < 0) hop();
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = false; drag = null; });
document.addEventListener('click', e => { if (swiped && e.detail && e.target.closest('#ans')) { e.stopPropagation(); e.preventDefault(); } swiped = false; }, true); // a swipe over an answer is not a tap on it
document.addEventListener('contextmenu', e => { if (LOW && !/INPUT/.test(e.target.tagName)) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (st.mode === 'run') awake(true); });
addEventListener('resize', () => { if (R) layout(); });

// ---- frame
let T = 0; const cp = new THREE.Vector3(), cl = new THREE.Vector3(), pv = new THREE.Vector3();
function step(dt) {
  if (st.paused) return; T += dt; let lean = 0, mode = 'idle', vf = 0;
  if (st.mode === 'run') {
    let v = run.over ? 0 : run.v; const gz = run.q ? run.qAt - st.dist : 99;
    if (run.stumble > 0) { run.stumble -= dt; v *= .45; } if (sp('wait') && run.q && !run.picked && !run.locked && gz < 26) v *= clamp((gz - 13) / 13); if (reading() && !run.picked) v = 0;
    st.speed += (v - st.speed) * (1 - Math.exp(-dt * 5)); if (st.speed < .05) st.speed = 0; st.dist += st.speed * dt; vf = st.speed / 10; mode = st.speed > .6 ? 'run' : 'idle';
    const tx = lanes()[run.lane], dx = tx - st.x; st.x += dx * (1 - Math.exp(-dt * 9)); lean = clamp(dx * .14, -.25, .25);
    if (st.y > 0) { st.vy -= 16.5 * dt; st.y = Math.max(0, st.y + st.vy * dt); }
    if (!run.over) {
      if (run.q) { const z = run.qAt - st.dist; W.gate.position.z = -z; run.rise = Math.min(1, run.rise + dt * 2.2); W.gate.position.y = -4.6 * (1 - run.rise) ** 3; if (z < -3.6) W.gate.visible = false; if (!run.locked && z <= 0) answer(); if (run.locked && z < 0) { run.wait -= dt; if (run.wait <= 0) { run.q = null; if (run.hearts <= 0 || run.n >= run.total) finish(); else ask(); } } }
      else { run.wait -= dt; if (run.wait <= 0) ask(); }
      for (const it of run.items) { if (!it.o.visible) continue; const z = it.at - st.dist; it.o.position.set(it.x, it.y + (it.log ? 0 : Math.sin(T * 3 + it.at) * .06), -z); if (!it.log) it.o.rotation.y = T * 2.6 + it.at; const hitX = Math.abs(it.x - st.x) < .85;
        if (!it.log && hitX && Math.abs(z) < .5 && st.y < 1.1) { it.o.visible = false; run.stars++; FX.star(); hudBar(); } if (it.log && !it.hit && hitX && Math.abs(z) < .35 && st.y < .38) { it.hit = 1; run.stumble = .8; FX.bonk(); buzz(70); bump(); if (run.over) break; } if (z < -7) it.o.visible = false; }
    }
  }
  const menu = st.mode === 'menu'; hero.position.set(menu ? 0 : st.x, menu ? 0 : st.y, 0); hero.rotation.y = menu ? spin + hero.userData.turn + Math.sin(T * .5) * .12 : run.over ? spin + hero.userData.turn : Math.PI - lean * 1.4; if (run && run.over) spin = 0;
  hero.userData.animate(T, dt, run && run.over && run.hearts > 0 ? 'win' : mode, vf, st.y, lean, calm()); W.update(dt, st.dist, calm());
  const small = sheet();
  if (menu) { cp.set(0, 1.28, small ? 11 : 4.5); cl.set(0, small ? 1.16 : .96, 0); cam.position.copy(cp); }
  else if (run.over) { cp.set(st.x + .4, 1.5, 4.6); cl.set(st.x, 1, 0); cam.position.lerp(cp, 1 - Math.exp(-dt * 2.5)); }
  else { const tall = innerWidth / innerHeight < .8; st.camX += (st.x * (tall ? .72 : .5) - st.camX) * (1 - Math.exp(-dt * 6)); cp.set(st.camX, tall ? 3.5 : 2.95, tall ? 6.6 : 5.2); cl.set(st.camX * .9, 1.55, -6); cam.position.lerp(cp, 1 - Math.exp(-dt * 7)); }
  cam.lookAt(cl);
  if (menu && !$('tag').hidden) { pv.set(0, hero.userData.nameY + .05, 0).project(cam); $('tag').style.left = (pv.x * .5 + .5) * innerWidth + 'px'; $('tag').style.top = Math.max(44, (-pv.y * .5 + .5) * innerHeight) + 'px'; }
}
let last = 0, slowN = 0, avg = 16;
function frame(now) {
  requestAnimationFrame(frame); const ms = Math.min(200, now - last); last = now; step(Math.min(.05, ms / 1000)); if (st.paused ? slowN % 10 === 0 : !(LOW && st.mode === 'menu' && slowN % 2)) R.render(scene, cam); slowN++; // saves battery while nothing much moves
  if (ms > 150 || st.paused) return; avg += (ms - avg) * .03; if (slowN > 90 && avg > 25) { slowN = 30; avg = 18; if (W.near > .3) W.near -= .35; else if (dpr > .85) { dpr = Math.max(.8, dpr - .2); layout(); } else if (W.grass.count > 700) W.grass.count = Math.floor(W.grass.count * .6); } // keep it smooth on weak devices
}
async function boot() {
  $('loadT').textContent = t('load'); document.documentElement.dir = LANGS[L()].rtl ? 'rtl' : 'ltr'; await tick();
  try { R = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('loadT').textContent = t('nogl'); $('loadP').hidden = $('cheer').hidden = true; return; }
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.38; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(32, 1, .1, 900);
  loadP(25); await tick(); try { await loadPhotos(); } catch (e) {} W = new World(R, scene); loadP(65); await tick(); await W.setTheme(S.place); try { await Promise.race([Promise.all([document.fonts.load('700 40px Rubik', 'אAءЯ'), document.fonts.load('500 16px Rubik', 'אAءЯ')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  refreshHero(); loadP(90); await hero.userData.ready; await tick(); layout(); $('menu').hidden = false; drawMenu(); step(.016); R.render(scene, cam); await new Promise(r => setTimeout(r, 2200 - (performance.now() - CHEER_AT))); $('load').hidden = true; // time to read the sentence
  requestAnimationFrame(frame);
}
boot();
window.TRAIL = { get hero() { return hero; }, get W() { return W; }, get cam() { return cam; }, refreshHero, S, st, get run() { return run; }, step, render: () => R.render(scene, cam), ACT, makeQ, info: () => R.info.render, get avg() { return avg; }, get dpr() { return dpr; } }; // for testing in the console
}
