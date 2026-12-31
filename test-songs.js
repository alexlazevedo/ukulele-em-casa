const { SONGS, HITS, parseSong, parseTab } = require('./songs.js'), { CH } = require('./data.js'), assert = require('assert');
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
// Tablatura colada, com melodia de domínio público (Ode à alegria)
const ode = 'Parte 1\nA|---------------\nE|-0---0---1---3-\nC|---------------\nG|---------------\n\nA|-----12-|-0-\nE|-3p1----|-0-\nC|--------|-0-\nG|--------|-2-';
const tb = parseTab(ode); assert.equal(tb.bad, 0); assert.equal(tb.rows.length, 2);
assert.deepEqual(tb.rows[0].notes.map(n => [n.t, n.st[0][1], n.d]), [[0, 0, 1], [1, 0, 1], [2, 1, 1], [3, 3, 1]]);
assert.deepEqual(tb.rows[1].notes.map(n => [n.st, n.tec]), [[[[2, 3]], ''], [[[2, 1]], 'p'], [[[1, 12]], ''], [[[4, 2], [3, 0], [2, 0], [1, 0]], '']]);
assert.deepEqual(parseTab(ode.replace(/--/g, '—')), tb); assert.deepEqual(parseTab(ode.replace(/[AECG]\|/g, '')).rows[0], tb.rows[0]);
assert.equal(parseTab('uma letra qualquer\nsem tab').rows.length, 0); assert.equal(parseTab('A|-0-\nE|-0-\nC|-0-').bad, 1);
// Ritmo exato: 6 espaços por tempo, com pausa no começo e no fim do bloco
const ex = parseTab('1 tempo = 6 espaços, 110 bpm\nA|------------|------\nE|------0---1-|3-----\nC|------------|------\nG|------------|------');
assert(ex.exact); assert.equal(ex.bpm, 110); assert.equal(ex.rows[0].len, 3); assert.deepEqual(ex.rows[0].notes.map(n => [n.t, +n.d.toFixed(3)]), [[1, .667], [10 / 6, .333], [2, 1]]); assert(!tb.exact);
console.log('ok');
