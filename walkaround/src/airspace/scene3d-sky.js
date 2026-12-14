// Section 8, Airspace, 3D: what the Study and Test scenes lay over the region. Clouds (a layer when wide, a buildup
// when narrow) whose bases and tops are exactly the heights given (stretched VEX times like everything else); flight
// visibility as a haze bubble round the airplane; a magenta course line on the ground; and the cloud clearances
// round the airplane as labelled dimension lines.
import * as THREE from 'three';
import { ftToUnits, FT_PER_NM, BOUNDS } from './geo.js';
import { lineMat, makeLine, setLinePoints, shellMat } from './scene3d-mat.js';
import { rng } from './scene3d-land.js';
import { RO } from './scene3d-shells.js';

const U = (ft) => ftToUnits(ft);
const [X0, Y0, X1, Y1] = BOUNDS;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (ft) => Math.round(ft).toLocaleString('en-US');
const SM_NM = 5280 / FT_PER_NM;

// Cloud puffs are spheres; in the vertex shader every point below the base is pressed up onto it and every point above
// the top down onto it, so the base is flat and exact and nothing rises above the top.
const CLOUD_VERT = `
uniform float uBase, uTop; varying vec3 vN; varying vec3 vWp; varying float vH;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(modelMatrix) * normal);
  if (wp.y < uBase) { wp.y = uBase; n = vec3(0.0, -1.0, 0.0); }
  if (wp.y > uTop) { wp.y = uTop; n = normalize(n + vec3(0.0, 1.5, 0.0)); }
  vH = clamp((wp.y - uBase) / max(uTop - uBase, 1e-3), 0.0, 1.0); vN = n; vWp = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const CLOUD_FRAG = `
uniform vec3 uSun; uniform float uNight; varying vec3 vN; varying vec3 vWp; varying float vH;
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vWp);
  float l = smoothstep(-0.35, 0.95, dot(N, uSun));
  vec3 c = mix(vec3(0.34, 0.40, 0.50), vec3(0.86, 0.85, 0.82), l) * mix(0.7, 1.0, smoothstep(0.0, 0.4, vH)) + vec3(0.05, 0.06, 0.08) * max(N.y, 0.0);
  float fr = pow(1.0 - abs(dot(N, V)), 3.0); c += fr * 0.1;
  c = mix(c, c * vec3(0.16, 0.2, 0.28), uNight);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
// the visibility haze: milky toward the edge of the bubble, clear in the middle
const HAZE_VERT = `varying vec3 vN; varying vec3 vWp; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`;
const HAZE_FRAG = `uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vWp;
void main(){ vec3 V = normalize(cameraPosition - vWp); float fr = 1.0 - abs(dot(normalize(vN), V));
  gl_FragColor = vec4(uColor, uOpacity * (0.18 + 0.82 * pow(fr, 1.4)));
  #include <colorspace_fragment>
}`;

export function buildSky({ scene, T, sunDir, scaleLine, addTag, removeTag, getPlane, camera }) {
  const root = new THREE.Group(); root.name = 'sky'; scene.add(root);
  const tagsOf = { clouds: [], vis: [], route: [], clear: [] };
  const dropTags = (k) => { for (const t of tagsOf[k]) removeTag(t); tagsOf[k] = []; };
  const groundU = (x, y) => U(T.ft(clamp(x, X0, X1), clamp(y, Y0, Y1)));
  const L = (pts, opt, closed = false) => { const l = makeLine(pts, lineMat(opt), closed); scaleLine(l.material); l.renderOrder = RO.top; return l; };
  const disposeAll = (g) => { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); g.clear(); };
  let night = 0;

  // ---------------------------------------------------------------- clouds
  const puff = new THREE.IcosahedronGeometry(1, 2), pp = puff.attributes.position.array, pn = puff.attributes.normal.array;
  const clouds = new THREE.Group(); root.add(clouds); let cloudList = null;
  function cloudGeo(c, R) {
    const yb = U(c.base), yt = U(c.top), th = Math.max(0.05, yt - yb), puffs = [];
    if (c.r >= 2.5) {        // a layer: big overlapping puffs over the whole disc, smaller toward its ragged edge
      const s = clamp(c.r / 4, 0.8, 2.0);
      for (let gy = -c.r; gy <= c.r; gy += s * 0.75) for (let gx = -c.r; gx <= c.r; gx += s * 0.75) {
        const x = gx + (R() - 0.5) * s * 0.6, y = gy + (R() - 0.5) * s * 0.6, d = Math.hypot(x, y) / c.r; if (d > 1) continue;
        const e = 1 - Math.pow(d, 4) * 0.5, pr = s * (0.8 + 0.35 * R()) * e, pv = Math.min(th * (0.5 + 0.12 * R()), pr * 1.15);
        puffs.push([c.x + x, c.y + y, yb + th * (0.48 + 0.1 * R()) + (th * 0.5 - pv) * 0.6, pr, Math.max(pv, th * 0.5 * e)]);
      }
    } else {                 // a buildup: round puffs stacked into a column, broad at the flat base, a cauliflower top
      const rr = Math.max(0.25, c.r), k = Math.max(2, Math.min(9, Math.ceil(th / (rr * 1.1))));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + R(), q = rr * (0.4 + 0.2 * R()); puffs.push([c.x + Math.cos(a) * q, c.y + Math.sin(a) * q, yb + rr * 0.35, rr * (0.55 + 0.15 * R()), rr * 0.6]); }
      for (let t = 1; t <= k; t++) { const f = t / (k + 1), n = 4 + (R() < 0.5), w = rr * (0.78 - 0.16 * f);
        for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * 1.5, q = w * (0.25 + 0.3 * R()), pr = w * (0.6 + 0.2 * R()); puffs.push([c.x + Math.cos(a) * q, c.y + Math.sin(a) * q, yb + th * f, pr, Math.min(pr * 1.3, th / (k + 1) * 1.4)]); } }
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + R(), q = rr * 0.3 * (i ? 1 : 0), pr = rr * (0.4 + 0.12 * R()); puffs.push([c.x + Math.cos(a) * q, c.y + Math.sin(a) * q, yt - pr * (i ? 0.75 : 0.5), pr, pr * 1.1]); }
    }
    const n = pp.length, pos = new Float32Array(puffs.length * n), nor = new Float32Array(puffs.length * n);
    puffs.forEach(([x, y, z, pr, pv], k) => { for (let i = 0; i < n; i += 3) { const o = k * n + i; pos[o] = x + pp[i] * pr; pos[o + 1] = z + pp[i + 1] * pv; pos[o + 2] = -(y - pp[i + 2] * pr);
      let a = pn[i] / pr, b = pn[i + 1] / pv, cz = pn[i + 2] / pr; const l = Math.hypot(a, b, cz) || 1; nor[o] = a / l; nor[o + 1] = b / l; nor[o + 2] = cz / l; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return { g, yb, yt };
  }
  function setClouds(list) {
    disposeAll(clouds); dropTags('clouds'); cloudList = list && list.length ? list.map((c) => ({ ...c })) : null;
    if (!cloudList) return;
    cloudList.forEach((c, i) => {
      const R = rng(Math.round(c.x * 97 + c.y * 31 + c.r * 13 + c.base) + i), { g, yb, yt } = cloudGeo(c, R);
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, toneMapped: false, fog: false,
        uniforms: { uBase: { value: yb }, uTop: { value: yt }, uSun: { value: sunDir.clone() }, uNight: { value: night } } }));
      m.castShadow = true; m.renderOrder = 3; clouds.add(m);
      if (c.label) tagsOf.clouds.push(addTag({ text: c.label, kind: 'wx', at: [c.x, c.y, c.top], prio: 9.5, align: 'above' }));
      if (c.marks) { const at = (ft) => () => { const p = edgeNear(c); return [p[0], p[1], ft]; };
        tagsOf.clouds.push(addTag({ text: `Base ${fmt(c.base)} ft MSL`, kind: 'wx', at: at(c.base), prio: 9.6, align: 'right' }), addTag({ text: `Tops ${fmt(c.top)} ft MSL`, kind: 'wx', at: at(c.top), prio: 9.6, align: 'right' })); }
    });
  }
  // the point of a cloud's edge nearest the camera (for its height marks)
  const edgeNear = (c) => { const a = Math.atan2(-camera.position.z - c.y, camera.position.x - c.x); return [c.x + Math.cos(a) * c.r * 0.92, c.y + Math.sin(a) * c.r * 0.92]; };

  // ---------------------------------------------------------------- flight visibility: a haze bubble round the airplane
  const hazeMat = new THREE.ShaderMaterial({ vertexShader: HAZE_VERT, fragmentShader: HAZE_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { uColor: { value: new THREE.Color('#dbe6ef') }, uOpacity: { value: 0.32 } } });
  const haze = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), hazeMat); haze.renderOrder = RO.tfr + 1; haze.visible = false; root.add(haze);
  const visRing = L([[0, 0, 0], [1, 0, 0]], { color: '#e6eef5', width: 1.3, opacity: 0.85, dashed: true, dash: 0.3, gap: 0.22 }); visRing.visible = false; root.add(visRing);
  let visSm = null;
  function setVis(sm) { visSm = sm > 0 ? +sm : null; dropTags('vis'); if (visSm) tagsOf.vis.push(addTag({ text: `Flight visibility ${visSm} SM`, kind: 'wx', at: () => visTagAt(), prio: 10.4, align: 'right' })); follow(); }
  const visTagAt = () => { const P = getPlane(), r = visSm * SM_NM, a = Math.atan2(-camera.position.z - P.y, camera.position.x - P.x) + 0.9; return [P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, P.alt]; };

  // ---------------------------------------------------------------- the course line
  const route = new THREE.Group(); root.add(route); let routePts = null;
  const MAG = '#ff4fae';
  function setRoute(pts) {
    disposeAll(route); dropTags('route'); routePts = pts && pts.length >= 2 ? pts.map((p) => [p[0], p[1]]) : null;
    if (!routePts) return;
    const dense = []; for (let i = 1; i < routePts.length; i++) { const [ax, ay] = routePts[i - 1], [bx, by] = routePts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.12)); for (let j = i === 1 ? 0 : 1; j <= n; j++) dense.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n]); }
    const onGround = dense.map(([x, y]) => [x, groundU(x, y) + 0.06, -y]);
    route.add(L(onGround, { color: MAG, width: 7, opacity: 0.22 }), L(onGround, { color: MAG, width: 3.2, opacity: 0.98 }));
    // arrowheads along each leg, pointing the way the course is flown
    const arrowMat = new THREE.MeshBasicMaterial({ color: MAG, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, transparent: true, opacity: 0.98 });
    for (let i = 1; i < routePts.length; i++) {
      const [ax, ay] = routePts[i - 1], [bx, by] = routePts[i], len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, n = Math.max(1, Math.round(len / 9));
      for (let k = 0; k < n; k++) {
        const f = (k + 0.6) / n, cx = ax + (bx - ax) * f, cy = ay + (by - ay) * f, s = clamp(len * 0.06, 0.35, 0.8), h = groundU(cx, cy) + 0.08;
        const tip = [cx + ux * s, cy + uy * s], l = [cx - ux * s * 0.5 + uy * s * 0.6, cy - uy * s * 0.5 - ux * s * 0.6], r = [cx - ux * s * 0.5 - uy * s * 0.6, cy - uy * s * 0.5 + ux * s * 0.6], m = [cx - ux * s * 0.15, cy - uy * s * 0.15];
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...tip, ...l, ...m, ...tip, ...m, ...r].flatMap((v, j) => (j % 2 === 0 ? [v] : [h, -v])), 3));
        const a = new THREE.Mesh(g, arrowMat); a.renderOrder = RO.top; route.add(a);
      }
    }
    // waypoints: small white rings
    for (const [x, y] of routePts) route.add(L(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2, px = x + Math.cos(a) * 0.32, py = y + Math.sin(a) * 0.32; return [px, groundU(px, py) + 0.07, -py]; }), { color: '#ffffff', width: 1.6, opacity: 0.95 }));
    route.userData.alt = L([[0, 0, 0], [1, 0, 0]], { color: MAG, width: 1.4, opacity: 0.45, dashed: true, dash: 0.45, gap: 0.35 }); route.add(route.userData.alt);
    follow();
  }

  // ---------------------------------------------------------------- cloud clearance round the airplane
  const clear = new THREE.Group(); root.add(clear); let clearOpts = null;
  const dimLine = () => L([[0, 0, 0], [1, 0, 0]], { color: '#ffffff', width: 1.5, opacity: 0.95 });
  const D = { up: dimLine(), down: dimLine(), side: dimLine(), upT: dimLine(), downT: dimLine(), sideT: dimLine(), top: L([[0, 0, 0], [1, 0, 0]], { color: '#cfe6ff', width: 1.2, opacity: 0.7, dashed: true, dash: 0.12, gap: 0.09 }), bot: L([[0, 0, 0], [1, 0, 0]], { color: '#cfe6ff', width: 1.2, opacity: 0.7, dashed: true, dash: 0.12, gap: 0.09 }) };
  for (const l of Object.values(D)) clear.add(l);
  const wallM = shellMat({ color: '#cfe6ff', opacity: 0.05, edge: 1.2 }); const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), wallM); wall.renderOrder = RO.tfr + 2; clear.add(wall);
  clear.visible = false;
  function setClearance(opts) {
    clearOpts = opts ? { ...opts } : null; dropTags('clear'); clear.visible = false;
    if (!clearOpts) return;
    const P = getPlane(), side = () => sideDir();
    if (clearOpts.clear) tagsOf.clear.push(addTag({ text: 'Clear of clouds', kind: 'dim', at: () => [P.x, P.y, P.alt - 350], prio: 10.6, align: 'below' }));
    else {
      if (clearOpts.above) tagsOf.clear.push(addTag({ text: `${fmt(clearOpts.above)} ft above`, kind: 'dim', at: () => [P.x, P.y, P.alt + clearOpts.above * 0.55], prio: 10.6, align: 'right' }));
      if (clearOpts.below) tagsOf.clear.push(addTag({ text: `${fmt(clearOpts.below)} ft below`, kind: 'dim', at: () => [P.x, P.y, P.alt - clearOpts.below * 0.55], prio: 10.6, align: 'right' }));
      if (clearOpts.side) tagsOf.clear.push(addTag({ text: `${fmt(clearOpts.side)} ft horizontal`, kind: 'dim', at: () => { const [dx, dy] = side(), r = clearOpts.side / FT_PER_NM; return [P.x + dx * r, P.y + dy * r, P.alt]; }, prio: 10.6, align: 'left' }));
    }
    follow();
  }
  // the horizontal dimension runs to the left on screen, whatever way the camera looks (the airplane's tag is on its right)
  const sideDir = () => { const e = camera.matrixWorld.elements; const x = -e[0], y = e[2], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  let lastSide = '';

  // ---------------------------------------------------------------- keep everything with the airplane
  function follow() {
    const P = getPlane(), on = P && P.set;
    // visibility
    haze.visible = visRing.visible = !!(visSm && on);
    if (haze.visible) { const r = visSm * SM_NM, y = U(P.alt); haze.position.set(P.x, y, -P.y); haze.scale.set(r, Math.min(r, Math.max(0.6, y - groundU(P.x, P.y) + r * 0.25)), r);
      setLinePoints(visRing, Array.from({ length: 97 }, (_, i) => { const a = i / 96 * Math.PI * 2; return [P.x + Math.cos(a) * r, y, -(P.y + Math.sin(a) * r)]; })); }
    // the course line at the airplane's altitude
    const alt = route.userData.alt;
    if (alt) { alt.visible = !!(on && routePts); if (alt.visible) setLinePoints(alt, routePts.map(([x, y]) => [x, U(P.alt), -y])); }
    // clearances
    clear.visible = !!(clearOpts && on && !clearOpts.clear);
    if (clear.visible) {
      const c = new THREE.Vector3(P.x, U(P.alt), -P.y), up = clearOpts.above ? U(clearOpts.above) : 0, dn = clearOpts.below ? U(clearOpts.below) : 0, r = (clearOpts.side || 0) / FT_PER_NM, [dx, dy] = sideDir(), t = 0.09;
      lastSide = `${dx.toFixed(3)},${dy.toFixed(3)}`;
      const set = (l, pts, v = true) => { l.visible = v; if (v) setLinePoints(l, pts); };
      set(D.up, [[c.x, c.y + 0.05, c.z], [c.x, c.y + up, c.z]], up > 0); set(D.upT, [[c.x - t * dy, c.y + up, c.z - t * dx], [c.x + t * dy, c.y + up, c.z + t * dx]], up > 0);
      set(D.down, [[c.x, c.y - 0.05, c.z], [c.x, c.y - dn, c.z]], dn > 0); set(D.downT, [[c.x - t * dy, c.y - dn, c.z - t * dx], [c.x + t * dy, c.y - dn, c.z + t * dx]], dn > 0);
      set(D.side, [[c.x, c.y, c.z], [c.x + dx * r, c.y, c.z - dy * r]], r > 0); set(D.sideT, [[c.x + dx * r, c.y - t, c.z - dy * r], [c.x + dx * r, c.y + t, c.z - dy * r]], r > 0);
      const ring = (y) => Array.from({ length: 65 }, (_, i) => { const a = i / 64 * Math.PI * 2; return [c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r]; });
      set(D.top, ring(c.y + up), r > 0 && up > 0); set(D.bot, ring(c.y - dn), r > 0 && dn > 0);
      wall.visible = r > 0 && up + dn > 0; if (wall.visible) { wall.position.set(c.x, c.y + (up - dn) / 2, c.z); wall.scale.set(r, up + dn, r); }
    }
  }
  // called every frame: the side dimension turns with the camera
  function update() { if (clear.visible) { const [dx, dy] = sideDir(); if (`${dx.toFixed(3)},${dy.toFixed(3)}` !== lastSide) { follow(); return true; } } return false; }
  function setNight(k) { night = k; clouds.traverse((o) => { if (o.material && o.material.uniforms && o.material.uniforms.uNight) o.material.uniforms.uNight.value = k; }); hazeMat.uniforms.uColor.value.set(k > 0.5 ? '#6f7f93' : '#dbe6ef'); }
  const state = () => ({ clouds: cloudList ? cloudList.length : 0, vis: visSm, route: routePts ? routePts.length : 0, clearance: clearOpts });
  // while clearances are shown the airplane is drawn smaller, so its wings stay inside the clearance it is measured by
  const small = () => !!(clearOpts && !clearOpts.clear);
  return { root, setClouds, setVis, setRoute, setClearance, follow, update, setNight, state, small };
}
