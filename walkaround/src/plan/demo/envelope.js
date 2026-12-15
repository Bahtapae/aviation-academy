// Demo "envelope": the site's CG envelope (wbviz.js envelopeSVG, with its scale) beside cards. Points are worked out
// here by the calc engine from the scenario's own loadings, never typed in: 'planned' is the practice loading
// (scenario.load), or the id of a Fix-it challenge (its starting loading, e.g. 'fx-aux', the topped-off tanks).
// cfg: { duration, kicker, title, numbers (false: no scale numbers), points: [{ t, from, label, burn }], band: { t, from }, items: [board-style cards] }
import { envelopeSVG } from '../wbviz.js';
import { loadTotals, checkEnvelope, galToLb } from '../calc.js';
import { ease, seg } from './anim.js';

const TRAIN = 'Training only. Not for actual flight planning or navigation.';
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function loadingOf(D, from) {
  const ac = D.aircraft, S = ac.stations, arm = { pilot: S.front.arm, front: S.front.arm, rearL: S.rear.arm, rearR: S.rear.arm, baggage: S.baggage.arm };
  const items = [{ weight: ac.empty.weight, moment: ac.empty.moment }];
  if (from === 'planned') {
    const L = D.scenario.load;
    for (const [seat, p] of Object.entries(L.seats)) items.push({ weight: p.weight, arm: arm[seat] });
    for (const b of L.bags) items.push({ weight: b.weight, arm: S.baggage.arm });
    if (L.fuel.mainGal) items.push({ weight: galToLb(L.fuel.mainGal, ac.lbPerGal), arm: S.fuelMain.arm });
    if (L.fuel.auxGal) items.push({ weight: galToLb(L.fuel.auxGal, ac.lbPerGal), arm: S.fuelAux.arm });
  } else {
    const ch = D.scenario.fixIt.challenges.find((c) => c.id === from);
    if (!ch) throw new Error('envelope: no loading ' + from);
    for (const p of ch.people) items.push({ weight: p.weight, arm: arm[ch.start.seat[p.id]] });
    for (const b of ch.bags) items.push({ weight: b.weight, arm: arm[ch.start.bag[b.id]] });
    if (ch.start.fuel.mainGal) items.push({ weight: galToLb(ch.start.fuel.mainGal, ac.lbPerGal), arm: S.fuelMain.arm });
    if (ch.start.fuel.auxGal) items.push({ weight: galToLb(ch.start.fuel.auxGal, ac.lbPerGal), arm: S.fuelAux.arm });
  }
  const t = loadTotals(items); return { ...t, ...checkEnvelope(ac.envelope, t.weight, t.cg) };
}

export const envelope = {
  id: 'envelope', title: 'TEACH: the CG envelope with worked points', duration: 10, kind: '2d',
  async setup(stage, D, cfg = {}) {
    this.duration = cfg.duration || this.duration;
    const ac = D.aircraft, pts = (cfg.points || []).map((p) => ({ ...p, ...loadingOf(D, p.from) }));
    const items = (cfg.items || []).map((x, i) => ({ i, ...x }));
    stage.innerHTML = `<div class="dm envdemo">
      <header class="dm-head"><p class="dm-kick">${esc(cfg.kicker)}</p><h2 class="dm-title">${esc(cfg.title)}</h2></header>
      <div class="ev-env"></div>
      <ol class="ev-cards">${items.map((it) => `<li class="bd-card ${it.tone || ''}" data-i="${it.i}"><div class="bd-txt"><b>${esc(it.head)}</b>${it.body ? `<p>${esc(it.body)}</p>` : ''}${it.num ? `<p class="bd-num">${esc(it.num)}</p>` : ''}</div></li>`).join('')}</ol>
      <p class="dm-train">${TRAIN}</p></div>`;
    const host = stage.querySelector('.ev-env'), cards = [...stage.querySelectorAll('.ev-cards li')];
    let last = '';
    this.info = () => ({ points: pts.map((p) => ({ from: p.from, weight: p.weight, cg: +p.cg.toFixed(2), ok: p.ok })) });
    this.seek = (t) => {
      const on = pts.filter((p) => t >= p.t);
      const band = cfg.band && t >= cfg.band.t ? loadingOf(D, cfg.band.from).weight : null;
      const key = on.length + ':' + band;
      if (key !== last) {
        last = key;
        host.innerHTML = envelopeSVG(ac, { w: 760, h: 560, id: 'evx', title: 'CG envelope', numbers: cfg.numbers !== false, band, pts: on.map((p) => ({ key: p.from, weight: p.weight, cg: p.cg, ok: p.ok, label: p.label })) });
      }
      for (const it of items) {
        const el = cards[it.i], a = ease(seg(t, it.t - 0.05, it.t + 0.35)); el.style.opacity = a.toFixed(3);
        const nm = el.querySelector('.bd-num'); if (nm) nm.style.opacity = ease(seg(t, it.tn ?? it.t, (it.tn ?? it.t) + 0.3)).toFixed(3);
      }
    };
    return this;
  },
};
