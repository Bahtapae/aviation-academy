// Step 3's signature picture: what a reported ceiling and visibility look like from the pilot's seat.
// A canvas drawn in true perspective (70° wide, wings level, eyes on the horizon): the ground below the horizon,
// the cloud deck above it at its height above the ground, and haze that fades everything with distance the way
// the atmosphere does: contrast falls to about 2 percent at the visibility distance (Koschmieder's relation, the
// usual meteorological definition of visibility; it is physics, not an FAA rule, and is labeled as such).
// Distance marks at 1, 3, 5 and 10 statute miles sit on the ground; the landmarks are drawn larger than life
// (the page says so) so they can be seen fading. The cockpit frame (glare shield, door posts, compass) is a
// drawing, not the 3D model.

const SM = 5280;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const COVER = { CLR: 0, FEW: 0.18, SCT: 0.42, BKN: 0.74, OVC: 1 };
// cheap repeatable 2D value noise for the cloud cells and the fields
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const fbm = (x, y) => noise(x, y) * 0.62 + noise(x * 2.1 + 7.3, y * 2.1 + 1.7) * 0.28 + noise(x * 4.3 + 3.1, y * 4.3 + 9.2) * 0.1;

/** the landmarks along the view: distance (SM), lateral offset (ft, + right), height (ft), kind, label */
export const MARKS = [
  { sm: 1, x: -1100, h: 45, kind: 'barn', label: 'Barn and silo, 1 SM' },
  { sm: 3, x: 2400, h: 130, kind: 'tower', label: 'Water tower, 3 SM' },
  { sm: 5, x: -3500, h: 160, kind: 'elevator', label: 'Grain elevator, 5 SM' },
  { sm: 10, x: 5200, h: 420, kind: 'mast', label: 'Radio mast, 10 SM' },
];
export const EXAGGERATE = 4;

/**
 * draw(canvas, s): s = { eyeFt (height above the ground), cover ('CLR'|'FEW'|'SCT'|'BKN'|'OVC'), baseFt (cloud base
 * above the ground), visSM, haze ('HZ' haze | 'BR' mist) }. Returns what the picture shows, for the words beside it.
 */
export function drawCockpit(cv, s) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5), cw = cv.clientWidth || 640, ch = cv.clientHeight || Math.round(cw * 0.56);
  const W = Math.max(200, Math.round(cw * dpr)), H = Math.max(120, Math.round(ch * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d');
  const eye = Math.max(6, s.eyeFt), f = W / (2 * Math.tan((35 * Math.PI) / 180)), y0 = H * 0.46;
  const cover = COVER[s.cover] ?? 0, base = s.baseFt, thick = 1500, k = 3.912 / (Math.max(0.1, s.visSM) * SM);
  const hazeC = s.haze === 'BR' ? [205, 211, 216] : [196, 204, 212];
  const skyTop = [62, 118, 176], skyLow = [150, 184, 214], groundA = [88, 112, 64], groundB = [118, 116, 74], groundC = [96, 122, 70];
  const cloudUnder = [128, 136, 146], cloudLit = [214, 219, 224];
  const inCloud = cover >= 0.7 && eye >= base && eye <= base + thick;
  const img = g.createImageData(W, H), px = img.data;
  const above = base - eye, below = eye - (base + thick);   // deck's underside above the eye; deck's top below the eye
  for (let y = 0; y < H; y++) {
    const dy = y - y0;
    for (let x = 0; x < W; x++) {
      let c, dist;
      const dx = (x - W / 2) / f;   // lateral per unit of forward distance
      if (inCloud) { c = mix([170, 176, 182], [190, 195, 200], y / H); dist = 0; }
      else if (dy < 0) {   // above the horizon: sky, or the underside of a deck above us
        const up = -dy / f;
        c = mix(skyLow, skyTop, clamp(up * 1.6, 0, 1)); dist = 1e9;
        if (cover > 0 && above > 0) {
          const d = above / up, wx = dx * d;
          if (d < 60 * SM) {
            const n = fbm(wx / 2600 + 13.1, d / 2600 + 5.7);
            const t = cover >= 1 ? 1 : clamp((cover - n) * 9 + 0.5, 0, 1);
            if (t > 0) { c = mix(c, mix(cloudUnder, cloudLit, clamp(n * 0.9 + (cover >= 1 ? 0.15 : 0.35), 0, 1)), t); dist = Math.hypot(d, above); }
          }
        }
        // the sky itself fades to haze near the horizon when the visibility is low
        if (dist >= 1e9) { const t = Math.exp(-k * (eye / Math.max(up, 0.002)) * 0.35); c = mix(hazeC, c, clamp(t + up * 0.6, 0, 1)); dist = 0; }
      } else {   // below the horizon: the ground, or the top of a deck below us
        const down = dy / f, dg = eye / Math.max(down, 1e-4), wx = dx * dg;
        const n = noise(wx / 1320 + 0.5, dg / 1320 + 0.5);   // quarter-mile fields
        c = n < 0.33 ? groundA : n < 0.66 ? groundB : groundC;
        if (Math.abs(wx - 180) < 18 * Math.max(1, dg / 4000)) c = [92, 90, 84];   // the straight road ahead
        dist = Math.hypot(dg, eye);
        if (cover > 0 && below > 0) {
          const dd = below / down;
          if (dd < dg) { const m = fbm(dx * dd / 2600 + 13.1, dd / 2600 + 5.7), t = cover >= 1 ? 1 : clamp((cover - m) * 9 + 0.5, 0, 1); if (t > 0) { c = mix(c, [236, 240, 244], t); dist = t > 0.5 ? Math.hypot(dd, below) : dist; } }
        }
      }
      if (dist > 0 && dist < 1e9) { const t = Math.exp(-k * dist); c = mix(hazeC, c, t); }
      const i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const shown = [];
  if (!inCloud) {
    // distance marks across the ground and the landmarks (drawn EXAGGERATE times their size), faded by the haze
    g.save();
    let lastR = -1e9, lastL = -1e9;
    const gap = 13 * dpr;
    for (const sm of [1, 3, 5, 10]) {
      const d = sm * SM, y = y0 + (f * eye) / d, t = Math.exp(-k * Math.hypot(d, eye));
      if (y > H || y - y0 < 1.5 * dpr) continue;
      g.globalAlpha = 0.25 + 0.55 * t; g.strokeStyle = '#fff'; g.lineWidth = 1 * dpr; g.setLineDash([4 * dpr, 5 * dpr]);
      g.beginPath(); g.moveTo(W * 0.15, y); g.lineTo(W * 0.85, y); g.stroke();
      // the labels sit inside the windshield; close lines alternate sides so the words never overlap
      g.setLineDash([]); g.globalAlpha = 0.45 + 0.55 * t; g.fillStyle = '#fff'; g.font = `700 ${Math.round(11 * dpr)}px system-ui, sans-serif`;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 3 * dpr;
      if (Math.abs(y - lastR) >= gap) { g.textAlign = 'left'; g.fillText(`${sm} SM`, W * 0.85 + 4 * dpr, y + 4 * dpr); lastR = y; }
      else if (Math.abs(y - lastL) >= gap) { g.textAlign = 'right'; g.fillText(`${sm} SM`, W * 0.15 - 4 * dpr, y + 4 * dpr); lastL = y; }
      g.shadowBlur = 0; g.textAlign = 'left';
    }
    for (const m of MARKS) {
      const d = m.sm * SM, t = Math.exp(-k * Math.hypot(d, eye)), yb = y0 + (f * eye) / d, xb = W / 2 + (f * m.x) / d, hp = ((f * m.h) / d) * EXAGGERATE;
      if (xb < -40 || xb > W + 40) continue;
      // at the visibility distance contrast is about 2 percent: still just visible (the definition), so the cut is a little below
      const vis = t > 0.018;
      shown.push({ ...m, contrast: t, visible: vis, faint: vis && t < 0.06 });
      if (t < 0.004) continue;
      g.globalAlpha = clamp(t * 1.15, 0, 1);
      g.fillStyle = 'rgb(40,46,52)'; g.strokeStyle = 'rgb(40,46,52)';
      const wd = hp * 0.5;
      g.beginPath();
      if (m.kind === 'barn') { g.rect(xb - wd, yb - hp * 0.55, wd * 1.4, hp * 0.55); g.moveTo(xb - wd, yb - hp * 0.55); g.lineTo(xb - wd * 0.3, yb - hp * 0.85); g.lineTo(xb + wd * 0.4, yb - hp * 0.55); g.rect(xb + wd * 0.55, yb - hp, wd * 0.35, hp); }
      else if (m.kind === 'tower') { g.rect(xb - wd * 0.06, yb - hp * 0.7, wd * 0.12, hp * 0.7); g.ellipse(xb, yb - hp * 0.8, wd * 0.42, hp * 0.16, 0, 0, Math.PI * 2); }
      else if (m.kind === 'elevator') { g.rect(xb - wd * 0.5, yb - hp * 0.7, wd * 0.7, hp * 0.7); g.rect(xb + wd * 0.2, yb - hp, wd * 0.3, hp); }
      else { g.moveTo(xb - wd * 0.12, yb); g.lineTo(xb, yb - hp); g.lineTo(xb + wd * 0.12, yb); }
      g.fill();
      if (m.kind === 'mast') { g.lineWidth = Math.max(1, hp * 0.02); g.stroke(); }
    }
    g.restore();
  }
  // the cockpit: door posts, top frame, compass, glare shield and the top of the cowling
  g.save();
  g.fillStyle = '#14191f';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.075, 0); g.lineTo(W * 0.035, H); g.lineTo(0, H); g.fill();
  g.beginPath(); g.moveTo(W, 0); g.lineTo(W * 0.925, 0); g.lineTo(W * 0.965, H); g.lineTo(W, H); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.06); g.quadraticCurveTo(W / 2, H * 0.1, 0, H * 0.06); g.fill();
  g.fillStyle = '#20262d'; g.fillRect(W / 2 - 22 * dpr, H * 0.07, 44 * dpr, 24 * dpr);
  g.fillStyle = '#e9edf1'; g.font = `700 ${Math.round(11 * dpr)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillText('33', W / 2, H * 0.07 + 16 * dpr);
  g.fillStyle = '#c94b4b'; g.fillRect(W / 2 - 1, H * 0.07 + 2 * dpr, 2, 20 * dpr);
  const gy = H * 0.8;
  const cowl = g.createLinearGradient(0, gy - H * 0.06, 0, H); cowl.addColorStop(0, '#e6e9ec'); cowl.addColorStop(1, '#9aa3ab');
  g.fillStyle = cowl; g.beginPath(); g.moveTo(W * 0.24, H); g.quadraticCurveTo(W / 2, gy - H * 0.3, W * 0.76, H); g.fill();
  const gs = g.createLinearGradient(0, gy, 0, H); gs.addColorStop(0, '#1d232a'); gs.addColorStop(1, '#0d1115');
  g.fillStyle = gs; g.beginPath(); g.moveTo(0, gy + H * 0.04); g.quadraticCurveTo(W / 2, gy - H * 0.035, W, gy + H * 0.04); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.restore();
  return { inCloud, above, below, marks: shown };
}
