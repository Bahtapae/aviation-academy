// Section 1, Becoming a pilot: Study (six parts, 47 exercises) and the Test (50 questions). The videos are on the section's own page.
//   #study, #study/2, #study/2/months    the parts, a part, one exercise
//   #test, #test/results                 the test, the last result
import { createStore, focus } from './ui.js';
import { createStudy } from './study.js';
import { createTest } from './test.js';
import { PARTS } from './lessons.js';
import { BANK } from './bank.js';
const $ = (s) => document.querySelector(s), store = createStore(), body = $('#page'), live = $('#live');
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };
const study = createStudy({ body, live, store, go }), test = createTest({ body, live, store, go }); let mode = 'study';
function route() {
  const [a, b, c] = location.hash.slice(1).split('/'); mode = a === 'test' ? 'test' : 'study'; document.body.dataset.mode = mode;
  for (const l of document.querySelectorAll('[data-tab]')) { if (l.dataset.tab === mode) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); }
  if (mode === 'test') { if (b === 'results') test.results(); else test.show(); document.title = 'Test: Becoming a pilot | Aviation Academy'; } else { if (b) study.open(b, c); else study.home(); document.title = 'Study: Becoming a pilot | Aviation Academy'; }
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'Enter' && e.target.closest?.('a,button')) return; if ((mode === 'test' ? test : study).key(e)) e.preventDefault(); });
document.querySelector('.skip')?.addEventListener('click', (e) => { e.preventDefault(); focus(body.querySelector('h1')); });
window.__bc = { study, test, store, go, PARTS, BANK };
route();
