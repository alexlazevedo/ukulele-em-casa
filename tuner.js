// Detecção de altura (método McLeod / NSDF) e contas de afinação. Sem dependências.
const Tuner = {
  // Devolve {f, clarity, rms}; f = 0 quando não há nota clara.
  detect(x, sr, minF = 60, maxF = 1100) {
    const n = x.length, maxLag = Math.min(Math.ceil(sr / minF), n >> 1), W = n - maxLag;
    let mean = 0, rms = 0;
    for (let i = 0; i < n; i++) mean += x[i];
    mean /= n;
    const b = new Float32Array(n);
    for (let i = 0; i < n; i++) { b[i] = x[i] - mean; rms += b[i] * b[i]; }
    rms = Math.sqrt(rms / n);
    if (rms < 0.001) return { f: 0, clarity: 0, rms };
    let e0 = 0;
    for (let i = 0; i < W; i++) e0 += b[i] * b[i];
    let et = e0;
    const d = new Float32Array(maxLag);
    for (let t = 0; t < maxLag; t++) {
      let r = 0;
      for (let i = 0; i < W; i++) r += b[i] * b[i + t];
      d[t] = 2 * r / (e0 + et || 1);
      et += b[t + W] * b[t + W] - b[t] * b[t];
    }
    // Um máximo por trecho positivo, depois do primeiro cruzamento por zero.
    const peaks = [];
    let t = 1, top = 0;
    while (t < maxLag && d[t] > 0) t++;
    while (t < maxLag - 1) {
      while (t < maxLag - 1 && d[t] <= 0) t++;
      let p = 0;
      while (t < maxLag - 1 && d[t] > 0) {
        if (d[t] >= d[t - 1] && d[t] > d[t + 1] && (!p || d[t] > d[p])) p = t;
        t++;
      }
      if (p) { peaks.push(p); top = Math.max(top, d[p]); }
    }
    const minLag = sr / maxF, p = peaks.find(p => p >= minLag && d[p] >= 0.9 * top);
    if (!p || d[p] < 0.85) return { f: 0, clarity: p ? d[p] : 0, rms };
    const a = d[p - 1], m = d[p], c = d[p + 1], shift = (a - c) / (2 * (a - 2 * m + c)) || 0;
    return { f: sr / (p + shift), clarity: m, rms };
  },
  freq: (midi, a4 = 440) => a4 * 2 ** ((midi - 69) / 12),
  cents: (f, ref) => 1200 * Math.log2(f / ref),
  // Corda mais próxima (automático) ou a corda travada. Travada, corrige o erro de oitava do 2º harmônico.
  match(f, midis, a4, locked = -1) {
    if (locked >= 0) {
      const ref = Tuner.freq(midis[locked], a4);
      let c = Tuner.cents(f, ref);
      if (c > 900) c -= 1200;
      return { i: locked, cents: c };
    }
    return midis.map((m, i) => ({ i, cents: Tuner.cents(f, Tuner.freq(m, a4)) }))
      .reduce((a, b) => Math.abs(b.cents) < Math.abs(a.cents) ? b : a);
  }
};
// Escuta das brincadeiras: percebe quais cordas acabaram de ser tocadas, mesmo fracas ou com outras soando junto.
// Em vez de procurar uma nota só, acompanha a força do som na faixa de cada corda e avisa quando ela sobe e fica firme.
class StringEar {
  constructor(midis, a4, sr, fft) {
    const f = midis.map(m => Tuner.freq(m, a4)), st = [...f].sort((a, b) => a - b), hz = sr / fft;
    this.band = f.map(x => {
      const k = st.indexOf(x), lo = k ? Math.min(150, Tuner.cents(x, st[k - 1]) / 2) : 150, hi = k < 3 ? Math.min(150, Tuner.cents(st[k + 1], x) / 2) : 150;
      return [Math.floor(x * 2 ** (-lo / 1200) / hz), Math.ceil(x * 2 ** (hi / 1200) / hz)];
    });
    this.range = [Math.floor(st[0] * .7 / hz), Math.ceil(st[3] * 1.5 / hz)];
    this.hist = [[], [], [], []]; this.cand = [null, null, null, null]; this.last = [-1e9, -1e9, -1e9, -1e9]; this.sens = 3;
  }
  reset() { this.hist = [[], [], [], []]; this.cand.fill(null); }
  // mag: espectro linear; now em ms, chamado a cada 40 ms mais ou menos. Devolve as cordas tocadas.
  step(mag, now) {
    const [a, b] = this.range, med = Float32Array.from(mag.subarray(a, b)).sort()[(b - a) >> 1] || 1e-9, k = 1.35 ** (3 - this.sens), out = [];
    const v = this.band.map(([lo, hi], i) => {
      let p = lo; for (let j = lo; j <= hi; j++) if (mag[j] > mag[p]) p = j;
      const top = mag[p] >= mag[p - 1] && mag[p] >= mag[p + 1] ? mag[p] : 0, h = this.hist[i], ref = h.length < 3 ? Infinity : Math.max(Math.min(...h), med);
      h.push(mag[p]); if (h.length > 7) h.shift();
      return { p, top, ref };
    });
    v.forEach((x, i) => {
      const c = this.cand[i];
      if (!c) { if (x.top > x.ref * 2.3 * k && x.top > med * 6 * k && x.top > 2e-6 && now - this.last[i] > 380) this.cand[i] = { p: x.p, n: 0, max: x.top }; return; }
      // confirma: a corda mantém a nota parada, a fala escorrega
      c.max = Math.max(c.max, x.top); c.n++;
      if (Math.abs(x.p - c.p) > 1 || x.top < c.max * .55) { this.cand[i] = null; return; }
      if (c.n === 4) { this.cand[i] = null; out.push([i, x.top]); }
    });
    const m = Math.max(0, ...out.map(o => o[1]), ...this.cand.map(c => c ? c.max : 0));
    return out.filter(o => o[1] > m * .22).map(o => (this.last[o[0]] = now, o[0]));
  }
}
// Jogo de ritmo: só interessa quando a corda foi tocada, não qual. Reage ao ataque em uns 20 ms.
class BeatEar {
  constructor() { this.hist = []; this.last = -1e9; this.sens = 3; }
  reset() { this.hist = []; }
  // buf: som recente; now em ms, chamado a cada quadro.
  step(buf, now) {
    // média de 16 em 16 tira o chiado; o passo entre médias tira o ronco grave
    let e = 0, prev = 0; const n = buf.length; for (let i = n - 1024; i < n; i += 16) { let m = 0; for (let j = 0; j < 16; j++) m += buf[i + j]; m /= 16; if (i > n - 1024) e += (m - prev) ** 2; prev = m; }
    e = Math.sqrt(e / 63); const h = this.hist, ref = h.length < 3 ? Infinity : Math.min(...h.map(x => x[1])), k = 1.2 ** (3 - this.sens);
    h.push([now, e]); while (now - h[0][0] > 110) h.shift();
    if (e < ref * 1.7 * k || e < 1.5e-4 * k || now - this.last < 170) return false;
    this.last = now; return true;
  }
}
if (typeof module !== 'undefined') Tuner.StringEar = StringEar, Tuner.BeatEar = BeatEar;
if (typeof module !== 'undefined') module.exports = Tuner;
