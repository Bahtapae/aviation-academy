// The one list of mistakes of the whole course, in this browser only (aviation-academy-mistakes-v1).
// Every test writes to it: the practice test and the oral exam (assets/ready/) and the test of every section (the lesson
// apps in walkaround/src and planning/ import this same file when they are built).
//   wrong({ sec, id, q, ... })   a wrong answer: the question goes on the list, or starts again, and comes back in 2 days
//   right(sec, id)               a right answer to a question that is due: it comes back after 5 days, then after 14, then it is known
// A question of the bank is kept by its number only (sec 'practice'): its text is in assets/practice/bank.json. A question of a
// lesson app is kept with its text: q, c (answers), a (the right one), w (a reason for each) or show (the answer in words) and
// why, src [name, address], v (video id), go (address of the lesson).
const KEY = 'aviation-academy-mistakes-v1', DAY = 864e5;
export const STEPS = [2, 5, 14];   // days until a question comes back: after a mistake, after one right answer, after two
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.items ? s : { v: 1, items: {} }; } catch { return { v: 1, items: {} }; } }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export const keyOf = (sec, id) => `${sec}:${id}`;
// due at the start of that day, so that a question from the evening does not hide until the evening
const inDays = (n, now) => { const d = new Date(now + n * DAY); d.setHours(0, 0, 0, 0); return d.getTime(); };
export function wrong(item, now = Date.now()) {
  const s = load(), k = keyOf(item.sec, item.id), old = s.items[k];
  s.items[k] = { ...item, first: old?.first || now, last: now, n: (old?.n || 0) + 1, step: 0, due: inDays(STEPS[0], now) };
  save(s); return s.items[k];
}
// early: a right answer before the day the question was due changes nothing
export function right(sec, id, now = Date.now()) {
  const s = load(), it = s.items[keyOf(sec, id)]; if (!it || it.known || it.due > now) return it || null;
  it.step += 1; it.last = now; if (it.step >= STEPS.length) { it.known = now; it.due = null; } else it.due = inDays(STEPS[it.step], now);
  save(s); return it;
}
export function drop(sec, id) { const s = load(); delete s.items[keyOf(sec, id)]; save(s); }
export function lists(now = Date.now()) {
  const all = Object.values(load().items), by = (f) => (a, b) => f(a) - f(b);
  return { due: all.filter((x) => !x.known && x.due <= now).sort(by((x) => x.due)), later: all.filter((x) => !x.known && x.due > now).sort(by((x) => x.due)), known: all.filter((x) => x.known).sort((a, b) => b.known - a.known), all };
}
