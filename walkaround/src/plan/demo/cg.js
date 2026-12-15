// Demo "cg-tail": the CG envelope while the bags go into the baggage area, for the module videos (style sample,
// Module 7). It draws the site's own envelope (wbviz.js envelopeSVG, no scale numbers) and moves the CG dot with the
// calc engine (calc.js loadTotals, checkEnvelope). The loading is the practice scenario's "Tail heavy" Fix-it
// challenge (planning/data/scenarios/practice-tqe-sux.json, fixIt fx-tail): the pilot and two passengers are aboard,
// then the three bags load one by one. The second bag takes the CG past the aft limit and the dot turns red.
// Weights and arms are the FAA sample airplane's (planning/data/aircraft/akts-sample.json: FAA-CT-8080-2H,
// Figures 32 and 33). Nothing here is typed in by hand: change the data and the shot changes with it.
import { envelopeSVG, envScales } from '../wbviz.js';
import { loadTotals, checkEnvelope, galToLb, cgLimits } from '../calc.js';
import { esc } from '../ui.js';

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const clamp01 = (k) => Math.max(0, Math.min(1, k));
const plain = (name) => String(name).replace(/\s*\(.*\)\s*$/, '');

/** the loading states: after the people, then after each bag (weight, moment, cg, ok) */
export function tailStates(ac, ch) {
  const arm = { pilot: ac.stations.front.arm, front: ac.stations.front.arm, rearL: ac.stations.rear.arm, rearR: ac.stations.rear.arm, baggage: ac.stations.baggage.arm };
  const items = [{ weight: ac.empty.weight, moment: ac.empty.moment }];
  if (ch.start.fuel.mainGal) items.push({ weight: galToLb(ch.start.fuel.mainGal, ac.lbPerGal), arm: ac.stations.fuelMain.arm });
  if (ch.start.fuel.auxGal) items.push({ weight: galToLb(ch.start.fuel.auxGal, ac.lbPerGal), arm: ac.stations.fuelAux.arm });
  for (const p of ch.people) items.push({ weight: p.weight, arm: arm[ch.start.seat[p.id]] });
  const states = [loadTotals(items)];
  for (const b of ch.bags) { items.push({ weight: b.weight, arm: arm[ch.start.bag[b.id]] }); states.push(loadTotals(items)); }
  return states.map((s) => ({ ...s, ...checkEnvelope(ac.envelope, s.weight, s.cg) }));
}

export const cgTail = {
  id: 'cg-tail',
  title: 'CG envelope: bags load until the CG is outside the limits',
  duration: 7.5,
  // when each bag starts to load, in seconds from the start of the shot; each one slides in over SLIDE seconds
  at: [1.3, 3.0, 4.8],
  slide: 0.9,
  setup(stage, D) {
    const ac = D.aircraft, ch = D.scenario.fixIt.challenges.find((c) => c.id === 'fx-tail');
    const S = tailStates(ac, ch), W = 640, H = 470;
    const seatName = (seat) => plain((seat === 'pilot' || seat === 'front') ? ac.stations.front.name : seat.startsWith('rear') ? ac.stations.rear.name : ac.stations[seat]?.name || seat);
    const rows = [
      ...ch.people.map((p) => ({ name: p.role === 'pilot' ? p.name : p.name, where: seatName(ch.start.seat[p.id]), bag: false })),
      ...ch.bags.map((b) => ({ name: b.name, where: plain(ac.stations[ch.start.bag[b.id]].name), bag: true })),
    ];
    stage.innerHTML = `<div class="dm cgdemo">
      <div class="dm-push">
        <header class="dm-head"><p class="dm-kick">Weight and balance</p><h1 class="dm-title">CG envelope</h1><p class="dm-sub">${esc(ac.name)}</p></header>
        <div class="dm-env">${envelopeSVG(ac, { w: W, h: H, numbers: false, id: 'denv', title: 'CG envelope', desc: 'The CG dot moves aft as each bag is loaded.' })}</div>
        <ol class="dm-load" aria-label="Loading">${rows.map((r, i) => `<li class="${r.bag ? 'bag' : 'on'}" data-i="${i}"><span class="ic" aria-hidden="true">${r.bag ? '' : '✓'}</span><b>${esc(r.name)}</b><small>${esc(r.where)}</small></li>`).join('')}</ol>
      </div>
      <p class="dm-train">Training only. Not for actual flight planning or navigation.</p>
    </div>`;
    const svg = stage.querySelector('#denv'), { X, Y } = envScales(ac, W, H);
    // an inside label, the trail (the highlight colour), the dot and its "outside" label, drawn over the envelope
    // the label sits in the middle of the envelope, at the weight of the lowest printed limit
    const inW = ac.envelope.fwd[0][0] - 120, inL = cgLimits(ac.envelope, inW), inside = { weight: inW, cg: (inL.fwd + inL.aft) / 2 };
    svg.insertAdjacentHTML('beforeend', `<text class="dm-in" x="${X(inside.cg)}" y="${Y(inside.weight)}" text-anchor="middle">Within limits</text>
      <polyline class="dm-trail" points=""/><line class="dm-lead"/><g class="dm-dot"><circle r="11"/></g><text class="dm-out" x="${W - 14}" y="2" text-anchor="end">Outside the CG limits</text>`);
    const trail = svg.querySelector('.dm-trail'), lead = svg.querySelector('.dm-lead'), dot = svg.querySelector('.dm-dot'), out = svg.querySelector('.dm-out'), push = stage.querySelector('.dm-push');
    const lis = [...stage.querySelectorAll('.dm-load li.bag')];
    let firstOut = null;
    // the moment the dot first crosses the limit (searched on the same path seek() draws)
    const at = (t) => {
      let st = S[0], pts = [[S[0].cg, S[0].weight]];
      this.at.forEach((t0, i) => {
        const k = ease(clamp01((t - t0) / this.slide)), a = S[i], b = S[i + 1];
        if (k <= 0) return;
        const weight = a.weight + (b.weight - a.weight) * k, mom = a.moment + (b.moment - a.moment) * k;
        st = { weight, moment: mom, cg: mom / weight };
        pts.push([st.cg, st.weight]);
      });
      return { st: { ...st, ...checkEnvelope(ac.envelope, st.weight, st.cg) }, pts };
    };
    for (let t = 0; t <= this.duration; t += 1 / 120) if (!at(t).st.ok) { firstOut = t; break; }
    this.firstOut = firstOut; this.states = S;
    this.seek = (t) => {
      const { st, pts } = at(t);
      dot.setAttribute('transform', `translate(${X(st.cg).toFixed(2)},${Y(st.weight).toFixed(2)})`);
      dot.classList.toggle('out', !st.ok);
      trail.setAttribute('points', pts.map(([c, w]) => `${X(c).toFixed(1)},${Y(w).toFixed(1)}`).join(' '));
      const ko = firstOut == null ? 0 : clamp01((t - firstOut) / 0.35);
      // the "outside" label sits above the chart, right-aligned, with a leader line down to the dot
      out.style.opacity = ko; lead.style.opacity = ko;
      lead.setAttribute('x1', (W - 60).toFixed(1)); lead.setAttribute('y1', '10'); lead.setAttribute('x2', X(st.cg).toFixed(1)); lead.setAttribute('y2', (Y(st.weight) - 12).toFixed(1));
      lis.forEach((li, i) => {
        const t0 = this.at[i];
        li.classList.toggle('now', t >= t0 && t < t0 + this.slide + 0.35);
        li.classList.toggle('on', t >= t0 + this.slide * 0.6);
        li.querySelector('.ic').textContent = t >= t0 + this.slide * 0.6 ? '✓' : '';
      });
      // a slow push-in over the whole shot (motion rule: smooth and slow)
      push.style.transform = `scale(${(1 + 0.035 * ease(clamp01(t / this.duration))).toFixed(5)})`;
    };
    return this;
  },
};
