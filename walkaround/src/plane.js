import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { P, canvasTex, rng, deg, clamp } from './util.js';
import { buildFuselage, buildDoor, buildUpperCowl, section, sideZ, topY, S0, crossPanel, cabinFloor } from './fuselage.js';
import { buildEngine } from './engine.js';
import { buildUnderWing } from './underwing.js';
import { detailMaterials, buildGearDetailed, buildCowlInlets, spinner } from './details.js';
import { naca, liftingLoft, hinged } from './aero.js';
import { faceTexture, gauge, needle, knob, lcd, asiAngle, altAngle, vsiAngle, tachAngle } from './instruments.js';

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
function panelTexture(spots) {
  const Wd = 2048, H = 1100, z0 = -0.53, z1 = 0.53, y0 = 0.975, y1 = 1.53;
  const px = (z) => ((z - z0) / (z1 - z0)) * Wd, py = (y) => ((y1 - y) / (y1 - y0)) * H, sc = Wd / (z1 - z0);
  const r = rng(7);
  return canvasTex(Wd, H, (g) => {
    g.fillStyle = '#2B2F33'; g.fillRect(0, 0, Wd, H);
    for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.04})`; g.fillRect(r() * Wd, r() * H, 2, 2); }
    // sub-panels
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.strokeRect(px(-0.52), py(1.525), px(-0.06) - px(-0.52), py(1.15) - py(1.525));
    g.strokeRect(px(0.17), py(1.5), px(0.5) - px(0.17), py(1.27) - py(1.5));
    g.strokeRect(px(0.2), py(1.24), px(0.48) - px(0.2), py(1.06) - py(1.24));
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(px(0.2), py(1.24), px(0.48) - px(0.2), py(1.06) - py(1.24));
    const lab = (t, z, y, s = 16, c = '#E6E6E0') => { g.fillStyle = c; g.font = `bold ${s}px Helvetica, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, px(z), py(y)); };
    for (const s of spots) { g.fillStyle = '#121314'; g.beginPath(); g.arc(px(s[0]), py(s[1]), s[2] * sc, 0, 7); g.fill(); }
    lab('MASTER', -0.46, 1.145, 18); lab('BAT    ALT', -0.46, 1.06, 15);
    lab('AVIONICS', -0.40, 1.145, 15); lab('BUS 1  BUS 2', -0.40, 1.06, 13);
    ['BCN', 'LAND', 'TAXI', 'NAV', 'STROBE', 'PITOT'].forEach((t, i) => lab(t, -0.335 + i * 0.034, 1.145, 13));
    lab('OFF  R  L  BOTH  START', -0.465, 1.238, 11);
    lab('THROTTLE', -0.02, 1.06, 16); lab('MIXTURE', 0.075, 1.06, 16); lab('IDLE CUT-OFF', 0.075, 1.04, 11, '#E05050');
    lab('FLAPS', 0.168, 1.205, 16); ['0°', '10°', '20°', 'FULL'].forEach((t, i) => lab(t, 0.143, 1.18 - i * 0.03, 12));
    lab('FUEL L', 0.235, 1.375, 12); lab('FUEL R', 0.30, 1.375, 12); lab('EGT', 0.365, 1.375, 12); lab('OIL T', 0.235, 1.305, 12); lab('OIL P', 0.30, 1.305, 12); lab('VAC', 0.365, 1.305, 12); lab('AMPS', 0.43, 1.305, 12); lab('VOLTS', 0.43, 1.375, 12);
    for (let i = 0; i < 12; i++) { g.fillStyle = '#0E0F10'; g.beginPath(); g.arc(px(0.21 + i * 0.022), py(1.0), 9, 0, 7); g.fill(); }
    lab('CIRCUIT BREAKERS: PULL OFF', 0.33, 1.022, 11);
    lab('NO SMOKING', 0.33, 1.2, 12, '#B8B8B2');
  });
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

  // panel with sub-panels, placards and labelled switch areas
  const r6 = 0.040, six = [['asi', -0.395, 1.405], ['ai', -0.3, 1.405], ['alt', -0.205, 1.405], ['tc', -0.395, 1.305], ['hi', -0.3, 1.305], ['vsi', -0.205, 1.305]];
  const spots = six.map(([, z, y]) => [z, y, r6 * 1.2]).concat([[-0.205, 1.205, 0.034 * 1.2], [-0.112, 1.405, 0.034 * 1.2], [-0.112, 1.305, 0.034 * 1.2]]);
  const ptex = panelTexture(spots);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.555), std('#FFFFFF', { map: ptex, roughness: 0.85, envMapIntensity: 0.25 })); panel.rotation.y = -Math.PI / 2; panel.position.set(PX, (0.975 + 1.53) / 2, 0); panel.receiveShadow = true; cab.add(panel);
  // glareshield hood
  cab.add(glareshield(M));
  // panel side closeouts down to the floor

  const C = api.controls = {};
  const mount = (obj, z, y, dx = 0.0) => { obj.rotation.y = -Math.PI / 2; obj.position.copy(P2(z, y, dx)); cab.add(obj); return obj; };
  // six-pack
  const G = api.gauges = {};
  for (const [type, z, y] of six) {
    if (type === 'ai') {
      const gg = gauge(M, r6, null); const ball = new THREE.Mesh(new THREE.CircleGeometry(r6 * 1.25, 64), new THREE.MeshStandardMaterial({ map: faceTexture('ai-ball'), roughness: 0.7, envMapIntensity: 0.25 }));
      const ballHold = new THREE.Group(); ballHold.position.z = 0.0105; ballHold.add(ball); gg.add(ballHold);
      const mask = new THREE.Mesh(new THREE.RingGeometry(r6 * 0.999, r6 * 1.3, 64), M.bezelInner); mask.position.z = 0.0125; gg.add(mask);
      const ring = new THREE.Mesh(new THREE.CircleGeometry(r6, 64), new THREE.MeshStandardMaterial({ map: faceTexture('ai-ring'), transparent: true, roughness: 0.7, envMapIntensity: 0.25 })); ring.position.z = 0.0135; gg.add(ring);
      const sym = new THREE.Mesh(new THREE.CircleGeometry(r6, 64), new THREE.MeshStandardMaterial({ map: faceTexture('ai-symbol'), transparent: true, roughness: 0.6, envMapIntensity: 0.25 })); sym.position.z = 0.0155; gg.add(sym);
      ball.rotation.z = 7 * deg; ball.position.y = -0.004; // gyro at rest: not erect yet
      G.ai = { group: mount(gg, z, y), ball, ring };
      const k = knob(M, 0.008, 0.012); k.position.set(0, -r6 * 1.17, 0.02); gg.add(k);
    } else if (type === 'hi') {
      const gg = gauge(M, r6, null); const card = new THREE.Mesh(new THREE.CircleGeometry(r6, 72), new THREE.MeshStandardMaterial({ map: faceTexture('hi-card'), transparent: true, roughness: 0.7, envMapIntensity: 0.25 })); card.position.z = 0.0115; gg.add(card);
      const back = new THREE.Mesh(new THREE.CircleGeometry(r6, 48), M.bezelInner); back.position.z = 0.0108; gg.add(back);
      const top = new THREE.Mesh(new THREE.CircleGeometry(r6, 72), new THREE.MeshStandardMaterial({ map: faceTexture('hi-glass'), transparent: true, roughness: 0.6, envMapIntensity: 0.25 })); top.position.z = 0.0145; gg.add(top);
      const k = knob(M, 0.0095, 0.014); k.position.set(-r6 * 0.95, -r6 * 0.95, 0.02); gg.add(k); k.name = 'Heading indicator knob';
      G.hi = { group: mount(gg, z, y), card, knob: k };
    } else {
      const gg = gauge(M, r6, faceTexture(type)); mount(gg, z, y);
      const nd = needle(M, r6 * 0.86, 0.0024); nd.position.z = 0.014; gg.add(nd); G[type] = { group: gg, needle: nd };
      if (type === 'alt') {
        const n2 = needle(M, r6 * 0.55, 0.0042, 0.18); n2.position.z = 0.0132; gg.add(n2); G.alt.needle2 = n2;
        const kw = lcd(256, 80); kw.userData.draw(['29.92'], true); const win = new THREE.Mesh(new THREE.PlaneGeometry(r6 * 0.42, r6 * 0.13), new THREE.MeshStandardMaterial({ map: kw, roughness: 0.6, envMapIntensity: 0.2 })); win.position.set(r6 * 0.41, 0, 0.0115); gg.add(win); G.alt.window = kw;
        kw.userData.draw = ((orig) => (lines) => { const g = kw.userData.ctx; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#F2F2EE'; g.font = 'bold 56px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lines[0], 128, 42); kw.needsUpdate = true; })(kw.userData.draw); kw.userData.draw(['29.92']);
        const k = knob(M, 0.0095, 0.014); k.position.set(-r6 * 0.95, -r6 * 0.95, 0.02); gg.add(k); k.name = 'Altimeter setting knob'; G.alt.knob = k;
      }
      if (type === 'tc') { const plane2 = new THREE.Mesh(new THREE.PlaneGeometry(r6 * 1.3, r6 * 0.3), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g) => { g.fillStyle = '#F2F2EE'; g.fillRect(0, 26, 256, 12); g.beginPath(); g.arc(128, 32, 22, 0, 7); g.fill(); g.fillRect(118, 0, 20, 30); }), transparent: true, roughness: 0.6 })); plane2.position.z = 0.0135; gg.add(plane2); nd.visible = false;
        const ballM = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 12, 10), M.needleHub); ballM.position.set(0, -r6 * 0.43, 0.0135); gg.add(ballM); }
    }
  }
  // tach and two course indicators
  { const gg = gauge(M, 0.034, faceTexture('tach')); mount(gg, -0.205, 1.205); const nd = needle(M, 0.03, 0.0022); nd.position.z = 0.014; gg.add(nd); G.tach = { needle: nd }; nd.rotation.z = -tachAngle(0); }
  for (const y of [1.405, 1.305]) {
    const tex = canvasTex(512, 512, (g) => { faceBase(g); for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; g.strokeStyle = '#EEE'; g.lineWidth = i % 2 ? 3 : 6; g.beginPath(); g.moveTo(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); g.lineTo(256 + Math.sin(a) * (i % 2 ? 222 : 236), 256 - Math.cos(a) * (i % 2 ? 222 : 236)); g.stroke(); }
      g.fillStyle = '#EEE'; for (let i = -5; i <= 5; i++) if (i) { g.beginPath(); g.arc(256 + i * 30, 256, 7, 0, 7); g.fill(); } g.fillStyle = '#E0322B'; g.fillRect(150, 140, 80, 30); g.fillStyle = '#fff'; g.font = 'bold 26px Helvetica'; g.textAlign = 'center'; g.fillText('NAV', 190, 164); });
    const gg = gauge(M, 0.034, tex); mount(gg, -0.112, y); const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.0018, 0.05), M.needle); bar.position.z = 0.0135; gg.add(bar);
  }
  // engine instruments and fuel gauges
  const mini = (label, z, y, range) => {
    const tex = canvasTex(256, 256, (g) => { faceBase(g, 256); g.strokeStyle = '#21A34A'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 96, -Math.PI / 2 + range[0], -Math.PI / 2 + range[1]); g.stroke(); for (let i = -4; i <= 4; i++) { const a = i * 15 * deg; g.strokeStyle = '#EEE'; g.lineWidth = 4; g.beginPath(); g.moveTo(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); } });
    const gg = gauge(M, 0.022, tex); mount(gg, z, y); const nd = needle(M, 0.019, 0.0016); nd.position.z = 0.014; nd.rotation.z = 60 * deg; gg.add(nd); return nd;
  };
  G.fuelL = mini('FUEL L', 0.235, 1.42, [-40 * deg, 60 * deg]); G.fuelR = mini('FUEL R', 0.30, 1.42, [-40 * deg, 60 * deg]);
  mini('EGT', 0.365, 1.42, [-30 * deg, 30 * deg]); const volts = mini('VOLTS', 0.43, 1.42, [-10 * deg, 40 * deg]);
  mini('OIL T', 0.235, 1.35, [-20 * deg, 50 * deg]); mini('OIL P', 0.30, 1.35, [-20 * deg, 40 * deg]); mini('VAC', 0.365, 1.35, [-15 * deg, 15 * deg]); G.amps = mini('AMPS', 0.43, 1.35, [-30 * deg, 30 * deg]);
  G.volts = volts; for (const n of [G.fuelL, G.fuelR, volts]) n.rotation.z = 60 * deg;

  // annunciator strip
  const ann = ['L LOW FUEL R', 'OIL PRESS', 'L VAC R', 'VOLTS'], annCol = ['#F2B21B', '#FF3B30', '#F2B21B', '#FF3B30'];
  G.annunciators = ann.map((t, i) => {
    const tex = canvasTex(256, 64, (g) => { g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, 256, 64); g.fillStyle = annCol[i]; g.font = 'bold 30px Helvetica, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 34); });
    const m = new THREE.MeshStandardMaterial({ color: '#333', map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0, roughness: 0.4 });
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.0115), m); mount(lamp, -0.37 + i * 0.048, 1.49, 0.004); return { m, lit: i > 0 };
  });

  // radio stack (generic, unbranded)
  const radios = [['audio', 0.033, 1.468], ['com1', 0.052, 1.418], ['com2', 0.052, 1.362], ['xpdr', 0.04, 1.312], ['gps', 0.07, 1.25]];
  G.radios = [];
  for (const [id, h, y] of radios) {
    const b = box(0.03, h, 0.162, M.dark, 0.003); b.position.set(PX - 0.012, y, 0.045); cab.add(b);
    if (id === 'audio') { for (let i = 0; i < 9; i++) { const bt = box(0.012, 0.01, 0.008, M.knob, 0.002); bt.position.set(PX - 0.028, y, -0.02 + i * 0.016); cab.add(bt); } continue; }
    const w = id === 'gps' ? 0.11 : 0.085, tex = lcd(512, id === 'gps' ? 200 : 96, id === 'gps' ? '#7CFFB0' : '#FFB347');
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.45), new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 1, roughness: 0.3 })); disp.rotation.y = -Math.PI / 2; disp.position.set(PX - 0.0275, y + h * 0.06, 0.035); cab.add(disp);
    const lines = { com1: ['122.80', '121.50'], com2: ['118.30', '120.75'], xpdr: ['1200', 'ALT'], gps: ['KXYZ', '2.4 NM'] }[id];
    tex.userData.draw(lines, false); G.radios.push({ tex, lines });
    for (const dz of [-0.06, 0.06]) { const k = knob(M, 0.008, 0.012); k.rotation.y = -Math.PI / 2; k.position.set(PX - 0.027, y - h * 0.1, 0.045 + dz); cab.add(k); }
  }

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
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.035), std('#E8E6E0', { roughness: 0.4, ...IN })); logo.rotation.y = -Math.PI / 2; logo.position.x = -0.026; wheel.add(logo);
    // the "ram's horn" grips
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, s * 0.05), new THREE.Vector3(-0.005, -0.01, s * 0.11), new THREE.Vector3(-0.01, 0.02, s * 0.165), new THREE.Vector3(-0.012, 0.08, s * 0.175), new THREE.Vector3(-0.01, 0.115, s * 0.16)]);
      const grip = sh(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.017, 14), M.yoke)); wheel.add(grip);
      const capM = sh(new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), M.yoke)); capM.position.copy(curve.getPoint(1)); wheel.add(capM);
    }
    const ptt = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 10), std('#C8231C', IN))); ptt.position.set(-0.012, 0.09, z < 0 ? -0.17 : 0.17); wheel.add(ptt);
    C.yokes.push({ travel, wheel });
  }
  C.yokes[0].wheel.name = 'Control wheel (yoke)';
  // magnetic compass at the top of the windshield
  const comp = new THREE.Group(); comp.position.set(-1.99, 1.86, 0.0); cab.add(comp);
  const cb = box(0.07, 0.06, 0.07, M.glare, 0.012); comp.add(cb);
  const card = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 32, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(512, 64, (g) => { g.fillStyle = '#EEE'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#111'; g.font = 'bold 30px Helvetica'; g.textAlign = 'center'; ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'].forEach((t, i) => g.fillText(t, (i / 12) * 512 + 21, 44)); }), roughness: 0.6 }));
  card.position.set(-0.03, 0, 0); comp.add(card);
  const cw = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), M.gaugeGlass); cw.rotation.y = -Math.PI / 2; cw.position.x = -0.0355; comp.add(cw);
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

function faceBase(g, S = 512) { g.fillStyle = '#0B0D0F'; g.fillRect(0, 0, S, S); g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 7); g.fill(); }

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
  // gauges
  const k = 1 - Math.exp(-dt * 2.2);
  api.fuelNeedle = (api.fuelNeedle ?? 60) + ((s.master ? -22 : 60) - (api.fuelNeedle ?? 60)) * k;
  api.fuelNeedleR = (api.fuelNeedleR ?? 60) + ((s.master ? -18 : 60) - (api.fuelNeedleR ?? 60)) * k;
  G.fuelL.rotation.z = api.fuelNeedle * deg; G.fuelR.rotation.z = api.fuelNeedleR * deg;
  api.voltN = (api.voltN ?? 60) + ((s.master ? -8 : 60) - (api.voltN ?? 60)) * k; G.volts.rotation.z = api.voltN * deg;
  G.amps.rotation.z = (s.master ? (s.engine && s.engine.rpm > 1100 ? 12 : -s.ampsLoad * 1.2) : 0) * deg;
  if (s.engine) G.tach.needle.rotation.z = -tachAngle(s.engine.rpm);
  G.annunciators.forEach((a) => (a.m.emissiveIntensity = s.master && a.lit ? 2.2 : 0));
  const radiosOn = s.master && s.avionics;
  if (api._radios !== radiosOn) { api._radios = radiosOn; G.radios.forEach((r) => r.tex.userData.draw(r.lines, radiosOn)); }
  G.asi.needle.rotation.z = -asiAngle(0);
  const alt = 1200 + (s.baro - 29.92) * 1000; G.alt.needle.rotation.z = -altAngle(alt); G.alt.needle2.rotation.z = -((alt / 10000) * Math.PI * 2);
  if (api._baro !== s.baro) { api._baro = s.baro; G.alt.window.userData.draw([s.baro.toFixed(2)]); }
  G.alt.knob.rotation.z = (s.baro - 29.92) * 30;
  G.vsi.needle.rotation.z = -vsiAngle(0);
  G.hi.card.rotation.z = s.hdg * deg; G.hi.knob.rotation.z = -s.hdg * deg * 4;
}
