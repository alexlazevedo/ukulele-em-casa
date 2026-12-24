{
const $ = id => document.getElementById(id), NS = 'ukulele.v1';
let S = { done: {}, tuning: 'gcea', a4: 440, left: false, rec: {} };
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
function strum(c, t, up, len) { const m = midis(c), o = up ? [3, 2, 1] : [0, 1, 2, 3]; o.forEach((s, i) => play(m[s], t + i * .016, up ? .24 : .3, len)); }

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
function loop() {
  if (!mic) return;
  requestAnimationFrame(loop);
  const now = performance.now(); if (now - lastSay < 40) return; lastSay = now;
  if (now > deaf) {
    mic.an.getFloatTimeDomainData(mic.buf);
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
    c.createMediaStreamSource(stream).connect(an); an.connect(mute).connect(c.destination);
    mic = { ctx: c, an, stream, buf: new Float32Array(4096) };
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
function start(x, el, btn, st) {
  stop(); micOff(); audio();
  const { ev, len } = events(x), me = P = { el, btn, st, off: false }; btn.textContent = 'Parar';
  let t = ctx.currentTime + .15, beat = -x.beats - (x.pickup || 0), next = beat, i = 0, lap = 0;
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
          const [et, , fn, q] = ev[i], w = tb + (lap * len + et - b) * sec;
          if (el.querySelector('.snd').checked) fn(w, sec);
          later(me, w, () => { el.querySelectorAll('.now').forEach(e => e.classList.remove('now')); q.forEach(s => el.querySelector(s)?.classList.add('now')); });
          if (++i === ev.length) { i = 0; lap++; }
        }
      }
      next++;
    }
  }, 25);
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
const exHTML = x => {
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
function lesson(id) {
  const l = LESSONS.find(l => l.id === id); if (!l) return false;
  const i = LESSONS.indexOf(l), nx = LESSONS[i + 1], v = $('v-licao'); llv = l.lv;
  [...$('llv').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === llv));
  v.innerHTML = `<p><a href="#licoes" style="color:var(--sun);font-weight:700;display:inline-block;padding:10px 0">← Todas as lições</a></p><p class="soft">${LEVELS[l.lv]}, ${l.min} minutos</p><h1>${l.t}</h1><p style="margin-top:8px;font-size:18px">${l.goal}</p><ol id="how">${l.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
  l.ex.forEach(x => {
    const d = document.createElement('div'), n = ++seq; d.className = 'ex';
    d.innerHTML = exHTML(x) + `<div class="ctl"><div class="bpm"><output>${x.bpm} bpm</output><input type="range" id="r${n}" min="40" max="160" value="${x.bpm}" aria-label="Velocidade"></div><div class="row"><button class="main go">Tocar junto</button><b class="st" aria-live="polite"></b></div><div class="row"><label class="chk"><input type="checkbox" class="snd" id="s${n}" checked>Som do ukulele</label><label class="chk"><input type="checkbox" class="met" id="m${n}" checked>Metrônomo</label></div></div>`;
    d.querySelector('input[type=range]').oninput = e => d.querySelector('output').textContent = e.target.value + ' bpm';
    const go = d.querySelector('.go'); go.onclick = () => P?.btn === go ? stop() : start(x, d, go, d.querySelector('.st'));
    v.append(d);
  });
  const f = document.createElement('div'); f.style.marginTop = '22px';
  f.innerHTML = `<h3>Passe adiante quando</h3><p style="margin:6px 0 14px">${l.pass}</p><div class="row"><button class="ok"></button>${nx ? `<a href="#licao-${nx.id}" style="color:var(--sun);font-weight:700;padding:10px 0">Próxima: ${nx.t}</a>` : ''}</div>`;
  const ok = f.querySelector('.ok'), lab = () => { ok.textContent = S.done[id] ? 'Concluída ✓ (desfazer)' : 'Marcar como concluída'; ok.className = 'ok' + (S.done[id] ? '' : ' main'); };
  ok.onclick = () => { S.done[id] ? delete S.done[id] : S.done[id] = 1; save(); lab(); }; lab(); v.append(f);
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
  if (h === was) return; stop(); if (W) endSwap(false);
  if (h.startsWith('licao-')) v = lesson(h.slice(6)) ? 'licao' : 'licoes';
  if (!$('v-' + v)) v = 'afinador';
  was = h; if (v !== 'afinador') micOff(); if (v === 'licoes') { lessons(); recT(); }
  for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== 'v-' + v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + (v === 'licao' ? 'licoes' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
reset(); grid(); route();

// Fora do Claude, o site pode ser instalado e funciona sem internet.
if (location.hostname.endsWith('.github.io')) {
  for (const [r, u] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icon-180.png']]) document.head.append(Object.assign(document.createElement('link'), { rel: r, href: u }));
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
}
