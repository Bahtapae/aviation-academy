// Section 6, Weather: the 3D stage. The weather scenes built in Blender (models/wx/*.glb) and the Cessna 172S are
// drawn from the pilot's seat, from the side as a section through the atmosphere, or from the air. What is drawn is
// set from a decoded report (visibility, cloud layers, wind, fog), so the picture and the report agree by construction.
// World frame as in Blender: e east, n north, z up, metres above the field. Three.js: (x, y, z) = (e, z, -n).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadPlane2 } from '../plane2.js';
import { SM, FT } from './codes.js';
import { makeRenderer, trackLoads } from '../fallback3d.js';

const MODELS = window.__AA_MODELS || '../walkaround/models/';
const B = (e, n, z = 0) => new THREE.Vector3(e, z, -n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
const D2R = Math.PI / 180;

// ---- fog: Koschmieder's law (contrast falls as exp(-k d), k = 3.912 / visibility), plus one slab of fog with a top
// and, for a bank arriving from the lake, a front edge. Three's own FogExp2 is Gaussian, so the chunks are replaced.
const SH = { slab: { value: new THREE.Vector4(0, 0, -1e9, 0) }, slabColor: { value: new THREE.Vector3(0.8, 0.8, 0.8) } };
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogWorld;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = length( mvPosition.xyz ); vFogWorld = cameraPosition + ( mvPosition.xyz * mat3( viewMatrix ) );\n#endif';
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogWorld; uniform vec4 wxSlab; uniform vec3 wxSlabColor;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear; uniform float fogFar;
  #endif
  vec2 wxSeg( float a, float b ) { if ( a >= 0.0 && b >= 0.0 ) return vec2( 0.0, 1.0 ); if ( a < 0.0 && b < 0.0 ) return vec2( 1.0, 0.0 ); float t = a / ( a - b ); return a >= 0.0 ? vec2( 0.0, t ) : vec2( t, 1.0 ); }
  float wxEdge( float z ) { return wxSlab.z + 700.0 * sin( z * 0.0007 ) + 260.0 * sin( z * 0.0023 + 1.3 ); }
  float wxSlabLen( vec3 C, vec3 P ) { vec2 i1 = wxSeg( wxSlab.x - C.y, wxSlab.x - P.y ), i2 = wxSeg( C.x - wxEdge( C.z ), P.x - wxEdge( P.z ) ); return max( 0.0, min( i1.y, i2.y ) - max( i1.x, i2.x ) ) * distance( C, P ); }
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * vFogDepth );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
    if ( wxSlab.w > 0.5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, wxSlabColor, 1.0 - exp( - wxSlab.y * wxSlabLen( cameraPosition, vFogWorld ) ) );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
  #endif
#endif`;
function fogPatch(m) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.wxSlab = SH.slab; sh.uniforms.wxSlabColor = SH.slabColor; }; return m; }

// ---- clouds: lit lumps with soft, see-through edges (hashed alpha on the facing ratio) and a far fade
function cloudMat(tint = 1) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, alphaHash: true, side: THREE.FrontSide });
  m.userData.tint = { value: new THREE.Color(tint, tint, tint) }; m.userData.soft = { value: 0.5 }; m.userData.fade = { value: new THREE.Vector2(1e9, 2e9) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.wxSlab = SH.slab; sh.uniforms.wxSlabColor = SH.slabColor; sh.uniforms.wxFade = m.userData.fade; sh.uniforms.wxTint = m.userData.tint; sh.uniforms.wxSoft = m.userData.soft;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 wxFade; uniform vec3 wxTint; uniform float wxSoft;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= wxTint;')
      .replace('#include <alphahash_fragment>', ' { float fr = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); diffuseColor.a *= smoothstep( 0.02, wxSoft, fr ) * ( 1.0 - smoothstep( wxFade.x, wxFade.y, length( vViewPosition ) ) ); }\n#include <alphahash_fragment>');
  };
  m.customProgramCacheKey = () => 'wxcloud'; return m;
}

export async function createScene({ stage, over }) {
  // the real renderer, or (no WebGL here) a stand-in that draws nothing while the page shows pictures (ui.js, fbAlt)
  trackLoads();
  const renderer = makeRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false; renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const HAZE = lin(0.50, 0.53, 0.58); scene.fog = new THREE.FogExp2(HAZE.clone(), 3.912 / (30 * SM));
  const meta = await fetch(MODELS + 'wx/wx-meta.json').then((r) => { if (!r.ok) throw new Error('weather data ' + r.status); return r.json(); });

  // ---- terrain heights (for sections, labels and the map)
  const G = meta.grid; { const bin = atob(G.b64), a = new Int16Array(bin.length / 2), dv = new DataView(Uint8Array.from(bin, (c) => c.charCodeAt(0)).buffer); for (let i = 0; i < a.length; i++) a[i] = dv.getInt16(i * 2, true); G.h = a; }
  const hgrid = (e, n) => { const fx = clamp((e - G.x0) / G.step, 0, G.nx - 1.001), fy = clamp((n - G.y0) / G.step, 0, G.ny - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, at = (a, b) => G.h[b * G.nx + a] / 10; return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };

  // ---- sky dome (perspective views): horizon in the haze colour, so the land fades into it
  const skyU = { hor: { value: HAZE.clone() }, zen: { value: lin(0.10, 0.22, 0.55) }, wxSlab: SH.slab, slabLin: { value: lin(0.6, 0.62, 0.65) }, cam: { value: new THREE.Vector3() }, haze: { value: 0.0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 0.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 hor, zen, cam, slabLin; uniform vec4 wxSlab; uniform float haze; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = y > 0. ? mix(hor, zen, pow(clamp(y, 0., 1.), 0.55 + 2.5 * haze) * (1.0 - haze)) : hor;
        if (wxSlab.w > 0.5) { float len = 0.0; if (cam.y < wxSlab.x && cam.x > wxSlab.z - 1.0) len = y > 0.0005 ? min((wxSlab.x - cam.y) / y, 60000.0) : 60000.0; else if (cam.y >= wxSlab.x && y < -0.0005) len = 60000.0; c = mix(slabLin, c, exp(-wxSlab.y * len)); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; sky.layers.set(3); scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.6); sun.position.set(-0.55, 0.65, 0.52).multiplyScalar(1000); sun.layers.enableAll(); scene.add(sun);
  const hemi = new THREE.HemisphereLight(0x9fb4d8, 0x5a5040, 1.1); hemi.layers.enableAll(); scene.add(hemi);

  // ---- loading
  const draco = new DRACOLoader().setDecoderPath(MODELS + 'draco/'); const loader = new GLTFLoader().setDRACOLoader(draco);
  const fam = {}, cloudMats = new Set(), lightMats = [];
  const isCloud = (n) => /Deck_|Cloud_|Storm_|Micro_Base|Mtn_|Front(Warm|Cold)_(Ci|Cs|As|Ns|Cb|Anvil|Cu|Sc)/.test(n);
  // the cloud lumps come out of the export facing inward: turn them so their tops catch the light
  function outward(g) { const p = g.attributes.position, nm = g.attributes.normal, ix = g.index; g.computeBoundingBox(); const ym = (g.boundingBox.min.y + g.boundingBox.max.y) / 2; let s = 0; for (let i = 0; i < p.count; i += 3) s += nm.getY(i) * (p.getY(i) - ym); if (s >= 0 || !ix) return; const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; g.computeVertexNormals(); }
  // one lump = one connected piece of the mesh; a slice keeps the lumps whose centre lies between two east-west limits
  function lumps(g) { if (g.userData.lumps) return g.userData.lumps; const p = g.attributes.position, a = g.index.array, par = new Int32Array(p.count); for (let i = 0; i < par.length; i++) par[i] = i; const fd = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let i = 0; i < a.length; i += 3) { const r0 = fd(a[i]), r1 = fd(a[i + 1]), r2 = fd(a[i + 2]); if (r1 !== r0) par[r1] = r0; if (r2 !== r0) par[fd(r2)] = r0; }
    const sx = new Float64Array(p.count), cn = new Int32Array(p.count); for (let i = 0; i < p.count; i++) { const r = fd(i); sx[r] += p.getX(i); cn[r]++; } return (g.userData.lumps = { fd, sx, cn }); }
  const sliceCache = new Map();
  function sliceGeo(g, x0, x1) { const key = g.uuid + ':' + x0 + ':' + x1; if (sliceCache.has(key)) return sliceCache.get(key); const { fd, sx, cn } = lumps(g), a = g.index.array, out = []; for (let i = 0; i < a.length; i += 3) { const r = fd(a[i]), c = sx[r] / cn[r]; if (c >= x0 && c <= x1) out.push(a[i], a[i + 1], a[i + 2]); }
    const s2 = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) s2.setAttribute(k, g.attributes[k]); s2.setIndex(out); sliceCache.set(key, s2); return s2; }
  function prep(name, root) {
    root.traverse((o) => {
      if (!o.isMesh) return; o.geometry.computeVertexNormals(); const n = o.name || (o.parent && o.parent.name) || '';
      if (isCloud(n)) { outward(o.geometry); o.material = cloudMat(1); cloudMats.add(o.material); o.userData.cloud = true; }
      else { const src = o.material, c = src.color ? src.color.clone() : new THREE.Color(0.6, 0.6, 0.6), em = src.emissive && (src.emissive.r + src.emissive.g + src.emissive.b) > 0.01;
        const m = new THREE.MeshLambertMaterial({ color: o.geometry.attributes.color ? 0xffffff : c, vertexColors: !!o.geometry.attributes.color, transparent: src.opacity < 0.99, opacity: src.opacity, side: /Air$|Surface|Rain/.test(n) ? THREE.DoubleSide : THREE.FrontSide });
        if (em || /Lights|Beacon/.test(n)) { m.emissive = (em ? src.emissive : c).clone(); m.userData.light = true; lightMats.push(m); }
        if (/_WarmAir/.test(n)) o.userData.hide = true; if (/_ColdAir/.test(n)) { m.color.set(0x7fa3cc); m.transparent = true; m.opacity = 0.6; m.depthWrite = false; }
        o.material = fogPatch(m); }
    });
    return root;
  }
  const load = (name) => (fam[name] ||= loader.loadAsync(`${MODELS}wx/wx-${name}.glb`).then((g) => { const r = prep(name, g.scene); r.visible = false; scene.add(r); return r; }));
  const find = (root, part) => { let hit = null; root.traverse((o) => { if (!hit && o.name && o.name.includes(part)) hit = o; }); return hit; };
  const all = (root, re) => { const a = []; root.traverse((o) => { if (o.name && re.test(o.name) && (o.isMesh || o.children.length)) a.push(o); }); return a; };

  // ---- the airplane
  const craft = new THREE.Group(); scene.add(craft); let np = null; const glass = []; let iceRoot = null;
  const planeReady = loadPlane2({ base: MODELS, keep: ['Propeller'] }).then((m) => {
    np = m; craft.add(np.group);
    np.group.traverse((o) => { o.layers.set(1); if (o.isMesh) for (const mm of [].concat(o.material)) { if (mm && mm.name === 'Glass' && !glass.includes(mm)) glass.push(mm); } });
    Object.assign(np.T, { master: 1, mixture: 1, fuel_L: 20, fuel_R: 20 }); Object.assign(np.P, { master: 1, mixture: 1, fuel_L: 20, fuel_R: 20 });
    for (const g of glass) { g.transparent = true; g.opacity = 0.07; g.depthWrite = false; }
    np.group.traverse((o) => { if (o.name && /Sun_Visor/.test(o.name)) o.visible = false; });
  });
  const EYE = new THREE.Vector3(-2.56, 1.78, -0.27);           // left-seat eye in the model's own frame (nose +x)
  function placeCraft(e, n, z, hdg, pitch = 0) { craft.position.copy(B(e, n, z)); craft.rotation.set(0, (90 - hdg) * D2R, pitch * D2R, 'YZX'); craft.updateMatrixWorld(true); }

  // ---- state
  const st = { place: null, views: [], wx: {}, p: {}, marksFn: null, spec: null, eyeY: 2, eyeX: 0 };
  const places = {}; const tmpV = new THREE.Vector3();
  const wxDefault = { vis: 30, layers: [], fog: null, bank: null, rain: 0, wind: { dir: 0, kt: 0, gust: null }, sunEl: 45, hi: null };
  let dirty = true, live = 0;

  // ---- windsock (built here so it can swing)
  const sock = new THREE.Group(); { const pole = B(60, 260, 6.4); sock.position.copy(pole); for (let k = 0; k < 5; k++) { const g = new THREE.CylinderGeometry(0.42 - k * 0.055, 0.365 - k * 0.055, 0.8, 12, 1, true); g.rotateZ(Math.PI / 2); g.translate(0.4 + k * 0.8, 0, 0); const m = new THREE.Mesh(g, fogPatch(new THREE.MeshLambertMaterial({ color: k % 2 ? 0xf2f2ee : 0xff6a13, side: THREE.DoubleSide }))); m.userData.k = k; sock.add(m); } scene.add(sock); }
  function setSock(w, t) { const kt = w && !w.calm ? (w.kt || 0) : 0, gust = w && w.gust ? Math.sin(t * 2.1) * 0.5 + 0.5 : 0, v = kt + (w && w.gust ? (w.gust - kt) * gust : 0); const droop = lerp(80, 4, clamp(v / 15, 0, 1)) * D2R; const dir = w && w.dir != null ? w.dir : 0;
    // the sock points downwind: toward dir + 180
    sock.rotation.set(0, (90 - (dir + 180)) * D2R + (kt ? Math.sin(t * 1.3) * 0.06 : 0), -droop, 'YZX'); }

  // ---- cloud layers from a report
  const layerGroup = new THREE.Group(); scene.add(layerGroup); let deckGeo = null;
  const fogBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xdfe4e8, transparent: true, opacity: 0.72, depthWrite: false, fog: false })); fogBox.layers.set(2); fogBox.visible = false; scene.add(fogBox);
  function setLayers(layers, hi) {
    for (const m of layerGroup.children) { cloudMats.delete(m.material); m.material.dispose(); } layerGroup.clear(); if (!deckGeo || !layers) return;
    const nAbove = (i) => layers.slice(i + 1).some((l) => l.cover === 'BKN' || l.cover === 'OVC');
    layers.forEach((l, i) => { const g = deckGeo[l.cover]; if (!g) return; const tint = (l.cover === 'OVC' ? 0.62 : l.cover === 'BKN' ? 0.74 : 0.95) * (nAbove(i) ? 0.82 : 1) * (l.cb ? 0.7 : 1);
      const m = new THREE.Mesh(g, cloudMat(tint)); cloudMats.add(m.material); if (hi === i) m.material.userData.tint.value.setRGB(1.0, 0.56, 0.34);
      m.position.y = l.base * FT; m.scale.y = l.thick || (l.cb ? 2.4 : 0.55); m.rotation.y = i % 2 ? Math.PI : 0; m.userData.layer = i; layerGroup.add(m); });
  }

  // ---- lighting, haze and fog for the current weather
  function applyWx() {
    const w = st.wx, el = w.sunEl == null ? 45 : w.sunEl, day = sstep(-6, 8, el), cov = Math.max(0, ...(w.layers || []).map((l) => ({ FEW: 0.05, SCT: 0.25, BKN: 0.7, OVC: 1 }[l.cover] || 0))), inFog = (w.fog && st.eyeY < w.fog.top) || (w.bank && st.eyeY < w.bank.top && st.eyeX > w.bank.front), oc = Math.max(cov, inFog ? 0.8 : 0, w.rain ? 0.5 : 0, w.inCloud ? 1 : 0);
    sun.intensity = 2.9 * clamp(Math.sin(Math.max(el, 0) * D2R) * 1.6, 0, 1) * (1 - 0.85 * oc) * day; const az = (w.sunAz == null ? 200 : w.sunAz) * D2R, e2 = Math.max(el, 6) * D2R;
    sun.position.set(Math.sin(az) * Math.cos(e2), Math.sin(e2), -Math.cos(az) * Math.cos(e2)).multiplyScalar(1000); sun.color.setHSL(0.09, lerp(0.75, 0.25, sstep(0, 25, el)), 0.93);
    hemi.intensity = lerp(0.16, 1.15, day) * (1 - 0.22 * oc);
    const hz = HAZE.clone().lerp(lin(0.40, 0.42, 0.45), oc * 0.8).lerp(lin(0.62, 0.64, 0.67), inFog || w.inCloud ? 0.55 : 0).multiplyScalar(lerp(0.05, 1, day));
    const sl = lin(0.66, 0.68, 0.71).multiplyScalar(lerp(0.06, 1, day) * (1 - 0.25 * cov)); skyU.slabLin.value.copy(sl); { const c = sl.clone().convertLinearToSRGB(); SH.slabColor.value.set(c.r, c.g, c.b); } if (day < 0.5) hz.lerp(lin(0.012, 0.016, 0.03), 1 - day * 2);
    scene.fog.color.copy(hz); skyU.hor.value.copy(hz); skyU.zen.value.copy(lin(0.10, 0.22, 0.55)).lerp(lin(0.36, 0.38, 0.42), oc * 0.9).multiplyScalar(lerp(0.03, 1, day)); skyU.haze.value = clamp(1 - (w.vis || 30) / 12, 0, 0.85);
    for (const m of lightMats) m.emissiveIntensity = lerp(3.5, 0.15, day);
    stage.classList.toggle('rain1', w.rain === 1); stage.classList.toggle('rain2', w.rain >= 2); stage.dataset.night = day < 0.3 ? '1' : '';
  }
  // real air for a perspective view; clear air for a diagram
  function envFor(v) {
    const w = st.wx;
    if (v.diagram) { scene.fog.density = 3.912 / (400 * SM); SH.slab.value.set(0, 0, -1e9, 0); return; }
    const visM = clamp(w.vis == null ? 30 : w.vis, 0.05, 60) * SM; scene.fog.density = 3.912 / visM;
    if (w.inCloud) SH.slab.value.set(1e6, 3.912 / w.inCloud, -1e9, 1);
    else if (w.fog) SH.slab.value.set(w.fog.top, 3.912 / w.fog.vis, -1e9, 1);
    else if (w.bank) SH.slab.value.set(w.bank.top, 3.912 / w.bank.vis, w.bank.front, 1);
    else SH.slab.value.set(0, 0, -1e9, 0);
  }

  // ---- sections: a cut face of the ground for the side views
  const cuts = new THREE.Group(); scene.add(cuts);
  function soilCut(dir, at, u0, u1) {
    const key = `${dir}${at}:${u0}:${u1}`; let m = cuts.children.find((c) => c.userData.key === key); cuts.children.forEach((c) => { c.visible = false; }); if (m) { m.visible = true; return; }
    const N = 260, pos = [], idx = []; for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N), h = dir === 'W' ? hgrid(at, u) : hgrid(u, at), a = dir === 'W' ? B(at, u, Math.max(h, -2) + 0.5) : B(u, at, Math.max(h, -2) + 0.5), b = dir === 'W' ? B(at, u, -900) : B(u, at, -900); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x6f5d48, side: THREE.DoubleSide, fog: false })); m.layers.set(2); m.userData.key = key; cuts.add(m);
  }

  // ---- views
  const persp = new THREE.PerspectiveCamera(45, 1, 4, 170000), persp2 = new THREE.PerspectiveCamera(45, 1, 4, 170000), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200000), ortho2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200000);
  // each view: { id, name, seat?, persp?, ortho?, diagram, note }
  const VIEWS = {
    airport: {
      seat: { name: 'Pilot', seat: { at: [0, 12.72, 0, 0], yaw: -3, pitch: 1.5 }, hfov: 58 },
      side: { name: 'From the side', ortho: { dir: 'W', at: 300, u: [-500, 4700], z: [-120, 1500], slice: [-300, 1300], fit: true } },
      hill: { name: 'From the side', ortho: { dir: 'W', at: 1900, u: [-600, 8600], z: [-120, 1200], slice: [-400, 1200] } },
      air: { name: 'From the air', persp: { p: [1100, -3300, 380], d: [-0.2971, 0.9506, -0.0903], hfov: 62 } },
      lake: { name: 'From the air', persp: { p: [-2600, -11500, 1900], d: [0.7113, 0.6912, -0.1275], hfov: 74 } },
      ramp: { name: 'Outside', persp: { p: [16, -4, 3.2], t: [0, 12.5, 1.5], hfov: 50 } },
    },
    cloud: { atmos: { name: 'Atmosphere', ortho: { dir: 'N', at: 2000, u: [4300, 14700], z: [-150, 7200] } } },
    front: { atmos: { name: 'Atmosphere', ortho: { dir: 'N', at: -340000, u: [1000, 66500], z: [-1500, 24500], free: true } } },
    storm: {
      seat: { name: 'Pilot', seat: { at: [0, -2000, 1676.4, 338.5], yaw: 0, pitch: 4 }, hfov: 70 },
      side: { name: 'From the side', ortho: { dir: 'N', at: 14000, u: [-28500, 1500], z: [-200, 13600], cap: 1.3 } },
      micro: { name: 'Microburst', ortho: { dir: 'N', at: 26800, u: [-17700, -12300], z: [-60, 1900], cap: 1.6 } },
    },
    mtn: {
      seat: { name: 'Pilot', seat: { at: [-12000, 3000, 1371.6, 270], yaw: 0, pitch: 0 }, hfov: 70 },
      side: { name: 'From the side', ortho: { dir: 'N', at: -27450, u: [-36500, -6500], z: [-200, 4800], near: 30400 } },
    },
    ice: { wing: { name: 'Left wing', wing: true, hfov: 52 }, seat: { name: 'Pilot', seat: { at: [0, -20000, 1800, 0], yaw: -28, pitch: 2 }, hfov: 66 } },
  };
  let rects = [];
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false);
    const n = st.views.length; rects = n === 2 ? (W >= H * 2.3 ? [{ x: 0, y: 0, w: Math.floor(W / 2) - 1, h: H }, { x: Math.ceil(W / 2) + 1, y: 0, w: Math.floor(W / 2) - 1, h: H }] : [{ x: 0, y: 0, w: W, h: Math.floor(H / 2) - 1 }, { x: 0, y: Math.ceil(H / 2) + 1, w: W, h: Math.floor(H / 2) - 1 }]) : [{ x: 0, y: 0, w: W, h: H }];
    dirty = true;
  }
  // the part of the world an upright diagram shows: metres along the ground (u) and up (z). It keeps the ground scale
  // of the view and stretches heights by at most 2.2. A side view of the airport grows to hold the highest reported layer.
  function orthoBox(o, asp) {
    let u0 = o.u[0], u1 = o.u[1]; const z0 = o.z[0]; let z1 = o.z[1];
    if (st.place === 'airport' && st.wx) { const w = st.wx, tops = (w.layers || []).map((l) => l.base * FT).filter((b) => b <= 3700); if (w.fog) tops.push(w.fog.top); if (w.bank) tops.push(w.bank.top);
      if (tops.length) { const hi = Math.max(...tops); z1 = o.fit ? clamp(hi * 1.32 + 150, 430, 4700) : Math.max(z1, hi * 1.2 + 220); } }
    let ex = ((u1 - u0) / asp) / (z1 - z0);                               // > 1: room to spare vertically
    if (ex < 1) { const need = (z1 - z0) * asp; if (o.dir === 'W') u1 = u0 + need; else { const mid = (u0 + u1) / 2; u0 = mid - need / 2; u1 = mid + need / 2; } ex = 1; }
    const cap = o.cap || 2.2;
    if (o.fit && ex > cap) { u1 = u0 + (z1 - z0) * cap * asp; ex = cap; }   // show less ground rather than more empty sky
    const exag = o.free ? ex : Math.min(ex, cap);
    return { u0, u1, z0, z1: z0 + ((u1 - u0) / asp) / exag, exag };
  }
  function camFor(i) {
    const id = st.views[i], v = VIEWS[st.place][id], r = rects[i] || rects[0], asp = r.w / r.h;
    if (v.ortho) {
      const o = v.ortho, c = i ? ortho2 : ortho; const { u0, u1, z0, z1: zTop, exag } = orthoBox(o, asp);
      // looking west the camera's right-hand side is north; looking north it is east. Everything in front of the camera is drawn.
      if (o.dir === 'W') { c.position.set(o.at + 4200, 0, 0); c.rotation.set(0, Math.PI / 2, 0); } else { c.position.set(0, 0, -o.at); c.rotation.set(0, 0, 0); }
      c.left = u0; c.right = u1; c.bottom = z0; c.top = zTop; c.near = o.near || 10; c.far = o.dir === 'W' ? 4200 + (o.depth || 6500) : (o.far || 140000); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      c.userData.exag = exag; c.userData.box = { u0, u1, z0, z1: zTop }; return c;
    }
    const c = i ? persp2 : persp; c.aspect = asp; const hf = (v.hfov || (v.persp && v.persp.hfov) || 60) * D2R; c.fov = clamp(2 * Math.atan(Math.tan(hf / 2) / asp) / D2R, 24, v.seat ? 54 : 78);
    if (v.seat) { const s = v.seat; placeCraft(s.at[0], s.at[1], s.at[2], s.at[3], 0); c.position.copy(EYE).applyMatrix4(craft.matrixWorld); const h = (s.at[3] + s.yaw + (st.p.look || 0)) * D2R, p = s.pitch * D2R; c.up.set(0, 1, 0); c.lookAt(tmpV.set(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).multiplyScalar(1000).add(c.position)); }
    else if (v.wing) { placeCraft(0, -20000, 1800, 0, 3); const o = st.iceOff || new THREE.Vector3(); c.position.set(-1.2 + o.x, 2.5 + o.y, -2.0).applyMatrix4(craft.matrixWorld); c.up.set(0, 1, 0); c.lookAt(tmpV.set(-2.15 + o.x, 2.05 + o.y, -2.7).applyMatrix4(craft.matrixWorld)); }
    else { const p = v.persp; c.position.copy(B(...p.p)); c.up.set(0, 1, 0); if (p.t) c.lookAt(B(...p.t)); else c.lookAt(B(p.p[0] + p.d[0] * 1000, p.p[1] + p.d[1] * 1000, p.p[2] + p.d[2] * 1000)); }
    c.near = 4; c.far = 170000; c.updateProjectionMatrix(); c.updateMatrixWorld(true); return c;
  }
  function renderView(i) {
    const id = st.views[i], v = VIEWS[st.place][id], r = rects[i] || rects[0], H = stage.clientHeight, c = camFor(i); if (api.camHook) api.camHook(c, v, id, i); v.diagram = !!v.ortho; v.cam = c; v.rect = r;
    renderer.setViewport(r.x, H - r.y - r.h, r.w, r.h); renderer.setScissor(r.x, H - r.y - r.h, r.w, r.h); renderer.setScissorTest(true);
    st.eyeY = c.position.y; st.eyeX = c.position.x; applyWx(); envFor(v); renderer.setClearColor(v.diagram ? 0xcfe0ee : scene.fog.color, 1); renderer.clear(true, true, true);
    for (const m of cloudMats) m.userData.soft.value = v.diagram ? 0.16 : 0.5;
    for (const m of layerGroup.children) m.material.userData.fade.value.set(v.diagram ? 1e9 : 15500, v.diagram ? 2e9 : 19500);
    const swapped = [];
    if (v.ortho && v.ortho.slice) { const o = v.ortho; for (const m of layerGroup.children) { const x0 = o.at + o.slice[0], x1 = o.at + o.slice[1], g = m.geometry; swapped.push([m, g]); m.geometry = m.rotation.y ? sliceGeo(g, -x1, -x0) : sliceGeo(g, x0, x1); } }
    if (v.ortho) soilCut(v.ortho.dir, v.ortho.dir === 'W' ? v.ortho.at : (st.place === 'mtn' ? 3000 : st.place === 'storm' ? (id === 'micro' ? 32000 : 36000) : st.place === 'cloud' ? 12200 : -1e7), v.ortho.u[0] - 4000, v.ortho.u[1] + 4000);
    cuts.visible = !!v.ortho && st.place !== 'front'; fogBox.visible = !!v.ortho && st.place === 'airport' && !!(st.wx.fog || st.wx.bank);
    if (fogBox.visible) { const f = st.wx.fog || st.wx.bank, top = f.top, e0 = st.wx.bank ? st.wx.bank.front : -8000; fogBox.scale.set(Math.max(1, 20000 - e0), Math.max(0.5, top + 30), 26000); fogBox.position.set((e0 + 20000) / 2, (top - 30) / 2, -5000); }
    sky.position.copy(c.position); skyU.cam.value.copy(c.position);
    craft.visible = st.place !== 'cloud' && st.place !== 'front' && !(st.place === 'storm' && id !== 'seat') && !(st.place === 'mtn' && id === 'side' && false);
    if (v.seat || v.wing) { c.layers.set(0); c.layers.enable(3); c.near = 4; c.far = 170000; c.updateProjectionMatrix(); renderer.render(scene, c); renderer.clearDepth(); c.layers.set(1); c.near = 0.06; c.far = 90; c.updateProjectionMatrix(); const d0 = scene.fog.density, s0 = SH.slab.value.w, h0 = hemi.intensity; scene.fog.density = 0; SH.slab.value.w = 0; hemi.intensity = Math.max(h0 * 1.9, 0.5); renderer.render(scene, c); scene.fog.density = d0; SH.slab.value.w = s0; hemi.intensity = h0; }
    else { c.layers.set(0); c.layers.enable(1); c.layers.enable(v.ortho ? 2 : 3); renderer.render(scene, c); }
    for (const [m, g] of swapped) m.geometry = g;
  }

  // ---- overlay marks: labels and lines pinned to places in the world
  const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('class', 'marks'); over.appendChild(svg);
  svg.innerHTML = '<defs><marker id="wxah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker></defs>';
  const lab = document.createElement('div'); lab.className = 'labs'; over.appendChild(lab); let marks = [], markEls = [];
  function proj(i, e, n, z) { const v = VIEWS[st.place][st.views[i]], r = rects[i] || rects[0], c = v.cam; if (!c) return null; tmpV.copy(B(e, n, z)).applyMatrix4(c.matrixWorldInverse); if (!c.isOrthographicCamera && tmpV.z > -0.5) return null; tmpV.applyMatrix4(c.projectionMatrix); return { x: r.x + (tmpV.x * 0.5 + 0.5) * r.w, y: r.y + (-tmpV.y * 0.5 + 0.5) * r.h, r }; }
  // nudge a label so that all of it is inside the view it belongs to
  function keepIn(el, r) { const sp = el.firstChild; if (!sp || !sp.style) return; sp.style.marginLeft = ''; sp.style.marginTop = ''; const b = sp.getBoundingClientRect(), o = over.getBoundingClientRect(), L = o.left + r.x + 3, R = o.left + r.x + r.w - 3, T = o.top + r.y + 2, Bm = o.top + r.y + r.h - 2;
    if (b.left < L) sp.style.marginLeft = `${(L - b.left).toFixed(0)}px`; else if (b.right > R) sp.style.marginLeft = `${(R - b.right).toFixed(0)}px`; if (b.top < T) sp.style.marginTop = `${(T - b.top).toFixed(0)}px`; else if (b.bottom > Bm) sp.style.marginTop = `${(Bm - b.bottom).toFixed(0)}px`; }
  function drawMarks() {
    const W = stage.clientWidth, H = stage.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    marks.forEach((m, k) => {
      const el = markEls[k]; if (!el) return; const vi = m.v ? st.views.indexOf(m.v) : 0; if (vi < 0) { el.style.display = 'none'; return; }
      if (m.path) { const pts = m.path.map((p) => proj(vi, p[0], p[1], p[2])); if (pts.some((p) => !p)) { el.style.display = 'none'; return; } const r = pts[0].r; el.style.display = ''; el.setAttribute('d', pts.map((p, j) => `${j ? 'L' : 'M'}${clamp(p.x, r.x - 50, r.x + r.w + 50).toFixed(1)} ${clamp(p.y, r.y - 50, r.y + r.h + 50).toFixed(1)}`).join(' ')); return; }
      const p = proj(vi, m.at[0], m.at[1], m.at[2]); if (!p || p.x < p.r.x - 4 || p.x > p.r.x + p.r.w + 4 || p.y < p.r.y - 4 || p.y > p.r.y + p.r.h + 4) { if (m.pin && p) { el.style.display = ''; el.style.transform = `translate(${clamp(p.x, p.r.x + 6, p.r.x + p.r.w - 6).toFixed(0)}px, ${clamp(p.y, p.r.y + 16, p.r.y + p.r.h - 6).toFixed(0)}px)`; keepIn(el, p.r); } else el.style.display = 'none'; return; }
      el.style.display = ''; el.style.transform = `translate(${p.x.toFixed(0)}px, ${p.y.toFixed(0)}px)`; keepIn(el, p.r);
    });
  }
  function setMarks(list) {
    marks = list || []; markEls = []; lab.textContent = ''; [...svg.querySelectorAll('path.m')].forEach((p) => p.remove());
    for (const m of marks) {
      if (m.path) { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', 'm ' + (m.cls || '')); if (m.arrow) p.setAttribute('marker-end', 'url(#wxah)'); svg.appendChild(p); markEls.push(p); }
      else { const d = document.createElement('div'); d.className = 'mk ' + (m.cls || ''); d.innerHTML = `<span>${m.text}</span>`; if (m.id) d.dataset.mark = m.id; lab.appendChild(d); markEls.push(d); }
    }
    dirty = true;
  }

  // ---- places
  let world = null;
  async function need(place) {
    const todo = [load('world')]; if (place === 'airport') todo.push(load('decks')); if (place === 'cloud') todo.push(load('cloud')); if (place === 'front') todo.push(load('fronts')); if (place === 'storm') todo.push(load('storm')); if (place === 'mtn') todo.push(load('mtn'), load('decks')); if (place === 'ice') todo.push(load('ice'));
    const got = await Promise.all([...todo, planeReady]);
    world = got[0];
    if (fam.decks && !deckGeo) { const d = await fam.decks; deckGeo = {}; for (const c of ['FEW', 'SCT', 'BKN', 'OVC']) { const o = find(d, 'Deck_' + c); let mesh = null; o.traverse((x) => { if (x.isMesh && !mesh) mesh = x; }); deckGeo[c] = mesh.geometry; } d.visible = false; }
    if (place === 'ice' && !iceRoot) { iceRoot = await fam.ice; iceRoot.traverse((o) => { o.layers.set(1); if (o.isMesh) { o.material = new THREE.MeshLambertMaterial({ color: 0xe9f3ff, emissive: 0x2a3440 }); o.frustumCulled = false; } });
      // Stage 1 airplane frame (nose -y, left wing +x, z up) -> this model's frame (nose +x, up +y, left wing -z); line the ice up with the wing
      craft.position.set(0, 0, 0); craft.rotation.set(0, 0, 0); craft.updateMatrixWorld(true); const bb = np.partBox('Wing_L'); st.iceOff = new THREE.Vector3(bb.max.x + meta.ice.wing_min[1], bb.min.y - meta.ice.wing_min[2], 0);
      iceRoot.rotation.set(0, Math.PI / 2, 0); iceRoot.position.copy(st.iceOff); iceRoot.visible = true; scene.remove(iceRoot); craft.add(iceRoot); }
  }
  function applyPlace() {
    const P = st.place, p = st.p; if (!world) return;
    world.visible = P !== 'front'; sock.visible = P === 'airport'; layerGroup.visible = P === 'airport' || P === 'mtn';
    for (const k of ['cloud', 'fronts', 'storm', 'mtn']) if (fam[k] && fam[k].root) fam[k].root.visible = false;
    if (iceRoot) iceRoot.visible = P === 'ice';
    if (np) { const prop = np.byName('Propeller'); if (prop) prop.visible = P === 'airport'; }
    if (P === 'cloud' && fam.cloud.root) { const r = fam.cloud.root; r.visible = true; r.position.y = (p.baseM == null ? 1219 : p.baseM) - 1219; const g = p.grow || 0, names = ['Humilis', 'Mediocris', 'Congestus', 'Towering'];
      names.forEach((nm, k) => { const o = find(r, 'Cu_' + nm); if (!o) return; const on = !p.stable && g > k && (g <= k + 1 || k === 3); o.visible = on; const s = lerp(0.8, 1, clamp(g - k, 0, 1)); o.scale.setScalar(1); if (on) { const c = B(9500, 12200, 1219); o.position.set(c.x * (1 - s), c.y * (1 - s), c.z * (1 - s)); o.scale.setScalar(s); } });
      const sc = find(r, 'Cloud_Sc'); if (sc) { sc.visible = !!p.stable && (p.spread || 0) > 0.02; const s = clamp(p.spread || 0, 0.02, 1); sc.scale.set(s, 0.5 + 0.5 * s, s); } parcel.visible = true; parcel.position.copy(B(9500, 11600, p.parcel == null ? 150 : p.parcel)); }
    else parcel.visible = false;
    if (P === 'front' && fam.fronts.root) { const r = fam.fronts.root; r.visible = true; r.traverse((o) => { if (!o.name) return; if (/FrontWarm_/.test(o.name)) o.visible = p.front !== 'cold'; if (/FrontCold_/.test(o.name)) o.visible = p.front === 'cold'; if (o.userData.hide) o.visible = false; }); }
    if (P === 'storm' && fam.storm.root) { const r = fam.storm.root, s = p.stage == null ? 1.5 : p.stage, micro = st.views[0] === 'micro'; r.visible = true;
      const set = (part, on, sc = 1) => { const o = find(r, part); if (o) { o.userData.p0 ||= o.position.clone(); o.visible = on; o.scale.setScalar(1); o.position.copy(o.userData.p0); if (on && sc !== 1) { const c = B(-15000, 36000, 1500); o.scale.set(sc, sc, sc); o.position.set(c.x * (1 - sc), 0, c.z * (1 - sc)); } } };
      set('Storm_Dev', !micro && s < 1, lerp(0.75, 1, clamp(s, 0, 1))); set('Mature_Tower', !micro && s >= 1 && s < 2); set('Mature_Anvil', !micro && s >= 1 && s < 2); set('Diss_Body', !micro && s >= 2); set('Diss_Anvil', !micro && s >= 2); set('Micro_Base', micro);
      rain.visible = !micro && s >= 1; rain.material.uniforms.dens.value = s >= 2 ? 0.4 : 0.9; rainM.visible = micro; }
    else { rain.visible = false; rainM.visible = false; }
    if (P === 'mtn' && fam.mtn.root) { const r = fam.mtn.root, cap = p.cap == null ? 0 : p.cap; r.visible = true; const c = find(r, 'CapCloud'); if (c) { c.visible = cap >= 0.03; c.position.y = (1 - cap) * 1550; c.scale.y = 0.1 + 0.9 * cap; } for (const o of all(r, /Lent_|Rotor/)) { o.visible = !!p.wave && !p.dry; if (/Lent_2/.test(o.name)) o.position.z = -2200; } }
    if (iceRoot && P === 'ice') iceRoot.traverse((o) => { if (o.isMesh && o.morphTargetInfluences) o.morphTargetInfluences[0] = clamp(p.ice || 0, 0, 1); });
  }
  // the air parcel of the cloud scene, and the rain shafts of the storm
  const parcel = new THREE.Mesh(new THREE.SphereGeometry(230, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff5e1a, transparent: true, opacity: 0.85, fog: false })); parcel.visible = false; scene.add(parcel);
  const rainMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { dens: { value: 0.9 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float dens, t; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ float s = 0.72 + 0.28 * sin(vU.x * 150.0 + sin(vU.y * 5.0 + t) * 1.5); float f = abs(dot(normalize(vN), normalize(vV))); float a = dens * s * smoothstep(0.0, 0.5, f) * smoothstep(1.0, 0.86, vU.y) * (0.75 + 0.25 * vU.y); gl_FragColor = vec4(0.20, 0.25, 0.33, a * 0.85);\n#include <colorspace_fragment>\n }' });
  const mkShaft = (cx, cy, r, top) => { const g = new THREE.CylinderGeometry(r, r * 1.2, top, 40, 1, true); const m = new THREE.Mesh(g, rainMat()); m.position.copy(B(cx, cy, top / 2)); m.visible = false; m.renderOrder = 3; scene.add(m); return m; };
  const rain = mkShaft(-17400, 32600, 2500, 1750), rainM = mkShaft(-15000, 32000, 560, 1500);

  async function show(spec) {
    st.spec = spec; const P = spec.place || 'airport'; await need(P); if (st.spec !== spec) return;
    for (const k of Object.keys(fam)) { const r = await fam[k]; fam[k].root = r; }
    st.place = P; st.views = (spec.views || [Object.keys(VIEWS[P])[0]]).filter((v) => VIEWS[P][v]); if (!st.views.length) st.views = [Object.keys(VIEWS[P])[0]];
    st.wx = { ...wxDefault, ...(spec.wx || {}) }; st.p = { ...(spec.p || {}) }; st.marksFn = spec.marks || null;
    if (P === 'ice') placeCraft(0, -20000, 1800, 0, 3);
    setLayers(st.wx.layers, st.wx.hi); applyWx(); applyPlace(); layout(); refreshMarks(); dirty = true; frame(true);
  }
  function refreshMarks() { setMarks(st.marksFn ? st.marksFn(st, api) : []); }
  function setWx(part, keepLayers) { const hadLayers = JSON.stringify([st.wx.layers, st.wx.hi]); Object.assign(st.wx, part); if (!keepLayers && JSON.stringify([st.wx.layers, st.wx.hi]) !== hadLayers) setLayers(st.wx.layers, st.wx.hi); else if (part.layers) layerGroup.children.forEach((m, i) => { const l = st.wx.layers[i]; if (l) m.position.y = l.base * FT; }); applyWx(); refreshMarks(); dirty = true; }
  function setP(part) { Object.assign(st.p, part); applyPlace(); refreshMarks(); dirty = true; }
  function setViews(v) { st.views = v.filter((x) => VIEWS[st.place][x]); layout(); refreshMarks(); dirty = true; }
  // tweens: move parameters or weather numbers over time
  const tweens = [];
  function tween(target, to, secs, done) { const from = {}; for (const k of Object.keys(to)) from[k] = (target === 'wx' ? st.wx : st.p)[k] ?? 0; tweens.push({ target, from, to, t0: performance.now(), dur: Math.max(0.05, secs) * 1000, done }); live++; }
  const stopTweens = () => { live -= tweens.length; tweens.length = 0; };
  let last = 0;
  function frame(force) {
    const now = performance.now();
    if (tweens.length) { for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], k = clamp((now - tw.t0) / tw.dur, 0, 1), o = {}; for (const key of Object.keys(tw.to)) { const a = tw.from[key], b = tw.to[key]; o[key] = typeof b === 'number' ? lerp(a, b, k) : b; } if (tw.target === 'wx') { Object.assign(st.wx, o); applyWx(); } else { Object.assign(st.p, o); applyPlace(); } if (k >= 1) { tweens.splice(i, 1); live--; if (tw.done) tw.done(); } } refreshMarks(); dirty = true; }
    const windy = st.place === 'airport' && st.wx.wind && st.wx.wind.kt > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!(dirty || force || (windy && now - last > 66) || (rain.visible && now - last > 66))) return;
    last = now; dirty = false; if (!st.place || !rects.length) return;
    if (np && craft.visible) np.step(0.033);
    setSock(st.wx.wind, now / 1000); rain.material.uniforms.t.value = now / 600; rainM.material.uniforms.t.value = now / 600;
    renderer.setScissorTest(false); renderer.setClearColor(0xcfe0ee, 1); renderer.clear(true, true, true);
    for (let i = 0; i < st.views.length; i++) renderView(i);
    drawMarks(); stage.dataset.frames = String((+stage.dataset.frames || 0) + 1);
  }
  renderer.setAnimationLoop(() => frame(false));
  new ResizeObserver(() => { layout(); if (st.place) refreshMarks(); frame(true); }).observe(stage);
  const api = { show, setWx, setP, setViews, tween, stopTweens, refreshMarks, kick: () => { dirty = true; }, camHook: null, hgrid, meta, VIEWS, st, B, renderer, viewName: (id) => (VIEWS[st.place] && VIEWS[st.place][id] ? VIEWS[st.place][id].name : id), viewIds: (place) => Object.keys(VIEWS[place] || {}),
    exag: (i = 0) => { const pv = st.place && VIEWS[st.place], v = pv && st.views && pv[st.views[i]]; return v && v.cam && v.cam.userData.exag || 1; }, rectOf: (i) => rects[i],
    box: (id) => { const i = st.views.indexOf(id), v = VIEWS[st.place] && VIEWS[st.place][id]; if (i < 0 || !v || !v.ortho) return null; const r = rects[i] || rects[0]; return r ? orthoBox(v.ortho, r.w / r.h) : null; } };
  return api;
}
