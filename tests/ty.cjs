// Test Yourself, Stage 1, in the browser: a scripted "student" flies one lap at Aviationary Field using only the page's
// own keyboard (real key events through Playwright), the way a person at a keyboard would: taxi from the ramp along
// Taxiway A, stop at the hold line, call the tower (key 1), take off from runway 36, climb, turn crosswind and downwind,
// trim, fly the base turn, the final approach, flare, touch down, roll out and turn off. The simulation clock is held in
// lockstep with the bot (?lockstep=1: the page advances only when told), because the software renderer here draws about
// one frame a second; the physics and the controls are the same fixed 240 Hz steps a real screen runs.
// Also checks the mouse yoke, a simulated gamepad (dead zone, centre calibration) and the touch controls on a phone.
// Env: CHROME (browser path), DSF (picture scale, default 1), SHOTS=1 (pictures along the way), ONLY=boot,home,walk,phone,mission,lap,mouse,pad,touch (boot: the page as a visitor opens it; walk: the Stage 2 checkpoint; VARIANT=th for the T-hangars; mission: a Stage 3 flight, see mission()),
// START=runway|downwind (short lap runs for tuning), STOPAT=<lap phase> (end the lap there, e.g. roll), DEBUG=1 (hold-line and fast-turn notes)
const { open, OUT } = require('./guided-lib.cjs');
const fs = require('fs'), path = require('path');
const E = process.env, ONLY = (E.ONLY || 'boot,home,walk,phone,mission,ui,mouse,pad,touch').split(',');
const res = [], meas = {};
const ok = (cond, name, detail = '') => { res.push(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); console.log(res[res.length - 1]); return cond; };
const info = (name, detail) => { res.push(`INFO ${name} — ${detail}`); console.log(res[res.length - 1]); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (d) => ((d + 540) % 360) - 180;
const DSF = +E.DSF || 1;

// ---------------------------------------------------------------- Stage 3: a whole mission, flown by a scripted student
// One flight from the parking place back to it, using only the page's keys, buttons and radio choices: (whole) the dispatch
// sheet and the walkaround, the engine start, the ATIS, Ground, the taxi (with the reroute or the runway 27 crossing when
// the mission has one), the run-up with its checklist, Tower: hold short, line up and wait, takeoff, the pattern with the
// traffic call (look for the traffic, answer truthfully), the landing clearance or a go-around, the exit (the whole airplane
// past the hold line), Ground again, the taxi in, parking and the securing checklist. The clock runs in lockstep.
// Env: M=main|th|busy|fresh, PART=whole|taxi|depart|tko|pattern|land|in, SEED (fresh: which day; whole: the walkaround seed),
// MODE=checkride, LOOK=0 (do not turn the head toward called traffic: the honest answer is then "negative contact"),
// STOPAT=<phase>, SHOTS=1 DSF=2 (pictures, tagged ty3-<M>-<PART>).
const GND = 121700, TWR = 118300, ATIS = 125650;
async function mission(o = {}) {
  const M = o.M || E.M || 'main', PART = o.PART || E.PART || 'whole', SEED = +(E.SEED || 7), MODE = o.MODE || E.MODE || 'practice', LOOK = E.LOOK !== '0', T0 = Date.now();
  // SCEN (Stage 4): rbfix = read "hold short of 36" back as a takeoff clearance, then correct it after Tower's query, stopped;
  // cross = taxi across the A1 hold line with no clearance (stop on "hold position"), then end the flight from the pause card;
  // resume = close the page on the downwind, open Test Yourself again, resume from the start screen and finish the flight
  const SCEN = o.SCEN || E.SCEN || '';
  const tag = `ty3-${M}-${PART}${MODE === 'checkride' ? '-ck' : ''}${SCEN ? '-' + SCEN : ''}`, ck = MODE === 'checkride';
  const url = `test-yourself/?lockstep=1&m=${M}&seed=${SEED}${PART === 'whole' ? '&first=1' : '&nodisp=1&part=' + PART}${ck ? '&mode=checkride' : ''}`;
  console.log(`mission ${M} ${PART} ${MODE} seed ${SEED}: ${url}`);
  const { b, p, errs } = await open({ url, w: 1440, h: 900, dsf: DSF });
  await p.waitForFunction(() => window.__ty && __ty.atc && __ty.out().t != null, null, { timeout: 400000 });
  const frames = async (n = 2) => { const f0 = await p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0); await p.waitForFunction((f) => (+document.querySelector('#stage').dataset.frames || 0) >= f, f0 + n, { timeout: 300000, polling: 100 }); };
  let quick = false;
  async function shot(name) { if (!E.SHOTS) return; await p.evaluate(() => { __ty.S.st.noRender = false; }); await frames(2); await p.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) }); if (quick) await p.evaluate(() => { __ty.S.st.noRender = true; }); }
  const mis = await p.evaluate(() => ({ ...__ty.mission }));
  info('mission', JSON.stringify(mis));
  const dest = mis.ramp, spotY = await p.evaluate(() => { const m = __ty.mission; return m.ramp === 'th' ? 1226 : 240 + 15 * ((m.spot || 5) - 1); });
  const R = { dispatch: null, walk: null, start: null };
  // ---------------- the dispatch sheet and the walkaround (whole flight only)
  if (PART === 'whole') {
    await p.waitForSelector('#ovDisp:not([hidden])', { timeout: 60000 });
    R.dispatch = await p.evaluate(() => ({ paused: __ty.paused, text: document.querySelector('#dispbody').innerText }));
    await shot('00-dispatch');
    await p.click('#di-go');
    await p.waitForFunction(() => __ty.pre && __ty.pre.run && !__ty.paused, null, { timeout: 60000 });
    const settle = async () => { await p.waitForFunction(() => !__ty.pre.flying, null, { timeout: 300000, polling: 100 }); await frames(2); };
    await frames(2);
    const run = await p.evaluate(() => __ty.pre.run.items);
    // a careful student: examine, then decide from what is seen (state read only to choose the right action, as eyes would)
    for (const [id] of run) {
      await p.click(`#prelist button[data-id="${id}"]`); await settle();
      const ex = { pitot: ['look'], controls: ['move', 'wiggle'], tire: ['tread', 'side'], oil: ['pull', 'wipe'], sample: ['light'], fuel: ['dipL', 'dipR'] }[id];
      for (let n = 0; n < 6; n++) {
        for (const k of ex) await p.click(`#insp .exam button[data-x="${k}"]`);
        const st = await p.evaluate((id) => __ty.pre.state(id), id);
        const bad = id === 'pitot' ? st.cover : id === 'sample' ? st.water > 0 : false;
        if (id === 'pitot' && st.cover) await shot('01-pitot-cover');
        await p.click(`#insp .dec button[data-k="${bad ? 'fix' : 'go'}"]`);
        const done = await p.evaluate((id) => __ty.pre.results().items.find((r) => r.id === id).done, id);
        if (done) break;
      }
      await p.click('#iback'); await settle();
    }
    R.walk = await p.evaluate(() => __ty.pre.results());
    await p.click('#pdoor'); await settle(); await p.click('#pdoor');
    await p.waitForFunction(() => __ty.phase === 'cockpit', null, { timeout: 300000, polling: 100 });
    await p.evaluate(() => { __ty.S.look(0, -10); __ty.S.st.noRender = true; }); quick = true;
    // engine start by the checklist (the walk test also clicks a switch in the 3D panel; here the checklist buttons do it)
    const order = [];
    for (let i = 0; i < 80; i++) {
      await p.evaluate(() => { __ty.advance(0.25); __ty.ckl.update(); __ty.ckl.draw(); });
      const s0 = await p.evaluate(() => ({ eng: __ty.sys.e.running, mix: __ty.sys.c.mix, step: __ty.stepId }));
      if (s0.eng && s0.mix > 0.8) break;
      const now = await p.evaluate(() => { const li = document.querySelector('#ckl li.now'); const bt = li && li.querySelector('button[data-ci]'); return li ? { t: li.querySelector('b').textContent, btn: !!bt, label: bt ? bt.textContent : '', hold: !!li.querySelector('#ckhold') } : null; });
      if (!now) continue;
      if (now.hold) { order.push('START'); await p.keyboard.down('KeyN'); await p.evaluate(() => __ty.advance(2.5)); await p.keyboard.up('KeyN'); continue; }
      if (now.btn) { order.push(now.label); await p.click('#ckl li.now button[data-ci]'); if (/^Prime/.test(now.label)) await p.evaluate(() => __ty.advance(4.6)); }
    }
    await p.evaluate(() => __ty.advance(3));
    for (let i = 0; i < 30; i++) {
      const st = await p.evaluate(() => { __ty.advance(0.4); __ty.ckl.update(); __ty.ckl.draw(); return __ty.stepId; });
      if (st !== 'after') break;
      const bt = await p.$('#ckl li.now button[data-ci]'); if (bt) await bt.click();
    }
    R.start = await p.evaluate(() => ({ eng: __ty.sys.e.running, rpm: __ty.out().rpm, avn: __ty.sys.avBus(), step: __ty.stepId }));
    R.start.order = order;
    console.log('  start', JSON.stringify(R.start));
    if (R.start.step === 'after' || E.STARTONLY) console.log('  start detail', JSON.stringify(await p.evaluate(() => ({ now: [...document.querySelectorAll('#ckl li.now')].map((li) => li.textContent.slice(0, 80)), oilP: __ty.sys.e.oilP, rpm: __ty.out().rpm, avn: __ty.sys.c.avn, park: __ty.input.c.park, mix: __ty.sys.c.mix, thr: __ty.input.c.throttle, ckl: document.querySelector('#ckl') && document.querySelector('#ckl').getBoundingClientRect().height, toasts: [...document.querySelectorAll('.toast')].map((t) => t.textContent.slice(0, 60)) }))));
    if (E.STARTONLY) return;
    await shot('02-engine-running');
  } else { await p.evaluate(() => { __ty.S.st.noRender = true; }); quick = true; }

  // ---------------- the flight
  const held = new Set(), want = new Set();
  async function keys() { for (const k of [...held]) if (!want.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } }
  const tap = (k) => p.keyboard.press(k);
  const radioSaid = [];
  async function say(k) { const i = s.radio.ch.indexOf(k); if (i < 0) return false; await tap('Digit' + (i + 1)); radioSaid.push({ k, t: +s.t.toFixed(1), phase }); return true; }
  async function tune(f) { if (s.radio.act === f) return true; if (s.radio.sby !== f) await p.click(`.rtune button[data-f="${f}"]`); await tap('KeyY'); return false; }
  const read = (dt) => p.evaluate((dt) => { if (dt) __ty.advance(dt); __ty.ckl.update(); __ty.ckl.draw(); const o = __ty.out(), c = __ty.input.c, s = __ty.fdm.s, A = __ty.atc, st = A.st, tr = st.trf, rr = st.rr;
    return { t: o.t, x: o.x, y: o.y, z: o.z, agl: o.agl - 1.2, alt: o.altFt, hdg: o.hdg, pitch: o.pitch, bank: o.bank, ias: o.ias, gs: o.gs, vs: o.vs, beta: o.beta, slip: o.slip, rpm: o.rpm, turn: o.turnRate, onGround: o.onGround, mains: o.mains, nose: o.nose, q: s.w[1] * 57.3, p: s.w[0] * 57.3, r: s.w[2] * 57.3,
      c: { elev: c.elev, ail: c.ail, rud: c.rud, throttle: c.throttle, trim: c.trim, flaps: c.flaps, park: c.park }, flaps: o.flaps,
      radio: { pend: st.pending, ch: A.choices().list.map((x) => x.k), busy: A.air.some((x) => x.freq === st.com.act && !x.ended && !x.atis), act: st.com.act, sby: st.com.sby, atis: st.atis.heard, tgDone: st.tgDone, keDone: st.keDone,
        clr: Object.fromEntries(Object.entries(st.clr).map(([k, v]) => [k, v ? !!v.ok : null])), land: !!st.clr.land, cross: st.clr.cross ? { twy: st.clr.cross.twy, hsc: st.clr.cross.hsc } : null, inLine: st.clr.taxiIn ? st.clr.taxiIn.line : null,
        ak: st.ak.phase, ph: st.phase, exitAt: st.exitAt, ga: { n: st.ga.n, active: st.ga.active }, inc: Object.keys(st.incursion).length, extend: st.extend, called: { ...st.called } },
      trf: tr ? { kind: tr.kind, phase: tr.phase, x: tr.x, y: tr.y, z: tr.z } : null, rr: rr ? { phase: rr.phase, hold: rr.hold, x: rr.x, y: rr.y } : null, seen: __ty.trfSeen,
      paused: __ty.paused, step: __ty.stepId, finished: __ty.finished, ended: __ty.ended, crashed: s.crashed && s.crashed.text, td: s.lastTd, park: __ty.parkDist(), eng: __ty.sys.e.running, rfb: document.querySelector('#rfb').textContent }; }, dt);
  let s = await read(0); s.trk = s.hdg;
  const lever = (cur, goal, pos, neg, tol = 0.04) => { if (goal > cur + tol) want.add(pos); else if (goal < cur - tol) want.add(neg); else if (Math.abs(goal) > 0.15) want.add(goal > 0 ? pos : neg); };
  const DT = 0.05;
  let phase = 'atis', tPhase = s.t, iE = 0, iA = 0, trimHist = [], trimPend = { n: 0 }, win = [], log = {}, keysUsed = { pitch: 0, total: 0 };
  const P = (k) => { phase = k; tPhase = s.t; };
  let route = null, legs = [], YB = -1350, taxiDev = [], taxiMaxTurnKt = 0, takeoff = {}, trimTest = null, turnTest = { beta: 0, slip: 0, n: 0, bank: 0 }, appr = [], tdRep = null, roll = {}, ckClicked = new Set(), pendSince = { k: null, t: 0 }, rfbSeen = [], meas2 = { lookAt: null };
  const sx = mis.ramp === 'th' ? -520 : -205, sy = mis.ramp === 'th' ? 1228 : spotY;
  const OUT_MAIN = [[sx, sy], [-175, sy], [-175, 380], [-120, 380], [-120, 8], [-48, 8]];
  const OUT_TH = [[[-520, 1228], [-470, 1228], [-470, 1215], [-470, 1048]], [[-470, 1048], [-470, 640], [-120, 640], [-120, 8], [-48, 8]]];
  const LINEUP = [[-48, 8], [-15, 8], [0, 8], [0, 40]];
  if (PART === 'whole' || PART === 'taxi') { P('atis'); legs = mis.ramp === 'th' ? [{ pts: OUT_TH[0], stop: 'cross' }, { pts: OUT_TH[1], stop: 'a1' }] : [{ pts: OUT_MAIN, stop: 'a1' }]; }
  if (PART === 'depart') P('hold');
  if (PART === 'tko') { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; }
  if (PART === 'pattern') P('downwind');
  if (PART === 'land') { P('final'); YB = -2400; }
  if (PART === 'in') { P('rollout'); roll = { y0: s.y, maxOff: 0, pitch0: s.pitch, elev0: 0 }; }
  const dbg = (...a) => { if (E.DEBUG) console.log('   ', ...a); };
  const quiet = () => !s.radio.busy;
  const hdgTo = (x, y) => (Math.atan2(x - s.x, y - s.y) * 57.2958 + 360) % 360;
  // ---- ground: follow a path at walking-to-jogging pace, slowing for corners and for the end of the path
  const follow = (pts, vMax) => {
    let best = { d: 1e9, i: 0, t: 0 }; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, tt = clamp(((s.x - ax) * dx + (s.y - ay) * dy) / L2, 0, 1), d = Math.hypot(s.x - ax - tt * dx, s.y - ay - tt * dy); if (d < best.d) best = { d, i: k, t: tt }; }
    let k = best.i, [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = Math.hypot(bx - ax, by - ay), at = best.t * L + 9;
    while (at > L && k < pts.length - 2) { at -= L; k++; [ax, ay] = pts[k]; [bx, by] = pts[k + 1]; L = Math.hypot(bx - ax, by - ay); }
    const tx = ax + (bx - ax) * Math.min(1, at / L), ty = ay + (by - ay) * Math.min(1, at / L), e = wrap(hdgTo(tx, ty) - s.hdg);
    const end = pts[pts.length - 1], dEnd = Math.hypot(end[0] - s.x, end[1] - s.y), nxt = pts[Math.min(best.i + 1, pts.length - 1)], dCorner = Math.hypot(nxt[0] - s.x, nxt[1] - s.y), corner = best.i + 2 < pts.length;
    const vt = Math.min(vMax, corner && dCorner < 30 ? 5 : vMax, Math.abs(e) > 20 ? 5 : vMax, Math.abs(s.r) > 2.5 ? 7 : vMax, dEnd < 40 ? Math.max(1.5, dEnd / 5) : vMax);
    lever(s.c.rud, clamp(0.06 * e - 0.05 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.06);
    const thrGoal = clamp(0.1 + 0.025 * (vt - s.gs) + iE, 0, 0.35); iE = clamp(iE + 0.0006 * (vt - s.gs), -0.1, 0.15);
    lever(s.c.throttle, thrGoal, 'KeyR', 'KeyF', 0.015);
    if (s.gs > vt + 2) want.add('Space');
    return dEnd;
  };
  const stop = () => { want.add('Space'); lever(s.c.throttle, 0, 'KeyR', 'KeyF', 0.01); iE = 0; };
  // ---- air: pitch, bank, rudder through the yoke and pedals
  const fly = ({ pitch, bank = 0, rudBeta = true }) => {
    lever(s.c.elev, clamp(0.07 * (pitch - s.pitch) - 0.05 * s.q, -1, 1), 'KeyS', 'KeyW', 0.03);
    iA = clamp(iA + 0.0015 * (bank - s.bank), -0.15, 0.15); lever(s.c.ail, clamp(0.035 * (bank - s.bank) - 0.02 * s.p + iA, -1, 1), 'KeyD', 'KeyA', 0.04);
    if (rudBeta) lever(s.c.rud, clamp(0.06 * s.beta + 0.09 * s.c.throttle, -1, 1), 'KeyE', 'KeyQ', 0.05);
  };
  const bankFor = (hdg, max = 20) => clamp(wrap(hdg - s.hdg) * 1.4, -max, max);
  const speedPitch = (ias, base) => { iE = clamp(iE + 0.004 * (s.ias - ias) * DT * 20, -6, 6); return clamp(base + 0.9 * (s.ias - ias) + iE, -8, 14); };
  const PATH = Math.tan(3 * Math.PI / 180);
  const remain = () => phase === 'abeam' ? Math.max(0, s.y - YB) + Math.abs(s.x) + (150 - YB) : phase === 'base' ? Math.abs(s.x) + (150 - s.y) : 150 - s.y;
  const pathPower = (base) => { const hT = Math.min(305, Math.max(0, remain()) * PATH), eh = hT - s.agl, vsDes = -s.gs * 101.27 * PATH; return { eh, thr: clamp(base + 0.012 * eh - 0.0005 * (s.vs - vsDes), 0.05, 0.8) }; };
  const trim = (thr = 0.03, n = 40) => {
    if (trimPend.n > 0) { want.add(trimPend.k); trimPend.n--; return; }
    trimHist.push(s.c.elev); if (trimHist.length < n) return; const m = trimHist.reduce((a, v) => a + v, 0) / trimHist.length; trimHist = [];
    if (Math.abs(m) > thr) { const dTrim = 0.7 * m * (m > 0 ? 28 / 14 : 23 / 8); trimPend = { k: m > 0 ? 'KeyT' : 'KeyG', n: Math.max(1, Math.round(Math.abs(dTrim) / (0.22 * DT))) }; } };
  const look = (yaw, pitch) => p.evaluate(([y, pt]) => __ty.S.look(y, pt), [yaw, pitch]);
  // the base turn waits for the traffic ahead (it has passed us on final or landed) and never comes before an "extend" is lifted
  const baseOK = () => { if (s.radio.extend && !s.radio.land) return false; if (s.radio.land) return true; const tr = s.trf; if (!tr || tr.phase !== 'air') return true; return tr.x > -300 && tr.y > s.y + 150; };
  // the way back in: from the taxiway Tower sent us to, on Ground's route, stopping at any runway 27 crossing
  const inLegs = (ex) => {
    const ey = { A2: 330, A3: 640, A4: 1180, A5: 1516 }[ex], north = ey > 1000, park = dest === 'th' ? [[-470, 1215], [-470, 1228], [-515, 1226]] : [[-175, spotY], [-203, spotY]];
    const off = [[-62, ey], [-120, ey]];
    if (dest === 'main') return north ? [{ pts: [...off, [-120, 1048]], stop: 'cross' }, { pts: [[-120, 1048], [-120, 520], [-175, 520], ...park], stop: 'park' }]
      : [{ pts: [...off, ...(ey < 400 ? [[-120, 380], [-175, 380]] : [[-120, 520], [-175, 520]]), ...park], stop: 'park' }];
    const toC = [[-470, 640], [-470, 952]];
    if (north) return [{ pts: [...off, [-120, 1048]], stop: 'cross' }, { pts: [[-120, 1048], [-120, 640], ...toC], stop: 'cross' }, { pts: [[-470, 952], ...park], stop: 'park' }];
    return [{ pts: [...off, ...(ey < 600 ? [[-120, 640]] : []), ...toC], stop: 'cross' }, { pts: [[-470, 952], ...park], stop: 'park' }];
  };
  const RB_IN = { g_in_main: 'm_rb_in_main', g_in_main_27: 'm_rb_in_main_27', g_in_th: 'm_rb_in_th', g_in_th_27a: 'm_rb_in_th_27a' };
  if (PART !== 'whole') await shot('01-start');
  // FLASH=1: every 2 s in the air (10 s on the ground), one frame is drawn and the ground in it is measured right after the drawing: the share
  // of the ground below the horizon that is white or near white (a white flash shows as a jump that goes away again).
  // Every fifth one is drawn from the outside view. The airplane's own white wing and strut sit in the seat view all the
  // time, so they are a steady floor, not a jump.
  const FLASH = !!E.FLASH, flashLog = [];
  if (FLASH) await p.evaluate(() => {
    const S = __ty.S, THREE = S.cam.constructor.prototype; void THREE; window.__fp = { want: 0, log: [] };
    const RW = 96, RH = 60;
    S.onDrawn(() => {
      if (__ty.phase === 'walk') __ty.pre.place();
      const F = window.__fp; if (!F.want) return; F.want = 0;
      const gl = S.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, buf = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      const cam = S.cam, v = cam.position.clone(); let ground = 0, white = 0;
      for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
        const nx = ((i + 0.5) / RW) * 2 - 1, ny = ((j + 0.5) / RH) * 2 - 1;
        v.set(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize(); if (v.y >= -0.055) continue;
        const px = Math.floor(((nx + 1) / 2) * w), py = Math.floor(((ny + 1) / 2) * h), k = (py * w + px) * 4, r = buf[k], g = buf[k + 1], b = buf[k + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b);
        ground++; if (mn >= 178 && mx - mn <= 64) white++;
      }
      const o = __ty.out(); F.log.push({ t: +o.t.toFixed(1), view: S.st.view, ground, white, share: ground > 40 ? +(white / ground).toFixed(3) : null, agl: Math.round(o.agl * 3.281), hdg: Math.round(o.hdg), bank: Math.round(o.bank), pitch: Math.round(o.pitch) });
    });
  });
  let flashNext = 0, flashN = 0;
  async function flashProbe() {
    flashN++; const out = flashN % 5 === 0 && s.radio.pend !== 'trf';
    await p.evaluate((out) => { if (out && __ty.S.st.view === 'seat') __ty.toggleView(); __ty.S.st.noRender = false; window.__fp.want = 1; }, out);
    await p.waitForFunction(() => !window.__fp.want, null, { timeout: 300000, polling: 30 });
    await p.evaluate((out) => { __ty.S.st.noRender = true; if (out && __ty.S.st.view !== 'seat') __ty.toggleView(); }, out);
  }
  for (let i = 0; i < 80000; i++) {
    want.clear();
    if (s.radio.pend !== pendSince.k) pendSince = { k: s.radio.pend, t: s.t };
    const pendFor = (k, d = 1.5) => s.radio.pend === k && quiet() && s.t - pendSince.t >= d;
    if (s.rfb && !rfbSeen.includes(s.rfb)) rfbSeen.push(s.rfb);
    // ================= the radio, wherever we are: answer what is asked of us
    if (pendFor('hsa')) await say('m_hs_a');
    else if (pendFor('cont')) await say('m_cont_a');
    else if (pendFor('cross')) await say(s.radio.cross && s.radio.cross.twy === 'A' ? (s.radio.cross.hsc ? 'm_cross_a_hsc' : 'm_cross_a') : 'm_cross_c');
    else if (pendFor('follow')) await say('m_follow_' + (s.trf ? s.trf.kind : 'ke'));
    else if (pendFor('extend')) await say('m_extend');
    else if (pendFor('land', 3)) { if (await say('m_land36')) log.landAns = { alt: s.alt, ias: s.ias, phase, paused: s.paused }; }
    else if (pendFor('baseclr', 2)) { if (await say('m_base_clr')) log.landAns = { alt: s.alt, ias: s.ias, phase, paused: s.paused }; }
    else if (pendFor('ga', 0.5)) await say('m_ga_rb');
    else if (pendFor('lct')) await say('m_lct');
    else if (pendFor('exit', 1)) await say('m_exit_rb');
    else if (s.radio.pend === 'trf') {
      // the traffic call: look where Tower says it is (LOOK), answer only with what was seen
      const tr = s.trf;
      if (tr && LOOK && phase !== 'final') { const dx = tr.x - s.x, dy = tr.y - s.y, d = Math.hypot(dx, dy), yaw = wrap(Math.atan2(dx, dy) * 57.2958 - s.hdg), el = Math.atan2(tr.z - s.z, d) * 57.2958 - s.pitch; await look(clamp(yaw, -150, 150), clamp(el, -40, 30)); meas2.lookAt = { yaw: +yaw.toFixed(0), el: +el.toFixed(0), d: Math.round(d) }; }
      if (quiet() && s.seen >= 1 && s.t - pendSince.t > 1) { if (!log.trfShot) { log.trfShot = 1; await shot('06-traffic-in-sight'); } if (await say('m_tis')) { log.trf = { ans: 'tis', seen: s.seen }; await look(0, -4); } }
      else if (quiet() && s.t - pendSince.t > 9 && s.seen < 0.5) { if (!log.trfShot) { log.trfShot = 1; await shot('06-traffic-not-seen'); } if (await say('m_negc')) { log.trf = { ans: 'negc', seen: s.seen }; await look(0, -4); } }
    }
    // a go-around report of our own, once
    if ((phase === 'ga' || (log.ga && s.radio.ga.active)) && !log.gaSaid && quiet() && s.radio.pend !== 'ga' && s.radio.ch.includes('m_ga')) { if (await say('m_ga')) log.gaSaid = s.t; }

    // ================= the phases
    if (phase === 'atis') { want.add('Space'); if (s.radio.act !== ATIS) await tune(ATIS); else if (s.radio.atis) { await tune(GND); P('gnd'); } }
    else if (phase === 'gnd') { want.add('Space'); if (s.radio.act !== GND) await tune(GND); else if (s.radio.tgDone && quiet() && s.t - tPhase > 4) { if (await say(dest === 'th' ? 'm_gnd_th' : 'm_gnd_main')) P('clr'); } }
    else if (phase === 'clr') { want.add('Space'); if (s.radio.pend === 'taxi' && quiet()) { if (E.SHOTS && !log.dgShot) { log.dgShot = 1; await p.evaluate(() => __ty.toggleDg(true)); await shot('03-taxi-clearance-diagram'); await p.evaluate(() => __ty.toggleDg(false)); } await say(dest === 'th' ? 'm_rb_th' : 'm_rb_main'); P('rbwait'); } }
    else if (phase === 'rbwait') { want.add('Space'); if (s.radio.clr.taxi) { if (s.c.park) await tap('KeyP'); P('taxi'); route = legs.shift(); } }
    else if (phase === 'taxi') {
      // the surprise: hold short of Alpha while Cessna 55TG passes on it
      const rrHold = s.rr && s.rr.hold;
      let dEnd;
      if (rrHold && s.x < -140) { dEnd = follow([...route.pts.filter((q) => q[0] < -150), [-146, 380]], 8); if (dEnd < 2.5) { stop(); if (s.gs < 0.3 && !log.hsaShot) { log.hsaShot = 1; meas.hsaStop = { x: +s.x.toFixed(1), nose: s.nose }; await look(60, -4); await shot('04-hold-short-of-alpha'); await look(0, -4); }
        // the picture of 55TG passing in front, on Alpha
        if (s.gs < 0.3 && log.hsaShot === 1 && s.rr && Math.abs(s.rr.y - s.y) < 10) { log.hsaShot = 2; await look(8, -6); await shot('04b-55tg-passing'); await look(0, -4); } } }
      else dEnd = follow(route.pts, 9);
      const g = await p.evaluate(() => { const o = __ty.out(); return __ty.GROUND.where(o.x, o.y); });
      if (g.kind === 'taxiway' && g.id === 'A' && s.y < 360 && s.y > 40) taxiDev.push(Math.abs(s.x + 120));
      if (!log.dgCheck && s.gs > 3) { log.dgCheck = await p.evaluate(() => { __ty.toggleDg(true); const r = { route: __ty.dg.route().length, note: document.querySelector('#dgnote').textContent, box: (() => { const b = document.querySelector('#dgm').getBoundingClientRect(), g = document.querySelector('#guide').getBoundingClientRect(); return { dg: [b.left, b.top, b.right, b.bottom].map(Math.round), guide: [g.left, g.top, g.right, g.bottom].map(Math.round) }; })() }; __ty.toggleDg(false); return r; }); }
      if (Math.abs(s.r) > 3) taxiMaxTurnKt = Math.max(taxiMaxTurnKt, s.gs);
      if (!rrHold && dEnd < 2.5) {
        stop();
        if (s.gs < 0.3) {
          if (route.stop === 'cross') { if (!log.crossShot && phase === 'taxi') { log.crossShot = 1; await shot('04-hold-short-27'); } if (s.radio.clr.cross === true || (log.crossed || 0) > (log.crossN || 0)) { } P('crosswait'); }
          else if (route.stop === 'a1') { if (!s.c.park) await tap('KeyP'); P('runup'); ckClicked = new Set(); }
        }
      }
    }
    else if (phase === 'crosswait') { stop(); if (s.radio.clr.cross === true) { route = legs.shift(); log.crossN = (log.crossN || 0) + 1; P(log.inbound ? 'taxiin' : 'taxi'); } }
    else if (phase === 'runup') {
      // the before takeoff checklist: press each line's button once and let it work (no throttle keys)
      if (s.step !== 'runup') { meas.runup = await p.evaluate(() => ({ ...__ty.ru, sweep: undefined })); P('hold'); }
      else {
        const now = await p.evaluate(() => { const b = document.querySelector('#ckl li.now button[data-ci]'); return b ? b.dataset.ci : null; });
        if (now !== log.ckNow) { log.ckNow = now; log.ckT = s.t; }
        // a line that has not come good after 15 s: press its button again (a student would); report it if it stays stuck
        if (now != null && (!ckClicked.has(now) || s.t - log.ckT > 15)) { ckClicked.add(now); log.ckT = s.t; await p.click('#ckl li.now button[data-ci]'); if (ckClicked.size === 1) await shot('05-runup'); }
        if (s.t - tPhase > 90 && !log.ckDump) { log.ckDump = 1; console.log('  RUNUP STUCK', JSON.stringify(await p.evaluate(() => ({ ckl: document.querySelector('#ckl').innerText, ru: { ...__ty.ru }, rpm: __ty.out().rpm, park: __ty.input.c.park, gs: __ty.out().gs, step: __ty.stepId })))); }
      }
    }
    else if (phase === 'hold' && SCEN === 'cross') { stop(); if (s.t - tPhase > 3 && s.gs < 0.3) P('xcross'); }
    else if (phase === 'xcross') { if (s.c.park) await tap('KeyP'); follow(LINEUP, 5); if (s.radio.inc) { log.xInc = { t: s.t, x: +s.x.toFixed(1), y: +s.y.toFixed(1) }; P('xhold'); } }
    else if (phase === 'xhold') { stop(); if (s.gs < 0.3 && !log.xStop) { log.xStop = s.t; await shot('24-cross-stopped'); } if (log.xStop && s.t - log.xStop > 12 && quiet()) log.xEnd = true; }
    else if (phase === 'hold') {
      stop();
      if (s.radio.act !== TWR) await tune(TWR);
      else if (!log.ready && s.radio.keDone && quiet() && s.t - tPhase > 4) { if (await say('m_ready')) log.ready = s.t; }
      else if (pendFor('hold36short') || pendFor('hold36')) { if (SCEN === 'rbfix' && !log.rbWrong) { if (await say('m_rb_tko_as_hold')) log.rbWrong = { t: s.t, x: +s.x.toFixed(1), gs: s.gs }; } else await say('m_hs36'); }
      else if (pendFor('luaw')) { if (await say('m_luaw')) { if (s.c.park) await tap('KeyP'); meas.waitAtHold = s.t - tPhase; P('lineup'); } }
      else if (pendFor('tko')) { if (await say('m_tko')) { if (s.c.park) await tap('KeyP'); P('lineup'); log.tkoDirect = true; } }
    }
    else if (phase === 'lineup') {
      const d = follow(LINEUP, 6);
      if ((s.y > 22 && Math.abs(s.x) < 3 && Math.abs(wrap(s.hdg)) < 6) || d < 15) { if (log.tkoDirect || s.radio.clr.tko) { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; iE = 0; } else { stop(); if (s.gs < 0.3) { P('lined'); await shot('07-line-up-and-wait'); } } }
    }
    else if (phase === 'lined') { stop(); if (pendFor('tko', 1)) { if (await say('m_tko')) log.tkoSaid = true; } if (log.tkoSaid && s.radio.clr.tko) { P('roll'); takeoff.y0 = s.y; takeoff.maxOff = 0; iE = 0; } }
    else if (phase === 'roll') {
      if (s.c.throttle < 0.99) { want.add('ShiftLeft'); want.add('KeyR'); }
      const desH = clamp(-s.x * 3, -8, 8); lever(s.c.rud, clamp(0.12 * wrap(desH - s.hdg) - 0.08 * s.r + 0.1, -1, 1), 'KeyE', 'KeyQ', 0.05);
      if (s.onGround) takeoff.maxOff = Math.max(takeoff.maxOff || 0, Math.abs(s.x)); else lever(s.c.ail, clamp(0.035 * (0 - s.bank) - 0.02 * s.p, -1, 1), 'KeyD', 'KeyA', 0.04);
      if (s.ias > 55) lever(s.c.elev, clamp(0.15 + 0.1 * (9 - s.pitch) - 0.05 * s.q, -1, 1), 'KeyS', 'KeyW', 0.03);
      if (!s.onGround && s.agl > 0.3 && takeoff.lo == null) takeoff.lo = { ft: (s.y - takeoff.y0) * 3.281, ias: s.ias };
      if (takeoff.lo && s.agl > 15) { P('climb'); iE = 0; await shot('08-climb-out'); }
    }
    else if (phase === 'climb') {
      // straight out along the runway; the crosswind turn only past the departure end (after a go-around far out, level off first)
      const lvl = s.alt > 2420;
      if (lvl) { fly({ pitch: clamp(2 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8), bank: bankFor(0, 10) }); lever(s.c.throttle, 0.45, 'KeyR', 'KeyF', 0.02); }
      else { if (s.c.throttle < 0.99) want.add('KeyR'); fly({ pitch: speedPitch(74, 8), bank: bankFor(0, 10) }); }
      if (s.c.flaps > 0 && s.ias > 65) await tap('KeyZ');
      if (s.alt > 1650 && s.alt < 2050 && !log.ga) { meas.climb = meas.climb || []; meas.climb.push([s.vs, s.ias]); }
      if (s.alt > 2150 && s.y > 1600) P('xwind');
    }
    else if (phase === 'xwind') {
      fly({ pitch: s.alt < 2420 ? speedPitch(76, 7) : 2, bank: bankFor(270) });
      if (s.alt > 2400 && s.c.throttle > 0.55) want.add('KeyF');
      if (s.x < -650) P('downturn');
    }
    else if (phase === 'downturn') {
      const lvl = s.alt > 2400; fly({ pitch: lvl ? clamp(2 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8) : speedPitch(76, 7), bank: bankFor(180) });
      if (lvl) lever(s.c.throttle, 0.45, 'KeyR', 'KeyF', 0.02);
      if (Math.abs(s.bank) > 10) { turnTest.beta = Math.max(turnTest.beta, Math.abs(s.beta)); turnTest.slip = Math.max(turnTest.slip, Math.abs(s.slip)); turnTest.bank = Math.max(turnTest.bank, Math.abs(s.bank)); turnTest.rate = Math.max(turnTest.rate || 0, Math.abs(s.turn)); }
      if (Math.abs(wrap(s.hdg - 180)) < 4 && Math.abs(s.bank) < 4) P('downwind');
    }
    else if (phase === 'downwind') {
      const hold = () => { fly({ pitch: clamp(2.5 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 8), bank: bankFor(180, 12) }); lever(s.c.throttle, 0.45, 'KeyR', 'KeyF', 0.02); };
      if (!trimTest && !log.ga) {
        hold(); trim(0.012, 60);
        win.push({ t: s.t, e: s.c.elev, ias: s.ias }); while (win.length && win[0].t < s.t - 6) win.shift();
        const mE = win.reduce((a, w) => a + w.e, 0) / win.length, dI = Math.abs(win[win.length - 1].ias - win[0].ias);
        if (s.t - tPhase > 20 && trimPend.n === 0 && win.length > 100 && Math.abs(mE) < 0.012 && dI < 0.6 && Math.abs(s.vs) < 80 && Math.abs(s.alt - 2450) < 40) trimTest = { t0: s.t, alt0: s.alt, hdg0: s.hdg, trim: s.c.trim, ias0: s.ias, maxDa: 0, maxBank: 0, n: 0, wait: s.t - tPhase };
        if (s.t - tPhase > 100) trimTest = { t0: s.t, alt0: s.alt, hdg0: s.hdg, trim: s.c.trim, ias0: s.ias, maxDa: 0, maxBank: 0, n: 0, late: true };
      } else if (trimTest && s.t - trimTest.t0 < 20 && !trimTest.done) {
        if (Math.abs(s.bank) > 5) lever(s.c.ail, clamp(-0.03 * s.bank, -1, 1), 'KeyD', 'KeyA', 0.05);
        trimTest.maxDa = Math.max(trimTest.maxDa, Math.abs(s.alt - trimTest.alt0)); trimTest.maxBank = Math.max(trimTest.maxBank, Math.abs(s.bank)); trimTest.n++;
      } else {
        if (trimTest) trimTest.done = true;
        hold();
        if (!log.dwShot && s.y < 600) { log.dwShot = 1; await shot('06b-downwind'); }
        if (s.y < 0) { P('abeam'); iE = 0; YB = Math.min(-1350, s.y - 1300); }
      }
    }
    else if (phase === 'abeam') {
      if (!log.slowed) { lever(s.c.throttle, 0.2, 'KeyR', 'KeyF', 0.02); fly({ pitch: clamp(3 + 0.006 * (2450 - s.alt) * 10 - 0.004 * s.vs, -4, 9), bank: bankFor(180, 12) }); if (s.ias < 82) { log.slowed = true; iE = 0; } }
      else { lever(s.c.throttle, pathPower(0.3).thr, 'KeyR', 'KeyF', 0.015); fly({ pitch: speedPitch(75, 0), bank: bankFor(180, 12) }); }
      if (s.c.flaps < 10 && s.ias < 85) await tap('KeyX');
      trim();
      if (s.y < YB + 330) { if (baseOK()) P('base'); else { YB = s.y - 330; log.extended = (log.extended || 0) + DT; } }
    }
    else if (phase === 'base') {
      lever(s.c.throttle, pathPower(0.3).thr, 'KeyR', 'KeyF', 0.015); if (s.c.flaps < 20 && Math.abs(wrap(s.hdg - 90)) < 30) await tap('KeyX');
      fly({ pitch: speedPitch(70, -1), bank: bankFor(90, 22) }); trim();
      if (Math.abs(s.bank) > 10) turnTest.beta2 = Math.max(turnTest.beta2 || 0, Math.abs(s.beta));
      if (s.x > -380 && Math.abs(wrap(s.hdg - 90)) < 25) P('final');
    }
    else if (phase === 'final') {
      if (s.c.flaps < 30 && Math.abs(wrap(s.hdg)) < 40) await tap('KeyX');
      const pp = pathPower(0.3), eh = pp.eh;
      lever(s.c.throttle, pp.thr, 'KeyR', 'KeyF', 0.015);
      const desT = clamp(-s.x * 0.25, -20, 20); fly({ pitch: speedPitch(65, -1), bank: Math.abs(wrap(s.hdg)) > 45 ? bankFor(0, 25) : clamp(wrap(desT - s.trk) * 1.6, -18, 18) }); trim();
      if (s.y > -900 && s.y < 0 && !log.ga) appr.push({ eh, ias: s.ias, x: s.x });
      if (s.y > -900 && !log.finShot) { log.finShot = 1; await shot(log.ga ? '10-final-again' : '09-final'); }
      // the runway is not clear (an airplane stopped on it), or no landing clearance by a quarter mile out: go around
      const blocked = s.trf && s.trf.phase === 'stopped' && Math.abs(wrap(s.hdg)) < 40;   // seen from the final: go around at once
      if (blocked || s.radio.pend === 'ga' || (!s.radio.land && s.y > -400)) {
        log.gaWhy = blocked ? 'runway occupied (seen)' : s.radio.pend === 'ga' ? 'Tower: go around' : 'no landing clearance'; log.gaAt = { y: Math.round(s.y), agl: Math.round(s.agl), trf: s.trf && s.trf.phase };
        if (blocked && !log.occShot) { log.occShot = 1; await shot('09b-runway-occupied'); }
        P('ga'); log.ga = (log.ga || 0) + 1; log.gaSaid = null; iE = 0;
      }
      else if (s.agl < 9) { P('flare'); iE = 0; }
    }
    else if (phase === 'ga') {
      // POH balked landing: full power, flaps 20 at once, climb at 60; flaps 10 when clear, up above 65 KIAS at a safe height
      if (s.c.throttle < 0.99) { want.add('ShiftLeft'); want.add('KeyR'); }
      const fl = s.c.flaps;
      if (fl > 20) await tap('KeyZ');
      else if (fl === 20 && s.agl > 45 && s.ias > 58 && s.vs > 100) await tap('KeyZ');
      else if (fl === 10 && s.agl > 100 && s.ias > 66) await tap('KeyZ');
      fly({ pitch: speedPitch(fl >= 20 ? 62 : fl === 10 ? 68 : 74, 5), bank: bankFor(0, 10) }); trim();
      if (!log.gaShot && s.t - tPhase > 4) { log.gaShot = 1; await shot('09c-go-around'); }
      if (fl === 0 && s.agl > 130) { P('climb'); iE = 0; log.slowed = false; log.finShot = 0; }
    }
    else if (phase === 'flare') {
      if (s.c.throttle > 0) { want.add('ShiftLeft'); want.add('KeyF'); }
      if (log.p0 == null) log.p0 = s.pitch;
      const h = clamp(Math.max(0, s.agl) / 9, 0, 1), vsT = -Math.min(340, 60 + 45 * Math.max(0, s.agl));
      const pt = clamp(log.p0 + (7.5 - log.p0) * Math.pow(1 - h, 0.8) + 0.008 * (vsT - s.vs), -2, 11);
      const desT = clamp(-s.x * 0.4, -10, 10);
      lever(s.c.elev, clamp(0.14 * (pt - s.pitch) - 0.05 * s.q + 0.15, -1, 1), 'KeyS', 'KeyW', 0.03);
      // a crosswind (the nose crabbed more than 3 degrees off the track): kick the crab out with rudder, nose along the
      // runway, and hold the drift off with the upwind wing low (the sideslip landing the FAA flying handbook teaches)
      if (Math.abs(wrap(s.hdg - s.trk)) > 3 && s.gs > 20) log.xw = true;
      if (log.xw) lever(s.c.rud, clamp(0.1 * wrap(0 - s.hdg) - 0.06 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.05);
      else lever(s.c.rud, clamp(0.06 * s.beta, -1, 1), 'KeyE', 'KeyQ', 0.05);
      { const bc = clamp(wrap(desT - s.trk) * (log.xw ? 2.2 : 1.6), log.xw ? -12 : -8, log.xw ? 12 : 8); iA = clamp(iA + 0.0015 * (bc - s.bank), -0.15, 0.15); lever(s.c.ail, clamp(0.035 * (bc - s.bank) - 0.02 * s.p + iA, -1, 1), 'KeyD', 'KeyA', 0.04); log.xwBank = s.bank; }
      if (s.mains > 0) { P('rollout'); roll = { y0: s.y, maxOff: 0, pitch0: s.pitch, elev0: s.c.elev }; }
    }
    else if (phase === 'rollout') {
      if (!tdRep && s.td) tdRep = s.td;
      const desH = clamp(-s.x * 2.5, -8, 8); lever(s.c.rud, clamp(0.15 * wrap(desH - (s.gs > 3 ? s.trk : s.hdg)) - 0.08 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.05);
      const back = clamp(roll.elev0 * (1 - (s.t - tPhase) / 4), 0, 1); lever(s.c.elev, Math.min(back, 0.07 * (roll.pitch0 - s.pitch) + back), 'KeyS', 'KeyW', 0.04);
      if (s.c.throttle > 0) want.add('KeyF');
      if (log.xw && s.gs > 12) lever(s.c.ail, clamp(Math.sign(log.xwBank || 0) * 0.8 - 0.03 * s.bank, -1, 1), 'KeyD', 'KeyA', 0.05);   // aileron into the wind on the rollout
      if (s.t - tPhase > 2 && s.nose && s.gs > 8) want.add('Space');
      roll.maxOff = Math.max(roll.maxOff, Math.abs(s.x));
      if (s.gs < 10 && !roll.stop) { roll.stop = s.y; roll.ft = (s.y - roll.y0) * 3.281; }
      if (roll.stop) { const ex = s.y < 300 ? 330 : s.y < 610 ? 640 : s.y < 1150 ? 1180 : 1516; route = { pts: [[0, s.y - 5], [0, ex], [-70, ex]] }; P('exit'); iE = 0; }
    }
    else if (phase === 'exit') {
      const d = follow(route.pts, 8);
      if (s.x < -62 || d < 6) { stop(); if (s.gs < 0.3) { if (!s.c.park) await tap('KeyP'); meas.stopAt = { x: +s.x.toFixed(1), y: +s.y.toFixed(1) }; P('clearwait'); } }
    }
    else if (phase === 'clearwait') { stop(); if (s.radio.ph === 'in') { await shot('11-clear-of-runway'); P('gndin'); } else if (s.t - tPhase > 10) { meas.notClear = await p.evaluate(() => ({ clear: __ty.clearOfRwy(__ty.out()), x: __ty.out().x })); P('gndin'); } }
    else if (phase === 'gndin') {
      stop();
      if (s.c.flaps > 0) await tap('KeyZ');
      else if (s.radio.act !== GND) await tune(GND);
      else if (!log.inCall && quiet() && s.t - tPhase > 3) { if (await say(`m_in_${s.radio.exitAt}_${dest}`)) log.inCall = s.t; }
      else if (pendFor('taxiin', 1)) { if (await say(RB_IN[s.radio.inLine])) { log.inbound = true; legs = inLegs(s.radio.exitAt); route = legs.shift(); if (s.c.park) await tap('KeyP'); P('taxiin'); } }
    }
    else if (phase === 'taxiin') {
      const dEnd = follow(route.pts, 9);
      if (Math.abs(s.r) > 3) taxiMaxTurnKt = Math.max(taxiMaxTurnKt, s.gs);
      if (!log.inShot && s.gs > 3 && s.t - tPhase > 8) { log.inShot = 1; if (E.SHOTS) { await p.evaluate(() => __ty.toggleDg(true)); await shot('12-taxi-in-diagram'); await p.evaluate(() => __ty.toggleDg(false)); } }
      if (dEnd < (route.stop === 'park' ? 1.5 : 2.5)) { stop(); if (s.gs < 0.3) { if (route.stop === 'cross') P('crosswait'); else { if (!s.c.park) await tap('KeyP'); P('secure'); ckClicked = new Set(); } } }
    }
    else if (phase === 'secure') {
      if (s.finished) { await shot('13-parked-secured'); break; }
      const now = await p.evaluate(() => { const b = document.querySelector('#ckl li.now button[data-ci]'); return b ? b.dataset.ci : null; });
      if (now != null && !ckClicked.has(now)) { ckClicked.add(now); await p.click('#ckl li.now button[data-ci]'); }
      if (s.t - tPhase > 120) { meas.secureStuck = s.step; break; }
    }
    if (s.crashed || (s.ended && !s.finished) || (E.STOPAT && phase === E.STOPAT) || log.xEnd) break;
    if (FLASH && s.t >= flashNext && !s.finished) { flashNext = s.t + (s.onGround ? 10 : 2); await flashProbe(); }
    // the interrupted session: on the downwind (the pattern part has begun, so the page has saved where to go on from), the
    // page is closed and Test Yourself is opened again from its own address; the start screen offers to resume
    if (SCEN === 'resume' && !log.resumed && phase === 'downwind' && i % 40 === 0 && s.t - tPhase > 8) {
      const rs = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('aviation-academy-ty-resume-v1')); } catch { return null; } });
      if (rs && rs.part === 'pattern') {
        want.clear(); await keys();
        log.resumed = { tBefore: +s.t.toFixed(1), part: rs.part, decBefore: rs.rec.decisions.map((d) => d.id), traceBefore: rs.rec.trace.length, endBefore: rs.rec.end, where: { x: Math.round(s.x), y: Math.round(s.y), alt: Math.round(s.alt) } };
        await shot('25-before-interrupt');
        await p.goto(p.url().replace(/\?.*$/, '?lockstep=1'));
        await p.waitForFunction(() => window.__ty && !document.querySelector('#ovStart').hidden, null, { timeout: 400000 });
        log.resumed.card = await p.evaluate(() => ({ text: (document.querySelector('#resume') || {}).innerText || '', go: !!document.querySelector('#rs-go'), focus: document.activeElement && document.activeElement.id }));
        await p.evaluate(() => { __ty.S.st.noRender = false; }); await shot('26-resume-card');
        await p.click('#rs-go');
        await p.waitForFunction(() => __ty.atc && __ty.part === 'pattern' && !__ty.paused && document.querySelector('#ovStart').hidden, null, { timeout: 400000 });
        await p.evaluate(() => { __ty.S.st.noRender = true; });
        s = await read(0); s.trk = s.hdg; P('downwind'); iE = 0; iA = 0; trimHist = []; trimPend = { n: 0 }; win = [];   // the page's clock starts again at 0
        log.resumed.after = { t: +s.t.toFixed(1), x: Math.round(s.x), y: Math.round(s.y), alt: Math.round(s.alt), part: await p.evaluate(() => __ty.part), mode: await p.evaluate(() => __ty.mode) };
        continue;
      }
    }
    keysUsed.total++; if (want.has('KeyS') || want.has('KeyW')) keysUsed.pitch++;
    await keys();
    { const x0 = s.x, y0 = s.y, slow = /^(atis|gnd|clr|rbwait|crosswait|runup|hold|lined|clearwait|gndin|secure)$/.test(phase) && s.gs < 0.3; s = await read(slow ? 0.25 : DT); s.trk = Math.hypot(s.x - x0, s.y - y0) > 0.05 ? (Math.atan2(s.x - x0, s.y - y0) * 57.2958 + 360) % 360 : s.hdg; }
    if (i % 300 === 0) console.log(`  ${s.t.toFixed(0)}s ${phase} ${s.step} x ${s.x.toFixed(0)} y ${s.y.toFixed(0)} alt ${s.alt.toFixed(0)} ias ${s.ias.toFixed(0)} gs ${s.gs.toFixed(1)} hdg ${s.hdg.toFixed(0)} pend ${s.radio.pend} trf ${s.trf ? s.trf.phase : '-'}`);
  }
  want.clear(); await keys();
  if (FLASH) {
    const L = await p.evaluate(() => window.__fp.log);
    const seat = L.filter((r) => r.view === 'seat' && r.share != null), outv = L.filter((r) => r.view !== 'seat' && r.share != null);
    const spikes = []; for (let k = 1; k < seat.length - 1; k++) { const a = seat[k - 1], m = seat[k], c = seat[k + 1]; if (m.share - Math.max(a.share, c.share) > 0.1) spikes.push(m); }
    const med = (a) => { const v = a.map((r) => r.share).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; };
    const worst = (a) => a.reduce((m, r) => (r.share > (m ? m.share : -1) ? r : m), null);
    info(`${tag} white ground`, `${L.length} frames measured; seat view: typical ${Math.round(100 * med(seat))}% white (the wing and strut), most ${Math.round(100 * worst(seat).share)}% at ${worst(seat).t} s; outside view: typical ${outv.length ? Math.round(100 * med(outv)) : '-'}%, most ${outv.length ? Math.round(100 * worst(outv).share) + '% at ' + worst(outv).t + ' s' : '-'}`);
    ok(spikes.length === 0 && (!outv.length || worst(outv).share < 0.3), `${tag} no white flashes on the ground (${L.length} frames through the flight)`, spikes.slice(0, 4).map((r) => JSON.stringify(r)).join(' | ') || 'no frame jumped more than 10 points above both neighbours');
    fs.writeFileSync(path.join(OUT, `${tag}-flash.json`), JSON.stringify(L));
  }
  if (SCEN === 'cross') { await crossChecks(p, { tag, M, PART, MODE, log, rfbSeen, shot, errs }); await b.close(); return; }
  // ---------------- what happened
  const A = await p.evaluate(() => { const st = __ty.atc.st; return { dec: Object.fromEntries(Object.entries(st.decisions).map(([k, d]) => [k, { first: d.first, wrongs: d.wrongs, okAfter: d.okAfter, notes: d.notes && d.notes.slice(0, 1) }])), ev: st.events.map((e) => e.kind + ': ' + e.text), inc: st.incursion, ga: st.ga.n, trfAns: st.trf && st.trf.ans, exitAt: st.exitAt, crossed: st.crossed || 0, log: __ty.tray.log.map((x) => (x.who ? x.who + ': ' : '') + x.text) }; });
  if (SCEN === 'resume') { const W = await p.evaluate(() => { const R = __ty.lastRec; return R ? { dec: Object.fromEntries(R.decisions.map((d) => [d.id, { first: d.first, wrongs: d.wrongs, okAfter: d.okAfter, notes: d.notes.slice(0, 1) }])), ev: R.events.map((e) => e.kind + ': ' + e.text) } : null; }); if (W) { A.dec = W.dec; A.ev = W.ev; } }
  const F = await p.evaluate(() => { const L = JSON.parse(localStorage.getItem('aviation-academy-ty-v1') || '{}'); const f = (L.flights || []).at(-1); return { n: (L.flights || []).length, last: f ? { mission: f.mission && (f.mission.id || f.mission), mode: f.mode, part: f.part, secs: f.secs, parked: f.parked, goArounds: f.goArounds, exitAt: f.exitAt, decisions: f.decisions && Object.keys(f.decisions).length, events: f.events && f.events.length } : null, end: !document.querySelector('#ovDeb').hidden, endTitle: (document.querySelector('#db-h') || {}).textContent, endText: (document.querySelector('#ovDeb') || {}).innerText }; });
  const sec = await p.evaluate(() => ({ lock: __ty.lockIn, master: __ty.sys.c.master, avn: __ty.sys.c.avn, mix: __ty.sys.c.mix, key: __ty.sys.c.key, sel: __ty.sys.c.sel, eng: __ty.sys.e.running, park: __ty.input.c.park, dist: __ty.parkDist() }));
  const fdmEv = await p.evaluate(() => __ty.fdm.s.events.filter((e) => e.kind === 'touchdown' || e.kind === 'bounce').map((e) => ({ kind: e.kind, t: e.t, text: e.text })));
  info('time', `${((Date.now() - T0) / 60000).toFixed(1)} min of real time, ${s.t.toFixed(0)} s simulated`);
  info('radio decisions', JSON.stringify(Object.fromEntries(Object.entries(A.dec).map(([k, d]) => [k, d.first + (d.okAfter ? ' then ok' : '')]))));
  info('radio said', radioSaid.map((r) => r.k).join(' '));
  info('events', A.ev.filter((e) => !/^hold: .*with a clearance/.test(e)).slice(-30).join(' | '));
  const D = A.dec, first = (k) => D[k] && D[k].first;
  const T = `[${M}${PART !== 'whole' ? ' ' + PART : ''}${ck ? ' checkride' : ''}]`;
  ok(!s.crashed && !(s.ended && !s.finished), `${T} flown without a crash`, s.crashed || '');
  ok(s.finished && F.end, `${T} parked, secured and finished: the debrief opens`, `${F.endTitle || ''}; step ${s.step}`);
  if (PART === 'whole') {
    ok(R.dispatch && R.dispatch.paused && /One Seven Two Alpha Victor/.test(R.dispatch.text) && /125\.65/.test(R.dispatch.text) && /KXYZ/.test(R.dispatch.text), `${T} dispatch sheet before the flight (paused): call sign, airport, parking, flight, weather, frequencies`, R.dispatch ? R.dispatch.text.split('\n').slice(0, 4).join(' / ').slice(0, 220) : '');
    ok(R.walk && R.walk.items.every((r) => r.done) && !R.walk.coverOn, `${T} walkaround: every check done, faults found and fixed`, R.walk ? R.walk.items.map((r) => `${r.id} ${r.first}${r.first !== r.last ? '→' + r.last : ''}`).join(', ') : '');
    ok(R.start && R.start.eng && R.start.avn, `${T} engine started by the checklist, avionics on`, JSON.stringify(R.start && { rpm: Math.round(R.start.rpm), step: R.start.step }));
  }
  if (PART === 'whole' || PART === 'taxi') {
    ok(first('gnd-call') === 'ok' && first('taxi-rb') === 'ok', `${T} ATIS heard, Ground called, taxi clearance read back`, JSON.stringify([D['gnd-call'], D['taxi-rb']].map((d) => d && d.first)));
    const ru = meas.runup || {};
    ok(ru.magDone && ru.drop && ru.drop.L > 0 && ru.drop.R > 0 && ru.drop.L <= 150 && ru.drop.R <= 150 && Math.abs(ru.drop.L - ru.drop.R) <= 50 && ru.ctlOk && ru.idleOk && ru.lowOk, `${T} run-up at the hold line by the POH checklist: controls, 1,800 RPM, magnetos (drop under 150, within 50), idle, 1,000 RPM`, ru.drop ? `left −${ru.drop.L}, right −${ru.drop.R} RPM` : JSON.stringify(ru));
    if (mis.surprise === 'reroute') {
      ok(first('hsa-rb') === 'ok' && !first('hs-a') && D['cont-rb'], `${T} surprise: "hold short of Alpha" read back, stopped short of Alpha while Cessna 55TG passed, continued on Ground's word`, `${JSON.stringify([D['hsa-rb'], D['cont-rb']].map((d) => d && d.first))}; stopped at ${JSON.stringify(meas.hsaStop)}`);
    }
    if (dest === 'th') ok(first('cross-rb') === 'ok' || (D['cross-rb'] && D['cross-rb'].first === 'ok'), `${T} runway 27 crossing at Charlie: held short, crossed on Ground's word after the readback`, JSON.stringify(D['cross-rb']));
    const dev = taxiDev.length ? { max: Math.max(...taxiDev), rms: Math.sqrt(taxiDev.reduce((a, v) => a + v * v, 0) / taxiDev.length) } : null;
    if (dev) ok(dev.max < 2.5, `${T} taxi: on the Taxiway A centreline`, `max ${dev.max.toFixed(2)} m, rms ${dev.rms.toFixed(2)} m off the line`);
  }
  if (['whole', 'taxi', 'depart'].includes(PART)) {
    ok(first('twr-call') === 'ok' && (SCEN === 'rbfix' ? D['hold36-rb'] && D['hold36-rb'].first === 'wrong' && D['hold36-rb'].okAfter : first('hold36-rb') === 'ok') && first('trap-3ak') === 'ok' && first('luaw-rb') === 'ok' && first('tko-rb') === 'ok' && !first('luaw-roll'), `${T} Tower: ready, hold short, (the similar call sign left alone), line up and wait, then the takeoff clearance`, JSON.stringify(['twr-call', 'hold36-rb', 'trap-3ak', 'luaw-rb', 'tko-rb', 'luaw-roll'].map((k) => k + ':' + (first(k) || '-'))));
  }
  const holdEv = A.ev.filter((e) => /^hold:/.test(e));
  ok(!Object.keys(A.inc).length && holdEv.every((e) => /with a clearance|cleared/i.test(e)), `${T} every hold line crossed only with a clearance (judged from the nose)`, holdEv.join(' | ') || 'no hold lines on this part');
  if (takeoff.lo) ok(takeoff.lo.ft > 600 && takeoff.lo.ft < 1500, `${T} takeoff: continuous roll into the air`, `lift-off after ${takeoff.lo.ft.toFixed(0)} ft at ${takeoff.lo.ias.toFixed(0)} KIAS; max ${takeoff.maxOff.toFixed(1)} m off the centreline`);
  if (trimTest) ok(trimTest.maxDa < 100 && !trimTest.late, `${T} trimmed straight flight: 20 s with no pitch keys`, `altitude within ${trimTest.maxDa.toFixed(0)} ft at ${trimTest.ias0.toFixed(0)} KIAS`);
  if (turnTest.bank > 10) info(`${T} downwind turn`, `max sideslip ${turnTest.beta.toFixed(1)} deg, slip ball ${turnTest.slip.toFixed(2)} g, bank ${turnTest.bank.toFixed(0)} deg`);
  if (mis.trf && ['whole', 'taxi', 'depart', 'tko', 'pattern'].includes(PART)) {
    const t = log.trf || {};
    if (t.ans === 'tis') ok(first('trf') === 'ok' && t.seen >= 1, `${T} traffic call: looked where Tower said, saw the ${mis.trf === 'ke' ? 'Skylane' : 'Skyhawk'} (in view ${t.seen.toFixed(1)} s), "traffic in sight"`, `looked at ${JSON.stringify(meas2.lookAt)}; ${JSON.stringify(D.trf)}`);
    else if (t.ans === 'negc') ok(first('trf') !== 'wrong' && t.seen < 0.5 && D.extend == null && (first('extend-rb') !== 'wrong'), `${T} traffic call: not seen, so "negative contact" (truthful); Tower: extend downwind; base only on Tower's call`, `in view ${t.seen.toFixed(1)} s; extended ${(log.extended || 0).toFixed(0)} s; ${JSON.stringify([D.trf, D['extend-rb'], D.extend])}`);
    else ok(false, `${T} traffic call answered`, JSON.stringify(log.trf));
  }
  if (mis.occupied && ['whole', 'taxi', 'depart', 'tko', 'pattern', 'land'].includes(PART)) {
    ok(first('occupied') === 'ok' && A.ga >= 1, `${T} runway occupied: the Skyhawk stopped on the runway; went around before Tower said so, credited`, `${log.gaWhy} at ${JSON.stringify(log.gaAt)}; ${JSON.stringify(D.occupied)}`);
    ok((first('ga-call') === 'ok' || first('ga-call') == null) && A.ev.some((e) => /^goaround/.test(e)) && first('land-rb') !== 'wrong', `${T} go-around: told Tower, "left closed traffic", another circuit, landed on the second approach`, `go-arounds ${A.ga}; ${JSON.stringify([D['ga-call'], D['lct-rb']].map((d) => d && d.first))}`);
  } else if (PART !== 'in') ok(A.ga === 0, `${T} no go-around needed`, `go-arounds ${A.ga} ${log.gaWhy || ''}`);
  // the 'land' part starts on final already cleared to land: Tower issues a landing clearance only after a go-around
  if (PART !== 'in' && (PART !== 'land' || A.ga > 0)) ok(D['land-rb'] && (first('land-rb') === 'ok' || D['land-rb'].okAfter) && log.landAns && log.landAns.paused === false, `${T} landing clearance read back while flying; nothing paused`, JSON.stringify(log.landAns));
  if (appr.length) { const eh = Math.max(...appr.map((a) => Math.abs(a.eh))), ia = appr.map((a) => a.ias); ok(eh < 30, `${T} approach on a 3 degree path`, `path error up to ${eh.toFixed(1)} m; ${Math.min(...ia).toFixed(1)} to ${Math.max(...ia).toFixed(1)} KIAS`); }
  const tds = fdmEv.filter((e) => e.kind === 'touchdown'), bnc = fdmEv.filter((e) => e.kind === 'bounce');
  if (PART !== 'in') ok(tds.length === 1 && bnc.length === 0 && tdRep && tdRep.fpm < 480 && !tdRep.noseFirst, `${T} one touchdown on the main wheels, no bounce`, (tdRep ? `${tdRep.fpm.toFixed(0)} ft/min, ${tdRep.ias.toFixed(0)} KIAS, ${(tdRep.y * 3.281).toFixed(0)} ft past the threshold; ` : '') + fdmEv.map((e) => `${e.t.toFixed(0)} s ${e.text}`).join(' | '));
  ok(A.ev.some((e) => /^runway: Clear of runway 36/.test(e)) && first('exit-stop') !== 'wrong', `${T} off the runway: "clear" only once the nose, tail and both wing tips were past the hold line`, `${A.ev.find((e) => /Clear of runway 36/.test(e)) || 'never clear'}; stopped at ${JSON.stringify(meas.stopAt)}`);
  ok(first('exit-rb') === 'ok' && first('gnd-in') !== 'wrong' && (first('taxiin-rb') === 'ok') && !first('in-hold'), `${T} after landing: exit read back, Ground called from ${A.exitAt}, taxi-in clearance read back before moving`, JSON.stringify(['exit-rb', 'gnd-in', 'taxiin-rb', 'in-hold'].map((k) => k + ':' + (first(k) || '-'))));
  const pt = await p.evaluate(() => ({ ...(__ty.mission.ramp === 'th' ? { x: -515, y: 1226, tol: 10 } : { x: -203, tol: 7 }) }));
  ok(sec.dist < pt.tol && sec.park && F.last && F.last.parked && F.last.parked.ok, `${T} parked at ${dest === 'th' ? 'the T-hangar' : 'spot ' + (mis.spot || 5)} with the parking brake set`, `${sec.dist.toFixed(1)} m from the spot (allowed ${pt.tol}); saved: ${JSON.stringify(F.last && F.last.parked)}`);
  ok(sec.lock && sec.master < 0.5 && sec.avn < 0.5 && sec.mix < 0.05 && sec.key === 0 && !sec.eng && sec.sel !== 0, `${T} secured by the POH checklist: avionics and master off, mixture cutoff, ignition off, control lock in, fuel selector off BOTH`, JSON.stringify(sec));
  ok(F.last && F.last.mission === mis.id && F.last.mode === MODE, `${T} flight saved in this browser (${F.n} on record)`, JSON.stringify(F.last));
  const wrongs = Object.entries(D).filter(([, d]) => d.first === 'wrong').map(([k]) => k);
  if (SCEN === 'rbfix') ok(wrongs.join() === 'hold36-rb', `${T} the only call marked wrong is the hold-short readback`, wrongs.join(', '));
  else ok(!wrongs.length, `${T} a clean flight: no radio or procedure call marked wrong`, wrongs.join(', ') || 'none');
  if (ck) ok(rfbSeen.length === 0, `${T} checkride: no right/wrong shown while flying`, rfbSeen.slice(0, 3).join(' | ') || 'radio feedback line stayed empty');
  if (log.dgCheck) { const d = log.dgCheck, over = d.box.dg[0] < d.box.guide[2] && d.box.dg[1] < d.box.guide[3] && d.box.dg[2] > d.box.guide[0]; ok(ck ? d.route === 0 : d.route > 0 && !over, `${T} airport diagram from the cockpit while taxiing: ${ck ? 'no route drawn in a checkride' : 'the cleared route drawn, beside the guide'}`, JSON.stringify(d)); }
  // the end card's retry buttons: the same starting state again, and a fresh version of the same part
  if (F.end) {
    await debriefChecks(p, { T, M, PART, MODE, mis, D, A, shot, ok, info });
    if (SCEN === 'rbfix') await rbfixChecks(p, { T, log, shot });
    if (SCEN === 'resume') await resumeChecks(p, { T, log, shot });
    const ids = await p.evaluate(() => [...document.querySelectorAll('#db-btns button')].map((b) => b.textContent));
    await p.click('#db-btns [data-b="0"]'); await p.waitForFunction(() => !__ty.ended && !__ty.finished, null, { timeout: 60000 });
    const a1 = await p.evaluate(() => ({ m: __ty.mission.id, seed: __ty.mission.seed, spot: __ty.mission.spot, part: __ty.part, mode: __ty.mode, step: __ty.stepId }));
    ok(a1.m === mis.id && a1.spot === mis.spot && a1.part === (PART === 'whole' ? null : PART) && a1.mode === MODE, `${T} "Fly it again" restarts the same day from the same starting point`, `${ids.join(', ')} -> ${JSON.stringify(a1)}`);
    // back to the end card (the test ends this second run at once), then a fresh version of the same part
    await p.evaluate(() => __ty.finish()); await p.click('#db-btns [data-b="1"]'); await p.waitForFunction(() => !__ty.finished, null, { timeout: 60000 });
    const a2 = await p.evaluate(() => ({ m: __ty.mission.id, seed: __ty.mission.seed, ramp: __ty.mission.ramp, surprise: __ty.mission.surprise, occupied: __ty.mission.occupied, part: __ty.part, mode: __ty.mode }));
    ok(a2.m === 'fresh' && a2.part === (PART === 'whole' ? null : PART) && a2.mode === MODE && (mis.id !== 'fresh' || a2.seed !== mis.seed), `${T} "A fresh version": a new day for the same part`, JSON.stringify(a2));
  }
  info(`${T} end card`, (F.endText || '').replace(/\s+/g, ' ').slice(0, 400));
  info(`${T} keys`, `pitch keys held in ${(100 * keysUsed.pitch / Math.max(1, keysUsed.total)).toFixed(0)}% of slices; fastest turn on the ground ${taxiMaxTurnKt.toFixed(1)} kt`);
  ok(errs.length === 0, `${T} no page errors`, errs.slice(0, 3).join(' | '));
  meas[tag] = { mis, R, D, A, F, sec, takeoff, trimTest, turnTest, td: tdRep, roll, radioSaid, log, meas2, runup: meas.runup, stopAt: meas.stopAt, hsaStop: meas.hsaStop };
  await b.close();
}

// ---------------------------------------------------------------- Stage 4: the debrief that opens after the shutdown
// Six separate results, the record kept in this browser, the timeline (marks and buttons for the same moments), a radio
// moment (the instruction, your words, the decisive words playable), a taxi moment (the track over the route on the diagram),
// a landing moment (from the side and from above), the scrubber, and "Practise this moment" on every moment.
async function debriefChecks(p, { T, PART, MODE, shot, ok, info }) {
  const d = await p.evaluate(() => {
    const S = __ty.lastScore, R = __ty.lastRec, root = document.querySelector('#ovDeb');
    return { open: !root.hidden, paused: __ty.paused, cats: S.cats.map((c) => ({ id: c.id, pct: c.pct, n: c.n, wrong: c.wrong })), tiles: [...root.querySelectorAll('.tile')].map((t) => t.innerText.replace(/\s+/g, ' ')),
      items: S.items.map((i) => ({ id: i.id, cat: i.cat, res: i.res, t: i.t, note: i.note })), moments: S.moments.map((m) => ({ id: m.id, kind: m.kind, t: m.t, res: m.res, title: m.title, n: m.items.length, td: !!m.td, gate: !!m.gate, instr: !!m.instr, said: !!m.said, text: m.text })),
      practise: S.practise.map((x) => `${x.catName}: ${x.title} (${x.part || 'whole'})`), verdict: S.verdict, chips: root.querySelectorAll('#db-chips .chip').length, marks: root.querySelectorAll('#db-tl .tm').length,
      trace: R.trace.length, end: R.end, parts: R.parts.map((x) => x.sec).join(' '), kept: (JSON.parse(localStorage.getItem('aviation-academy-ty-records-v1') || '[]')).some((r) => r.id === R.id) };
  });
  ok(d.open && d.paused, `${T} debrief: opens after the shutdown, the airplane waits`, `${d.trace} track samples over ${Math.round(d.end)} s; parts ${d.parts}`);
  const flown = d.cats.filter((c) => c.pct != null);
  ok(d.tiles.length === 6 && (PART !== 'whole' || flown.length === 6), `${T} debrief: six separate results`, d.tiles.join(' | '));
  ok(d.kept && d.trace > 50, `${T} debrief: the whole record (track, radio, decisions) kept in this browser`, `kept ${d.kept}`);
  ok(d.moments.length >= 3 && d.chips === d.moments.length && d.marks === d.moments.length, `${T} debrief: a timeline of key moments (marks and buttons)`, d.moments.map((m) => `${Math.round(m.t)}s ${m.kind} ${m.res} ${m.title}`).join(' | '));
  info(`${T} results`, d.cats.map((c) => `${c.id} ${c.pct ?? '-'}% (${c.n} items, ${c.wrong} wrong)`).join(', '));
  info(`${T} moments`, d.moments.map((m) => `${Math.round(m.t)}s ${m.kind} ${m.res} ${m.title} (${m.n})`).join(' | '));
  info(`${T} practise next`, d.practise.join(' | ') || 'nothing');
  if (d.verdict) info(`${T} checkride verdict`, JSON.stringify(d.verdict));
  const bad = d.items.filter((i) => i.res === 'wrong' || i.res === 'rec' || i.res === 'note');
  info(`${T} items not right`, bad.map((i) => `${i.id} ${i.res}: ${i.note}`).join(' | ').slice(0, 1500) || 'none');
  // one clock for everything: the recorded track, the radio's events and the other airplanes agree at the same moments
  const sy = await p.evaluate(() => {
    const R = __ty.lastRec, C = R.cols, rows = R.trace.map((r) => Object.fromEntries(C.map((c, i) => [c, r[i]]))), D2R = Math.PI / 180;
    const at = (t) => rows.reduce((b, r) => (Math.abs(r.t - t) < Math.abs(b.t - t) ? r : b), rows[0]);
    const out = { holds: [], tko: null, tds: [], landed: [] };
    for (const e of R.events.filter((e) => e.kind === 'hold' && e.rwy)) { const r = at(e.t), nx = r.x + Math.sin(r.hdg * D2R) * R.noseD, ny = r.y + Math.cos(r.hdg * D2R) * R.noseD; out.holds.push(+(e.side === 'W' || e.side === 'E' ? Math.abs(nx - e.hx) : Math.abs(ny - e.hy)).toFixed(1)); }
    const to = R.events.find((e) => e.kind === 'takeoff'); if (to) { const k = rows.findIndex((r, i) => i > 0 && rows[i - 1].gnd && !r.gnd && r.t <= to.t + 1 && r.t >= to.t - 60); out.tko = k > 0 ? { liftoffBefore: +(to.t - rows[k].t).toFixed(1), airborneThen: !at(to.t).gnd } : { liftoffBefore: null }; }
    for (const d of R.tds) { const r = at(d.t); out.tds.push({ dt: +(r.t - d.t).toFixed(2), dxy: +Math.hypot(r.x - d.x, r.y - d.y).toFixed(1) }); }
    for (const e of R.events.filter((e) => e.kind === 'traffic' && /has landed|off the runway/.test(e.text))) { const near = R.oth.filter((q) => Math.abs(q[0] - e.t) <= 1.5); out.landed.push(near.length ? Math.min(...near.map((q) => q[4])) : null); }
    return out;
  });
  ok(sy.holds.every((d) => d < 4) && sy.tds.every((d) => Math.abs(d.dt) < 0.6 && d.dxy < 12) && (sy.tko == null || (sy.tko.airborneThen && sy.tko.liftoffBefore >= 0 && sy.tko.liftoffBefore < 30)) && sy.landed.every((z) => z != null && z < 4), `${T} one clock: hold-line events, the takeoff, touchdowns and the other airplanes line up with the recorded track`, JSON.stringify(sy));
  await shot('20-debrief');
  // a radio moment: the instruction, what you said, buttons to hear the decisive words
  const rm = d.moments.find((m) => m.said && m.instr && m.res !== 'ok') || d.moments.find((m) => m.said && m.instr);
  if (rm) {
    await p.click(`#db-chips [data-m="${rm.id}"]`);
    const r = await p.evaluate(() => { const m = document.querySelector('#db-mom'); return { who: [...m.querySelectorAll('.rl .who')].map((e) => e.textContent), play: [...m.querySelectorAll('[data-play]')].map((b) => b.textContent), marks: m.querySelectorAll('.rl mark').length, what: (m.querySelector('.what') || {}).textContent, prac: !!m.querySelector('[data-prac]') }; });
    ok(r.who.some((w) => /said/.test(w)) && r.who.includes('You said') && r.play.length >= 2 && r.prac, `${T} debrief radio moment: the instruction, your words and play buttons, Practise this moment`, `${rm.title}: ${JSON.stringify(r)}`);
    const pl = await p.evaluate(async () => { const S = __ty.lastScore, m = S.moments.find((x) => x.id === __ty.debrief.sel); if (!m || !m.instr) return null; const sp = m.dz && m.dz.spans && m.dz.spans[0]; const r = await __ty.voice.playClip(m.instr.id, sp ? sp[0] : null, sp ? sp[1] : null); __ty.voice.stopClip(); return r ? { t0: +r.t0.toFixed(2), t1: +r.t1.toFixed(2), span: sp, text: sp ? m.instr.text.slice(sp[0], sp[1]) : null } : 'failed'; });
    ok(pl && pl !== 'failed' && pl.t1 > pl.t0, `${T} debrief: the controller's recording plays (the decisive words when there are some)`, JSON.stringify(pl));
    if (E.SHOTS) await p.evaluate(() => document.querySelector('#db-mom').scrollIntoView());
    await shot('21-debrief-radio');
  }
  // a taxi moment: the route Ground gave and the track on the diagram
  const tm = d.moments.find((m) => m.kind === 'taxi' && m.res !== 'ok') || d.moments.find((m) => m.kind === 'taxi' && /^Taxi (out|in)/.test(m.title)) || d.moments.find((m) => m.kind === 'taxi');
  if (tm) {
    await p.click(`#db-chips [data-m="${tm.id}"]`);
    const r = await p.evaluate(() => { const v = document.querySelector('#db-vis'); const tr = v.querySelector('svg.dg polyline.trk'); return { dg: !!v.querySelector('svg.dg'), trk: tr ? tr.getAttribute('points').split(' ').length : 0, route: v.querySelectorAll('.route .rt').length, scrub: !!v.querySelector('.scrub input') }; });
    ok(r.dg && r.trk > 3 && r.scrub, `${T} debrief taxi moment: the recorded track on the airport diagram${r.route ? ' over the route Ground gave' : ''}`, `${tm.title}: ${JSON.stringify(r)}`);
    const sc = await p.evaluate(() => { const i = document.querySelector('#db-vis .scrub input'), l = document.querySelector('#db-vis .scrub span'), a = l.textContent; i.value = 0; i.dispatchEvent(new Event('input')); const b = l.textContent; i.value = i.max; i.dispatchEvent(new Event('input')); return [a, b, l.textContent]; });
    ok(new Set(sc).size >= 2, `${T} debrief: the scrubber moves the airplane along the track`, sc.join(' / '));
    if (E.SHOTS) await p.evaluate(() => document.querySelector('#db-mom').scrollIntoView());
    await shot('22-debrief-taxi');
  }
  // a landing moment: from the side (with a 3° path) and from above
  const lm = d.moments.find((m) => m.kind === 'landing');
  if (lm) {
    await p.click(`#db-chips [data-m="${lm.id}"]`);
    const r = await p.evaluate(() => { const v = document.querySelector('#db-vis'); return { side: v.querySelectorAll('svg.side').length, trk: v.querySelectorAll('svg.side polyline.trk').length, gp: !!v.querySelector('svg.side .gp'), td: !!v.querySelector('svg.side .tdm, svg.side .bad'), cap: [...v.querySelectorAll('.cap')].map((c) => c.textContent) }; });
    const nv = lm.td || lm.gate ? 2 : 1;
    ok(r.side === nv && r.trk === nv && r.gp, `${T} debrief landing moment: the approach from the side against a 3° path${nv === 2 ? ', and from above' : ' (an early go-around: no view from above)'}`, `${lm.title}: ${JSON.stringify(r)}`);
    if (E.SHOTS) await p.evaluate(() => document.querySelector('#db-mom').scrollIntoView());
    await shot('23-debrief-landing');
  }
  await p.evaluate(() => { document.querySelector('#db-mom').scrollIntoView(); });
}

// ---- Stage 4 scenarios
// rbfix: the wrong readback (a takeoff clearance that was never given) while stopped at A1, corrected after Tower's query
async function rbfixChecks(p, { T, log, shot }) {
  const d = await p.evaluate(() => { const S = __ty.lastScore, it = S.items.find((i) => i.dec === 'hold36-rb'), rc = S.items.find((i) => i.id === 'recover-hold36-rb'), m = it && S.moments.find((x) => x.items.includes(it.id));
    return { it: it && { res: it.res, w: it.w, note: it.note }, rc: rc && { res: rc.res, note: rc.note, cat: rc.cat }, m: m && { id: m.id, title: m.title, res: m.res, text: m.text, instr: m.instr && m.instr.text, said: m.said && m.said.text, want: m.want && m.want.text, dz: m.dz }, radio: S.cats.find((c) => c.id === 'radio').pct, judg: S.cats.find((c) => c.id === 'judg').pct, gnd: S.cats.find((c) => c.id === 'gnd').pct, holds: S.items.filter((i) => /^hold-/.test(i.id)).map((i) => i.id + ' ' + i.res) }; });
  ok(log.rbWrong && log.rbWrong.gs < 0.5, `${T} the wrong readback was said while stopped at Alpha One`, JSON.stringify(log.rbWrong));
  ok(d.it && d.it.res === 'rec', `${T} scoring: the readback counts as recovered (wrong first, corrected), not as right and not as wrong`, JSON.stringify(d.it));
  ok(d.rc && d.rc.cat === 'judg' && d.rc.res === 'ok' && /after Tower queried you/.test(d.rc.note), `${T} scoring: Judgment credits the recovery`, JSON.stringify(d.rc));
  ok(d.holds.every((h) => / ok$/.test(h)), `${T} scoring: the hold line is not charged (nothing was crossed)`, d.holds.join(', '));
  ok(d.m && /You stopped before the holding position \(\d+ ft before the line\) and stayed there\./.test(d.m.text) && /after Tower queried you/.test(d.m.text), `${T} the moment says what the airplane did and what the radio did, apart`, d.m && d.m.text);
  info(`${T} results with the recovery`, `radio ${d.radio}%, judgment ${d.judg}%, ground ${d.gnd}%`);
  await p.click(`#db-chips [data-m="${d.m.id}"]`);
  const r = await p.evaluate(() => { const m = document.querySelector('#db-mom'); return { rl: [...m.querySelectorAll('.rl')].map((e) => e.innerText.replace(/\s+/g, ' ')), marks: [...m.querySelectorAll('.rl mark')].map((e) => e.textContent), tries: (m.querySelector('.tries') || {}).textContent || '' }; });
  ok(r.rl.length === 3 && r.marks.some((x) => /hold short/i.test(x)) && r.marks.some((x) => /cleared for takeoff/i.test(x)), `${T} the radio moment: Tower's words with "Hold short" marked, your words with "cleared for takeoff" marked, the right answer`, JSON.stringify(r));
  await shot('24-rbfix-moment');
}
// cross: a deliberate hold-line crossing at A1 in a checkride, stopped on "hold position", the flight ended from the pause card
async function crossChecks(p, { tag, M, PART, MODE, log, rfbSeen, shot, errs }) {
  const T = `[${M} ${PART} ${MODE} cross]`;
  const A = await p.evaluate(() => ({ inc: { ...__ty.atc.st.incursion }, ev: __ty.atc.st.events.filter((e) => e.kind === 'hold').map((e) => e.text), log: __ty.tray.log.map((x) => (x.who ? x.who + ': ' : '') + x.text).slice(-6) }));
  ok(log.xInc && A.inc['18/36@A1'] && A.ev.some((e) => /CROSSED the hold line for runway 18\/36 at A1 without a clearance/.test(e)), `${T} the crossing is found from the airplane's position (the nose past the line)`, `${JSON.stringify(log.xInc)} ${A.ev.join(' | ')}`);
  ok(A.log.some((x) => /hold position/i.test(x)), `${T} Tower: "hold position"`, A.log.join(' | '));
  ok(ck(MODE) ? rfbSeen.length === 0 : true, `${T} checkride: no right/wrong shown while flying`, rfbSeen.slice(0, 3).join(' | ') || 'radio feedback line stayed empty');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#ovPause:not([hidden])', { timeout: 30000 });
  await p.evaluate(() => { __ty.S.st.noRender = false; }); await shot('25-pause-end-here');
  await p.click('#pa-deb');
  await p.waitForSelector('#ovDeb:not([hidden])', { timeout: 60000 });
  const d = await p.evaluate(() => { const S = __ty.lastScore, R = __ty.lastRec; const h = S.items.find((i) => i.id.startsWith('hold-18/36@A1')), hp = S.items.find((i) => i.id.startsWith('holdpos@')), m = h && S.moments.find((x) => x.items.includes(h.id));
    return { ended: R.ended, sub: document.querySelector('#db-sub').textContent, h: h && { res: h.res, crit: h.crit, w: h.w, cat: h.cat, note: h.note }, hp: hp && { res: hp.res, note: hp.note }, v: S.verdict, vtxt: (document.querySelector('#db-verdict') || {}).innerText || '', m: m && { id: m.id, title: m.title, res: m.res }, wrong: S.items.filter((i) => i.res === 'wrong').map((i) => i.cat + ' ' + i.id), prac: S.practise.map((x) => x.title), kept: JSON.parse(localStorage.getItem('aviation-academy-ty-records-v1') || '[]').some((r) => r.id === R.id), resume: localStorage.getItem('aviation-academy-ty-resume-v1') }; });
  ok(d.ended === 'stopped' && /not finished/.test(d.sub) && d.kept && !d.resume, `${T} "End here and debrief": scored, kept, and nothing left to resume`, `${d.sub}; kept ${d.kept}`);
  ok(d.h && d.h.res === 'wrong' && d.h.crit && d.h.cat === 'gnd' && d.h.w === 4, `${T} scoring: the crossing is a critical Ground operations item`, JSON.stringify(d.h));
  ok(d.wrong.filter((x) => /18\/36@A1|tko-noclr|trap/.test(x)).length === 1, `${T} scoring: charged once`, d.wrong.join(', '));
  ok(d.hp && d.hp.res === 'ok', `${T} scoring: "hold position" obeyed (stopped within 8 s)`, JSON.stringify(d.hp));
  ok(d.v && d.v.pass === false && /Unsatisfactory/.test(d.vtxt) && /Hold line/.test(d.vtxt), `${T} checkride verdict: Unsatisfactory, naming the hold line`, d.vtxt.replace(/\s+/g, ' '));
  ok(d.prac.length >= 1, `${T} practise next`, d.prac.join(' | '));
  await p.click(`#db-chips [data-m="${d.m.id}"]`);
  const r = await p.evaluate(() => { const v = document.querySelector('#db-vis'), tr = v.querySelector('svg.dg polyline.trk'), pu = v.querySelector('svg.dg .pulse'); return { trk: tr ? tr.getAttribute('points').split(' ').length : 0, bad: v.querySelectorAll('circle.bad').length, pulse: pu && pu.style.display !== 'none' ? [+pu.getAttribute('cx'), +pu.getAttribute('cy')] : null, prac: (document.querySelector('#db-mom [data-prac]') || {}).textContent }; });
  ok(d.m.res === 'wrong' && r.trk > 3 && r.bad >= 1 && r.pulse && Math.abs(r.pulse[0] + 38.1) < 1, `${T} the moment "${d.m.title}": the track over the diagram, the place marked, the hold line highlighted, ${r.prac}`, JSON.stringify(r));
  await shot('26-cross-debrief');
  if (E.SHOTS) { await p.evaluate(() => document.querySelector('#db-mom').scrollIntoView()); await shot('27-cross-moment'); }
  ok(errs.length === 0, `${T} no page errors`, errs.slice(0, 3).join(' | '));
}
const ck = (m) => m === 'checkride';
// resume: the flight was closed on the downwind, resumed from the start screen, and finished
async function resumeChecks(p, { T, log, shot }) {
  const r = log.resumed || {};
  ok(r.card && r.card.go && /interrupted/i.test(r.card.text) && /pattern/i.test(r.card.text), `${T} the start screen offers to resume, from the start of the pattern`, JSON.stringify(r.card));
  ok(r.after && r.after.part === 'pattern' && Math.abs(r.after.alt - 2450) < 200, `${T} resumed at the start of the pattern part (downwind, pattern altitude)`, JSON.stringify({ before: r.where, after: r.after }));
  const d = await p.evaluate(() => { const R = __ty.lastRec, S = __ty.lastScore; return { parts: R.parts.map((x) => x.sec + (x.resumed ? '*' : '')), dec: R.decisions.map((x) => x.id), t0: R.trace[0][0], tN: R.trace[R.trace.length - 1][0], n: R.trace.length, ctl: S.items.filter((i) => i.cat === 'ctl').map((i) => i.id), app: S.items.filter((i) => i.cat === 'app').map((i) => i.id), resume: localStorage.getItem('aviation-academy-ty-resume-v1'), tl: [...document.querySelectorAll('#db-tl text')].map((e) => e.textContent) }; });
  ok(d.parts.some((x) => x.endsWith('*')) && d.tl.includes('resumed'), `${T} the timeline marks where the flight was resumed`, d.parts.join(' '));
  ok(r.decBefore && r.decBefore.every((k) => d.dec.includes(k)) && d.dec.includes('land-rb') === d.dec.includes('land-rb'), `${T} the decisions before the interruption are kept, once each`, `${r.decBefore} -> ${d.dec}`);
  ok(new Set(d.dec).size === d.dec.length, `${T} no decision counted twice`, d.dec.join(','));
  ok(d.t0 < 5 && d.n > r.traceBefore && d.ctl.some((x) => /^(tko-cl|liftoff|climb)$/.test(x)) && d.app.some((x) => /^td-/.test(x)), `${T} one record: the takeoff (before) and the landing (after) are both scored`, `ctl ${d.ctl} app ${d.app}; ${d.n} samples from ${d.t0} to ${d.tN} s`);
  ok(!d.resume, `${T} the finished flight leaves nothing to resume`);
}

// the Stage 1 lap names still work: START=ramp|runway|downwind|final flies that part of today's flight to the end
const lap = () => mission({ M: 'main', PART: { ramp: 'taxi', runway: 'tko', downwind: 'pattern', final: 'land' }[E.START || 'ramp'] || 'taxi' });

// ---------------------------------------------------------------- Stage 2: the checkpoint run, as a student does it
// Walk around the airplane (first run: pitot cover on, water in the fuel sample), miss the water on purpose and correct it,
// open the door, get in, start the engine with the checklist (one switch clicked in the 3D cockpit), get the ATIS, call
// Ground, read back the taxi clearance WRONG on purpose, start taxiing while Ground's correction plays, read it back right,
// steer to A1 while listening, call Tower, hold short, let a clearance for a similar call sign pass, take off clearance,
// line up. VARIANT=th: the T-hangars, a call on the wrong frequency, a readback without the hold short, and a crossing of
// runway 27 after a wrong crossing readback (must be detected from the airplane's position as an incursion).
function taxiBot(p) {
  const held = new Set(), want = new Set(); let iE = 0;
  const lever = (cur, goal, pos, neg, tol = 0.04) => { if (goal > cur + tol) want.add(pos); else if (goal < cur - tol) want.add(neg); else if (Math.abs(goal) > 0.15) want.add(goal > 0 ? pos : neg); };
  const hdgTo = (s, x, y) => (Math.atan2(x - s.x, y - s.y) * 57.2958 + 360) % 360;
  return {
    want,
    follow(s, pts, vMax) {
      let best = { d: 1e9, i: 0, t: 0 }; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, tt = clamp(((s.x - ax) * dx + (s.y - ay) * dy) / L2, 0, 1), d = Math.hypot(s.x - ax - tt * dx, s.y - ay - tt * dy); if (d < best.d) best = { d, i: k, t: tt }; }
      let k = best.i, [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = Math.hypot(bx - ax, by - ay), at = best.t * L + 9;
      while (at > L && k < pts.length - 2) { at -= L; k++; [ax, ay] = pts[k]; [bx, by] = pts[k + 1]; L = Math.hypot(bx - ax, by - ay); }
      const tx = ax + (bx - ax) * Math.min(1, at / L), ty = ay + (by - ay) * Math.min(1, at / L), e = wrap(hdgTo(s, tx, ty) - s.hdg);
      const end = pts[pts.length - 1], dEnd = Math.hypot(end[0] - s.x, end[1] - s.y), nxt = pts[Math.min(best.i + 1, pts.length - 1)], dCorner = Math.hypot(nxt[0] - s.x, nxt[1] - s.y), corner = best.i + 2 < pts.length;
      const vt = Math.min(vMax, corner && dCorner < 30 ? 5 : vMax, Math.abs(e) > 20 ? 5 : vMax, dEnd < 40 ? Math.max(1.5, dEnd / 6) : vMax);
      lever(s.c.rud, clamp(0.06 * e - 0.05 * s.r, -1, 1), 'KeyE', 'KeyQ', 0.06);
      const thrGoal = clamp(0.1 + 0.025 * (vt - s.gs) + iE, 0, 0.35); iE = clamp(iE + 0.0006 * (vt - s.gs), -0.1, 0.15);
      lever(s.c.throttle, thrGoal, 'KeyR', 'KeyF', 0.015);
      if (s.gs > vt + 2) want.add('Space');
      return dEnd;
    },
    stop(s) { want.add('Space'); lever(s.c.throttle, 0, 'KeyR', 'KeyF', 0.01); },
    async apply() { for (const k of [...held]) if (!want.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } want.clear(); },
  };
}
async function walk() {
  const V = E.VARIANT === 'th' ? 'th' : 'full', T0 = Date.now(), tag = V === 'th' ? 'ty2th' : 'ty2';
  const { b, p, errs } = await open({ url: `test-yourself/?lockstep=1&start=${V}&first=1`, w: 1440, h: 900, dsf: DSF });
  await p.waitForFunction(() => window.__ty && __ty.pre && __ty.pre.run, null, { timeout: 400000 });
  const frames = async (n = 2) => { const f0 = await p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0); await p.waitForFunction((f) => (+document.querySelector('#stage').dataset.frames || 0) >= f, f0 + n, { timeout: 300000, polling: 100 }); };
  const settle = async () => { await p.waitForFunction(() => !__ty.pre.flying, null, { timeout: 300000, polling: 100 }); await frames(2); };
  let quick = false;   // the cockpit part runs without drawing (the software renderer draws about one frame a second) except for pictures
  const shot = async (name, render = true) => { if (!E.SHOTS) return; if (render) { await p.evaluate(() => { __ty.S.st.noRender = false; }); await frames(2); } await p.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) }); if (quick) await p.evaluate(() => { __ty.S.st.noRender = true; }); };
  // ---------------- 1. the walkaround
  await frames(2); await shot('01-walkaround');
  const run = await p.evaluate(() => __ty.pre.run.items);
  info('walkaround run', run.map((r) => r.join(' ')).join(', '));
  const policy = { pitot: ['look', 'fix', 'look', 'go'], controls: ['move', 'wiggle', 'go'], tire: ['tread', 'side', 'go'], oil: ['pull', 'wipe', 'go'], sample: ['light', 'go!', 'fix', 'light', 'fix', 'light', 'go'], fuel: ['dipL', 'dipR', 'go'] };
  const fb = {};
  for (const [id] of run) {
    await p.click(`#prelist button[data-id="${id}"]`); await settle();
    if (id === 'sample') await shot('02-sample-closed');
    for (const a of policy[id]) {
      const k = a.replace('!', '');
      if (['go', 'fix', 'stop'].includes(k)) {
        await p.click(`#insp .dec button[data-k="${k}"]`);
        const t = await p.evaluate(() => document.querySelector('#insp .ifb').innerText); fb[id] = (fb[id] || []).concat(t.split('\n')[0]);
        if (a === 'go!') await shot('03-sample-missed', false);
      } else { await p.click(`#insp .exam button[data-x="${k}"]`); if (id === 'sample' && k === 'light' && !fb.sampleLit) { fb.sampleLit = 1; await frames(1); await shot('02b-sample-held-up', false); } }
    }
    if (id === 'pitot') await shot('04-pitot-fixed');
    await p.click('#iback'); await settle();
  }
  const pr = await p.evaluate(() => __ty.pre.results());
  const rec = Object.fromEntries(pr.items.map((r) => [r.id, r]));
  info('walkaround feedback', Object.entries(fb).filter(([k]) => k !== 'sampleLit').map(([k, v]) => `${k}: ${v.join(' / ')}`).join(' || '));
  if (rec.sample) ok(rec.sample.first === 'missed' && rec.sample.last === 'fix' && rec.sample.done, 'walkaround: water in the fuel sample missed on purpose, recorded, then corrected by draining until clear', `first ${rec.sample.first}, then ${rec.sample.tries.map((t) => t.k + ':' + t.res).join(', ')}`);
  if (rec.pitot) ok(rec.pitot.first === 'fix' && rec.pitot.done && !pr.coverOn, 'walkaround: pitot cover found and removed (the red cover leaves the model)', rec.pitot.tries.map((t) => t.k + ':' + t.res).join(', '));
  ok(pr.items.every((r) => r.done), 'walkaround: every check decided', pr.items.map((r) => `${r.id} ${r.first}${r.first !== r.last ? '→' + r.last : ''}`).join(', '));
  // ---------------- 2. open the door, get in
  await p.click('#pdoor'); await settle(); await shot('05-door-open');
  const doorOpen = await p.evaluate(() => __ty.S.np.T.door_L);
  await p.click('#pdoor');
  const tIn = Date.now(); await p.waitForFunction(() => __ty.phase === 'cockpit', null, { timeout: 300000, polling: 100 });
  ok(doorOpen > 0.5, 'door opens on the model before Get in', `door_L ${doorOpen}`);
  info('get in', `${((Date.now() - tIn) / 1000).toFixed(0)} s of real time for the 3.4 s move at this renderer's frame rate`);
  await frames(2); await shot('06-in-the-seat');
  const seat = await p.evaluate(() => ({ view: __ty.S.st.view, door: __ty.S.np.T.door_L, eng: __ty.sys.e.running, rpm: __ty.out().rpm, step: __ty.steps[__ty.step].t }));
  ok(seat.view === 'seat' && seat.door < 0.5 && !seat.eng && seat.rpm < 1, 'in the left seat: door closed, engine not running (cold and dark)', JSON.stringify(seat));
  // ---------------- 3. engine start: the checklist, and one switch clicked in the 3D cockpit
  let s = null; const radioSaid = [];
  const read = (dt) => p.evaluate((dt) => { if (dt) __ty.advance(dt); __ty.ckl.draw(); const o = __ty.out(), c = __ty.input.c, s = __ty.fdm.s, A = __ty.atc;
    return { t: o.t, x: o.x, y: o.y, hdg: o.hdg, gs: o.gs, rpm: o.rpm, r: s.w[2] * 57.3, onGround: o.onGround, c: { rud: c.rud, throttle: c.throttle, park: c.park }, eng: __ty.sys.e.running, oilP: __ty.sys.e.oilP, mix: __ty.sys.c.mix, step: __ty.steps[__ty.step].t, paused: __ty.paused,
      radio: { pend: A.st.pending, ch: A.choices().list.map((x) => x.k), busy: A.air.some((x) => x.freq === A.st.com.act && !x.ended && !x.atis), act: A.st.com.act, atis: A.st.atis.heard, tgDone: A.st.tgDone, keDone: A.st.keDone, clr: Object.fromEntries(Object.entries(A.st.clr).map(([k, v]) => [k, v ? !!v.ok : null])), ak: A.st.ak.phase, t: A.st.t } }; }, dt);
  const say = async (k) => { const i = s.radio.ch.indexOf(k); if (i < 0) return false; await p.keyboard.press('Digit' + (i + 1)); radioSaid.push(k); return true; };
  // the master switch, clicked where it is drawn in the cockpit (render on so the camera is where the eye is)
  // turn the head toward the switch, the way a pilot looks down at the panel, then click where it is drawn
  await p.evaluate(() => { const b = __ty.S.np.partBox('Master_Switch_BAT'), c = b.getCenter(b.min.clone()), l = __ty.S.lookTo(c.x, -c.z, c.y); __ty.S.look(l.yaw, l.pitch); __ty.S.st.hfov = 50; }); await frames(2);
  const sw = await p.evaluate(() => { const np = __ty.S.np, b = np.partBox('Master_Switch_BAT'), v = b.getCenter(b.min.clone()).project(__ty.S.cam), r = __ty.S.renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, z: v.z }; });
  await shot('07-panel-before', false);
  await p.mouse.click(sw.x, sw.y); await frames(1);
  const m1 = await p.evaluate(() => __ty.sys.c.master); await p.mouse.click(sw.x, sw.y); const m2 = await p.evaluate(() => __ty.sys.c.master);
  ok(m1 === 1 && m2 === 0, 'cockpit: clicking the master switch in the 3D panel turns it on, clicking again turns it off', `on screen at ${sw.x.toFixed(0)}, ${sw.y.toFixed(0)}; after 1st click ${m1}, 2nd ${m2}`);
  await p.evaluate(() => { __ty.S.look(0, -10); __ty.S.st.hfov = 74; __ty.S.st.noRender = true; }); quick = true;
  const order = [];
  for (let i = 0; i < 60; i++) {
    s = await read(0.25);
    if (s.eng && s.mix > 0.8) break;
    const now = await p.evaluate(() => { const li = document.querySelector('#ckl li.now'); const bt = li && li.querySelector('button[data-ci]'); return li ? { t: li.querySelector('b').textContent, btn: !!bt, label: bt ? bt.textContent : '', hold: !!li.querySelector('#ckhold') } : null; });
    if (!now) continue;
    if (now.hold) { order.push('Ignition START (hold N)'); await p.keyboard.down('KeyN'); s = await read(2.5); await p.keyboard.up('KeyN'); s = await read(0.2); continue; }
    if (now.btn) { order.push(`${now.t} (${now.label})`); await p.click('#ckl li.now button[data-ci]'); if (/^Prime/.test(now.label)) { s = await read(2); await shot('08-priming'); s = await read(2.6); } }
  }
  s = await read(3);
  info('start checklist buttons pressed, in order', order.join(' · '));
  ok(s.eng && s.rpm > 500 && s.rpm < 1000 && s.mix > 0.8, 'engine started by the POH sequence (throttle 1/4 inch, mixture cutoff, prop clear, master, beacon, pump, prime, pump off, START, mixture rich)', `${s.rpm.toFixed(0)} RPM, oil ${s.oilP.toFixed(0)} psi 3 s after the start`);
  const avnLog = await p.evaluate(() => __ty.sys.log.filter((e) => e.kind === 'avn-start').length);
  ok(avnLog === 0, 'avionics master was off during the start (POH caution)', `${avnLog} warnings`);
  await shot('09-engine-running');
  // after start: avionics on, then the ATIS
  for (let i = 0; i < 20 && !(await p.evaluate(() => __ty.sys.avBus())); i++) { s = await read(0.5); const b2 = await p.$('#ckl li.now button[data-ci]'); if (b2) await b2.click(); }
  s = await read(0.5);
  const pow = await p.evaluate(() => ({ bus: __ty.sys.avBus(), act: document.querySelector('#ract').textContent, rx: document.querySelector('#rrxt').textContent, screens: __ty.S.np && true }));
  ok(pow.bus && /118\.30/.test(pow.act), 'radio comes on with the avionics master; COM1 active 118.30 (Tower) as found', JSON.stringify(pow));
  const bot = taxiBot(p);
  // ---------------- 4. the radio, while the airplane is held on the brakes
  let phase = V === 'th' ? 'wrongfreq' : 'atis', tP = s.t, wrongMark = null, corrHeard = null, rollingDuringCorrection = null, marks = [];
  const P = (k) => { phase = k; tP = s.t; };
  const RAMP = V === 'th' ? [[-520, 1228], [-470, 1228], [-470, 1215], [-470, 1048]] : [[-205, 300], [-175, 300], [-175, 380], [-120, 380], [-120, 8], [-48, 8]];
  const LINEUP = [[-48, 8], [-15, 8], [0, 8], [0, 60]];
  let route = RAMP, done = false;
  if (V === 'th') { await p.click('.rtune button[data-f="121700"]'); }   // Ground into standby, but call while still on Tower (a mistake)
  else { await p.keyboard.press('KeyY'); }                                // ATIS into the active window
  for (let i = 0; i < 9000 && !done; i++) {
    const quiet = () => !s.radio.busy;
    const stopped = s.gs < 0.3;
    if (phase === 'wrongfreq') { bot.stop(s); if (s.t - tP > 2 && quiet()) { await say('m_gnd_th'); P('wf2'); } }
    else if (phase === 'wf2') { bot.stop(s); if (s.t - tP > 3 && quiet()) { await p.keyboard.press('KeyY'); P('gnd'); } }
    else if (phase === 'atis') { bot.stop(s); if (s.radio.atis) { await p.click('.rtune button[data-f="121700"]'); await p.keyboard.press('KeyY'); P('gnd'); } }
    else if (phase === 'gnd') { bot.stop(s); if (s.radio.tgDone && quiet() && s.t - tP > 4) { if (await say(V === 'th' ? 'm_gnd_th_noatis' : 'm_gnd_main')) P('clr'); } }
    else if (phase === 'clr') { bot.stop(s); if (s.radio.pend === 'taxi' && quiet()) { await shot('10-clearance-heard'); await say(V === 'th' ? 'm_rb_th_nohs' : 'm_rb_main_18'); P('wrongrb'); } }
    else if (phase === 'wrongrb') {
      // the wrong readback is out; Ground answers. Release the brake and start rolling while the correction plays.
      if (s.t - tP > 1.5 && s.c.park) await p.keyboard.press('KeyP');
      bot.follow(s, route, 6);
      const d = await p.evaluate(() => __ty.atc.st.decisions['taxi-rb']); if (d && !wrongMark) wrongMark = { first: d.first, wrongs: d.wrongs, ok: s.radio.clr.taxi, t: s.t };
      const corr = await p.evaluate(() => __ty.atc.air.find((x) => /^g_(neg_main|readhold)$/.test(x.id) && x.started));
      if (corr && !corrHeard) { corrHeard = { id: corr.id, text: corr.text }; }
      if (corr && !corr.ended && s.gs > 0.5 && rollingDuringCorrection == null) { rollingDuringCorrection = { gs: s.gs, paused: s.paused, t: s.t }; await shot('11-correction-while-rolling'); }
      if (corr && corr.ended && quiet()) { await say(V === 'th' ? 'm_hs27' : 'm_rb_main'); P('taxi'); }
    }
    else if (phase === 'taxi') {
      const dEnd = bot.follow(s, route, 8);
      if (!marks.taxiShot && s.gs > 3 && s.t - tP > 6) { marks.taxiShot = 1; await shot('12-taxi-listening'); }
      if (V === 'th' && dEnd < 3) { P('crosswait'); }
      if (V !== 'th' && (dEnd < 4 || (s.x > -52 && s.y < 20))) P('hold');
    }
    else if (phase === 'crosswait') { bot.stop(s); if (s.radio.pend === 'cross' && quiet()) { await say('m_cross_a'); P('crossbad'); } }
    else if (phase === 'crossbad') {
      // the crossing readback was wrong (Alpha, not Charlie). Go anyway: the airplane's position must show the crossing.
      if (s.t - tP > 0.5) { const dEnd = bot.follow(s, [[-470, 1048], [-470, 940]], 5); if (dEnd < 4 || s.y < 950) { bot.stop(s); if (stopped) done = true; } }
    }
    else if (phase === 'hold') { bot.stop(s); if (stopped && !marks.twr) { marks.twr = 1; await p.click('.rtune button[data-f="118300"]'); await p.keyboard.press('KeyY'); }
      if (marks.twr === 1 && s.radio.keDone && quiet() && s.t - tP > 4) { if (await say('m_ready')) marks.twr = 2; }
      if (marks.twr === 2 && s.radio.pend === 'hold36' && quiet()) { await say('m_hs36'); marks.twr = 3; }
      if (marks.twr === 3 && s.radio.ak === 'final' && !marks.akShot) { const ak = await p.evaluate(() => __ty.atc.st.ak.y); if (ak > -320) { marks.akShot = 1; await p.evaluate(() => __ty.S.look(88, -3)); await shot('13-hold-traffic-landing'); await p.evaluate(() => __ty.S.look(0, -10)); } }
      if (marks.twr === 3 && s.radio.pend === 'luaw' && quiet()) { await say('m_luaw'); marks.twr = 4; }
      if (marks.twr === 4 && s.radio.clr.luaw) { if (s.c.park) await p.keyboard.press('KeyP'); P('lineup'); route = LINEUP; } }
    else if (phase === 'lineup') { const dEnd = bot.follow(s, route, 5); if (s.y > 30 || dEnd < 5) { bot.stop(s); if (stopped && !marks.tko && s.radio.pend === 'tko' && quiet()) { await say('m_tko'); marks.tko = 1; } if (marks.tko && s.radio.clr.tko) done = true; } }
    await bot.apply();
    s = await read(stopped && /^(atis|gnd|clr|wrongfreq|wf2|crosswait|hold)$/.test(phase) ? 0.25 : 0.05);
    if (i % 200 === 0) console.log(`  ${s.t.toFixed(0)}s ${phase} x ${s.x.toFixed(0)} y ${s.y.toFixed(0)} gs ${s.gs.toFixed(1)} pend ${s.radio.pend} ${s.step}`);
  }
  await bot.apply();
  const A = await p.evaluate(() => ({ dec: Object.fromEntries(Object.entries(__ty.atc.st.decisions).map(([k, d]) => [k, { first: d.first, wrongs: d.wrongs, okAfter: d.okAfter }])), hold: __ty.atc.st.events.filter((e) => e.kind === 'hold').map((e) => e.text), inc: __ty.atc.st.incursion, said: __ty.atc.air.concat([]).length, log: __ty.tray.log.map((x) => (x.who ? x.who + ': ' : '') + x.text) }));
  info('radio decisions', JSON.stringify(A.dec));
  info('what was heard and marked (transcript)', A.log.slice(-14).join(' | '));
  const D = A.dec;
  if (V === 'th') {
    ok(D['gnd-call'] && D['gnd-call'].first === 'wrong', 'wrong frequency: a call to Ground made on the Tower frequency is marked and Tower answers "contact Ground"', A.log.filter((l) => /contact Ground/.test(l)).slice(0, 1).join(''));
    ok(D['taxi-rb'] && D['taxi-rb'].first === 'wrong' && D['taxi-rb'].okAfter, 'readback without the hold short: marked once, Ground asks "read back hold instructions", the hold short read back afterwards', JSON.stringify(D['taxi-rb']) + ' ' + JSON.stringify(corrHeard));
    ok(D['cross-rb'] && D['cross-rb'].first === 'wrong', 'wrong crossing readback (Alpha for Charlie) marked', JSON.stringify(D['cross-rb']));
    ok(D['hold-9/27'] && D['hold-9/27'].first === 'wrong' && A.hold.some((h) => /CROSSED the hold line for runway 9\/27 at taxiway C before reading back/.test(h)), 'crossing runway 27 before a correct readback is caught from the airplane\'s position: the wrong readback did not grant the crossing', A.hold.join(' | '));
  } else {
    ok(wrongMark && wrongMark.first === 'wrong' && wrongMark.ok === false, 'deliberate wrong readback (runway one eight): marked incorrect, the clearance is not confirmed', JSON.stringify(wrongMark));
    ok(corrHeard && corrHeard.id === 'g_neg_main', 'Ground answers the wrong readback with a correction', corrHeard ? corrHeard.text : 'none');
    ok(rollingDuringCorrection && !rollingDuringCorrection.paused, 'the airplane kept rolling (under the student\'s control) while the correction played: nothing paused', JSON.stringify(rollingDuringCorrection));
    ok(D['taxi-rb'] && D['taxi-rb'].first === 'wrong' && D['taxi-rb'].wrongs === 1 && D['taxi-rb'].okAfter, 'recovery: the correct readback after the correction is accepted; the mistake stays marked exactly once', JSON.stringify(D['taxi-rb']));
    ok(D['gnd-call'] && D['gnd-call'].first === 'ok', 'Ground call from the main ramp with information Bravo (after listening to the whole ATIS)', JSON.stringify(D['gnd-call']));
    ok(D['twr-call'] && D['twr-call'].first === 'ok' && D['hold36-rb'] && D['hold36-rb'].first === 'ok', 'Tower: ready at A1, hold short read back', JSON.stringify([D['twr-call'], D['hold36-rb']]));
    ok(D['trap-3ak'] && D['trap-3ak'].first === 'ok', 'similar call sign: the landing clearance for One Two Seven Alpha Victor was left alone (no action was correct)', JSON.stringify(D['trap-3ak']));
    ok(D['luaw-rb'] && D['luaw-rb'].first === 'ok' && D['tko-rb'] && D['tko-rb'].first === 'ok' && A.hold.length === 1 && /Crossed the hold line for runway 18\/36 at A1 with a clearance/.test(A.hold[0]) && !Object.keys(A.inc).length, 'onto the runway only after "line up and wait" was read back (the A1 hold line judged from the nose, no incursion), then the takeoff clearance read back while lined up', A.hold.join(' | '));
  }
  await shot('14-end');
  info('time', `${((Date.now() - T0) / 60000).toFixed(1)} min of real time`);
  ok(errs.length === 0, `no page errors (${V})`, errs.slice(0, 3).join(' | '));
  meas[V] = { run, fb, order, A, wrongMark, corrHeard, rollingDuringCorrection, radioSaid };
  await b.close();
}

// ---------------------------------------------------------------- Stage 2 panels on a phone: nothing overlaps, the tray stays clear of the controls
async function phone() {
  for (const [w, h, name] of [[390, 844, 'portrait'], [844, 390, 'landscape']]) {
    const { b, p, errs } = await open({ url: 'test-yourself/?start=full&first=1&touch=1', w, h, touch: true, dsf: DSF > 1 ? 3 : 1 });
    await p.waitForFunction(() => window.__ty && __ty.pre && __ty.pre.run, null, { timeout: 400000 });
    const frames = async (n = 2) => { const f0 = await p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0); await p.waitForFunction((f) => (+document.querySelector('#stage').dataset.frames || 0) >= f, f0 + n, { timeout: 300000, polling: 100 }); };
    const boxes = (sel) => p.evaluate((sel) => sel.map((q) => { const e = document.querySelector(q); if (!e || e.hidden || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { q, x: r.x, y: r.y, r: r.right, b: r.bottom }; }).filter(Boolean), sel);
    const overlaps = (L) => { const o = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; if (A.x < B.r - 1 && B.x < A.r - 1 && A.y < B.b - 1 && B.y < A.b - 1) o.push(`${A.q} × ${B.q}`); } return o; };
    const inside = (L) => L.filter((A) => A.x < -1 || A.y < -1 || A.r > w + 1 || A.b > h + 1).map((A) => A.q);
    await frames(2); await p.screenshot({ path: path.join(OUT, `ty2-phone-${name}-walk.png`) });
    let L = await boxes(['#top', '#walk']); ok(!overlaps(L).length && !inside(L).length, `phone ${name}: walkaround list on screen, clear of the top bar`, JSON.stringify(L.map((x) => [x.q, Math.round(x.x), Math.round(x.y), Math.round(x.r), Math.round(x.b)])));
    await p.click('#prelist button[data-id="sample"]'); await p.waitForFunction(() => !__ty.pre.flying, null, { timeout: 300000, polling: 100 }); await frames(2);
    await p.click('#insp .exam button[data-x="light"]'); await frames(1);
    await p.screenshot({ path: path.join(OUT, `ty2-phone-${name}-sample.png`) });
    L = await boxes(['#insp']); ok(!inside(L).length, `phone ${name}: the close look opens on screen (a sheet from the bottom in portrait)`, JSON.stringify(L.map((x) => [Math.round(x.x), Math.round(x.y), Math.round(x.r), Math.round(x.b)])));
    await p.evaluate(() => __ty.legacy('ramp')); await frames(3);
    await p.screenshot({ path: path.join(OUT, `ty2-phone-${name}-cockpit.png`) });
    L = await boxes(['#top', '#guide', '#map', '#radio', '#hud', '#tpad', '#tright']);
    const ov = overlaps(L);
    ok(!ov.length && !inside(L).length, `phone ${name}: in the cockpit the radio tray, guide, map, instruments and touch controls do not overlap`, ov.join(', ') || JSON.stringify(L.map((x) => [x.q, Math.round(x.x), Math.round(x.y), Math.round(x.r), Math.round(x.b)])));
    ok(errs.length === 0, `no page errors (phone ${name})`, errs.slice(0, 3).join(' | '));
    await b.close();
  }
}

// ---------------------------------------------------------------- Stage 3 pieces: a collision ends the flight and offers a restart; panels on a phone
async function ui() {
  {
    const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&m=main&seed=3&nodisp=1&part=in', w: 1440, h: 900, dsf: DSF });
    await p.waitForFunction(() => window.__ty && __ty.atc && __ty.out().t != null, null, { timeout: 400000 });
    await p.evaluate(() => { __ty.S.st.noRender = true; });
    // the landing roll at 35 kt toward a Skyhawk stopped on the runway 60 m ahead (placed by the test), no brakes
    await p.evaluate(() => { const st = __ty.atc.st; st.trf = { kind: 'sk', phase: 'stopped', stopT: st.t, flatSaid: true, x: 0, y: 262, z: 0, hdg: 0, bank: 0, pitch: 0 }; });
    for (let i = 0; i < 60 && !(await p.evaluate(() => __ty.ended)); i++) await p.evaluate(() => __ty.advance(0.25));
    const c = await p.evaluate(() => ({ ended: __ty.ended, h: document.querySelector('#en-h').textContent, body: document.querySelector('#endbody').innerText, btns: [...document.querySelectorAll('#enbtns button')].map((b) => b.textContent), log: __ty.flightLog.filter((e) => e.kind === 'crash').map((e) => e.text), at: [Math.round(__ty.out().x), Math.round(__ty.out().y)] }));
    if (E.SHOTS) { await p.evaluate(() => { __ty.S.st.noRender = false; }); await p.waitForTimeout(4000); await p.screenshot({ path: path.join(OUT, 'ty3-crash-card.png') }); await p.evaluate(() => { __ty.S.st.noRender = true; }); }
    ok(c.ended && /collided with the Skyhawk on the runway/.test(c.body) && /^Restart: /.test(c.btns[0]) && c.log.length === 1, 'collision: the flight ends, the card says what happened and offers a restart from the start of this part', `${c.h}: ${c.body.replace(/\s+/g, ' ').slice(0, 200)} [${c.btns.join(' | ')}] at ${c.at}`);
    await p.click('#en-again'); await p.waitForFunction(() => !__ty.ended, null, { timeout: 60000 });
    const r = await p.evaluate(() => ({ part: __ty.part, step: __ty.stepId, ended: __ty.ended, gs: __ty.out().gs, y: __ty.out().y, trf: __ty.atc.st.trf, card: !document.querySelector('#ovEnd').hidden }));
    ok(!r.ended && !r.card && r.part === 'land' && r.step === 'final' && !r.trf, 'restart: back at the start of that part (on final, cleared to land), the runway clear again', JSON.stringify(r));
    ok(errs.length === 0, 'no page errors (collision, restart)', errs.slice(0, 3).join(' | '));
    // a flying mistake: on final, the yoke held fully forward with full power (W and Shift+R) until something gives
    await p.keyboard.down('KeyW'); await p.keyboard.down('ShiftLeft'); await p.keyboard.down('KeyR');
    for (let i = 0; i < 160 && !(await p.evaluate(() => __ty.ended)); i++) await p.evaluate(() => __ty.advance(0.25));
    await p.keyboard.up('KeyR'); await p.keyboard.up('ShiftLeft'); await p.keyboard.up('KeyW');
    const f = await p.evaluate(() => ({ ended: __ty.ended, body: document.querySelector('#endbody').innerText, btn: document.querySelector('#enbtns button').textContent, log: __ty.flightLog.filter((e) => e.kind === 'crash').map((e) => e.text) }));
    if (E.SHOTS) { await p.evaluate(() => { __ty.S.st.noRender = false; }); await p.waitForTimeout(4000); await p.screenshot({ path: path.join(OUT, 'ty3-crash-card-2.png') }); }
    ok(f.ended && f.log.length === 1 && /Restart: Approach and landing/.test(f.btn), 'a crash from the flight model (nose held down into the ground) also ends the flight with an explanation and a restart', `${f.body.replace(/\s+/g, ' ').slice(0, 220)} [${f.btn}]`);
    await b.close();
  }
  for (const [w, h, name] of [[390, 844, 'portrait'], [844, 390, 'landscape']]) {
    const { b, p, errs } = await open({ url: 'test-yourself/?m=main&seed=3&part=taxi&touch=1', w, h, touch: true, dsf: DSF > 1 ? 3 : 1 });
    await p.waitForFunction(() => window.__ty && __ty.atc && !document.querySelector('#ovDisp').hidden, null, { timeout: 400000 });
    const inView = (q) => p.evaluate((q) => { const e = document.querySelector(q); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.width > 0; }, q);
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, `ty3-phone-${name}-dispatch.png`) });
    const card = await p.evaluate(() => { const c = document.querySelector('#ovDisp .card'), r = c.getBoundingClientRect(), cs = getComputedStyle(c); return { fits: r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1, scrolls: c.scrollHeight > c.clientHeight + 1 && /auto|scroll/.test(cs.overflowY), h: Math.round(r.height), sh: c.scrollHeight }; });
    ok(card.fits && await inView('#di-go'), `phone ${name}: the dispatch sheet stays on screen (scrolling inside when it is taller) and its Go button is reachable`, JSON.stringify(card));
    await p.click('#di-go'); await p.evaluate(() => __ty.toggleDg(true)); await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, `ty3-phone-${name}-diagram.png`) });
    const d = await p.evaluate(() => { const r = document.querySelector('#dgm').getBoundingClientRect(), s = document.querySelector('#dgm svg').getBoundingClientRect(); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), svg: [Math.round(s.width), Math.round(s.height)], W: innerWidth, H: innerHeight }; });
    ok(d.r[0] >= 0 && d.r[1] >= 0 && d.r[2] <= d.W && d.r[3] <= d.H && d.svg[0] > 100 && d.svg[1] > 100, `phone ${name}: the airport diagram opens on screen at a usable size`, JSON.stringify(d));
    ok(errs.length === 0, `no page errors (phone ${name}, dispatch and diagram)`, errs.slice(0, 3).join(' | '));
    await b.close();
  }
}

// ---------------------------------------------------------------- the mouse yoke and wheel throttle
async function mouse() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=downwind', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  const c0 = await p.evaluate(() => ({ ...__ty.input.c }));
  await p.mouse.move(640, 420); await p.mouse.down(); await p.mouse.move(700, 420, { steps: 4 });
  await p.evaluate(() => __ty.advance(1.0)); const mid = await p.evaluate(() => ({ ail: __ty.input.c.ail, bank: __ty.out().bank }));
  await p.mouse.move(700, 440); await p.mouse.up(); await p.evaluate(() => __ty.advance(0.2)); const after = await p.evaluate(() => ({ ail: __ty.input.c.ail, elev: __ty.input.c.elev }));
  ok(mid.ail > 0.2 && mid.bank > 3, 'mouse: dragging right from where you pressed rolls right', `aileron ${(mid.ail * 100).toFixed(0)}%, bank ${mid.bank.toFixed(1)} deg after 1 s`);
  ok(Math.abs(after.ail) < 0.01, 'mouse: letting go centres the yoke', `aileron ${(after.ail * 100).toFixed(0)}%`);
  await p.mouse.move(640, 420); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -100); const thr = await p.evaluate(() => __ty.input.c.throttle);
  ok(thr > c0.throttle + 0.08, 'mouse: wheel up adds power', `${(c0.throttle * 100).toFixed(0)}% to ${(thr * 100).toFixed(0)}%`);
  ok(errs.length === 0, 'no page errors (mouse)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- a simulated gamepad (Playwright has no real one)
async function pad() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=downwind', w: 1280, h: 800 });
  await p.addInitScript(() => {});
  await p.evaluate(() => {
    window.__fakePad = { id: 'Test pad (simulated)', connected: true, axes: [0.05, -0.04, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [window.__fakePad];
  });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  // small stick drift inside the dead zone does nothing
  await p.evaluate(() => __ty.advance(0.5)); let c = await p.evaluate(() => ({ ail: __ty.input.c.ail, elev: __ty.input.c.elev }));
  ok(Math.abs(c.ail) < 0.001 && Math.abs(c.elev) < 0.001, 'gamepad: drift inside the dead zone is ignored', `stick at 0.05 / -0.04 gives yoke ${c.ail.toFixed(3)} / ${c.elev.toFixed(3)}`);
  // a stick that rests off centre: calibrate, then it reads zero
  await p.evaluate(() => { __fakePad.axes = [0.18, 0.12, 0, 0]; }); await p.evaluate(() => __ty.advance(0.2)); const before = await p.evaluate(() => __ty.input.c.ail);
  await p.evaluate(() => { __ty.input.calibrate(); }); await p.evaluate(() => __ty.advance(0.2)); const afterCal = await p.evaluate(() => __ty.input.c.ail);
  ok(before > 0.05 && Math.abs(afterCal) < 0.001, 'gamepad: centre calibration removes a resting offset', `offset 0.18 read as ${before.toFixed(2)} before, ${afterCal.toFixed(3)} after`);
  await p.evaluate(() => { __fakePad.axes = [1, 0.12, 0, 0]; }); await p.evaluate(() => __ty.advance(1.0)); c = await p.evaluate(() => ({ ail: __ty.input.c.ail, bank: __ty.out().bank }));
  ok(c.ail > 0.8 && c.bank > 5, 'gamepad: full stick right rolls right', `aileron ${(c.ail * 100).toFixed(0)}%, bank ${c.bank.toFixed(0)} deg`);
  await p.evaluate(() => { __fakePad.axes = [0.18, 0.12, 0, 0]; __fakePad.buttons[7] = { pressed: true, value: 1 }; }); await p.evaluate(() => __ty.advance(0.3)); const rud = await p.evaluate(() => __ty.input.c.rud);
  ok(rud > 0.8, 'gamepad: right trigger is right rudder', `rudder ${(rud * 100).toFixed(0)}%`);
  ok(errs.length === 0, 'no page errors (gamepad)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- Stage 4: the radio never takes the controls
// Stopped at A1 with the engine running (Tower to call): hold the brakes and a rudder pedal, then talk with the number keys
// and with a mouse click on a radio button; press Space while a radio button has the keyboard focus. The brakes and the
// rudder must stay exactly as held, and Space must brake (not press the focused button). Then the mouse yoke: dragging in
// the view while a transmission plays keeps the yoke where the mouse holds it.
async function radioIn() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&m=main&seed=7&nodisp=1&part=depart', w: 1440, h: 900, dsf: DSF });
  await p.waitForFunction(() => window.__ty && __ty.atc && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  const st = () => p.evaluate(() => { const c = __ty.input.c, A = __ty.atc; return { bL: c.brakeL, bR: c.brakeR, rud: c.rud, elev: c.elev, ail: c.ail, thr: c.throttle, park: c.park, gs: __ty.out().gs, mine: A.st.said ? A.st.said.t : -1, tx: __ty.tray.log.length, ch: A.choices().list.map((x) => x.k), act: A.st.com.act, busy: A.air.some((x) => x.freq === A.st.com.act && x.started && !x.ended && !x.atis), focus: document.activeElement && (document.activeElement.dataset.k || document.activeElement.id || document.activeElement.tagName) }; });
  const adv = (t) => p.evaluate((t) => { __ty.advance(t); __ty.frame(0.016); }, t);
  // to Tower first (key Y swaps the frequencies after the standby is set by its button)
  await p.click('.rtune button[data-f="118300"]'); await p.keyboard.press('KeyY'); await adv(0.5);
  if ((await st()).park) { await p.keyboard.press('KeyP'); await adv(0.2); }
  // hold the toe brakes and the left pedal
  await p.keyboard.down('Space'); await p.keyboard.down('KeyQ'); await adv(1.0);
  const s0 = await st();
  ok(s0.bL > 0.9 && s0.bR > 0.9 && s0.rud < -0.5, 'radio vs controls: brakes and left rudder held before talking', JSON.stringify(s0));
  // talk with the number key while both are held
  await p.keyboard.press('Digit1'); await adv(1.5);
  const s1 = await st();
  ok(s1.mine > s0.mine && s1.bL > 0.9 && s1.bR > 0.9 && Math.abs(s1.rud - s0.rud) < 0.05 && s1.gs < 0.3, 'radio vs controls: a number key transmits; the brakes and the rudder stay held', `${s0.mine} -> ${s1.mine} of my transmissions; brakes ${s1.bL.toFixed(2)}/${s1.bR.toFixed(2)}, rudder ${s1.rud.toFixed(2)} (was ${s0.rud.toFixed(2)}), ${s1.gs.toFixed(2)} kt`);
  // a mouse click on a radio button while the keys are still held (once Tower has answered and the frequency is quiet)
  for (let k = 0; k < 40; k++) { await adv(1); const q = await st(); if (!q.busy && !q.ch.includes('m_ready') && q.ch.length) break; }
  const s2a = await st(); let clicked = null;
  if (s2a.ch.length) { clicked = s2a.ch[0]; await p.click(`#rch button[data-k="${clicked}"]`); await adv(1.0); }
  const s2 = await st();
  ok(clicked && s2.mine > s2a.mine && s2.bL > 0.9 && Math.abs(s2.rud - s0.rud) < 0.05, 'radio vs controls: a click on a radio button transmits; the held keys keep working', `clicked ${clicked}; brakes ${s2.bL.toFixed(2)}, rudder ${s2.rud.toFixed(2)}, focus on ${s2.focus}`);
  await p.keyboard.up('Space'); await p.keyboard.up('KeyQ'); await adv(1.0);
  const s3 = await st();
  ok(s3.bL < 0.1 && Math.abs(s3.rud) < 0.1, 'radio vs controls: letting go releases them (nothing stuck)', JSON.stringify({ bL: s3.bL, rud: s3.rud }));
  // Space while a radio button has the focus: brakes, and no transmission
  for (let k = 0; k < 40; k++) { await adv(1); const q = await st(); if (!q.busy && q.ch.length) break; }
  const s4a = await st();
  const has = await p.evaluate(() => { const bt = document.querySelector('#rch button:not([disabled])'); if (!bt) return null; bt.focus(); return bt.dataset.k; });
  // short steps: a new list of choices (after a call on the frequency) would take the focus away and prove nothing
  await p.keyboard.down('Space'); await adv(0.3);
  const s4 = await st();
  await p.keyboard.up('Space'); await adv(0.8);
  const s5 = await st();
  ok(has && s4.focus === has && s4.bL > 0.9 && s5.mine === s4a.mine, 'radio vs controls: Space with a radio button focused brakes and does not press the button', `focused ${has}; brakes ${s4.bL.toFixed(2)}; my transmissions ${s4a.mine} -> ${s5.mine}`);
  // the mouse yoke: hold a drag in the view, then talk with a number key; the yoke stays where the mouse holds it
  const box = await p.evaluate(() => { const r = document.querySelector('#stage canvas, canvas').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.45 }; });
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 60, box.y + 50, { steps: 4 }); await adv(0.5);
  const m0 = await st(); for (let k = 0; k < 40; k++) { await adv(1); const q = await st(); if (!q.busy && q.ch.length) break; }
  const chs = (await st()).ch; if (chs.length) await p.keyboard.press('Digit' + Math.min(chs.length, 2)); await adv(1.0);
  const m1 = await st();
  ok(m0.ail > 0.1 && m0.elev > 0.1 && Math.abs(m1.ail - m0.ail) < 0.05 && Math.abs(m1.elev - m0.elev) < 0.05 && m1.mine > m0.mine, 'radio vs controls: the mouse yoke keeps its position through a transmission', `yoke ${m0.ail.toFixed(2)}/${m0.elev.toFixed(2)} -> ${m1.ail.toFixed(2)}/${m1.elev.toFixed(2)}; my transmissions ${m0.mine} -> ${m1.mine}`);
  await p.mouse.up();
  ok(errs.length === 0, 'no page errors (radio vs controls)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- Stage 4: different frame rates give the same flight
// The physics runs in fixed 1/240 s steps whatever the screen does. The same takeoff (full power, the same pitch input
// from the same key held for the same time) at 30, 60 and 144 frames a second, and at an uneven 15 to 144: the speed,
// the distance and the height after 25 s must agree. A key held for exactly 1 s moves the controls the same at each rate.
async function fps() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&m=main&seed=7&nodisp=1&part=tko', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__ty && __ty.atc && __ty.out().t != null, null, { timeout: 400000 });
  await p.evaluate(() => { __ty.S.st.noRender = true; });
  const rows = [];
  for (const rate of [30, 60, 144, 'jitter']) {
    await p.evaluate(() => { __ty.begin(__ty.missionOf('main', 7), 'tko', { noDisp: true, mode: 'practice' }); __ty.S.st.noRender = true; });
    await p.waitForFunction(() => __ty.atc && __ty.out().t != null, null, { timeout: 60000 });
    // the same inputs at every rate: full throttle by key (R held 2 s), then the yoke back (S) from 14 s to 16.5 s
    const run = async (sec, keysDown) => p.evaluate(([rate, sec]) => {
      let t = 0, seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      __ty.setLock(false);
      try { while (t < sec - 1e-6) { const dt = Math.min(sec - t, rate === 'jitter' ? 1 / (15 + rnd() * 129) : 1 / rate); __ty.frame(dt); t += dt; } } finally { __ty.setLock(true); }
      return t;
    }, [rate, sec]);
    if (await p.evaluate(() => __ty.input.c.park)) await p.keyboard.press('KeyP');
    await p.keyboard.down('KeyR'); await run(2.0); await p.keyboard.up('KeyR');
    const thr = await p.evaluate(() => __ty.input.c.throttle);
    await run(12.0);
    await p.keyboard.down('KeyS'); await run(2.5); await p.keyboard.up('KeyS');
    await run(8.5);
    const o = await p.evaluate(() => { const o = __ty.out(); return { t: o.t, y: o.y, x: o.x, agl: o.agl, ias: o.ias, pitch: o.pitch, crashed: __ty.fdm.s.crashed && __ty.fdm.s.crashed.text }; });
    // a key held for exactly 1 s
    await p.keyboard.down('KeyD'); await run(1.0); const ail = await p.evaluate(() => __ty.input.c.ail); await p.keyboard.up('KeyD'); await run(0.5);
    rows.push({ rate, thr, ...o, ail });
    info(`frame rate ${rate}`, `after ${o.t.toFixed(1)} s: ${(o.y * 3.281).toFixed(0)} ft down the runway, ${(o.agl * 3.281).toFixed(0)} ft up, ${o.ias.toFixed(1)} KIAS, pitch ${o.pitch.toFixed(1)}°; throttle after 2 s of R ${(thr * 100).toFixed(0)}%; aileron after 1 s of D ${(ail * 100).toFixed(0)}%`);
  }
  const ref = rows.find((r) => r.rate === 60), spread = (k) => Math.max(...rows.map((r) => Math.abs(r[k] - ref[k])));
  ok(rows.every((r) => !r.crashed && Math.abs(r.t - ref.t) < 0.02), 'frame rates: the same simulated time at 30, 60, 144 and uneven frames', rows.map((r) => `${r.rate}: ${r.t.toFixed(3)} s`).join(', '));
  ok(spread('thr') < 0.02 && spread('ail') < 0.03, 'frame rates: a key held for the same time moves the controls the same', `throttle spread ${(spread('thr') * 100).toFixed(1)}%, aileron spread ${(spread('ail') * 100).toFixed(1)}%`);
  ok(spread('ias') < 1.5 && spread('y') < 15 && spread('agl') < 3, 'frame rates: the same takeoff (speed, distance, height) at every rate', `largest differences from 60 fps: ${spread('ias').toFixed(2)} kt, ${(spread('y') * 3.281).toFixed(1)} ft along, ${(spread('agl') * 3.281).toFixed(1)} ft up`);
  ok(errs.length === 0, 'no page errors (frame rates)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- Stage 4: labels stay on their parts while the camera moves
// The walkaround's labels (one per check) are placed over the 3D airplane. Drag to walk around it and, after every drawn
// frame, compare each label with where its part is in the picture just drawn. First the old way (labels placed before the
// frame is drawn, with the previous frame's camera), then the page as built (placed after the drawing).
async function labels() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&m=main&seed=7&first=1', w: 1280, h: 800, dsf: DSF });
  await p.waitForSelector('#ovDisp:not([hidden])', { timeout: 400000 }); await p.click('#di-go');
  await p.waitForFunction(() => __ty.pre && __ty.pre.run && !__ty.pre.flying && !__ty.paused, null, { timeout: 300000, polling: 200 });
  const frame = async () => { const f0 = await p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0); await p.waitForFunction((f) => (+document.querySelector('#stage').dataset.frames || 0) >= f, f0 + 1, { timeout: 120000, polling: 30 }); };
  // measured in every drawn frame, right after the drawing: each visible label against its part in that picture
  await p.evaluate(() => { window.__lbl = { worst: 0, n: 0, frames: 0 }; window.__lblMeasure = () => { const L = window.__lbl; L.frames++; for (const el of document.querySelectorAll('#hots .hot')) { if (el.hidden || document.querySelector('#hots').hidden) continue; const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(el.style.transform); const q = __ty.pre.screenOf(el.dataset.id); if (!m || !q) continue; L.n = Math.max(L.n, 1); L.worst = Math.max(L.worst, Math.hypot(+m[1] - q.x, +m[2] - q.y)); } }; });
  const err = () => p.evaluate(() => ({ ...window.__lbl }));
  const box = await p.evaluate(() => { const r = document.querySelector('#stage canvas').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.6 }; });
  const sweep = async () => { await p.evaluate(() => { window.__lbl = { worst: 0, n: 0, frames: 0 }; }); await p.mouse.move(box.x, box.y); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(box.x + k * 45, box.y + (k % 2 ? 6 : -6), { steps: 3 }); await frame(); } await p.mouse.up(); for (let k = 0; k < 4; k++) await frame(); return err(); };
  await p.evaluate(() => __ty.S.onDrawn(() => window.__lblMeasure())); const before = await sweep();
  await p.evaluate(() => __ty.S.onDrawn(() => { __ty.pre.place(); window.__lblMeasure(); })); const after = await sweep();
  info('labels while walking around the airplane', `placed before drawing (the old way): up to ${before.worst.toFixed(1)} px off their parts over ${before.frames} frames; placed after drawing (now): up to ${after.worst.toFixed(1)} px over ${after.frames} frames`);
  ok(after.n >= 1 && after.frames >= 8 && after.worst < 1.5, 'labels stay on their parts while the camera moves (walkaround)', `worst ${after.worst.toFixed(2)} px over ${after.frames} drawn frames of dragging`);
  ok(errs.length === 0, 'no page errors (labels)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- touch, on a phone-sized screen
async function touch() {
  const { b, p, errs } = await open({ url: 'test-yourself/?lockstep=1&start=runway&touch=1', w: 390, h: 844, touch: true, dsf: DSF > 1 ? 3 : 1 });
  await p.waitForFunction(() => window.__ty && __ty.out().t != null, null, { timeout: 400000 });
  const vis = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }; return { pad: r('#tpad'), thr: r('#tthr'), btns: r('#tbtns'), hud: r('#hud'), W: innerWidth, H: innerHeight }; });
  ok(!!vis.pad && !!vis.thr && vis.pad.x >= 0 && vis.thr.x + vis.thr.w <= vis.W && vis.pad.y + vis.pad.h <= vis.H, 'touch: yoke pad, throttle and buttons are on screen', JSON.stringify({ pad: vis.pad, thr: vis.thr }));
  // real touch points through the browser (Chrome DevTools touch input): drag the throttle up, then the yoke pad back
  const cdp = await p.context().newCDPSession(p);
  const at = (b, fx, fy) => ({ x: b.x + b.w * fx, y: b.y + b.h * fy, id: 1 });
  const touchSeq = async (b, from, to) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(b, ...from)] }); for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(b, from[0] + (to[0] - from[0]) * k / 6, from[1] + (to[1] - from[1]) * k / 6)] }); };
  const lift = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touchSeq(vis.thr, [0.5, 0.95], [0.5, 0.03]); await lift();
  await touchSeq(vis.pad, [0.5, 0.5], [0.5, 0.92]);
  await p.evaluate(() => { __ty.S.st.noRender = true; __ty.advance(0.3); }); const c = await p.evaluate(() => ({ thr: __ty.input.c.throttle, elev: __ty.input.c.elev }));
  ok(c.thr > 0.9 && c.elev > 0.6, 'touch: throttle slider and yoke pad move the controls (real touch points)', `power ${(c.thr * 100).toFixed(0)}%, yoke back ${(c.elev * 100).toFixed(0)}%`);
  await lift(); await p.evaluate(() => __ty.advance(0.1)); const c2 = await p.evaluate(() => ({ elev: __ty.input.c.elev, thr: __ty.input.c.throttle }));
  ok(Math.abs(c2.elev) < 0.01 && c2.thr > 0.9, 'touch: lifting the finger centres the yoke and leaves the power set', `yoke ${(c2.elev * 100).toFixed(0)}%, power ${(c2.thr * 100).toFixed(0)}%`);
  await p.evaluate(() => { __ty.S.st.noRender = false; }); await p.waitForTimeout(3000);
  await p.screenshot({ path: path.join(OUT, 'ty-phone.png') });
  ok(errs.length === 0, 'no page errors (touch)', errs.slice(0, 3).join(' | '));
  await b.close();
}

// ---------------------------------------------------------------- the home page: Test Yourself sits beside Explore the Cessna
async function home() {
  for (const [w, h, name] of [[1280, 900, 'desktop'], [390, 844, 'phone']]) {
    const { b, p, errs } = await open({ url: '', w, h, touch: name === 'phone', dsf: DSF });
    await p.waitForSelector('.side-cards .ty-card', { timeout: 60000 });
    const r = await p.evaluate(() => { const bx = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cards = [...document.querySelectorAll('.side-cards a')].map((a) => ({ href: a.getAttribute('href'), title: a.querySelector('b').textContent, ...bx(a) }));
      const nav = [...document.querySelectorAll('.nav a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim(), vis: a.offsetParent !== null }));
      return { cards, nav, scrollW: document.documentElement.scrollWidth, W: innerWidth }; });
    const [c1, c2] = r.cards, navTy = r.nav.find((n) => n.href === 'test-yourself/'), navC = r.nav.findIndex((n) => n.href === 'walkaround/');
    ok(c1 && c2 && c1.title === 'Explore the Cessna' && c2.title === 'Test Yourself' && c2.href === 'test-yourself/', `home (${name}): Test Yourself card next to Explore the Cessna`, name === 'desktop' ? `side by side: ${c1.y === c2.y && c2.x > c1.x ? 'yes' : 'no'} (${JSON.stringify([c1, c2].map(({ x, y, w }) => ({ x, y, w })))})` : `stacked under it: ${c2.y > c1.y ? 'yes' : 'no'}`);
    if (name === 'desktop') ok(c1.y === c2.y && c2.x > c1.x, 'home (desktop): the two cards share a row');
    ok(navTy && navTy.vis && r.nav.indexOf(navTy) === navC + 1, `top bar (${name}): Test Yourself link right after Explore the Cessna`, r.nav.map((n) => n.text).join(' | '));
    ok(r.scrollW <= r.W, `home (${name}): nothing sticks out sideways`, `page ${r.scrollW} px wide in a ${r.W} px window`);
    await p.evaluate(() => document.querySelector('.side-cards').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, `ty-home-${name}.png`) });
    await p.click('.side-cards .ty-card'); await p.waitForFunction(() => window.__ty, null, { timeout: 400000 });
    ok(/test-yourself\/$/.test(new URL(p.url()).pathname), `home (${name}): the card opens Test Yourself`, p.url());
    ok(errs.length === 0, `no page errors (home, ${name})`, errs.slice(0, 3).join(' | '));
    await b.close();
  }
}

// ---------------------------------------------------------------- the page as a visitor opens it: no test switches in the address
// (every other test starts with ?start=..., which skips the start screen; a grey screen on Dec 10 came from that gap)
async function boot() {
  const frames = (p) => p.evaluate(() => +document.querySelector('#stage').dataset.frames || 0);
  const grows = async (p, n = 3) => { const f0 = await frames(p); await p.waitForFunction((f0) => (+document.querySelector('#stage').dataset.frames || 0) >= f0 + 3, f0, { timeout: 120000 }).catch(() => {}); return (await frames(p)) - f0; };
  const { b, p, errs } = await open({ url: 'test-yourself/', w: 1280, h: 800 });
  await p.waitForFunction(() => window.__ty && !document.querySelector('#ovStart').hidden, null, { timeout: 400000 });
  const before = await grows(p);
  ok(before >= 3 && errs.length === 0, 'visitor: the page draws behind the start screen, no errors', `${before} new frames; ${errs.slice(0, 2).join(' | ')}`);
  await p.click('#go');
  await p.waitForSelector('#ovDisp:not([hidden])', { timeout: 60000 }).catch(() => {});
  const disp = await p.evaluate(() => ({ shown: !document.querySelector('#ovDisp').hidden, paused: __ty.paused, text: document.querySelector('#dispbody').innerText.slice(0, 120) }));
  if (E.SHOTS) await p.screenshot({ path: path.join(OUT, 'ty3-boot-dispatch.png') });
  ok(disp.shown && disp.paused, 'visitor: Start shows the dispatch sheet first (the flight waits)', JSON.stringify(disp));
  await p.click('#di-go');
  await p.waitForFunction(() => __ty.phase === 'walk' && __ty.S.st.view === 'shot', null, { timeout: 120000 }).catch(() => {});
  const st = await p.evaluate(() => ({ phase: __ty.phase, view: __ty.S.st.view })), after = await grows(p);
  if (E.SHOTS) await p.screenshot({ path: path.join(OUT, 'ty2-boot-walk.png') });
  ok(st.phase === 'walk' && st.view === 'shot' && after >= 3 && errs.length === 0, 'visitor: Start shows the airplane for the walkaround, and the picture keeps drawing', `${JSON.stringify(st)}, ${after} new frames; ${errs.slice(0, 2).join(' | ')}`);
  // someone who flew Stage 1 in this browser: old saved settings
  await p.evaluate(() => localStorage.setItem('aviation-academy-ty-v1', JSON.stringify({ settings: { wind: 'x10', start: 'ramp', sens: 1.2 }, landings: [{ fpm: 300 }] })));   // Stage 1 settings, then Stage 2 had the same shape
  await p.reload(); await p.waitForFunction(() => window.__ty && !document.querySelector('#ovStart').hidden, null, { timeout: 400000 });
  await p.click('#go'); await p.waitForSelector('#ovDisp:not([hidden])', { timeout: 60000 }).catch(() => {}); await p.click('#di-go').catch(() => {}); await p.waitForFunction(() => __ty.phase === 'walk' && __ty.S.st.view === 'shot', null, { timeout: 120000 }).catch(() => {});
  const st2 = await p.evaluate(() => ({ phase: __ty.phase, view: __ty.S.st.view })), after2 = await grows(p);
  ok(st2.phase === 'walk' && after2 >= 3 && errs.length === 0, 'visitor with Stage 1 settings saved: Start goes to the walkaround and draws', `${JSON.stringify(st2)}, ${after2} new frames; ${errs.slice(0, 2).join(' | ')}`);
  await b.close();
  // the cockpit running in real time (not stepped by the test)
  const r = await open({ url: 'test-yourself/?start=ramp', w: 1280, h: 800 });
  await r.p.waitForFunction(() => window.__ty && __ty.atc, null, { timeout: 400000 });
  const t0 = await r.p.evaluate(() => __ty.atc.st.t), g = await grows(r.p, 3); await r.p.waitForTimeout(4000); const t1 = await r.p.evaluate(() => __ty.atc.st.t);
  ok(g >= 3 && t1 > t0 + 0.5 && r.errs.length === 0, 'real time: the cockpit draws and the simulation and radio clock run with no test stepping', `${g} new frames, radio clock ${t0.toFixed(1)} to ${t1.toFixed(1)} s; ${r.errs.slice(0, 2).join(' | ')}`);
  await r.b.close();
}

(async () => {
  if (ONLY.includes('boot')) await boot();
  if (ONLY.includes('home')) await home();
  if (ONLY.includes('walk')) await walk();
  if (ONLY.includes('phone')) await phone();
  if (ONLY.includes('mission')) await mission();
  if (ONLY.includes('ui')) await ui();
  if (ONLY.includes('lap')) await lap();
  if (ONLY.includes('mouse')) await mouse();
  if (ONLY.includes('pad')) await pad();
  if (ONLY.includes('touch')) await touch();
  if (ONLY.includes('radioin')) await radioIn();
  if (ONLY.includes('fps')) await fps();
  if (ONLY.includes('labels')) await labels();
  const fail = res.filter((r) => r.startsWith('FAIL')).length;
  console.log(`\n${res.filter((r) => r.startsWith('PASS')).length} pass, ${fail} fail`);
  fs.writeFileSync(path.join(OUT, 'ty-results.json'), JSON.stringify({ res, meas }, null, 1));
  process.exitCode = fail ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
