// Prints, as JSON, what every worksheet, table and conditions-card cell of the Section 5 video scripts reads, so that
// scanwb.py can check that the voice says each one:  node cells.mjs  ->  { "wb-1-v4": [{ shot, card, t, k, text }, ...] }
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TABLES, CLIMB, TFD, CRUISE, compute, perf, perfBlank, fmt, clone, scenario } from '../../../../walkaround/src/wb/data.js';
import { LOADS } from '../../../../walkaround/src/wb/lessons.js';

const V = join(dirname(fileURLToPath(import.meta.url)), '..'), out = {};
const loading = (l) => (typeof l === 'string' ? LOADS[l]() : { ...scenario({}), ...clone(l) });
const perfOf = (P, load) => perf({ ...perfBlank(), ...P }, typeof load === 'number' ? load : compute(loading(load || 's2')).takeoff.w);
function cell(c, k) {
  if (c.type === 'ws') {
    const C = compute(loading(Array.isArray(c.load) ? c.load[0].load : c.load)), [id, q] = k.split('.');
    if (id === 'cg' || id === 'lcg') { const p = id === 'cg' ? C.takeoff : C.landing; return q === 'e' ? `${fmt(p.m, 0)} ÷ ${fmt(p.w, 0)}` : fmt(p.cg, 2); }
    if (C[id]?.w != null) { const p = C[id]; return { w: fmt(p.w, 0), a: '48', m: fmt(p.m, 0), i: fmt(p.m / 1000, 2) }[q]; }
    const r = C.rows.find((x) => x.id === id); return q === 'n' ? '' : { w: fmt(r.w, 0), a: String(+fmt(r.arm, 1)), m: fmt(r.m, 0), i: fmt(r.m / 1000, 2) }[q];
  }
  if (c.type === 'table') {
    const S = { climb: CLIMB, tfd: TFD, cruise: CRUISE }[c.tab], T = S || TABLES[c.tab];
    if (k === 'cap') return T.name.split(/ (?=at )/)[1]; if (k === 'h50') return '50 ft';
    if (k[0] === 'p') { const i = +k.slice(1); return fmt(T.pa ? T.pa[i] : T.rows[i][0]); }
    if (k[0] === 't') return String(T.t[+k.slice(1)]);
    const [i, j, q] = k.slice(1).split('.').map(Number); return q == null ? String(T.rows[i][j]) : fmt(T.rows[i][j][q]);
  }
  if (c.type === 'cond') {
    const P0 = Array.isArray(c.P) ? c.P[0].P : c.P, p = perfOf(P0, c.load), known = (P0.known || {}).oat !== false;
    return { elev: fmt(P0.elev), altim: P0.altim.toFixed(2), pa: fmt(p.pa), oat: known ? fmt(P0.oat) : '', isa: fmt(p.isa, 1), da: known ? fmt(p.da, 0) : '', wind: String(Math.abs(P0.wind || 0) || ''), surf: '', rwy: fmt(P0.rwy), obst: '', margin: String((P0.margin || 0) * 100), w: fmt(p.weight, 0) }[k];
  }
  if (c.type === 'env') return { aft: '47.3', fwd0: '35', fwd1: '41', w0: '1,950', w1: '2,550' }[k];
  if (c.type === 'run') {
    const m = /^([a-z]+)(\d*)$/.exec(k), r = c.runs[+(m[2] || 0)], p = perfOf({ ...(c.P || {}), ...(r.P || {}) }, r.load || c.load);
    return { gr: fmt(p.cor.gr, 0), tot: fmt(p.cor.total, 0), end: fmt(c.rwy || 0), left: fmt((c.rwy || 0) - p.cor.total, 0), mar: '', marn: fmt(p.withMargin || 0, 0) }[m[1]];
  }
  return '';
}
for (const mod of readdirSync(V).filter((d) => /^0\d-/.test(d))) for (let n = 1; n <= 5; n++) {
  const f = join(V, mod, `v${n}`, 'video.json'); if (!existsSync(f)) continue;
  const j = JSON.parse(readFileSync(f, 'utf8')), L = (out[j.id] = []);
  j.shots.forEach((s, i) => (s.cfg?.cards || []).forEach((c, a) => (c.show || []).forEach((x) => [].concat(x.k || []).forEach((k) => { const text = cell(c, k); if (text === undefined) throw new Error(`${j.id} shot ${i + 1}: no value for ${c.type} ${k}`); L.push({ shot: i + 1, card: `${c.type}${a}`, t: x.t, k, text }); }))));
}
console.log(JSON.stringify(out));
