// Engine compartment of a Cessna 172S: Lycoming IO-360-L2A, 180 hp at 2700 rpm, four cylinders horizontally opposed,
// air cooled, fuel injected, wet sump. Layout follows the 172S information manual: fuel servo under the engine,
// flow divider on top, two magnetos and the vacuum pump on the rear accessory case, starter and belt-driven 60 A alternator
// at the front, oil filler and dipstick at the right rear, muffler with a heat shroud below the engine.
// Shapes are simplified but each part is where it really sits and is sized to match the engine (about 0.85 m wide).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { P, canvasTex, deg } from './util.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const rbox = (w, h, d, r, mat) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), mat));
const cyl = (r0, r1, len, mat, seg = 24) => sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg), mat));
function between(mesh, a, b) { mesh.position.copy(a).add(b).multiplyScalar(0.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return mesh; }
const rod = (a, b, r, mat, seg = 12) => between(sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg), mat)), a, b);
function pipe(points, r, mat, seg = 64, radial = 12) { return sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'centripetal'), seg, r, radial), mat)); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function braidTex() { return canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#9EA4A9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,44,48,.55)'; g.lineWidth = 3; for (let i = -64; i < 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }, { repeat: true }); }
function scatTex() { return canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#B4321F'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + 3, w, 1); } }, { repeat: true }); }

export function buildEngine() {
  const E = new THREE.Group(); E.name = 'Engine compartment';
  const parts = [];
  const add = (id, name, obj, what, check = '') => { obj.name = name; obj.userData.part = { id, name, what, check }; E.add(obj); parts.push({ id, name, obj, what, check }); return obj; };
  const grp = () => new THREE.Group();

  const M = {
    case: std('#8F969C', { roughness: 0.5, metalness: 0.45 }), cyl: std('#7E858B', { roughness: 0.55, metalness: 0.4 }),
    head: std('#9AA1A6', { roughness: 0.5, metalness: 0.45 }), black: std('#1D1F21', { roughness: 0.5, metalness: 0.2 }),
    steel: std('#B8BDC1', { roughness: 0.3, metalness: 0.95 }), stainless: std('#C9CBC8', { roughness: 0.28, metalness: 0.9 }),
    exhaust: std('#8A7462', { roughness: 0.6, metalness: 0.7 }), baffle: std('#B9BEC2', { roughness: 0.4, metalness: 0.75, side: THREE.DoubleSide }),
    seal: std('#9B3A22', { roughness: 0.85 }), braid: std('#FFFFFF', { roughness: 0.45, metalness: 0.7, map: braidTex() }),
    scat: std('#FFFFFF', { roughness: 0.8, map: scatTex() }), mount: std('#2B2E31', { roughness: 0.45, metalness: 0.5 }),
    rubber: std('#151515', { roughness: 0.9 }), filter: std('#23415E', { roughness: 0.35, metalness: 0.4 }), brass: std('#B08D45', { roughness: 0.35, metalness: 0.9 }),
    fuelLine: std('#2B5FA8', { roughness: 0.4 }), oilLine: std('#3A3A3A', { roughness: 0.6 }), battery: std('#2E2F31', { roughness: 0.7 }),
    firewall: std('#C3C7C9', { roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide }), white: std('#E8E8E4', { roughness: 0.5 }), copper: std('#B06A3B', { roughness: 0.35, metalness: 0.9 }),
  };
  const Y = 1.2; // crankshaft centreline

  // ---- crankcase ----
  const cc = grp();
  const body = rbox(0.62, 0.27, 0.32, 0.06, M.case); body.position.copy(P(0.71, Y + 0.01, 0)); cc.add(body);
  const nose = cyl(0.085, 0.07, 0.14, M.case); nose.rotation.z = Math.PI / 2; nose.position.copy(P(0.36, Y, 0)); cc.add(nose);
  // parting line and through-bolts
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.27, 0.004), M.black); seam.position.copy(P(0.71, Y + 0.01, 0)); cc.add(seam);
  for (let i = 0; i < 6; i++) for (const y of [Y + 0.12, Y - 0.1]) { const b = cyl(0.008, 0.008, 0.34, M.steel, 8); b.rotation.x = Math.PI / 2; b.position.copy(P(0.47 + i * 0.09, y, 0)); cc.add(b); }
  add('crankcase', 'Crankcase', cc, 'The two-piece aluminum case that holds the crankshaft and camshaft. The cylinders bolt to its sides and the propeller is driven straight off the front of the crankshaft (direct drive, no gearbox).', 'Look for oil leaks and cracks around the case seam and cylinder bases.');

  // ---- cylinders: right bank 1 and 3, left bank 2 and 4 (Lycoming numbering, number 1 is right front) ----
  const cylDefs = [{ n: 1, s: 0.53, side: 1 }, { n: 3, s: 0.83, side: 1 }, { n: 2, s: 0.61, side: -1 }, { n: 4, s: 0.91, side: -1 }];
  const finGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.0028, 40), headFinGeo = new RoundedBoxGeometry(0.17, 0.0035, 0.15, 1, 0.0015);
  const barrelFins = new THREE.InstancedMesh(finGeo, M.cyl, cylDefs.length * 18), headFins = new THREE.InstancedMesh(headFinGeo, M.head, cylDefs.length * 12);
  barrelFins.castShadow = headFins.castShadow = true; barrelFins.receiveShadow = headFins.receiveShadow = true;
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1);
  let bi = 0, hi = 0;
  const heads = {};
  for (const c of cylDefs) {
    const g = grp(), z0 = c.side * 0.16, z1 = c.side * 0.31, zc = P(c.s, Y, 0).x;
    const core = cyl(0.068, 0.068, 0.16, M.cyl, 32); core.rotation.x = Math.PI / 2; core.position.set(zc, Y, (z0 + z1) / 2); g.add(core);
    const base = cyl(0.09, 0.09, 0.02, M.case, 32); base.rotation.x = Math.PI / 2; base.position.set(zc, Y, c.side * 0.165); g.add(base);
    q.setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
    for (let i = 0; i < 18; i++) { mtx.compose(V(zc, Y, z0 + c.side * (0.012 + i * 0.0078)), q, one); barrelFins.setMatrixAt(bi++, mtx); }
    // head: a deep-finned aluminium block with the rocker box on top
    const hz = c.side * 0.37, headCore = rbox(0.16, 0.2, 0.12, 0.03, M.head); headCore.position.set(zc, Y, hz); g.add(headCore);
    for (let i = 0; i < 12; i++) { mtx.compose(V(zc, Y - 0.09 + i * 0.0165, hz), new THREE.Quaternion(), one); headFins.setMatrixAt(hi++, mtx); }
    const rocker = rbox(0.18, 0.045, 0.1, 0.018, M.head); rocker.position.set(zc, Y + 0.12, hz + c.side * 0.01); g.add(rocker);
    for (const dx of [-0.07, 0.07]) for (const dz of [-0.035, 0.035]) { const sc = cyl(0.005, 0.005, 0.01, M.steel, 8); sc.position.set(zc + dx, Y + 0.145, hz + c.side * 0.01 + dz); g.add(sc); }
    // pushrod tubes under the barrel
    for (const dx of [-0.035, 0.035]) g.add(rod(V(zc + dx, Y - 0.075, c.side * 0.17), V(zc + dx, Y - 0.085, c.side * 0.33), 0.009, M.steel));
    heads[c.n] = { x: zc, z: hz, side: c.side };
    add('cyl' + c.n, `Cylinder ${c.n}`, g, `One of four cylinders, ${c.side > 0 ? 'right' : 'left'} side. The steel barrel's thin fins and the deep fins on the aluminium head shed heat into the cooling air the baffles force past them. Numbering starts at the right front, so 1 and 3 are on the right, 2 and 4 on the left.`, 'Check for cracked or broken cooling fins, oil streaks, and exhaust stains around the head.');
  }
  const fins = grp(); fins.add(barrelFins, headFins);
  add('fins', 'Cylinder cooling fins', fins, 'Thin fins cast into the steel cylinder barrels and the aluminium heads. They multiply the surface area so the air forced down by the baffles can carry heat away. An air-cooled engine depends on them.', 'Look for cracked or missing fins, especially on the heads.');

  // ---- spark plugs (two per cylinder) and the ignition harness ----
  const ign = grp();
  const magPos = { L: V(P(1.2, 0, 0).x, Y + 0.08, -0.085), R: V(P(1.2, 0, 0).x, Y + 0.08, 0.085) };
  for (const [n, h] of Object.entries(heads)) {
    for (const top of [true, false]) {
      const plug = grp(), py = top ? Y + 0.085 : Y - 0.085, pz = h.z + h.side * 0.04;
      const insul = cyl(0.009, 0.009, 0.035, M.white, 12); plug.add(insul); const hex = cyl(0.012, 0.012, 0.012, M.steel, 6); hex.position.y = -0.02; plug.add(hex);
      const boot = cyl(0.011, 0.011, 0.025, M.black, 12); boot.position.y = 0.028; plug.add(boot);
      plug.position.set(h.x + 0.05, py, pz); plug.rotation.z = top ? 0 : Math.PI; ign.add(plug);
      // left magneto fires upper left and lower right plugs; right magneto fires lower left and upper right
      const mag = (h.side < 0) === top ? magPos.L : magPos.R;
      const start = V(h.x + 0.05, py + (top ? 0.045 : -0.045), pz);
      ign.add(pipe([start, start.clone().add(V(0, top ? 0.05 : -0.04, 0)), V((start.x + mag.x) / 2, top ? Y + 0.17 : Y - 0.02, (pz + mag.z) / 2 * 0.8), mag.clone().add(V(0.03, 0.04, 0))], 0.0055, M.braid, 48, 8));
    }
  }
  add('harness', 'Spark plugs and ignition harness', ign, 'Eight spark plugs, two in every cylinder, connected by shielded leads to the magnetos. Two plugs per cylinder give a more complete burn and keep the engine running if one magneto or plug fails.', 'Leads should be secure and not chafing against the baffles or exhaust.');

  // ---- two magnetos on the rear accessory case ----
  for (const [k, p] of Object.entries(magPos)) {
    const m = grp(); const bodyM = rbox(0.09, 0.1, 0.075, 0.018, M.black); m.add(bodyM);
    const cap = cyl(0.04, 0.035, 0.03, M.black, 20); cap.rotation.z = Math.PI / 2; cap.position.x = -0.06; m.add(cap);
    for (let i = 0; i < 4; i++) { const tw = cyl(0.007, 0.007, 0.02, M.steel, 8); tw.rotation.z = Math.PI / 2; tw.position.set(-0.08, 0.02 * Math.cos(i * 1.57), 0.02 * Math.sin(i * 1.57)); m.add(tw); }
    m.position.copy(p); m.rotation.x = (k === 'L' ? 1 : -1) * 0.5; m.rotation.z = 0.3;
    add('mag' + k, `${k === 'L' ? 'Left' : 'Right'} magneto`, m, 'A self-contained generator driven by the engine that makes the high-voltage spark. It needs no battery or alternator power, so the engine keeps running with the electrical system off. The ignition switch grounds a magneto to turn it off.', 'On the run-up, each magneto is checked alone (R, then L): a small RPM drop on each is normal; a rough engine or no drop points to a problem.');
  }

  // ---- accessory case, vacuum pump, oil filter, filler and dipstick ----
  const acc = rbox(0.12, 0.22, 0.3, 0.04, M.case); acc.position.copy(P(1.08, Y + 0.0, 0)); add('acc', 'Accessory case', acc, 'The rear housing of the engine. Gears inside drive the magnetos, the engine-driven fuel pump, the vacuum pump and the oil pump.');
  const vac = grp(); const vb = cyl(0.045, 0.045, 0.08, M.black, 24); vb.rotation.z = Math.PI / 2; vac.add(vb); const vf = cyl(0.05, 0.05, 0.01, M.steel, 24); vf.rotation.z = Math.PI / 2; vf.position.x = 0.04; vac.add(vf);
  vac.position.copy(P(1.2, Y - 0.06, -0.02)); add('vacuum', 'Vacuum pump', vac, 'An engine-driven dry vacuum pump. It spins the air-driven gyros: the attitude indicator and heading indicator in the classic panel.', 'A failed pump shows as a low reading on the vacuum gauge and the LOW VAC light.');
  const filt = grp(); const can = cyl(0.045, 0.045, 0.12, M.filter, 32); can.rotation.z = Math.PI / 2; filt.add(can); const fend = cyl(0.03, 0.045, 0.02, M.filter, 32); fend.rotation.z = Math.PI / 2; fend.position.x = -0.07; filt.add(fend);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0455, 0.0015, 4, 32), M.black); r.rotation.y = Math.PI / 2; r.position.x = -0.04 + i * 0.016; filt.add(r); }
  filt.position.copy(P(1.24, Y + 0.02, 0.07)); add('oilfilter', 'Oil filter', filt, 'A full-flow spin-on filter. All the oil passes through it. A bypass valve in the filter adapter lets oil around it if the filter clogs or the oil is very cold. It holds about 1 quart.');
  const filler = grp(); filler.add(rod(V(0, 0, 0), V(0.06, 0.16, 0.03), 0.017, M.case)); const capM = cyl(0.024, 0.024, 0.02, M.black, 20); capM.position.set(0.062, 0.17, 0.031); capM.rotation.z = -0.35; filler.add(capM);
  const tab = rbox(0.008, 0.035, 0.014, 0.003, M.black); tab.position.set(0.066, 0.192, 0.031); filler.add(tab);
  filler.position.copy(P(1.3, Y + 0.12, 0.2));
  const dip = grp(); const stick = cyl(0.003, 0.003, 0.32, M.steel, 6); stick.position.y = -0.14; dip.add(stick);
  for (let i = 0; i < 4; i++) { const mk = rbox(0.008, 0.003, 0.004, 0.001, M.black); mk.position.y = -0.28 + i * 0.018; dip.add(mk); }
  const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.06, 6), std('#8A5A12', { roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85 })); oil.position.y = -0.27; dip.add(oil);
  dip.position.set(0.062, 0.17, 0.031); dip.rotation.z = -0.35; filler.add(dip); dip.add(capM.clone()); capM.visible = false;
  add('dipstick', 'Oil filler and dipstick', filler, 'Where oil is checked and added, at the right rear of the engine, reached through the oil door on the right side of the upper cowling. The sump holds 8 quarts (9 with the filter). Never operate on less than 5 quarts; 8 quarts for normal flights under 3 hours.', 'Open the oil door, pull the dipstick, read the level, then make sure the cap is back on and tight. A loose cap can pump oil overboard.');
  // ---- oil cooler on the rear left baffle ----
  const cooler = grp(); const core = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.2), std('#FFFFFF', { roughness: 0.5, metalness: 0.6, map: canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#5A5F63'; g.fillRect(0, 0, w, h); g.fillStyle = '#2A2D30'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2); }, { repeat: true }) })); cooler.add(core);
  for (const dz of [-0.1, 0.1]) { const t = rbox(0.06, 0.13, 0.02, 0.006, M.case); t.position.z = dz; cooler.add(t); }
  cooler.position.copy(P(1.06, Y + 0.22, -0.3)); add('oilcooler', 'Oil cooler', cooler, 'A small radiator for the oil, mounted on the rear baffle so cooling air flows through it. A thermostat bypasses it until the oil warms up. Oil temperature limit is 245°F.');
  E.add(pipe([P(1.06, Y + 0.15, -0.22), P(1.1, Y + 0.05, -0.15), P(1.12, Y - 0.02, -0.08)], 0.008, M.oilLine));

  // ---- fuel injection: servo under the engine, flow divider on top, four injector lines ----
  const servo = grp(); const sb = rbox(0.12, 0.08, 0.1, 0.015, M.case); servo.add(sb); const throat = cyl(0.045, 0.045, 0.06, M.case, 24); throat.position.y = -0.06; servo.add(throat);
  const lever = rbox(0.06, 0.01, 0.01, 0.003, M.steel); lever.position.set(-0.03, 0.0, 0.06); servo.add(lever); const lever2 = lever.clone(); lever2.position.set(-0.03, -0.02, -0.06); servo.add(lever2);
  servo.position.copy(P(0.62, Y - 0.25, 0)); add('servo', 'Fuel servo (fuel/air control unit)', servo, 'Under the engine. It measures how much air the engine is taking in and meters fuel to match. The throttle and mixture cables connect here: throttle opens its air valve, mixture sets the fuel ratio.');
  const div = grp(); const db = cyl(0.03, 0.03, 0.035, M.brass, 20); div.add(db); div.position.copy(P(0.72, Y + 0.165, 0));
  for (const h of Object.values(heads)) { const nz = V(h.x - 0.06, Y + 0.1, h.z - h.side * 0.05); div.add(pipe([V(0, 0.01, 0), V(0, 0.03, h.side * 0.04), nz.clone().sub(div.position).add(V(0, 0.04, 0)), nz.clone().sub(div.position)], 0.0028, M.stainless, 40, 6)); const nzM = cyl(0.007, 0.007, 0.02, M.brass, 8); nzM.position.copy(nz.clone().sub(div.position)); div.add(nzM); }
  add('divider', 'Flow divider and injector lines', div, 'The fuel manifold on top of the engine. It splits metered fuel from the servo evenly into four thin stainless lines, one to an injector nozzle at each cylinder\'s intake port.');
  E.add(pipe([P(0.62, Y - 0.23, 0.05), P(0.55, Y - 0.1, 0.12), P(0.6, Y + 0.12, 0.12), P(0.7, Y + 0.17, 0.03)], 0.005, M.fuelLine));
  // ---- induction: air box and filter duct, intake tubes to each cylinder ----
  const ind = grp(); ind.add(pipe([P(0.21, 1.03, 0), P(0.3, 0.97, 0), P(0.45, 0.88, 0), P(0.58, 0.85, 0)], 0.04, M.black, 40, 20));
  const ab = rbox(0.14, 0.055, 0.16, 0.02, M.black); ab.position.copy(P(0.62, 0.85, 0)); ind.add(ab);
  const altDoor = rbox(0.05, 0.004, 0.05, 0.002, M.steel); altDoor.position.copy(P(0.62, 0.82, 0.05)); ind.add(altDoor);
  add('airbox', 'Induction air box and alternate air door', ind, 'Air enters through the filter in the lower front of the cowling, passes the air box and goes to the fuel servo. A spring-loaded alternate air door opens on engine suction if the filter blocks, at a cost of about 10% power at full throttle.', 'Check the air filter at the nose for blockage, birds\' nests or damage.');
  const intakes = grp();
  for (const h of Object.values(heads)) intakes.add(pipe([P(0.71, Y - 0.12, 0), V(h.x, Y - 0.15, h.side * 0.12), V(h.x, Y - 0.14, h.z - h.side * 0.05), V(h.x, Y - 0.09, h.z)], 0.017, M.case, 48, 14));
  add('intakes', 'Intake tubes', intakes, 'Carry the fuel-air charge from the sump area up to each cylinder\'s intake valve.');
  // ---- oil sump ----
  const sump = grp(); const sb2 = rbox(0.55, 0.1, 0.24, 0.035, M.case); sump.add(sb2); for (let i = 0; i < 8; i++) { const r = rbox(0.5, 0.006, 0.006, 0.002, M.case); r.position.set(0, -0.05, -0.1 + i * 0.028); sump.add(r); }
  const drain = cyl(0.01, 0.01, 0.02, M.steel, 6); drain.position.set(0.15, -0.06, 0); sump.add(drain);
  sump.position.copy(P(0.76, Y - 0.17, 0)); add('sump', 'Oil sump', sump, 'The reservoir at the bottom of a wet-sump engine. The oil pump draws oil from here, sends it through the engine and filter, and it drains back. Capacity 8 quarts.');

  // ---- exhaust: risers from each head down to the muffler, heat shroud, tailpipe ----
  const ex = grp();
  for (const h of Object.values(heads)) ex.add(pipe([V(h.x + 0.04, Y - 0.1, h.z), V(h.x + 0.04, Y - 0.22, h.z * 0.85), V(h.x - 0.05, Y - 0.32, h.z * 0.5), P(1.05, Y - 0.36, 0.05)], 0.019, M.exhaust, 48, 14));
  const muff = cyl(0.07, 0.07, 0.34, M.exhaust, 28); muff.rotation.z = Math.PI / 2; muff.position.copy(P(1.12, Y - 0.38, 0.06)); ex.add(muff);
  const shroud = cyl(0.085, 0.085, 0.24, M.steel, 28); shroud.rotation.z = Math.PI / 2; shroud.position.copy(P(1.12, Y - 0.38, 0.06)); ex.add(shroud);
  for (let i = 0; i < 5; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.003, 6, 28), M.stainless); band.rotation.y = Math.PI / 2; band.position.copy(P(1.02 + i * 0.05, Y - 0.38, 0.06)); ex.add(band); }
  ex.add(pipe([P(1.27, Y - 0.38, 0.08), P(1.3, Y - 0.43, 0.15), P(1.3, 0.73, 0.22)], 0.022, M.exhaust, 24, 12));
  add('exhaust', 'Exhaust risers and muffler', ex, 'Each cylinder\'s exhaust riser feeds one muffler below the engine, with a single tailpipe out the bottom of the cowling. A shroud around the muffler heats outside air for the cabin.', 'A cracked muffler can leak carbon monoxide into the cabin heat. Look for cracks, exhaust stains and a secure tailpipe.');
  const scat = grp(); scat.add(pipe([P(1.0, Y - 0.38, 0.15), P(1.2, Y - 0.25, 0.25), P(1.45, Y - 0.15, 0.22), P(1.53, Y - 0.12, 0.18)], 0.032, M.scat, 48, 16));
  scat.add(pipe([P(0.92, Y + 0.24, 0.3), P(1.15, Y + 0.18, 0.36), P(1.5, Y + 0.05, 0.32)], 0.026, M.scat, 40, 14));
  add('cabinheat', 'Cabin heat and cooling hoses (SCAT ducts)', scat, 'Flexible ducts. One carries air warmed by the muffler shroud to the firewall cabin-heat valve; another takes cooling air from the baffles to the alternator and accessories. The cabin heat knob opens the firewall valve.', 'Ducts should be attached at both ends and not torn.');

  // ---- front: ring gear, starter, alternator and belt ----
  const ring = grp(); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 8, 96), M.steel); rg.rotation.y = Math.PI / 2; ring.add(rg);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 0.012), M.steel, 96);
  for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2; mtx.compose(V(0, Math.cos(a) * 0.178, Math.sin(a) * 0.178), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), one); teeth.setMatrixAt(i, mtx); }
  ring.add(teeth); const pul = cyl(0.12, 0.12, 0.025, M.steel, 48); pul.rotation.z = Math.PI / 2; pul.position.x = -0.03; ring.add(pul);
  ring.position.copy(P(0.3, Y, 0)); add('ringgear', 'Starter ring gear and alternator pulley', ring, 'A toothed ring behind the propeller. The starter\'s small gear engages it to crank the engine. The groove behind it drives the alternator belt.');
  const st = grp(); const sbody = cyl(0.045, 0.045, 0.16, M.black, 24); sbody.rotation.z = Math.PI / 2; st.add(sbody); const sol = cyl(0.022, 0.022, 0.1, M.steel, 16); sol.rotation.z = Math.PI / 2; sol.position.set(0.0, 0.055, 0); st.add(sol);
  st.position.copy(P(0.42, Y - 0.17, -0.11)); add('starter', 'Starter', st, 'An electric motor at the front of the engine. Turning the key to START, with the master switch on, engages it with the ring gear to crank the engine. It releases when you let go of the key.');
  const alt = grp(); const abody = cyl(0.06, 0.06, 0.12, M.stainless, 28); abody.rotation.z = Math.PI / 2; alt.add(abody); const ap = cyl(0.035, 0.035, 0.02, M.steel, 24); ap.rotation.z = Math.PI / 2; ap.position.x = 0.07; alt.add(ap);
  for (let i = 0; i < 8; i++) { const slot = rbox(0.1, 0.004, 0.012, 0.002, M.black); const a = (i / 8) * Math.PI * 2; slot.position.set(0, Math.cos(a) * 0.058, Math.sin(a) * 0.058); slot.rotation.x = a; alt.add(slot); }
  alt.position.copy(P(0.4, Y - 0.2, 0.16)); add('alternator', 'Alternator', alt, 'Belt-driven, 60 amps, at the front of the engine. Once the engine is running it powers everything electrical and recharges the battery. If it fails, the battery alone keeps the essentials going for a limited time.', 'Check the belt for tension and cracks and that the wiring is secure.');
  const belt = pipe([P(0.33, Y + 0.12, 0), P(0.34, Y, 0.13), P(0.35, Y - 0.2, 0.19), P(0.34, Y - 0.24, 0.12), P(0.33, Y - 0.12, 0)], 0.006, M.rubber, 60, 6); E.add(belt);

  // ---- engine mount and baffles ----
  const mount = grp();
  const fw = [V(-1.53, 0.95, -0.3), V(-1.53, 0.95, 0.3), V(-1.53, 1.44, -0.3), V(-1.53, 1.44, 0.3)], pads = [V(-1.0, Y - 0.1, -0.15), V(-1.0, Y - 0.1, 0.15), V(-1.0, Y + 0.11, -0.15), V(-1.0, Y + 0.11, 0.15)];
  for (let i = 0; i < 4; i++) { mount.add(rod(fw[i], pads[i], 0.011, M.mount)); mount.add(rod(fw[i], pads[(i + 1) % 4], 0.009, M.mount)); const iso = cyl(0.025, 0.025, 0.03, M.rubber, 16); iso.rotation.z = Math.PI / 2; iso.position.copy(pads[i]); mount.add(iso); }
  add('mount', 'Engine mount', mount, 'A welded steel-tube frame that hangs the engine on the firewall. Rubber isolators at the four mounting points soak up vibration.', 'Look for cracks at the welds and deteriorated rubber isolators.');
  const baffles = grp();
  for (const side of [-1, 1]) {
    const shp = new THREE.Shape(); shp.moveTo(-0.34, 0.03); shp.lineTo(0.34, 0.03); shp.lineTo(0.34, 0.09); shp.quadraticCurveTo(0, 0.13, -0.34, 0.09); shp.closePath();
    const sideB = sh(new THREE.Mesh(new THREE.ShapeGeometry(shp), M.baffle)); sideB.position.copy(P(0.76, Y + 0.08, side * 0.43)); baffles.add(sideB);
    const sealB = pipe([P(0.42, Y + 0.17, side * 0.43), P(0.76, Y + 0.195, side * 0.43), P(1.1, Y + 0.17, side * 0.43)], 0.009, M.seal, 30, 6); baffles.add(sealB);
  }
  const rs = new THREE.Shape(); rs.moveTo(-0.42, 0); rs.lineTo(-0.42, 0.19); rs.quadraticCurveTo(-0.3, 0.31, 0, 0.32); rs.quadraticCurveTo(0.3, 0.31, 0.42, 0.19); rs.lineTo(0.42, 0); rs.closePath();
  const rear = sh(new THREE.Mesh(new THREE.ShapeGeometry(rs, 16), M.baffle)); rear.rotation.y = Math.PI / 2; rear.position.copy(P(1.0, Y + 0.02, 0)); baffles.add(rear);
  baffles.add(pipe([P(1.0, Y + 0.21, -0.42), P(1.0, Y + 0.31, -0.3), P(1.0, Y + 0.345, 0), P(1.0, Y + 0.31, 0.3), P(1.0, Y + 0.21, 0.42)], 0.009, M.seal, 40, 6));
  add('baffles', 'Cooling baffles and seals', baffles, 'Aluminium walls with rubber seals that pressurize the space above the cylinders. Air from the two nose inlets is forced down through the cylinder fins and out the bottom of the cowling.', 'Seals should be in place and not folded over; a gap lets cooling air bypass the cylinders.');

  // ---- firewall: battery, contactors, fuel strainer ----
  const fwall = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), M.firewall)); fwall.rotation.y = Math.PI / 2; fwall.position.copy(P(1.535, 1.18, 0)); add('firewall', 'Firewall', fwall, 'The stainless-steel wall between the engine and the cabin. It keeps fire, heat and fumes out of the cockpit.');
  const bat = grp(); const box = rbox(0.24, 0.18, 0.14, 0.012, M.battery); bat.add(box); const lid = rbox(0.25, 0.02, 0.15, 0.006, M.black); lid.position.y = 0.1; bat.add(lid);
  for (const dz of [-0.04, 0.04]) { const t = cyl(0.01, 0.01, 0.02, dz < 0 ? M.copper : M.steel, 12); t.position.set(0.05, 0.12, dz); bat.add(t); }
  bat.position.copy(P(1.43, 1.36, -0.3)); add('battery', 'Battery', bat, 'A 24-volt battery in a box on the firewall. It powers the starter and everything electrical until the alternator comes online, and is the backup if the alternator fails.');
  const cont = grp(); for (const dz of [0, 0.07]) { const c = cyl(0.025, 0.025, 0.06, M.black, 16); c.rotation.z = Math.PI / 2; c.position.set(0, 0, dz); cont.add(c); }
  cont.position.copy(P(1.49, 1.22, -0.2)); add('contactors', 'Battery and starter contactors', cont, 'Heavy-duty relays. The master switch closes the battery contactor to connect the battery to the airplane; the starter contactor sends high current to the starter when the key is at START.');
  const gas = grp(); const bowl = cyl(0.035, 0.03, 0.07, M.case, 20); gas.add(bowl); const top = rbox(0.08, 0.025, 0.06, 0.006, M.case); top.position.y = 0.045; gas.add(top);
  const drainV = cyl(0.006, 0.006, 0.05, M.steel, 8); drainV.position.y = -0.06; gas.add(drainV);
  gas.position.copy(P(1.47, 0.9, -0.14)); add('strainer', 'Fuel strainer (gascolator)', gas, 'The lowest point of the fuel system before the engine. Water and sediment settle in its bowl and are drained through a valve at the bottom of the cowling.', 'One of the fuel sampling points on preflight: drain a sample into a clear cup and look for water, debris and the blue color of 100LL.');
  E.add(pipe([P(1.47, 0.95, -0.14), P(1.2, 0.93, -0.1), P(0.9, 0.95, -0.05), P(0.66, Y - 0.24, -0.04)], 0.006, M.fuelLine));

  return { group: E, parts, dipstick: dip, oilFiller: filler };
}
