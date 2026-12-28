// Escuta do modo criança: toques simulados, com cordas anteriores ainda soando
const T = require('./tuner.js'), fs = require('fs'), N = 8192, sr = 48000, midis = [67, 60, 64, 69], HOP = 1920, B = 130;
const win = Float32Array.from({ length: N }, (_, i) => .42 - .5 * Math.cos(2 * Math.PI * i / N) + .08 * Math.cos(4 * Math.PI * i / N));
const C = [], Sn = []; for (let b = 0; b < B; b++) { C.push(Float32Array.from({ length: N }, (_, i) => Math.cos(2 * Math.PI * b * i / N))); Sn.push(Float32Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * b * i / N))); }
function spec(x, e) { const m = new Float32Array(B); for (let b = 30; b < B; b++) { let r = 0, q = 0; const c = C[b], s = Sn[b]; for (let i = 0; i < N; i++) { const v = x[e - N + i] * win[i]; r += v * c[i]; q += v * s[i]; } m[b] = Math.hypot(r, q) / N; } return m; }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function run(x, sens = 3) { const ear = new T.StringEar(midis, 440, sr, N), hits = []; ear.sens = sens; for (let e = N; e < x.length; e += HOP) for (const i of ear.step(spec(x, e), e / sr * 1000)) hits.push([i, e / sr]); return hits; }
function old(x) { let cand = -1, n = 0, last = -1, low = 1; const hits = []; for (let e = 4096; e < x.length; e += HOP) { const r = T.detect(x.subarray(e - 4096, e), sr); if (r.rms < .004) { last = -1; n = 0; low = 1; continue; } low = Math.min(low, r.rms); if (!r.f) continue; const m = T.match(r.f, midis, 440); if (Math.abs(m.cents) > 145) continue; if (m.i !== cand) { cand = m.i; n = 0; } if (++n >= 3 && (m.i !== last || r.rms > low * 1.8)) { last = m.i; low = r.rms; hits.push([m.i, e / sr]); } } return hits; }
function clip({ amp, noise, det = 0, fund = 1, gap = .8, count = 10 }) {
  const x = new Float32Array(Math.round((1 + count * gap + .5) * sr)), ev = []; for (let i = 0; i < x.length; i++) x[i] = (rnd() - .5) * noise * 2;
  for (let k = 0; k < count; k++) { const s = Math.floor(rnd() * 4), t = .7 + k * gap; ev.push([s, t]); const f = T.freq(midis[s]) * 2 ** ((rnd() * 2 - 1) * det / 1200), a = amp * (.6 + rnd() * .8), o = Math.round(t * sr); for (let i = 0; o + i < x.length && i < 2.5 * sr; i++) { const d = i / sr; x[o + i] += a * (fund * Math.exp(-2.2 * d) * Math.sin(2 * Math.PI * f * d) + .7 * Math.exp(-3 * d) * Math.sin(4 * Math.PI * f * d) + .25 * Math.exp(-5 * d) * Math.sin(6 * Math.PI * f * d)); } }
  return [x, ev];
}
function score(hits, ev) { const u = [...hits]; let ok = 0; for (const [s, t] of ev) { const j = u.findIndex(h => h[0] === s && h[1] > t && h[1] < t + .6); if (j >= 0) { ok++; u.splice(j, 1); } } return [ok, u.length]; }
const cases = { normal: { amp: .15, noise: .002 }, fraco: { amp: .006, noise: .0006 }, 'muito fraco': { amp: .002, noise: .0004 }, 'com ruído': { amp: .03, noise: .012 }, desafinado: { amp: .05, noise: .002, det: 75 }, 'grave fraco': { amp: .05, noise: .002, fund: .25 }, rápido: { amp: .08, noise: .002, gap: .5 } };
let bad = 0;
for (const [n, c] of Object.entries(cases)) { let a = [0, 0], b = [0, 0], tot = 0; for (let r = 0; r < 3; r++) { const [x, ev] = clip(c), p = score(run(x), ev), q = score(old(x), ev); a = [a[0] + p[0], a[1] + p[1]]; b = [b[0] + q[0], b[1] + q[1]]; tot += ev.length; } console.log(`${n}: ${a[0]}/${tot} certos, ${a[1]} a mais (antes ${b[0]}/${tot}, ${b[1]} a mais)`); if (a[0] < tot * .85 || a[1] > tot * .1) bad++; }
const quiet = Float32Array.from({ length: sr * 10 }, () => (rnd() - .5) * .02); console.log('só ruído, 10 s:', run(quiet).length, 'falsos');
for (const f of process.argv.slice(2)) { const d = fs.readFileSync(f), x = new Float32Array(d.buffer, d.byteOffset, d.length >> 2); console.log('fala,', (x.length / sr).toFixed(0), 's:', run(x).length, 'falsos, antes', old(x).length); }
if (bad) { console.log(bad, 'casos abaixo do mínimo'); process.exitCode = 1; }
// Jogo de ritmo: conta os toques e o atraso, com a corda anterior ainda soando
function beats(x, sens = 3) { const ear = new T.BeatEar(), h = []; ear.sens = sens; for (let e = 4096; e < x.length; e += 800) if (ear.step(x.subarray(e - 4096, e), e / sr * 1000)) h.push(e / sr); return h; }
for (const [n, c] of Object.entries({ ...cases, 'toques duplos': { amp: .08, noise: .002, gap: .36 } })) {
  let ok = 0, tot = 0, more = 0, late = 0; for (let r = 0; r < 3; r++) { const [x, ev] = clip(c), h = beats(x); let k = 0; for (const [, t] of ev) { const d = h.find(v => v >= t - .01 && v < t + .12); if (d) { k++; late = Math.max(late, d - t); } } ok += k; tot += ev.length; more += h.length - k; }
  console.log(`ritmo, ${n}: ${ok}/${tot} certos, ${more} a mais, atraso até ${Math.round(late * 1000)} ms`); if (n !== 'muito fraco' && (ok < tot * .85 || more > tot * .1)) process.exitCode = 1;
}
console.log('ritmo, só ruído, 10 s:', beats(quiet).length, 'falsos');
