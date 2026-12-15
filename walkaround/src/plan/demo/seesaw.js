// Demo "seesaw": the everyday comparison for weight and balance (PHAK 10-6, Figures 10-3 and 10-4): weights on a
// board over a fulcrum, the datum at the fulcrum. Each weight's moment (weight x arm) shows when the narration says it,
// and the board tilts toward the side with the larger moment until the moments match.
//
// cfg: { duration, kicker, title, items: [{ t, lb, arm, name, tone, mom }], notes: [{ t, text, tone }], seat: [{t, id, arm}] }
//   arm in inches, minus to the left of the fulcrum; mom: when the "lb x in = in-lb" line appears
import { ease, seg } from './anim.js';

const TRAIN = 'Training only. Not for actual flight planning or navigation.';
const f0 = (n) => Math.round(n).toLocaleString('en-US');

export const seesaw = {
  id: 'seesaw', title: 'TEACH: the seesaw (weight x arm = moment)', duration: 10, kind: '2d',
  async setup(stage, D, cfg = {}) {
    this.duration = cfg.duration || this.duration;
    const items = (cfg.items || []).map((x, i) => ({ i, ...x }));
    const PX = cfg.px || 6.2, CX = 960, CY = 640, HALF = (cfg.half || 120) * PX;
    stage.innerHTML = `<div class="dm seesaw">
      <header class="dm-head"><p class="dm-kick">${cfg.kicker || ''}</p><h2 class="dm-title">${cfg.title || ''}</h2></header>
      <svg class="ss" viewBox="0 0 1920 1080" width="1920" height="1080" aria-hidden="true">
        <polygon class="ss-ful" points="${CX},${CY + 8} ${CX - 62},${CY + 120} ${CX + 62},${CY + 120}"/>
        <line class="ss-ground" x1="${CX - 520}" y1="${CY + 120}" x2="${CX + 520}" y2="${CY + 120}"/>
        <g class="ss-board"><rect x="${CX - HALF - 30}" y="${CY - 14}" width="${2 * HALF + 60}" height="22" rx="11"/>
          <line class="ss-datum" x1="${CX}" y1="${CY - 230}" x2="${CX}" y2="${CY - 14}"/>
          <text class="ss-dt" x="${CX}" y="${CY - 246}" text-anchor="middle">Datum</text>
          ${items.map((x) => `<g class="ss-kid" data-i="${x.i}" transform="translate(${CX + x.arm * PX},${CY - 14})">
            <line class="ss-arm" x1="${-x.arm * PX}" y1="34" x2="0" y2="34"/><text class="ss-in" x="${-x.arm * PX / 2}" y="70" text-anchor="middle">${x.arm < 0 ? -x.arm : x.arm} in</text>
            <rect class="ss-body ${x.tone || ''}" x="-${22 + x.lb / 10}" y="-${70 + x.lb * 0.9}" width="${44 + x.lb / 5}" height="${70 + x.lb * 0.9}" rx="${20 + x.lb / 12}"/>
            <circle class="ss-head ${x.tone || ''}" cx="0" cy="-${96 + x.lb * 0.9}" r="${24 + x.lb / 14}"/>
            <text class="ss-lb" x="0" y="-${96 + x.lb * 0.9 + 24 + x.lb / 14 + 22}" text-anchor="middle">${x.lb} lb</text></g>`).join('')}
        </g>
      </svg>
      <ol class="ss-moms">${items.map((x) => `<li data-i="${x.i}" class="${x.tone || ''}"><b>${x.name || ''}</b> ${x.lb} lb × ${Math.abs(x.arm)} in = <em>${f0(x.lb * Math.abs(x.arm))} lb-in</em></li>`).join('')}</ol>
      <div class="ss-notes">${(cfg.notes || []).map((n, i) => `<p data-n="${i}" class="${n.tone || ''}">${n.text}</p>`).join('')}</div>
      <p class="dm-train">${TRAIN}</p></div>`;
    const board = stage.querySelector('.ss-board'), kids = [...stage.querySelectorAll('.ss-kid')], moms = [...stage.querySelectorAll('.ss-moms li')], notes = [...stage.querySelectorAll('.ss-notes p')];
    // the tilt: each time a weight lands, the board eases (0.9 s) from where it was toward the new balance
    const events = [...new Set([0, ...items.map((x) => x.t + 0.3)])].sort((a, b) => a - b);
    const target = (t) => { const m = items.filter((x) => t >= x.t + 0.3).reduce((s, x) => s + x.lb * x.arm, 0); return Math.max(-9, Math.min(9, m / 900)); };
    const angle = (t) => { let a = 0; for (const e of events) { if (t < e) break; const b = target(e); a = a + (b - a) * ease(seg(t, e, e + 0.9)); } return a; };
    this.seek = (t) => {
      board.setAttribute('transform', `rotate(${angle(t).toFixed(3)} ${CX} ${CY})`);
      items.forEach((x, k) => {
        const a = ease(seg(t, x.t, x.t + 0.35));
        kids[k].style.opacity = a.toFixed(3); kids[k].querySelector('.ss-body').parentNode.style.transform = '';
        kids[k].setAttribute('transform', `translate(${CX + x.arm * PX},${CY - 14 - (1 - a) * 60})`);
        const m = x.mom != null ? ease(seg(t, x.mom, x.mom + 0.35)) : 0; moms[k].style.opacity = m.toFixed(3);
      });
      (cfg.notes || []).forEach((n, k) => { notes[k].style.opacity = ease(seg(t, n.t, n.t + 0.4)).toFixed(3); notes[k].style.display = t >= n.t - 0.01 && (n.until == null || t < n.until) ? '' : 'none'; });
    };
    return this;
  },
};
