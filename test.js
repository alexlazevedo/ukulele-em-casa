const T = require('./tuner.js'), { CH, QUAL, ROOT, LESSONS, TUNINGS } = require('./data.js'), assert = require('assert');
// afinador: corda sintética com harmônicos, inclusive 2º harmônico dominante, e ruído
let worst = 0, n = 0;
for (const sr of [44100, 48000]) for (const [k, [, ms]] of Object.entries(TUNINGS)) for (const m of ms) for (const off of [-230, -40, -7, 0, 3, 25, 90]) for (const h2 of [.5, 2.5]) {
  const f = T.freq(m) * 2 ** (off / 1200), x = new Float32Array(4096), amp = [1, h2, .4, .3, .15];
  for (let i = 0; i < 4096; i++) { x[i] = (Math.random() - .5) * .01; amp.forEach((a, j) => x[i] += .08 * a * Math.exp(-i / sr * (1 + j)) * Math.sin(2 * Math.PI * f * (j + 1) * i / sr + j)); }
  const r = T.detect(x, sr), e = Math.abs(T.cents(r.f, f)); n++;
  assert(r.f && e < 3, `${k} ${m} ${off} h2=${h2} sr=${sr}: ${r.f} vs ${f}`); worst = Math.max(worst, e);
}
console.log(`afinador: ${n} casos, pior erro ${worst.toFixed(2)} cents`);
const noise = Float32Array.from({ length: 4096 }, () => (Math.random() - .5) * .3); assert.equal(T.detect(noise, 48000).f, 0);
// acordes: só notas do acorde, e nenhuma obrigatória faltando
let bad = 0;
for (const c of Object.values(CH)) {
  const [, iv, omit] = QUAL[c.q], got = new Set(c.frets.map((f, i) => ([7, 0, 4, 9][i] + f - ROOT[c.root] + 24) % 12));
  const extra = [...got].filter(x => !iv.includes(x)), miss = iv.filter(x => !got.has(x) && !omit.includes(x));
  if (extra.length || miss.length || c.frets.some((f, i) => !f !== !c.fingers[i])) { bad++; console.log('ERRO', c.name, c.frets.join(''), { extra, miss }); }
}
console.log(Object.keys(CH).length, 'acordes', Object.values(CH).reduce((a, c) => (a[c.lv] = (a[c.lv] || 0) + 1, a), {}));
for (const l of LESSONS) for (const e of l.ex) {
  if (e.chords) for (const c of e.chords.split(' ')) assert(CH[c], l.id + ' ' + c);
  if (e.type === 'strum') assert.equal(e.pat.length, e.beats * 2, l.id);
  if (e.lyr) assert.equal(e.lyr.length, e.chords.split(' ').length);
  if (e.type === 'mel') console.log(l.id, e.t, e.notes.split(' ').reduce((a, x) => a + +x.split(':')[2], 0), 'tempos');
}
assert(!bad); console.log(LESSONS.length, 'lições ok');
