// Glossary cards (build stage 2, used by every step from here on). A term in the text is a dotted button made by
// gl('wca') or gl('wca', 'crab angle'); hovering or focusing it shows a one-line definition card, and a tap or Enter
// pins the card with its FAA source and a link to the lesson that teaches the term. Escape closes a pinned card and
// puts the focus back on the term. Definitions and sources: planning/data/glossary.json.
import D from './data.js';
import { esc, lessonUrl, lessonTitle } from './ui.js';

/** a glossary term in running text (falls back to plain text if the id is unknown) */
export function gl(id, text) {
  const t = D.glossary?.terms?.[id];
  if (!t) return esc(text ?? id);
  return `<button type="button" class="gl" data-gl="${esc(id)}" aria-expanded="false" aria-controls="gl-card">${esc(text ?? t.term)}</button>`;
}

let card = null, owner = null, pinned = false, hideT = 0, quiet = null;   // quiet: the term getting focus back (no card for that)
function ensure() {
  if (card) return card;
  card = document.createElement('div');
  card.id = 'gl-card'; card.className = 'glcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'false'); card.hidden = true;
  document.body.appendChild(card);
  card.addEventListener('pointerenter', () => clearTimeout(hideT));
  card.addEventListener('pointerleave', () => { if (!pinned) hide(); });
  card.addEventListener('click', (e) => { if (e.target.closest('[data-glx]')) { hide(true); } else if (e.target.closest('a')) hide(); });
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); hide(true); } });
  return card;
}
function cite(t) { return (t.cite || []).map((c) => { const d = D.sources.docs[c.doc]; return d ? `${esc(d.number)}, ${esc(c.loc)}` : ''; }).filter(Boolean).join('; '); }
function show(btn, pin) {
  const t = D.glossary?.terms?.[btn.dataset.gl]; if (!t) return;
  ensure(); clearTimeout(hideT);
  if (owner && owner !== btn) owner.setAttribute('aria-expanded', 'false');
  owner = btn; pinned = !!pin;
  card.innerHTML = `<p class="glt"><b>${esc(t.term)}</b>${pinned ? '<button type="button" class="glx" data-glx aria-label="Close">×</button>' : ''}</p><p class="gld">${esc(t.def)}</p>
    <p class="glc">${cite(t)}</p><a class="glgo" href="${lessonUrl(t.lesson)}">Lesson: ${esc(lessonTitle(t.lesson))} ›</a>`;
  card.setAttribute('aria-label', t.term);
  card.classList.toggle('pinned', pinned); card.hidden = false;
  btn.setAttribute('aria-expanded', pinned ? 'true' : 'false');
  place(btn);
  if (pinned) card.querySelector('.glgo')?.focus({ preventScroll: true });
}
function place(btn) {
  const r = btn.getBoundingClientRect(), w = Math.min(320, innerWidth - 16);
  card.style.width = w + 'px';
  const h = card.offsetHeight, left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const below = r.bottom + 8 + h < innerHeight - 8, top = below ? r.bottom + 8 : Math.max(8, r.top - h - 8);
  card.style.left = left + 'px'; card.style.top = top + 'px';
}
function hide(back) {
  if (!card || card.hidden) return;
  card.hidden = true; pinned = false;
  if (owner) { owner.setAttribute('aria-expanded', 'false'); if (back) { quiet = owner; owner.focus({ preventScroll: true }); quiet = null; } }
  owner = null;
}
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('[data-gl]'); if (b && e.pointerType === 'mouse' && !pinned) show(b, false); });
document.addEventListener('pointerout', (e) => { const b = e.target.closest?.('[data-gl]'); if (b && !pinned && e.pointerType === 'mouse') { clearTimeout(hideT); hideT = setTimeout(() => hide(), 180); } });
document.addEventListener('focusin', (e) => { const b = e.target.closest?.('[data-gl]'); if (b && b === quiet) return; if (b && !pinned) show(b, false); else if (!pinned && card && !card.contains(e.target)) hide(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-gl]');
  if (b) { e.preventDefault(); if (pinned && owner === b) hide(true); else show(b, true); return; }
  if (card && !card.hidden && !card.contains(e.target)) hide();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && card && !card.hidden) hide(true); });
addEventListener('hashchange', () => hide());
addEventListener('resize', () => { if (owner && card && !card.hidden) place(owner); });
// a pinned card, or the card of a term that has the keyboard focus, follows its term (focusing a term below the fold
// scrolls the page, and that scroll must not close the card it just opened); a card opened by hovering closes
document.addEventListener('scroll', () => { if (owner && card && !card.hidden) { if (pinned || owner === document.activeElement) place(owner); else hide(); } }, true);
