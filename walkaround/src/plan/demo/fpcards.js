// Cards of the last Section 11 (Plan a Complete Flight) video shots (see rxf.js): the pictures and forms the student meets in
// Study, bigger and with the part being said marked. Times are seconds.
//   photo   a picture (the FAA chart, a graph, an airport diagram) with drawings on it. src, iw, ih (its own size in units: marks use
//           them too), h (px on the screen); views: [{ t, x, y, w, d }] what is seen (w units wide; the height follows);
//           marks: [{ t, svg }] | [{ t, line: [[x, y], ...], color, w, dash, dur }] | [{ t, plane: [{ t, x, y, rot }], s, fill }]; shade: 0..1
//   form    a flight plan form. rows: [[{ no, name, v, t, w, hot: [a, b] }, ...], ...]   a value appears at its t
import { ease, seg, lerp } from './anim.js';
import { esc, vis, span } from './wbcards.js';

const HOT = '#FF5E1A';
const TOP = 'M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z';
const keyed = (L, t, f) => { let v = f(L[0]); for (let i = 1; i < L.length; i++) { const q = L[i], d = q.d ?? 1.2; if (t < q.t) break; const k = ease(seg(t, q.t, q.t + d)), b = f(q); v = v.map((x, j) => lerp(x, b[j], k)); } return v; };

function photo(c, body) {
  const w = c.box[2], h = c.h, V = c.views || [{ t: 0, x: 0, y: 0, w: c.iw }], K = (c.marks || []).map((m) => ({ ...m, s: span(m.t) }));
  body.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${c.iw} ${c.iw * h / w}" style="display:block;border-radius:14px;background:#fff"><image href="${esc(c.src)}" x="${c.ix || 0}" y="${c.iy || 0}" width="${c.iw}" height="${c.ih}" preserveAspectRatio="none"/>${c.shade ? `<rect x="-9999" y="-9999" width="29999" height="29999" fill="#fff" opacity="${c.shade}"/>` : ''}${K.map(() => '<g opacity="0"></g>').join('')}</svg>`;
  const S = body.querySelector('svg'), G = [...S.querySelectorAll('g')].slice(-K.length || 1e9);
  K.forEach((m, i) => { if (m.svg) G[i].innerHTML = m.svg; else if (m.line) { const d = 'M' + m.line.map((p) => p.join(' ')).join('L'), W = m.w || 12; let L = 0; for (let j = 1; j < m.line.length; j++) L += Math.hypot(m.line[j][0] - m.line[j - 1][0], m.line[j][1] - m.line[j - 1][1]); m.L = L; G[i].innerHTML = `${m.halo === false ? '' : `<path d="${d}" fill="none" stroke="#fff" stroke-width="${W * 1.9}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L}"/>`}<path d="${d}" fill="none" stroke="${m.color || HOT}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L}"/>`; m.P = [...G[i].querySelectorAll('path')]; } else if (m.plane) G[i].innerHTML = `<g><path d="${TOP}" fill="${m.fill || HOT}" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="${TOP}" fill="${m.fill || HOT}" stroke="#14181B" stroke-width="4" stroke-linejoin="round"/></g>`; });
  return (t) => {
    const [x, y, vw] = keyed(V, t, (q) => [q.x, q.y, q.w]); S.setAttribute('viewBox', `${x.toFixed(2)} ${y.toFixed(2)} ${vw.toFixed(2)} ${(vw * h / w).toFixed(2)}`);
    K.forEach((m, i) => {
      const o = t < m.s[0] ? 0 : vis(t, m.s[0], m.s[1], .25, .3); G[i].setAttribute('opacity', o.toFixed(3)); if (o <= 0) return;
      if (m.P) { const k = m.dur === 0 ? 1 : ease(seg(t, m.s[0], m.s[0] + (m.dur || 1.2))); for (const p of m.P) p.setAttribute('stroke-dashoffset', (m.L * (1 - k)).toFixed(1)); }
      if (m.plane) { const L = m.plane; let j = 0; while (j + 1 < L.length && t >= L[j + 1].t) j++; const a = L[j], b = L[Math.min(j + 1, L.length - 1)], k = a === b ? 0 : seg(t, a.t, b.t), r0 = a.rot || 0, dr = (((b.rot ?? r0) - r0 + 540) % 360) - 180; G[i].firstChild.setAttribute('transform', `translate(${lerp(a.x, b.x, k).toFixed(1)} ${lerp(a.y, b.y, k).toFixed(1)}) rotate(${(r0 + dr * k).toFixed(1)}) scale(${m.s2 || 1})`); }
    });
  };
}

function form(c, body) {
  body.innerHTML = `<div class="fpf">${c.rows.map((r) => `<div class="fr" style="grid-template-columns:${r.map((q) => (q.w || 1) + 'fr').join(' ')}">${r.map((q) => `<div class="fc"><i>${q.no ? `<b>${esc(q.no)}</b>` : ''}${esc(q.name)}</i><span>${esc(q.v)}</span></div>`).join('')}</div>`).join('')}</div>`;
  const L = c.rows.flat(), E = [...body.querySelectorAll('.fc')];
  return (t) => L.forEach((q, i) => { const o = q.t == null ? 1 : ease(seg(t, q.t, q.t + .3)), h = q.hot ? vis(t, ...span(q.hot)) * (t >= span(q.hot)[0] ? 1 : 0) : 0; E[i].lastChild.style.opacity = o.toFixed(3); E[i].style.background = h > .02 ? `rgba(255,94,26,${(.24 * h).toFixed(3)})` : ''; E[i].style.boxShadow = h > .02 ? `inset 0 0 0 5px rgba(255,94,26,${h.toFixed(3)})` : ''; });
}

export const FPCARDS = { photo, form };
export const FPCSS = `.wc-photo.bare{background:#CFE6F5}.wc-photo{padding:0;border:6px solid #fff;border-radius:20px;box-shadow:0 14px 30px rgba(20,40,60,.22);background:#fff;overflow:hidden}
.fpf{display:grid;gap:12px}.fr{display:grid;gap:12px}.fc{border:3px solid #C3CDD4;border-radius:10px;padding:.32em .5em .3em;min-height:2.35em}.fc i{display:block;font:650 .52em/1.2 Archivo;color:#56616A;margin-bottom:.22em}.fc i b{display:inline-block;background:#14181B;color:#fff;border-radius:6px;padding:.05em .4em;margin-right:.45em}.fc span{font:800 1em/1.1 "IBM Plex Mono",monospace;color:#14181B;white-space:nowrap}`;
