// Step 7's 3D stage: Section 5's loading scene (the Blender Cessna 172 with its people, bags and fuel), driven by this
// module's loading. It is only a picture: every number on the page is the FAA sample airplane's. Loaded lazily (its
// own chunk with three.js) the first time Step 7 shows the airplane, then kept, and paused while hidden.
import * as THREE from 'three';
import { createScene } from '../wb/scene.js';
import { initFallback, refreshFallback, isFallback } from '../fallback3d.js';

const SEAT_LOAD = { pilot: 'pilot', front: 'front_passenger', rearL: 'rear_passenger_l', rearR: 'rear_passenger_r' };
let S = null;                       // the scene, made once
const H = { onPick: null, onReady: null, bounds: null, alt: null };   // the current page's callbacks
let readyP = null;

/** start (or wake) the 3D stage. opts: { bounds(), onPick(p), alt(box) (the 2D seat map when 3D can't run), host } */
export function mount(opts) {
  Object.assign(H, opts);
  const stage = document.getElementById('stage'), labels = document.getElementById('labels');
  stage.hidden = false; labels.hidden = false; document.body.classList.add('s3d');
  // the no-3D panel belongs to the page part on screen now
  const fb = window.__fb3d?.el; if (fb && opts.host && fb.parentElement !== opts.host) opts.host.appendChild(fb);
  initFallback({ page: 'planning', stage, host: opts.host, cls: 'plan-fb', what: 'the seat map below, the table and the envelope', alt: (box) => H.alt?.(box) });
  if (!S) {
    readyP = new Promise((res) => {
      S = createScene({ bounds: () => H.bounds?.(), onPick: (p) => H.onPick?.(p), onReady: () => { res(); H.onReady?.(); }, onError: (e) => { console.error(e); res(); } });
    });
    S.ruler(false); S.datum(false);
  } else { S.pause(false); if (S.ready) queueMicrotask(() => H.onReady?.()); }
  return api;
}
export function unmount() {
  if (S) { S.pause(true); S.clearLabels(); S.highlight(null); }
  document.getElementById('stage').hidden = true; const lb = document.getElementById('labels'); lb.hidden = true; lb.style.clipPath = ''; document.body.classList.remove('s3d');
}
const api = {
  get scene() { return S; }, get ready() { return !!S?.ready; }, whenReady: () => readyP, isFallback,
  refreshAlt: () => refreshFallback(),
  view(name) { if (S?.ready) S.view(name); },
  /** show a loading: def (people, bags) and L (seat, bag, fuel); labels name who and what is where */
  show(def, L, ac) {
    if (!S) return;
    const seats = { pilot: 0, front: 0, rearL: 0, rearR: 0 }, who = {};
    for (const p of def.people) { const s = L.seat[p.id]; if (!s || s === 'off') continue; seats[s] = p.weight; who[s] = p; for (const x of p.shows || []) if (x !== s) { seats[x] = 1; who[x] = who[x] || null; } }
    const bags = ['duffel', 'carryon', 'backpack'].map((id) => { const b = def.bags.find((x) => x.id === id); return { id, lb: b ? b.weight : 0, at: b && L.bag[id] === 'baggage' ? 'b1' : 'ramp' }; });
    const total = ac.stations.fuelMain.maxGal + ac.stations.fuelAux.maxGal, gal = L.fuel.mainGal + L.fuel.auxGal;
    S.setLoading({ seats, bags, fuelGal: gal, showFuelGal: (gal / total) * 53 });
    S.clearLabels('p-'); S.clearLabels('b-'); S.clearLabels('f-');
    for (const [s, p] of Object.entries(who)) if (p) S.setLabel('p-' + s, { at: () => S.loadPos(SEAT_LOAD[s], 0.06), html: `${esc(p.name.replace(/ \(pilot\)$/, ''))} <b>${p.weight} lb</b>`, cls: 'who' });
    const inBag = def.bags.filter((b) => L.bag[b.id] === 'baggage');
    if (inBag.length) S.setLabel('b-all', { at: () => S.anchorPos('baggage_1', 0.45), html: `Bags <b>${inBag.reduce((a, b) => a + b.weight, 0)} lb</b>`, cls: 'bags' });
    if (gal > 0) S.setLabel('f-all', { at: () => tankTop(), html: `Fuel <b>${gal} gal</b>`, cls: 'fuel', side: 'up' });
  },
  /** while dragging: the valid places glow; the one under the pointer glows bright */
  hover(kind, target) {
    if (!S) return;
    const soft = kind === 'person' ? ['front', 'rear'] : kind === 'bag' ? ['b1'] : kind === 'fuel' ? ['fuel'] : [];
    const act = !target ? null : target === 'baggage' ? 'b1' : target === 'fuel' ? 'fuel' : target === 'pilot' || target === 'front' ? 'front' : target === 'rearL' || target === 'rearR' ? 'rear' : null;
    S.highlight(act, { soft });
  },
  endHover() { S?.highlight(null); },
  /** where a place is on screen (the middle of its glowing zone): for the tests and for hints */
  screenOf(target) {
    if (!S?.ready) return null;
    const nm = { pilot: 'WB_Zone_Pilot_Seat', front: 'WB_Zone_Front_Passenger_Seat', rearL: 'WB_Zone_Rear_Seat', rearR: 'WB_Zone_Rear_Seat', baggage: 'WB_Zone_Baggage_1_Floor' }[target];
    let p = null;
    if (target === 'fuel') { const t = S.fuelTanks?.[0]; if (t) { _b.setFromObject(t.mesh); p = _b.getCenter(new THREE.Vector3()); } } else if (nm && S.nodes[nm]) {
      _b.setFromObject(S.nodes[nm]); if (_b.isEmpty()) return null; p = _b.getCenter(new THREE.Vector3());
      if (target === 'rearL' || target === 'rearR') { const C = S.np.byName('C172S'), lp = C.worldToLocal(p.clone()); lp.x = (target === 'rearL' ? 1 : -1) * 0.25; p = C.localToWorld(lp); }
    }
    return p ? S.project(p) : null;
  },
  /** what is under a screen point: a seat id, 'baggage', 'fuel' or null */
  targetAt(x, y) {
    if (!S?.ready || isFallback()) return null;
    const p = S.pickAt(x, y); if (!p) return null;
    if (p.kind === 'seat') return p.id;
    if (p.kind === 'bag') return 'baggage';
    if (p.kind === 'station') {
      if (p.id === 'fuel') return 'fuel'; if (p.id === 'b1' || p.id === 'b2') return 'baggage';
      const C = S.np?.byName('C172S'), lp = C && p.point ? C.worldToLocal(p.point.clone()) : null, left = lp ? lp.x > 0 : true;
      if (p.id === 'front') return left ? 'pilot' : 'front';
      if (p.id === 'rear') return left ? 'rearL' : 'rearR';
    }
    return null;
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const _b = new THREE.Box3(), _v = new THREE.Vector3();
function tankTop() {
  const t = S?.fuelTanks?.[0]; if (!t || !t.mesh.visible) return null;
  _b.setFromObject(t.mesh); if (_b.isEmpty()) return null; _b.getCenter(_v); _v.y = _b.max.y + 0.1; return _v.clone();
}
