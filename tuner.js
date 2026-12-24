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
    if (rms < 0.002) return { f: 0, clarity: 0, rms };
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
if (typeof module !== 'undefined') module.exports = Tuner;
