// The grading engine of "Plan a Complete Flight". No page code: the steps hand it the student's entries, it hands
// back one result per field: right or wrong, what was expected, what the student entered, whether a right answer
// only follows from the student's own earlier numbers (carry-forward), the likely cause of a wrong one, and the
// lesson to go back to.
//
// Carry-forward: each field knows how to compute its expected value from the fields before it. The engine computes
// every field twice: once from the correct earlier values (the "true" expected) and once from the student's own
// earlier entries (the "own" expected). An entry that matches the true value is right. One that matches only the own
// value is also right (carried: true), because the student did this step correctly; the earlier mistake keeps its
// own flag, so one slip does not fail every step after it.
import { angDiff } from './calc.js';

/** is an entry within tolerance of the expected value? circular for headings and courses (359 is 1 from 001) */
export function within(entered, expected, tol, circular = false) {
  if (entered == null || entered === '' || !Number.isFinite(Number(entered)) || !Number.isFinite(expected)) return { ok: false, diff: NaN };
  const d = circular ? angDiff(Number(entered), expected) : Number(entered) - expected;
  return { ok: Math.abs(d) <= tol + 1e-9, diff: d };
}
/** a number the student typed: "2,844" -> 2844, "" -> null; anything else -> NaN */
export function num(v) { if (v == null) return null; const s = String(v).trim().replace(/,/g, ''); if (s === '') return null; const n = Number(s); return Number.isFinite(n) ? n : NaN; }

/**
 * Grade a chain of fields.
 * spec.fields: [{ id, label, kind: tolerance key | 'choice', circular, lesson, given (shown, not graded),
 *                 compute(v, ctx) -> expected (v: the values of the fields before it),
 *                 causes: [{ id, text, lesson, compute(v, ctx) -> the value a student gets with that wrong method }] }]
 * entries: { fieldId: what the student typed or chose }
 * tols: the tolerances file. ctx: whatever the computes need (the scenario, the airplane).
 * Returns { results: [...], score: { right, total }, firstMistake }.
 */
export function gradeChain(spec, entries, tols, ctx = {}) {
  const truth = {}, own = {}, results = [];
  for (const f of spec.fields) {
    // ownCompute: a field whose own value comes from another step (the student's own earlier answer there)
    const expTrue = f.compute(truth, ctx), oc = f.ownCompute?.(own, ctx), expOwn = oc != null && Number.isFinite(oc) ? oc : f.compute(own, ctx);
    truth[f.id] = expTrue;
    const raw = entries[f.id];
    if (f.given) { own[f.id] = expTrue; continue; }
    let r;
    if (f.kind === 'choice') {
      const e = raw == null || raw === '' ? null : raw;
      const okT = e != null && e === expTrue, okO = e != null && e === expOwn;
      r = { ok: okT || okO, carried: !okT && okO, diff: null };
      own[f.id] = e == null ? expOwn : e;
    } else {
      const tol = tols[f.kind]?.tol; if (tol == null) throw new Error('no tolerance for ' + f.kind);
      const e = num(raw), a = within(e, expTrue, tol, f.circular), b = within(e, expOwn, tol, f.circular);
      r = { ok: a.ok || b.ok, carried: !a.ok && b.ok, diff: a.diff, tol, unit: tols[f.kind].unit };
      // later fields carry the student's own number forward; a blank or garbled entry carries what they should
      // have had from their own numbers, so one blank doesn't spoil the rest
      own[f.id] = e == null || Number.isNaN(e) ? expOwn : e;
    }
    r.id = f.id; r.label = f.label; r.entered = raw == null ? '' : raw; r.expected = expTrue; r.expectedOwn = expOwn; r.lesson = f.lesson; r.spot = f.spot; r.blank = raw == null || raw === '';
    if (!r.ok && !r.blank) r.cause = likelyCause(f, raw, own, truth, ctx, tols);
    if (!r.ok && r.blank) r.cause = { id: 'blank', text: 'No answer yet.', lesson: f.lesson, spot: f.spot };
    results.push(r);
  }
  const graded = results;
  return { results, score: { right: graded.filter((r) => r.ok).length, total: graded.length }, firstMistake: results.find((r) => !r.ok) || null };
}

/** which named wrong method gives the student's number? (checked against their own earlier numbers, then the true ones) */
function likelyCause(f, raw, own, truth, ctx, tols) {
  if (f.kind === 'choice') {
    for (const c of f.causes || []) { const v = c.compute(own, ctx); if (v === raw) return { id: c.id, text: c.text, lesson: c.lesson || f.lesson, spot: c.spot || f.spot }; }
    return { id: 'other', text: f.otherText || 'Not the answer the numbers give.', lesson: f.lesson, spot: f.spot };
  }
  const e = num(raw); if (Number.isNaN(e)) return { id: 'nan', text: 'That isn’t a number this answer can use.', lesson: f.lesson, spot: f.spot };
  const tol = tols[f.kind].tol;
  for (const base of [own, truth]) for (const c of f.causes || []) {
    let v; try { v = c.compute(base, ctx); } catch { continue; }
    if (Number.isFinite(v) && within(e, v, c.tol != null ? c.tol : tol, f.circular).ok) return { id: c.id, text: c.text, lesson: c.lesson || f.lesson, spot: c.spot || f.spot };
  }
  return { id: 'other', text: f.otherText || 'This doesn’t match the method. Work it again from the numbers above.', lesson: f.lesson, spot: f.spot };
}

/** a multiple-choice question: { answer, choices: [{ id, text, why }] } */
export function gradeChoice(q, picked) {
  const ok = picked === q.answer, c = q.choices.find((x) => x.id === picked), right = q.choices.find((x) => x.id === q.answer);
  return { ok, picked, answer: q.answer, why: c?.why || '', rightWhy: right?.why || '', lesson: q.lesson };
}
