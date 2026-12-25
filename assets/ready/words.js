// The word list: the words stand in the page itself (scripts/build-pages.mjs), this only filters them.
import { $, $$ } from './lib.js';
const box = $('#words'), inp = $('#wl-q'), rows = $$('.wl-list > div', box).map((el) => ({ el, sec: el.dataset.s, n: ` ${$('dt', el).textContent} ${el.dataset.a || ''}`.toLowerCase(), x: $('dd', el).firstChild.textContent.toLowerCase() })), sec = $('#wl-s'), none = $('.wl-none', box), n = $('.wl-n', box);
function filter() {
  const q = inp.value.toLowerCase().trim(), s = sec.value; let c = 0;
  const at = (r) => (!q ? 1 : r.n.includes(` ${q}`) || r.n.includes(q) ? 2 : q.length > 3 && r.x.includes(q) ? 1 : 0), top = Math.max(0, ...rows.map(at));
  for (const r of rows) { const on = (!s || r.sec === s) && at(r) > 0 && (!q || top < 2 || at(r) === 2); r.el.hidden = !on; if (on) c++; }
  $$('.wl-g', box).forEach((g) => { g.hidden = !$('.wl-list > div:not([hidden])', g); }); none.hidden = c > 0; n.textContent = q || s ? `${c} of ${rows.length} words` : `${rows.length} words`;
  $('.wl-abc', box).hidden = !!(q || s);
}
inp.addEventListener('input', filter); sec.addEventListener('change', filter); $('form', box).addEventListener('submit', (e) => e.preventDefault());
const show = () => { const el = location.hash.startsWith('#w-') && document.getElementById(location.hash.slice(1)); $$('.wl-on', box).forEach((x) => x.classList.remove('wl-on')); if (el) { inp.value = ''; sec.value = ''; filter(); el.classList.add('wl-on'); el.scrollIntoView({ block: 'center' }); } };
addEventListener('hashchange', show); filter(); show();
