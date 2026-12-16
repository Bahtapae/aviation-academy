// Demo "board": words on cards in the site's look (Key terms, lists such as IMSAFE or PAVE, mistakes and the recap).
// Each card appears when the narration reaches it, and the card being talked about is lit in magenta; a number only
// shows when its card's time comes, so no number is on screen before the voice says it.
//
// cfg: { duration, kicker, title, sub, layout: 'grid'|'list'|'letters', cols,
//        items: [{ t, head, body, num, tn, big, tag, tone: 'ok'|'no'|'amber', page }], out }
// num: a number line on the card, shown from tn (when the voice says it)
// page: cards on a later page replace the earlier ones (a short cross-fade at the first card's time).
// train: the small line at the foot (default: the planning module's training-only notice)
import { ease, seg } from './anim.js';

const TRAIN = 'Training only. Not for actual flight planning or navigation.';
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export const board = {
  id: 'board', title: 'TEACH: term cards and lists', duration: 10, kind: '2d',
  async setup(stage, D, cfg = {}) {
    this.duration = cfg.duration || this.duration;
    const items = (cfg.items || []).map((it, i) => ({ page: 0, ...it, i })).sort((a, b) => a.t - b.t);
    const pages = [...new Set(items.map((x) => x.page))].sort((a, b) => a - b);
    const layout = cfg.layout || 'grid', cols = cfg.cols || 2;
    stage.innerHTML = `<div class="dm board ${layout}">
      <header class="dm-head"><p class="dm-kick">${esc(cfg.kicker)}</p><h2 class="dm-title">${esc(cfg.title)}</h2>${cfg.sub ? `<p class="dm-sub">${esc(cfg.sub)}</p>` : ''}</header>
      ${pages.map((pg) => `<ol class="bd-page" data-page="${pg}" style="--cols:${cols}">${items.filter((x) => x.page === pg).map((it) => `
        <li class="bd-card ${it.tone || ''}" data-i="${it.i}">${it.big ? `<span class="bd-big">${esc(it.big)}</span>` : ''}
          <div class="bd-txt"><b>${esc(it.head)}</b>${it.body ? `<p>${esc(it.body)}</p>` : ''}${it.num ? `<p class="bd-num">${esc(it.num)}</p>` : ''}${it.tag ? `<small>${esc(it.tag)}</small>` : ''}</div></li>`).join('')}</ol>`).join('')}
      <p class="dm-train">${esc(cfg.train || TRAIN)}</p></div>`;
    const cards = new Map([...stage.querySelectorAll('.bd-card')].map((el) => [+el.dataset.i, el]));
    const pageEls = [...stage.querySelectorAll('.bd-page')];
    const pageAt = pages.map((pg) => Math.min(...items.filter((x) => x.page === pg).map((x) => x.t)));
    const head = stage.querySelector('.dm-head');
    this.seek = (t) => {
      head.style.opacity = ease(seg(t, 0, 0.5)).toFixed(3);
      // the page in view: the last one whose first card has come (a 0.4 s cross-fade)
      let pi = 0; pageAt.forEach((t0, k) => { if (t >= t0 - 0.2) pi = k; });
      pageEls.forEach((el, k) => {
        const inA = k === 0 ? 1 : ease(seg(t, pageAt[k] - 0.2, pageAt[k] + 0.2)), outA = k + 1 < pageAt.length ? 1 - ease(seg(t, pageAt[k + 1] - 0.4, pageAt[k + 1] - 0.05)) : 1;
        el.style.opacity = Math.max(0, Math.min(inA, outA)).toFixed(3); el.style.visibility = k === pi || (k === pi - 1 && outA > 0) ? 'visible' : 'hidden';
      });
      // cards: in when their time comes; the newest one is lit until the next one, or until 'out'
      let now = null; for (const it of items) if (t >= it.t) now = it;
      if (cfg.out != null && t >= cfg.out) now = null;
      for (const it of items) {
        const el = cards.get(it.i), a = ease(seg(t, it.t - 0.05, it.t + 0.35));
        el.style.opacity = a.toFixed(3); el.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px)`;
        el.classList.toggle('now', now === it); el.classList.toggle('seen', t >= it.t && now !== it);
        // a number on a card shows only from the moment the voice says it (tn)
        const nm = el.querySelector('.bd-num'); if (nm) nm.style.opacity = ease(seg(t, it.tn ?? it.t, (it.tn ?? it.t) + 0.3)).toFixed(3);
      }
    };
    return this;
  },
};
