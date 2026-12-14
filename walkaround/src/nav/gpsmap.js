// Section 9, Part 5: a simple schematic GPS moving map over the 3D view, and what it does not tell you.
// The unit here is a fictional basic VFR one: an expired database, no RAIM alerting (AIM 1-1-17: VFR panel-mount and
// hand-held units have none), and no TFRs (they come from NOTAMs: Section 8). "Direct to Cedar Flats" draws a magenta
// line straight through the wildfire TFR over Ridge Pass; the chart and the 3D view show it, the GPS does not.
// Sources: PHAK 16-32 and 16-33 (never rely solely on one system; RAIM, database currency, antenna; "Numerous pilots
// have ventured into airspace they were trying to avoid by using an outdated database"; tips), AIM 1-1-17 (VFR use).
import { REGION, distNm } from '../airspace/geo.js';
import { LEGS, meridianLean, norm360, D2R, trueToMag, trueCourse } from './navgeo.js';
import { RM, phone } from '../airspace/ui-common.js';

const L = LEGS.practice;
const NSV = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}, p = null) => { const e = document.createElementNS(NSV, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const d3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const TFR = REGION.airspace.find((a) => a.id === 'tfr-fire');
// where along the direct line the airplane first touches the TFR (fraction of the leg)
export const TFR_AT = (() => { const s = TFR.shape; for (let t = 0; t <= 1; t += 0.001) { const x = L.a[0] + (L.b[0] - L.a[0]) * t, y = L.a[1] + (L.b[1] - L.a[1]) * t; if (Math.hypot(x - s.cx, y - s.cy) <= s.r) return t; } return null; })();

// the map: track up, the airplane low in the middle, 12 NM across
export function createGpsMap(host, { range = 12 } = {}) {
  const box = document.createElement('div'); box.className = 'gpsmap'; box.setAttribute('role', 'img'); host.appendChild(box);
  const W = phone() ? 170 : 220, H = W;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, box);
  sv('rect', { width: W, height: H, rx: 8, fill: '#0b1220' }, svg);
  const g = sv('g', {}, svg), ov = sv('g', {}, svg);
  sv('path', { d: `M${W / 2},${H * 0.72 - 8}l5,12h-10z`, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1 }, ov);
  const banner = sv('text', { x: W / 2, y: 16, 'font-size': 10.5, 'font-weight': 800, fill: '#FFB020', 'text-anchor': 'middle' }, ov); banner.textContent = 'DATABASE EXPIRED';
  const data = document.createElement('div'); data.className = 'gps-data'; box.appendChild(data);
  function draw(p, trk, gs) {
    g.textContent = '';
    const k = H * 0.62 / range, cx = W / 2, cy = H * 0.72, lean = meridianLean(p[0], p[1]), rot = (trk + lean) * D2R;
    const toS = (x, y) => { const dx = x - p[0], dy = y - p[1], rx = dx * Math.cos(rot) - dy * Math.sin(rot), ry = dx * Math.sin(rot) + dy * Math.cos(rot); return [cx + rx * k, cy - ry * k]; };
    // roads and rivers, faint; airports; the Class D ring; the magenta line
    for (const r of REGION.land.roads) sv('path', { d: 'M' + r.pts.map((q) => toS(...q).map((v) => v.toFixed(1)).join(',')).join('L'), stroke: '#55606e', 'stroke-width': 1.2, fill: 'none' }, g);
    for (const r of REGION.land.rivers) sv('path', { d: 'M' + r.pts.map((q) => toS(...q).map((v) => v.toFixed(1)).join(',')).join('L'), stroke: '#2e6db0', 'stroke-width': 1.2, fill: 'none' }, g);
    const d = REGION.airspace.find((a) => a.id === 'd-xyz').shape, [dx, dy] = toS(d.cx, d.cy); sv('circle', { cx: dx, cy: dy, r: d.r * k, fill: 'none', stroke: '#4c8de0', 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, g);
    for (const ap of REGION.airports) { const [x, y] = toS(ap.x, ap.y); if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue; sv('circle', { cx: x, cy: y, r: 4, fill: 'none', stroke: '#c9d4df', 'stroke-width': 1.6 }, g); const t = sv('text', { x: x + 6, y: y - 5, 'font-size': 9.5, fill: '#c9d4df' }, g); t.textContent = ap.id; }
    const [ax, ay] = toS(...L.a), [bx, by] = toS(...L.b); sv('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: '#E8509F', 'stroke-width': 3 }, g);
    const dis = distNm(p, L.b), dtk = trueToMag(trueCourse(p, L.b)), ete = gs ? dis / gs * 60 : 0;
    data.innerHTML = `<span><b>DTK</b> ${d3(dtk)}°M</span><span><b>TRK</b> ${d3(trueToMag(trk))}°M</span><span><b>DIS</b> ${dis.toFixed(1)} NM</span><span><b>GS</b> ${Math.round(gs)} kt</span><span><b>ETE</b> ${Math.floor(ete)}:${String(Math.round((ete % 1) * 60)).padStart(2, '0')}</span>`;
    box.setAttribute('aria-label', `GPS moving map: direct to Cedar Flats, ${dis.toFixed(1)} nautical miles, desired track ${d3(dtk)} magnetic. Database expired. It shows airports, roads and the Class D ring, but no TFR.`);
  }
  return { draw, remove() { box.remove(); } };
}

export function createGpsAct(api) {
  const { ctx } = api, saved = (api.pr.acts ||= {}).gps ||= {};
  let map = null, raf = 0, t = 0.12;
  const tc = trueCourse(L.a, L.b), gs = 89;
  const at = (f) => [L.a[0] + (L.b[0] - L.a[0]) * f, L.a[1] + (L.b[1] - L.a[1]) * f];
  function put() {
    const p = at(t), g = norm360(tc + meridianLean(p[0], p[1]));
    map?.draw(p, tc, gs);
    ctx.chart.setPlane({ x: p[0], y: p[1], hdg: g, alt: 6500 });
    if (ctx.S) { ctx.S.setPlane({ x: p[0], y: p[1], alt: 6500, hdg: g }, { animate: false }); ctx.S.setView({ target: [p[0], p[1], 6500], az: norm360(g + 180 + 20), el: 26, dist: 15 }, { animate: false }); ctx.S.kick?.(); }
  }
  function fly() {
    cancelAnimationFrame(raf); t = 0.12; const end = TFR_AT - 0.01;
    if (RM()) { t = end; put(); reached(); return; }
    let last = 0; const step = (now) => { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; t = Math.min(end, t + dt * 0.055); put(); if (t < end) raf = requestAnimationFrame(step); else reached(); };
    raf = requestAnimationFrame(step);
  }
  function reached() { saved.flown = true; api.save(); api.live('The magenta line runs straight into the TFR over Ridge Pass. The GPS showed nothing; the chart and the 3D view do.'); api.redraw(); api.focus('.mq'); }
  const Q = { q: 'The magenta line goes straight into the TFR. What now?', choices: [
    ['Follow the magenta line: the GPS would show it if it mattered.', 'No. This unit shows no TFRs, and its database is out of date. The PHAK: if the database is not current, disregard the moving map for critical navigation decisions (16-32).'],
    ['Go by the chart and the NOTAMs: stay out, and turn for a way round or another airport (Part 6).', 'Right. The GPS is one tool. The chart, the NOTAM and what you see outside decide where you go. Never rely solely on one system (PHAK 16-32).'],
    ['Keep going, but climb: the GPS altitude will show when you are clear.', 'No. Do not trust GPS altitude for this, and the TFR goes up to 7,500 ft MSL. Go by the chart and the NOTAM.']], answer: 1 };
  return {
    enter() {
      ctx.chart.setRoute([L.a, L.b], { label: null }); ctx.chart.setTfr(true); ctx.S?.setTfr?.(true);
      ctx.chart.setView([L.b[0] - 2, L.a[1] - 9, L.a[0] + 3, L.b[1] + 7], { animate: false });
      map = createGpsMap(ctx.stage || ctx.world); t = saved.flown ? TFR_AT - 0.01 : 0.12; put();
    },
    html() {
      const pk = saved.pick;
      return `<p class="say">A GPS gives your position, groundspeed and the distance and time to a waypoint, anywhere, all the time. But a basic VFR unit (the map over the 3D view) has limits the PHAK and the AIM spell out:</p>
        <ul class="say"><li><b>No integrity alarm.</b> Many VFR receivers and all hand-held units have no RAIM alerting: if the position goes wrong, nothing tells you (PHAK 16-32, AIM 1-1-17).</li>
          <li><b>The database.</b> There is no rule that a VFR database must be current, but an old one can show old airspace: “Numerous pilots have ventured into airspace they were trying to avoid by using an outdated database” (PHAK 16-32). With an expired one, disregard the moving map for critical decisions.</li>
          <li><b>The antenna.</b> A suction-cup antenna inside the window can lose the satellites behind the airplane’s structure.</li>
          <li><b>Keep the chart open.</b> “Do not solely rely on GPS for VFR navigation… Minimize head-down time” (AIM 1-1-17). A student staring at the magenta line falls behind the airplane: the chart and the window keep you ahead of it.</li></ul>
        <p class="say">This unit says <b>Direct to Cedar Flats</b>. Fly the magenta line and watch the chart.</p>
        ${saved.flown ? `<div class="mq-list"><div class="mq"><p class="mq-q">${Q.q}</p><div class="mq-c" role="group" aria-label="Answers">${Q.choices.map(([l], i) => `<button type="button" data-a="q" data-k="${i}" class="${pk == null ? '' : i === Q.answer ? 'ok' : i === pk ? 'no' : ''}" aria-pressed="${pk === i}">${l}</button>`).join('')}</div>
          ${pk != null ? `<p class="mq-why ${pk === Q.answer ? 'ok' : 'no'}" role="status"><b>${pk === Q.answer ? 'Yes.' : 'Not quite.'}</b> ${Q.choices[pk][1]}</p>` : ''}</div></div>` : ''}`;
    },
    foot() { return `<button type="button" class="${saved.flown ? '' : 'primary'}" data-a="fly" ${saved.flown ? '' : 'data-primary'}>${saved.flown ? 'Fly it again' : 'Fly the magenta line'}</button>`; },
    click(b) {
      if (b.dataset.a === 'fly') { ctx.showWorld?.(); fly(); }
      if (b.dataset.a === 'q') { const k = +b.dataset.k; saved.pick = k; if (k === Q.answer) saved.done = true; else api.miss('gps-only'); api.save(); api.live(`${k === Q.answer ? 'Yes.' : 'Not quite.'} ${Q.choices[k][1]}`); api.redraw(); }
    },
    done: () => !!saved.done,
    state: () => ({ flown: !!saved.flown, pick: saved.pick ?? null, t, map: !!map, tfrAt: TFR_AT }),
    stop() { cancelAnimationFrame(raf); map?.remove(); map = null; ctx.chart.setTfr(false); ctx.S?.setTfr?.(false); ctx.chart.setPlane(null); ctx.S?.setPlane(null, { animate: false }); },
  };
}
