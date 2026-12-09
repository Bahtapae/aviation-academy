// Section 7 (airports/): the recorded radio voices, checked in the real page. Every clip is served and its length
// matches voices.json; a fixed line plays its clip with captions that move forward through the words and end on the
// last one; your own call built from pieces plays one clip per piece; an edited line, the "This device" setting and a
// clip that fails to load all fall back to the device voice (or timed captions); stopping cuts the clip.
// Run: node tests/ap-audio.cjs   (CHROME=/path/to/chrome if Playwright's own browser is not installed).
const { open } = require('./guided-lib.cjs');
const res = []; const ok = (c, m) => { res.push((c ? 'ok   ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };

(async () => {
  const { p, b, errs } = await open({ w: 1280, h: 800, url: 'airports/#preview' });
  await p.addInitScript(() => { window.__AP_AUDIO_TEST = 1; });
  const asked = []; p.on('request', (r) => { if (/\/ap\/audio\//.test(r.url())) asked.push(r.url().split('/').pop()); });
  await p.route('**/ap/audio/gSayAgain.mp3', (r) => r.fulfill({ status: 404, body: 'gone' }));
  await p.reload();
  await p.waitForFunction(() => window.__ap && __ap.S, null, { timeout: 300000 });
  await p.click('#go');   // a real click: the page may play sound after it
  await p.waitForTimeout(500);

  // 1. every clip is there and as long as the manifest says
  const man = require('../walkaround/src/ap/voices.json');
  const ids = Object.keys(man.clips);
  const meas = await p.evaluate(async (list) => {
    const base = (window.__AA_MODELS || '../walkaround/models/') + 'ap/audio/', out = {};
    for (const [id, f] of list) {
      out[id] = await new Promise((res) => { const a = new Audio(base + f); a.preload = 'metadata'; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(-1); setTimeout(() => res(-2), 15000); });
    }
    return out;
  }, ids.filter((id) => id !== 'gSayAgain').map((id) => [id, man.clips[id].f]));
  const bad = Object.entries(meas).filter(([id, d]) => !(Math.abs(d - man.clips[id].d) < 0.12));
  ok(bad.length === 0 && Object.keys(meas).length === ids.length - 1, `all ${ids.length - 1} clips load and match their listed length` + (bad.length ? ' — bad: ' + JSON.stringify(bad.slice(0, 5)) : ''));
  ok(Object.keys(man.pieces).length === 61, 'a clip for each of the 61 call pieces (warm-up and Study)');

  // helper: play a line and record the caption events
  const play = (expr, opts = { sidetone: true }, stopAfter = 0) => p.evaluate(async ([expr, opts, stopAfter]) => {
    const line = (0, eval)(expr), ev = [], t0 = performance.now();
    const off = (e, d) => { if (d && d.line === line) ev.push([e, Math.round(performance.now() - t0), d.i, d.ok]); };
    __ap.radio.on(off);
    const clips = __ap.radio.clipsFor(line, line.parts.map((x) => x.t).join(''));
    if (stopAfter) setTimeout(() => __ap.radio.stop(), stopAfter);
    const r = await __ap.radio.say(line, opts);
    return { r, ev, how: __ap.radio.R.lastVoice, ac: __ap.radio.acState && __ap.radio.acState(), ms: Math.round(performance.now() - t0), clips: clips ? clips.map((c) => c.id) : null, len: line.parts.map((x) => x.t).join('').length };
  }, [expr, opts, stopAfter]);

  // 2. a fixed Ground line plays its clip; captions move forward and end on the last word
  let r = await play('__ap.LINES.g2');
  const words = r.ev.filter((e) => e[0] === 'word').map((e) => e[2]);
  const mono = words.every((w, i) => i === 0 || w >= words[i - 1]);
  ok(r.clips && r.clips[0] === 'g2' && r.how === 'recorded', `Ground taxi clearance plays its recorded clip (played as: ${r.how})`);
  ok(r.r.heard && Math.abs(r.ms / 1000 - man.clips.g2.d) < 1.5, `it plays for about its length (${(r.ms / 1000).toFixed(1)} s of ${man.clips.g2.d} s)`);
  ok(words.length >= 8 && mono && words[words.length - 1] === r.len, `captions move forward through the words (${words.length} steps, last ${words[words.length - 1]} of ${r.len})`);
  const mid = r.ev.find((e) => e[0] === 'word' && e[2] >= 54 && e[2] <= 60);   // ", runway one eight" starts at char 55
  ok(mid && mid[1] > 2600 && mid[1] < 4300, `caption reaches "runway one eight" near when it is said (${mid ? mid[1] : '?'} ms; pause pinned at ${man.clips.g2.a.find((a) => a[0] === 54)?.[1]} s)`);

  // 3. your own call built from three pieces: three clips in order, one transmission
  r = await play(`({ id: 'meT', who: 'me', freq: 121700, pieces: ['Aviationary Ground', 'Cessna One Seven Two Alpha Victor', 'ready to taxi'], parts: [{ t: 'Aviationary Ground, Cessna One Seven Two Alpha Victor, ready to taxi.' }] })`);
  const pieceLen = ['Aviationary Ground', 'Cessna One Seven Two Alpha Victor', 'ready to taxi'].reduce((s, t) => s + man.clips[man.pieces[t]].d, 0);
  ok(r.clips && r.clips.length === 3 && r.how === 'recorded', `own call from pieces plays three recorded pieces (played as: ${r.how})`);
  ok(r.r.heard && Math.abs(r.ms / 1000 - pieceLen) < 1.6, `in one go (${(r.ms / 1000).toFixed(1)} s for ${pieceLen.toFixed(1)} s of clips plus short gaps)`);
  const w3 = r.ev.filter((e) => e[0] === 'word').map((e) => e[2]);
  ok(w3.some((w) => w >= 20 && w <= 54) && w3[w3.length - 1] >= r.len - 1, 'captions step through each piece');

  // 4. the verify call (fixed text of your own) finds its clip by its words
  r = await play(`({ id: 'me1', who: 'me', freq: 121700, parts: [{ t: 'Aviationary Ground, Cessna One Seven Two Alpha Victor, verify clearance for Cessna One Seven Two Alpha Victor.' }] })`);
  ok(r.clips && ['meVerify', 'mVerify'].includes(r.clips[0]) && r.how === 'recorded', `your "verify clearance" call plays a recorded clip of those words (${r.clips && r.clips[0]})`);   // the warm-up and the Study each recorded this call

  // 5. fallbacks: an edited line, the device setting, a clip that will not load
  r = await p.evaluate(() => __ap.radio.clipsFor({ id: 'g2', parts: [] }, 'Cessna One Seven Two Alpha Victor, runway three six.'));
  ok(r === null, 'a line whose words changed does not use the old clip');
  r = await p.evaluate(() => __ap.radio.clipsFor({ id: 'me9', who: 'me', parts: [] }, 'Ground, two alpha victor, request taxi.'));
  ok(r === null, 'a typed message has no clip (device voice)');
  await p.click('#tabs [data-tab=radio]'); await p.click('#voices [data-vmode=device]');
  r = await p.evaluate(() => ({ m: __ap.radio.R.voiceMode, c: __ap.radio.clipsFor(__ap.LINES.g2, __ap.LINES.g2.parts.map((x) => x.t).join('')), ls: localStorage.getItem('aviation-academy-airports-voices'), pressed: document.querySelector('#voices [data-vmode=device]').getAttribute('aria-pressed') }));
  ok(r.m === 'device' && r.c === null && r.ls === 'device' && r.pressed === 'true', '"This device" turns the recordings off and is remembered');
  await p.click('#voices [data-vmode=rec]');
  ok(await p.evaluate(() => __ap.radio.R.voiceMode === 'rec' && /Recorded voices/.test(document.querySelector('#voices').textContent)), '"Recorded" turns them back on and says what they are');
  r = await play('__ap.LINES.gSayAgain');
  const w5 = r.ev.filter((e) => e[0] === 'word').map((e) => e[2]);
  ok(r.how !== 'recorded' && r.r.heard && w5.length >= 3 && w5[w5.length - 1] >= r.len - 8, `(played as: ${r.how}) a clip that fails to load falls back and still shows every word (${w5.length} steps)`);

  // 6. stop cuts a clip at once
  r = await play('__ap.radio.atisLine', { sidetone: true }, 1200);
  ok(r.r.heard === false && r.ms < 2500, `stopping cuts the ATIS recording (${r.ms} ms)`);
  ok(await p.evaluate(() => !__ap.radio.busy()), 'nothing is left playing');
  ok(asked.includes('g2.mp3') && asked.length >= ids.length, `clips were fetched from models/ap/audio (${asked.length} requests)`);

  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  const fails = res.filter((l) => l.startsWith('FAIL')).length;
  console.log(`\n${res.length - fails}/${res.length} passed`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
