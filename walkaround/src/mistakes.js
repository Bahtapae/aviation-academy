// The test of a section tells the course's one list of mistakes (assets/ready/store.js, page mistakes/) about every answer.
//   const mark = marker('weather', BANK, (q) => ({ q, d, c, a, w, show, why, src, go, v, pic }));   mark(ok, q)
// The question is written out only when the answer is wrong. q: the question; d: the facts it gives; c, a, w: the answers, the
// number of the right one, a reason for each; show: the right answer in words, for a question that is not a choice; why:
// the explanation; src: [the source in words, its address or null]; go: address of the lesson; v: { id, s, t } the video;
// pic: the question was asked with a picture or on the airplane. All of it is kept as plain text.
import { wrong, right } from '../../assets/ready/store.js';
export const plain = (h) => (h == null ? '' : new DOMParser().parseFromString(String(h).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<br\s*\/?>|<\/(p|li|div|tr|h\d|td|th|dt|dd)>/g, ' $&'), 'text/html').body.textContent.replace(/\s+/g, ' ').trim());
const text = (x) => (Array.isArray(x) ? x.map(plain) : x ? plain(x) : undefined);
const lines = (x) => (x ? String(x).split('\n').map(plain).filter(Boolean).join('\n') : undefined);
export function marker(sec, bank, make) {
  (globalThis.__mistakes ||= {})[sec] = { bank, item: (q) => item(make(q)) };   // for tests/mistakes.cjs
  return (ok, q) => { try { return ok ? right(sec, q.id) : wrong({ sec, id: q.id, ...item(make(q)) }); } catch (e) { console.error(e); return null; } };   // the list must never stop a test
}
function item(m) {
  const s = Array.isArray(m.src) ? m.src : [m.src], src = s[0] ? [plain(s[0]).replace(/^Sources?: /, ''), s[1] || null] : undefined;
  return { ...m, q: plain(m.q), d: lines(m.d), c: text(m.c), w: text(m.w), show: lines(m.show), why: text(m.why), src };
}
