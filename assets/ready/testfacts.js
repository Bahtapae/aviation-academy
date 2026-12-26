// The test of every section in three numbers: how many questions, how many must be right (70 percent), and about how long a student
// needs. The minutes are an estimate: reading at 150 words a minute, some seconds to think, and the time for charts and tools.
// Used by the section pages (through assets/video-counts.js, see scripts/build-pages.mjs) and by the first screen of every test.
export const TESTS = {
  becoming: { n: 50, min: 25 }, basics: { n: 55, min: 30 }, flight: { n: 12, min: 10, plus: 'and one more for each idea you miss' }, systems: { n: 16, min: 15 },
  performance: { n: 50, min: 60 }, weather: { n: 50, min: 50 }, airports: { n: 50, min: 50 }, airspace: { n: 30, min: 25 },
  navigation: { n: 40, min: 60 }, judgment: { n: 40, min: 30 }, maneuvers: { n: 45, min: 25 },
};
for (const t of Object.values(TESTS)) t.need = Math.ceil(t.n * .7 - 1e-9);
const long = (m) => (m === 60 ? 'about an hour' : `about ${m} minutes`);
// "50 questions, 35 right to pass, about 25 minutes"
export const line = (id) => { const t = TESTS[id]; return t ? `${t.n} questions, ${t.need} right to pass, ${long(t.min)}` : ''; };
// the small line on question 1, only when this is the whole test (not a short practice round)
export const first = (id, of) => { const t = TESTS[id]; return t && of === t.n ? `You need ${t.need} of ${t.n}. It takes ${long(t.min)}. Your place is saved, so you can stop and come back.` : ''; };
// the three numbers, large, for a page before the test
export const html = (id) => { const t = TESTS[id]; return t ? `<ul class="tfacts"><li><b>${t.n}</b> questions</li><li><b>${t.need}</b> right to pass</li><li><b>${t.min}</b> minutes or so</li></ul>` : ''; };
