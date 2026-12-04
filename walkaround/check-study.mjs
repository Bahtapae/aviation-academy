// Traces the guided flight back to Study for This Flight, without a browser.
// It reads every string the flight can show (scenario cards, bank questions with every choice and explanation,
// cues, "look first" lines, captions, the debrief), finds the glossary words in them, and checks that:
//   - every word found is taught on a study card, and that card comes no later in the briefing than the first
//     flight card where the word appears;
//   - every glossary word is listed on the card it names;
//   - every checkpoint names a study card, and that card says it is used there;
//   - every card's "uses" points at a real checkpoint.
// node check-study.mjs [--text]   (--text writes the whole flight text, with words in [brackets], for reading)
import fs from 'node:fs';
import { GLOSSARY, findTerms } from './src/judgment/terms.js';
import { CARDS } from './src/judgment/cards.js';
import lesson from './src/flight/lessons/judgment.js';
import { buildLocalFlight } from './src/flight/plan-local.js';

const bad = [], say = (m) => bad.push(m), order = new Map(CARDS.map((c, i) => [c.id, i]));
const BY = new Map(lesson.bank.map((q) => [q.id, q]));
// the scenario's strings live inside its functions: take every quoted string of some length from the source
const src = fs.readFileSync(new URL('./src/judgment/scenario.js', import.meta.url), 'utf8');
// a small lexer: string literals and the literal parts of template strings, with their positions
function strings(code) {
  const out = []; let i = 0;
  const lit = (q) => { let t = '', at = i; i++; while (i < code.length && code[i] !== q) { if (code[i] === '\\') { t += code[i + 1]; i += 2; continue; } t += code[i++]; } i++; out.push([t, at]); };
  const tpl = () => { i++; let t = '', at = i; while (i < code.length && code[i] !== '`') { if (code[i] === '\\') { t += code[i + 1]; i += 2; continue; } if (code[i] === '$' && code[i + 1] === '{') { out.push([t, at]); t = ''; i += 2; let d = 1; while (i < code.length && d) { const ch = code[i]; if (ch === "'" || ch === '"') { lit(ch); continue; } if (ch === '`') { tpl(); continue; } if (ch === '{') d++; else if (ch === '}') d--; i++; } at = i; continue; } t += code[i++]; } i++; out.push([t, at]); };
  while (i < code.length) { const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; continue; }
    if (ch === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
    if (ch === "'" || ch === '"') { lit(ch); continue; } if (ch === '`') { tpl(); continue; } i++; }
  return out;
}
// whole tags go, and so do the halves of a tag cut by a ${…} (an attribute's tail at the start, a tag's head at the end)
const stripTags = (t) => t.replace(/^[^<>]*">/, ' ').replace(/<[^>]*$/, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const scenarioStrings = strings(src).map(([t, at]) => [stripTags(t), at]).filter(([t]) => t.length >= 10 && /[a-z] [a-z]/i.test(t) && !/[{}]|=>|querySelector|addEventListener|^[\w.-]+:[^ ]|;\s*$/.test(t));
// which checkpoint each piece of text belongs to: scenario strings are split by the section they sit in
const sections = [['briefing', 0], ['storm-update', src.indexOf('const UPDATE')], ['briefing', src.indexOf('// tabs of documents')], ['storm-update', src.indexOf('// ---------- 2.')], ['storm-late', src.indexOf('// ---------- 3.')], ['arrival-check', src.indexOf('// ---------- 4.')], ['debrief', src.indexOf('// ---------- the debrief')]];
const sectionOf = (i) => { let s = 'briefing'; for (const [id, at] of sections) if (at >= 0 && i >= at) s = id; return s; };

const texts = [];   // [checkpoint id, where, text]
for (const [t, at] of scenarioStrings) texts.push([sectionOf(at), 'scenario', t]);
for (const c of lesson.checkpoints) {
  if (c.cue) texts.push([c.id, 'cue', c.cue]); if (c.observe) texts.push([c.id, 'look first', c.observe]);
  if (c.question) { const q = BY.get(c.question); texts.push([c.id, 'question', q.stem]); for (const ch of q.choices) { texts.push([c.id, 'choice ' + ch.key, ch.text]); texts.push([c.id, 'why ' + ch.key, ch.why]); } texts.push([c.id, 'source', q.refs.slice(0, 2).map((r) => r.label).join('; ') + ' · ACS ' + q.obj]); }
}
const cpOrder = ['briefing', 'fuel-sample', 'passenger-brief', 'hold-short', 'climb-300', 'storm-update', 'storm-late', 'arrival-check', 'narrow-runway', 'short-final', 'debrief'];
// a caption belongs to the first checkpoint the student meets after it (by flight time)
const flight = buildLocalFlight(), cpT = lesson.checkpoints.filter((c) => !(typeof c.at === 'string' && c.at.startsWith('preflight.'))).map((c) => [c.id, flight.resolve(c.at)]).sort((a, b) => a[1] - b[1]);
const capCp = (at) => { const t = flight.resolve(at), hit = cpT.find(([, ct]) => ct >= t - 1e-6); return hit ? hit[0] : 'debrief'; };
for (const c of lesson.captions) texts.push([capCp(c.at), 'caption' + (c.radio ? ' (' + c.radio + ')' : ''), (c.radio ? c.radio + ': ' : '') + c.text]);

// 1. every word the flight uses is taught, and taught in time
const firstUse = new Map();
for (const [cp, where, t] of texts) for (const h of findTerms(t)) { const k = cpOrder.indexOf(cp); if (!firstUse.has(h.k) || k < firstUse.get(h.k).k) firstUse.set(h.k, { k, cp, where, t }); }
const cardFor = (cp) => { const c = lesson.checkpoints.find((x) => x.id === cp); return c ? c.topic : null; };
for (const [k, u] of firstUse) {
  const g = GLOSSARY[k], c = CARDS.find((x) => x.id === g.card);
  if (!c) { say(`${k}: names card ${g.card}, which does not exist`); continue; }
  if (!c.terms.includes(k)) say(`${k}: card ${c.id} does not list it`);
  const need = cardFor(u.cp); if (need && order.get(c.id) > order.get(need)) say(`${k}: first used at ${u.cp} (${u.where}), but taught on card ${c.id}, after that checkpoint's card ${need}`);
}
// 2. every card lists only words that name it
for (const c of CARDS) for (const k of c.terms) { if (!GLOSSARY[k]) say(`card ${c.id}: unknown word ${k}`); else if (GLOSSARY[k].card !== c.id) say(`card ${c.id}: lists ${k}, which names card ${GLOSSARY[k].card}`); }
for (const [k, g] of Object.entries(GLOSSARY)) if (!CARDS.some((c) => c.terms.includes(k))) say(`${k}: not listed on any card`);
// 3. checkpoints and cards point at each other
const cpIds = new Set(lesson.checkpoints.map((c) => c.id));
for (const c of lesson.checkpoints) { const card = CARDS.find((x) => x.id === c.topic); if (!card) say(`checkpoint ${c.id}: names no study card (topic ${c.topic})`); else if (!card.uses.includes(c.id)) say(`checkpoint ${c.id}: card ${card.id} does not list it under uses`); }
for (const c of CARDS) for (const u of c.uses) if (!cpIds.has(u)) say(`card ${c.id}: uses unknown checkpoint ${u}`);
// 4. nothing a definition says gives away a flight answer: the six questions' correct choices must not appear in Study
const study = JSON.stringify(CARDS) + JSON.stringify(GLOSSARY);
for (const c of lesson.checkpoints) if (c.question) { const q = BY.get(c.question); const right = q.choices.find((x) => x.key === q.answer).text; if (study.includes(right)) say(`${c.id}: Study contains the flight's correct answer verbatim: ${right}`); if (study.includes(q.stem)) say(`${c.id}: Study contains the flight's question verbatim`); }

const used = [...firstUse.keys()];
console.log(`${texts.length} pieces of flight text; ${used.length} different glossary words used in the flight; ${Object.keys(GLOSSARY).length} words in the glossary; ${CARDS.length} study cards.`);
const unusedInFlight = Object.keys(GLOSSARY).filter((k) => !firstUse.has(k));
if (unusedInFlight.length) console.log('Glossary words taught in Study but not seen in the flight text:', unusedInFlight.join(', '));
if (process.argv.includes('--text')) {
  const mark = (t) => { let out = '', pos = 0, seen = new Set(); for (const h of findTerms(t)) { if (h.i < pos || seen.has(h.k)) continue; out += t.slice(pos, h.i) + '[' + t.slice(h.i, h.j) + ']'; pos = h.j; seen.add(h.k); } return out + t.slice(pos); };
  fs.writeFileSync(process.argv[process.argv.indexOf('--text') + 1] || 'flight-text.txt', texts.sort((a, b) => cpOrder.indexOf(a[0]) - cpOrder.indexOf(b[0])).map(([cp, w, t]) => `${cp} | ${w} | ${mark(t)}`).join('\n'));
}
if (bad.length) { console.log('\nProblems:\n' + bad.map((b) => '  - ' + b).join('\n')); process.exit(1); }
console.log('Every word and decision in the flight traces back to a study card.');
