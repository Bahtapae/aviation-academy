// Section 6, Weather: labels and arrows drawn over the 3D views. Positions are metres east, north and up from the
// runway 36 threshold. Each set is named; a scene lists the sets it wants (sc.mk = ['landmarks', 'layers', ...]).
import { FT, SM, fmtInt } from './codes.js';
import { seenAt } from './derive.js';

const COVER = { FEW: 'few', SCT: 'scattered', BKN: 'broken', OVC: 'overcast' };
const code = (l) => l.cover + String(Math.round(l.base / 100)).padStart(3, '0');
const arc = (pts) => pts;
// a smooth wave line over the ridge (west wind): flat upwind, up and over the crest, then waves downwind
const wave = (z0, amp, n) => { const out = []; for (let e = -36000; e <= -7000; e += 500) { const d = e + 26000; let z = z0 + 500 * Math.exp(-(d * d) / 9e6); if (d > 0) z += -amp * Math.sin((d / 9500) * 2 * Math.PI) * Math.exp(-d / 30000) - 250 * Math.min(1, d / 2500); out.push([e, n, z]); } return out; };

const SETS = {
  // what can be seen along the ground: every landmark with its distance, struck out when beyond the visibility
  landmarks: (st, api, o) => { const v = o.vis != null ? o.vis : st.wx.fog ? st.wx.fog.vis / SM : st.wx.vis; const order = api.meta.landmarks.map((l) => ({ id: l.id, b: Math.atan2(l.e, l.n) })).sort((a, b) => a.b - b.b).map((x) => x.id);
    return api.meta.landmarks.map((l) => { const s = seenAt(v).find((x) => x.id === l.id); return { at: [l.e, l.n, l.z + l.h + 8], text: `<i>${l.name} · </i>${l.sm} mi`, cls: `lm l${order.indexOf(l.id) % 3} ` + (s && s.seen ? 'seen' : 'hid'), v: 'seat', id: 'lm-' + l.id, pin: false }; }); },
  // the cloud layers of the report, seen from the side, with the ceiling measured from the ground
  layers: (st, api, o) => { const out = [], L = st.wx.layers || [], view = o.view || 'side', bx = api.box(view) || { u0: -500, u1: 4700 }, n0 = bx.u1 - (bx.u1 - bx.u0) * 0.03;
    L.forEach((l, i) => { const c = o.ceil === i; out.push({ at: [0, n0, l.base * FT], text: `${code(l)} · ${COVER[l.cover]} at ${fmtInt(l.base)} ft`, cls: 'ly' + (c ? ' ceil' : '') + (st.wx.hi === i ? ' on' : ''), v: view, id: 'ly-' + i, pin: true }); });
    if (o.ceil != null && o.ceil >= 0 && L[o.ceil]) { const z = L[o.ceil].base * FT, n = bx.u0 + (bx.u1 - bx.u0) * (view === 'hill' ? 0.13 : 0.3);
      // the ruler's label sits on the ruler where it is farthest from the other layers and from the ground
      const others = [0, ...L.map((l) => l.base * FT)], zt = [0.5, 0.3, 0.72].map((k) => z * k).sort((a, b) => Math.min(...others.map((x) => Math.abs(x - b))) - Math.min(...others.map((x) => Math.abs(x - a))))[0];
      out.push({ path: [[0, n, 0], [0, n, z]], cls: 'rule', v: view }, { at: [0, n, zt], text: `ceiling ${fmtInt(L[o.ceil].base)} ft above the airport`, cls: 'tag mid', v: view }); }
    return out; },
  ground: (st, api, o) => { const bx = api.box(o.view || 'side') || { u0: -500, u1: 4700 }; return [{ at: [0, bx.u0 + (bx.u1 - bx.u0) * (innerWidth < 600 ? 0.38 : 0.62), 0], text: 'Aviationary Field · 1,450 ft MSL', cls: 'gr', v: o.view || 'side', pin: true }]; },
  hill: (st, api, o) => { const h = api.meta.hill; return [{ at: [h.e, h.n, h.top_true + 25], text: 'Departure Hill · top 1,440 ft above the field', cls: 'tag', v: o.view || 'hill', pin: true }]; },
  hillSeat: (st, api) => { const h = api.meta.hill; return [{ at: [h.e, h.n, h.top_true + 20], text: 'Departure Hill', cls: 'lm seen', v: 'seat' }]; },
  wind: (st) => { const w = st.wx.wind; if (!w) return []; return [{ at: [-34, 268, 9], text: w.calm ? 'wind sock: calm' : `wind sock: from ${String(w.dir).padStart(3, '0')}° at ${w.kt} kt${w.gust ? ', gusts ' + w.gust : ''}`, cls: 'tag', v: 'seat', pin: true }]; },
  // radiation fog: the ground loses heat to the clear sky; fog fills the low ground first
  fogRad: () => [{ path: [[600, 900, 30], [600, 900, 420]], cls: 'heat', arrow: true, v: 'air' }, { at: [600, 900, 440], text: 'heat leaves the ground for the clear sky', cls: 'tag', v: 'air' }, { at: [-2500, 3500, 60], text: 'fog forms in the low ground first', cls: 'tag', v: 'air' }],
  // advection fog: an east wind carries moist air from the lake over the colder land
  fogAdv: (st) => { const f = st.wx.bank ? st.wx.bank.front : 9000; return [{ path: [[9500, -2500, 150], [Math.max(f - 600, -800), -500, 150]], cls: 'flow', arrow: true, v: 'lake' }, { at: [9000, -2500, 260], text: 'moist air from the lake', cls: 'tag', v: 'lake' }, { at: [0, 760, 120], text: 'KXYZ', cls: 'tag', v: 'lake' }]; },
  // rising parcel and the cloud base
  parcel: (st, api, o) => { const z = st.p.parcel == null ? 150 : st.p.parcel, b = st.p.baseM || 1219; return [{ at: [9500, 11600, z + 330], text: o.parcelText || 'a parcel of air', cls: 'tag', v: 'atmos' }, { path: [[5200, 11600, b], [13800, 11600, b]], cls: 'rule', v: 'atmos' }, { at: [5600, 11600, b], text: `cloud base ${fmtInt(Math.round(b / FT / 100) * 100)} ft above the ground`, cls: 'tag', v: 'atmos', pin: true }]; },
  // fronts (the side views are sketches, taller than life)
  frontWarm: (st, api, o) => { const out = [{ path: [[3000, -297000, 900], [14000, -297000, 1000], [34000, -297000, 3700], [58000, -297000, 7000]], cls: 'warm', arrow: true, v: 'atmos' }, { at: [9000, -297000, 2300], text: 'warm air rides up the slope', cls: 'tag', v: 'atmos' }, { at: [46000, -297000, 1500], text: 'cold air', cls: 'tag cold', v: 'atmos' },
      { at: [20000, -297000, 11200], text: 'nimbostratus: rain', cls: 'ct', v: 'atmos' }, { at: [37500, -297000, 11400], text: 'altostratus', cls: 'ct', v: 'atmos' }, { at: [51000, -297000, 14700], text: 'cirrostratus', cls: 'ct', v: 'atmos' }, { at: [60000, -297000, 16600], text: 'cirrus', cls: 'ct', v: 'atmos' }];
    if (o.apt != null) out.push({ path: [[o.apt, -297000, 0], [o.apt, -297000, 2600]], cls: 'you', v: 'atmos' }, { at: [o.apt, -297000, 2700], text: 'KXYZ', cls: 'you', v: 'atmos', id: 'apt' }); return out; },
  frontCold: (st, api, o) => { const out = [{ path: [[45000, -297000, 800], [36500, -297000, 1500], [34500, -297000, 6000], [34500, -297000, 15000]], cls: 'warm', arrow: true, v: 'atmos' }, { at: [47000, -297000, 4600], text: 'warm air is forced up steeply', cls: 'tag', v: 'atmos' }, { path: [[6000, -297000, 900], [26000, -297000, 900]], cls: 'cold', arrow: true, v: 'atmos' }, { at: [13000, -297000, 1900], text: 'cold air pushes under', cls: 'tag cold', v: 'atmos' },
      { at: [35000, -297000, 23300], text: 'cumulonimbus on the front', cls: 'ct', v: 'atmos' }];
    if (o.apt != null) out.push({ path: [[o.apt, -297000, 0], [o.apt, -297000, 2600]], cls: 'you', v: 'atmos' }, { at: [o.apt, -297000, 2700], text: 'KXYZ', cls: 'you', v: 'atmos', id: 'apt' }); return out; },
  // thunderstorm: updrafts, downdrafts and the outflow, by stage
  storm: (st) => { const s = st.p.stage == null ? 1.5 : st.p.stage, out = [], C = [-15000, 36000];
    if (s < 2) out.push({ path: [[C[0] + 700, C[1], 400], [C[0] + 700, C[1], s < 1 ? 5200 : 9800]], cls: 'warm', arrow: true, v: 'side' }, { at: [C[0] + 2400, C[1], s < 1 ? 5200 : 8600], text: 'updraft', cls: 'tag', v: 'side' });
    if (s >= 1) out.push({ path: [[-17400, 32600, 5200], [-17400, 32600, 250]], cls: 'cold', arrow: true, v: 'side' }, { at: [-19600, 32600, 3600], text: 'downdraft with the rain', cls: 'tag cold', v: 'side' }, { path: [[-17400, 32600, 220], [-24500, 32600, 220]], cls: 'cold', arrow: true, v: 'side' }, { path: [[-17400, 32600, 220], [-9500, 32600, 220]], cls: 'cold', arrow: true, v: 'side' }, { at: [-8500, 32600, 900], text: 'outflow: gust front', cls: 'tag cold', v: 'side' });
    if (s >= 1 && s < 2) out.push({ at: [-6000, 36000, 12900], text: 'anvil', cls: 'ct', v: 'side' });
    out.push({ at: [0, -2000, 1676], text: 'you', cls: 'you', v: 'side' }, { at: [-17400, 32600, 1700], text: s >= 1 ? 'rain shaft' : 'no rain yet', cls: 'tag', v: 'seat' });
    return out; },
  micro: (st, api) => { const M = api.meta.microburst, c = M.centre, out = [];
    for (const f of [M.flows[0], M.flows[M.flows.length - 1]]) for (const sgn of [-1, 1]) out.push({ path: f.filter((_, i) => i % 3 === 0 || i === f.length - 1).map((p) => [c[0] + sgn * p[0], c[1], p[1]]), cls: 'cold', arrow: true, v: 'micro' });
    out.push({ at: [c[0], c[1], 1000], text: 'downdraft', cls: 'tag cold', v: 'micro' }, { at: [c[0] - 1500, c[1], 250], text: 'outflow', cls: 'tag cold', v: 'micro' }, { at: [c[0] + 1500, c[1], 250], text: 'outflow', cls: 'tag cold', v: 'micro' });
    out.push({ path: [[c[0] - 2500, c[1], 20], [c[0] - 1200, c[1], 130], [c[0], c[1], 90], [c[0] + 1500, c[1], 25]], cls: 'you', arrow: true, v: 'micro' }, { at: [c[0] - 2100, c[1], 190], text: '1 headwind: airspeed rises', cls: 'you', v: 'micro' }, { at: [c[0], c[1], 380], text: '2 downdraft', cls: 'you', v: 'micro' }, { at: [c[0] + 2000, c[1], 190], text: '3 tailwind: airspeed and climb are lost', cls: 'you', v: 'micro' });
    return out; },
  // the ridge: wind over it, the wave, the rotor and the cap cloud
  mtn: (st, api, o) => { const out = [{ at: [-12000, 3000, 1372], text: 'you · 5,950 ft MSL', cls: 'you', v: 'side' }]; if (!o.flow) out.push({ at: [-26000, 3000, 1450], text: 'ridge', cls: 'gr', v: 'side', pin: true });
    if (o.flow) { out.push({ path: wave(2300, 420, 3000), cls: 'flow', arrow: true, v: 'side' }, { path: wave(3300, 300, 3000), cls: 'flow', arrow: true, v: 'side' }, { at: [-33500, 3000, 3700], text: 'wind from the west', cls: 'tag', v: 'side' }, { path: [[-24600, 3000, 1900], [-22800, 3000, 900]], cls: 'cold', arrow: true, v: 'side' }, { at: [-20600, 3000, 620], text: 'downdraft on the lee side', cls: 'tag cold', v: 'side' });
      if (st.p.wave) out.push({ at: [-17300, 7500, 2050], text: 'rotor: severe turbulence', cls: 'tag hot', v: 'side' }, st.p.dry ? { at: [-19000, 3500, 3900], text: 'dry air: no cloud to warn you', cls: 'ct', v: 'side' } : { at: [-19000, 3500, 3900], text: 'lenticular clouds: smooth above, rough below', cls: 'ct', v: 'side' }); }
    if ((st.p.cap || 0) > 0.03) out.push({ at: [-30800, 3000, 1750], text: 'cap cloud hides the ridge tops', cls: 'ct', v: 'side' });
    if (o.seat) out.push({ at: [-26000, 3000, 830], text: 'Ridge Pass · 4,100 ft MSL', cls: 'lm seen', v: 'seat' });
    return out; },
  ice: (st) => (st.p.ice || 0) > 0.05 ? [{ at: [-4.2, -19999.2, 1802.5], text: 'rime ice on the leading edge', cls: 'tag', v: 'wing' }] : [],
};

// marks for a scene: sc.mk = ['landmarks', ['layers', { ceil: 1 }], ...]
export function marksFor(list) {
  if (!list || !list.length) return null;
  return (st, api) => { const out = []; for (const m of list) { const name = Array.isArray(m) ? m[0] : m, o = Array.isArray(m) ? m[1] || {} : {}; const f = SETS[name]; if (!f) throw new Error('no marks called ' + name); out.push(...f(st, api, o)); } return out; };
}
export const MARK_SETS = Object.keys(SETS);
