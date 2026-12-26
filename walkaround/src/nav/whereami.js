// Section 9, Parts 4 and 6: "Where am I?". The 3D view drops the student somewhere near the route, looking out ahead
// (no airplane, no names in 3D), and they tap the chart where they think they are; then both views show where they
// really were and how many NM off the guess was. Hints point at what can be seen: the lake's shape, the river, the
// highway junction, the radio mast, the gap in the Ridge. Pilotage as a game (PHAK 16-12: "navigation by reference to
// landmarks or checkpoints").
//   { haze: 4 }   a haze day: 4 SM visibility (legal VFR in most airspace, PHAK/14 CFR 91.155; here only to show why
//                 big checkpoints matter). The haze is drawn as walls of mist round the drop point (heights in the
//                 region are stretched 8 times, so the scene's own fog would hide the ground under the airplane).
//   { vor: true } Part 6: the VOR instrument too. Center the needle with FROM, draw that radial on the chart: you are
//                 somewhere on that line; a landmark across it says where (a "fix" from one line and one landmark).
import { Q as C, result } from './qhtml.js';
import * as THREE from 'three';
import { features, ftToUnits, distNm } from '../airspace/geo.js';
import { LEGS, meridianLean, norm360, D2R, alongLeg, elevFt, BOUNDS } from './navgeo.js';
import { rng, newSeed, sdiff } from './navmath.js';
import { cdi as cdiRead, onRadial, VOR, radialAt } from './vormath.js';
import { createCDI } from './cdi.js';
import { RM, phone } from '../airspace/ui-common.js';

const U = (ft) => ftToUnits(ft);
const L = LEGS.practice;
const FEATS = features();
const byId = new Map(FEATS.map((f) => [f.id, f]));
// what can be seen, and how a pilot would describe it (never its name on the chart: that is the student's job)
const LOOKS = {
  lake: 'an oval lake', 'river:North Fork': 'a river running north and south', 'river:Ridge Creek': 'a creek running east and west', 'lm:jct': 'two highways crossing: a four-lane road and a two-lane one',
  'road:9': 'a four-lane highway running north and south', 'road:26': 'a two-lane highway running east and west', 'obst:twr-ridge': 'a tall red-and-white radio mast', pass: 'a gap in the long ridge, with a road through it',
  peak: 'the high end of a long north–south ridge', 'lm:elevator': 'a grain elevator by a town', 'lm:watertank': 'a water tank on a hill', 'town:AVIATIONARY': 'a town with an airport beside it', 'town:Cedar Flats': 'a small town with an airport on its east side',
  'town:Northfork': 'a small town on a river', 'apt:KXYZ': 'an airport with two runways', 'apt:KXYW': 'a small airport', 'apt:KXYN': 'an airport by a river', 'town:Lakeside': 'a small town east of a lake', 'road:83': 'a highway running north and south', 'lm:farm': 'a red barn and a silo (not on the chart)',
};
// the nearest point of a feature to (x, y)
function nearPt(f, x, y) {
  if (!f.pts) return [f.x, f.y];
  let best = null, bd = 1e9;
  for (let i = 0; i < f.pts.length - 1; i++) { const [ax, ay] = f.pts[i], [bx, by] = f.pts[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; } }
  return best;
}
const side = (rel) => { const a = Math.abs(rel), lr = rel < 0 ? 'left' : 'right'; return a < 18 ? 'straight ahead' : a < 60 ? `ahead, on the ${lr}` : a < 110 ? `off to the ${lr}` : null; };
// the hints for a drop: what is in front, nearest first. vis: how far one can see (NM)
export function hintsFor(d, vis = 12) {
  const out = [];
  for (const id of Object.keys(LOOKS)) {
    const f = byId.get(id); if (!f) continue;
    const [px, py] = nearPt(f, d.x, d.y), dist = Math.hypot(px - d.x, py - d.y); if (dist > vis || dist < 0.3) continue;
    const brgG = Math.atan2(px - d.x, py - d.y) / D2R, rel = sdiff(brgG, d.hdgG), where = side(rel); if (!where) continue;
    out.push({ id, dist, rel, say: `${LOOKS[id].charAt(0).toUpperCase() + LOOKS[id].slice(1)}, ${where}, about ${Math.max(1, Math.round(dist))} NM away.`, score: dist * (f.pts ? 1.2 : 1) });
  }
  return out.sort((a, b) => a.score - b.score);
}
// a drop: somewhere within 6 NM of the course line, from 2 NM before Cedar Flats back to 2 NM out of Aviationary,
// heading roughly along the leg (either way). Seeded, so a saved drop comes back the same.
export function dropOf(seed, { vor = false, vis = 12 } = {}) {
  const R = rng(seed);
  for (let k = 0; k < 400; k++) {
    const t = 0.08 + R() * 0.84, off = (R() * 2 - 1) * (vor ? 9 : 6), gx = L.b[0] - L.a[0], gy = L.b[1] - L.a[1], n = Math.hypot(gx, gy), ux = gx / n, uy = gy / n;
    const x = L.a[0] + gx * t - uy * off, y = L.a[1] + gy * t + ux * off;
    if (vor && (distNm([VOR.x, VOR.y], [x, y]) < 6)) continue;
    const back = R() < 0.3, hdgG = norm360(Math.atan2(gx, gy) / D2R + (back ? 180 : 0) + (R() * 2 - 1) * 35);
    const d = { seed, x, y, alt: 6500, hdgG };
    // not with high ground close ahead: with the heights stretched 8 times, a slope a mile or two ahead fills the
    // windshield and hides everything else
    let hi = 0; for (const r of [0.4, 1, 1.8, 2.8, 4]) for (const a of [-30, -12, 0, 12, 30]) { const h = (hdgG + a) * D2R; hi = Math.max(hi, elevFt(x + Math.sin(h) * r, y + Math.cos(h) * r)); }
    if (hi > d.alt - 2300) continue;
    // and looking over the land, not off its edge: the land runs at least 20 NM ahead
    { const h = hdgG * D2R, fx = x + Math.sin(h) * 20, fy = y + Math.cos(h) * 20; if (fx < BOUNDS[0] || fx > BOUNDS[2] || fy < BOUNDS[1] || fy > BOUNDS[3]) continue; }
    if (hintsFor(d, vis).length < 2) continue;                       // at least two things to find, in the day's visibility
    return d;
  }
  return { seed, x: -12, y: 0, alt: 6500, hdgG: 276 };
}
export const scoreOf = (nm) => (nm <= 1.5 ? 'Spot on' : nm <= 3 ? 'Close' : nm <= 6 ? 'In the area' : 'Lost');

// ---------------------------------------------------------------- the haze: walls of mist round a point
function makeHaze(S, x, y, sm) {
  const g = new THREE.Group(); g.name = 'nav-haze';
  const r = sm / 1.15078, top = U(16000), bot = U(800), n = 7;
  for (let i = 0; i < n; i++) {
    const rr = r * (0.6 + i * 0.22), m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, top - bot, 72, 1, true), new THREE.MeshBasicMaterial({ color: '#cfd6dc', transparent: true, opacity: 0.16 + i * 0.02, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    m.position.set(x, (top + bot) / 2, -y); m.renderOrder = 60 + i; g.add(m);
  }
  // a lid of mist over the far land, so the walls do not show a hard top
  const lid = new THREE.Mesh(new THREE.RingGeometry(r * 0.9, r * 4, 72), new THREE.MeshBasicMaterial({ color: '#d8dee3', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  lid.rotation.x = -Math.PI / 2; lid.position.set(x, top, -y); lid.renderOrder = 70; g.add(lid);
  S.scene.add(g); return g;
}

export function createWhereAct(api, { tick = 'where', drops = 3, haze = null, vor = false } = {}) {
  const { ctx } = api;
  const saved = (api.pr.acts ||= {})[tick] ||= { n: 0, list: [] };
  const st = { drop: null, guess: null, hints: 0, result: null, hz: null, cdi: null, obs: 360, drawn: null, down: null, crossOn: false };
  const visNm = haze ? haze / 1.15078 + 0.6 : 11;
  function newDrop() { saved.cur = { seed: newSeed() }; api.save(); }
  if (!saved.cur && saved.n < drops) newDrop();
  const curDrop = () => (saved.cur ? dropOf(saved.cur.seed, { vor, vis: visNm }) : null);
  st.drop = curDrop();

  // ---------------------------------------------------------------- the chart: taps, the crosshair, marks
  const svg = ctx.chart.el, LX = ctx.chart.layer(), NSV = 'http://www.w3.org/2000/svg';
  const gLine = document.createElementNS(NSV, 'path'); gLine.setAttribute('class', 'wa-line nss'); gLine.setAttribute('d', 'M0,0'); gLine.style.display = 'none'; LX.appendChild(gLine);
  const rLine = document.createElementNS(NSV, 'path'); rLine.setAttribute('class', 'wa-radial nss'); rLine.setAttribute('d', 'M0,0'); rLine.style.display = 'none'; LX.appendChild(rLine);
  const cross = document.createElement('div'); cross.className = 'wa-cross'; cross.setAttribute('aria-hidden', 'true'); cross.hidden = true; ctx.chart.host.appendChild(cross);
  const onDown = (e) => { st.down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onClick = (e) => {
    if (!st.drop || st.result || !ctx.S) return; const d = st.down; st.down = null;   // no answers before the view is there
    if (d && (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 900)) return;   // a drag, not a tap
    if (e.target.closest?.('.as-chart-over, button')) return;
    answer(ctx.chart.toNm(e.clientX, e.clientY));
  };
  svg.addEventListener('pointerdown', onDown, true); svg.addEventListener('click', onClick, true);

  // ---------------------------------------------------------------- the 3D view: out the windshield
  function look() {
    const d = st.drop, S = ctx.S, W = ctx.W; if (!d) return;
    ctx.lockPick(true); document.body.classList.add('where-on');
    ctx.chart.setPlane(null); ctx.chart.setMark(null); ctx.chart.highlightFeature(null);
    if (!S || !W) return;
    S.setPlane(null, { animate: false }); W.clear(); W.showLandmarkTags(false); S.setDaySky?.(true);
    // out the windshield: the camera at the airplane, looking ahead along the heading a little below the horizon
    // (the heights are stretched, so a point on the ground 7 NM ahead would look far too steeply down)
    const D = 12, EL = 11, hd = d.hdgG * D2R, ah = [d.x + Math.sin(hd) * D, d.y + Math.cos(hd) * D];
    const tFt = (ftToUnits(d.alt) - D * Math.tan(EL * D2R)) / ftToUnits(1);
    S.setView({ target: [ah[0], ah[1], tFt], az: norm360(d.hdgG + 180), el: EL, dist: D / Math.cos(EL * D2R) }, { animate: false });
    if (st.hz) { S.scene.remove(st.hz); st.hz = null; }
    if (haze) st.hz = makeHaze(S, d.x, d.y, haze);
    S.kick?.();
  }
  function reveal() {
    const d = st.drop, g = st.guess, S = ctx.S;
    document.body.classList.remove('where-on'); ctx.lockPick(false); S?.setDaySky?.(false);
    ctx.chart.setMark([{ x: d.x, y: d.y, text: 'You were here', tone: 'good' }, { x: g[0], y: g[1], text: `Your guess · ${st.result.nm.toFixed(1)} NM off`, tone: 'warn' }]);
    gLine.setAttribute('d', `M${g[0].toFixed(3)},${(-g[1]).toFixed(3)}L${d.x.toFixed(3)},${(-d.y).toFixed(3)}`); gLine.style.display = '';
    const x0 = Math.min(d.x, g[0]) - 4, x1 = Math.max(d.x, g[0]) + 4, y0 = Math.min(d.y, g[1]) - 4, y1 = Math.max(d.y, g[1]) + 4;
    ctx.chart.setView([x0, y0, x1, y1], { animate: !RM() });
    ctx.chart.setPlane({ x: d.x, y: d.y, hdg: d.hdgG, alt: d.alt });
    if (S) { S.setPlane({ x: d.x, y: d.y, alt: d.alt, hdg: d.hdgG }, { animate: false }); ctx.W?.showLandmarkTags(true);
      S.setView({ target: [d.x, d.y, 3500], az: norm360(d.hdgG + 180 + 20), el: 48, dist: 22 }, { animate: !RM() }); }
  }
  function answer(p) {
    if (!st.drop || st.result) return;
    const nm = Math.hypot(p[0] - st.drop.x, p[1] - st.drop.y);
    st.guess = p; st.result = { nm, score: scoreOf(nm) };
    saved.n++; saved.list.push({ nm: Math.round(nm * 10) / 10, hints: st.hints, haze: !!haze, vor }); if (saved.list.length > 50) saved.list.splice(0, saved.list.length - 50);
    if (saved.n >= drops) saved.done = true;
    if (nm > 3) api.miss(vor ? 'where-vor' : haze ? 'where-haze' : 'where');
    delete saved.cur; api.save();
    reveal(); api.live(`${st.result.score}: your guess was ${nm.toFixed(1)} nautical miles from where you were.`);
    api.redraw(); api.focus('[data-a="next"]');
  }
  function next() {
    st.result = null; st.guess = null; st.hints = 0; st.drawn = null; rLine.style.display = 'none'; gLine.style.display = 'none';
    newDrop(); st.drop = curDrop(); ctx.chart.setMark(null); ctx.chart.setView(viewAll(), { animate: !RM() });
    if (st.cdi) st.cdi.setObs(360);
    look(); readCdi(); api.redraw(); api.focus('h2'); api.live('A new drop. Look out ahead, then tap the chart where you think you are.');
  }
  const viewAll = () => [L.b[0] - 6, Math.min(L.a[1], L.b[1]) - 11, L.a[0] + 6, Math.max(L.a[1], L.b[1]) + 11];
  // the VOR: read where the airplane is (the instrument does not need the heading)
  function readCdi() { if (st.cdi && st.drop) st.cdi.set(cdiRead(st.cdi.obs, st.drop.x, st.drop.y)); }
  function drawRadial() {
    const obs = st.cdi.obs, c = cdiRead(obs, st.drop.x, st.drop.y), far = onRadial(obs, 40);
    st.drawn = { obs, flag: c.flag, dev: c.dev };
    rLine.setAttribute('d', `M${VOR.x.toFixed(3)},${(-VOR.y).toFixed(3)}L${far[0].toFixed(3)},${(-far[1]).toFixed(3)}`); rLine.style.display = '';
    const good = c.flag === 'FROM' && Math.abs(c.dev) <= 2;
    if (!good) api.miss(c.flag === 'TO' ? 'vor-to-from' : 'vor-center');
    api.live(good ? `The ${String(obs).padStart(3, '0')} radial is drawn on the chart: you are somewhere on that line.` : c.flag === 'TO' ? 'The flag says TO: the line drawn is the course to the station, and you are on the opposite side. Turn the knob 180°, until the needle centers with FROM.' : 'The needle is not centered: the line drawn is not your radial. Turn the knob until the needle centers with FROM.');
    api.redraw();
  }

  // ---------------------------------------------------------------- the card
  function html() {
    if (!ctx.S) return document.body.classList.contains('no3d') ? '<p class="say">This one needs the 3D view, and it could not start on this device. Try another browser, or skip it for now.</p>'
      : '<p class="say" role="status">The 3D view is still loading. Your view out of the windshield appears here in a moment.</p>';
    const done = saved.n, d = st.drop, r = st.result, hs = d ? hintsFor(d, visNm) : [];
    const endless = !Number.isFinite(drops), shown = endless ? saved.list.slice(-8) : saved.list;   // Explore's endless game: the last 8
    const list = saved.list.length ? `<p class="muted">${endless ? 'Your last drops' : 'Your drops'}: ${shown.map((q) => `${q.nm.toFixed(1)} NM`).join(' · ')}${saved.done ? ' · done' : ''}</p>` : '';
    if (r) return `${C.result({ ok: r.nm <= 3, word: `${r.score}: ${r.nm.toFixed(1)} NM off.`, [r.nm <= 3 ? 'why' : 'mine']: `${r.nm <= 1.5 ? 'You matched the land to the chart.' : r.nm <= 3 ? 'Close: within a few miles is a good start; the next checkpoint would pin it down.' : 'Look at what was around you on the chart: the shapes you could see from the windshield are there.'}${st.hints ? ` (With ${st.hints} hint${st.hints > 1 ? 's' : ''}.)` : ''}`, more: haze && r ? '<p class="qc-why">In haze the small things vanish first. The lake, the river and the highways still showed; the barn and the tank did not. That is why checkpoints should be big ones (PHAK 16-12).</p>' : '' })}
        ${list}<p class="muted">${endless ? `${done} drop${done === 1 ? '' : 's'} so far` : `${Math.min(done, drops)} of ${drops} drops${saved.n > drops ? ` (${saved.n} in all)` : ''}`}.</p>`;
    return `<p class="say">${haze ? `Visibility today is about ${haze} SM in haze. ` : ''}You are at 6,500 ft somewhere near the course line, looking ahead. Drag the 3D view to look around; nothing in 3D has its name on.</p>${C.ask('Where are you?', { id: 'ask' })}${C.todo(phone() && !endless ? 'Look around in 3D. Then press Chart over the picture and tap where you think you are.' : 'Click the chart where you think you are.')}
      ${vor ? `<div class="wa-vor"><p class="say">The VOR is tuned to XYZ (112.7) and identified. Turn the knob until the needle centers with <b>FROM</b>, then draw that radial on the chart.</p><div class="wa-cdi"></div>
        <p><button type="button" data-a="radial">Draw the ${String(st.cdi?.obs ?? 360).padStart(3, '0')} radial on the chart</button></p>
        ${st.drawn ? `<p class="${st.drawn.flag === 'FROM' && Math.abs(st.drawn.dev) <= 2 ? 'say' : 'trap'}">${st.drawn.flag === 'FROM' && Math.abs(st.drawn.dev) <= 2 ? `You are on the ${String(st.drawn.obs).padStart(3, '0')} radial: somewhere on the blue line. What you see ahead says where along it.` : st.drawn.flag === 'TO' ? 'With TO, the line you drew points to the station from the other side: you are not on it. Turn the knob 180°.' : 'The needle was not centered, so that line is not where you are.'}</p>` : ''}</div>` : ''}
      ${hs.length ? `<div class="qc-clue">${hs.slice(0, st.hints).map((h, i) => `<p class="clue"><b>Hint ${i + 1}:</b> ${h.say}</p>`).join('')}${st.hints < Math.min(2, hs.length) ? `<button type="button" class="qc-link" data-a="hint">Give me a hint (${st.hints + 1} of ${Math.min(2, hs.length)})</button>` : ''}</div>` : ''}
      <p class="muted">${phone() ? 'Or move' : 'No mouse? Move'} the chart ${phone() ? '' : 'with the arrow keys '}so the + is where you think you are, then use “Answer at the +”.</p>
      ${list}<p class="muted">Drop ${endless ? done + 1 : `${Math.min(done + 1, Math.max(drops, done + 1))}${done < drops ? ` of ${drops}` : ''}`}.</p>`;
  }
  function foot() {
    if (!ctx.S) return '';
    if (st.result) return `<button type="button" class="${saved.done ? '' : 'primary'}" data-a="next" ${saved.done ? '' : 'data-primary'}>${saved.done ? 'Another drop' : 'Next drop'}</button>`;
    return `<button type="button" data-a="center">Answer at the +</button>`;
  }
  function click(b) {
    const a = b.dataset.a;
    if (a === 'hint') { st.hints++; api.redraw(); api.focus('.clue:last-of-type'); return; }
    if (a === 'next') return next();
    if (a === 'center') { const v = ctx.chart.view; answer([v.x + v.w / 2, -(v.y + v.h / 2)]); return; }
    if (a === 'radial') return drawRadial();
  }
  return {
    enter() {
      ctx.chart.setRoute([L.a, L.b], { label: null }); ctx.S?.setRoute?.([L.a, L.b]);
      if (st.result) { reveal(); return; }
      if (!st.drop) { if (saved.n >= drops) newDrop(); st.drop = curDrop(); }
      ctx.chart.setView(viewAll(), { animate: false }); look(); cross.hidden = false;
    },
    html, foot, click,
    mount(body) {
      cross.hidden = !!st.result || !ctx.S;
      if (vor) { const h = body.querySelector('.wa-cdi'); if (h) { const obs = st.cdi?.obs ?? 360; st.cdi?.dispose(); st.cdi = createCDI(h, { obs, size: 190, onObs: () => { readCdi(); const btn = body.querySelector('[data-a="radial"]'); if (btn) btn.textContent = `Draw the ${String(st.cdi.obs).padStart(3, '0')} radial on the chart`; } }); readCdi(); } }
    },
    done: () => !!saved.done,
    // the step opened before the 3D view was ready (a link straight to it, or a reload): look out now, or show the answer
    on3d() { if (st.result) reveal(); else if (st.drop) { look(); cross.hidden = false; } api.redraw(); },
    state: () => ({ n: saved.n, done: !!saved.done, drop: st.drop ? { ...st.drop } : null, result: st.result ? { ...st.result } : null, hints: st.hints, hintList: st.drop ? hintsFor(st.drop, visNm).map((h) => h.id) : [], haze: !!st.hz, obs: st.cdi?.obs ?? null, cdi: st.cdi ? st.cdi.reading : null, drawn: st.drawn, list: saved.list.slice(), radialHere: st.drop ? radialAt(st.drop.x, st.drop.y) : null }),
    answer, setObs: (o) => { st.cdi?.setObs(o); readCdi(); },
    stop() {
      svg.removeEventListener('pointerdown', onDown, true); svg.removeEventListener('click', onClick, true);
      gLine.remove(); rLine.remove(); cross.remove(); st.cdi?.dispose();
      if (st.hz) { ctx.S?.scene.remove(st.hz); st.hz.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); st.hz = null; }
      document.body.classList.remove('where-on'); ctx.lockPick(false); ctx.chart.setMark(null); ctx.chart.setPlane(null);
      ctx.W?.showLandmarkTags(true); ctx.S?.setPlane(null, { animate: false }); ctx.S?.setDaySky?.(false); ctx.S?.kick?.();
    },
  };
}
export { alongLeg };
