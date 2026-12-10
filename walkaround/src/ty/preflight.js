// Test Yourself, Stage 2: the walkaround. You stand beside the parked Cessna; three to five inspection decisions are
// picked for this run from the 172S POH's preflight (Section 4, pp. 4-7 to 4-11). For each one you go to the part on the
// model, look at the evidence up close (hold the fuel sample up to the sky, wipe the dipstick and read it again, look at
// the tread and the sidewall...), and decide: carry on, fix it, or do not fly. A missed discrepancy is recorded, explained,
// and you can look again and correct it; finding an airplane unfit to fly and stopping is a success. Then you open the door,
// select Get in, and move into the left seat.
//
// POH lines used (Cessna 172S Information Manual, Revision 5, 19 July 2004, read again for this stage):
//   p. 4-7 Cabin: "Pitot Tube Cover -- REMOVE. Check for pitot blockage." "Control Wheel Lock -- REMOVE."
//   p. 4-8 Empennage: "Control Surfaces -- CHECK freedom of movement and security." "Trim Tab -- CHECK security."
//   p. 4-9 Right wing: "Main Wheel Tire -- CHECK for proper inflation and general condition (weather checks, tread depth
//   and wear, etc ...)." Fuel tank sump quick drain valves: "DRAIN at least a cupful of fuel (using sampler cup) from each
//   sump location to check for water, sediment, and proper fuel grade"; "If water is observed, take further samples until
//   clear"; WARNING: "IF, AFTER REPEATED SAMPLING, EVIDENCE OF CONTAMINATION STILL EXISTS, THE AIRPLANE SHOULD NOT BE FLOWN."
//   "Fuel Quantity -- CHECK VISUALLY for desired level."
//   p. 4-10 Nose: "Engine Oil Dipstick/Filler Cap -- CHECK oil level, then check dipstick/filler cap SECURE. Do not operate
//   with less than five quarts. Fill to eight quarts for extended flight."
//   p. 1-4: 100LL (blue) and 100 (green) are the approved fuel grades. p. 1-5: 56.0 gallons total, 53.0 usable.
//   14 CFR 91.151(a)(1): day VFR, enough fuel to the first point of intended landing and then 30 more minutes.
import * as THREE from 'three';
import { sampleSVG, dipstickSVG, tireSVG, tabSVG, pitotSVG, fuelSVG } from './evidence.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), D2R = Math.PI / 180;
const ease = (t) => t * t * (3 - 2 * t);

// ---------------------------------------------------------------- the checks
// res: ok (right first time) · missed (said it was fine when it was not) · over (stopped or fixed something that was fine)
//      neutral (allowed, not needed) · wrong (an action that does not fix it) · fix (the right fix) · stop (unfit to fly, and you stopped)
const NEED = 16;   // usable gallons this flight needs: 1.0 h at 10 gal/h + 30 min reserve + 1 gal start and taxi
export const ITEMS = {
  fuel: {
    title: 'Fuel quantity for this flight', where: 'Both wing tanks, from the fueling steps', part: ['Fuel_Cap_L'], cam: [1.1, 0.75, 0.15], anim: (np, on) => np.set('fuel_cap_L', on ? 1 : 0),
    poh: ['p. 4-9', '"Fuel Quantity -- CHECK VISUALLY for desired level."'],
    conds: { ok: { L: 24, R: 23 }, low: { L: 9, R: 8 } },
    facts: () => `<b>This flight:</b> three laps of the pattern, about 1.0 hour. The school plans 10 gallons an hour for pattern work and 1 gallon for start and taxi (the school's figures, not the POH's). Day VFR needs 30 more minutes after that (14 CFR 91.151). <b>Usable:</b> the POH gives 56.0 gallons total, 53.0 usable (p. 1-5): 1.5 gallons in each tank cannot be used.`,
    svg: (s) => fuelSVG({ L: s.L, R: s.R, dipped: s.dipped }),
    exams: [{ k: 'dipL', label: 'Dip the left tank', run: (s) => { s.dipped.L = true; } }, { k: 'dipR', label: 'Dip the right tank', run: (s) => { s.dipped.R = true; } }],
    ready: (s) => s.dipped.L && s.dipped.R,
    choices: [['go', 'Enough fuel: carry on'], ['fix', 'Order fuel before the flight'], ['stop', 'Cancel the flight']],
    decide(s, k) {
      const usable = s.L + s.R - 3, enough = usable >= NEED;
      if (enough) return k === 'go' ? { res: 'ok', fb: `${s.L + s.R} gallons in the tanks is ${usable} usable; this flight needs ${NEED}.`, done: true }
        : k === 'fix' ? { res: 'neutral', fb: `Not needed: ${usable} usable gallons against ${NEED} needed. More fuel is more weight, not a safety problem.`, done: true }
        : { res: 'over', fb: `There was enough: ${usable} usable gallons against ${NEED} needed.`, done: true };
      if (k === 'go') return { res: 'missed', fb: `${s.L + s.R} gallons in the tanks is only ${usable} usable (1.5 gallons per tank cannot be used). This flight needs ${NEED}: an hour at 10 gallons, 5 more for the 30-minute reserve, 1 for start and taxi.` };
      if (k === 'fix') { s.L = 24; s.R = 24; s.dipped = { L: false, R: false }; return { res: 'fix', fb: 'The fuel truck adds 15 gallons to each tank. Dip them again to see.', again: true }; }
      return { res: 'stop', fb: `${usable} usable gallons is not enough for the flight with a legal reserve.` };
    },
  },
  sample: {
    title: 'Fuel sample', where: 'Left wing sump drain, under the wing', part: ['Fuel_Quick_Drain_L_1'], cam: [1.6, -0.55, -1.2], fov: 30,
    poh: ['p. 4-9', '"DRAIN at least a cupful of fuel (using sampler cup) from each sump location to check for water, sediment, and proper fuel grade." "If water is observed, take further samples until clear."'],
    conds: { blue: { fuel: 'blue', water: 0 }, green: { fuel: 'green', water: 0 }, water: { fuel: 'blue', water: 1 }, jet: { fuel: 'jet', water: 0 } },
    facts: () => '100LL is dyed blue and 100 grade green: both are approved for this engine (POH p. 1-4). Water is heavier than fuel and sinks to the bottom of the cup.',
    svg: (s) => sampleSVG({ fuel: s.fuel, water: s.water, light: s.light }),
    exams: [{ k: 'light', label: 'Hold it up to the sky', run: (s) => { s.light = true; } }, { k: 'smell', label: 'Smell it', run: (s) => { s.smelled = true; } }],
    note: (s) => (s.smelled ? (s.fuel === 'jet' ? 'It smells oily, like kerosene or diesel.' : 'It smells like gasoline.') : ''),
    ready: (s) => s.light,
    choices: [['go', 'Good fuel: carry on'], ['fix', 'Drain more samples until clear'], ['stop', 'Do not fly: call maintenance']],
    decide(s, k) {
      if (s.fuel === 'jet') return k === 'stop' ? { res: 'stop', fb: 'Almost clear with a kerosene smell is not avgas. Jet fuel can destroy this engine. The tanks must be drained by maintenance.' }
        : k === 'fix' ? { res: 'wrong', fb: 'The next cup looks and smells the same: draining samples does not change the fuel in the tank.' }
        : { res: 'missed', fb: 'Look again: avgas is blue (100LL) or green (100). This is almost clear and smells of kerosene: jet fuel.' };
      if (s.water > 0) {
        if (k === 'go') return { res: 'missed', fb: 'There is water in the cup: a clear bead at the bottom, under the blue fuel, with a sharp line between them. Held against the sky it shows clearly.' };
        if (k === 'stop') return { res: 'stop', fb: 'A safe choice. The POH also lets you take more samples first: if the water clears, you may fly.' };
        s.drains = (s.drains || 0) + 1; s.water = s.drains >= 2 ? 0 : 0.45; s.light = false; s.smelled = false;
        return { res: 'fix', fb: `Another cupful${s.drains >= 2 ? ', and another' : ''}. Look at the new sample.`, again: true };
      }
      if (k === 'go') return { res: s.drains ? 'fix' : 'ok', fb: s.drains ? 'Clear now: no water at the bottom. The POH: "take further samples until clear".' : `Clean ${s.fuel === 'green' ? 'green 100 grade' : 'blue 100LL'} with no water or sediment.`, done: true };
      if (k === 'fix') return { res: 'neutral', fb: 'The next sample is clean as well.', done: true };
      return { res: 'over', fb: s.fuel === 'green' ? 'Green is 100 grade avgas, approved for this engine (POH p. 1-4). Nothing wrong.' : 'Clean blue 100LL: nothing wrong.', done: true };
    },
  },
  oil: {
    title: 'Engine oil', where: 'The oil door on top of the cowling', part: ['Oil_Door'], cam: [0.75, 0.65, -0.55], anim: (np, on, s) => { np.set('oil_door', on ? 1 : 0); np.set('dipstick', on && s && s.pulled ? 1 : 0); },
    poh: ['p. 4-10', '"Engine Oil Dipstick/Filler Cap -- CHECK oil level, then check dipstick/filler cap SECURE. Do not operate with less than five quarts. Fill to eight quarts for extended flight."'],
    conds: { ok: { qt: 7 }, full: { qt: 8 }, low: { qt: 4.5 } },
    facts: () => 'Today: a local flight in the traffic pattern, about an hour.',
    svg: (s) => (s.pulled ? dipstickSVG({ qt: s.qt, wiped: s.wiped }) : '<div class="evwait">Open the oil door and pull the dipstick.</div>'),
    exams: [{ k: 'pull', label: 'Pull the dipstick', run: (s) => { s.pulled = true; } }, { k: 'wipe', label: 'Wipe it, push it in, pull it again', run: (s) => { if (s.pulled) s.wiped = true; } }],
    ready: (s) => s.wiped,
    choices: [['go', 'Oil is fine: carry on'], ['fix', 'Add oil before the flight'], ['stop', 'Do not fly: call maintenance']],
    decide(s, k) {
      if (s.qt < 5) return k === 'go' ? { res: 'missed', fb: `Look at the clean reading: about ${s.qt} quarts, below the POH minimum of five.` }
        : k === 'fix' ? (s.qt = 6.5, s.wiped = false, { res: 'fix', fb: 'Line service adds two quarts. Check it again with a clean dipstick.', again: true })
        : { res: 'stop', fb: 'Safe. Low oil you can see is usually fixed by adding oil: unless it was full yesterday, which would mean a leak.' };
      if (k === 'go') return { res: s.added ? 'fix' : 'ok', fb: `${s.qt} quarts: above the 5-quart minimum. Dipstick back in and secure, oil door closed.`, done: true };
      if (k === 'fix') return { res: 'neutral', fb: 'Topping up toward eight is fine, but not needed for a local flight.', done: true };
      return { res: 'over', fb: `${s.qt} quarts is above the minimum of five: nothing wrong.`, done: true };
    },
  },
  tire: {
    title: 'Right main tire', where: 'Right main wheel', part: ['Main_Tire_R'], cam: [1.15, 0.55, 1.25],
    poh: ['p. 4-9', '"Main Wheel Tire -- CHECK for proper inflation and general condition (weather checks, tread depth and wear, etc ...)."'],
    conds: { ok: { c: 'ok' }, low: { c: 'low' }, cord: { c: 'cord' } },
    facts: () => '',
    svg: (s) => tireSVG({ cond: s.c, view: s.view || 'tread' }),
    exams: [{ k: 'tread', label: 'Look at the tread', run: (s) => { s.view = 'tread'; s.seenT = true; } }, { k: 'side', label: 'Look from the side', run: (s) => { s.view = 'side'; s.seenS = true; } }],
    ready: (s) => s.seenT && s.seenS,
    choices: [['go', 'Tire is fine: carry on'], ['fix', 'Have it inflated before the flight'], ['stop', 'Do not fly: the tire needs replacing']],
    decide(s, k) {
      if (s.c === 'cord') return k === 'stop' ? { res: 'stop', fb: 'Cord showing through the tread means the tire must be replaced before flight.' }
        : k === 'fix' ? { res: 'wrong', fb: 'Air does not fix a tire worn through to the cord: it must be replaced.' }
        : { res: 'missed', fb: 'Look at the tread again: the rubber is worn through and the cloth cord shows.' };
      if (s.c === 'low') return k === 'go' ? { res: 'missed', fb: 'Look from the side: the bottom of the tire bulges. It is under-inflated.' }
        : k === 'fix' ? (s.c = 'ok', { res: 'fix', fb: 'Line service inflates it to the placard pressure. Look again.', again: true })
        : { res: 'stop', fb: 'Safe: and usually air fixes it. If it goes flat again, it is a maintenance item.' };
      if (k === 'go') return { res: s.fixed ? 'fix' : 'ok', fb: 'Good tread, and it sits round on the ramp.', done: true };
      if (k === 'fix') return { res: 'neutral', fb: 'Its pressure was fine.', done: true };
      return { res: 'over', fb: 'Nothing wrong with this tire.', done: true };
    },
  },
  controls: {
    title: 'Elevator and trim tab', where: 'The tail', part: ['Elevator_R', 'Elevator_Trim_Tab'], cam: [-1.6, 0.55, 1.35],
    poh: ['p. 4-7 and 4-8', '"Control Wheel Lock -- REMOVE." "Control Surfaces -- CHECK freedom of movement and security." "Trim Tab -- CHECK security."'],
    conds: { ok: { c: 'ok' }, lock: { c: 'lock' }, loose: { c: 'loose' } },
    facts: () => '',
    svg: (s) => tabSVG({ cond: s.c === 'loose' ? 'loose' : 'ok', wiggle: s.wiggled }),
    exams: [{ k: 'move', label: 'Move the elevator up and down', run: (s) => { s.moved = true; } }, { k: 'wiggle', label: 'Wiggle the trim tab', run: (s) => { s.wiggled = true; } }],
    note: (s) => (s.moved ? (s.c === 'lock' ? 'The elevator will not move: something is holding it.' : 'The elevator moves freely all the way up and down.') : ''),
    ready: (s) => s.moved && s.wiggled,
    choices: [['go', 'Free and secure: carry on'], ['fix', 'Remove the control lock in the cabin'], ['stop', 'Do not fly: call maintenance']],
    decide(s, k) {
      if (s.c === 'lock') return k === 'fix' ? (s.c = 'ok', s.moved = false, s.unlocked = true, { res: 'fix', fb: 'You take the control lock out of the yoke and stow it. Move the elevator again.', again: true })
        : k === 'stop' ? { res: 'stop', fb: 'Safe, but the cause is simple: the control wheel lock is still in. The POH says to remove it.' }
        : { res: 'missed', fb: 'The elevator would not move. The control wheel lock is still in the yoke: you can see its red flag through the windshield.' };
      if (s.c === 'loose') return k === 'stop' ? { res: 'stop', fb: 'A trim tab with play and no cotter pin can flutter. It is a maintenance item, not something to fly with.' }
        : k === 'fix' ? { res: 'wrong', fb: 'There is no lock: the problem is the tab itself (play, no cotter pin).' }
        : { res: 'missed', fb: 'Wiggle the tab again: it moves by hand, the cotter pin is missing and the nut has backed off.' };
      if (k === 'go') return { res: s.unlocked ? 'fix' : 'ok', fb: 'Free all the way, and the tab is firm with its cotter pin in place.', done: true };
      if (k === 'fix') return { res: 'neutral', fb: 'There was no lock in.', done: true };
      return { res: 'over', fb: 'Nothing wrong here.', done: true };
    },
  },
  pitot: {
    title: 'Pitot tube', where: 'Under the left wing', part: ['Pitot_Tube'], cam: [1.7, -0.4, -0.8], fov: 40,
    poh: ['p. 4-7', '"Pitot Tube Cover -- REMOVE. Check for pitot blockage."'],
    conds: { cover: { cover: true, blocked: false }, ok: { cover: false, blocked: false }, blocked: { cover: false, blocked: true } },
    facts: () => 'The pitot tube feeds the airspeed indicator.',
    svg: (s) => pitotSVG({ cover: s.cover, blocked: s.blocked }),
    exams: [{ k: 'look', label: 'Look at it closely', run: (s) => { s.looked = true; } }],
    ready: (s) => s.looked,
    choices: [['go', 'Clear: carry on'], ['fix', 'Remove the cover and check the opening'], ['stop', 'Do not fly: call maintenance']],
    decide(s, k) {
      if (s.cover) return k === 'fix' ? (s.cover = false, s.looked = false, s.removed = true, { res: 'fix', fb: 'Cover off and stowed in the airplane. Now look into the opening.', again: true })
        : k === 'stop' ? { res: 'over', fb: 'A cover is not a reason to cancel: take it off, stow it, and check the opening.' }
        : { res: 'missed', fb: 'The red cover is still on the pitot tube. With it on, the airspeed indicator shows nothing on the takeoff roll.' };
      if (s.blocked) return k === 'stop' ? { res: 'stop', fb: 'Something is built in the opening. The airspeed indicator would not work; maintenance clears it.' }
        : k === 'fix' ? { res: 'wrong', fb: 'There is no cover: the opening itself is blocked.' }
        : { res: 'missed', fb: 'Look into the opening: dried mud, a wasp nest. The airspeed indicator would not work.' };
      if (k === 'go') return { res: s.removed ? 'fix' : 'ok', fb: 'Clear opening, no cover.', done: true };
      if (k === 'fix') return { res: 'neutral', fb: 'There was no cover on it.', done: true };
      return { res: 'over', fb: 'The opening is clear: nothing wrong.', done: true };
    },
  },
};
export const ORDER = ['pitot', 'controls', 'tire', 'sample', 'fuel', 'oil'];   // roughly the POH's walk: cabin, tail, right wing, nose... the left wing

// a run: which checks, in what condition. The first run is set (two problems you can fix); later runs are random.
export function makeRun(seed, first) {
  if (first) return { seed, items: [['pitot', 'cover'], ['controls', 'ok'], ['tire', 'ok'], ['sample', 'water'], ['oil', 'ok']] };
  const rnd = mulberry(seed);
  const pick = ORDER.slice().sort(() => rnd() - 0.5).slice(0, 3 + Math.floor(rnd() * 3));
  const faults = 1 + (rnd() < 0.45 ? 1 : 0); const bad = new Set(pick.slice().sort(() => rnd() - 0.5).slice(0, faults));
  const okCond = { fuel: 'ok', sample: rnd() < 0.25 ? 'green' : 'blue', oil: rnd() < 0.5 ? 'ok' : 'full', tire: 'ok', controls: 'ok', pitot: rnd() < 0.5 ? 'ok' : 'cover' };
  const badCond = { fuel: ['low'], sample: ['water', 'water', 'jet'], oil: ['low'], tire: ['low', 'cord'], controls: ['lock', 'loose'], pitot: ['cover', 'blocked'] };
  const items = ORDER.filter((id) => pick.includes(id)).map((id) => [id, bad.has(id) ? badCond[id][Math.floor(rnd() * badCond[id].length)] : okCond[id]]);
  return { seed, items };
}

// ---------------------------------------------------------------- the walkaround on the page
export function createPreflight({ S, np, sys, toast, onBoard, onEvent }) {
  const panel = $('#insp'), list = $('#prelist'), hots = $('#hots'), ring = $('#ring');
  let run = null, open = null, active = false, orbit = { az: -55, el: 9, dist: 10.5 }, cam = null, fly = null, drag = null, boarded = false;
  const C = new THREE.Vector3(-3.1, 1.15, 0);           // the middle of the airplane, in its own frame (x forward, y up, z right)
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const toW = (v) => S.craft.localToWorld(v.clone());
  const enz = (v) => [v.x, -v.z, v.y];                    // three.js world -> the scene's (east, north, up)
  let centres = {};

  // ---- props the model was built without: the red pitot cover with its streamer, the control lock in the yoke
  const red = new THREE.MeshStandardMaterial({ color: '#c8231a', roughness: 0.6 });
  const cover = new THREE.Group(), lock = new THREE.Group();
  { const pb = np.partBox('Pitot_Tube'), c = S.craft.worldToLocal(pb.getCenter(new THREE.Vector3())), size = pb.getSize(new THREE.Vector3());
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 16).rotateZ(Math.PI / 2), red); sl.position.set(c.x + Math.max(0.05, size.x * 0.25), c.y, c.z);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#d62a1f', side: THREE.DoubleSide })); st.position.set(c.x + 0.12, c.y - 0.24, c.z); st.rotation.z = 0.18;
    cover.add(sl, st); }
  { const wb = np.partBox('Control_Wheel_L'), c = S.craft.worldToLocal(wb.getCenter(new THREE.Vector3()));
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.22), new THREE.MeshStandardMaterial({ color: '#b9c0c6', metalness: 0.6, roughness: 0.4 })); bar.position.set(c.x + 0.03, c.y - 0.06, c.z);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.09, 0.16), red); flag.position.set(c.x + 0.05, c.y - 0.13, c.z);
    lock.add(bar, flag); }
  for (const g of [cover, lock]) { g.traverse((o) => o.layers.set(1)); g.visible = false; S.craft.add(g); }

  // ---- camera: orbit around the airplane, fly to a part, or follow the path into the seat
  function orbitPose() {
    const az = orbit.az * D2R, el = orbit.el * D2R, r = orbit.dist;
    const p = new THREE.Vector3(C.x + r * Math.cos(el) * Math.cos(az), Math.max(0.6, C.y + r * Math.sin(el) + 0.45), C.z + r * Math.cos(el) * Math.sin(az));
    return { p: toW(p), t: toW(C) };
  }
  function itemPose(id) {
    const it = ITEMS[id], c = centres[id]; const o = it.cam;
    return { p: toW(new THREE.Vector3(c.x + o[0], c.y + o[1], c.z + o[2])), t: toW(c) };
  }
  function goTo(pose, sec = 1.3, then) { fly = { from: { p: cam.p.clone(), t: cam.t.clone() }, to: pose, t: 0, sec, then }; }
  function update(dt) {
    if (!active) return;
    if (fly) {
      fly.t += dt / fly.sec; const k = ease(Math.min(1, fly.t));
      if (fly.path) { fly.path.p.getPoint(k, cam.p); fly.path.t.getPoint(k, cam.t); }
      else { cam.p.lerpVectors(fly.from.p, fly.to.p, k); cam.t.lerpVectors(fly.from.t, fly.to.t, k); }
      if (fly.t >= 1) { const f = fly; fly = null; if (f.then) f.then(); if (!active) return; }   // in the seat now: the page owns the camera
    } else if (!open && !boarded) { const o = orbitPose(); cam.p.lerp(o.p, Math.min(1, dt * 6)); cam.t.lerp(o.t, Math.min(1, dt * 6)); }
    S.setView('shot', { p: enz(cam.p), t: enz(cam.t), hfov: open ? ITEMS[open].fov || 50 : 62 });
    // the wiggle and the elevator going up and down while you check them
    if (open === 'controls') { const s = state('controls'); const T = performance.now() / 1000; np.T.yoke_pitch = s.c !== 'lock' && s.moving > 0 ? Math.sin(T * 2.6) * 0.9 : 0; if (s.moving > 0) s.moving -= dt; np.T.trim = s.c === 'loose' && s.wigT > 0 ? 0.15 + Math.sin(T * 30) * 0.12 : 0.15; if (s.wigT > 0) s.wigT -= dt; }
    placeHots();
  }
  // hotspots on the model: a label for each check you have not finished, and the door
  function placeHots() {
    if (!hots) return;
    const W = S.renderer.domElement.clientWidth, H = S.renderer.domElement.clientHeight, show = active && !open && !fly && !boarded;
    // while a check is open, a ring marks the part being looked at
    if (ring) { const on = active && open && !fly && centres[open]; ring.hidden = !on; if (on) { const v = toW(centres[open]).project(S.cam); ring.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px) translate(-50%, -50%)`; } }
    hots.hidden = !show; if (!show) return;
    for (const el of hots.children) {
      const id = el.dataset.id, c = id === 'door' ? centres.door : centres[id]; if (!c) continue;
      tmp.copy(toW(c)); const v = tmp.clone().project(S.cam);
      // only parts on the side of the airplane you are looking at
      tmp2.copy(S.cam.position).sub(toW(C)); const side = toW(c).sub(toW(C)); const facing = side.y > 0.9 || tmp2.dot(side) > -0.5;
      const on = v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.92 && facing;
      el.hidden = !on; if (on) el.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px) translate(-50%, -120%)`;
    }
  }
  // drag to walk around the airplane, wheel or pinch to step closer
  const cv = S.renderer.domElement, pts = new Map();
  cv.addEventListener('pointerdown', (e) => { if (!active || open || boarded) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { az: orbit.az, el: orbit.el, x: e.clientX, y: e.clientY, d: orbit.dist, pinch: pts.size === 2 ? pinchLen() : 0 }; });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || !pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && drag.pinch) { orbit.dist = clamp(drag.d * drag.pinch / Math.max(20, pinchLen()), 5.5, 19); return; }
    orbit.az = drag.az + (e.clientX - drag.x) * 0.35; orbit.el = clamp(drag.el + (e.clientY - drag.y) * 0.2, 1, 60);
  });
  const up = (e) => { pts.delete(e.pointerId); if (!pts.size) drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { if (!active || open || boarded) return; orbit.dist = clamp(orbit.dist * (e.deltaY > 0 ? 1.1 : 0.9), 5.5, 19); }, { passive: true });
  const pinchLen = () => { const [a, b] = [...pts.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  window.addEventListener('keydown', (e) => {
    if (!active || boarded || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (open && e.code === 'Escape') { e.stopPropagation(); close(); return; }
    if (open) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') orbit.az += 12; else if (e.code === 'ArrowRight' || e.code === 'KeyD') orbit.az -= 12;
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') orbit.dist = clamp(orbit.dist * 0.88, 5.5, 19); else if (e.code === 'ArrowDown' || e.code === 'KeyS') orbit.dist = clamp(orbit.dist * 1.12, 5.5, 19);
  }, true);

  // ---- a run
  const state = (id) => run.state[id];
  function begin(r) {
    run = { ...r, state: {}, rec: {}, stopped: null, t0: performance.now() };
    for (const [id, cond] of r.items) { run.state[id] = { cond, ...JSON.parse(JSON.stringify(ITEMS[id].conds[cond])), dipped: { L: false, R: false } }; run.rec[id] = { id, cond, first: null, tries: [], done: false, examined: [] }; }
    sys.k.fuelL = run.state.fuel ? run.state.fuel.L : 24; sys.k.fuelR = run.state.fuel ? run.state.fuel.R : 23; sys.k.oilQt = run.state.oil ? run.state.oil.qt : 7;
    cover.visible = !!(run.state.pitot && run.state.pitot.cover); lock.visible = !!(run.state.controls && run.state.controls.c === 'lock');
    // where each part is, in the airplane's own frame
    centres = {}; for (const id of Object.keys(ITEMS)) centres[id] = S.craft.worldToLocal(np.partBox(ITEMS[id].part).getCenter(new THREE.Vector3()));
    centres.door = S.craft.worldToLocal(np.partBox('Door_Handle_Outer_L').getCenter(new THREE.Vector3()));
    active = true; boarded = false; open = null; orbit = { az: -55, el: 9, dist: 10.5 }; const o = orbitPose(); cam = { p: o.p.clone(), t: o.t.clone() };
    np.set('door_L', 0); np.set('fuel_cap_L', 0); np.set('oil_door', 0); np.set('dipstick', 0);
    hots.innerHTML = run.items.map(([id]) => `<button class="hot" data-id="${id}">${esc(ITEMS[id].title)}</button>`).join('') + '<button class="hot door" data-id="door">Door</button>';
    hots.querySelectorAll('button').forEach((b) => (b.onclick = () => (b.dataset.id === 'door' ? door() : openItem(b.dataset.id))));
    panel.hidden = true; drawList();
  }
  function drawList() {
    const n = run.items.length, done = run.items.filter(([id]) => run.rec[id].done).length;
    const mark = (r) => (!r.done ? '<i class="st todo">○</i>' : r.first === 'missed' ? '<i class="st miss">!</i>' : '<i class="st ok">✓</i>');
    list.innerHTML = `<p class="sub">${n} checks for this airplane, from the POH. Click one (or its label on the airplane), look closely, then decide. Drag to walk around.</p>
      <ol class="checks">${run.items.map(([id]) => { const r = run.rec[id]; return `<li><button data-id="${id}" class="${r.done ? 'done' : ''}">${mark(r)}<b>${esc(ITEMS[id].title)}</b><span>${esc(r.done ? summary(r) : ITEMS[id].where)}</span></button></li>`; }).join('')}</ol>
      <div class="btns"><button id="pdoor" class="${done === n ? 'primary' : ''}">${np.T.door_L > 0.5 ? 'Get in' : 'Open the door'}</button><span class="sub">${done} of ${n} done</span></div>`;
    list.querySelectorAll('ol button').forEach((b) => (b.onclick = () => openItem(b.dataset.id)));
    $('#pdoor').onclick = () => door();
  }
  const summary = (r) => ({ ok: 'Fine', fix: 'Found and fixed', stop: 'Unfit: you stopped', neutral: 'Fine', over: 'Fine (nothing was wrong)', missed: 'Missed at first, then corrected', wrong: 'Corrected' }[r.first === 'missed' || r.first === 'wrong' ? r.first : r.last] || 'Done');

  // ---- one check: go to the part, examine, decide
  function openItem(id) {
    if (!run || fly || boarded) return; const it = ITEMS[id];
    if (open && open !== id) close(true);
    open = id; const s = state(id); if (it.anim) it.anim(np, true, s);
    goTo(itemPose(id), 1.3); drawItem(); panel.hidden = false;
    onEvent && onEvent('open', id);
  }
  function close(quiet) {
    if (!open) return; const it = ITEMS[open]; if (it.anim) it.anim(np, false); if (open === 'controls') { np.T.yoke_pitch = 0; np.T.trim = 0.15; }
    open = null; panel.hidden = true; if (!quiet) goTo(orbitPose(), 1.1); drawList();
  }
  function drawItem(fb) {
    const id = open, it = ITEMS[id], s = state(id), r = run.rec[id];
    const note = it.note ? it.note(s) : '';
    const decided = r.done || run.stopped === id;
    panel.innerHTML = `<div class="ih"><h2>${esc(it.title)}</h2><button class="x" id="iclose" aria-label="Back to the airplane">✕</button></div>
      <p class="where">${esc(it.where)}</p>
      <p class="poh"><b>POH ${it.poh[0]}:</b> ${esc(it.poh[1])}</p>
      <div class="ev">${it.svg(s)}</div>
      <div class="exam">${it.exams.map((x) => `<button data-x="${x.k}">${esc(x.label)}</button>`).join('')}</div>
      ${note ? `<p class="note2">${esc(note)}</p>` : ''}${it.facts(s) ? `<p class="facts">${it.facts(s)}</p>` : ''}
      <div class="dec" ${decided ? 'hidden' : ''}>${it.ready(s) ? '' : '<p class="sub">Look at the evidence first.</p>'}${it.choices.map(([k, l]) => `<button data-k="${k}" ${it.ready(s) ? '' : 'disabled'}>${esc(l)}</button>`).join('')}</div>
      <div class="ifb">${fb || ''}</div>
      <div class="btns"><button id="iback" class="${decided ? 'primary' : ''}">Back to the airplane</button></div>`;
    panel.querySelectorAll('.exam button').forEach((b) => (b.onclick = () => examine(b.dataset.x)));
    panel.querySelectorAll('.dec button').forEach((b) => (b.onclick = () => decide(b.dataset.k)));
    $('#iclose').onclick = () => close(); $('#iback').onclick = () => close();
  }
  function examine(k) {
    const id = open, it = ITEMS[id], s = state(id), x = it.exams.find((e) => e.k === k); if (!x) return;
    x.run(s); run.rec[id].examined.push(k);
    if (id === 'oil') it.anim(np, true, s);
    if (id === 'controls' && k === 'move') s.moving = 3.2; if (id === 'controls' && k === 'wiggle') s.wigT = 1.6;
    drawItem();
  }
  function decide(k) {
    const id = open, it = ITEMS[id], s = state(id), r = run.rec[id];
    const out = it.decide(s, k); r.tries.push({ k, res: out.res, t: Math.round((performance.now() - run.t0) / 1000) });
    if (r.first == null) r.first = out.res; r.last = out.res;
    if (id === 'pitot') cover.visible = !!s.cover; if (id === 'controls') lock.visible = s.c === 'lock';
    if (id === 'fuel') { sys.k.fuelL = s.L; sys.k.fuelR = s.R; } if (id === 'oil') { sys.k.oilQt = s.qt; if (out.res === 'fix') s.added = true; }
    if (id === 'tire' && out.res === 'fix') s.fixed = true;
    const cls = { ok: 'good', fix: 'good', stop: 'good', neutral: 'mid', over: 'mid', missed: 'bad', wrong: 'bad' }[out.res];
    const head = { ok: 'Correct.', fix: out.again ? 'Good: that fixes it.' : 'Fixed.', stop: 'Good decision: this airplane should not fly like this.', neutral: 'Allowed.', over: 'Nothing was wrong.', missed: 'Missed: recorded.', wrong: 'That does not fix it: recorded.' }[out.res];
    let fb = `<p class="${cls}"><b>${head}</b> ${esc(out.fb)}</p>`;
    if (out.res === 'missed' || out.res === 'wrong') fb += '<p class="sub">Look again and decide again: the first answer stays in your record, and the correction counts too.</p>';
    if (out.done) { r.done = true; }
    if (out.res === 'stop') { run.stopped = id; fb += `<div class="btns"><button class="primary" id="ifixed">Maintenance fixed it: carry on</button><button id="inew">New airplane: start a new walkaround</button></div>`; }
    onEvent && onEvent('decide', { id, k, res: out.res });
    drawItem(fb);
    if (out.res === 'stop') {
      $('#ifixed').onclick = () => { const okc = Object.keys(it.conds)[0] === 'cover' ? 'ok' : Object.keys(it.conds).find((c) => ['ok', 'blue'].includes(c)) || Object.keys(it.conds)[0]; Object.assign(s, JSON.parse(JSON.stringify(it.conds[okc]))); r.done = true; r.fixedByMx = true; run.stopped = null; cover.visible = !!(id === 'pitot' && s.cover); lock.visible = id === 'controls' && s.c === 'lock'; if (id === 'fuel') { sys.k.fuelL = s.L; sys.k.fuelR = s.R; } if (id === 'oil') sys.k.oilQt = s.qt; drawItem('<p class="good"><b>Signed off.</b> Maintenance has fixed it and made the logbook entry. Carry on with the walkaround.</p>'); };
      $('#inew').onclick = () => { close(true); onEvent && onEvent('new'); };
    }
  }
  // ---- the door, and getting in
  function door() {
    if (!run || boarded || fly) return;
    if (open) close(true);
    if (np.T.door_L < 0.5) { np.set('door_L', 1); goTo(pose(new THREE.Vector3(-2.2, 1.7, -2.6), new THREE.Vector3(-2.4, 1.3, -0.4)), 1.2, () => { drawList(); }); orbit.az = -95; orbit.dist = 6.5; orbit.el = 6; return; }
    const left = run.items.filter(([id]) => !run.rec[id].done).map(([id]) => ITEMS[id].title);
    if (left.length && !confirm2(left)) return;
    getIn();
  }
  let pendingGetIn = false;
  function confirm2(left) {
    if (pendingGetIn) { pendingGetIn = false; return true; }
    pendingGetIn = true; toast(`Not checked yet: ${left.join(', ')}. Press Get in again to board anyway (it is recorded as not checked).`, 'bad', 6000);
    setTimeout(() => { pendingGetIn = false; }, 6000); return false;
  }
  const pose = (p, t) => ({ p: toW(p), t: toW(t) });
  function getIn() {
    boarded = true; panel.hidden = true; hots.hidden = true;
    for (const [id] of run.items) if (!run.rec[id].done) { run.rec[id].skipped = true; if (run.rec[id].first == null) run.rec[id].first = isFault(id) ? 'missed' : 'skipped'; }
    np.set('door_L', 1);
    // the climb in (as on the Explore the Cessna page): beside the open door, lean in, turn to the panel, down into the seat
    const EYE = S.EYE, P = [cam.p.clone(), toW(new THREE.Vector3(-2.35, 1.7, -2.3)), toW(new THREE.Vector3(-2.5, 1.72, -1.25)), toW(new THREE.Vector3(-2.58, 1.8, -0.62)), toW(EYE.clone())];
    const T = [cam.t.clone(), toW(new THREE.Vector3(-2.3, 1.35, -0.3)), toW(new THREE.Vector3(-2.0, 1.3, -0.25)), toW(new THREE.Vector3(-0.8, 1.55, -0.35)), toW(EYE.clone().add(new THREE.Vector3(5, -0.35, 0)))];
    fly = { path: { p: new THREE.CatmullRomCurve3(P, false, 'centripetal'), t: new THREE.CatmullRomCurve3(T, false, 'centripetal') }, t: 0, sec: 3.4, then: () => {
      active = false; np.set('door_L', 0); onBoard && onBoard(results());
    } };
  }
  const isFault = (id) => !['ok', 'blue', 'green', 'full'].includes(run.rec[id].cond) && !(id === 'pitot' && run.rec[id].cond === 'ok');
  function results() { return { seed: run.seed, items: run.items.map(([id]) => ({ ...run.rec[id], title: ITEMS[id].title, fault: isFault(id) })), lockIn: lock.visible, coverOn: cover.visible }; }
  // leave the walkaround without getting in (another start was chosen)
  function stop() { if (open) close(true); active = false; fly = null; drag = null; pts.clear(); panel.hidden = true; if (hots) hots.hidden = true; if (ring) ring.hidden = true; cover.visible = lock.visible = false; for (const k of ['door_L', 'fuel_cap_L', 'oil_door', 'dipstick']) np.set(k, 0); }
  // where a check's label belongs on the screen, with the camera as last drawn (for the label test)
  function screenOf(id) { const c = id === 'door' ? centres.door : centres[id]; if (!c) return null; const W = S.renderer.domElement.clientWidth, H = S.renderer.domElement.clientHeight, v = toW(c).project(S.cam); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; }
  return { begin, update, place: placeHots, screenOf, close, stop, results, get active() { return active; }, get open() { return open; }, get run() { return run; }, openItem, decide, examine, door, state: (id) => run && run.state[id], props: { cover, lock }, centres: () => centres, orbit, get flying() { return !!fly; } };
}

function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
