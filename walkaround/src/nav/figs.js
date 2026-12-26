// The figures of the FAA's test book (FAA-CT-8080-2H) that Section 9 asks about, shown where the 3D view and the chart are
// (#figpane), so that nobody has to open the FAA's file of 170 MB. The pictures and the large view with its ruler are the
// ones of the practice test (assets/ready/figs.js); sizes as in assets/practice/bank.json.
import { figsIn, figSrc, openFig } from '../../../assets/ready/figs.js';
figsIn('../assets/practice/fig/');
const F = { f: { 17: { t: 'Winds and Temperatures Aloft Forecast', w: 1313, h: 344 }, 22: { t: 'Sectional Chart Excerpt', w: 1424, h: 1888 }, 26: { t: 'Sectional Chart Excerpt', w: 1424, h: 1888 }, 28: { t: 'VOR', w: 1284, h: 1170 }, 35: { t: 'Airplane Power Setting Table', w: 1705, h: 711 }, 58: { t: 'Compass Card', w: 1332, h: 284 } } };
const pane = () => document.getElementById('figpane');
export const figOf = (fig) => { const n = /Figure (\d+)/.exec(fig?.title || fig?.label || '')?.[1]; return n && F.f[n] ? n : null; };
export function showFig(fig) {
  const el = pane(); if (!el) return; const n = figOf(fig); document.body.classList.toggle('fig-on', !!n); el.hidden = !n; if (!n || el.dataset.n === n) { if (!n) { el.innerHTML = ''; delete el.dataset.n; } return; }
  const m = F.f[n]; el.dataset.n = n;
  el.innerHTML = `<div class="ph"><h2>Figure ${n}</h2><small>${m.t}, from the FAA’s test book</small><div class="acts"><button type="button" data-fig="${n}">Zoom and ruler</button></div></div><button type="button" class="figimg" data-fig="${n}" aria-label="Make Figure ${n} larger"><img src="${figSrc(n)}" width="${m.w}" height="${m.h}" alt="FAA Figure ${n}: ${m.t}" decoding="async"></button>`;
}
export function wireFigs() { pane()?.addEventListener('click', (e) => { const n = e.target.closest('[data-fig]')?.dataset.fig; if (n) openFig(F, n); }); }
export const bigFig = () => { const n = pane()?.dataset.n; if (n) openFig(F, n); return !!n; };
// the FAA's own file, for who wants it: a link in the sources of the answer
export const figLink = (fig) => (fig?.url ? `<a href="${fig.url}" target="_blank" rel="noopener">The figure in the FAA’s book (a large file)</a>` : '');
