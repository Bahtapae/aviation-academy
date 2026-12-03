import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { P, canvasTex, rng, deg, clamp } from './util.js';
import { buildFuselage, buildDoor, buildUpperCowl, section, sideZ, topY, S0, crossPanel, cabinFloor } from './fuselage.js';
import { buildEngine } from './engine.js';
import { buildUnderWing } from './underwing.js';
import { detailMaterials, buildGearDetailed, buildCowlInlets, spinner } from './details.js';
import { naca, liftingLoft, hinged } from './aero.js';
import { faceTexture, gauge, needle, knob, lcd, drum, dialMaterial, attachShadow, asiAngle, altAngle, vsiAngle, tachAngle, DUALS, DUAL, dualFrac, HOLE, FACE } from './instruments.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, ...o });
const IN = { envMapIntensity: 0.32 }; // interior surfaces get less sky reflection (a stand-in for the cabin's shade)

function noiseTex(base, amp, size = 256, seed = 3, repeat = 1) {
  const r = rng(seed);
  const t = canvasTex(size, size, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const im = g.getImageData(0, 0, w, h); for (let i = 0; i < im.data.length; i += 4) { const n = (r() - 0.5) * amp; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
  }, { repeat: true });
  t.repeat.set(repeat, repeat); return t;
}
function fabricTex() {
  const r = rng(11);
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6E6A64'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    for (let y = 0; y < h; y += 64) { const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(0.12, 'rgba(255,255,255,.06)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(0, y, w, 64); }
  }, { repeat: true });
  return t;
}

export function materials(env) {
  const M = {
    paint: phys('#F4F4F0', { roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.045, envMapIntensity: 1.15 }),
    inlet: std('#0C0D0E', { roughness: 0.9 }),
    lining: std('#BDB7AC', { roughness: 0.9, ...IN }),
    jamb: std('#8F9193', { roughness: 0.6, ...IN }),
    trim: std('#BDB7AB', { roughness: 0.55, side: THREE.DoubleSide, ...IN }),
    gapDark: std('#202224', { roughness: 0.9, envMapIntensity: 0.15 }), hingeMetal: std('#A8ADB1', { roughness: 0.35, metalness: 0.85 }),
    glass: phys('#E2F0F2', { transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide }),
    rubber: std('#2A2C2E', { roughness: 0.75 }),
    doorTrim: std('#ADA79B', { roughness: 0.85, ...IN }), doorTrimDark: std('#4A4743', { roughness: 0.8, ...IN }),
    doorEdge: std('#CFCFCA', { roughness: 0.5, side: THREE.DoubleSide }),
    handleCup: std('#26282A', { roughness: 0.6 }),
    chrome: std('#DADCDF', { metalness: 1, roughness: 0.16 }), chromeDark: std('#9A9DA0', { metalness: 0.9, roughness: 0.35 }),
    hinge: std('#A9ACAF', { metalness: 0.85, roughness: 0.38 }),
    bezel: std('#151617', { roughness: 0.45, ...IN }), bezelInner: std('#060606', { roughness: 0.9 }),
    gaugeGlass: phys('#FFFFFF', { transparent: true, opacity: 0.07, roughness: 0.02, depthWrite: false, envMapIntensity: 0.9 }),
    needle: std('#F4F4EE', { roughness: 0.5, emissive: '#3A3A38' }), needleHub: std('#0C0C0C'),
    knob: std('#1A1B1C', { roughness: 0.45, ...IN }),
    glare: std('#151617', { roughness: 0.95, envMapIntensity: 0.15 }),
    carpet: std('#47433E', { roughness: 1, map: noiseTex('#7A746C', 60, 256, 5, 6), ...IN }),
    seat: std('#C2BDB3', { roughness: 0.95, map: fabricTex(), ...IN }), seatDark: std('#5C5852', { roughness: 0.9, ...IN }),
    metal: std('#B8BCC0', { metalness: 0.7, roughness: 0.35 }), dark: std('#2A2C2F', { roughness: 0.6 }),
    tire: std('#19191A', { roughness: 0.85 }), hub: std('#D2D4D6', { metalness: 0.6, roughness: 0.3 }),
    prop: std('#FFFFFF', { roughness: 0.5, metalness: 0.0 }),
    redLens: std('#FF2A1A', { emissive: '#FF2A1A', emissiveIntensity: 1.2 }), greenLens: std('#2AFF6A', { emissive: '#2AFF6A', emissiveIntensity: 1.2 }), whiteLens: std('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.6 }),
    yoke: std('#1B1C1E', { roughness: 0.42, ...IN }), yokeBar: std('#2A2C2E', { roughness: 0.5, ...IN }),
    chock: std('#F2B21B', { roughness: 0.7 }),
  };
  M.paint2 = M.paint.clone(); M.paint2.side = THREE.DoubleSide;
  M.wsGlass = M.glass.clone();
  M.wsGlass.onBeforeCompile = (sh2) => {
    sh2.vertexShader = 'varying vec3 vWs;\n' + sh2.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWs = position;');
    sh2.fragmentShader = 'varying vec3 vWs;\n' + sh2.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float base = 1.0 - smoothstep(1.6, 1.745, vWs.y);
      float band = exp(-pow((vWs.y - 1.655) / 0.012, 2.0)) * (1.0 - smoothstep(0.33, 0.42, abs(vWs.z)));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.015), clamp(base * 0.9 + band * 0.6, 0.0, 1.0));
      diffuseColor.a = clamp(diffuseColor.a + base * 0.3 + band * 0.1, 0.0, 1.0);`);
  };
  M.wsGlass.customProgramCacheKey = () => 'wsglass';
  // skin panel seams and rivet rows on the flying surfaces
  M.paint2.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position;');
    sh.fragmentShader = 'varying vec3 vP;\nfloat seam(float v, float period, float w){ float f = abs(fract(v / period + 0.5) - 0.5) * period; float aa = fwidth(v) * 1.2; return 1.0 - smoothstep(w, w + aa, f); }\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float st = -vP.x;
      float s1 = seam(abs(vP.z) - 0.18, 0.61, 0.0012) * step(0.6, abs(vP.z));
      float s2 = max(seam(st - 2.42, 9.0, 0.0012), seam(st - 3.05, 9.0, 0.001));
      float rv = seam(st - 2.42, 9.0, 0.004) * seam(abs(vP.z), 0.045, 0.0035);
      diffuseColor.rgb *= 1.0 - 0.13 * max(max(s1, s2), rv * 0.8);`);
  };
  M.paint2.customProgramCacheKey = () => 'paint2';
  return M;
}

const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, mat, r = 0.004) => sh(new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat));

export function buildPlane(env) {
  const M = materials(env);
  const plane = new THREE.Group(); plane.name = 'C172S';
  const api = { group: plane, M, section, parts: {}, surfaces: {}, state: { yoke: [0, 0], rudder: 0, trim: 0, flapsSet: 0, flaps: 0, throttle: 0, mixture: 0, master: false, avionics: false, ign: 0, fuel: 'BOTH', baro: 29.92, hdg: 95, doorL: 0 } };

  plane.add(buildFuselage(M));
  const doorL = buildDoor(M, -1), doorR = buildDoor(M, 1);
  plane.add(doorL.pivot, doorL.hinges, doorR.pivot, doorR.hinges);
  api.doorL = doorL; api.doorR = doorR;

  const DM = detailMaterials(); api.DM = DM;
  buildWing(M, plane, api); buildTail(M, plane, api); buildGearDetailed(M, DM, plane, api); buildProp(M, plane, api, DM); const cowl = buildUpperCowl(M); plane.add(cowl.group); api.cowl = cowl; buildCowlInlets(M, DM, cowl.group, S0);
  const eng = buildEngine(); plane.add(eng.group); api.engine = eng; buildDetails(M, plane, api); buildUnderWing(M, DM, plane, api);
  buildCabin(M, plane, api);
  return api;
}

// ---------------- wing: NACA 2412, 36 ft 1 in span, 1.73 deg dihedral, 3 deg washout, strut braced ----------------
function buildWing(M, plane, api) {
  const af = naca(0.02, 0.4, 0.12), LE_S = 2.0, ROOT_Y = 2.035, DIH = Math.tan(1.73 * deg);
  const chordAt = (z) => (z < 2.6 ? 1.63 : 1.63 - ((Math.min(z, 5.25) - 2.6) / 2.65) * 0.51);
  const frameAt = (zs) => {
    const z = Math.abs(zs), inc = (1.5 - 3 * (z / 5.5)) * deg;
    let c = chordAt(z), k = 1, shift = 0;
    if (z > 5.25) { const f = Math.sqrt(Math.max(0.0025, 1 - ((z - 5.25) / 0.26) ** 2)); shift = c * (1 - f) * 0.4; c *= f; k = Math.pow(f, 0.6); }
    const L = P(LE_S + shift, ROOT_Y + Math.max(0, z - 0.56) * DIH, zs);
    return { L, C: new THREE.Vector3(-Math.cos(inc), -Math.sin(inc), 0), U: new THREE.Vector3(-Math.sin(inc), Math.cos(inc), 0), c, k, z };
  };
  const FLAP = [0.58, 2.58], AIL = [2.80, 5.04], fc = 0.42, ac = 0.36;
  const hingeFrac = (z) => (z > FLAP[0] - 1e-6 && z < FLAP[1] + 1e-6 ? 1 - fc / chordAt(z) : z > AIL[0] - 1e-6 && z < AIL[1] + 1e-6 ? 1 - ac / chordAt(z) : 1);
  // spanwise stations with doubled frames at each control-surface edge
  const ab = [0, FLAP[0], FLAP[1], AIL[0], AIL[1]], frames = [], x1 = [];
  const pushRange = (zA, zB, n, frac) => { for (let i = 0; i <= n; i++) { const z = zA + (zB - zA) * (i / n); frames.push(frameAt(z)); x1.push(frac(Math.abs(z))); } };
  const zones = [[-5.5, -5.25, 8, () => 1], [-5.25, -AIL[1], 2, () => 1], [-AIL[1], -AIL[0], 8, hingeFrac], [-AIL[0], -FLAP[1], 2, () => 1], [-FLAP[1], -FLAP[0], 8, hingeFrac], [-FLAP[0], FLAP[0], 4, () => 1], [FLAP[0], FLAP[1], 8, hingeFrac], [FLAP[1], AIL[0], 2, () => 1], [AIL[0], AIL[1], 8, hingeFrac], [AIL[1], 5.25, 2, () => 1], [5.25, 5.5, 8, () => 1]];
  for (const [a, b, n, fr] of zones) pushRange(a, b, n, fr);
  const wing = sh(new THREE.Mesh(liftingLoft(frames, af, 0, (i) => x1[i], 30), M.paint2)); wing.name = 'wing'; plane.add(wing);
  api.wingFrame = frameAt;
  // control surfaces
  const surf = (zA, zB, chordAbs, n) => { const fr = []; for (let i = 0; i <= n; i++) fr.push(frameAt(zA + (zB - zA) * (i / n))); return { fr, geo: liftingLoft(fr, af, (i, f) => 1 - chordAbs / chordAt(Math.abs(f.z)) + 0.004, 1, 18) }; };
  const hingePt = (zs, chordAbs, down = 0) => { const f = frameAt(zs); const h = 1 - chordAbs / chordAt(Math.abs(zs)); return f.L.clone().addScaledVector(f.C, h * f.c).addScaledVector(f.U, (af.mid(h) - down) * f.c); };
  for (const side of [-1, 1]) {
    const fl = surf(side * FLAP[0], side * FLAP[1], fc, 8);
    plane.add(new THREE.Mesh(liftingLoft(fl.fr, af, (i, f) => 1 - fc / chordAt(Math.abs(f.z)) + 0.0006, (i, f) => 1 - fc / chordAt(Math.abs(f.z)) + 0.0036, 6), M.gapDark));
    const a = hingePt(side * FLAP[0], fc, 0.06), b = hingePt(side * FLAP[1], fc, 0.06);
    const flap = hinged(fl.geo, M.paint2, a, b, { sign: Math.sign(b.z - a.z), slide: frameAt(1).C.clone() });
    flap.userData.sideAxis = Math.sign(b.z - a.z); plane.add(flap);
    const al = surf(side * AIL[0], side * AIL[1], ac, 8);
    plane.add(new THREE.Mesh(liftingLoft(al.fr, af, (i, f) => 1 - ac / chordAt(Math.abs(f.z)) + 0.0006, (i, f) => 1 - ac / chordAt(Math.abs(f.z)) + 0.0036, 6), M.gapDark));
    const c = hingePt(side * AIL[0], ac), d = hingePt(side * AIL[1], ac);
    const ail = hinged(al.geo, M.paint2, c, d, { sign: Math.sign(d.z - c.z) }); plane.add(ail);
    api.surfaces[side < 0 ? 'flapL' : 'flapR'] = flap; api.surfaces[side < 0 ? 'ailL' : 'ailR'] = ail;
  }
  // fix flap sign so +deflection is trailing edge down on both sides
  // struts: streamlined tubes from the lower fuselage to the wing
  for (const side of [-1, 1]) {
    const a = P(2.98, 0.86, side * 0.5), f = frameAt(side * 2.62), b = f.L.clone().addScaledVector(f.C, 0.32 * f.c).addScaledVector(f.U, -0.03);
    const len = a.distanceTo(b), st = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, len - 0.06, 6, 16), M.paint));
    st.scale.set(1, 1, 2.1); st.position.copy(a).add(b).multiplyScalar(0.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    // turn the streamline so its long axis runs fore and aft
    st.scale.set(2.1, 1, 1); plane.add(st);
    for (const p of [a, b]) { const cuff = sh(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), M.paint)); cuff.scale.set(1.6, 0.8, 0.9); cuff.position.copy(p); plane.add(cuff); }
  }
  // wingtip nav lights (red left, green right) and fuel caps
  for (const side of [-1, 1]) {
    const f = frameAt(side * 5.42); const lp = f.L.clone().addScaledVector(f.C, 0.12 * 1.12).add(new THREE.Vector3(0, 0, side * 0.02));
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), side < 0 ? M.redLens : M.greenLens); lens.scale.set(1.6, 0.8, 1); lens.position.copy(lp); plane.add(lens);
    const fcp = frameAt(side * 1.0); const top = fcp.L.clone().addScaledVector(fcp.C, 0.32 * fcp.c).addScaledVector(fcp.U, af.up(0.32) * fcp.c + 0.002);
    const cap = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.012, 24), M.chrome)); cap.position.copy(top); plane.add(cap);
  }
}

// ---------------- tail ----------------
function buildTail(M, plane, api) {
  const af = naca(0, 0, 0.09), HS = 7.62, Y = 1.135;
  const hFrame = (zs) => {
    const z = Math.abs(zs), sle = 6.88 + 0.22 * (z / 1.72), ste = 8.12 - 0.1 * (z / 1.72) ** 2; let c = ste - sle, k = 1, shift = 0;
    if (z > 1.5) { const f = Math.sqrt(Math.max(0.003, 1 - ((z - 1.5) / 0.23) ** 2)); shift = c * (1 - f) * 0.45; c *= f; k = Math.pow(f, 0.5); }
    return { L: P(sle + shift, Y, zs), C: new THREE.Vector3(-1, 0, 0), U: new THREE.Vector3(0, 1, 0), c, k, z, sle: sle + shift };
  };
  const hfrac = (f) => clamp((HS - f.sle) / f.c, 0.05, 0.98);
  const RP = 7.8, frames = [], n = 14; // RP: rudder post, where the fixed centre section between the elevators ends
  for (let i = 0; i <= n * 2; i++) { const z = -1.73 + (3.46 * i) / (n * 2); if (Math.abs(z) > 0.14) frames.push(hFrame(z)); if (i === n - 1) frames.push(hFrame(-0.13), hFrame(-0.127), hFrame(0), hFrame(0.127), hFrame(0.13)); }
  plane.add(sh(new THREE.Mesh(liftingLoft(frames, af, 0, (i, f) => (f.z < 0.128 ? (RP - f.sle) / f.c : hfrac(f)), 22), M.paint2)));
  const tabSpan = [0.3, 0.66], tabC = 0.075;
  for (const side of [-1, 1]) {
    const fr = [], x1 = []; const add = (z, t) => { const f = hFrame(side * z); fr.push(f); x1.push(t ? 1 - tabC / f.c : 1); };
    for (let i = 0; i <= 12; i++) { const z = 0.13 + (1.72 - 0.13) * (i / 12); if (side > 0 && z > tabSpan[0] && fr.length && Math.abs(fr[fr.length - 1].z) < tabSpan[0]) { add(tabSpan[0], false); add(tabSpan[0], true); }
      if (side > 0 && z > tabSpan[1] && Math.abs(fr[fr.length - 1].z) < tabSpan[1]) { add(tabSpan[1], true); add(tabSpan[1], false); }
      add(z, side > 0 && z > tabSpan[0] && z < tabSpan[1]); }
    if (side < 0) fr.reverse(), x1.reverse();
    const geo = liftingLoft(fr, af, (i, f) => hfrac(f) + 0.004, (i) => x1[i], 16);
    const a = P(HS, Y, side * 0.13), b = P(HS, Y, side * 1.72);
    const elev = hinged(geo, M.paint2, a, b, { sign: Math.sign(b.z - a.z) }); plane.add(elev); api.surfaces[side < 0 ? 'elevL' : 'elevR'] = elev;
    plane.add(new THREE.Mesh(liftingLoft(fr, af, (i, f) => hfrac(f) + 0.0006, (i, f) => hfrac(f) + 0.0036, 6), M.gapDark));
    // hinge brackets: three per elevator, bridging the hinge line and standing just proud of the skin
    for (const z of [0.42, 1.0, 1.5]) { const f = hFrame(side * z), h = hfrac(f), th = (af.up(h) - af.lo(h)) * f.c * f.k; hingeBracket(plane, M, P(HS, Y, side * z), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), th); }
    if (side > 0) {
      const tf = []; for (let i = 0; i <= 4; i++) tf.push(hFrame(tabSpan[0] + (tabSpan[1] - tabSpan[0]) * (i / 4)));
      const tgeo = liftingLoft(tf, af, (i, f) => 1 - tabC / f.c + 0.003, 1, 8);
      const ta = P(hFrame(tabSpan[0]).sle + hFrame(tabSpan[0]).c - tabC, Y, tabSpan[0]), tb = P(hFrame(tabSpan[1]).sle + hFrame(tabSpan[1]).c - tabC, Y, tabSpan[1]);
      tgeo.translate(-a.x, -a.y, -a.z);
      const tab = hinged(tgeo, M.paint2, ta.clone().sub(a), tb.clone().sub(a), { sign: 1 }); elev.add(tab); api.surfaces.tab = tab;
      const tgap = liftingLoft(tf, af, (i, f) => 1 - tabC / f.c - 0.002, (i, f) => 1 - tabC / f.c + 0.0026, 6); tgap.translate(-a.x, -a.y, -a.z); elev.add(new THREE.Mesh(tgap, M.gapDark));
      // trim tab linkage under the right elevator: actuator fairing, push rod, and a horn on the tab
      const zL = 0.36, fs = hFrame(zL), lowY = (st) => Y + af.lo(clamp((st - fs.sle) / fs.c, 0, 1)) * fs.c * fs.k;
      const fair = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.1, 6, 16), M.paint)); fair.rotation.z = Math.PI / 2; fair.scale.set(0.55, 1, 1);
      fair.position.copy(P(7.86, lowY(7.86) - 0.004, zL)).sub(a); elev.add(fair);
      const hs = 8.062, horn = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.026, 0.004, 2, 0.0015), M.hingeMetal); horn.castShadow = true;
      horn.position.copy(P(hs, lowY(hs) - 0.012, zL)).sub(ta); tab.add(horn);
      const rod = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 1, 8), M.hingeMetal)); elev.add(rod);
      api.trimLink = { rod, from: P(7.925, lowY(7.86) - 0.006, zL).sub(a), horn, hornTip: new THREE.Vector3(0.008, -0.009, 0), elev };
    }
  }
  // vertical fin and rudder
  const vf = (y) => { const t = (y - 1.16) / 1.5; let sle = 6.3 + 1.28 * t, ste = 8.27 - 0.05 * t, c = ste - sle, k = 1, shift = 0; if (y > 2.52) { const f = Math.sqrt(Math.max(0.003, 1 - ((y - 2.52) / 0.15) ** 2)); shift = c * (1 - f) * 0.5; c *= f; k = Math.pow(f, 0.5); } return { L: P(sle + shift, y, 0), C: new THREE.Vector3(-1, 0, 0), U: new THREE.Vector3(0, 0, 1), c, k, y, sle: sle + shift }; };
  const rh = (y) => 7.79 + 0.11 * ((y - 1.16) / 1.5), rfrac = (f) => clamp((rh(f.y) - f.sle) / f.c, 0.05, 0.97);
  const ff = []; for (let i = 0; i <= 24; i++) ff.push(vf(1.16 + 1.51 * (i / 24)));
  plane.add(sh(new THREE.Mesh(liftingLoft(ff, af, 0, (i, f) => rfrac(f), 20), M.paint2)));
  for (const y of [1.42, 1.96, 2.44]) { const f = vf(y), h = rfrac(f), th = (af.up(h) - af.lo(h)) * f.c * f.k; hingeBracket(plane, M, P(rh(y), y, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), th); }
  const rf = [];
  // below the stabilizer the rudder's trailing edge curves forward into a rounded bottom (the fiberglass tip that carries the tail light)
  const RB = 1.04, rlow = (y) => { const f = vf(y), h = rh(y), g = Math.sqrt(Math.max(0.02, 1 - ((1.2 - y) / (1.2 - RB + 0.004)) ** 2)), ste = h + (f.sle + f.c - h) * (0.62 + 0.38 * g);
    return { ...f, c: ste - f.sle, k: f.k * (f.c / (ste - f.sle)) * Math.pow(g, 0.35) }; };
  for (let i = 0; i <= 5; i++) rf.push(rlow(RB + (1.2 - RB) * (i / 5)));
  for (let i = 1; i <= 18; i++) rf.push(vf(1.2 + 1.45 * (i / 18)));
  const rudder = hinged(liftingLoft(rf, af, (i, f) => rfrac(f) + 0.004, 1, 14), M.paint2, P(rh(1.2), 1.2, 0), P(rh(2.65), 2.65, 0), { sign: -1 }); plane.add(rudder); api.surfaces.rudder = rudder;
  plane.add(new THREE.Mesh(liftingLoft(rf.filter((f) => f.y >= 1.2), af, (i, f) => rfrac(f) + 0.0006, (i, f) => rfrac(f) + 0.0036, 6), M.gapDark));
  { const fb = rf[1], tl = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 10), M.whiteLens); tl.scale.set(1.6, 0.9, 0.9);
    tl.position.copy(P(fb.sle + fb.c - 0.006, fb.y + 0.005, 0)).sub(P(rh(1.2), 1.2, 0)); tl.name = 'Tail light'; rudder.add(tl); }
  // tail tie-down ring under the tail cone
  { const td = new THREE.Group(), bot = section(7.62).B; td.position.copy(P(7.62, bot + 0.004, 0));
    const br = sh(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.03, 0.03, 2, 0.008), M.hingeMetal)); br.position.y = -0.012; td.add(br);
    const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 12, 32), M.hingeMetal)); ring.position.y = -0.05; td.add(ring);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.04, 8), M.hingeMetal); bolt.rotation.x = Math.PI / 2; bolt.position.y = -0.026; td.add(bolt);
    td.name = 'Tail tie-down'; plane.add(td); }
  // dorsal fin fillet
  const ds = new THREE.Shape(); ds.moveTo(-5.2, topY(5.2, 0) - 0.02); ds.quadraticCurveTo(-6.0, topY(6.0, 0) + 0.06, -6.45, 1.5); ds.lineTo(-6.6, 1.25); ds.lineTo(-5.2, topY(5.2, 0) - 0.04);
  const dorsal = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(ds, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3 }), M.paint)); dorsal.position.z = -0.025; plane.add(dorsal);
  // beacon on top of the fin, white light on the tail cone
  const bea = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M.redLens); bea.scale.set(1, 1.4, 1); bea.position.copy(P(7.72, 2.69, 0)); plane.add(bea); api.beacon = bea;
}

// ---------------- propeller (76 in two-blade, fixed pitch) and spinner ----------------
function buildProp(M, plane, api, DM) {
  const hubC = new THREE.Vector3(-0.12, 1.2, 0);
  const prop = new THREE.Group(); prop.position.copy(hubC); prop.rotation.x = 68 * deg; plane.add(prop); api.prop = prop;
  const af = naca(0.04, 0.3, 0.11), pitch = 1.52;
  for (const k of [0, 1]) {
    const fr = [];
    for (let i = 0; i <= 22; i++) {
      const r = 0.16 + (0.965 - 0.16) * (i / 22), beta = Math.atan(pitch / (2 * Math.PI * r));
      let c = 0.155 - 0.04 * ((r - 0.16) / 0.8); const kk = 1 - 0.45 * ((r - 0.16) / 0.8); let tipF = 1;
      if (r > 0.88) { tipF = Math.sqrt(Math.max(0.02, 1 - ((r - 0.88) / 0.087) ** 2)); c *= tipF; }
      if (r < 0.22) c *= 0.55 + 0.45 * ((r - 0.16) / 0.06);
      const C = new THREE.Vector3(-Math.sin(beta), 0, -Math.cos(beta)), U = new THREE.Vector3(Math.cos(beta), 0, -Math.sin(beta));
      fr.push({ L: new THREE.Vector3(0, r, 0).addScaledVector(C, -0.35 * c), C, U, c, k: kk * Math.max(0.4, tipF) });
    }
    const geo = liftingLoft(fr, af, 0, 1, 16);
    const blade = sh(new THREE.Mesh(geo, M.prop)); blade.rotation.x = k * Math.PI; prop.add(blade);
  }
  // Paint as on McCauley/Hartzell aluminium props: grey on the cambered front side, flat black on the face the pilot sees
  // (so it doesn't glare), and white tip stripes on the front side only. Edges are drawn in the shader so they stay crisp.
  M.prop.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vBP; varying vec3 vBN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBP = position; vBN = objectNormal;');
    sh.fragmentShader = 'varying vec3 vBP; varying vec3 vBN;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pr = length(vBP.yz), cam = smoothstep(-0.25, 0.25, normalize(vBN).x), aw = fwidth(pr) * 1.2;
        float tip = smoothstep(0.858 - aw, 0.858 + aw, pr) * cam;
        vec3 grey = vec3(0.12, 0.125, 0.13), black = vec3(0.011, 0.011, 0.012), white = vec3(0.82, 0.82, 0.8);
        diffuseColor.rgb = mix(mix(black, grey, cam), white, tip);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.72, mix(0.42, 0.36, tip), cam);');
  };
  M.prop.customProgramCacheKey = () => 'propblade';
  const spn = spinner(M, DM); spn.scale.x = 0.75; spn.position.x = -0.1; prop.add(spn);
}

// ---------------- exterior details ----------------
function buildDetails(M, plane, api) {
  // exhaust stack under the cowl
  const ex = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.16, 16, 1, true), M.chromeDark)); ex.position.copy(P(1.3, 0.72, 0.22)); ex.rotation.z = 0.5; plane.add(ex);
  // comm antennas on the cabin top behind the wing, nav antenna on the fin
  for (const z of [-0.1, 0.1]) { const a = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.009, 0.55, 8), M.dark)); a.position.copy(P(4.55, topY(4.55, z) + 0.25, z)); a.rotation.z = 0.45; plane.add(a); }
  // pitot tube under the left wing
  const wf = api.wingFrame(-2.25); const pb = wf.L.clone().addScaledVector(wf.C, 0.35).addScaledVector(wf.U, -0.07);
  const pm = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 10), M.chromeDark)); pm.rotation.z = Math.PI / 2; pm.position.copy(pb).add(new THREE.Vector3(0.12, -0.05, 0)); plane.add(pm);
  const pv = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.07, 10), M.chromeDark)); pv.position.copy(pb).add(new THREE.Vector3(0, -0.02, 0)); plane.add(pv);
  // landing and taxi light lens in the left wing leading edge
  const lf = api.wingFrame(-1.45); const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.07), M.whiteLens); lens.position.copy(lf.L).add(new THREE.Vector3(0.003, -0.012, 0)); lens.rotation.y = Math.PI / 2; plane.add(lens);
}

// ---------------- cabin, panel and controls ----------------
const PX = -1.93; // instrument panel face
const PZ0 = -0.53, PZ1 = 0.53, PY0 = 0.975, PY1 = 1.53;

// Panel layout of the 1998-2004 Cessna 172S with round-dial instruments (POH Section 7, Figure 7-2): the engine
// instruments in a column on the far left under the digital clock, the annunciator panel above the flight
// instruments, the six-pack in front of the pilot with the tachometer to the right of the control wheel, the nav
// indicators beside it, the radio stack in the centre (audio panel, GPS, two nav/coms, transponder; the optional ADF
// is left out) and the glove box on the right.
const R6 = 0.040, RT = 0.034, RE = 0.0215;
const INSTR = [
  ['asi', -0.395, 1.405, R6], ['ai', -0.3, 1.405, R6], ['alt', -0.205, 1.405, R6],
  ['tc', -0.395, 1.305, R6], ['hi', -0.3, 1.305, R6], ['vsi', -0.205, 1.305, R6],
  ['tach', -0.205, 1.205, RT], ['cdi-gs', -0.112, 1.405, RT], ['cdi', -0.112, 1.305, RT],
  ['clock', -0.487, 1.492, RE], ['fuel', -0.487, 1.435, RE], ['oil', -0.487, 1.38, RE], ['egtff', -0.487, 1.325, RE], ['vacamp', -0.487, 1.27, RE],
];
const STACK = [-0.037, 1.246, 0.127, 1.491]; // radio stack opening: z0, y0, z1, y1
const GLOVE = [0.2, 1.05, 0.49, 1.245];
const BEVEL = 0.0012, PANEL_T = 0.003;

// The panel is a 3 mm moulded sheet with real holes: instruments sit behind it, so their dials are recessed and the
// hole edges are softly rounded. Texture coordinates come straight from the panel position (z, y).
function panelGeometry() {
  const s = new THREE.Shape(); s.moveTo(PZ0, PY0); s.lineTo(PZ1, PY0); s.lineTo(PZ1, PY1); s.lineTo(PZ0, PY1); s.closePath();
  for (const [, z, y, r] of INSTR) { const h = new THREE.Path(); h.absarc(z, y, r * HOLE + BEVEL, 0, Math.PI * 2, true); s.holes.push(h); }
  { const [z0, y0, z1, y1] = STACK, h = new THREE.Path(); h.moveTo(z0 - BEVEL, y0 - BEVEL); h.lineTo(z0 - BEVEL, y1 + BEVEL); h.lineTo(z1 + BEVEL, y1 + BEVEL); h.lineTo(z1 + BEVEL, y0 - BEVEL); h.closePath(); s.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: PANEL_T, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 2, curveSegments: 56 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - PZ0) / (PZ1 - PZ0), (pos.getY(i) - PY0) / (PY1 - PY0));
  return geo;
}

// Base colour, sub-panel seams and the moulded grain of the panel plastic.
function panelTexture() {
  const Wd = 2048, H = 1072, sc = Wd / (PZ1 - PZ0);
  const px = (z) => (z - PZ0) * sc, py = (y) => (PY1 - y) * sc;
  const r = rng(7);
  return canvasTex(Wd, H, (g) => {
    g.fillStyle = '#464644'; g.fillRect(0, 0, Wd, H);
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.035})`; g.fillRect(r() * Wd, r() * H, 2, 2); }
    // sub-panels: a dark seam with a faint highlight on its lower edge
    const seam = (z0, y1, z1, y0) => { const x = px(z0), y = py(y1), w = px(z1) - x, h = py(y0) - y; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, h - 6); };
    seam(-0.525, 1.524, -0.068, 1.163);     // pilot's instrument panel
    seam(-0.525, 1.158, -0.068, 0.98);      // switch panel
    seam(0.142, 1.524, 0.525, 1.258);       // right panel
    seam(-0.063, 1.24, 0.137, 0.98);        // engine controls
    // circuit breakers along the bottom right
    for (let i = 0; i < 12; i++) { const x = px(0.215 + i * 0.022), y = py(1.012); g.fillStyle = '#121314'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#4A4C4E'; g.beginPath(); g.arc(x - 2, y - 2, 4, 0, 7); g.fill(); }
  });
}
function grainTex() {
  const r = rng(19);
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 128 + (r() - 0.5) * 120; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.2, 0, 7); g.fill(); }
  }, { repeat: true, srgb: false });
  t.repeat.set(30, 16); return t;
}

// Crisp printed labels: small transparent decals laid on the panel, drawn at ~9 px per mm so they stay sharp up close.
// draw(lab) places text in metres from the decal centre (+x = pilot's right, +y = up).
function decal(cab, w, h, z, y, draw, { ppm = 9000, color = '#ECECE6' } = {}) {
  const cw = Math.round(w * ppm), ch = Math.round(h * ppm);
  const t = canvasTex(cw, ch, (g) => {
    const lab = (txt, x, yy, size = 0.0042, o = {}) => {
      g.save(); g.translate((x + w / 2) * ppm, (h / 2 - yy) * ppm); if (o.rot) g.rotate(o.rot); g.scale(o.cond ?? 0.9, 1);
      g.fillStyle = o.c || color; g.font = `bold ${Math.round((size / 0.72) * ppm)}px "Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif`;
      g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; g.fillText(txt, 0, (size / 2) * ppm); g.restore();
    };
    const line = (x0, y0, x1, y1, wd = 0.0006, c = color) => { g.strokeStyle = c; g.lineWidth = wd * ppm; g.beginPath(); g.moveTo((x0 + w / 2) * ppm, (h / 2 - y0) * ppm); g.lineTo((x1 + w / 2) * ppm, (h / 2 - y1) * ppm); g.stroke(); };
    draw(lab, line);
  }, { aniso: 8 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dialMaterial(t, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.75 }));
  m.rotation.y = -Math.PI / 2; m.position.set(PX - 0.0003, y, z); cab.add(m); return m;
}

// Panel screws: black Phillips heads, drawn as one instanced mesh.
function screwHeads(cab, M, list) {
  const tex = canvasTex(64, 64, (g) => { g.fillStyle = '#2A2C2E'; g.fillRect(0, 0, 64, 64); const gr = g.createRadialGradient(24, 22, 2, 32, 32, 32); gr.addColorStop(0, '#55585B'); gr.addColorStop(1, '#1C1D1F'); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 32, 0, 7); g.fill(); g.strokeStyle = '#08090A'; g.lineWidth = 7; g.beginPath(); g.moveTo(32, 12); g.lineTo(32, 52); g.moveTo(12, 32); g.lineTo(52, 32); g.stroke(); });
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.5, envMapIntensity: 0.4 }), side = new THREE.MeshStandardMaterial({ color: '#202224', roughness: 0.5, metalness: 0.5 });
  const geo = new THREE.CylinderGeometry(0.0021, 0.0023, 0.0011, 16);
  const im = new THREE.InstancedMesh(geo, [side, top, side], list.length), o = new THREE.Object3D();
  list.forEach(([z, y, a = 0], i) => { o.position.set(PX - 0.00055, y, z); o.rotation.set(a, 0, Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  cab.add(im); return im;
}

function buildCabin(M, plane, api) {
  const cab = new THREE.Group(); plane.add(cab); api.cabin = cab;
  const P2 = (z, y, dx = 0) => new THREE.Vector3(PX - dx, y, z);
  // floor and firewall closeout
  // floor, toe board and rear bulkhead are cut to the inside of the skin so none of them can show through it
  const floor = new THREE.Mesh(cabinFloor(1.93, 4.29, 0.80), M.carpet); floor.receiveShadow = true; cab.add(floor);
  const fw = new THREE.Mesh(crossPanel(-(PX + 0.01), 0.7, 0.98, { facing: -1 }), M.carpet); cab.add(fw);
  // rear bulkhead (baggage area)
  const bh = new THREE.Mesh(crossPanel(4.3, 0.7, 1.9, { facing: 1 }), M.seatDark); cab.add(bh);

  // the panel sheet, with holes for the instruments and the radio stack
  const grain = grainTex();
  const panel = new THREE.Mesh(panelGeometry(), std('#FFFFFF', { map: panelTexture(), bumpMap: grain, bumpScale: 0.35, roughness: 0.82, envMapIntensity: 0.16 }));
  panel.rotation.y = -Math.PI / 2; panel.position.set(PX + PANEL_T + BEVEL, 0, 0); panel.receiveShadow = true; cab.add(panel);
  // a dark box behind the panel closes off every hole
  const backing = new THREE.Mesh(new THREE.BoxGeometry(0.004, PY1 - PY0, PZ1 - PZ0), std('#060708', { roughness: 1, envMapIntensity: 0 })); backing.position.set(PX + 0.06, (PY0 + PY1) / 2, 0); cab.add(backing);
  // glareshield hood
  cab.add(glareshield(M));

  const C = api.controls = {};
  const mount = (obj, z, y, dx = 0.0) => { obj.rotation.y = -Math.PI / 2; obj.position.copy(P2(z, y, dx)); cab.add(obj); return obj; };
  const G = api.gauges = {};
  const screws = [];
  const lift = (n, gg, h) => { n.position.z = -FACE + h; gg.add(n); attachShadow(n); return n; };
  for (const [type, z, y, r] of INSTR) for (const a of [45, 135, 225, 315]) screws.push([z + Math.sin(a * deg) * r * 1.42, y + Math.cos(a * deg) * r * 1.42, a * 0.37]);

  // ---- six-pack ----
  for (const [type, z, y] of INSTR.slice(0, 6)) {
    if (type === 'ai') {
      const gg = gauge(M, R6, null);
      const ball = new THREE.Mesh(new THREE.CircleGeometry(R6 * 1.25, 72), dialMaterial(faceTexture('ai-ball')));
      const ballHold = new THREE.Group(); ballHold.position.z = -FACE; ballHold.add(ball); gg.add(ballHold);
      const mask = new THREE.Mesh(new THREE.RingGeometry(R6 * 0.999, R6 * 1.3, 72), M.bezelInner); mask.position.z = -FACE + 0.0018; gg.add(mask);
      const ring = new THREE.Mesh(new THREE.CircleGeometry(R6, 72), dialMaterial(faceTexture('ai-ring'), { transparent: true })); ring.position.z = -FACE + 0.0026; gg.add(ring);
      const sym = new THREE.Mesh(new THREE.CircleGeometry(R6, 72), dialMaterial(faceTexture('ai-symbol'), { transparent: true, roughness: 0.6 })); sym.position.z = -FACE + 0.0048; gg.add(sym);
      ball.rotation.z = 7 * deg; ball.position.y = -0.004; // gyro at rest: not erect yet
      G.ai = { group: mount(gg, z, y), ball, ring };
      const k = knob(M, 0.0075, 0.011); k.position.set(0, -R6 * 1.2, -0.001); gg.add(k);
    } else if (type === 'hi') {
      const gg = gauge(M, R6, null);
      const back = new THREE.Mesh(new THREE.CircleGeometry(R6, 48), M.bezelInner); back.position.z = -FACE; gg.add(back);
      const card = new THREE.Mesh(new THREE.CircleGeometry(R6, 72), dialMaterial(faceTexture('hi-card'), { transparent: true })); card.position.z = -FACE + 0.0008; gg.add(card);
      const top = new THREE.Mesh(new THREE.CircleGeometry(R6, 72), dialMaterial(faceTexture('hi-glass'), { transparent: true, roughness: 0.6 })); top.position.z = -FACE + 0.004; gg.add(top);
      const k = knob(M, 0.0085, 0.013); k.position.set(-R6 * 0.98, -R6 * 0.98, -0.001); gg.add(k); k.name = 'Heading indicator knob';
      G.hi = { group: mount(gg, z, y), card, knob: k };
    } else {
      const gg = gauge(M, R6, faceTexture(type)); mount(gg, z, y);
      const nd = needle(M, R6 * 0.86, 0.0022); G[type] = { group: gg, needle: lift(nd, gg, 0.0026) };
      if (type === 'alt') {
        // three pointers: hundreds (long), thousands (short, wide) and ten-thousands (thin, with a triangle at the rim)
        const n2 = needle(M, R6 * 0.55, 0.0036, 0.18); G.alt.needle2 = lift(n2, gg, 0.0019);
        const n3 = new THREE.Group(); const stem = new THREE.Mesh(new THREE.PlaneGeometry(0.0009, R6 * 0.86), M.needle); stem.position.y = R6 * 0.43; n3.add(stem);
        const tri = new THREE.Shape(); tri.moveTo(0, R6 * 0.95); tri.lineTo(-0.0032, R6 * 0.8); tri.lineTo(0.0032, R6 * 0.8); tri.closePath(); n3.add(new THREE.Mesh(new THREE.ShapeGeometry(tri), M.needle));
        n3.position.z = -FACE + 0.0012; gg.add(n3); G.alt.needle3 = n3;
        const kw = lcd(256, 84, '#F2F2EE', { bg: '#050505', glow: 0 }); const win = new THREE.Mesh(new THREE.PlaneGeometry(R6 * 0.42, R6 * 0.14), dialMaterial(kw)); win.position.set(R6 * 0.41, 0, -FACE + 0.0003); gg.add(win); G.alt.window = kw;
        kw.userData.draw(['29.92'], true);
        const k = knob(M, 0.0085, 0.013); k.position.set(-R6 * 0.98, -R6 * 0.98, -0.001); gg.add(k); k.name = 'Altimeter setting knob'; G.alt.knob = k;
      }
      if (type === 'tc') {
        nd.visible = false; if (nd.userData.shadow) nd.userData.shadow.visible = false;
        const symT = canvasTex(512, 160, (g) => { g.fillStyle = '#F2F2EE'; g.strokeStyle = '#F2F2EE'; g.lineCap = 'round'; g.lineWidth = 20; g.beginPath(); g.moveTo(14, 92); g.lineTo(498, 92); g.stroke(); g.beginPath(); g.arc(256, 92, 34, 0, 7); g.fill(); g.lineWidth = 16; g.beginPath(); g.moveTo(256, 60); g.lineTo(256, 18); g.moveTo(222, 30); g.lineTo(290, 30); g.stroke(); });
        const plane2 = new THREE.Mesh(new THREE.PlaneGeometry(R6 * 1.36, R6 * 0.425), dialMaterial(symT, { transparent: true, roughness: 0.6 })); plane2.position.z = -FACE + 0.0028; gg.add(plane2); G.tc.symbol = plane2;
        const ballM = new THREE.Mesh(new THREE.SphereGeometry(0.0041, 16, 12), std('#0B0B0B', { roughness: 0.3 })); ballM.position.set(0, -R6 * 0.42, -FACE + 0.0012); gg.add(ballM); G.tc.ball = ballM;
      }
    }
  }
  // ---- tachometer (with its hour meter) and the two nav indicators ----
  { const gg = gauge(M, RT, faceTexture('tach')); mount(gg, -0.205, 1.205); const nd = needle(M, RT * 0.86, 0.002); G.tach = { needle: lift(nd, gg, 0.0026) }; nd.rotation.z = -tachAngle(0);
    const dr = drum(); const win = new THREE.Mesh(new THREE.PlaneGeometry(RT * 0.52, RT * 0.13), dialMaterial(dr)); win.position.set(0, -RT * 0.345, -FACE + 0.0003); gg.add(win); G.tach.drum = dr; }
  for (const [type, z, y] of INSTR.filter((i) => i[0].startsWith('cdi'))) {
    const gg = gauge(M, RT, faceTexture(type)); mount(gg, z, y);
    const card = new THREE.Mesh(new THREE.CircleGeometry(RT, 72), dialMaterial(faceTexture('obs-card'), { transparent: true })); card.position.z = -FACE + 0.0006; gg.add(card);
    const cdi = new THREE.Mesh(new THREE.PlaneGeometry(0.0013, RT * 1.18), M.needle); cdi.position.z = -FACE + 0.0024; gg.add(cdi);
    const flag = (txt, x, yy, col) => { const t = canvasTex(128, 48, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 48); g.fillStyle = col === '#F2F2EE' ? '#111' : '#FFF'; g.font = 'bold 30px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 26); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(RT * 0.34, RT * 0.13), dialMaterial(t)); m.position.set(x, yy, -FACE + 0.0016); gg.add(m); return m; };
    flag('TO', RT * 0.26, RT * 0.24, '#F2F2EE');
    if (type === 'cdi-gs') { const gs = new THREE.Mesh(new THREE.PlaneGeometry(RT * 1.18, 0.0013), M.needle); gs.position.z = -FACE + 0.002; gs.position.y = RT * 0.42; gg.add(gs); flag('GS', RT * 0.5, -RT * 0.48, '#D8312A'); }
    const k = knob(M, 0.0075, 0.011); k.position.set(-RT * 1.0, -RT * 1.0, -0.001); gg.add(k);
    card.rotation.z = 95 * deg; // course selected: 095, the heading flown
    (G.cdis = G.cdis || []).push({ card, needle: cdi });
  }
  // ---- engine instruments (dual gauges), and the digital clock above them ----
  const duals = {};
  for (const [type, z, y] of INSTR.filter((i) => DUALS[i[0]])) {
    const gg = gauge(M, RE, faceTexture(type, 512)); mount(gg, z, y);
    const side = (sgn) => { const n = needle(M, RE * DUAL.LEN, 0.0013, 0.16); n.position.x = sgn * RE * DUAL.PIVOT; lift(n, gg, 0.0022); n.userData.sgn = sgn; n.rotation.z = sgn < 0 ? -Math.PI / 2 - DUAL.SWEEP / 2 : Math.PI / 2 + DUAL.SWEEP / 2; return n; };
    duals[type] = { L: side(-1), R: side(1) };
  }
  G.fuelL = duals.fuel.L; G.fuelR = duals.fuel.R; G.oilT = duals.oil.L; G.oilP = duals.oil.R; G.egt = duals.egtff.L; G.ff = duals.egtff.R; G.vac = duals.vacamp.L; G.amps = duals.vacamp.R;
  { const [, z, y] = INSTR.find((i) => i[0] === 'clock'); const gg = gauge(M, RE, faceTexture('clock', 512)); mount(gg, z, y);
    const t = lcd(320, 120, '#16191A', { bg: '#8E9886', glow: 0 }); const win = new THREE.Mesh(new THREE.PlaneGeometry(RE * 1.18, RE * 0.44), dialMaterial(t)); win.position.z = -FACE + 0.0004; gg.add(win); G.clock = { tex: t, shown: '' };
    for (const sx of [-1, 1]) { const b = box(0.006, 0.003, 0.003, M.knob, 0.001); b.position.set(sx * RE * 0.42, -RE * 0.62, -FACE + 0.0015); gg.add(b); } }

  // annunciator panel
  const ann = ['L LOW FUEL R', 'OIL PRESS', 'L VAC R', 'VOLTS'], annCol = ['#F2B21B', '#FF3B30', '#F2B21B', '#FF3B30'];
  G.annunciators = ann.map((t, i) => {
    const tex = canvasTex(256, 64, (g) => { g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, 256, 64); g.fillStyle = annCol[i]; g.font = 'bold 30px Helvetica, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 34); });
    const m = new THREE.MeshStandardMaterial({ color: '#333', map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0, roughness: 0.3 });
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.0115), m); mount(lamp, -0.37 + i * 0.048, 1.49, 0.0039); return { m, lit: i > 0 };
  });
  { const fr = box(0.004, 0.017, 0.198, M.bezel, 0.0015); fr.position.set(PX - 0.0015, 1.49, -0.298); cab.add(fr); }

  // ---- radio stack: faceplates flush with the panel ----
  const face = std('#1E1F21', { roughness: 0.55, ...IN }), btn = std('#2E3033', { roughness: 0.5, ...IN });
  const xf = PX - 0.007; // front of the faceplates
  const bezelBlack = std('#050505', { roughness: 0.4 });
  const screen = (w, h, y, z, tex) => { const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 1, roughness: 0.25, envMapIntensity: 0.3 })); d.rotation.y = -Math.PI / 2; d.position.set(xf - 0.0005, y, z); cab.add(d);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.004, h + 0.004), bezelBlack); fr.rotation.y = -Math.PI / 2; fr.position.set(xf - 0.0002, y, z); cab.add(fr); return d; };
  const dualKnob = (y, z) => { const k1 = knob(M, 0.0088, 0.008); k1.rotation.y = -Math.PI / 2; k1.position.set(xf, y, z); cab.add(k1); const k2 = knob(M, 0.0058, 0.016); k2.rotation.y = -Math.PI / 2; k2.position.set(xf, y, z); cab.add(k2); };
  const button = (y, z, w = 0.009, h = 0.0055, mat = btn) => { const b = box(0.004, h, w, mat, 0.0012); b.position.set(xf - 0.0015, y, z); cab.add(b); return b; };
  const zc = (STACK[0] + STACK[2]) / 2, units = [['audio', 0.033], ['gps', 0.05], ['com1', 0.052], ['com2', 0.052], ['xpdr', 0.04]];
  G.radios = [];
  let top = STACK[3] - 0.0015;
  for (const [id, h] of units) {
    const y = top - h / 2; top -= h + 0.0035;
    const plate = box(0.012, h, STACK[2] - STACK[0] - 0.003, face, 0.0015); plate.position.set(xf + 0.006, y, zc); cab.add(plate);
    if (id === 'audio') {
      ['#3E7BD8', '#F2A51B', '#F2F2EE'].forEach((c, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.0028, 16), std(c, { emissive: c, emissiveIntensity: 0.15 })); l.rotation.y = -Math.PI / 2; l.position.set(xf - 0.0003, y + 0.006, STACK[0] + 0.012 + i * 0.009); cab.add(l); });
      for (let i = 0; i < 9; i++) button(y - 0.004, STACK[0] + 0.05 + i * 0.0105, 0.0085, 0.008);
      const k = knob(M, 0.0065, 0.01); k.rotation.y = -Math.PI / 2; k.position.set(xf, y, STACK[2] - 0.012); cab.add(k);
      continue;
    }
    const lines = { gps: ['TRK 095°', 'GS 117 KT'], com1: ['122.80', '121.50', '110.50', '114.30'], com2: ['118.30', '120.75', '113.90', '116.80'], xpdr: ['1200', 'ALT'] }[id];
    const tex = lcd(id === 'gps' ? 512 : 768, id === 'gps' ? 224 : 112, '#FFB347', { rows: id === 'gps' });
    if (id === 'gps') { screen(0.085, 0.03, y + 0.005, zc, tex); for (let i = 0; i < 6; i++) button(y - 0.017, zc - 0.03 + i * 0.012); dualKnob(y + 0.004, STACK[0] + 0.012); dualKnob(y + 0.004, STACK[2] - 0.012); }
    else if (id === 'xpdr') { screen(0.07, 0.014, y + 0.008, zc + 0.012, tex); for (let i = 0; i < 8; i++) button(y - 0.009, zc - 0.03 + i * 0.0095, 0.0075); const k = knob(M, 0.008, 0.011); k.rotation.y = -Math.PI / 2; k.position.set(xf, y, STACK[0] + 0.014); cab.add(k); }
    else { screen(0.112, 0.016, y + 0.009, zc, tex); for (const dz of [-0.03, 0.03]) button(y - 0.008, zc + dz, 0.008, 0.005); dualKnob(y - 0.006, STACK[0] + 0.012); dualKnob(y - 0.006, STACK[2] - 0.012); }
    tex.userData.draw(lines, false); G.radios.push({ tex, lines });
  }

  // ---- printed labels ----
  decal(cab, 0.40, 0.022, -0.33, 1.141, (lab) => {
    lab('MASTER', -0.46 + 0.33, 0, 0.0036); lab('AVIONICS', -0.40 + 0.33, 0, 0.0033);
    ['BCN', 'LAND', 'TAXI', 'NAV', 'STROBE'].forEach((t, i) => lab(t, -0.335 + i * 0.034 + 0.33, 0, 0.0033));
    lab('PITOT', -0.165 + 0.33, 0.0028, 0.0028); lab('HEAT', -0.165 + 0.33, -0.0028, 0.0028);
  });
  decal(cab, 0.40, 0.014, -0.33, 1.064, (lab) => { lab('BAT', -0.469 + 0.33, 0, 0.003); lab('ALT', -0.451 + 0.33, 0, 0.003); lab('BUS 1', -0.409 + 0.33, 0, 0.0026); lab('BUS 2', -0.391 + 0.33, 0, 0.0026); });
  // ignition switch positions, at the angles the key turns to
  decal(cab, 0.09, 0.075, -0.465, 1.205, (lab) => { ['OFF', 'R', 'L', 'BOTH', 'START'].forEach((t, i) => { const a = i * 30 * deg; lab(t, Math.sin(a) * 0.029, Math.cos(a) * 0.029, 0.0029, { rot: a }); }); });
  decal(cab, 0.18, 0.03, 0.03, 1.072, (lab) => { lab('THROTTLE', -0.05, 0.002, 0.0036); lab('MIXTURE', 0.045, 0.002, 0.0036); lab('IDLE CUT-OFF', 0.045, -0.006, 0.0026, { c: '#E05A4E' }); });
  decal(cab, 0.06, 0.15, 0.158, 1.14, (lab) => { lab('FLAPS', 0.01, 0.063, 0.0036); ['0°', '10°', '20°', 'FULL'].forEach((t, i) => lab(t, -0.0135, 0.04 - i * 0.03, 0.0028, { align: 'right' })); });
  decal(cab, 0.30, 0.012, 0.335, 0.997, (lab) => lab('CIRCUIT BREAKERS', 0, 0, 0.0028, { c: '#C9CCCF' }));

  // glove box door on the right panel
  { const [z0, y0, z1, y1] = GLOVE; const door = box(0.005, y1 - y0, z1 - z0, std('#464644', { roughness: 0.82, bumpMap: grain, bumpScale: 0.35, envMapIntensity: 0.16 }), 0.004); door.position.set(PX - 0.0015, (y0 + y1) / 2, (z0 + z1) / 2); cab.add(door);
    const latch = box(0.008, 0.012, 0.045, std('#2A2B2D', { roughness: 0.5, ...IN }), 0.003); latch.position.set(PX - 0.006, y1 - 0.02, (z0 + z1) / 2); cab.add(latch); }
  // screws: four round each instrument, and along the sub-panel edges
  for (const [z, y] of [[-0.515, 1.515], [-0.075, 1.515], [-0.515, 1.17], [-0.075, 1.17], [0.152, 1.515], [0.515, 1.515], [0.152, 1.268], [0.515, 1.268], [-0.515, 0.99], [-0.075, 0.99], [-0.052, 1.23], [0.126, 1.23]]) screws.push([z, y, z * 7]);
  screwHeads(cab, M, screws);

  // ---- switches ----
  const rocker = (z, y, color, name) => {
    const g = new THREE.Group(); g.position.set(PX - 0.006, y, z); cab.add(g);
    const r = box(0.014, 0.032, 0.012, std(color, { roughness: 0.4, ...IN }), 0.003); g.add(r); g.name = name; g.userData.rocker = r; r.rotation.z = 0.25; return g;
  };
  const master = new THREE.Group(); master.name = 'Master switch';
  for (const dz of [-0.009, 0.009]) { const r = rocker(-0.46 + dz, 1.1, '#C8231C', 'Master switch'); cab.remove(r); master.add(r); r.position.z = dz; }
  master.position.set(0, 0, -0.46); master.children.forEach((c) => (c.position.set(PX - 0.006, 1.1, c.position.z))); cab.add(master); master.position.set(0, 0, -0.46);
  C.master = master;
  const avi = new THREE.Group(); avi.name = 'Avionics switch';
  for (const dz of [-0.009, 0.009]) { const r = rocker(dz, 1.1, '#D9D7D0', 'Avionics switch'); cab.remove(r); r.position.set(PX - 0.006, 1.1, dz); avi.add(r); }
  avi.position.z = -0.40; cab.add(avi); C.avionics = avi;
  for (let i = 0; i < 6; i++) rocker(-0.335 + i * 0.034, 1.1, '#222426', 'Light switch');
  // ignition (magneto) key
  const ign = new THREE.Group(); ign.position.set(PX - 0.004, 1.205, -0.465); cab.add(ign); ign.name = 'Ignition switch';
  const esc = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 32), M.chromeDark)); esc.rotation.z = Math.PI / 2; ign.add(esc);
  const key = new THREE.Group(); ign.add(key); const kb = box(0.01, 0.034, 0.006, M.chrome, 0.002); kb.position.x = -0.012; key.add(kb); const kh = box(0.006, 0.024, 0.026, M.dark, 0.004); kh.position.set(-0.018, 0.02, 0); key.add(kh);
  C.ignition = ign; C.key = key; key.rotation.x = 0;
  // throttle (black, smooth) and mixture (red, ribbed)
  const plunger = (z, y, color, ribs, name) => {
    const g = new THREE.Group(); g.position.set(PX, y, z); cab.add(g); g.name = name;
    const shaft = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 12), M.chrome)); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.05; g.add(shaft);
    const k = sh(new THREE.Mesh(new THREE.CylinderGeometry(ribs ? 0.016 : 0.019, ribs ? 0.016 : 0.019, ribs ? 0.022 : 0.026, 28), std(color, { roughness: 0.35, ...IN }))); k.rotation.z = Math.PI / 2; k.position.x = -0.02; g.add(k);
    if (ribs) for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.0162, 0.0012, 4, 28), std(color, IN)); t.rotation.y = Math.PI / 2; t.position.x = -0.012 - i * 0.004; g.add(t); }
    const coll = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 20), M.chromeDark)); coll.rotation.z = Math.PI / 2; coll.position.x = -0.002; cab.add(coll); coll.position.set(PX - 0.004, y, z);
    return g;
  };
  C.throttle = plunger(-0.02, 1.11, '#141414', false, 'Throttle'); C.mixture = plunger(0.075, 1.11, '#C8231C', true, 'Mixture');
  // throttle friction lock: a knurled ring at the panel around the throttle shaft
  const fl = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 24), M.chromeDark)); fl.rotation.z = Math.PI / 2; fl.position.set(PX - 0.012, 1.11, -0.02); cab.add(fl);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, k = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.0015, 0.0015), M.chrome); k.position.set(PX - 0.012, 1.11 + Math.cos(a) * 0.0162, -0.02 + Math.sin(a) * 0.0162); cab.add(k); }
  // flap lever with detents and position pointer
  const flapG = new THREE.Group(); flapG.position.set(PX - 0.005, 1.14, 0.168); cab.add(flapG); flapG.name = 'Flap lever';
  const slot = box(0.004, 0.11, 0.008, M.bezelInner, 0.001); slot.position.set(PX - 0.002, 1.135, 0.168); cab.add(slot);
  const flapKnob = new THREE.Group(); flapG.add(flapKnob);
  const stem = box(0.03, 0.006, 0.006, M.chromeDark, 0.001); stem.position.x = -0.015; flapKnob.add(stem);
  const fk = new THREE.Shape(); fk.moveTo(-0.022, -0.006); fk.lineTo(0.022, -0.006); fk.quadraticCurveTo(0.028, 0, 0.018, 0.008); fk.lineTo(-0.022, 0.004); fk.closePath();
  const fkm = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(fk, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), std('#E8E6E0', { roughness: 0.4, ...IN })));
  fkm.rotation.y = -Math.PI / 2; fkm.position.set(-0.034, 0, -0.004); flapKnob.add(fkm);
  const fptr = box(0.003, 0.004, 0.012, std('#F28A1C', { emissive: '#552800' }), 0.001); fptr.position.set(PX - 0.004, 1.18, 0.153); cab.add(fptr);
  C.flap = flapG; C.flapKnob = flapKnob; C.flapPtr = fptr;

  // center pedestal: elevator trim wheel and its indicator, fuel selector on the floor
  const ped = box(0.12, 0.15, 0.1, std('#2E3033', { roughness: 0.7, ...IN }), 0.015); ped.position.set(PX - 0.09, 0.875, 0); cab.add(ped);
  const trim = new THREE.Group(); trim.position.set(PX - 0.1, 0.935, -0.0); cab.add(trim); trim.name = 'Elevator trim wheel';
  const tw = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.022, 40), std('#1A1B1C', { roughness: 0.6, ...IN }))); tw.rotation.x = Math.PI / 2; trim.add(tw);
  for (let i = 0; i < 24; i++) { const n = box(0.006, 0.008, 0.024, M.knob, 0.001); const a = (i / 24) * Math.PI * 2; n.position.set(Math.cos(a) * 0.068, Math.sin(a) * 0.068, 0); n.rotation.z = a; trim.add(n); }
  const stripe = box(0.03, 0.006, 0.0225, std('#E8E6E0', IN), 0.001); stripe.position.set(0.045, 0, 0); trim.add(stripe);
  C.trim = trim; C.trimWheel = trim;
  const tind = box(0.008, 0.004, 0.01, std('#F28A1C', { emissive: '#552800' }), 0.001); tind.position.set(PX - 0.07, 0.955, 0.058); cab.add(tind); C.trimInd = tind;
  const tscale = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.07), new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#EEE'; for (let i = 0; i < 9; i++) g.fillRect(16, 20 + i * 27, i === 4 ? 40 : 26, 4); g.font = 'bold 22px Helvetica'; g.fillText('UP', 10, 16); g.fillText('DN', 10, 252); }), roughness: 0.6 }));
  tscale.rotation.y = -Math.PI / 2; tscale.rotation.x = 0; tscale.position.set(PX - 0.065, 0.955, 0.066); cab.add(tscale);
  const fs = new THREE.Group(); fs.position.set(-2.27, 0.805, 0); cab.add(fs); fs.name = 'Fuel selector';
  const plate = new THREE.Mesh(new THREE.CircleGeometry(0.07, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#1C1D1F'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = '#EEE'; g.font = 'bold 26px Helvetica'; g.textAlign = 'center'; g.fillText('BOTH', 128, 40); g.save(); g.translate(30, 128); g.rotate(-Math.PI / 2); g.fillText('LEFT', 0, 8); g.restore(); g.save(); g.translate(226, 128); g.rotate(Math.PI / 2); g.fillText('RIGHT', 0, 8); g.restore(); g.fillStyle = '#E0322B'; g.fillText('OFF', 128, 236); }), roughness: 0.6 }));
  plate.rotation.x = -Math.PI / 2; plate.rotation.z = -Math.PI / 2; fs.add(plate);
  const fh = new THREE.Group(); fs.add(fh); const fhb = box(0.11, 0.03, 0.022, std('#C8231C', { roughness: 0.5, ...IN }), 0.008); fhb.position.set(0.0, 0.018, 0); fh.add(fhb);
  const fhp = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 12), std('#EEE', IN)); fhp.rotation.z = -Math.PI / 2; fhp.position.set(0.065, 0.02, 0); fh.add(fhp);
  C.fuel = fs; C.fuelHandle = fh;

  // rudder pedals with toe brakes
  C.pedals = [];
  for (const [z, name] of [[-0.39, 'Left rudder pedal'], [-0.21, 'Right rudder pedal'], [0.21, null], [0.39, null]]) {
    const pg = new THREE.Group(); pg.position.set(-2.0, 0.83, z); cab.add(pg);
    const arm = box(0.02, 0.16, 0.02, M.chromeDark, 0.003); arm.position.set(0, 0.07, 0); pg.add(arm);
    const pad = box(0.022, 0.12, 0.08, std('#2C2D2F', { roughness: 0.7, ...IN }), 0.006); pad.position.set(-0.02, 0.13, 0); pad.rotation.z = -0.5; pg.add(pad);
    pg.rotation.z = 0.15; if (name) { pg.name = name; C.pedals.push(pg); }
  }

  // seats: two front seats on rails, rear bench
  const seat = (z, front = true, w = 0.46) => {
    const g = new THREE.Group(); g.position.set(front ? -2.6 : -3.5, 0, z); cab.add(g);
    const cushion = box(0.48, 0.11, w, M.seat, 0.04); cushion.position.set(0.02, 0.985, 0); cushion.rotation.z = -6 * deg; g.add(cushion);
    const bol = (dz) => { const b = box(0.44, 0.05, 0.05, M.seat, 0.02); b.position.set(0.02, 1.05, dz); b.rotation.z = -6 * deg; g.add(b); };
    if (front) { bol(-w / 2 + 0.02); bol(w / 2 - 0.02); }
    const back = new THREE.Group(); back.position.set(-0.24, 1.02, 0); back.rotation.z = (front ? 14 : 12) * deg; g.add(back);
    const bk = box(0.11, front ? 0.64 : 0.6, w, M.seat, 0.045); bk.position.set(-0.03, front ? 0.33 : 0.31, 0); back.add(bk);
    if (front) { const hr = box(0.1, 0.16, w * 0.62, M.seat, 0.04); hr.position.set(-0.03, 0.74, 0); back.add(hr); const post = box(0.012, 0.08, 0.012, M.chromeDark, 0.002); for (const dz of [-0.07, 0.07]) { const p = post.clone(); p.position.set(-0.03, 0.66, dz); back.add(p); } }
    // the base is kept narrow enough to stay inside the rounded lower corners of the cabin
    const base = box(0.4, front ? 0.14 : 0.1, w * (front ? 0.64 : 0.7), M.seatDark, 0.01); base.position.set(0.02, front ? 0.875 : 0.905, 0); g.add(base);
    if (front) for (const dz of [-0.15, 0.15]) { const rail = box(0.7, 0.02, 0.025, M.chromeDark, 0.003); rail.position.set(0.05, 0.81, dz); g.add(rail); }
    return g;
  };
  C.pilotSeat = seat(-0.27); C.pilotSeat.name = "Pilot's seat"; seat(0.27); seat(0, false, 0.84);
  // shoulder harness hanging from the ceiling by each door
  for (const side of [-1, 1]) {
    const pts = [new THREE.Vector3(-2.95, 1.88, side * 0.4), new THREE.Vector3(-2.92, 1.6, side * 0.47), new THREE.Vector3(-2.86, 1.3, side * 0.42), new THREE.Vector3(-2.82, 1.08, side * 0.4)];
    const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.008, 4), std('#3B3E42', { roughness: 0.9, ...IN })); strap.scale.z = 1; cab.add(strap);
  }

  // control wheels (yokes)
  C.yokes = [];
  for (const z of [-0.3, 0.3]) {
    const mountG = new THREE.Group(); mountG.position.set(PX, 1.262, z); cab.add(mountG);
    const travel = new THREE.Group(); mountG.add(travel);
    const shaft = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.36, 16), M.chrome)); shaft.rotation.z = Math.PI / 2; shaft.position.x = -0.12; travel.add(shaft);
    const boot = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.04, 20), M.knob)); boot.rotation.z = Math.PI / 2; boot.position.x = -0.02; mountG.add(boot);
    const wheel = new THREE.Group(); wheel.position.x = -0.30; travel.add(wheel);
    const hub = sh(new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.06, 0.13, 3, 0.02), M.yokeBar)); wheel.add(hub);
    // centre plate: satin dark metal in a thin bright rim (left plain: no maker's emblem)
    const rim = box(0.003, 0.038, 0.084, M.chromeDark, 0.004); rim.position.x = -0.0255; wheel.add(rim);
    const logo = box(0.003, 0.033, 0.079, std('#3A3D40', { roughness: 0.35, metalness: 0.55, ...IN }), 0.003); logo.position.x = -0.0265; wheel.add(logo);
    // the "ram's horn" grips
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, s * 0.05), new THREE.Vector3(-0.005, -0.01, s * 0.11), new THREE.Vector3(-0.01, 0.02, s * 0.165), new THREE.Vector3(-0.012, 0.08, s * 0.175), new THREE.Vector3(-0.01, 0.115, s * 0.16)]);
      // the grip swells where the hand holds it and is slightly flattened front to back, like the moulded original
      const tg = new THREE.TubeGeometry(curve, 40, 0.017, 18), tp = tg.attributes.position, cpt = new THREE.Vector3(), off = new THREE.Vector3();
      for (let i = 0; i < tp.count; i++) { const u = Math.floor(i / 19) / 40; curve.getPointAt(u, cpt); off.fromBufferAttribute(tp, i).sub(cpt); const f = 0.86 + 0.24 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.7); off.multiplyScalar(f); off.x *= 0.86; tp.setXYZ(i, cpt.x + off.x, cpt.y + off.y, cpt.z + off.z); }
      tg.computeVertexNormals();
      const grip = sh(new THREE.Mesh(tg, M.yoke)); wheel.add(grip);
      const capM = sh(new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), M.yoke)); capM.position.copy(curve.getPoint(1)); wheel.add(capM);
    }
    const ptt = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 10), std('#C8231C', IN))); ptt.position.set(-0.012, 0.09, z < 0 ? -0.17 : 0.17); wheel.add(ptt);
    C.yokes.push({ travel, wheel });
  }
  C.yokes[0].wheel.name = 'Control wheel (yoke)';
  // magnetic compass at the top of the windshield: a housing with a round window, the card floating inside it behind a
  // lubber line. The card reads the way a real one does from the seat: the heading under the line, lower numbers to its right.
  const comp = new THREE.Group(); comp.position.set(-1.99, 1.86, 0.0); cab.add(comp);
  { const hs = new THREE.Shape(), w = 0.07, h = 0.06, r = 0.012;
    hs.moveTo(-w / 2 + r, -h / 2); hs.lineTo(w / 2 - r, -h / 2); hs.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); hs.lineTo(w / 2, h / 2 - r); hs.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    hs.lineTo(-w / 2 + r, h / 2); hs.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); hs.lineTo(-w / 2, -h / 2 + r); hs.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.0225, 0, Math.PI * 2, true); hs.holes.push(hole);
    const front = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.044, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 28 }), M.glare));
    front.rotation.y = -Math.PI / 2; front.position.x = 0.011; comp.add(front);
    const back = box(0.024, 0.06, 0.07, M.glare, 0.01); back.position.x = 0.023; comp.add(back); }
  const cardTex = canvasTex(2048, 128, (g) => {
    g.fillStyle = '#ECECE6'; g.fillRect(0, 0, 2048, 128); g.fillStyle = '#111'; g.strokeStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const names = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
    for (let hdg = 0; hdg < 360; hdg += 5) for (const wrap of [-2048, 0, 2048]) {
      const x = ((360 - hdg) % 360) / 360 * 2048 + wrap; if (x < -80 || x > 2128) continue;
      g.lineWidth = hdg % 10 ? 3 : 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hdg % 10 ? 22 : 34); g.stroke();
      if (hdg % 30 === 0) { g.font = `bold ${names[hdg] ? 66 : 54}px Helvetica, Arial, sans-serif`; g.fillText(names[hdg] || String(hdg / 10), x, 100); }
    }
  });
  const card = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 64, 1, true), dialMaterial(cardTex, { roughness: 0.6 }));
  card.position.set(-0.008, 0, 0); comp.add(card); C.compassCard = card;
  const lubber = new THREE.Mesh(new THREE.PlaneGeometry(0.0009, 0.018), std('#E8501E', { roughness: 0.5 })); lubber.rotation.y = -Math.PI / 2; lubber.position.x = -0.0295; comp.add(lubber);
  const cw = new THREE.Mesh(new THREE.CircleGeometry(0.0225, 32), M.gaugeGlass); cw.rotation.y = -Math.PI / 2; cw.position.x = -0.034; comp.add(cw);
  // eyeball vents in the wing roots
  // fresh-air vents in the wing roots, in the upper front corners of the cabin: a molded bezel and a ribbed nozzle you can pull open
  C.vents = [];
  for (const side of [-1, 1]) {
    const sAt = 2.26, zz = side * 0.4, at = P(sAt, topY(sAt, zz, 0.042) - 0.003, zz);
    const normal = new THREE.Vector3(0, 1.35 - at.y, -zz * 0.9).normalize(); // on the headliner corner, facing down and into the cabin
    const v = new THREE.Group(); v.position.copy(at); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal); cab.add(v); v.name = 'Fresh air vent';
    const plastic = std('#B3AEA4', { roughness: 0.5, ...IN }), dark = std('#2A2B2D', { roughness: 0.6, ...IN });
    const bezel = sh(new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.07, 0.012, 3, 0.005), plastic)); bezel.position.z = 0.004; v.add(bezel);
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 32, 1, true), dark); well.rotation.x = Math.PI / 2; well.position.z = 0.006; v.add(well);
    const nozzle = new THREE.Group(); v.add(nozzle);
    const tube = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.022, 0.045, 32, 1, true), plastic)); tube.rotation.x = Math.PI / 2; tube.position.z = -0.006; nozzle.add(tube);
    for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0222, 0.0012, 6, 32), plastic); ring.position.z = -0.022 + i * 0.008; nozzle.add(ring); }
    const face = new THREE.Mesh(new THREE.RingGeometry(0.008, 0.021, 32), dark); face.position.z = 0.0165; nozzle.add(face);
    const vane = sh(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.003, 0.012), plastic)); vane.position.z = 0.011; nozzle.add(vane);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 16), plastic); hub.rotation.x = Math.PI / 2; hub.position.z = 0.012; nozzle.add(hub);
    nozzle.userData.out = 0; C.vents.push({ group: v, nozzle });
  }
}

// Glareshield: a molded hood over the panel. A rounded lip overhangs the instruments, the top is gently crowned
// side to side and sweeps forward to the windshield base. Finished in a fine black crinkle texture.
function glareshield(M) {
  const prof = [], lipC = [PX - 0.016, 1.552], r = 0.013;
  prof.push([PX + 0.004, 1.528], [PX - 0.004, 1.538]);
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 - (i / 14) * Math.PI; prof.push([lipC[0] + Math.cos(a) * r, lipC[1] + Math.sin(a) * r]); }
  const top = new THREE.QuadraticBezierCurve(new THREE.Vector2(lipC[0], lipC[1] + r), new THREE.Vector2(-1.79, 1.584), new THREE.Vector2(-1.625, 1.594));
  for (let i = 1; i <= 16; i++) { const v = top.getPoint(i / 16); prof.push([v.x, v.y]); }
  prof.push([-1.62, 1.58], [-1.62, 1.52], [PX + 0.004, 1.52]);
  const n = prof.length, segs = 44, half = 0.445, pos = [], uv = [], idx = [];
  let acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  for (let j = 0; j <= segs; j++) {
    const z = -half + (2 * half * j) / segs, w = z / half, crown = -0.016 * w * w, endRound = Math.abs(w) > 0.93 ? (Math.abs(w) - 0.93) / 0.07 : 0;
    for (let i = 0; i < n; i++) {
      // the lip curls back slightly at the two ends so they read as rounded corners, not cut-off boxes
      const x = prof[i][0] + (prof[i][0] < PX - 0.004 ? endRound * endRound * 0.012 : 0);
      pos.push(x, prof[i][1] + crown * (prof[i][1] > 1.53 ? 1 : 0.3), z); uv.push(z * 4.5, acc[i] * 4.5);
    }
  }
  for (let j = 0; j < segs; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const r2 = rng(31), crinkle = canvasTex(256, 256, (c, W, H) => { const im = c.createImageData(W, H); for (let i = 0; i < W * H; i++) { const v = 110 + (r2() - 0.5) * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); c.filter = 'blur(0.6px)'; c.drawImage(c.canvas, 0, 0); }, { repeat: true, srgb: false });
  const mat = std('#242424', { roughness: 0.85, roughnessMap: crinkle, bumpMap: crinkle, bumpScale: 0.9, envMapIntensity: 0.18, side: THREE.DoubleSide });
  const mesh = sh(new THREE.Mesh(g, mat)); mesh.name = 'Glareshield';
  const capGeo = (z) => { const sh2 = new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y))); const cg = new THREE.ShapeGeometry(sh2, 4); const k = Math.sign(z), cr = -0.016; const pa = cg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getY(i) + cr * (pa.getY(i) > 1.53 ? 1 : 0.3)); cg.translate(0, 0, z); return cg; };
  const grp = new THREE.Group(); grp.add(mesh); for (const z of [-half, half]) grp.add(new THREE.Mesh(capGeo(z), mat));
  return grp;
}

// A hinge bracket at a point on a hinge line: a small machined block across the gap with a bolt through it.
function hingeBracket(plane, M, at, chordDir, thickDir, thickness) {
  const g = new THREE.Group(); g.position.copy(at);
  const span = new THREE.Vector3().crossVectors(chordDir, thickDir).normalize();
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(chordDir, thickDir, span));
  const blk = sh(new THREE.Mesh(new RoundedBoxGeometry(0.05, thickness + 0.006, 0.016, 2, 0.003), M.hingeMetal)); g.add(blk);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 8), M.hingeMetal); bolt.rotation.x = Math.PI / 2; g.add(bolt);
  plane.add(g); return g;
}


// ---------------- live state -> geometry ----------------
export function applyState(api, dt) {
  const s = api.state, C = api.controls, G = api.gauges, S = api.surfaces;
  // yoke: push/pull 9 cm, turn up to 40 deg; elevator 28 up / 23 down, ailerons 20 up / 15 down
  const [pitch, roll] = s.yoke;
  for (const y of C.yokes) { y.travel.position.x = -pitch * 0.09; y.wheel.rotation.x = roll * 40 * deg; }
  const elev = pitch > 0 ? -pitch * 28 * deg : -pitch * 23 * deg;
  S.elevL.userData.deflect(elev); S.elevR.userData.deflect(elev);
  const up = 20 * deg, dn = 15 * deg;
  S.ailR.userData.deflect(roll > 0 ? -roll * up : -roll * dn); S.ailL.userData.deflect(roll > 0 ? roll * dn : roll * up);
  // rudder 24 deg either way, nose wheel steering about 10 deg
  S.rudder.userData.deflect(s.rudder * 24 * deg); api.noseGear.rotation.y = s.rudder * 10 * deg;
  C.pedals[0].position.x = -2.0 + Math.max(0, s.rudder) * 0.05; C.pedals[1].position.x = -2.0 + Math.max(0, -s.rudder) * 0.05;
  // trim: wheel turns, indicator moves, tab deflects opposite to the elevator it helps hold
  if (api.trimLink) { const L = api.trimLink, w = new THREE.Vector3(); L.horn.updateWorldMatrix(true, false); L.horn.localToWorld(w.copy(L.hornTip)); L.elev.worldToLocal(w); const len = w.distanceTo(L.from); L.rod.position.copy(L.from).add(w).multiplyScalar(0.5); L.rod.scale.set(1, len, 1); L.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), w.clone().sub(L.from).normalize()); }
  C.trimWheel.rotation.z = -s.trim * Math.PI * 3; C.trimInd.position.y = 0.955 + s.trim * 0.03; S.tab.userData.deflect(s.trim * 20 * deg);
  // flaps are electric: they only move with the master switch on, about 3.5 deg per second
  api.flapsMoving = s.flapsMoving;
  const fr = s.flaps * deg; S.flapL.userData.deflect(fr, (s.flaps / 30) * 0.14); S.flapR.userData.deflect(fr, (s.flaps / 30) * 0.14);
  C.flapKnob.position.y = -(s.flapsSet / 30) * 0.09 + 0.03; C.flapPtr.position.y = 1.18 - (s.flaps / 30) * 0.09;
  C.throttle.position.x = PX - (1 - s.throttle) * 0.07; C.mixture.position.x = PX - (1 - s.mixture) * 0.07;
  // switches
  C.master.children.forEach((r) => (r.userData.rocker.rotation.z = s.master ? -0.25 : 0.25));
  C.avionics.children.forEach((r) => (r.userData.rocker.rotation.z = s.avionics ? -0.25 : 0.25));
  C.key.rotation.x = [0, 30, 60, 90][s.ign] * deg;
  C.fuelHandle.rotation.y = { BOTH: 0, LEFT: Math.PI / 2, RIGHT: -Math.PI / 2 }[s.fuel];
  // gauges. Optional flight values on the state (ias kt, alt ft true altitude, vsi fpm, pitch/bank/turn degrees, slip,
  // hours) drive the flight instruments; without them the airplane is parked on the ramp.
  const k = 1 - Math.exp(-dt * 2.2), eng = !!(s.engine && s.engine.running), rpm = s.engine ? s.engine.rpm : 0, pw = s.master;
  const ease = (key, target) => (api[key] = (api[key] ?? target) + (target - (api[key] ?? target)) * k);
  // dual engine gauges: a pointer rests a little below the bottom of its scale when it has no power or no reading
  const dual = (n, f) => { const a = (Math.max(-0.07, Math.min(1.04, f)) - 0.5) * DUAL.SWEEP; n.rotation.z = n.userData.sgn < 0 ? -Math.PI / 2 + a : Math.PI / 2 - a; };
  const D = DUALS, off = -0.07;
  dual(G.fuelL, ease('_fuelL', pw ? (s.fuelQtyL ?? 0.62) : off)); dual(G.fuelR, ease('_fuelR', pw ? (s.fuelQtyR ?? 0.58) : off));
  dual(G.oilT, ease('_oilT', pw ? dualFrac(D.oil.L, eng ? 185 : 60) : off)); dual(G.oilP, ease('_oilP', pw && eng ? dualFrac(D.oil.R, 72) : off));
  dual(G.egt, ease('_egt', pw && eng ? 0.6 : off)); dual(G.ff, ease('_ff', pw && eng ? dualFrac(D.egtff.R, s.engine.ff ?? 8.4) : off));
  dual(G.vac, ease('_vac', eng ? dualFrac(D.vacamp.L, 5.0) : off));
  dual(G.amps, ease('_amps', pw ? (eng && rpm > 1100 ? 0.54 : 0.5 - (s.ampsLoad || 0) * 0.012) : 0.5));
  if (s.engine) G.tach.needle.rotation.z = -tachAngle(rpm);
  // the tachometer's hour meter runs with the engine (a tach hour passes in an hour at about 2,400 rpm)
  s.hours = s.hours ?? 1482.3; if (eng) s.hours += (dt * rpm) / 2400 / 3600;
  const tenth = Math.floor(s.hours * 10); if (api._tenth !== tenth) { api._tenth = tenth; G.tach.drum.userData.draw(s.hours); }
  // the digital clock shows the local time on this computer
  const now = new Date(), hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if (G.clock.shown !== hm) { G.clock.shown = hm; G.clock.tex.userData.draw([hm], true); }
  G.annunciators.forEach((a) => (a.m.emissiveIntensity = s.master && a.lit ? 2.2 : 0));
  const radiosOn = s.master && s.avionics;
  if (api._radios !== radiosOn) { api._radios = radiosOn; G.radios.forEach((r) => r.tex.userData.draw(r.lines, radiosOn)); }
  G.asi.needle.rotation.z = -asiAngle(s.ias ?? 0);
  const alt = (s.alt ?? 1200) + (s.baro - 29.92) * 1000;
  G.alt.needle.rotation.z = -altAngle(alt); G.alt.needle2.rotation.z = -((alt / 10000) * Math.PI * 2); G.alt.needle3.rotation.z = -((alt / 100000) * Math.PI * 2);
  if (api._baro !== s.baro) { api._baro = s.baro; G.alt.window.userData.draw([s.baro.toFixed(2)], true); }
  G.alt.knob.rotation.z = (s.baro - 29.92) * 30;
  G.vsi.needle.rotation.z = -vsiAngle(s.vsi ?? 0);
  if (s.bank !== undefined) {
    // attitude: the horizon turns against the bank and drops as the nose rises (0.75 dial radii per 20 degrees)
    const b = s.bank * deg, d = (s.pitch || 0) * 0.0015;
    G.ai.ball.rotation.z = b; G.ai.ball.position.set(d * Math.sin(b), -d * Math.cos(b), 0);
    // turn coordinator: the little airplane banks 20 degrees at standard rate (3 degrees a second); the ball shows slip
    G.tc.symbol.rotation.z = -((s.turn || 0) / 3) * 20 * deg; G.tc.ball.position.x = (s.slip || 0) * 0.012;
  }
  G.hi.card.rotation.z = s.hdg * deg; G.hi.knob.rotation.z = -s.hdg * deg * 4;
  C.compassCard.rotation.y = (s.hdg - 90) * deg;
}
