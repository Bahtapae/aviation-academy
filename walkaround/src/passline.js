// The line under every section test: passed or not, what is needed, and the way on. A section is finished with 70 percent
// or more, the FAA's own pass mark for the knowledge test (assets/course.js uses the same number to mark it as finished).
export const PASS = 0.7;
export const need = (of) => Math.ceil(of * PASS - 1e-9);
// the course's sections, in order (the same ids as in assets/course.js)
const ORDER = ['becoming', 'basics', 'flight', 'systems', 'performance', 'weather', 'airports', 'airspace', 'navigation', 'judgment', 'planning', 'maneuvers'];
export const sectionHref = (id) => `../course/${id}/`;
// right of `of` in a full test; what: what one of them is called
export function passLine(id, right, of) {
  const n = ORDER.indexOf(id) + 1, next = ORDER[n], pct = Math.floor((100 * right) / of), ok = right >= need(of);
  // every wrong answer is on the course's one list and comes back after a few days
  const list = right < of ? ' <a href="../mistakes/">My mistakes</a>' : '';
  return ok
    ? `<div class="passline ok" data-pass="1"><p><b>Passed with ${pct} percent.</b> Section ${n} is finished.</p><p class="pl-links">${next ? `<a href="${sectionHref(next)}">Go to Section ${n + 1}</a>` : '<a href="../#/">Go to the front page</a>'} <a href="${sectionHref(id)}">Back to Section ${n}</a>${list}</p></div>`
    : `<div class="passline no" data-pass="0"><p><b>Not passed yet: ${pct} percent.</b> You need 70 percent, which is ${need(of)} of ${of}. Go over the ones you missed, then try again.</p><p class="pl-links"><a href="${sectionHref(id)}">Back to Section ${n}</a>${list}</p></div>`;
}
