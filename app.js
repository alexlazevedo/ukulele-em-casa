{
const $ = id => document.getElementById(id), NS = 'ukulele.v1';
let S = { done: {}, songs: {}, lyr: {}, vid: {}, tuning: 'gcea', a4: 440, left: false, rec: {}, tabs: [] };
try { S = { ...S, ...JSON.parse(localStorage.getItem(NS) || '{}') }; } catch {}
if (!TUNINGS[S.tuning]) S.tuning = 'gcea';
const save = () => { try { localStorage.setItem(NS, JSON.stringify(S)); } catch {} };
const open = () => TUNINGS[S.tuning][1];

/* ---------- Som ---------- */
let ctx, out; const bufs = {};
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
function audio() {
  if (!ctx) {
    if (!mic) session('playback');            // no iPhone, toca mesmo com a chave no silencioso
    ctx = new (window.AudioContext || webkitAudioContext)();
    out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
// Corda dedilhada por soma de harmônicos: a afinação é exata, por isso serve de referência.
function tone(midi) {
  const key = midi + '/' + S.a4; if (bufs[key]) return bufs[key];
  const sr = ctx.sampleRate, f = Tuner.freq(midi, S.a4), n = sr * 2.4 | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  for (let h = 1; h <= 9 && f * h < sr / 2.2; h++) {
    const a = Math.abs(Math.sin(Math.PI * h * .27)) / h ** 1.25 * .5, w = 2 * Math.PI * f * h / sr, k = Math.exp(-(1.5 + h * .9) / sr);
    let e = a; for (let i = 0; i < n; i++) { d[i] += e * Math.sin(w * i); e *= k; }
  }
  for (let i = 0; i < 90; i++) d[i] *= i / 90;
  for (let i = 0; i < 2000; i++) d[n - 1 - i] *= i / 2000;
  return bufs[key] = b;
}
const live = new Set();
function play(midi, t, vol = .5, len = 2.4) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tone(midi);
  g.gain.setValueAtTime(vol, t); if (len < 2.4) g.gain.setTargetAtTime(0, t + len, .03);
  s.connect(g).connect(out); s.start(t); s.stop(t + Math.min(2.4, len + .3)); live.add(s); s.onended = () => live.delete(s);
}
function click(t, hi) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hi ? 1700 : 1150;
  g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g).connect(out); o.start(t); o.stop(t + .06); live.add(o); o.onended = () => live.delete(o);
}
function chunk(t) {
  const n = ctx.sampleRate * .05 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = .3; s.buffer = b; s.connect(g).connect(out); s.start(t);
}
const midis = c => c.frets.map((f, i) => open()[i] + f);
function strum(c, t, up, len, vol = 1) { const m = midis(c), o = up ? [3, 2, 1] : [0, 1, 2, 3]; o.forEach((s, i) => play(m[s], t + i * .016, (up ? .24 : .3) * vol, len)); }

/* ---------- Afinador ---------- */
let mic = null, lock = -1, heard = 0, hist = [], okSince = 0, lastSay = 0, deaf = 0, curString = -1; const done = [0, 0, 0, 0];
const nm = m => [PC[m % 12], NOTE_PT[m % 12]];
$('ticks').innerHTML = Array.from({ length: 21 }, (_, i) => {
  const a = (i - 10) * 6 * Math.PI / 180, z = i === 10, r1 = z ? 118 : i % 5 ? 134 : 126, c = z ? '#8bf0a6' : Math.abs(i - 10) < 2 ? '#8bf0a6' : '#5fa7ae';
  return `<line x1="${160 + r1 * Math.sin(a)}" y1="${168 - r1 * Math.cos(a)}" x2="${160 + 148 * Math.sin(a)}" y2="${168 - 148 * Math.cos(a)}" stroke="${c}" stroke-width="${z ? 8 : 4}"/>`;
}).join('') + '<text x="24" y="150" fill="#c9e9ea" font-size="15">frouxa</text><text x="296" y="150" text-anchor="end" fill="#c9e9ea" font-size="15">apertada</text>';
// Tarraxas vistas de frente: 3 e 4 à esquerda, 2 e 1 à direita
const POST = [[56, 178], [50, 84], [150, 84], [144, 178]], NUT = [73, 91, 109, 127];
$('strs').innerHTML = POST.map(([x, y], i) => `<path class="str" d="M${x} ${y}L${NUT[i]} 268V330"/>`).join('');
$('posts').innerHTML = POST.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#d9dee0"/><circle cx="${x}" cy="${y}" r="5" fill="#77868a"/>`).join('');
function pegs() {
  const b = i => { const [a, p] = nm(open()[i]); return `<button data-i="${i}" aria-pressed="${lock === i}" class="${lock === i || curString === i ? 'on ' : ''}${done[i] ? 'done' : ''}"><b>${a}</b><span>${p}</span><span>corda ${4 - i}</span></button>`; };
  $('pl').innerHTML = b(1) + b(0); $('pr').innerHTML = b(2) + b(3);
  [...$('strs').children].forEach((e, i) => e.setAttribute('class', 'str' + (lock === i || curString === i ? ' on' : '') + (done[i] ? ' done' : '')));
  $('auto').setAttribute('aria-pressed', lock < 0); $('auto').hidden = lock < 0;
}
function paint() { // atualiza classes sem recriar os botões, para não perder toque nem foco
  document.querySelectorAll('.pegs button').forEach(b => { const i = +b.dataset.i; b.className = (lock === i || curString === i ? 'on ' : '') + (done[i] ? 'done' : ''); b.setAttribute('aria-pressed', lock === i); });
  [...$('strs').children].forEach((e, i) => e.setAttribute('class', 'str' + (lock === i || curString === i ? ' on' : '') + (done[i] ? ' done' : '')));
  $('auto').hidden = lock < 0;
}
function show(cls, say, sub = '') { $('meter').className = cls; if ($('say').textContent !== say) $('say').textContent = say; $('sub').textContent = sub; }
function idle() {
  const i = lock; $('big').innerHTML = i < 0 ? '–' : `${nm(open()[i])[0]} <small>${nm(open()[i])[1]}</small>`;
  $('needle').style.opacity = .25; $('needle').style.transform = 'rotate(0deg)';
  show('', mic ? (i < 0 ? 'Toque uma corda' : `Toque a corda ${4 - i}`) : (i < 0 ? 'Ligue o microfone e toque uma corda' : 'Compare com o som de referência'),
    done.every(Boolean) ? 'As quatro cordas já foram afinadas. Confira mais uma vez.' : '');
}
function reading(f, now) {
  const last = hist[hist.length - 1];
  if (last && Math.abs(Tuner.cents(f, last)) > 80) hist = [];
  hist.push(f); if (hist.length > 7) hist.shift();
  if (hist.length < 3) return;
  heard = now;
  const med = [...hist].sort((a, b) => a - b)[hist.length >> 1], r = Tuner.match(med, open(), S.a4, lock), c = r.cents, a = Math.abs(c);
  if (lock < 0 && a > 260) { curString = -1; paint(); $('needle').style.opacity = .25; $('big').textContent = '?'; return show('far', 'Nota longe das quatro cordas', 'Escolha a corda no desenho para o afinador guiar você até ela.'); }
  if (curString !== r.i) { curString = r.i; okSince = 0; paint(); }
  const [n, p] = nm(open()[r.i]); $('big').innerHTML = `${n} <small>${p}</small>`;
  $('needle').style.opacity = 1; $('needle').style.transform = `rotate(${Math.max(-50, Math.min(50, c)) * 1.2}deg)`;
  const sub = `Corda ${4 - r.i}, ${med.toFixed(1).replace('.', ',')} Hz, ${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.round(a)} centésimos`;
  if (a <= 5) {
    okSince ||= now; show('ok', 'Afinada', sub);
    if (now - okSince > 500 && !done[r.i]) { done[r.i] = 1; paint(); }
  } else {
    okSince = 0; if (a > 12 && done[r.i]) { done[r.i] = 0; paint(); }
    if (c > 150) show('far', 'Afrouxe bastante antes que a corda arrebente', sub);
    else show(a > 50 ? 'far' : 'off', c < 0 ? (a > 50 ? 'Aperte a corda, falta bastante' : a > 15 ? 'Aperte a corda' : 'Aperte só um pouquinho') : (a > 50 ? 'Afrouxe a corda, passou bastante' : a > 15 ? 'Afrouxe a corda' : 'Afrouxe só um pouquinho'), sub);
  }
}
// Modo criança: avisa qual corda foi tocada, uma vez por toque
let ear = null, SE = null, spec = null, onBeat = null; const BE = new BeatEar();
function listen(now) {
  const n = mic.an2.frequencyBinCount; if (!spec || spec.length !== n) spec = new Float32Array(n);
  mic.an2.getFloatFrequencyData(spec); for (let i = 0; i < n; i++) spec[i] = 10 ** (spec[i] / 20);
  SE ||= new StringEar(open(), S.a4, mic.ctx.sampleRate, mic.an2.fftSize); SE.sens = S.sens || 3;
  for (const i of SE.step(spec, now)) ear(i);
}
function loop() {
  if (!mic) return;
  requestAnimationFrame(loop);
  const now = performance.now();
  if (onBeat) {
    if (now <= deaf) return;
    mic.an.getFloatTimeDomainData(mic.buf); let e = 0; for (const v of mic.buf) e += v * v; mic.level = Math.sqrt(e / mic.buf.length);
    BE.sens = S.sens || 3; if (BE.step(mic.buf, now)) onBeat(now); return;
  }
  if (now - lastSay < 40) return; lastSay = now;
  if (now > deaf) {
    mic.an.getFloatTimeDomainData(mic.buf);
    if (ear) { let e = 0; for (const v of mic.buf) e += v * v; mic.level = Math.sqrt(e / mic.buf.length); return listen(now); }
    const r = Tuner.detect(mic.buf, mic.ctx.sampleRate); if (r.f) return reading(r.f, now);
  }
  if (heard && now - heard > 2200) { heard = 0; hist = []; okSince = 0; curString = -1; paint(); idle(); }
}
async function micOn() {
  $('mic').disabled = true; show('', 'Permita o uso do microfone');
  let stream;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NotAllowedError' };
    session('play-and-record');
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const c = new (window.AudioContext || webkitAudioContext)(); await c.resume();
    const an = c.createAnalyser(), mute = c.createGain(); an.fftSize = 4096; mute.gain.value = 0;
    const src = c.createMediaStreamSource(stream), an2 = c.createAnalyser(); an2.fftSize = c.sampleRate > 32000 ? 8192 : 4096; an2.smoothingTimeConstant = 0;
    src.connect(an); src.connect(an2); an2.connect(mute); an.connect(mute).connect(c.destination);
    SE = null; mic = { ctx: c, an, an2, level: 0, stream, buf: new Float32Array(4096) };
    stream.getAudioTracks()[0].onended = micOff;
    $('mic').textContent = 'Desligar microfone'; idle(); loop();
    try { mic.wake = await navigator.wakeLock?.request('screen'); } catch {}
  } catch (e) {
    stream?.getTracks().forEach(t => t.stop()); session('playback');
    show('far', e.name === 'NotFoundError' ? 'Nenhum microfone encontrado' : 'O microfone não foi liberado',
      e.name === 'NotFoundError' ? 'Toque numa corda do desenho e afine comparando com o som.' : 'Se você abriu pelo app do Claude, abra no Safari ou no Chrome e permita o microfone. Aqui, toque numa corda do desenho e afine comparando com o som.');
  }
  $('mic').disabled = false;
}
function micOff() {
  if (!mic) return; mic.stream.getTracks().forEach(t => t.stop()); mic.ctx.close(); mic.wake?.release?.().catch?.(() => {}); mic = null; session('playback');
  curString = -1; hist = []; heard = 0; $('mic').textContent = 'Ligar microfone'; paint(); idle();
}
function ref(i) { audio(); const t = ctx.currentTime + .03; play(open()[i], t, .9); deaf = performance.now() + 2300; hist = []; }
$('mic').onclick = () => mic ? micOff() : micOn();
$('hear').onclick = () => { if (lock < 0) lock = curString >= 0 ? curString : 0; paint(); idle(); ref(lock); };
$('headstock').onclick = e => { const b = e.target.closest('button'); if (!b) return; lock = +b.dataset.i; curString = -1; hist = []; heard = 0; paint(); idle(); if (!mic) ref(lock); };
$('auto').onclick = () => { lock = -1; hist = []; paint(); idle(); };
$('tuning').innerHTML = Object.entries(TUNINGS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
$('tuning').value = S.tuning;
$('tuning').onchange = e => { S.tuning = e.target.value; save(); reset(); };
function reset() { done.fill(0); lock = curString = -1; hist = []; $('a4').textContent = S.a4 + ' Hz'; pegs(); idle(); drawPick(); }
const bump = d => { S.a4 = Math.max(430, Math.min(450, S.a4 + d)); save(); reset(); };
$('a4d').onclick = () => bump(-1); $('a4u').onclick = () => bump(1);
document.addEventListener('visibilitychange', () => { if (document.hidden) { micOff(); stop(); } });

/* ---------- Desenho dos acordes ---------- */
function diagram(c, names = true) {
  const max = Math.max(...c.frets), rows = Math.max(4, max), X = i => 20 + (S.left ? 3 - i : i) * 20, Y = f => 18 + f * 21, H = Y(rows);
  let s = `<svg class="dg" viewBox="0 0 100 ${H + (names ? 20 : 6)}" role="img" aria-label="${c.name}, trastes ${c.frets.join(' ')}">`;
  for (let f = 0; f <= rows; f++) s += `<path d="M20 ${Y(f)}H80" stroke="#0b3a40" stroke-width="${f ? 1.2 : 5}"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${X(i)} ${Y(0)}V${H}" stroke="#0b3a40" stroke-width="1.5"/>`;
  for (let k = 1; k < 5; k++) { // pestana: o mesmo dedo em mais de uma corda
    const at = c.fingers.map((x, i) => x === k ? i : -1).filter(i => i >= 0);
    if (at.length > 1) s += `<path d="M${X(at[0])} ${Y(c.frets[at[0]] - .5)}H${X(at[at.length - 1])}" stroke="#e2492f" stroke-width="16" stroke-linecap="round"/>`;
  }
  c.frets.forEach((f, i) => {
    s += f ? `<circle cx="${X(i)}" cy="${Y(f - .5)}" r="8.6" fill="#e2492f"/><text x="${X(i)}" y="${Y(f - .5) + 4.3}" text-anchor="middle" font-size="12" fill="#fff">${c.fingers[i]}</text>`
      : `<circle cx="${X(i)}" cy="8" r="4.2" fill="none" stroke="#0b3a40" stroke-width="1.6"/>`;
    if (names) s += `<text x="${X(i)}" y="${H + 15}" text-anchor="middle" font-size="11" fill="#0b3a40">${PC[midis(c)[i] % 12]}</text>`;
  });
  return s + '</svg>';
}
let sel = CH.C, lv = 'b', llv = 'b';
const FG = ['', 'indicador', 'médio', 'anelar', 'mínimo'];
function drawPick() {
  $('pdg').innerHTML = diagram(sel); $('pn').textContent = sel.name;
  const sh = (open()[0] - 67) % 12 + 12, r = (ROOT[sel.root] + sh) % 12;
  $('pp').textContent = sel.pt + (sh % 12 ? `. Nesta afinação, soa como ${PC[r]}${sel.q}.` : '');
  $('pk').textContent = [...new Set(midis(sel).map(m => NOTE_PT[m % 12]))].join(', ');
  const used = [1, 2, 3, 4].filter(k => sel.fingers.includes(k));
  $('pf').textContent = used.length ? used.map(k => `${FG[k]} (${k})`).join(', ') : 'nenhum, todas as cordas soltas';
}
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('♭', 'b');
const segs = (el, get, set) => { el.innerHTML = Object.entries(LEVELS).map(([k, v]) => `<button data-k="${k}" aria-pressed="${get() === k}">${v}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) { set(b.dataset.k); [...el.children].forEach(x => x.setAttribute('aria-pressed', x === b)); } }; };
const ABOUT = { b: 'Um a três dedos, perto do início do braço.', i: 'Mais dedos, meia pestana e acordes com sétima.', a: 'Pestana inteira, nonas, diminutos e tons com muitos sustenidos.' };
function grid() {
  const q = fold($('q').value.trim()), full = ' ' + q, isName = /^[a-g][#b]?(m|maj|sus|add|dim|aug|\d|$)/.test(q);
  const l = Object.values(CH).filter(c => q ? (isName ? c.name.toLowerCase().startsWith(q) : (' ' + fold(c.pt)).includes(full)) : c.lv === lv);
  $('lvtxt').textContent = q ? (l.length ? `${l.length} ${l.length === 1 ? 'acorde encontrado' : 'acordes encontrados'} nos três níveis` : 'Nenhum acorde com esse nome. Tente “Bb”, “Ré menor” ou “sétima”.') : ABOUT[lv];
  $('grid').innerHTML = l.map(c => `<button data-c="${c.name}" aria-pressed="${c === sel}"><b>${c.name}</b>${diagram(c, false)}</button>`).join('');
}
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; sel = CH[b.dataset.c]; [...$('grid').children].forEach(x => x.setAttribute('aria-pressed', x === b)); drawPick(); audio(); strum(sel, ctx.currentTime + .03); const p = $('pick').getBoundingClientRect(); if (p.top < 0 || p.bottom > innerHeight) $('pick').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
$('strum').onclick = () => { audio(); strum(sel, ctx.currentTime + .03); };
$('arp').onclick = () => { audio(); midis(sel).forEach((m, i) => play(m, ctx.currentTime + .03 + i * .45, .5)); };
$('q').oninput = grid;
$('left').checked = S.left; $('left').onchange = e => { S.left = e.target.checked; save(); drawPick(); grid(); };
segs($('lv'), () => lv, k => { lv = k; $('q').value = ''; grid(); });

/* ---------- Tocador dos exercícios ---------- */
let P = null;
function stop() {
  if (P) { clearInterval(P.iv); P.off = true; P.el.querySelectorAll('.now').forEach(e => e.classList.remove('now')); P.btn.textContent = 'Tocar junto'; P.st.textContent = ''; P = null; }
  live.forEach(s => { try { s.stop(); } catch {} }); live.clear();
}
// Eventos do exercício em tempos: [tempo, duração, função de som, seletor visual]
function events(x) {
  if (x.type === 'song') return songEvents(x);
  if (x.type === 'tab') {
    let t = 0; const ev = []; let n = x.from;
    for (const r of x.rows) { for (const k of r.notes) ev.push([t + k.t, k.d, (at, sec) => k.st.forEach(([s, f], i) => play(open()[4 - s] + f, at + i * .012, (k.st.length > 1 ? .36 : .55) * (k.tec ? .75 : 1), Math.max(k.d * sec, .2))), [`[data-n="${n++}"]`]]); t += r.len; }
    return { ev, len: t };
  }
  const ev = []; let len;
  if (x.type === 'mel') {
    let t = 0; x.notes.split(' ').forEach((n, k) => { const [s, f, d] = n.split(':').map(Number); ev.push([t, d, (at, sec) => play(open()[4 - s] + f, at, .55, d * sec), [`[data-n="${k}"]`]]); t += d; }); len = t;
  } else {
    const cs = x.chords.split(' '), slots = x.type === 'strum' ? [...x.pat] : x.pat.split(' '), sd = x.beats / slots.length; len = cs.length * x.beats;
    cs.forEach((n, b) => slots.forEach((s, k) => {
      const c = CH[n]; let hold = 1; while (k + hold < slots.length && slots[k + hold] === '-') hold++;
      ev.push([b * x.beats + k * sd, sd, (at, sec) => {
        if (s === '-') return; if (s === 'x') return chunk(at);
        if (x.type === 'strum') strum(c, at, s === 'U', hold * sd * sec); else [...s].forEach(q => play(midis(c)[4 - q], at, .42, (slots.length - k) * sd * sec));
      }, [`[data-b="${b}"]`, `[data-s="${k}"]`]]);
    }));
  }
  return { ev, len };
}
// Música: a melodia segue as sílabas e a batida segue os compassos, com o acorde do momento
function songEvents({ s, p, tk }) {
  const t0 = tk[0].t, last = tk[tk.length - 1], t1 = last.t + last.d, ev = [], n = s.pat.length;
  let seen = 0;
  for (const k of tk) {
    if (k.syl !== '_') seen = k.k;
    ev.push([k.t - t0, k.d, (at, sec) => k.midi != null && play(k.midi - 60 + open()[1], at, .6, k.d * sec), [`[data-n="${seen}"]`], 'snd']);
  }
  for (let j = 0, t = s.pickup; t < t1; t = s.pickup + ++j / 2) {
    const a = s.pat[j % n]; if (t < t0 || a === '-') continue;
    const c = p.chords.filter(c => c[0] <= t).pop(); if (!c) continue;
    let h = 1; while (h < n && s.pat[(j + h) % n] === '-') h++;
    ev.push([t - t0, h / 2, (at, sec) => strum(CH[c[1]], at, a === 'U', h / 2 * sec, .6), [`[data-c="${c[1]}"]`], 'acc']);
  }
  return { ev: ev.sort((a, b) => a[0] - b[0]), len: Math.ceil((t1 - t0) / s.beats) * s.beats };
}
function start(x, el, btn, st) {
  stop(); pauseVideo(); micOff(); audio();
  const { ev, len } = events(x), me = P = { el, btn, st, off: false }; btn.textContent = 'Parar';
  let t = ctx.currentTime + .15, beat = -x.beats - (x.beats - (x.pickup || 0)) % x.beats, next = beat, i = 0, lap = 0;
  // "pos" anda em tempos; cada batida é agendada com a velocidade do momento
  me.iv = setInterval(() => {
    const at = b => t + (b - beat) * 60 / +el.querySelector('input[type=range]').value;
    while (at(next) < ctx.currentTime + .15) {
      const b = next, tb = at(b), sec = 60 / +el.querySelector('input[type=range]').value;
      t = tb; beat = b;
      const inBar = (((b - (x.pickup || 0)) % x.beats) + x.beats) % x.beats;
      if (b < 0 || el.querySelector('.met').checked) click(tb, inBar === 0);
      if (b < 0) later(me, tb, () => st.textContent = `Prepare: ${-b}`);
      else {
        if (b === 0) later(me, tb, () => st.textContent = '');
        while (lap * len + ev[i][0] < b + 1) {
          const [et, , fn, q, kind = 'snd'] = ev[i], w = tb + (lap * len + et - b) * sec;
          if (el.querySelector('.' + kind)?.checked) fn(w, sec);
          later(me, w, () => q.forEach(s => {
            const e = el.querySelector(s); if (e?.classList.contains('now')) return;
            el.querySelectorAll('.now' + s.replace(/=.*/, ']')).forEach(o => o.classList.remove('now')); e?.classList.add('now');
            if (s[6] === 'n') { el.querySelectorAll('.now[data-m]').forEach(o => o.classList.remove('now')); el.querySelector(s.replace('data-n', 'data-m'))?.classList.add('now'); if (x.full) follow(e); }
          }));
          if (++i === ev.length) { i = 0; lap++; }
        }
      }
      next++;
    }
  }, 25);
}
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let row = null;
function follow(e) { // mantém o verso atual à vista
  const l = e?.closest('.ln'); if (!l || l === row) return; row = l;
  const b = l.getBoundingClientRect(); if (b.top < 190 || b.bottom > innerHeight - 110) l.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
}
const later = (me, at, fn) => setTimeout(() => { if (!me.off) fn(); }, Math.max(0, (at - ctx.currentTime) * 1000));

/* ---------- Lições ---------- */
const total = LESSONS.length;
function lessons() {
  const n = LESSONS.filter(l => S.done[l.id]).length;
  $('ptxt').textContent = n ? `${n} de ${total} lições concluídas` : `${total} lições, do primeiro acorde ao dedilhado. Comece pela primeira.`;
  $('bar').firstChild.style.width = n / total * 100 + '%';
  $('list').innerHTML = LESSONS.filter(l => l.lv === llv).map((l, i) => `<a href="#licao-${l.id}" class="${S.done[l.id] ? 'done' : ''}"><i>${S.done[l.id] ? '✓' : i + 1}</i><div><h3>${l.t}</h3><span>${l.goal}</span></div><span>${l.min} min</span></a>`).join('');
}
segs($('llv'), () => llv, k => { llv = k; lessons(); });
// Letra com o acorde em cima da sílaba; sílabas da mesma palavra não quebram de linha
function verse(tk) {
  let h = '', word = '';
  const end = () => { if (word) h += `<span class="w">${word}</span> `; word = ''; };
  tk.forEach((k, i) => {
    if (k.syl === '_') { if (k.mark) { end(); word = `<span class="tk"><b>${k.mark}</b><span>&nbsp;</span></span>`; end(); } return; }
    let j = i + 1; while (tk[j]?.syl === '_') j++;
    const cont = k.syl.endsWith('-'), last = !tk[j];
    word += `<span class="tk" data-n="${k.k}">${k.mark ? `<b>${k.mark}</b>` : ''}<span>${k.syl === '♪' ? NOTE_PT[k.midi % 12] : cont && !last ? k.syl.slice(0, -1) : k.syl}</span></span>`;
    if (!cont) end();
  });
  end(); return `<p class="ln">${h}</p>`;
}
const fretOf = m => m >= 69 ? [1, m - 69] : m >= 64 ? [2, m - 64] : [3, m - 60];
function songTab(tk) {
  let n = 0;
  return `<div class="tab" role="img" aria-label="Tablatura do verso"><div class="k">${[3, 2, 1, 0].map(i => `<span>${PC[open()[i] % 12]}</span>`).join('')}</div>` + tk.map(k => { const [s, f] = fretOf(k.midi); if (k.syl !== '_') n = k.k; return `<div ${k.syl !== '_' ? `data-m="${n}"` : ''} style="width:${15 + Math.min(k.d, 3) * 9}px">${[1, 2, 3, 4].map(r => `<span>${r === s ? `<b>${f}</b>` : ''}</span>`).join('')}</div>`; }).join('') + '</div>';
}
const exHTML = x => {
  if (x.type === 'song') {
    const by = x.tk.reduce((a, k) => ((a[k.line] ??= []).push(k), a), {}), names = [...new Set(x.tk.map(k => k.ch).filter(Boolean))];
    return (x.t ? `<h3>${x.t}</h3>` : '') + (x.full ? `<div class="mini">${names.map(c => `<div data-c="${c}"><b>${c}</b>${diagram(CH[c], false)}</div>`).join('')}</div>` : '') +
      `<div class="lyr">${Object.values(by).map(verse).join('')}</div>` + (!x.full && x.tk[0].midi != null ? songTab(x.tk) : '');
  }
  if (x.type === 'tab') {
    let n = x.from; const key = `<div class="k">${[3, 2, 1, 0].map(i => `<span>${PC[open()[i] % 12]}</span>`).join('')}</div>`;
    return (x.t ? `<h3>${x.t}</h3>` : '') + x.rows.map(r => `<div class="ln"><div class="tab" role="img" aria-label="Tablatura">${key}${r.notes.map(k => `<div data-n="${n++}" style="width:${(k.st.some(q => q[1] > 9) ? 25 : 16) + Math.min(k.d, 2) * 14}px">${[1, 2, 3, 4].map(s => { const q = k.st.find(q => q[0] === s); return `<span>${q ? `<b>${k.tec && k.tec !== '/' && k.tec !== '\\' ? `<sup>${k.tec}</sup>` : k.tec}${q[1]}</b>` : ''}</span>`; }).join('')}</div>`).join('')}</div></div>`).join('');
  }
  let h = `<h3>${x.t}</h3>`;
  if (x.type === 'mel') {
    h += `<div class="tab" role="img" aria-label="Tablatura"><div class="k">${[3, 2, 1, 0].map(i => `<span>${PC[open()[i] % 12]}</span>`).join('')}</div>` + x.notes.split(' ').map((n, k) => { const [s, f, d] = n.split(':'); return `<div data-n="${k}" style="width:${16 + d * 18}px">${[1, 2, 3, 4].map(r => `<span>${r == s ? `<b>${f}</b>` : ''}</span>`).join('')}</div>`; }).join('') + '</div>';
  } else {
    h += '<div class="bars">' + x.chords.split(' ').map((c, b) => `<div data-b="${b}"><b>${c}</b>${diagram(CH[c], false)}${x.lyr ? `<small>${x.lyr[b]}</small>` : ''}</div>`).join('') + '</div>';
    const slots = x.type === 'strum' ? [...x.pat] : x.pat.split(' '), per = slots.length / x.beats, G = { D: '↓', U: '↑', x: '×', '-': '·' };
    h += '<div class="pat">' + slots.map((s, k) => `<span data-s="${k}">${x.type === 'strum' ? G[s] : s === '-' ? '·' : s.length > 1 ? [...s].join('<br>') : s}<small>${k % per ? 'e' : k / per + 1}</small></span>`).join('') + '</div>';
    if (x.type === 'pick') h += '<p class="soft">Os números são as cordas a tocar.</p>'; else if (x.pat.includes('x')) h += '<p class="soft">O × é o estalo abafado.</p>';
  }
  return h;
};
let seq = 0;
function exBox(x) {
  const d = document.createElement('div'), n = ++seq, song = x.type === 'song', ck = (c, t) => `<label class="chk"><input type="checkbox" class="${c}" id="${c}${n}" checked>${t}</label>`; d.className = 'ex' + (x.full ? ' full' : '');
  const sound = song ? (x.tk.some(k => k.midi != null) ? ck('snd', 'Melodia') : '') + ck('acc', 'Acordes') : ck('snd', 'Som do ukulele');
  const ctl = `<div class="ctl"><div class="bpm"><output>${x.bpm} bpm</output><input type="range" id="r${n}" min="40" max="200" value="${x.bpm}" aria-label="Velocidade"></div><div class="row"><button class="main go">Tocar junto</button><b class="st" aria-live="polite"></b></div><div class="row">${sound}${ck('met', 'Metrônomo')}</div></div>`;
  d.innerHTML = x.full ? ctl + exHTML(x) : exHTML(x) + ctl;
  d.querySelector('input[type=range]').oninput = e => d.querySelector('output').textContent = e.target.value + ' bpm';
  const go = d.querySelector('.go'); go.onclick = () => P?.btn === go ? stop() : start(x, d, go, d.querySelector('.st'));
  return d;
}
function lesson(id) {
  const l = LESSONS.find(l => l.id === id); if (!l) return false;
  const i = LESSONS.indexOf(l), nx = LESSONS[i + 1], v = $('v-licao'); llv = l.lv;
  [...$('llv').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === llv));
  v.innerHTML = `<p><a href="#licoes" style="color:var(--sun);font-weight:700;display:inline-block;padding:10px 0">← Todas as lições</a></p><p class="soft">${LEVELS[l.lv]}, ${l.min} minutos</p><h1>${l.t}</h1><p style="margin-top:8px;font-size:18px">${l.goal}</p><ol id="how">${l.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
  l.ex.forEach(x => v.append(exBox(x)));
  const f = document.createElement('div'); f.style.marginTop = '22px';
  f.innerHTML = `<h3>Passe adiante quando</h3><p style="margin:6px 0 14px">${l.pass}</p><div class="row"><button class="ok"></button>${nx ? `<a href="#licao-${nx.id}" style="color:var(--sun);font-weight:700;padding:10px 0">Próxima: ${nx.t}</a>` : ''}</div>`;
  const ok = f.querySelector('.ok'), lab = () => { ok.textContent = S.done[id] ? 'Concluída ✓ (desfazer)' : 'Marcar como concluída'; ok.className = 'ok' + (S.done[id] ? '' : ' main'); };
  ok.onclick = () => { S.done[id] ? delete S.done[id] : S.done[id] = 1; save(); lab(); }; lab(); v.append(f);
  return true;
}

/* ---------- Músicas ---------- */
let mlv = 'b';
const ALL = [...SONGS, ...HITS], used = s => [...new Set(s.lines ? parseSong(s).chords.map(c => c[1]) : s.sec.flatMap(x => x[1].split(' ')))];
function songs() {
  tabCards();
  const card = s => `<a href="#musica-${s.id}" class="${S.songs[s.id] ? 'done' : ''}"><i>${S.songs[s.id] ? '✓' : '♪'}</i><div><h3>${s.t}</h3><span>${s.by}</span><span>${used(s).join(', ')}</span></div></a>`;
  const put = (id, l) => { $(id).innerHTML = l.map(card).join(''); $(id).previousElementSibling.hidden = !l.length; };
  put('mfree', SONGS.filter(s => s.lv === mlv)); for (const [id, br] of [['mbr', 1], ['mhits', 0]]) put(id, HITS.filter(s => s.lv === mlv && !!s.br === !!br));
}
// Tablaturas coladas pela pessoa: ficam só neste aparelho, em S.tabs
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const TAB_EX = 'A|--------------------\nE|-0---0---1---3-----\nC|--------------------\nG|--------------------\n\nA|--------------------\nE|-3---1---0---------\nC|-------------2-----\nG|--------------------';
function tabCards() {
  $('mtabs').innerHTML = S.tabs.map(t => `<a href="#tab-${t.id}"><i>♪</i><div><h3>${esc(t.t)}</h3><span>Só neste aparelho</span></div></a>`).join('') + '<a href="#tab-nova"><i>+</i><div><h3>Nova tab</h3><span>Cole uma tab e toque junto</span></div></a>';
}
function tabPage(id) {
  const neu = id === 'nova', t = neu ? { id: Date.now().toString(36), t: '', txt: '', bpm: 80 } : S.tabs.find(t => t.id === id); if (!t) return false;
  const v = $('v-musica'), back = '<p><a href="#musicas" class="lk">← Todas as músicas</a></p>';
  const edit = () => {
    stop(); v.innerHTML = `${back}<h1>${neu ? 'Nova tablatura' : 'Editar a tablatura'}</h1><p class="soft" style="margin:6px 0 14px">Cada bloco tem quatro linhas, uma por corda, com A em cima. O número é o traste, e o espaço entre os números marca o tempo. Fica guardada só neste aparelho.</p><label for="tname">Nome da música</label><input id="tname" type="text" maxlength="60" autocomplete="off" style="margin:6px 0 14px"><label for="ttxt">Tablatura</label><textarea id="ttxt" rows="12" wrap="off" spellcheck="false" autocapitalize="off" autocorrect="off" style="font-family:ui-monospace,Menlo,monospace;margin-top:6px" placeholder="A|-----0-2-&#10;E|-0-3-----&#10;C|---------&#10;G|---------"></textarea><p id="terr" class="soft" role="alert" style="margin:8px 0"></p><div class="row"><button class="main ts">Salvar e tocar</button><button class="tx">Ver um exemplo</button>${neu ? '' : '<button class="tc">Cancelar</button>'}</div>`;
    const N = $('tname'), X = $('ttxt'); N.value = t.t; X.value = t.txt;
    v.querySelector('.tx').onclick = () => { if (!X.value.trim()) { $('terr').textContent = ''; X.value = TAB_EX; N.value ||= 'Ode à alegria, começo'; } else $('terr').textContent = 'O exemplo só entra com o campo vazio, para não apagar a sua tablatura.'; };
    if (!neu) v.querySelector('.tc').onclick = view;
    v.querySelector('.ts').onclick = () => {
      const r = parseTab(X.value); if (!r.rows.length || r.bad) { $('terr').textContent = r.rows.length ? 'Um dos blocos não tem as quatro linhas, ou os nomes das cordas não são A, E, C e G. Confira e salve de novo.' : 'Não achei uma tablatura aí. Cole blocos de quatro linhas, com traços e números.'; return; }
      t.t = N.value.trim() || 'Minha tablatura'; if (r.bpm && t.txt !== X.value) t.bpm = r.bpm; t.txt = X.value; if (neu && !S.tabs.includes(t)) S.tabs.push(t); save();
      if (neu) location.hash = 'tab-' + t.id; else view();
    };
  };
  const view = () => {
    const { rows, exact } = parseTab(t.txt), off = b => { b.querySelector('.met').checked = false; const r = b.querySelector('input[type=range]'), f = r.oninput; r.oninput = e => { f(e); t.bpm = +r.value; }; r.onchange = save; return b; };
    const box = (o, l, full, from = 0) => off(exBox({ type: 'tab', t: l, rows: o, full, beats: 4, bpm: t.bpm, from }));
    const steps = [['Por partes', b => { b.innerHTML = '<p>Cada parte se repete até você parar. Quando sair fácil, passe para a próxima.</p>'; rows.forEach((r, i) => b.append(box([r], `Parte ${i + 1}`))); }], ['Música inteira', b => b.append(box(rows, '', true))]];
    v.innerHTML = `${back}<h1>${esc(t.t)}</h1><p class="soft" style="margin-top:4px">Tablatura guardada só neste aparelho</p><p style="margin-top:10px">${exact ? 'O tempo de cada nota e as pausas seguem o texto da tablatura.' : 'O ritmo sai do espaço entre os números, então é aproximado.'} Um p ou h ao lado do número quer dizer que só a mão esquerda faz a nota.</p><div class="seg" id="sst" style="margin-top:16px">${steps.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('')}</div><div id="sbody"></div><div class="row" style="margin-top:22px"><button class="te">Editar</button><button class="td">Apagar</button></div>`;
    const go = i => { stop(); row = null; const b = document.createElement('div'); b.id = 'sbody'; steps[i][1](b); $('sbody').replaceWith(b); [...$('sst').children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); };
    $('sst').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); }; go(0);
    v.querySelector('.te').onclick = edit;
    const d = v.querySelector('.td'); d.onclick = () => { if (d.dataset.ok) { S.tabs = S.tabs.filter(x => x !== t); save(); location.hash = 'musicas'; } else { d.dataset.ok = 1; d.textContent = 'Apagar mesmo?'; setTimeout(() => { delete d.dataset.ok; d.textContent = 'Apagar'; }, 4000); } };
  };
  neu ? edit() : view(); return true;
}
segs($('mlv'), () => mlv, k => { mlv = k; songs(); });
// Janelinha com o player oficial do YouTube, que continua aberta ao mudar de etapa.
// Dentro do Claude a página não pode abrir o player, então o botão vira um link.
const EMBED = !/claude/.test(location.hostname) && !window.claude;
const ytId = u => (u.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/) || u.match(/^\s*([\w-]{11})\s*$/) || [])[1];
function closeVideo() { $('video')?.remove(); document.body.classList.remove('hasvid'); }
function pauseVideo() { $('video')?.querySelector('iframe').contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', 'https://www.youtube-nocookie.com'); }
function openVideo(id, title) {
  closeVideo(); stop();
  const d = document.createElement('div'); d.id = 'video';
  d.innerHTML = `<div><b></b><button class="vz" aria-label="Aumentar ou diminuir o vídeo"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button><button class="vx" aria-label="Fechar o vídeo"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&enablejsapi=1&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  d.querySelector('b').textContent = title; d.querySelector('iframe').title = 'Vídeo: ' + title;
  d.querySelector('.vx').onclick = closeVideo; d.querySelector('.vz').onclick = () => d.classList.toggle('large');
  document.body.append(d); document.body.classList.add('hasvid');
}
function videoBox(s) {
  const d = document.createElement('div'); d.className = 'vbox';
  const q = encodeURIComponent(s.t.replace('’', "'") + (s.sec ? ' ' + s.by.replace(/^Na (voz|versão) de /, '') : ' ukulele'));
  const draw = (edit, err) => {
    const id = S.vid[s.id] || s.yt, own = !!S.vid[s.id];
    d.innerHTML = `<div class="row">${id ? (EMBED ? '<button class="main vo">Ouvir a original</button>' : `<a class="lk" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Ouvir a original no YouTube</a>`) : ''}<button class="ve">${edit ? 'Cancelar' : id ? 'Trocar o vídeo' : 'Pôr um vídeo do YouTube'}</button></div>` +
      (edit ? `<div class="vedit"><label for="vurl">Link do vídeo</label><input id="vurl" type="text" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…"><p class="soft">${err ? 'Esse link não parece ser de um vídeo do YouTube. Copie de novo pelo botão Compartilhar.' : 'No YouTube, toque em Compartilhar e em Copiar link. Fica guardado só neste aparelho.'}</p><div class="row"><button class="main vs">Usar este vídeo</button>${own ? '<button class="vr">Tirar o meu vídeo</button>' : ''}<a class="lk" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">Procurar no YouTube</a></div></div>` : id && !own && s.key ? `<p class="soft" style="margin-top:6px">${s.key}</p>` : '');
    const on = (c, f) => { const b = d.querySelector(c); if (b) b.onclick = f; };
    on('.vo', () => openVideo(id, s.t)); on('.ve', () => draw(!edit));
    on('.vs', () => { const v = ytId(d.querySelector('input').value); if (!v) return draw(true, true); S.vid[s.id] = v; save(); draw(); if (EMBED) openVideo(v, s.t); });
    on('.vr', () => { delete S.vid[s.id]; save(); closeVideo(); draw(); });
  };
  draw(); return d;
}
// Letra colada pela pessoa: fica só neste aparelho, nunca vai para o site
function myLyrics(s) {
  const d = document.createElement('div'); d.className = 'ex';
  const q = encodeURIComponent('letra ' + s.t.replace('’', "'") + (s.sec ? ' ' + s.by.replace(/^Na (voz|versão) de /, '') : ''));
  d.innerHTML = `<h3>Minha letra</h3><p class="mine" hidden></p><div class="edit"><p class="soft" style="margin:6px 0">Cole a letra aqui para tocar lendo. Ela fica guardada só neste aparelho.</p><textarea id="lyr" rows="8" aria-label="Letra da música"></textarea><p><a class="lk" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Procurar a letra</a></p></div><button class="sw"></button>`;
  const ta = d.querySelector('textarea'), mine = d.querySelector('.mine'), sw = d.querySelector('.sw'); ta.value = S.lyr[s.id] || '';
  const show = edit => { mine.textContent = ta.value; mine.hidden = edit; d.querySelector('.edit').hidden = !edit; sw.textContent = edit ? 'Pronto' : 'Editar a letra'; sw.onclick = () => show(edit ? !ta.value.trim() : true); };
  ta.oninput = () => { if (ta.value.trim()) S.lyr[s.id] = ta.value; else delete S.lyr[s.id]; save(); };
  show(!ta.value); return d;
}
const uniqPairs = cs => { const o = []; cs.forEach((c, i) => { const n = cs[i + 1]; if (n && n !== c && !o.some(p => p.includes(c) && p.includes(n))) o.push([c, n]); }); return o.slice(0, 4); };
function song(id) {
  const s = ALL.find(s => s.id === id); if (!s) return false; mlv = s.lv;
  [...$('mlv').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === mlv));
  const v = $('v-musica'), p = s.lines && parseSong(s), cs = used(s), slow = Math.max(40, Math.round(s.bpm * .65 / 2) * 2);
  const seqn = p ? p.chords.map(c => c[1]) : s.sec.flatMap(x => x[1].split(' '));
  const quarter = s.beats === 3 ? 'D-D-D-' : s.beats === 2 ? 'D-D-' : 'D-D-D-D-';
  const steps = [['Acordes', b => {
    b.innerHTML = `<p>Toque em cada acorde para ouvir. Depois treine as trocas que aparecem na música.</p><div class="big">${cs.map(c => `<button data-c="${c}"><b>${c}</b>${diagram(CH[c])}</button>`).join('')}</div>`;
    b.querySelector('.big').onclick = e => { const x = e.target.closest('button'); if (x) { stop(); audio(); strum(CH[x.dataset.c], ctx.currentTime + .03); } };
    uniqPairs(seqn).forEach(([a, c]) => b.append(exBox({ type: 'strum', t: `De ${a} para ${c}`, bpm: 60, beats: 4, chords: `${a} ${c} ${a} ${c}`, pat: 'D-D-D-D-' })));
  }], ['Batida', b => {
    b.innerHTML = '<p>Primeiro uma batida por tempo, para firmar o pulso. Depois a batida da música.</p>';
    const four = (cs.length > 1 ? [...cs, ...cs, ...cs].slice(0, 4) : [cs[0], cs[0], cs[0], cs[0]]).join(' ');
    b.append(exBox({ type: 'strum', t: 'Só o pulso', bpm: slow, beats: s.beats, chords: four, pat: quarter }), exBox({ type: 'strum', t: 'A batida da música', bpm: slow, beats: s.beats, chords: four, pat: s.pat }));
  }]];
  if (p) {
    const phrase = n => p.tk.filter(k => k.line === n), mel = p.tk[0].midi != null;
    steps.push(['Por partes', b => {
      b.innerHTML = `<p>Cada parte se repete até você parar. ${mel ? 'A tablatura mostra a melodia, se quiser tocá-la nota por nota. Para só acompanhar, desligue a melodia e cante.' : 'Esta música não tem melodia-guia: toque os acordes e cante.'}</p>`;
      s.lines.forEach((_, n) => { const tk = phrase(n); b.append(exBox({ type: 'song', t: `Parte ${n + 1}`, s, p, tk, beats: s.beats, bpm: slow, pickup: ((s.pickup - tk[0].t) % s.beats + s.beats) % s.beats })); });
    }], ['Música inteira', b => {
      b.append(exBox({ type: 'song', full: true, s, p, tk: p.tk, beats: s.beats, bpm: s.bpm, pickup: s.pickup }));
      if (s.nolyr) b.append(myLyrics(s));
      if (s.more) b.insertAdjacentHTML('beforeend', `<h3 style="margin-top:22px">Outra estrofe, na mesma melodia</h3>${s.more.map(m => `<p style="white-space:pre-line;margin-top:8px;font-size:18px">${m}</p>`).join('')}`);
    }]);
  } else steps.push(['Música inteira', b => {
    b.innerHTML = `<p>A letra e a melodia têm direitos autorais, então o app traz só os acordes. Abra o vídeo para tocar com a original e, se quiser, cole a letra no fim da página.</p>`;
    s.sec.forEach(([t, c]) => b.append(exBox({ type: 'strum', t, bpm: s.bpm, beats: s.beats, chords: c, pat: s.pat })));
    b.append(myLyrics(s));
  }]);
  v.innerHTML = `<p><a href="#musicas" class="lk">← Todas as músicas</a></p><h1>${s.t}</h1><p class="soft" style="margin-top:4px">${s.by}</p><p style="margin-top:10px">${s.tip}</p><div id="vslot"></div><div class="seg" id="sst" style="margin-top:16px">${steps.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join('')}</div><div id="sbody"></div><div class="row" style="margin-top:22px"><button class="ok"></button></div>`;
  $('vslot').replaceWith(videoBox(s));
  const go = i => { stop(); row = null; const b = document.createElement('div'); b.id = 'sbody'; steps[i][1](b); $('sbody').replaceWith(b); [...$('sst').children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); };
  $('sst').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); }; go(0);
  const ok = v.querySelector('.ok'), lab = () => { ok.textContent = S.songs[id] ? 'Já sei tocar ✓ (desfazer)' : 'Já sei tocar'; ok.className = 'ok' + (S.songs[id] ? '' : ' main'); };
  ok.onclick = () => { S.songs[id] ? delete S.songs[id] : S.songs[id] = 1; save(); lab(); }; lab();
  return true;
}

/* ---------- Trocas em 1 minuto ---------- */
const optl = Object.keys(LEVELS).map(k => `<optgroup label="${LEVELS[k]}">${Object.values(CH).filter(c => c.lv === k).map(c => `<option>${c.name}</option>`).join('')}</optgroup>`).join('');
$('s1').innerHTML = $('s2').innerHTML = optl; $('s1').value = 'Am'; $('s2').value = 'F';
let W = null; const pair = () => [$('s1').value, $('s2').value].sort().join(' e ');
const recT = () => $('rec').textContent = S.rec[pair()] ? `Recorde em ${pair()}: ${S.rec[pair()]} trocas` : 'Trinta trocas por minuto já é um bom ritmo para tocar músicas.';
function endSwap(say) { clearInterval(W.iv); const n = W.n, k = W.k; W = null; $('s1').disabled = $('s2').disabled = false; $('tap').textContent = 'Começar'; if (say) { const best = n > (S.rec[k] || 0); if (best) { S.rec[k] = n; save(); } $('rec').textContent = `${n} trocas em ${k}.` + (best ? ' Novo recorde!' : ` Recorde: ${S.rec[k]}.`); audio(); click(ctx.currentTime + .02, true); click(ctx.currentTime + .2, true); } }
$('s1').onchange = $('s2').onchange = recT;
$('tap').onclick = () => {
  if (!W) {
    audio(); W = { n: 0, end: performance.now() + 60000, k: pair(), done: 0 }; $('s1').disabled = $('s2').disabled = true;
    const d = () => { const s = Math.ceil((W.end - performance.now()) / 1000); if (s <= 0) { endSwap(true); $('tap').disabled = true; setTimeout(() => $('tap').disabled = false, 1200); } else $('tap').textContent = `${W.n} trocas · ${s} s`; };
    W.draw = d; W.iv = setInterval(d, 200); d(); $('rec').textContent = 'Toque no botão a cada troca limpa.';
  } else { W.n++; W.draw(); }
};

/* ---------- Navegação ---------- */
let was = '';
function route() {
  let h = location.hash.slice(1) || 'afinador', v = h;
  if (h === was) return; stop(); closeVideo(); if (W) endSwap(false);
  if (h.startsWith('licao-')) v = lesson(h.slice(6)) ? 'licao' : 'licoes';
  if (h.startsWith('musica-')) v = song(h.slice(7)) ? 'musica' : 'musicas';
  if (h.startsWith('tab-')) v = tabPage(h.slice(4)) ? 'musica' : 'musicas';
  if (!$('v-' + v)) v = 'afinador';
  was = h; if (v !== 'afinador' && v !== 'criancas') micOff(); window.Kids?.show(v === 'criancas'); if (v === 'licoes') { lessons(); recT(); } if (v === 'musicas') songs();
  for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== 'v-' + v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + ({ licao: 'licoes', musica: 'musicas' }[v] || v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
window.Uke = { audio, play, strum, stop, open, micOn, micOff, CH, S, hasMic: () => !!mic, save, out: () => out, listen: f => { ear = f; SE = null; onBeat = null; }, beat: f => { onBeat = f; BE.reset(); }, mute: ms => { deaf = Math.max(deaf, performance.now() + ms); SE?.reset(); BE.reset(); }, level: () => mic && performance.now() > deaf ? mic.level : -1 };
reset(); grid(); route();

// Fora do Claude, o site pode ser instalado e funciona sem internet.
if (location.hostname.endsWith('.github.io')) {
  for (const [r, u] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icon-180.png']]) document.head.append(Object.assign(document.createElement('link'), { rel: r, href: u }));
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
}
