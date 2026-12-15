// Progress for Section 11, kept the way the other sections keep theirs: one localStorage key,
// aviation-academy-planning-v1 = { v: 1, scenario, scenarios: { [id]: { steps: { [n]: {...} } } }, minimums, ... }.
// Saved per scenario and per step, so a later capstone keeps its own answers beside the practice flight's.
export const KEY = 'aviation-academy-planning-v1';
let S = load();
function load() {
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) return x; } catch { /* a broken or missing store starts fresh */ }
  return { v: 1, scenario: 'practice-tqe-sux', scenarios: {}, minimums: null };
}
let timer = 0;
export function save(now = false) {
  clearTimeout(timer);
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: progress lives for this visit only */ } };
  if (now) w(); else timer = setTimeout(w, 150);
}
addEventListener('pagehide', () => save(true));
export const all = () => S;
export function scen(id = S.scenario) { return (S.scenarios[id] ||= { steps: {} }); }
/** the saved object for one step of the current scenario (created on first use) */
export function step(n, id = S.scenario) { return (scen(id).steps[n] ||= {}); }
export function setStep(n, patch, id = S.scenario) { Object.assign(step(n, id), patch); save(); }
export function minimums() { return S.minimums; }
export function setMinimums(m) { S.minimums = m; save(); }
export function reset() { S = { v: 1, scenario: 'practice-tqe-sux', scenarios: {}, minimums: null }; save(true); }

// ---------------------------------------------------------------- after the ten steps (build stage 4)
// caps: { [capId]: { seed, en: { [task]: entries }, hints: { [task]: level }, result, best, runs } }
// logbook: [{ cap, n, date, route, distNM, conditions, score, total, at, seed }], checkride: { seed, phase, en, endsAt, oral, result }
export function cap(id) { return ((S.caps ||= {})[id] ||= {}); }
export function setCap(id, patch) { Object.assign(cap(id), patch); save(); }
export function logbook() { return (S.logbook ||= []); }
export function addLog(e) { logbook().push(e); save(); }
export function checkride() { return (S.checkride ||= {}); }
export function setCheckride(patch) { Object.assign(checkride(), patch); save(); }
export function resetCheckride(rec) { S.checkride = { ...rec }; save(); }

// ---------------------------------------------------------------- the module videos
// videos: { [videoId]: { watched } }, videoPrefs: { speed, folded } (the same key, so watching counts as progress)
export function video(id) { return ((S.videos ||= {})[id] ||= {}); }
export function setVideo(id, patch) { Object.assign(video(id), patch); save(); }
export function videoPrefs() { return (S.videoPrefs ||= {}); }
export function setVideoPrefs(patch) { Object.assign(videoPrefs(), patch); save(); }
