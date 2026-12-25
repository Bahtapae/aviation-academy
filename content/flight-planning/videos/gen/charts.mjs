// node charts.mjs   writes charts.json: where the practice flight's readings lie on the FAA graphs (Figures 40, 37 and 8 of
// FAA-CT-8080-2H), worked out by the same code that draws them in Study (walkaround/src/plan/perfcharts.js, expect.js).
import fs from 'fs';
import { perfCase, perfDays, daChart } from '../../../../walkaround/src/plan/expect.js';
import { chartPath, toPic } from '../../../../walkaround/src/plan/perfcharts.js';
const R = new URL('../../../../planning/data/', import.meta.url), g = (p) => JSON.parse(fs.readFileSync(new URL(p, R)));
const sc = g('scenarios/practice-tqe-sux.json'), ac = g('aircraft/' + sc.aircraft + '.json'), CH = g('charts/perf-akts.json'), out = {};
for (const w of ['takeoff', 'landing']) {
  const c = perfCase(sc, ac, CH, w), m = w === 'takeoff' ? CH.fig40 : CH.fig37, p = chartPath(m, { oat: c.oat, pa: c.pa, weight: c.weight, wind: c.hw });
  out[w] = { oat: c.oat, pa: c.pa, da: c.da, isa: c.isa, weight: c.weight, hw: c.hw, xw: c.xw, roll: p.r.groundRoll, total: p.r.total, pts: p.P.map(([s, v, d]) => { const q = toPic(m, s, v, d); return [s, +q.u.toFixed(1), +q.v.toFixed(1)]; }) };
}
const F = CH.fig8, k = F.cal, fx = (c) => k.x0 + (c * 9 / 5 + 32 - k.f0) * ((k.x1 - k.x0) / (k.f1 - k.f0)), fy = (d) => k.y0 - (d - k.da0) * ((k.y0 - k.y1) / (k.da1 - k.da0));
for (const w of ['takeoff', 'landing']) { const c = out[w], d = daChart(F, c.oat, c.pa); c.f8 = { x: +fx(c.oat).toFixed(1), y0: +fy(0).toFixed(1), y: +fy(d).toFixed(1), da: Math.round(d), left: k.x0 }; }
const D = perfDays(sc, ac, CH); out.days = Object.fromEntries(Object.entries(D).map(([n, d]) => [n, { oat: d.oat, pa: d.pa, da: d.da, roll: d.read.groundRoll, total: d.read.total, weight: d.weight }]));
fs.writeFileSync(new URL('./charts.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out).slice(0, 1800));
