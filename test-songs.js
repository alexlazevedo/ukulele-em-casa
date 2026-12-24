const { SONGS, HITS, parseSong } = require('./songs.js'), { CH } = require('./data.js'), assert = require('assert');
for (const s of SONGS) {
  const p = parseSong(s); assert.equal(p.len % s.beats, 0, s.id + ' ' + p.len); assert.equal(s.pat.length, s.beats * 2, s.id);
  for (const [, c] of p.chords) assert(CH[c], c);
  let on = 0, tot = 0, off = [];
  const starts = {}; for (const x of p.tk) starts[x.line] ??= x.t; assert(Object.values(starts).every(Number.isInteger), s.id);
  for (const x of p.tk) { if (x.midi == null) continue; assert(x.midi >= 60 && x.midi <= 79, s.id);
    if ((x.t - s.pickup) % s.beats === 0 && x.ch) { tot++; const pcs = CH[x.ch].frets.map((f, i) => ([7, 0, 4, 9][i] + f) % 12); pcs.includes(x.midi % 12) ? on++ : off.push(x.syl + '/' + x.ch); } }
  console.log(s.id, p.len / s.beats, 'compassos', tot ? `notas fortes no acorde ${on}/${tot} ${off}` : 'sem melodia');
}
for (const h of HITS) { assert.equal(h.pat.length, h.beats * 2); for (const [, c] of h.sec) c.split(' ').forEach(x => assert(CH[x], x)); }
console.log('ok');
