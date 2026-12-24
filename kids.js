/* Modo criança (2 a 6 anos): nada depende de leitura. Cada corda é um bicho com uma cor,
   a voz diz o que fazer, não existe erro, e o som da corda de verdade vale como resposta. */
{
const K = window.Uke, root = document.getElementById('kids');
// Na ordem das cordas 4-3-2-1 (G C E A)
const PETS = [['o sapo', '#4fbf5f'], ['o elefante', '#5fa8e8'], ['o gato', '#ff9a3d'], ['o passarinho', '#f0709b']];
const ink = '#3a2a00';
const eyes = (a, b, y, zz, r = 5) => zz ? `<path d="M${a - 6} ${y}q6 6 12 0M${b - 6} ${y}q6 6 12 0" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/>` : `<circle cx="${a}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${b}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${a + 1.8}" cy="${y - 1.8}" r="1.700" fill="#fff"/><circle cx="${b + 1.8}" cy="${y - 1.8}" r="1.700" fill="#fff"/>`;
const smile = (x, y, w = 10) => `<path d="M${x - w} ${y}q${w} ${w} ${w * 2} 0" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/>`;
const FACE = [
  z => `<circle cx="29" cy="30" r="16" fill="#6fd67d"/><circle cx="71" cy="30" r="16" fill="#6fd67d"/><ellipse cx="50" cy="58" rx="40" ry="32" fill="#6fd67d"/><ellipse cx="50" cy="70" rx="27" ry="16" fill="#c8f3c4"/><circle cx="29" cy="29" r="10" fill="#fff"/><circle cx="71" cy="29" r="10" fill="#fff"/>${eyes(29, 71, 30, z)}${smile(50, 60, 17)}<circle cx="19" cy="58" r="5" fill="#ff9db0"/><circle cx="81" cy="58" r="5" fill="#ff9db0"/>`,
  z => `<ellipse cx="20" cy="46" rx="19" ry="25" fill="#8fc6f5"/><ellipse cx="80" cy="46" rx="19" ry="25" fill="#8fc6f5"/><ellipse cx="20" cy="47" rx="11" ry="16" fill="#ffc1d3"/><ellipse cx="80" cy="47" rx="11" ry="16" fill="#ffc1d3"/><ellipse cx="50" cy="44" rx="29" ry="31" fill="#a9d5fa"/>${eyes(39, 61, 39, z)}<path d="M50 50C50 70 46 88 60 90c9 1 11-7 7-10" fill="none" stroke="#a9d5fa" stroke-width="17" stroke-linecap="round"/><path d="M43 63h14M43 71h13" stroke="#6faee0" stroke-width="2.500" stroke-linecap="round"/><circle cx="32" cy="50" r="4.500" fill="#ff9db0"/><circle cx="68" cy="50" r="4.500" fill="#ff9db0"/>`,
  z => `<path d="M16 48L18 10 44 26ZM84 48L82 10 56 26Z" fill="#ffb45f"/><path d="M23 34l1-14 12 9ZM77 34l-1-14-12 9Z" fill="#ffd3e0"/><ellipse cx="50" cy="55" rx="38" ry="34" fill="#ffb45f"/><path d="M50 22v12M39 24l3 10M61 24l-3 10" stroke="#e27f1f" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="69" rx="17" ry="12" fill="#fff3e2"/>${eyes(34, 66, 52, z)}<path d="M45 61h10l-5 6z" fill="#e2492f"/><path d="M50 67q-5 7-11 3M50 67q5 7 11 3" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="M6 60l18 3M6 73l18-3M94 60l-18 3M94 73l-18-3" stroke="${ink}" stroke-width="2.500" stroke-linecap="round"/>`,
  z => `<path d="M50 22q-10-16 0-18 0 8 6 6 8 0-6 12z" fill="#e2492f"/><circle cx="50" cy="55" r="36" fill="#ff93b6"/><ellipse cx="50" cy="70" rx="22" ry="18" fill="#ffe0ea"/><path d="M14 52q-14 12 4 24 8-6 8-16zM86 52q14 12-4 24-8-6-8-16z" fill="#f0709b"/>${eyes(36, 64, 46, z)}<path d="M39 56h22L50 70z" fill="#ffb300"/><path d="M39 56h22l-11 4z" fill="#ffd23f"/>`
];
const pet = (i, z = false) => `<svg viewBox="0 0 100 100" aria-hidden="true">${FACE[i](z)}</svg>`;
const at = (i, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${FACE[i](false)}</g>`;
const SIGN = {
  sun: `<g stroke="#f08a00" stroke-width="8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 14V7" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="27" fill="#ffc21a" stroke="#f08a00" stroke-width="4"/>${eyes(42, 58, 48, false, 3.500)}${smile(50, 56, 6)}`,
  moon: `<path d="M64 12A40 40 0 1 0 88 66 32 32 0 0 1 64 12z" fill="#9b7be0" stroke="#6a48b8" stroke-width="4"/>${eyes(33, 50, 52, true)}`,
  star: `<path d="M50 8l13 27 29 4-21 20 5 30-26-14-26 14 5-30L8 39l29-4z" fill="#ff6b57" stroke="#c93822" stroke-width="4" stroke-linejoin="round"/>${eyes(42, 58, 46, false, 3.500)}${smile(50, 54, 6)}`,
  play: '<path d="M30 18l50 32-50 32z" fill="#2fa84f"/>', again: '<path d="M78 50A28 28 0 1 1 68 28M70 10v20H50" fill="none" stroke="#2fa84f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
};
const sign = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${SIGN[k]}</svg>`;
const goldStar = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l13 27 29 4-21 20 5 30-26-14-26 14 5-30L8 39l29-4z" fill="#fff" stroke="#f08a00" stroke-width="5" stroke-linejoin="round"/></svg>';

/* ---------- Voz, tempo e festa ---------- */
let timers = [], game = 0, talk = null, want = '';
// Falas gravadas em voz/*.mp3 (texto em voz/LEIAME.md). Nada de voz sintetizada pelo aparelho.
const LINES = 'bichos q0 q1 q2 q3 isso achou lindo bem todos dormiu acordou danca escolhe escuta grande sol lua estrela junto'.split(' ');
const raw = {}, bufs = {};
const fetchLine = k => raw[k] ||= fetch(`voz/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).catch(() => { delete raw[k]; return null; });
const line = k => bufs[k] ||= fetchLine(k).then(a => a ? K.audio().decodeAudioData(a.slice(0)) : null).catch(() => null).then(b => { if (!b) delete bufs[k]; return b; });
const hush = () => { want = ''; try { talk?.stop(); } catch {} talk = null; };
async function say(k) {
  hush(); want = k; const c = K.audio(), b = await line(k); if (!b || want !== k) return;
  talk = c.createBufferSource(); talk.buffer = b; const g = c.createGain(); g.gain.value = 1.1; talk.connect(g).connect(K.out()); talk.start();
}
const later = (f, ms) => { const g = game; timers.push(setTimeout(() => g === game && f(), ms)); };
function clear() { game++; timers.forEach(clearTimeout); timers = []; K.listen(() => {}); hush(); K.stop(); }
const pick = l => l[Math.random() * l.length | 0];
const now = () => K.audio().currentTime + .02;
function pluck(i) { K.play(K.open()[i], now(), .9, 1.1); K.mute(1200); }
function party() {
  for (let i = 0; i < 26; i++) { const d = document.createElement('div'); d.className = 'kconf'; d.style.cssText = `left:${Math.random() * 100}vw;background:${pick(['#4fbf5f', '#5fa8e8', '#ff7a3d', '#f0709b', '#fff'])};animation-delay:${Math.random() * .7}s`; root.append(d); setTimeout(() => d.remove(), 3200); }
}

/* ---------- Peças de tela ---------- */
const HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8M6 9v11h12V9"/></svg>';
// Orelha: aparece com o microfone ligado, cresce com o som e apaga enquanto o app toca
const EAR = '<span class="kear" hidden aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 9a5.500 5.500 0 0 1 11 0c0 4-3.500 4.500-3.500 8a3 3 0 0 1-5.500 1.600M10 9.500a2.500 2.500 0 0 1 5 0c0 1.500-1.500 2-2 3.300"/></svg></span>';
setInterval(() => { const e = root.querySelector('.kear'); if (!e) return; e.hidden = !K.hasMic(); const l = K.level(); e.classList.toggle('deaf', l < 0); e.style.transform = `scale(${1 + Math.min(.5, Math.max(0, Math.log10(Math.max(l, 1e-4) / 5e-4)) * .22)})`; }, 90);
function screen(bg, inner) {
  clear(); root.style.background = bg;
  root.innerHTML = `<div class="khead"><button class="kround" id="khome" aria-label="Voltar às brincadeiras">${HOME}</button>${EAR}</div><div class="kgame">${inner}</div>`;
  document.getElementById('khome').onclick = hub; return root.querySelector('.kgame');
}
const lanesHTML = () => `<div class="klanes">${(K.S.left ? [3, 2, 1, 0] : [0, 1, 2, 3]).map(i => `<button data-i="${i}" aria-label="Corda ${4 - i}, ${PETS[i][0]}" style="background:${PETS[i][1]}"><i></i>${pet(i)}</button>`).join('')}</div>`;
const lane = i => root.querySelector(`.klanes [data-i="${i}"]`);
const flash = e => { if (!e) return; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); };
// Toque na tela, dedo escorregando ou corda de verdade: tudo chega em onHit
function lanes(onHit) {
  const box = root.querySelector('.klanes'); let last = -1;
  const hit = (i, real) => { flash(lane(i)); if (!real) pluck(i); onHit(i); };
  const from = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.klanes [data-i]');
  box.onpointerdown = e => { const b = from(e); if (!b) return; e.target.releasePointerCapture?.(e.pointerId); last = +b.dataset.i; hit(last); };
  box.onpointermove = e => { if (!e.buttons) return; const b = from(e); if (b && +b.dataset.i !== last) { last = +b.dataset.i; hit(last); } };
  box.onclick = e => { if (e.detail === 0) { const b = e.target.closest('[data-i]'); if (b) hit(+b.dataset.i); } }; // teclado
  K.listen(i => hit(i, true));
}

/* ---------- Brincadeiras ---------- */
function bichos() {
  screen('#bfe9ff', lanesHTML()); lanes(() => {}); say('bichos');
}
function cade() {
  screen('#ffe48a', `<div class="kstars">${goldStar.repeat(5)}</div><div class="kstage" id="who"></div>${lanesHTML()}`);
  let goal = -1, n = 0, wait = false, tries = 0;
  const ask = () => { wait = false; goal = pick([0, 1, 2, 3].filter(i => i !== goal)); const g = goal; document.getElementById('who').innerHTML = pet(goal); say('q' + goal); tries++; const t = tries; later(() => t === tries && !wait && lane(g).classList.add('glow'), tries < 3 ? 900 : 4500); };
  lanes(i => {
    if (i !== goal || wait) return; wait = true; root.querySelectorAll('.glow').forEach(e => e.classList.remove('glow'));
    root.querySelectorAll('.kstars svg')[n++].classList.add('on'); flash(document.getElementById('who'));
    if (n === 5) { later(() => { party(); say('todos'); }, 900); later(() => { n = 0; root.querySelectorAll('.kstars svg').forEach(e => e.classList.remove('on')); ask(); }, 4600); }
    else { later(() => say(pick(['isso', 'achou', 'lindo', 'bem'])), 200); later(ask, 1500); }
  });
  ask();
}
function danca() {
  const g = screen('#ffc2d6', '<button class="kfull" aria-label="Tocar todas as cordas"><div class="kstage kdance" id="who"></div></button>'), who = document.getElementById('who');
  let awake = true, who1 = pick([0, 1, 2, 3]);
  const draw = () => who.innerHTML = pet(who1, !awake);
  g.querySelector('.kfull').onpointerdown = () => { if (awake) K.strum(K.CH.Am7, now(), false, 1); };
  const beat = n => {
    if (n === 0) { awake = false; who.className = 'kstage kdance'; root.style.background = '#3d4a8f'; draw(); say('dormiu'); later(() => { awake = true; who1 = pick([0, 1, 2, 3].filter(i => i !== who1)); root.style.background = pick(['#ffc2d6', '#bfe9ff', '#c9f2c0', '#ffe48a']); draw(); say('acordou'); later(() => beat(pick([8, 12, 16])), 1700); }, pick([3000, 4000, 5000])); return; }
    K.strum(K.CH[n > 8 ? 'C' : 'Am'], now(), false, .5, .8); who.className = 'kstage kdance ' + (n % 2 ? 'a' : 'b'); later(() => beat(n - 1), 560);
  };
  draw(); say('danca'); later(() => beat(12), 3100);
}
// Musiquinhas só com cordas soltas (0 sapo, 1 elefante, 2 gato, 3 passarinho)
const TUNES = { sun: [0, 2, 0, 2, 0, 0, 2], moon: [0, 0, 3, 3, 0, 0, 2], star: [1, 2, 0, 2, 1, 2, 1] };
function musica() {
  const g = screen('#c9f2c0', `<div class="kstage" style="flex:1"><div class="ktiles" style="grid-template-columns:1fr">${Object.keys(TUNES).map((k, i) => `<button data-k="${k}" style="grid-column:auto" aria-label="Musiquinha ${i + 1}">${sign(k)}</button>`).join('')}</div></div>`);
  say('escolhe'); g.onclick = e => { const b = e.target.closest('[data-k]'); if (b) tune(b.dataset.k); };
}
function tune(k) {
  const seq = TUNES[k]; screen('#c9f2c0', `<div class="krow" style="min-height:76px">${seq.map(i => `<span style="background:${PETS[i][1]}">${pet(i)}</span>`).join('')}</div><div class="kstage" id="who"></div>${lanesHTML()}`);
  const dots = [...root.querySelectorAll('.krow span')], who = document.getElementById('who'); let p = 0, end = false;
  const show = () => { dots.forEach((d, i) => d.className = i < p ? 'was' : i === p ? 'now' : ''); who.innerHTML = p < seq.length ? pet(seq[p]) : ''; root.querySelectorAll('.glow').forEach(e => e.classList.remove('glow')); const q = p; if (p < seq.length) later(() => q === p && lane(seq[q]).classList.add('glow'), p < 2 ? 200 : 2500); };
  lanes(i => {
    if (end || i !== seq[p]) return; p++; show(); if (p < seq.length) return; end = true;
    later(() => say('escuta'), 700);
    seq.forEach((i, n) => later(() => { flash(lane(i)); pluck(i); dots.forEach((d, j) => d.className = j === n ? 'now' : 'was'); }, 3000 + n * 520));
    later(() => { party(); say('lindo'); who.innerHTML = `<button class="kround" style="width:110px;height:110px;position:relative" aria-label="Tocar de novo">${sign('again')}</button>`; who.firstChild.onclick = () => tune(k); }, 3400 + seq.length * 520);
  });
  say('grande'); show();
}
// Acordes de um dedo: o adesivo no braço é o mesmo desenho do botão
const ONE = { sun: ['C', 3, 3, 'sol'], moon: ['Am', 0, 2, 'lua'], star: ['C7', 3, 1, 'estrela'] };
function dedinho() {
  const g = screen('#d9cdf7', `<div class="kpick">${Object.keys(ONE).map(k => `<button data-k="${k}" aria-label="Acorde ${ONE[k][0]}">${sign(k)}</button>`).join('')}<button data-k="play" aria-label="Tocar uma música com sol e lua">${sign('play')}</button></div><button class="kneck" aria-label="Tocar todas as cordas"></button>`), neck = g.querySelector('.kneck');
  let cur = 'sun', run = 0;
  const X = i => 40 + (K.S.left ? 3 - i : i) * 50;
  const set = k => {
    cur = k; const [, s, f] = ONE[k]; g.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    neck.innerHTML = `<svg viewBox="0 0 230 330" aria-hidden="true"><rect x="15" y="34" width="200" height="296" fill="#8a4a24"/><rect x="10" y="24" width="210" height="14" rx="5" fill="#fff6df"/>${[1, 2, 3, 4].map(n => `<path d="M15 ${38 + n * 72}H215" stroke="#e8e2d2" stroke-width="5"/>`).join('')}${PETS.map((p, i) => `<path class="st" d="M${X(i)} 24V330" stroke="${p[1]}" stroke-width="8"/>`).join('')}<g transform="translate(${X(s) - 31} ${38 + f * 72 - 67}) scale(.62)"><g class="pt"><circle cx="50" cy="50" r="50" fill="#fff"/>${SIGN[k]}</g></g></svg>`;
  };
  const hit = () => { flash(neck); K.strum(K.CH[ONE[cur][0]], now(), false, 1.6); };
  neck.onpointerdown = hit; neck.onclick = e => e.detail === 0 && hit();
  const go = (n, r) => { if (r !== run) return; if (n === 24) { party(); say('bem'); return; } if (n % 4 === 0) set(n % 8 ? 'moon' : 'sun'); hit(); later(() => go(n + 1, r), n % 4 === 3 ? 1500 : 900); };
  g.querySelector('.kpick').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; run++; if (b.dataset.k === 'play') { say('junto'); const r = run; later(() => go(0, r), 1900); } else { set(b.dataset.k); say(ONE[cur][3]); later(hit, 2200); } };
  set('sun'); say('sol');
}

/* ---------- Início e guia do adulto ---------- */
const mini = `<path d="M20 20v70M35 20v70M50 20v70M65 20v70" stroke="#fff" stroke-width="3"/>`;
const GAMES = [
  [bichos, 'Bichos das cordas', '2 anos ou mais', `<svg viewBox="0 0 220 60" aria-hidden="true">${[0, 1, 2, 3].map(i => at(i, i * 55 + 2, 4, .5)).join('')}</svg>`],
  [danca, 'Dança e dorme', '2 anos ou mais', `<svg viewBox="0 0 120 100" aria-hidden="true"><g transform="rotate(-10 40 60)">${at(2, 0, 20, .78)}</g><g transform="translate(72 0) scale(.46)">${SIGN.moon}</g></svg>`],
  [cade, 'Toca o bicho', '3 anos ou mais', `<svg viewBox="0 0 120 100" aria-hidden="true">${at(1, 6, 18, .72)}<circle cx="78" cy="44" r="24" fill="none" stroke="${ink}" stroke-width="7"/><path d="M95 62l16 20" stroke="${ink}" stroke-width="10" stroke-linecap="round"/></svg>`],
  [musica, 'Música dos bichos', '4 anos ou mais', `<svg viewBox="0 0 120 100" aria-hidden="true">${at(0, 2, 44, .36)}${at(2, 42, 30, .36)}${at(0, 82, 16, .36)}<path d="M20 92Q60 88 104 62" fill="none" stroke="${ink}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/></svg>`],
  [dedinho, 'Um dedinho só', '5 anos ou mais', `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="18" y="4" width="84" height="96" rx="6" fill="#8a4a24"/>${PETS.map((p, i) => `<path d="M${30 + i * 20} 4v96" stroke="${p[1]}" stroke-width="4"/>`).join('')}<g transform="translate(68 40) scale(.44)"><circle cx="50" cy="50" r="50" fill="#fff"/>${SIGN.sun}</g></svg>`]
];
const dot = c => `<span class="kdot" style="background:${c}"></span>`;
function hub() {
  clear(); root.style.background = '#ffd23f';
  root.innerHTML = `<div class="khead"><h1 style="font-size:28px">Crianças</h1>${EAR}<button class="kout">Segure para sair</button></div>
  <div class="ktiles">${GAMES.map((g, i) => `<button data-g="${i}">${g[3]}${g[1]}<small>${g[2]}</small></button>`).join('')}</div>
  <details class="kadult"><summary>Para o adulto</summary>
   <p>Aqui a criança não precisa ler: os bichos são as cordas e a voz diz o que fazer. Não existe resposta errada, e ela pode tocar na tela ou no ukulele.</p>
   <button class="main" id="kmic"></button><p id="kmsg" style="font-size:15px;margin-top:6px"></p>
   <div id="ktest" hidden><div class="krow">${PETS.map((p, i) => `<span data-p="${i}" style="background:${p[1]}">${pet(i)}</span>`).join('')}</div><label for="ksens">Sensibilidade</label><input type="range" id="ksens" min="1" max="5" value="${K.S.sens || 3}"><p style="font-size:15px">Toque cada corda e veja se o bicho dela pula. Se não pular, aumente. Se pular sozinho, diminua.</p></div>
   <h3>Antes de começar</h3><ul>
    <li>Afine o ukulele. O microfone aceita a corda um pouco fora da nota, mas não muito. Deixe o celular a menos de um metro.</li>
    <li>Cole adesivos coloridos junto de cada corda, perto do cavalete:<br>${dot(PETS[0][1])}verde na 4 (Sol)<br>${dot(PETS[1][1])}azul na 3 (Dó)<br>${dot(PETS[2][1])}laranja na 2 (Mi)<br>${dot(PETS[3][1])}rosa na 1 (Lá)</li>
    <li>Para “Um dedinho só”, desenhe três adesivos no braço: sol na corda 1, traste 3; lua na corda 4, traste 2; estrela na corda 1, traste 1.</li>
    <li>Cinco a dez minutos bastam. Pare enquanto ainda está divertido.</li></ul>
   <h3>De 2 a 3 anos: explorar</h3><p>Deixe tocar as cordas soltas de qualquer jeito, com o polegar ou a mão toda. Segure o ukulele no colo junto com ela. Você aperta os acordes, ela bate nas cordas, e já estão tocando em dupla.</p>
   <h3>Com 4 anos: cor e corda</h3><p>Ela já pode procurar uma corda de cada vez e repetir uma sequência curta. Manter o tempo ainda é difícil, então não corrija o ritmo.</p>
   <h3>De 5 a 6 anos: um dedo</h3><p>Comece pelo sol, que é o acorde de Dó. Trocar de sol para lua com calma já é uma conquista. Quando ela fizer isso sozinha, as lições básicas são o próximo passo, com você lendo junto.</p>
   <h3>Cuidado</h3><p>As cordas e tarraxas pequenas pedem um adulto por perto, e a ponta do dedo pode doer no começo.</p></details>`;
  root.scrollTop = 0;
  root.querySelector('.ktiles').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { K.audio(); GAMES[b.dataset.g][0](); } };
  // Sair pede um toque longo, para a criança não sair sem querer
  const x = root.querySelector('.kout'); let t; const leave = () => location.hash = 'afinador';
  x.onpointerdown = () => { x.classList.add('hold'); t = setTimeout(leave, 900); };
  x.onpointerup = x.onpointerleave = x.onpointercancel = () => { clearTimeout(t); x.classList.remove('hold'); };
  x.onclick = e => e.detail === 0 && leave(); x.oncontextmenu = e => e.preventDefault();
  const m = document.getElementById('kmic'), msg = document.getElementById('kmsg');
  const sens = document.getElementById('ksens'); sens.oninput = () => { K.S.sens = +sens.value; K.save(); };
  K.listen(i => flash(root.querySelector(`#ktest [data-p="${i}"]`))); LINES.forEach(fetchLine);
  const lab = () => { document.getElementById('ktest').hidden = !K.hasMic(); m.textContent = K.hasMic() ? 'Parar de ouvir o ukulele' : 'Ouvir o ukulele de verdade'; msg.textContent = K.hasMic() ? 'Ouvindo. A orelha no alto da tela cresce com o som e fica apagada quando o app está tocando.' : 'Liga o microfone para os bichos responderem às cordas de verdade.'; };
  m.onclick = async () => { let failed = false; if (K.hasMic()) K.micOff(); else { m.disabled = true; await K.micOn(); m.disabled = false; failed = !K.hasMic(); } lab(); if (failed) msg.textContent = 'O microfone não foi liberado. As brincadeiras funcionam tocando na tela. Para usar o ukulele, abra no Safari ou no Chrome e permita o microfone.'; };
  lab();
}
window.Kids = { show(on) { document.body.style.overflow = on ? 'hidden' : ''; if (on) hub(); else if (root.innerHTML) { clear(); K.listen(null); root.innerHTML = ''; } } };
if (location.hash === '#criancas') window.Kids.show(true);
}
