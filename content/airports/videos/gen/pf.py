"""Section 7, parts 12 to 14: the paint, the signs and the lights of an airport. Helpers on top of Section 10's jd.py.
The airport is walkaround/src/plan/demo/jdfield.js: runway 36 (south end, y 0) and 18 (north end, y 1500) at x 0, a crossing runway
9-27 at y 1000, Taxiway Alpha at x -108, Taxiway Bravo from Alpha to the runway at y 520, the ramp at x -326 to -150, y 235 to 565.
Places are metres east, north, up. Facts: AIM 2-1 and 2-3, read Dec 25, 2026."""
import os, re, sys
HEREP = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.abspath(os.path.join(HEREP, '../../../judgment/videos/gen')))
from jd import *  # noqa: E402,F401,F403
from jd import JD, _V, card  # noqa: E402
from rx import com, ME  # noqa: E402
PROOT = os.path.abspath(os.path.join(HEREP, '..')); TRAINP = 'Training only. A made-up airport'
PVER = ['The airport, its runways, signs and flights are fictional training places. Lines and signs are drawn a little larger than in real life, so that they can be read.',
        'Colors, shapes and meanings follow the FAA online edition of the Aeronautical Information Manual, chapter 2, sections 1 and 3 (read Dec 25, 2026). A flight instructor should check these scripts.']


class PF(JD):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(PROOT, path), f'ap-{module}-v{n}', module, n, type, title, (module + n) % 5 if music is None else music, poster, PVER + (verify or []))
        self.talks = {}
        self.V.update(endcard='Airports and Radio Communication', enddemo='wend', course='airports', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from our own 3D airport and Cessna (no AI footage). Lines and signs are a little larger than in real life. '
                              'The voices are computer voices (Kokoro).')


def F_(fields=None, **f): return {'rwy': False, 'field': f, **({'fields': fields} if fields else {})}   # fields: more grass (no trees) for a runway longer than 2,000 m
def fld(cam_, plane=None, f=None, **kw):
    """one view of the airport. cam_: cam(...) or FOL(...); plane: tax(...), way(...) or None = parked far away"""
    return final(cam_, plane or {'at': [-262, 470], 'hdg': 60, 'props': {}}, F_(**(f or {})), **{'train': TRAINP, **kw})
def C_(p, t, hfov=55): return {'p': list(p), 't': list(t), 'hfov': hfov}
def mvc(t0, t1, p, t, hfov=None, **kw): return {'t0': t0, 't1': t1, 'p': list(p), 't': list(t), **({'hfov': hfov} if hfov else {}), **kw}
def later(t, d):
    """a time in a shot, d seconds later: a number, or a cue text such as '@b1:it says+-0.4'"""
    if isinstance(t, (int, float)): return round(t + d, 3)
    m = re.fullmatch(r'(@.+?)([+-]\d+(?:\.\d+)?)?', t, re.S); return f"{m[1]}{float(m[2] or 0) + d:+.3f}"
def tax(*keys, **kw):
    """the Cessna rolls: (t, x, y, heading). Where it stops (two keys at the same place), a third key right behind the first one keeps
    the smooth curve from rolling past the stop, over a holding line, and back again"""
    if not kw.get('lin'): keys = [q for i, k in enumerate(keys) for q in ([k, (later(k[0], .1), *k[1:])] if 0 < i < len(keys) - 1 and tuple(keys[i + 1][1:3]) == tuple(k[1:3]) else [k])]
    return way(*[(k[0], k[1], k[2], 0, {'hdg': k[3]}) for k in keys], **kw)
def at3(t, text, p, **kw): return word(t, text, p, **{'fs': 58, **kw})
def SGN(at, face, *parts, t=None, s=None): return {'at': list(at), 'face': face, 'parts': [list(p) for p in parts], **({'t': t} if t else {}), **({'s': s} if s else {})}
def ring(at, w, l, t, c='orange', **kw): return {'k': 'ring', 'at': list(at), 'w': w, 'l': l, 't': t, 'c': c, **kw}
def panel(x, y, h, *parts):
    """one sign, drawn flat for a shot without 3D: the same colors as the 3D signs"""
    K = {'L': ('#121416', '#FFC91F', '#FFC91F'), 'M': ('#C5221B', '#fff', None), 'D': ('#FFC91F', '#121416', None), 'X': ('#FFC91F', '#121416', None), 'R': ('#121416', '#fff', '#fff'), 'N': ('#C5221B', '#fff', None)}
    out, X = [], 0; W_ = [max(.85, .56 * len(p[1]) + (.62 if len(p) > 2 else 0) + .36) * h for p in parts]; x0 = x - sum(W_) / 2
    for p, w_ in zip(parts, W_):
        bg, ink, rim = K[p[0]]; a = p[2] if len(p) > 2 else None; tx = x0 + X + w_ / 2 + (0 if a is None else (.31 if a < 0 else -.31) * h)
        out.append(f'<rect x="{x0 + X:.0f}" y="{y}" width="{w_ + 1:.0f}" height="{h}" fill="{bg}"/>' + (f'<rect x="{x0 + X + h * .07:.0f}" y="{y + h * .07:.0f}" width="{w_ - h * .14:.0f}" height="{h * .86:.0f}" fill="none" stroke="{rim}" stroke-width="{h * .045:.1f}"/>' if rim else ''))
        if p[0] == 'N': out.append(f'<circle cx="{x0 + X + w_ / 2:.0f}" cy="{y + h / 2}" r="{h * .36:.0f}" fill="none" stroke="#fff" stroke-width="{h * .07:.0f}"/><rect x="{x0 + X + w_ / 2 - h * .23:.0f}" y="{y + h * .435:.0f}" width="{h * .46:.0f}" height="{h * .13:.0f}" fill="#fff"/>')
        else: out.append(f'<text x="{tx:.0f}" y="{y + h * .76:.0f}" text-anchor="middle" style="font:800 {h * .74:.0f}px Archivo;fill:{ink}">{p[1]}</text>')
        if a is not None:
            ax = x0 + X + (h * .42 if a < 0 else w_ - h * .42); r = h * .29; out.append(f'<path transform="translate({ax:.0f} {y + h / 2}) rotate({a}) scale({r / 62:.3f})" d="M0 -62L48 -7H19V59H-19V-7H-48Z" fill="{ink}"/>')
        X += w_
    return ''.join(out) + f'<rect x="{x0:.0f}" y="{y}" width="{X:.0f}" height="{h}" fill="none" stroke="#14181B" stroke-width="5"/>'
WINDP, ROLL, ENGP = [snd('wind', -25)], [snd('taxi', -24)], [snd('cruise', -23)]
