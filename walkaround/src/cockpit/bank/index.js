// The Pilot Judgment and Risk question bank: one list, every question in the same shape.
//
// {
//   id, source: 'official' | 'published' | 'original',
//   sub (subtopic id), obj (FAA-S-ACS-6C code), also [codes], phase, env: 'clear' | 'storm', scenario?, envWhy?,
//   stem, figure?, choices: [{ key: 'A'|'B'|'C', text, why }], answer: 'A'|'B'|'C',
//   origin: { doc, q, page, code, key }   (official only: where the question came from and how the answer was settled)
//   refs: [{ label, url }]                 (supporting FAA material, resolved to readable labels and links)
// }
import { DOCS, AIM_PARAS, aimUrl, cfrUrl, PHAK_CH, RMH_CH, AFH_CH, GFH_CH, CHAPTER_URL } from './sources.js';
import { SUBTOPICS, OBJECTIVES, OUT_OF_SCOPE } from './objectives.js';
import official from './official.js';
import a from './original-a.js';
import b from './original-b.js';
import c from './original-c.js';
import d from './original-d.js';
import e from './original-e.js';
import { NOTES, FEEDBACK, LESSONS, GUIDED, LINKS } from './guided.js';

const KEYS = ['A', 'B', 'C'];
const CH = { PHAK: PHAK_CH, RMH: RMH_CH, AFH: AFH_CH, GFH: GFH_CH };
const CHECKED = 'December 2026';

export function resolveRef(r) {
  const [doc, where, section, page] = r, D = DOCS[doc === 'CFR' ? (String(where).startsWith('830.') ? 'CFR49' : 'CFR14') : doc];
  if (!D) throw new Error('unknown document ' + doc);
  // the AIM and the eCFR are living documents with no edition letter, so the label says when the text was checked
  if (doc === 'AIM') return { label: `AIM ${where}, ${AIM_PARAS[where] || '?'} (online edition, checked ${CHECKED})`, url: aimUrl(where), doc, where };
  if (doc === 'CFR') { const sec = String(where).replace(/\(.*$/, ''); return { label: `${sec.startsWith('830.') ? '49' : '14'} CFR ${where} (eCFR, checked ${CHECKED})`, url: cfrUrl(sec), doc, where: sec }; }
  if (CH[doc]) return { label: `${D.short} (${D.id}), Ch. ${where}, ${CH[doc][where] || '?'}${section ? ' — ' + section : ''}${page ? ', p. ' + page : ''}`, url: (CHAPTER_URL[doc] || {})[where] || D.url, doc, where, section, page };
  if (doc === 'ACS') return { label: `ACS (${D.id}) ${where}`, url: D.url, doc, where };
  return { label: `${D.short} ${where}`, url: D.url, doc, where };
}

function normalize(q, source, sub) {
  const choices = q.ch.map((c, i) => (Array.isArray(c) ? { key: KEYS[i], text: c[0], why: c[1] } : { key: KEYS[i], text: c, why: q.why[i] }));
  const out = {
    id: q.id, source, sub: q.sub || sub, obj: q.obj, also: q.also || [], phase: q.phase, env: q.env,
    scenario: q.scenario || null, envWhy: q.envWhy || null, stem: q.stem, figure: q.figure || null,
    choices, answer: KEYS[q.ans], refs: q.refs.map(resolveRef), raw: q.refs,
  };
  if (NOTES[q.id]) out.note = NOTES[q.id];
  if (FEEDBACK[q.id]) out.feedback = Object.fromEntries(KEYS.map((k, i) => [k, FEEDBACK[q.id][i]]));
  const lesson = LESSONS.find((l) => l.practice.includes(q.id)); if (lesson) out.lesson = lesson.id;
  if (source === 'official') {
    const D = DOCS[q.doc];
    out.origin = { doc: q.doc, title: D.title, url: D.url, note: D.note, q: q.q, page: q.page, code: q.code, key: q.key };
  }
  return out;
}

const originals = [];
for (const part of [a, b, c, d, e]) for (const [sub, list] of Object.entries(part)) for (const q of list) originals.push(normalize(q, 'original', sub));

export const QUESTIONS = [...official.map((q) => normalize(q, 'official')), ...originals];
export const PUBLISHED_COUNT = QUESTIONS.filter((q) => q.source === 'published').length;
export { SUBTOPICS, OBJECTIVES, OUT_OF_SCOPE, DOCS, LESSONS, GUIDED, LINKS };
export { BOOKS } from './sources.js';

export const PHASES = { preflight: 'Before the flight', departure: 'Departure', enroute: 'En route', arrival: 'Arrival', general: 'Any phase' };
export const SOURCE_LABELS = { official: 'Official FAA sample', published: 'Published study-book question', original: 'Original FAA-aligned practice' };
