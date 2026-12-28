// The dark look, worked out from the light one. The style sheets of this site are written in light colors only; this puts a
// dark color beside each of them with light-dark(), and a browser picks one from the page's color-scheme, which
// assets/theme.js sets. A part of a page that has to stay light (a chart, a page of the handbook) only needs
// "color-scheme: light" on it. Used by scripts/build-css.mjs (styles/ -> assets/) and by every walkaround/build-*.mjs.
//
//   color: #14181B   ->   color: #14181B; color: light-dark(#14181B, #edf0f2)      (a browser without light-dark() keeps the first)
//   --ink: #14181B   ->   the same inside @supports, after the rule
//
// What a color turns into depends on what it is for: a white card turns charcoal, its ink turns light, a pale tint turns
// into a deep one, and a filled color (the orange button) stays. To say it yourself, write the dark color in a comment
// right after the value: "background: #fff /*dark:#000*/". "/*dark:keep*/" leaves it alone.
const NEAR_BLACK = '#14181B', LIGHT_INK = '#EDF0F2';

// ---- color arithmetic: sRGB <-> OKLCH
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function toLch([r, g, b]) {
  [r, g, b] = [r, g, b].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function toRgb([L, C, h]) {
  for (let k = 0; k < 40; k++) { // less color until it fits the screen
    const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const o = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (o.every((v) => v > -0.002 && v < 1.002) || C < 0.002) return o.map((v) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255));
    C *= 0.93;
  }
}
const COLOR = /#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{3,4}\b|rgba?\([\d\s.,%/]+\)|\b(?:white|black)\b/gi;
function parse(s) {
  s = s.toLowerCase(); if (s === 'white') return [255, 255, 255, 1]; if (s === 'black') return [0, 0, 0, 1];
  if (s[0] === '#') { let x = s.slice(1); if (x.length < 5) x = [...x].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).concat(x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1); }
  const n = s.match(/[\d.]+%?/g).map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : +v)); return [n[0], n[1], n[2], n[3] ?? 1];
}
const show = (rgb, a) => (a >= 1 ? '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('') : `rgba(${rgb.join(',')},${+a.toFixed(3)})`);

// ---- what each kind of color turns into; null = it stays
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function ink(c) { // letters and lines of a drawing
  const [L, C, h] = toLch(c); if (L > 0.78) return null;
  if (C < 0.045) return show(toRgb([clamp(0.955 - Math.max(0, L - 0.21) * 0.55, 0.72, 0.955), Math.min(C, 0.007), h]), c[3]);
  return show(toRgb([L > 0.68 ? L : 0.795, Math.min(C, 0.13), h]), c[3]);
}
function ground(c) { // surfaces
  const [L, C, h] = toLch(c), a = c[3];
  if (a < 0.4 && L < 0.75) { if (C < 0.06) return a < 0.005 ? null : show([255, 255, 255], Math.min(0.3, a * 1.15 + 0.01)); return show(toRgb([0.76, Math.min(C, 0.13), h]), Math.min(0.4, a * 1.45)); }
  if (L > 0.7 && (C < 0.1 || L > 0.93)) return show(toRgb([clamp(0.238 + (1 - L) * 1.08, 0.2, 0.46), Math.min(C < 0.02 ? 0.008 : C * 1.35, 0.055), C < 0.004 ? 4.2 : h]), a);
  return null;
}
function line(c) { // borders
  const [L, C, h] = toLch(c), a = c[3];
  if (a < 0.6 && L < 0.75 && C < 0.06) return show([255, 255, 255], Math.min(0.5, a * 1.05 + 0.03));
  if (L > 0.7 && C < 0.1) return show(toRgb([clamp(0.36 + (0.9 - L), 0.3, 0.52), C < 0.02 ? 0.01 : Math.min(C * 1.3, 0.06), h]), a);
  if (C < 0.045) return L > 0.7 ? null : show(toRgb([L < 0.35 ? 0.86 : 0.6, 0.01, h]), a);
  return L > 0.66 ? null : show(toRgb([0.7, Math.min(C, 0.13), h]), a);
}
const drawn = (c) => (toLch(c)[0] > 0.8 ? ground(c) : ink(c));
const glow = (c) => { const [L, C] = toLch(c); return L < 0.6 && C < 0.09 ? show([0, 0, 0], Math.min(0.6, c[3] * 1.25)) : L > 0.8 ? ground(c) : line(c); };
const isInk = (c) => c[3] > 0.9 && c[0] === 20 && c[1] === 24 && c[2] === 27; // #14181B, the site's ink: other dark colors are screens and instruments, and stay

const KIND = [[/^background(-color|-image)?$/, ground], [/^(color|caret-color|-webkit-text-fill-color|text-decoration(-color)?|outline(-color)?)$/, ink], [/^(fill|stroke|stop-color)$/, drawn], [/^(border|column-rule)(-|$)/, line], [/^(box-shadow|text-shadow)$/, glow]];
const kindOf = (prop) => { const k = KIND.find(([re]) => re.test(prop)); return k ? k[1] : null; };
// a token's name says what it is for
const tokenKind = (n) => (/^--(orange|mag-btn|mag-btn-h|sky|on-mag|sock)$/.test(n) ? () => null : /(^--(paper|surface|glass|soft|studio-bg|card|bg|panel|tint)|bg$|okb$|nob$|-soft$)/.test(n) && !/ink/.test(n) ? ground : /^--(line|border|rule)/.test(n) ? line : ink);
const FILLED = /var\(--(orange|mag-btn|mag-btn-h|sky)[,)]/, INKY = /var\(--(ink|blue|green|red|yellow|ok|no|bad|mag|magenta|amber|teal|violet|qc-ok|qc-no|muted)\b/;

const outside = (v, fn) => v.split(/(url\([^)]*\)|"[^"]*"|'[^']*'|\/\*[\s\S]*?\*\/)/).map((s, i) => (i % 2 ? s : fn(s))).join('');
function swap(value, fn) { // every color of a value, with its dark one beside it
  let hit = false; const v = outside(value, (s) => s.replace(COLOR, (c) => { const d = fn(parse(c)); if (d == null) return c; hit = true; return `light-dark(${c},${d})`; }));
  return hit ? v : null;
}
const said = (v) => { const m = v.match(/\/\*\s*dark:\s*([\s\S]*?)\s*\*\//); return m ? m[1] : null; };
const splitDecls = (body) => { // on ";", but not inside brackets, quotes or comments
  const out = []; let d = 0, q = '', s = 0;
  for (let i = 0; i < body.length; i++) { const c = body[i];
    if (q) { if (c === q && body[i - 1] !== '\\') q = ''; continue; }
    if (c === '/' && body[i + 1] === '*') { i = body.indexOf('*/', i) + 1; if (i < 1) break; continue; }
    if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; else if (c === ';' && !d) { out.push(body.slice(s, i)); s = i + 1; } }
  out.push(body.slice(s)); return out;
};
const DECL = /^((?:\s|\/\*[\s\S]*?\*\/)*)([-\w]+)\s*:\s*([\s\S]*?)(\s*!important)?((?:\s|\/\*[\s\S]*?\*\/)*)$/;

// the declarations of one rule: [the rule's text with the dark colors, the tokens to set after it]
export function darkDecls(body, sel = '') {
  const list = splitDecls(body).map((raw) => { const m = raw.match(DECL); return m && !m[2].startsWith('//') ? { raw, prop: m[2].startsWith('--') ? m[2] : m[2].toLowerCase(), val: m[3], imp: m[4] || '', note: said(m[3] + m[5]) } : { raw }; });
  const val = (re) => { const x = list.filter((d) => d.prop && re.test(d.prop)).pop(); return x ? x.val : ''; };
  const bg = val(/^background(-color)?$/), fg = val(/^color$/), only = (v) => { const m = v.trim().match(COLOR); return m && m.length === 1 && m[0] === v.trim() ? parse(m[0]) : null; };
  const bgc = only(bg), fgc = only(fg), onOrange = /\.primary\b/.test(sel) && fgc && toLch(fgc)[0] < 0.4, // what stands on the one orange button
    whiteText = (fgc && toLch(fgc)[0] > 0.9) || /var\(--(paper|surface)\)/.test(fg);
  // dark letters on a filled color stay dark; a black button with white letters turns into a white one with black letters
  const filled = FILLED.test(bg) || (bgc && bgc[3] > 0.6 && toLch(bgc)[0] > 0.5 && ground(bgc) == null), flip = whiteText && ((bgc && isInk(bgc)) || INKY.test(bg)), stays = bgc && !filled && !flip && ground(bgc) == null && bgc[3] > 0.4;
  const tokens = [];
  const text = list.map((d) => {
    if (!d.prop || d.note === 'keep') return d.raw;
    const both = (v) => `${d.raw};${d.prop}:${v}${d.imp}`;
    if (d.prop.startsWith('--')) { const v = d.note ? `light-dark(${d.val.replace(/\/\*[\s\S]*?\*\//g, '').trim()},${d.note})` : swap(d.val, tokenKind(d.prop)); if (v) tokens.push(`${d.prop}:${v}${d.imp}`); return d.raw; }
    if (d.note) return both(`light-dark(${d.val.trim()},${d.note})`);
    if (/^background(-color)?$/.test(d.prop) && flip && bgc) return both(`light-dark(${d.val.trim()},${LIGHT_INK})`);
    if (/^border(-color)?$/.test(d.prop) && flip) { const v = swap(d.val, (c) => (isInk(c) ? LIGHT_INK : line(c))); return v ? both(v) : d.raw; }
    if (d.prop === 'color') {
      if (flip) return both(`light-dark(${d.val.trim()},${NEAR_BLACK})`);
      if (filled) return /var\(--ink\)/.test(d.val) ? both(`light-dark(${d.val.trim()},${NEAR_BLACK})`) : d.raw;
      if (stays || onOrange) return d.raw;
    }
    const k = kindOf(d.prop), v = k && swap(d.val, k); return v ? both(v) : d.raw;
  }).join(';');
  return [text, tokens];
}

export function darkCss(css) {
  let out = '', i = 0; const n = css.length;
  const skip = (j) => { // past a comment or a string
    if (css[j] === '/' && css[j + 1] === '*') { const e = css.indexOf('*/', j + 2); return e < 0 ? n : e + 2; }
    if (css[j] === '"' || css[j] === "'") { let k = j + 1; while (k < n && css[k] !== css[j]) k += css[k] === '\\' ? 2 : 1; return k + 1; }
    return j;
  };
  const block = (inKeyframes) => { // the rules up to the closing bracket
    let s = i;
    while (i < n) {
      const j = skip(i); if (j !== i) { i = j; continue; }
      const c = css[i];
      if (c === '}') { out += css.slice(s, i); return; }
      if (c === ';') { i++; continue; }
      if (c === '{') {
        const head = css.slice(s, i), sel = head.replace(/\/\*[\s\S]*?\*\//g, '').trim(); i++; out += head + '{';
        if (/^@(media|supports|layer|container|-webkit-|keyframes|-webkit-keyframes)/.test(sel) || /^@(media|supports|layer|container)/.test(sel)) { block(/keyframes/.test(sel)); i++; out += '}'; s = i; continue; }
        const b = i; while (i < n && css[i] !== '}') { const k = skip(i); i = k !== i ? k : i + 1; }
        const [text, tokens] = /^@/.test(sel) ? [css.slice(b, i), []] : darkDecls(css.slice(b, i), sel);
        out += text + '}'; i++; s = i;
        if (tokens.length && !inKeyframes) out += `@supports(color:light-dark(#000,#fff)){${sel}{${tokens.join(';')}}}`;
        continue;
      }
      i++;
    }
    out += css.slice(s, i);
  };
  while (i < n) { block(false); if (i < n) { out += css[i]; i++; } }
  return out;
}

// a whole page (or a script that writes parts of one): its <style> blocks, and the colors in style="…"
export const darkStyleAttrs = (s) => s.replace(/\bstyle="([^"$<>\\]*(?:#[0-9a-f]{3,8}|rgba?\()[^"$<>\\]*)"/gi, (m, d) => `style="${darkDecls(d)[0]}"`);
export const darkPage = (html) => html.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, css, z) => a + darkCss(css) + z);
