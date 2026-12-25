// Section 10, When something goes wrong (emergencies/): Study only, five parts. #study, #study/2, #study/2/door
import { createStore, focus } from '../becoming/ui.js';
import { createStudy } from '../becoming/study.js';
import { PARTS } from './lessons.js';
const $ = (s) => document.querySelector(s), store = createStore(), body = $('#page'), live = $('#live');
const study = createStudy({ body, live, store, go: (h) => { location.hash = h; } });
function route() { const [, b, c] = location.hash.slice(1).split('/'); if (b) study.open(b, c); else study.home(); scrollTo(0, 0); }
addEventListener('hashchange', route);
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'Enter' && e.target.closest?.('a,button')) return; if (study.key(e)) e.preventDefault(); });
document.querySelector('.skip')?.addEventListener('click', (e) => { e.preventDefault(); focus(body.querySelector('h1')); });
window.__em = { study, store, PARTS };
route();
