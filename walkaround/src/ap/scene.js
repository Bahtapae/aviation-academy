// Section 7, Airports and Radio: the 3D stage. The airports built in Blender (models/ap/kxyz.glb, kxyw.glb) and the
// Cessna 172S, seen from the left seat or from outside, on the ground or in the air. Airport lights come from the same
// build (models/ap/<id>-meta.json) and are drawn as small points whose colour depends on where you look from
// (threshold green/red, PAPI white/red), so they never bloom. World frame as in Blender: x east, y north, z up
// (metres above the field). Three.js: (x, y, z) = (e, z, -n).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';
import { buildLand, buildSkyMaterial, LANDS, pave, buildingShadowGeometry, planeShadowTexture } from './land.js';
import AIRPORTS from './airports.json';

const LAHSO_Y = AIRPORTS.KXYZ.lahso.y;   // where landings on runway 36 hold short of runway 9-27
const MODELS = window.__AA_MODELS || '../walkaround/models/';
const B = (e, n, z = 0) => new THREE.Vector3(e, z, -n);
const D2R = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
const wrap180 = (d) => ((d + 540) % 360) - 180;

// makeRenderer (Section 7 passes the one from fallback3d.js): the real renderer, or without WebGL a stand-in that draws
// nothing while the page shows pictures instead. Test Yourself keeps the plain renderer.
export async function createScene({ stage, lookFilter = null, makeRenderer = null }) {
  const RP = { antialias: true, powerPreference: 'high-performance', stencil: true };
  const renderer = makeRenderer ? makeRenderer(RP) : new THREE.WebGLRenderer(RP);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x9fb0c0, 2.8e-5);
  const loadAp = (id) => Promise.all([
    fetch(MODELS + `ap/${id.toLowerCase()}-meta.json`).then((r) => { if (!r.ok) throw new Error('airport data ' + r.status); return r.json(); }),
    (async () => { const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/'); const g = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODELS + `ap/${id.toLowerCase()}.glb`); draco.dispose(); return g; })(),
  ]);
  const first = await loadAp('KXYZ');

  // ---- sky: a gradient dome with the sun, clouds and stars, following the time of day (land.js)
  const SKY = buildSkyMaterial(), skyU = SKY.U;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), SKY.m);
  sky.frustumCulled = false; sky.renderOrder = -10; sky.layers.set(3); scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.layers.enableAll(); scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xcfe1ff, 0x8a8778, 0.85); hemi.layers.enableAll(); scene.add(hemi);
  // soft light from all around for the airplane's own materials (paint, glass, the cabin): a sky over green land
  { const es = new THREE.Scene(), e = buildSkyMaterial(); e.U.hor.value.set('#c4d3e2').convertSRGBToLinear(); e.U.mid.value.set('#8db5df').convertSRGBToLinear(); e.U.zen.value.set('#3a74c0').convertSRGBToLinear(); e.U.sunDir.value.set(-0.3, 0.6, 0.7).normalize();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), e.m)); const g = new THREE.Mesh(new THREE.CircleGeometry(400, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8b897e' })); g.position.y = -8; es.add(g);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; pm.dispose(); }

  // ---- airports. Each is a group: the model, a far ground out to the horizon, its lights as points, its windsock
  const LK = { redge: 1, thr: 2, end: 3, tedge: 4, guard: 5, papi: 6, reil: 7, beacon: 8, flood: 9, sock: 10 };
  const LU = { t: { value: 0 }, night: { value: 0 }, rwy: { value: 1 }, twy: { value: 1 }, px: { value: renderer.getPixelRatio() }, cam: { value: new THREE.Vector3() }, zm: { value: 1 } };
  const lightMat = () => new THREE.ShaderMaterial({ uniforms: LU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `uniform float t, night, rwy, twy, px, zm; uniform vec3 cam; attribute vec3 c1; attribute vec3 c2; attribute vec3 dk; attribute float prm; varying vec3 vC; varying float vA; varying float vW;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); float dist = length(mv.xyz);
        mv.xyz *= max(dist - 0.45, 0.05) / dist; gl_Position = projectionMatrix * mv;   // drawn just in front of its fixture, so the fixture does not hide it
        vec3 tc = cam - position; vec2 h = normalize(tc.xz + vec2(1e-5)); float k = dk.z; vec3 col = c1; float a = 1.0;
        if (dot(dk.xy, dk.xy) > 0.0) { float f = dot(h, dk.xy); if (f < 0.0) { col = c2; if (dot(c2, c2) < 1e-5) a = 0.0; } }
        float lvl = 1.0, day = 0.0, big = 0.0;
        if (k < 3.5) lvl = rwy;                                      // runway edge, threshold, end: pilot-controlled
        else if (k < 4.5) lvl = twy;                                 // taxiway edge
        else if (k < 5.5) { lvl = step(0.5, fract(t * 0.8 + prm * 0.5)); day = 0.8; big = 0.4; }      // runway guard lights, alternating
        else if (k < 6.5) { float el = degrees(atan(tc.y, length(tc.xz))); col = el > prm ? c1 : c2; lvl = a * step(0.01, rwy); day = 0.9; big = 0.6; } // PAPI
        else if (k < 7.5) { lvl = rwy * step(fract(t * 2.0), 0.07); day = 0.9; big = 0.5; }            // REIL
        else if (k < 8.5) { float ph = fract(t / 2.4); lvl = step(ph, 0.1) + step(0.5, ph) * step(ph, 0.6); col = ph < 0.3 ? c1 : c2; day = 0.6; big = 0.7; } // beacon
        float lit = smoothstep(0.0, 0.5, night);                     // full brightness from dusk on
        vA = a * lvl * mix(day, 1.0, lit); vC = col;
        vW = step(max(col.r, col.g) * 1.5, col.b) * 0.45;            // deep blue is dim on a screen: give it a paler centre
        float zs = sqrt(zm); gl_PointSize = clamp((420.0 + big * 300.0) * zm / dist, (4.6 + big * 3.0) * (1.0 + 0.3 * lit) * zs, (9.0 + big * 4.0) * (1.0 + 0.25 * lit) * zs) * px;
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; varying float vW; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.45, 1.0, d)) * vA; if (a < 0.01) discard; vec3 c = mix(vC, vec3(1.0), (1.0 - smoothstep(0.0, 0.5, d)) * vW); gl_FragColor = vec4(c * a * (1.25 - 0.5 * d), a); }` });
  const APS = {};
  function buildAirport(id, meta, gltf) {
    const ap = gltf.scene, glow = [], byName = {}; let grass = new THREE.Color(0.2, 0.3, 0.12);
    ap.traverse((o) => {
      if (o.name) byName[o.name] = o;
      if (!o.isMesh) return; o.geometry.computeVertexNormals();
      const src = o.material, nm = src.name || '', c = src.color ? src.color.clone() : new THREE.Color(0.5, 0.5, 0.5);
      // trees are rounded (smooth shading); glass reflects the sky; everything else keeps its flat faces
      const m = nm === 'Glass' ? new THREE.MeshStandardMaterial({ color: new THREE.Color('#1d2a36').convertSRGBToLinear(), roughness: 0.08, metalness: 0.5, name: nm })
        : new THREE.MeshLambertMaterial({ color: c, flatShading: !/^(Leaf|Conifer)/.test(nm), name: nm });
      // draw order on the flat ground: grass behind pavement, runway above taxiway, paint above both
      const off = { Grass: 4, GrassDry: 4, Asphalt: -1, PaintRed: -2 }[nm] ?? (/^Paint/.test(nm) ? -3 : 0);
      if (off) { m.polygonOffset = true; m.polygonOffsetFactor = off; m.polygonOffsetUnits = off; }
      if (/^(SignRed|SignYellow|LegendWhite|LegendYellow)$/.test(nm)) { m.emissive = c.clone(); if (nm === 'LegendWhite') m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = 0; m.userData.gk = { SignRed: 0.5, SignYellow: 0.5, LegendWhite: 1.0, LegendYellow: 0.8 }[nm]; glow.push(m); }
      // pavement: lighter, with slabs, grain and wear (land.js)
      if (nm === 'Concrete') { m.color.set('#c4c3bd').convertSRGBToLinear(); pave(m, 'concrete', id === 'KXYW' ? -60 * D2R : 0); }
      if (nm === 'Asphalt' || nm === 'AsphaltTwy') { m.color.set(nm === 'Asphalt' ? '#6f7377' : '#7f8388'); pave(m, 'asphalt'); }   // grey, not black: set() already turns the colour into linear light
      if (/^Grass/.test(nm) && /^Ground/.test(o.name)) grass = c.clone();
      o.material = m; o.layers.set(0);
    });
    const grp = new THREE.Group(); grp.add(ap); void grass;
    // the models have a number only at one end of each runway (36, 9 and 15): paint the ones at the other ends
    for (const [text, x, y, hdg, wide = 15] of { KXYZ: [['18', 0, 1262, 180], ['27', 386, 1000, 270]], KXYW: [['33', 252.1, -436.7, 330, 12]] }[id] || []) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const g = cv.getContext('2d');
      g.fillStyle = '#e4e1d8'; g.font = '700 330px "Liberation Sans Narrow", "Arial Narrow", Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const w = g.measureText(text).width; g.translate(128, 292); g.scale(Math.min(1, 230 / w), 1.12); g.fillText(text, 0, 0);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, 18.3).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.position.copy(B(x, y, 0.05)); m.rotation.y = -hdg * D2R; m.renderOrder = 2; grp.add(m);
    }
    // Land and hold short: runway 36 has a holding position before runway 9-27 (AIM 2-3-5: such lines are painted on a
    // runway only where it is used for this, or to taxi). Solid lines on the side you hold on, a red sign at each edge.
    if (id === 'KXYZ') {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#e8b417';
      g.fillRect(0, 54, 1024, 8); g.fillRect(0, 38, 1024, 8); for (let x = 0; x < 1024; x += 62) { g.fillRect(x, 20, 31, 8); g.fillRect(x, 3, 31, 8); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(29, 2.3).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.position.copy(B(0, LAHSO_Y, 0.05)); m.renderOrder = 2; grp.add(m);
      const sc = document.createElement('canvas'); sc.width = 256; sc.height = 104; const h = sc.getContext('2d'); h.fillStyle = '#b3261e'; h.fillRect(0, 0, 256, 104); h.fillStyle = '#fff'; h.font = '700 78px "Liberation Sans Narrow", "Arial Narrow", Archivo, sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText('9-27', 128, 56);
      const st2 = new THREE.CanvasTexture(sc); st2.colorSpace = THREE.SRGBColorSpace; const dark = new THREE.MeshLambertMaterial({ color: '#2b2e31' }), face = new THREE.MeshLambertMaterial({ map: st2, emissive: '#ffffff', emissiveMap: st2, emissiveIntensity: 0.25 });
      for (const x of [-22, 22]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.22), [dark, dark, dark, dark, face, dark]); b.position.copy(B(x, LAHSO_Y, 0.95)); grp.add(b); const f = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 0.1), dark); f.position.copy(B(x, LAHSO_Y, 0.22)); grp.add(f); }
    }
    // the land (land.js): a flat disc under the airport and the country out to the horizon, which replace the model's
    // own square of grass and its ring of hills
    ap.traverse((o) => { if (/^(Ground|Hills)/.test(o.name)) o.visible = false; });
    const land = buildLand(id); grp.add(land.near, land.far, land.trees);
    // building shadows (day only): darken each ground pixel once, however many shadows cover it (stencil)
    const shadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x0a0c14, transparent: true, opacity: 0.38, depthWrite: false, fog: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
    shadow.position.y = 0.04; shadow.renderOrder = 2; shadow.layers.set(0); grp.add(shadow);
    const lights = meta.lights.filter((l) => l.k !== 'flood' && l.k !== 'sock');
    const lp = new Float32Array(lights.length * 3), lc1 = new Float32Array(lights.length * 3), lc2 = new Float32Array(lights.length * 3), ld = new Float32Array(lights.length * 3), lprm = new Float32Array(lights.length);
    lights.forEach((l, i) => {
      const p = B(l.p[0], l.p[1], l.p[2]); lp.set([p.x, p.y, p.z], i * 3);
      const c1 = lin(l.c), c2 = l.c2 ? lin(l.c2) : new THREE.Color(0, 0, 0); lc1.set([c1.r, c1.g, c1.b], i * 3); lc2.set([c2.r, c2.g, c2.b], i * 3);
      ld.set([l.d ? l.d[0] : 0, l.d ? -l.d[1] : 0, LK[l.k] || 0], i * 3); lprm[i] = l.k === 'papi' ? l.angle : l.k === 'guard' ? (l.phase || 0) : 0;
    });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('c1', new THREE.BufferAttribute(lc1, 3)); lg.setAttribute('c2', new THREE.BufferAttribute(lc2, 3)); lg.setAttribute('dk', new THREE.BufferAttribute(ld, 3)); lg.setAttribute('prm', new THREE.BufferAttribute(lprm, 1));
    const lpts = new THREE.Points(lg, lightMat()); lpts.frustumCulled = false; lpts.renderOrder = 4; lpts.layers.set(0); grp.add(lpts);
    // ramp floodlights (they light the ramp at night) and the lit windsock
    const floods = meta.lights.filter((l) => l.k === 'flood').map((l) => { const p = new THREE.PointLight(0xffd9a0, 0, 140, 1.2); p.position.copy(B(l.p[0], l.p[1], l.p[2])); p.layers.enableAll(); grp.add(p); return p; });
    const sock = new THREE.Group(); { const ws = meta.lights.find((l) => l.k === 'sock'); if (ws) { sock.position.copy(B(ws.p[0], ws.p[1], 6.4)); for (let k = 0; k < 5; k++) { const g = new THREE.CylinderGeometry(0.42 - k * 0.055, 0.365 - k * 0.055, 0.8, 12, 1, true); g.rotateZ(Math.PI / 2); g.translate(0.4 + k * 0.8, 0, 0); sock.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: k % 2 ? 0xf2f2ee : 0xff6a13, side: THREE.DoubleSide }))); } grp.add(sock); } }
    grp.visible = false; scene.add(grp);
    return (APS[id] = { id, grp, meta, glow, byName, floods, sock, signs: meta.signs, land, shadow });
  }
  let A = buildAirport('KXYZ', first[0], first[1]); A.grp.visible = true;
  // a wet runway: darker pavement and standing water that shows the sky (activity "When the runway is wet")
  let wetPlane = null; const dry = new Map();
  function setWet(on) {
    A.grp.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !/^Asphalt/.test(m.name || '')) return; if (!dry.has(m)) dry.set(m, m.color.clone()); m.color.copy(dry.get(m)); if (on) m.color.multiplyScalar(0.5); });
    if (on && !wetPlane) {
      // one piece of 30 x 120 m, repeated: puddles with clear edges and the light of the sky in them
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024; const g = cv.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const x = 20 + rnd() * 216, y = 40 + rnd() * 944, k = 0.5 + rnd(), a = 0.42 + rnd() * 0.25; g.fillStyle = `rgba(150,184,212,${a})`; g.beginPath();
        for (let q = 0; q < 7; q++) { const w = (6 + rnd() * 16) * k, h = (5 + rnd() * 13) * k; g.ellipse(x + (rnd() - 0.5) * 34 * k, y + (rnd() - 0.5) * 30 * k, w, h, 0, 0, 7); g.closePath(); } g.fill('nonzero');
      }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 1520 / 120);
      wetPlane = new THREE.Mesh(new THREE.PlaneGeometry(30, 1520).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, depthWrite: false }));
      wetPlane.position.copy(B(0, 762, 0.055)); wetPlane.renderOrder = 3; APS.KXYZ.grp.add(wetPlane);
    }
    if (wetPlane) wetPlane.visible = !!on; dirty = true;
  }
  const wind = { dir: 190, kt: 8 };
  function setSock(t) { const v = wind.kt; const droop = lerp(80, 4, clamp(v / 15, 0, 1)) * D2R; A.sock.rotation.set(0, (90 - (wind.dir + 180)) * D2R + Math.sin(t * 1.3) * 0.06, -droop, 'YZX'); }
  // switch to another airport (loaded the first time it is needed)
  const loading = {};
  async function useAirport(id) {
    if (A.id === id) return A;
    if (!APS[id]) { loading[id] ||= loadAp(id).then(([m, g]) => buildAirport(id, m, g)); await loading[id]; }
    A.grp.visible = false; A = APS[id]; A.grp.visible = true; applyTod(); return A;
  }

  // ---- the tower's light gun (Aviationary Field): one bright point in the tower cab. colour 'green' | 'red' | 'white' |
  // 'redgreen' (alternating); flash true or false. null switches it off.
  const GUN = { on: { value: 0 }, c1: { value: new THREE.Color(0, 1, 0) }, c2: { value: new THREE.Color(0, 1, 0) }, flash: { value: 0 }, t: LU.t, px: LU.px, zm: LU.zm };
  { const g = new THREE.BufferGeometry(); const tw = B(-352, 470, 25.6); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([tw.x, tw.y, tw.z]), 3));
    const m = new THREE.ShaderMaterial({ uniforms: GUN, transparent: true, depthWrite: false, depthTest: false, fog: false,
      vertexShader: `uniform float on, flash, t, px, zm; uniform vec3 c1, c2; varying vec3 vC; varying float vA; varying float vL;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float ph = fract(t * 1.0); float lit = flash > 1.5 ? 1.0 : flash > 0.5 ? step(ph, 0.5) : 1.0; vC = flash > 1.5 ? (ph < 0.5 ? c1 : c2) : c1; vA = on; vL = lit; gl_PointSize = clamp(9000.0 / length(mv.xyz), 20.0, 38.0) * sqrt(zm) * px; }`,
      // the lamp is a dark disc with the light in its middle: a white light still shows against a pale sky, and a flash is a light going out in a lamp that stays
      fragmentShader: `varying vec3 vC; varying float vA; varying float vL; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = (1.0 - smoothstep(0.50, 0.58, d)) * vL, body = 1.0 - smoothstep(0.74, 0.84, d); float a = max(core, body * 0.82) * vA; if (a < 0.01) discard; vec3 lit = mix(vC, vec3(1.0), (1.0 - smoothstep(0.0, 0.3, d)) * 0.35); gl_FragColor = vec4(mix(vec3(0.05, 0.06, 0.08), lit, core), a); }` });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 6; p.layers.set(0); APS.KXYZ.grp.add(p); }
  const GUNC = { green: '#19ff4a', red: '#ff1a10', white: '#ffffff' };
  const gunSt = { colour: null, flash: false };
  function gun(sig) {
    if (!sig) { GUN.on.value = 0; gunSt.colour = null; return; }
    gunSt.colour = sig.colour; gunSt.flash = !!sig.flash; GUN.on.value = 1;
    if (sig.colour === 'redgreen') { GUN.c1.value.copy(lin(GUNC.red)); GUN.c2.value.copy(lin(GUNC.green)); GUN.flash.value = 2; }
    else { GUN.c1.value.copy(lin(GUNC[sig.colour])); GUN.c2.value.copy(GUN.c1.value); GUN.flash.value = sig.flash ? 1 : 0; }
  }

  // ---- airplanes: yours (drawn in a separate pass from the seat) and copies for the others
  const np = await loadPlane2({ base: MODELS, keep: ['Propeller'] });
  const craft = new THREE.Group(); craft.add(np.group); scene.add(craft);
  np.group.traverse((o) => { o.layers.set(1); if (o.isMesh) for (const mm of [].concat(o.material)) if (mm && mm.name === 'Glass') { mm.transparent = true; mm.opacity = 0.07; mm.depthWrite = false; } if (o.name && /Sun_Visor/.test(o.name)) o.visible = false; });
  Object.assign(np.T, { master: 1, avionics: 1, beacon: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3, throttle: 0.05 }); Object.assign(np.P, { master: 1, avionics: 1, mixture: 1, fuel_L: 20, fuel_R: 20, ignition: 3, throttle: 0.05 }); np.eng.running = true;
  craft.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(np.group); const NOSE = bb.max.x, FOOT = bb.min.y;
  const EYE = new THREE.Vector3(-2.56, 1.78, -0.27);
  const prop = np.byName('Propeller');
  // radio screens: draw the frequencies on the NavCom faces
  const screens = {};
  for (const [k, nm] of [['com1', 'NavCom_1_Screen'], ['com2', 'NavCom_2_Screen']]) {
    const node = np.byName(nm); if (!node) continue; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 146; const tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace;
    node.traverse((o) => { if (o.isMesh) { o.material.map = tex; o.material.emissiveMap = tex; o.material.emissive = new THREE.Color(1, 1, 1); o.material.needsUpdate = true; } }); screens[k] = { cv, tex };
  }
  function drawScreens(R) {
    for (const k of ['com1', 'com2']) { const s = screens[k]; if (!s) continue; const g = s.cv.getContext('2d'), r = R[k]; g.fillStyle = '#0b0602'; g.fillRect(0, 0, 1024, 146); g.textBaseline = 'middle';
      g.fillStyle = '#ffa52b'; g.font = 'bold 62px sans-serif'; g.fillText(r.act, 44, 80); g.globalAlpha = 0.8; g.font = 'bold 46px sans-serif'; g.fillText(r.sby, 295, 80); g.globalAlpha = 1;
      g.font = 'bold 62px sans-serif'; g.fillText(k === 'com1' ? '110.50' : '113.90', 568, 80); g.globalAlpha = 0.8; g.font = 'bold 46px sans-serif'; g.fillText(k === 'com1' ? '114.30' : '108.20', 818, 80); g.globalAlpha = 1;
      if (R.mic === k) { g.fillStyle = '#ffa52b'; g.font = 'bold 24px sans-serif'; g.fillText(R.tx ? 'TX' : 'MIC', 44, 22); }
      s.tex.needsUpdate = true; }
  }
  // the other airplanes: copies of the same model (static), on the world layer. tint: a paint colour for that copy.
  // a soft shadow under each airplane on the ground (by day), offset away from the sun
  const pTex = planeShadowTexture(), pShadowMat = new THREE.MeshBasicMaterial({ map: pTex, color: 0x0a0c14, transparent: true, opacity: 0.42, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 });
  pShadowMat.alphaMap = pTex; pShadowMat.map = null;
  const shadowOf = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), pShadowMat); m.renderOrder = 3; m.layers.set(0); scene.add(m); return m; };
  const myShadow = shadowOf(); let dayShadows = false;   // set by applyTod
  function placeShadow(m, p, scale = 1) {
    m.visible = !(p.z > 1) && dayShadows; if (!m.visible) return;
    const h = p.hdg * D2R, dx = Math.sin(h), dy = Math.cos(h), k = 1.7 * scale, cx = p.x - dx * 3.0 * scale + (-sun.position.x / sun.position.y) * k, cy = p.y - dy * 3.0 * scale + (sun.position.z / sun.position.y) * k;
    m.position.set(cx, 0.05, -cy); m.rotation.set(0, (90 - p.hdg) * D2R, 0); m.scale.setScalar(scale);
  }
  const others = {};
  function addOther(id, tint) {
    const g = np.group.clone(true); g.traverse((o) => { o.layers.set(0); });
    if (tint) { const tc = lin(tint), done = new Map(); g.traverse((o) => { if (!o.isMesh) return; const fix = (m) => { if (!m || !/^(Paint_White|Livery_)/.test(m.name)) return m; if (!done.has(m)) { const c = m.clone(); if (m.name === 'Paint_White') c.color.copy(tc); else c.color.multiplyScalar(0.5); done.set(m, c); } return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material); }); }
    const c = new THREE.Group(); c.add(g); scene.add(c); const pr = g.getObjectByName('Propeller'); others[id] = { c, prop: pr, spin: false, light: false, p: { x: 0, y: 0, z: 0, hdg: 0 }, sh: shadowOf() }; return others[id];
  }
  // a small light on each airplane in the air (its landing light), so that traffic a mile or two away can be found
  const GL = 10, glp = new Float32Array(GL * 3), gla = new Float32Array(GL);
  const glg = new THREE.BufferGeometry(); glg.setAttribute('position', new THREE.BufferAttribute(glp, 3)); glg.setAttribute('al', new THREE.BufferAttribute(gla, 1));
  const glints = new THREE.Points(glg, new THREE.ShaderMaterial({ uniforms: { px: LU.px, night: LU.night, zm: LU.zm }, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'uniform float px, night, zm; attribute float al; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vA = al; gl_PointSize = clamp(2400.0 / length(mv.xyz), 6.5, 10.0) * px * (1.0 + night * 0.6) * sqrt(zm); }',
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.35, 1.0, d)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(1.0, 0.98, 0.92), a); }' }));
  glints.frustumCulled = false; glints.renderOrder = 5; glints.layers.set(0); scene.add(glints);
  function drawGlints() { let i = 0; for (const k in others) { const o = others[k]; if (i >= GL) break; if (!o.c.visible || !o.light) continue; const p = B(o.p.x, o.p.y, (o.p.z || 0) + 1.2); glp.set([p.x, p.y, p.z], i * 3); gla[i] = 0.95; i++; } for (; i < GL; i++) gla[i] = 0; glg.attributes.position.needsUpdate = true; glg.attributes.al.needsUpdate = true; }

  // taxi light and landing light of your airplane (on at night)
  const taxiLight = new THREE.SpotLight(0xfff1dc, 0, 160, 0.42, 0.5, 1.0); taxiLight.layers.enableAll(); taxiLight.position.set(1.0, 1.0, -0.2); const tTarget = new THREE.Object3D(); tTarget.position.set(40, -1.2, 0); craft.add(taxiLight); craft.add(tTarget); taxiLight.target = tTarget;
  { // the 172S landing and taxi lights are in the left wing's leading edge: put the lamp where the model has its lens
    const lens = np.byName('Landing_Light_Lens'); if (lens) { craft.updateMatrixWorld(true); const w = lens.getWorldPosition(new THREE.Vector3()); craft.worldToLocal(w); taxiLight.position.copy(w); tTarget.position.set(w.x + 40, -1.2, w.z); } }

  // ---- poses. A pose is where the nose is: x, y (metres), z (metres above the field; 0 on the ground), heading, and in
  // the air pitch (nose up +) and bank (right +), in degrees.
  let dirty = true;
  const pose = { x: -195, y: 315, z: 0, hdg: 90, pitch: 0, bank: 0 };
  function placeCraft(c, p) { const h = p.hdg * D2R, dx = Math.sin(h), dy = Math.cos(h); c.position.copy(B(p.x - dx * NOSE, p.y - dy * NOSE, (p.z || 0) - FOOT)); c.rotation.set((p.bank || 0) * D2R, (90 - p.hdg) * D2R, (p.pitch || 0) * D2R, 'YZX'); c.updateMatrixWorld(true); }
  let groundLights = null;   // set once the lighting exists: switches the taxi light with the airplane on or off the ground
  function setPose(p) {
    Object.assign(pose, { z: 0, pitch: 0, bank: 0 }, p); placeCraft(craft, pose); placeShadow(myShadow, pose); dirty = true; if (groundLights) groundLights();
    // the flight instruments follow: heading always; altitude, airspeed and attitude when given
    np.T.heading = np.P.heading = ((pose.hdg % 360) + 360) % 360; np.T.bank = pose.bank || 0; np.T.pitch = pose.pitch || 0;
    if (p.alt != null) np.T.altitude = np.P.altitude = p.alt; if (p.ias != null) np.T.airspeed = p.ias;
    if (p.rpm != null) np.T.throttle = clamp((p.rpm - 1000) / 1350, 0, 1);
  }
  function setOther(id, p) {
    if (p === null) { if (others[id]) { others[id].c.visible = false; others[id].sh.visible = false; } return; }
    const o = others[id] || addOther(id, p.tint); o.c.visible = true; Object.assign(o.p, { z: 0, pitch: 0, bank: 0 }, p); placeCraft(o.c, o.p); o.spin = !!p.spin; o.light = !!p.light; dirty = true;
  }
  // a flight model places the airplane itself (Test Yourself): p is the world position of the model's origin and q its rotation
  // (three.js); nose is the pose the rest of the scene uses (the outside camera, the shadow, the taxi light)
  function setCraft(p, q, nose) { craft.position.copy(p); craft.quaternion.copy(q); craft.updateMatrixWorld(true); Object.assign(pose, nose); placeShadow(myShadow, pose); dirty = true; if (groundLights) groundLights(); }
  const hideOthers = () => { for (const k in others) { others[k].c.visible = false; others[k].sh.visible = false; } };
  // an airplane more than 450 m away is drawn larger than life (up to 6 times), so that it stays about 1.4 degrees wide
  // and can be found on a screen. Its wheels stay at its true height.
  const od = new THREE.Vector3();
  function sizeOthers(from) { for (const k in others) { const o = others[k]; if (!o.c.visible) continue; const h = o.p.hdg * D2R; od.copy(B(o.p.x - Math.sin(h) * NOSE, o.p.y - Math.cos(h) * NOSE, o.p.z || 0)); const s = clamp(od.distanceTo(from) / 320, 1, 6); o.c.scale.setScalar(s); o.c.position.y = od.y - FOOT * s; placeShadow(o.sh, o.p, s); } }
  setPose(pose);

  // ---- time of day and lighting
  const st = { tod: 'day', view: 'seat', yaw: 0, pitch: -4, rwy: 1, twy: 1, live: 0, chase: { dist: 16, h: 5.5 }, focus: null };
  const TOD = {
    day: { sun: 2.4, sunC: '#fff1dc', el: 40, az: 135, hemi: 1.15, hs: '#cfe1ff', hg: '#8a8778', hor: '#c4d3e2', mid: '#8db5df', zen: '#3a74c0', glow: '#fff0d6', cl: '#ffffff', cd: '#a3adbb', stars: 0, fog: 3.6e-5, night: 0, glowI: 0.45, exp: 0.95, env: 1.0 },
    dusk: { sun: 0.85, sunC: '#ffc49c', el: 3, az: 245, hemi: 0.62, hs: '#9aa2c8', hg: '#4a4540', hor: '#eeac80', mid: '#9c88a6', zen: '#2a4170', glow: '#ff9a50', cl: '#ffc8a0', cd: '#6c5c74', stars: 0.15, fog: 3.2e-5, night: 0.65, glowI: 1.2, exp: 1.0, env: 0.35 },
    night: { sun: 0.0, sunC: '#ffffff', el: -20, az: 250, hemi: 0.2, hs: '#31406a', hg: '#14181f', hor: '#0f1626', mid: '#0a1020', zen: '#02040a', glow: '#000000', cl: '#1a2030', cd: '#0b0f17', stars: 0.9, fog: 3.6e-5, night: 1, glowI: 2.0, exp: 1.15, env: 0.06 },
  };
  function applyTod() {
    const T = TOD[st.tod]; sun.intensity = T.sun; const az = T.az * D2R, el = Math.max(T.el, 4) * D2R; sun.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(1000);
    skyU.sunDir.value.copy(sun.position).normalize(); hemi.intensity = T.hemi; hemi.color.copy(lin(T.hs)); hemi.groundColor.copy(lin(T.hg)); sun.color.copy(lin(T.sunC));
    skyU.hor.value.copy(lin(T.hor)); skyU.mid.value.copy(lin(T.mid)); skyU.zen.value.copy(lin(T.zen)); skyU.glow.value.copy(lin(T.glow)); skyU.cloudLit.value.copy(lin(T.cl)); skyU.cloudDark.value.copy(lin(T.cd)); skyU.stars.value = T.stars;
    // the clouds match the recorded weather: few clouds at Aviationary Field, clear below 12,000 at Cedar Flats
    skyU.cu.value = (LANDS[A.id] || {}).cu || 0; skyU.ci.value = st.tod === 'night' ? 0 : 0.2;
    scene.fog.color.copy(lin(T.hor)); scene.fog.density = T.fog; scene.environmentIntensity = T.env;
    dayShadows = T.night < 0.5; A.shadow.visible = dayShadows; if (A.shadow.visible) { A.shadow.geometry.dispose(); A.shadow.geometry = buildingShadowGeometry(A.id, (AIRPORTS[A.id] || {}).buildings || [], sun.position.clone().normalize()); }
    placeShadow(myShadow, pose); for (const k in others) if (others[k].c.visible) placeShadow(others[k].sh, others[k].p, others[k].c.scale.x);
    LU.night.value = T.night; for (const m of A.glow) m.emissiveIntensity = T.glowI * (m.userData.gk || 1); renderer.toneMappingExposure = T.exp;
    const lit = T.night > 0.5; taxiLight.intensity = lit && !(pose.z > 2) ? 60 : 0; for (const f of A.floods) f.intensity = lit ? 26 : 0;
    groundLights = () => { taxiLight.intensity = TOD[st.tod].night > 0.5 && !(pose.z > 2) ? 60 : 0; };
    ownLights(); dirty = true;
  }
  // your own taxi light's glow halo sits a metre from your eye: from the seat it would fill the side window, so it shows only from outside
  function ownLights() { const lit = TOD[st.tod].night > 0.5; Object.assign(np.T, { nav_lights: lit ? 1 : 0, taxi_light: lit && st.view !== 'seat' ? 1 : 0, strobe: 0 }); }
  function setTod(t) { st.tod = t; applyTod(); }
  function setLevels(rwy, twy) { st.rwy = rwy; st.twy = twy == null ? rwy : twy; LU.rwy.value = rwy; LU.twy.value = st.twy; dirty = true; }
  applyTod();

  // ---- cameras and views: seat (two passes: the world, then the cockpit on top), outside (chase), a fixed shot
  const cam = new THREE.PerspectiveCamera(60, 1, 0.3, 30000), cam2 = new THREE.PerspectiveCamera(60, 1, 0.05, 40), farCam = new THREE.PerspectiveCamera(60, 1, 20, 150000);
  // the sky and the far land are drawn first, from the same eye, with planes that suit kilometres; the airport goes on top
  function drawFar(c) { farCam.position.copy(c.position); farCam.quaternion.copy(c.quaternion); farCam.fov = c.fov; farCam.aspect = c.aspect; farCam.updateProjectionMatrix(); farCam.updateMatrixWorld(true);
    farCam.layers.set(3); farCam.layers.enable(4); sky.position.copy(c.position); renderer.render(scene, farCam); renderer.clearDepth(); }
  const tmp = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler();
  let W = 1, H = 1;
  function layout() { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); dirty = true; }
  function fovFor(hfov) { return clamp(2 * Math.atan(Math.tan(hfov * D2R / 2) / (W / H)) / D2R, hfov < 40 ? 8 : 30, 75); }
  function aim(c, from, yawDeg, pitchDeg) { c.position.copy(from); const h = yawDeg * D2R, p = pitchDeg * D2R; c.up.set(0, 1, 0); c.lookAt(tmp.set(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).add(from)); }
  function render() {
    renderer.setViewport(0, 0, W, H); renderer.setScissorTest(false);
    const T = TOD[st.tod]; renderer.setClearColor(lin(T.hor), 1); renderer.clear(true, true, true);
    const asp = W / H; cam.aspect = asp; cam2.aspect = asp; drawGlints();
    LU.zm.value = st.view === 'seat' ? 74 / (st.hfov || 74) : st.view === 'shot' && st.shot ? clamp(60 / (st.shot.hfov || 50), 1, 3) : 1;
    const far = pose.z > 30 ? 60000 : 30000;
    if (st.view === 'seat') {
      const eye = EYE.clone().applyMatrix4(craft.matrixWorld); cam.fov = cam2.fov = fovFor(st.hfov || 74);
      // the head turns inside the airplane: the airplane's own attitude (heading, pitch, bank), then your look left/right and up/down
      cam.position.copy(eye); sizeOthers(eye); craft.getWorldQuaternion(qa); qb.setFromEuler(eu.set(st.pitch * D2R, -(90 + st.yaw) * D2R, 0, 'YXZ')); cam.quaternion.copy(qa).multiply(qb);
      cam.near = 0.3; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); drawFar(cam); cam.layers.set(0);
      LU.cam.value.copy(cam.position); if (prop) prop.visible = false;
      renderer.render(scene, cam); renderer.clearDepth();
      cam2.position.copy(cam.position); cam2.quaternion.copy(cam.quaternion); cam2.near = 0.05; cam2.far = 40; cam2.updateProjectionMatrix(); cam2.layers.set(1); renderer.render(scene, cam2);
    } else {
      let from;
      if (st.view === 'shot' && st.shot) { const s = st.shot; from = B(...s.p); cam.position.copy(from); cam.up.set(0, 1, 0); if (s.up) cam.up.set(s.up[0], s.up[2], -s.up[1]); cam.lookAt(B(...s.t)); cam.fov = fovFor(s.hfov || 50); }
      else { const h = (pose.hdg + st.yaw) * D2R, d = st.chase.dist; from = B(pose.x - Math.sin(h) * d, pose.y - Math.cos(h) * d, (pose.z || 0) + st.chase.h); aim(cam, from, pose.hdg + st.yaw, -12 + st.pitch * 0.5); cam.fov = fovFor(62); }
      sizeOthers(cam.position); cam.near = 0.3; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); drawFar(cam); cam.layers.set(0); cam.layers.enable(1); LU.cam.value.copy(cam.position); if (prop) prop.visible = true;
      renderer.render(scene, cam);
    }
  }
  // where a world point lands on screen (for labels); null if behind
  function project(x, y, z) { tmp.copy(B(x, y, z)).project(cam); if (tmp.z > 1) return null; return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, onScreen: Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1 }; }
  // from the seat: how far (degrees) the middle of the view is from a world point, and which way to turn to face it
  const fwd = new THREE.Vector3(), to = new THREE.Vector3();
  function offAxis(x, y, z) { cam.getWorldDirection(fwd); to.copy(B(x, y, z)).sub(cam.position).normalize(); return Math.acos(clamp(fwd.dot(to), -1, 1)) / D2R; }
  // the look (yaw from the nose, pitch) that faces a world point from the seat, whatever the airplane's attitude:
  // the direction is taken into the airplane's own frame, where +x is the nose and +z is the right wing
  const qi = new THREE.Quaternion();
  function lookTo(x, y, z) { const eye = EYE.clone().applyMatrix4(craft.matrixWorld); craft.getWorldQuaternion(qi).invert(); to.copy(B(x, y, z)).sub(eye).normalize().applyQuaternion(qi); return { yaw: Math.atan2(to.z, to.x) / D2R, pitch: Math.asin(clamp(to.y, -1, 1)) / D2R }; }

  // ---- frame loop: render when something changed or while something moves
  let last = performance.now(), onFrame = null, onDrawn = null, R = null; void dirty;
  function frame() {
    const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; const t = now / 1000;
    if (onFrame) onFrame(dt, t);
    LU.t.value = t; setSock(t);
    np.step(dt, t); for (const k in others) { const o = others[k]; if (o.spin && o.prop && o.c.visible) o.prop.rotation.x += dt * 9; }
    if (R && R.dirty) { drawScreens(R); R.dirty = false; }
    if (!W || !H || st.noRender) return; render(); if (onDrawn) onDrawn();   // labels placed with the camera just drawn (not the last frame's)
    stage.dataset.frames = String((+stage.dataset.frames || 0) + 1);
  }
  renderer.setAnimationLoop(frame);
  new ResizeObserver(layout).observe(stage); layout();

  // look around from the seat: drag, or the arrow keys
  let drag = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (lookFilter && !lookFilter(e)) return; drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; const k = (st.hfov || 74) * 0.95 / Math.max(300, W); st.yaw = clamp(drag.yaw - (e.clientX - drag.x) * k, -150, 150); st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * k, -40, 30); });
  renderer.domElement.addEventListener('pointerup', () => { drag = null; });
  function look(yaw, pitch) { if (yaw != null) st.yaw = clamp(yaw, -150, 150); if (pitch != null) st.pitch = clamp(pitch, -40, 30); }
  function setView(v, shot) { st.view = v; st.shot = shot || null; ownLights(); dirty = true; }

  return { craft, setCraft, EYE, cam, scene, st, setPose, setOther, hideOthers, others, pose, setTod, setLevels, setWet, setView, look, lookTo, offAxis, project, wind, NOSE, gun, gunSt, useAirport, airport: () => A, APS, np,
    get meta() { return A.meta; }, get byName() { return A.byName; }, get signs() { return A.signs; },
    onFrame: (f) => { onFrame = f; }, onDrawn: (f) => { onDrawn = f; }, radio: (r) => { R = r; R.dirty = true; }, renderer, B };
}
