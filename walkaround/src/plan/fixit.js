// The loading model of Step 7 and the "Fix it" solver. No page code: the page, the data checker and the tests use it.
//
// A loading L = { seat: { personId: 'pilot' | 'front' | 'rearL' | 'rearR' | 'off' }, bag: { bagId: 'baggage' | 'off' },
//                 fuel: { mainGal, auxGal } }
// A set-up def = { people: [{ id, name, weight, role: 'pilot'?, lock?, shows?: [seats] }], bags: [{ id, name, weight }],
//                  burnGal, minMainGal }
// One change = one person in another seat, one bag loaded or left on the ramp, or one tank's fuel changed.
import { wbResult } from './expect.js';

export const SEATS = ['pilot', 'front', 'rearL', 'rearR'];
export const SEAT_NAME = { pilot: 'pilot seat (left front)', front: 'front passenger seat', rearL: 'rear seat, left', rearR: 'rear seat, right', off: 'not aboard' };

/** a loading in the shape expect.js and wbspec.js use: { seats: { seat: { who, weight } }, bags: [{ id, weight, at }], fuel, burnGal } */
export function toLoad(def, L, burnGal = def.burnGal) {
  const seats = {};
  for (const p of def.people) { const s = L.seat[p.id]; if (s && s !== 'off') seats[s] = { who: p.id, weight: p.weight }; }
  const bags = def.bags.map((b) => ({ id: b.id, weight: b.weight, at: L.bag[b.id] === 'baggage' ? 'baggage' : 'ramp' }));
  return { seats, bags, fuel: { mainGal: L.fuel.mainGal, auxGal: L.fuel.auxGal }, burnGal };
}
export const copyL = (L) => ({ seat: { ...L.seat }, bag: { ...L.bag }, fuel: { ...L.fuel } });
export const emptyL = (def) => ({ seat: Object.fromEntries(def.people.map((p) => [p.id, 'off'])), bag: Object.fromEntries(def.bags.map((b) => [b.id, 'off'])), fuel: { mainGal: 0, auxGal: 0 } });

/** the items that differ between two loadings: [{ kind: 'person'|'bag'|'fuel', id, from, to }] */
export function changes(def, A, B) {
  const out = [];
  for (const p of def.people) if ((A.seat[p.id] || 'off') !== (B.seat[p.id] || 'off')) out.push({ kind: 'person', id: p.id, from: A.seat[p.id], to: B.seat[p.id] });
  for (const b of def.bags) if ((A.bag[b.id] || 'off') !== (B.bag[b.id] || 'off')) out.push({ kind: 'bag', id: b.id, from: A.bag[b.id], to: B.bag[b.id] });
  for (const k of ['mainGal', 'auxGal']) if (Math.abs((A.fuel[k] || 0) - (B.fuel[k] || 0)) > 1e-9) out.push({ kind: 'fuel', id: k, from: A.fuel[k], to: B.fuel[k] });
  return out;
}

/** rules every loading must keep: the pilot flies from the left seat, one person per seat, nobody stays home, the main tanks
 *  hold at least minMainGal (this trip's fuel with its reserve) and the fuel to burn. Returns a list of broken rules. */
export function rulesBroken(def, L, { keepPeople = true } = {}) {
  const out = [], used = {};
  for (const p of def.people) {
    const s = L.seat[p.id] || 'off';
    if (s === 'off') { if (keepPeople) out.push({ id: 'home', text: `${p.name} has to come along.` }); continue; }
    if (used[s]) out.push({ id: 'two', text: `Two people in the ${SEAT_NAME[s]}.` }); used[s] = p.id;
    if (p.role === 'pilot' && s !== 'pilot') out.push({ id: 'pilot-seat', text: 'The pilot flies from the left front seat.' });
    if (p.role !== 'pilot' && s === 'pilot') out.push({ id: 'pax-pilot', text: 'Only the pilot sits in the pilot seat.' });
  }
  if (def.minMainGal != null && L.fuel.mainGal + 1e-9 < def.minMainGal) out.push({ id: 'fuel-min', text: `Keep at least ${def.minMainGal} gal in the main tanks: the fuel for this trip with the day reserve (Step 8).` });
  if (L.fuel.mainGal + 1e-9 < (def.burnGal || 0)) out.push({ id: 'fuel-burn', text: 'The main tanks need the fuel this flight burns.' });
  return out;
}

/** weight, moment and CG at takeoff and landing, and whether this loading is good */
export function status(ac, def, L, opts) {
  // the burn comes out of the main tanks: with less in them than the flight burns, land with what there was (the rule flags it)
  const r = wbResult(ac, toLoad(def, L), Math.min(def.burnGal || 0, L.fuel.mainGal || 0)), broken = rulesBroken(def, L, opts);
  return { ...r, broken, inLimits: r.takeoff.ok && r.landing.ok, ok: r.takeoff.ok && r.landing.ok && broken.length === 0 };
}

/**
 * The fewest changes that fix a loading, and every way to do it with that many.
 * Fuel is tried in whole gallons. Returns { par, ways: [{ items: [{ kind, id, to } | { kind:'fuel', id, range:[lo, hi] }], text }] }.
 */
export function solve(ac, def, start, { maxK = 3 } = {}) {
  const items = [];
  for (const p of def.people) if (!p.lock && p.role !== 'pilot') items.push({ kind: 'person', id: p.id, opts: SEATS.filter((s) => s !== 'pilot' && s !== start.seat[p.id]) });
  for (const b of def.bags) items.push({ kind: 'bag', id: b.id, opts: [start.bag[b.id] === 'baggage' ? 'off' : 'baggage'] });
  const max = { mainGal: ac.stations.fuelMain.maxGal, auxGal: ac.stations.fuelAux.maxGal };
  for (const k of ['mainGal', 'auxGal']) { const o = []; for (let g = 0; g <= max[k]; g++) if (g !== start.fuel[k]) o.push(g); items.push({ kind: 'fuel', id: k, opts: o }); }
  const okAt = (L) => status(ac, def, L).ok;
  if (okAt(start)) return { par: 0, ways: [] };
  const combos = (n, k, from = 0, acc = [], out = []) => { if (acc.length === k) { out.push(acc.slice()); return out; } for (let i = from; i < n; i++) { acc.push(i); combos(n, k, i + 1, acc, out); acc.pop(); } return out; };
  for (let k = 1; k <= maxK; k++) {
    const found = [];
    for (const set of combos(items.length, k)) {
      const pick = set.map((i) => items[i]);
      const rec = (j, L, chosen) => {
        if (j === pick.length) { if (okAt(L)) found.push(chosen.slice()); return; }
        const it = pick[j];
        for (const v of it.opts) {
          const L2 = copyL(L);
          if (it.kind === 'person') L2.seat[it.id] = v; else if (it.kind === 'bag') L2.bag[it.id] = v; else L2.fuel[it.id] = v;
          chosen.push({ kind: it.kind, id: it.id, to: v }); rec(j + 1, L2, chosen); chosen.pop();
        }
      };
      rec(0, copyL(start), []);
    }
    if (found.length) return { par: k, ways: group(def, found, start) };
  }
  return { par: null, ways: [] };
}
// fuel values that work are folded into ranges ("drain the main tanks to 35 gal or less")
function group(def, found, start) {
  const key = (w) => w.map((c) => (c.kind === 'fuel' ? `fuel:${c.id}` : `${c.kind}:${c.id}:${c.to}`)).join('|'), by = new Map();
  for (const w of found) { const k = key(w); if (!by.has(k)) by.set(k, { items: w.map((c) => ({ ...c })), vals: {} }); const g = by.get(k); for (const c of w) if (c.kind === 'fuel') (g.vals[c.id] ||= []).push(c.to); }
  return [...by.values()].map((g) => {
    for (const c of g.items) if (c.kind === 'fuel') { const v = g.vals[c.id]; c.range = [Math.min(...v), Math.max(...v)]; delete c.to; }
    return { items: g.items, text: g.items.map((c) => describe(def, c, start)).join(', and ') };
  });
}
export function describe(def, c, start) {
  if (c.kind === 'person') { const p = def.people.find((x) => x.id === c.id); return `move ${p.name} to the ${SEAT_NAME[c.to]}`; }
  if (c.kind === 'bag') { const b = def.bags.find((x) => x.id === c.id); const say = b.say || b.name; return c.to === 'off' ? `leave ${say} (${b.weight} lb) on the ramp` : `load ${say} (${b.weight} lb)`; }
  const tank = c.id === 'mainGal' ? 'main tanks' : 'auxiliary tanks', s = start.fuel[c.id];
  if (c.range) { const [lo, hi] = c.range; if (hi < s) return lo === 0 ? `drain the ${tank} to ${hi} gal or less` : `drain the ${tank} to between ${lo} and ${hi} gal`; if (lo > s) return `fill the ${tank} to between ${lo} and ${hi} gal`; return `set the ${tank} to ${lo} to ${hi} gal`; }
  return `${c.to < s ? 'drain' : 'fill'} the ${tank} to ${c.to} gal`;
}
