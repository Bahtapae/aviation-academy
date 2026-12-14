// Section 9: the heading ladder. A vertical ladder that stays on the 3D view through Parts 2 to 4:
//   true course -> wind correction -> true heading -> variation -> magnetic heading -> deviation -> compass heading.
// Each rung fills in as it is learned (a "?" until then). Letters say which north (T, M, C), not only the colours.
import { esc } from '../airspace/ui-common.js';
import { RUNGS, d3 } from './navmath.js';

const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v));
export function createLadder(el) {
  let model = null, open = true;
  el.classList.add('ladder'); el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Heading ladder');
  function draw() {
    if (!model) { el.hidden = true; return; }
    el.hidden = false;
    const v = model.v || {}, known = new Set(model.known || []), f = model.focus;
    const row = (r) => {
      const has = known.has(r.k) && v[r.k] != null, val = v[r.k];
      let shown = '?', sr = 'not worked out yet';
      if (has) {
        if (r.k === 'wca') { shown = `${sign(val)}°`; sr = val === 0 ? 'no wind correction' : `${Math.abs(val)} degrees ${val > 0 ? 'right, added' : 'left, subtracted'}`; }
        else if (r.k === 'var' && model.plainVar) { shown = `${Math.abs(val)}°`; sr = `${model.varText || ''}: add or subtract is yours to work out`; }     // a problem: the sign is part of the answer
        else if (r.k === 'var') { shown = `${sign(val)}°`; sr = `${model.varText || ''}: ${Math.abs(val)} degrees ${val > 0 ? 'added' : 'subtracted'}`; }
        else if (r.k === 'dev') { shown = `${sign(val)}°`; sr = `${Math.abs(val)} degrees ${val > 0 ? 'added' : val < 0 ? 'subtracted' : ''}`; }
        else { shown = `${d3(val)}°`; sr = `${d3(val)} degrees ${({ T: 'true', M: 'magnetic', C: 'compass' })[r.unit]}`; }
      }
      const op = r.k === 'wca' || r.k === 'var' || r.k === 'dev';
      const note = r.k === 'wca' && has && val ? (val > 0 ? 'R' : 'L') : r.k === 'var' && has ? (model.varText || '') : '';
      return `<li class="${op ? 'op' : 'val'} ${has ? 'has' : ''} ${f === r.k ? 'focus' : ''}" data-rung="${r.k}"><span class="rn">${esc(r.name)}</span><span class="rv">${shown}${!op && has ? `<span class="unit u-${r.unit.toLowerCase()}">${r.unit}</span>` : ''}${note ? `<em>${esc(note)}</em>` : ''}</span><span class="sr">: ${esc(sr)}</span></li>`;
    };
    el.innerHTML = `<button type="button" class="lhead" aria-expanded="${open}"><span>Heading ladder</span><i aria-hidden="true">${open ? '▾' : '▸'}</i></button>
      ${open ? `${model.title ? `<p class="lt">${esc(model.title)}</p>` : ''}<ol>${RUNGS.map(row).join('')}</ol>` : ''}`;
    el.querySelector('.lhead').onclick = () => { open = !open; draw(); };
  }
  return {
    show(m) { model = m; draw(); }, hide() { model = null; draw(); },
    setOpen(o) { open = !!o; draw(); },
    get state() { return model ? { open, focus: model.focus || null, known: [...(model.known || [])], v: { ...(model.v || {}) }, title: model.title } : null; },
  };
}
