// Section 8, Airspace, 3D: the materials and line helpers shared by the land and the airspace shells.
// Shell fills are see-through glass: a tint that brightens toward the edges seen side-on (so a cylinder reads as a
// volume), optional diagonal hatching (special use airspace, as the chart hatches their borders) and an optional fade
// upward (Class E to the surface, which has no ceiling of its own below Class A). They never write depth, and every
// object has a fixed draw order, so nothing flickers while the camera turns.
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

// Walls carry aV (0 at their foot, 1 at their top): with uGrad they are a little denser toward the floor and keep a
// few pixels of glow along their foot and their top edge, like the edges of a pane of glass. uSun gives a glint where
// the key light glances off them.
export const SUN = new THREE.Vector3(-80, 66, 62).normalize();
const SHELL_VERT = `
attribute float aV;
varying vec3 vWp; varying vec3 vN; varying vec2 vUv; varying float vV;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vV = aV; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const SHELL_FRAG = `
uniform vec3 uColor, uSun; uniform float uOpacity, uEdge, uHatch, uHatchPeriod, uBright, uFadeMin, uDots, uPulse, uGrad, uGlint;
uniform vec2 uFade;
varying vec3 vWp; varying vec3 vN; varying vec2 vUv; varying float vV;
void main(){
  vec3 V = normalize(cameraPosition - vWp), N = normalize(vN);
  float ndv = abs(dot(N, V));
  float fr = pow(1.0 - ndv, 2.2);
  float a = uOpacity * (0.55 + uEdge * fr);
  if (uGrad > 0.0) {
    a *= mix(1.0 + 0.75 * uGrad, 1.0 - 0.4 * uGrad, smoothstep(0.0, 1.0, vV));
    float w = max(fwidth(vV), 1e-5);
    a += ((1.0 - smoothstep(0.0, w * 4.0, vV)) * 1.3 + (1.0 - smoothstep(0.0, w * 3.0, 1.0 - vV))) * uOpacity * 1.5 * uGrad;
  }
  float sp = 0.0;
  if (uGlint > 0.0) { vec3 Nf = dot(N, V) < 0.0 ? -N : N; sp = pow(max(dot(reflect(-V, Nf), uSun), 0.0), 40.0) * uGlint; }
  if (uHatch > 0.0) {
    float s = (vUv.x + vUv.y) / uHatchPeriod, w = fwidth(s);
    float t = abs(fract(s) - 0.5) * 2.0, st = smoothstep(0.78 - w * 1.5, 0.78 + w * 1.5, t);
    float k = clamp(1.6 - w * 4.0, 0.0, 1.0);
    a *= mix(1.0, 0.45 + 2.4 * st, uHatch * k);
  }
  if (uDots > 0.0) {                                   // a fine dot grid on floors and lids, one dot per NM
    vec2 q = vWp.xz; vec2 f = abs(fract(q) - 0.5); float w = fwidth(q.x);
    float d = 1.0 - smoothstep(0.06, 0.06 + w * 1.5, length(f - 0.5));
    a *= 1.0 + uDots * d * clamp(1.4 - w * 6.0, 0.0, 1.0);
  }
  if (uFade.y > uFade.x) a *= mix(1.0, uFadeMin, smoothstep(uFade.x, uFade.y, vWp.y));
  a *= 1.0 + uPulse;
  a += sp * min(1.0, uOpacity * 4.0) * 0.5;
  gl_FragColor = vec4(uColor * (uBright + fr * 0.45) + sp * 0.6, clamp(a, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

// opts: color (CSS), opacity, edge (edge brightening), hatch (0/1), period (hatch period, units), fade [y0, y1] (units),
// fadeMin, dots, side, grad (walls: denser toward the foot, glowing edges; 0 = off), glint (0 = off)
export function shellMat({ color = '#ffffff', opacity = 0.1, edge = 1.3, hatch = 0, period = 0.55, fade = null, fadeMin = 0, dots = 0, side = THREE.DoubleSide, grad = 0, glint = 0 } = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: SHELL_VERT, fragmentShader: SHELL_FRAG, transparent: true, depthWrite: false, side, toneMapped: false, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uEdge: { value: edge }, uHatch: { value: hatch }, uHatchPeriod: { value: period },
      uBright: { value: 1 }, uFade: { value: new THREE.Vector2(...(fade || [0, 0])) }, uFadeMin: { value: fadeMin }, uDots: { value: dots }, uPulse: { value: 0 },
      uGrad: { value: grad }, uGlint: { value: glint }, uSun: { value: SUN } },
    extensions: {},
  });
  m.userData.base = opacity;
  return m;
}

// The Class E floor sheets. Inside a surface area (Class B, C or D, or Class E to the surface) there is no floor to
// draw; the 1,200 ft sheet stops where a 700 ft transition area starts, and the 700 ft sheet only exists inside one.
// The shapes are tested per pixel (circles, and circles with a straight extension), so every edge is exact.
const SHEET_VERT = `
varying vec3 vWp;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const SHEET_FRAG = `
uniform vec3 uColor, uGColor; uniform float uOpacity, uMode, uBright, uG, uLines;
uniform vec4 uSurf[6]; uniform vec4 uE7a[6]; uniform vec4 uE7b[6]; uniform int uNSurf, uNE7;
varying vec3 vWp;
bool inE7(vec2 p){
  for (int i = 0; i < 6; i++) { if (i >= uNE7) break; vec2 d = p - uE7a[i].xy; if (length(d) <= uE7a[i].z) return true;
    if (uE7a[i].w > 0.0) { vec2 u = uE7b[i].xy; float al = dot(d, u), ac = abs(dot(d, vec2(u.y, -u.x))); if (al >= 0.0 && al <= uE7a[i].w && ac <= uE7b[i].z) return true; } }
  return false; }
bool inSurf(vec2 p){ for (int i = 0; i < 6; i++) { if (i >= uNSurf) break; if (length(p - uSurf[i].xy) <= uSurf[i].z) return true; } return false; }
void main(){
  vec2 p = vec2(vWp.x, -vWp.z);
  if (inSurf(p)) discard;
  bool e7 = inE7(p);
  if (uMode < 0.5 && e7) discard;
  if (uMode > 0.5 && !e7) discard;
  vec2 g = abs(fract(p * 0.5) - 0.5) / max(fwidth(p * 0.5), vec2(1e-4));
  float line = (1.0 - min(min(g.x, g.y), 1.0)) * clamp(1.5 - fwidth(p.x) * 10.0, 0.0, 1.0);
  float a = uOpacity * (1.0 + uLines * line);
  vec3 c = mix(uColor, uGColor, uG) * uBright;
  gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
  #include <colorspace_fragment>
}`;
export function sheetMat({ color, gColor, opacity = 0.05, mode = 0, surf = [], e7 = [] }) {
  const v4 = (a) => { const out = a.map((q) => new THREE.Vector4(...q)); while (out.length < 6) out.push(new THREE.Vector4()); return out; };
  const m = new THREE.ShaderMaterial({
    vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uGColor: { value: new THREE.Color(gColor) }, uOpacity: { value: opacity }, uMode: { value: mode }, uBright: { value: 1 }, uG: { value: 0 }, uLines: { value: 1.1 },
      uSurf: { value: v4(surf) }, uE7a: { value: v4(e7.map((s) => s.a)) }, uE7b: { value: v4(e7.map((s) => s.b)) }, uNSurf: { value: surf.length }, uNE7: { value: e7.length } },
  });
  m.userData.base = opacity;
  return m;
}

// A line of constant width on screen (pixels), solid or dashed. pts: [x, y, z] world points.
export function lineMat({ color = '#ffffff', width = 1.4, opacity = 0.9, dashed = false, dash = 0.5, gap = 0.35 } = {}) {
  const m = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, transparent: true, opacity, depthWrite: false, dashed, dashSize: dash, gapSize: gap, toneMapped: false });
  m.userData.base = opacity; m.userData.width = width;
  return m;
}
export function makeLine(pts, mat, closed = false) {
  const flat = []; for (const p of pts) flat.push(p[0], p[1], p[2]);
  if (closed && pts.length) flat.push(pts[0][0], pts[0][1], pts[0][2]);
  const g = new LineGeometry(); g.setPositions(flat);
  const l = new Line2(g, mat); if (mat.dashed) l.computeLineDistances();
  return l;
}
export function setLinePoints(line, pts) {
  const flat = []; for (const p of pts) flat.push(p[0], p[1], p[2]);
  line.geometry.dispose(); line.geometry = new LineGeometry(); line.geometry.setPositions(flat); if (line.material.dashed) line.computeLineDistances();
}
