// The module's data, read from planning/data/ when the page opens (not bundled, so a reviewer can clear a CFI flag or
// tune a tolerance by editing one JSON file). Everything is fetched once and kept.
const D = {};
const get = (p) => fetch('data/' + p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
export async function loadData(scenarioId = 'practice-tqe-sux') {
  const [sources, lessons, tolerances, risk, scenario, glossary, airspace, vfr, hints] = await Promise.all([get('sources.json'), get('lessons.json'), get('tolerances.json'), get('risk.json'), get('scenarios/' + scenarioId + '.json'), get('glossary.json'), get('airspace.json'), get('vfrmins.json'), get('hints.json')]);
  const [aircraft, charts, supplement] = await Promise.all([get('aircraft/' + scenario.aircraft + '.json'), get(scenario.performance?.charts || 'charts/perf-akts.json'), get(scenario.supplement || 'supplement.json')]);
  Object.assign(D, { sources, lessons, tolerances, risk, scenario, aircraft, charts, glossary, airspace, vfr, hints, supplement, lessonById: Object.fromEntries(lessons.lessons.map((l) => [l.id, l])) });
  return D;
}
export default D;
