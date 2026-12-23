"""Section 8 (Airspace and the rules of the air) video helpers. Three kinds of picture, all from the site's own models:
  reg(...)    Section 8's region in 3D with the airspace standing on it (demo 'rxf', world 'region': walkaround/src/plan/demo/asworld.js).
              Places are miles east and north of KXYZ and feet above sea level; heights are stretched 8 times
  chart(...)  the same chart Study uses, as large as the picture (ascards.js)
  Six         the whole sky from the side, drawn (six classes in one picture)
Words, cards, radio calls: rx.py (Section 7). S('a1', 'words') is the moment the voice starts to say those words, E(...) the moment it has said them."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'content/airports/videos/gen'))
import rx  # noqa: E402
from rx import *  # noqa: E402,F401,F403
from rx import RX, Video, cam, card, word, mk, flat, html, sprite, go, at, intro  # noqa: E402
from vb import Video as _V  # noqa: E402
sys.path.insert(0, os.path.join(REPO, 'content/weather/videos/gen'))
import wxn as W  # noqa: E402   (Section 6's cloud pictures: W.scene, W.plane, W.mk)

AROOT = os.path.join(REPO, 'content/airspace/videos'); AEND = 'Airspace and the Rules of the Air'
AVERIFY = ['The region, its airports, frequencies, floors, ceilings and hours in these videos are fictional (Section 8\'s own chart). Never use them for a real flight: use the current FAA chart, Chart Supplement and NOTAMs.',
           'Rules are from the AIM and 14 CFR as read on Dec 23, 2026. They can change: a flight instructor should check these scripts.']


class AIR(RX):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(AROOT, path), f'as-{module}-v{n}', module, n, type, title, (n - 1) % 5 if music is None else music, poster, AVERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=AEND, enddemo='wend', course='airspace', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D region, chart and Cessna (no AI footage). Heights are '
                              'stretched 8 times and airplanes are drawn much larger than life, or neither could be seen. The colors are the chart\'s '
                              'own: blue and magenta. The voices are computer voices (Kokoro).')


# ---------------------------------------------------------------- the region in 3D
def sums(parts, end, y=140, x=960, **kw):
    """a sum that is written while it is said: parts = [(time, '1,500'), (time, ' + 1,200'), (time, ' = 2,700')]"""
    out = []; txt = ''
    for i, (t, p) in enumerate(parts): txt += p; out.append(word([t, parts[i + 1][0] if i + 1 < len(parts) else end], txt, xy=[x, y], kind=kw.get('kind', 'big'), fs=kw.get('fs', 68), **{k: q for k, q in kw.items() if k not in ('kind', 'fs')}))
    return out
def reg(cam_, air=(), planes=None, **kw): return {'world': 'region', 'cam': dict(cam_), 'air': list(air), 'planes': planes or {}, **{k: v for k, v in kw.items() if v is not None}}
def cyl(k, cx, cy, r, lo, hi, t=-1, **kw): return {'k': k, 'shape': {'type': 'circle', 'cx': cx, 'cy': cy, 'r': r}, 'lo': lo, 'hi': hi, 't': t, **kw}
def box(k, x0, x1, y0, y1, lo, hi, t=-1, **kw): return {'k': k, 'shape': {'type': 'poly', 'pts': [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]}, 'lo': lo, 'hi': hi, 't': t, **kw}
def el(id, t=-1, **kw): return {'id': id, 't': t, **({'grow': 1.1} if not isinstance(t, (int, float)) else {}), **kw}
def _g(t, d): return {'grow': d} if isinstance(t, str) or (isinstance(t, (int, float)) and t >= 0) else {}
def classD(t=-1, **kw): return {'id': 'd-xyz', 't': t, **_g(t, 1.2), **kw}
def classB(t0=-1, t1=None, t2=None, **kw):
    """Riverbend's three layers, each drawn once (no walls inside): to 3,000, 5,000 and 10,000 ft"""
    t1, t2 = t0 if t1 is None else t1, t0 if t2 is None else t2
    return [cyl('B', 40, -6, 8, 'sfc', 3000, t0, lid=False, **_g(t0, .8), **kw), cyl('B', 40, -6, 15, 3000, 5000, t1, lid=False, r0=8, **_g(t1, .8), **kw), cyl('B', 40, -6, 22, 5000, 10000, t2, r0=15, **_g(t2, 1), **kw)]
def classC(t0=-1, t1=None, **kw):
    t1 = t0 if t1 is None else t1
    return [cyl('C', 6, -26, 5, 'sfc', 2400, t0, lid=False, **_g(t0, .8), **kw), cyl('C', 6, -26, 10, 2400, 5200, t1, r0=5, **_g(t1, .9), **kw)]
def pl(*keys, k=1.0, drop=True, **kw): return go(*keys, k=k, drop=drop, **kw)              # (t, (x, y, ft), hdg[, {bank, pitch}])
def jet(*keys, k=2.4, drop=False, tint='#1D5FA8', **kw): return go(*keys, k=k, drop=drop, jet=True, tint=tint, **kw)   # an airliner
def still(x, y, ft, hdg, k=1.0, drop=True, **kw): return {'k': k, 'drop': drop, 'keys': [{'t': 0, 'p': [x, y, ft], 'hdg': hdg}], **kw}

OVER = cam((14, -66, 30000), (18, -4, 0), 50)                   # the whole region from the south
WEST = cam((-34, -34, 17000), (-6, 2, 0), 50)                   # the west half: the Ridge, Cedar Flats, Aviationary
DCAM = cam((-7, -8, 4600), (-1, 1, 2200), 50)                   # Aviationary and its Class D
DWIDE = cam((-10, -13, 5200), (.5, 1, 2000), 54)                # the same with more room round it
DSIDE = cam((-1, -14.5, 2700), (0, 0, 2750), 50)                # from the side, about at its height
CCAM = cam((-8, -50, 11000), (6, -26, 2200), 50)                # Harlow and its Class C
CSIDE = cam((6, -50, 3700), (6, -26, 3500), 54)
BCUT = cam((36, -58, 9000), (40, -6, 4100), 58)                 # Riverbend's Class B cut in half (cut=-6)
BCAM = cam((22, -52, 19000), (40, -6, 2500), 56)
UNDER = cam((26.5, -9.8, 2500), (40, -6, 3500), 60)             # behind you, under the shelf, Riverbend ahead
GECUT = cam((-27, -13, 3300), (-27, 4, 2900), 62)               # farmland cut open at y = 2.8 (cut=2.8)
CHASE = {'follow': 'you', 'p': [-1.6, -2.6, 900], 't': [.8, 1.4, -250], 'hfov': 52}


# ---------------------------------------------------------------- the chart, as large as the picture
def chart(view, t=.05, s=2.4, box=(0, 0, 1920), h=1080, **kw):
    """a card: the chart. kw: views, hl, tags, rings, lines, dots, you, oth, tfr, boxes (ascards.js)"""
    full = box[0] <= 0 and box[2] >= 1920; return card('sect', list(box), t, w=box[2], h=h, s=s, view=list(view), **({'still': True, 'bare': True} if full else {}), **kw)
def hl(t, id): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'id': id}
def tag(t, x, y, text, dx=0, dy=0, tone=None, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'x': x, 'y': y, 'text': text, 'dx': dx, 'dy': dy, **({'tone': tone} if tone else {}), **kw}
def ring(t, x, y, r=90, tone=None, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'x': x, 'y': y, **({} if 'nm' in kw else {'r': r}), **({'tone': tone} if tone else {}), **kw}
def cp(*keys, s=1.0, **kw): return {'keys': [{'t': q[0], 'x': q[1], 'y': q[2], 'hdg': q[3]} for q in keys], 's': s, **kw}
V_ALL, V_XYZ, V_XYW, V_XYH, V_XYR, V_XYN, V_XYO, V_XYP, V_SW = (-42, -38, 64, 32), (-13, -7, 13, 8), (-40, -5, -13, 10), (-12, -38, 24, -15), (12, -30, 68, 18), (-14, 12, 8, 30), (10, -10, 36, 6), (-32, -17, -10, -3), (-42, -36, 8, -8)


CLOUDY = True       # False in the module about clouds: a cloud in the background would look like part of the drawing
def countryside():
    """the picture behind a drawing or a question that has none of its own: clouds, hills and trees, never a plain screen"""
    cloud = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})" opacity=".85"><ellipse rx="120" ry="34" fill="#fff"/><circle cx="-46" cy="-24" r="42" fill="#fff"/><circle cx="16" cy="-42" r="56" fill="#fff"/><circle cx="68" cy="-18" r="36" fill="#fff"/></g>'
    tree = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})"><rect x="-7" y="-30" width="14" height="34" fill="#7A5A3A"/><circle cy="-70" r="48" fill="#3F7F3A"/><circle cx="-26" cy="-48" r="30" fill="#4A9043"/></g>'
    return (''.join(cloud(*c) for c in ((260, 330, .9), (1640, 360, 1), (140, 720, .7), (1790, 690, .6)) if CLOUDY) + '<path d="M0 930Q320 850 700 915T1380 900T1920 905V1080H0Z" fill="#A9D395"/><path d="M0 985Q480 930 980 980T1920 965V1080H0Z" fill="#7DB267"/>'
            + ''.join(tree(*q) for q in ((110, 985, .8), (190, 992, .55), (520, 975, .5), (1450, 985, .55), (1720, 985, .9), (1830, 990, .6))))


def quiz(**kw):
    """a full-screen question: over the countryside, with a small airplane that crosses the sky while you think"""
    return flat('sky', **{**kw, 'marks': [sprite([mv(0, (-120, 74), 0), mv('@end', (1500, 74), 0)], sideplane(.4), lin=True), *kw.get('marks', [])]})


def flat(color='sky', **kw):
    chart_ = any(c.get('type') == 'sect' for c in kw.get('cards', []))
    own = any(re.search(r'width="1920"|H1920|M-?\d+ \d+[HQC][^"]*1920', m.get('svg') or '') for m in kw.get('marks', []) if m.get('type', 'html') == 'html' or 'svg' in m)
    if color == 'sky' and not chart_ and not own: kw['marks'] = [html([0, '@end'], countryside()), *kw.get('marks', [])]
    return rx.flat(color, **{**({} if chart_ else {'train': 'Training only'}), **kw})


# ---------------------------------------------------------------- everyday pictures
INKC = {'A': '#4A5C6A', 'B': '#1257C4', 'C': '#C01C78', 'D': '#1257C4', 'E': '#A0468C', 'G': '#1E7A46', 'R': '#1257C4', 'P': '#1257C4', 'MOA': '#C01C78', 'T': '#C62A1F'}
def tile(L, x, y, s=92, col=None):
    """a class letter in its color"""
    c = col or INKC[L[0] if L not in INKC else L]; w_ = s * (1 if len(L) == 1 else .5 + .55 * len(L)); return f'<rect x="{x - w_ / 2:.0f}" y="{y - s / 2:.0f}" width="{w_:.0f}" height="{s}" rx="{s * .2:.0f}" fill="{c}" stroke="#fff" stroke-width="7"/><text x="{x:.0f}" y="{y + s * .29:.0f}" text-anchor="middle" style="font:850 {s * .82:.0f}px Archivo;fill:#fff">{L}</text>'
def pill(x, y, s, col='#14181B', size=50, fill='#fff', anchor='middle'):
    w_ = len(s) * size * .59 + 48; x0 = x - w_ / 2 if anchor == 'middle' else x; return f'<rect x="{x0:.0f}" y="{y - size * .84:.0f}" width="{w_:.0f}" height="{size * 1.44:.0f}" rx="{size * .28:.0f}" fill="{fill}" stroke="{col}" stroke-width="5"/><text x="{x0 + w_ / 2:.0f}" y="{y + size * .24:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{col if fill == "#fff" else "#fff"}">{s}</text>'


class Six:
    """the whole sky from the side: pieces for mk('html'). base() first; piece(k) for k in 'G E D C B A'"""
    TOP, GND = {'A': 150, 'B': 330, 'C': 590, 'D': 700}, 930
    CAN = {'B': (400, [(105, 930), (205, 735), (305, 590)]), 'C': (985, [(88, 930), (176, 780)]), 'D': (1335, [(84, 930)])}
    AT = {'A': (960, 84), 'B': (400, 452), 'C': (985, 684), 'D': (1335, 806), 'E': (760, 300), 'G': (700, 892)}
    FLOOR = [(0, 846), (1530, 846), (1530, 888), (1850, 888), (1850, 846), (1920, 846)]     # where E starts: 1,200 ft, and 700 ft at the airport on the right
    @classmethod
    def can(c, k, base=930):
        cx, L = c.CAN[k]; L = [(L[0][0], base), *L[1:]]; top = c.TOP[k]; r = []; prev = None
        for hw, fl in L:
            if prev is not None: r.append((cx + prev, fl))
            r.append((cx + hw, fl)); prev = hw
        r = r if prev is None else r + [(cx + prev, top)]; l = [(2 * cx - x, y) for x, y in reversed(r)]; return 'M' + 'L'.join(f'{x} {y}' for x, y in r + l) + 'Z'
    @classmethod
    def base(c):
        tw = lambda x, s=1: f'<g transform="translate({x} 930) scale({s})"><path d="M-15 0L-11 -84H11L15 0Z" fill="#F4F1EA" stroke="#14181B" stroke-width="4"/><path d="M-30 -84H30L23 -120H-23Z" fill="#2E5E86" stroke="#14181B" stroke-width="4"/></g>'
        rw = lambda x, w_: f'<rect x="{x - w_ / 2}" y="926" width="{w_}" height="13" rx="4" fill="#39424A"/>'; tr = ''.join(f'<g transform="translate({x} 932) scale({s})"><rect x="-4" y="-16" width="8" height="18" fill="#7A5A3A"/><circle cy="-32" r="22" fill="#3F7F3A"/></g>' for x, s in ((60, 1), (92, .7), (745, .9), (820, .7), (1175, .9), (1490, .8), (1880, .9)))
        bl = ''.join(f'<rect x="{x}" y="{930 - h}" width="{w_}" height="{h}" fill="{f}" stroke="#fff" stroke-width="2"/>' for x, w_, h, f in ((250, 30, 60, '#B8C4CC'), (284, 26, 92, '#A5B4BF'), (314, 34, 48, '#C4CED4'), (468, 28, 74, '#B0BEC8'), (500, 34, 50, '#C4CED4'), (900, 24, 42, '#C4CED4')))
        return '<path d="M0 930V880C200 850 380 890 620 872S1000 850 1200 880S1700 846 1920 876V930Z" fill="#9CC98A" opacity=".8"/>' + bl + f'<rect y="930" width="1920" height="150" fill="#6FA657"/><rect y="930" width="1920" height="11" fill="#A5D17B"/>' + rw(400, 200) + rw(985, 150) + rw(1335, 130) + rw(1690, 120) + tw(400, .95) + tw(985, .85) + tw(1335, .75) + f'<g transform="translate(1756 930)"><rect x="-26" y="-26" width="52" height="28" fill="#E7E2D6" stroke="#14181B" stroke-width="3"/><path d="M-32 -26L0 -46L32 -26Z" fill="#B4553C" stroke="#14181B" stroke-width="3"/></g>' + tr
    @classmethod
    def shape(c, k, o=.26, w_=7, on_=False):
        col = INKC[k]; f = f'fill="{col}" fill-opacity="{o + (.2 if on_ else 0):.2f}"'
        if k == 'A': return f'<rect x="0" y="-10" width="1920" height="{c.TOP["A"] + 10}" {f}/><path d="M0 {c.TOP["A"]}H1920" stroke="{col}" stroke-width="{w_}"/>'
        fl = 'L'.join(f'{x} {y}' for x, y in c.FLOOR); core = lambda q: (lambda x, h: f'M{x - h} 846H{x + h}V930H{x - h}Z')(c.CAN[q][0], c.CAN[q][1][0][0])
        if k == 'E': return f'<path d="M0 {c.TOP["A"]}H1920V846L{"L".join(f"{x} {y}" for x, y in reversed(c.FLOOR))}Z {c.can("B", 846)}{c.can("C", 846)}{c.can("D", 846)}" fill-rule="evenodd" fill="#F9B9DA" fill-opacity="{.85 if on_ else .55}"/><path d="M{fl}" fill="none" stroke="{col}" stroke-width="{w_ - 1}" stroke-dasharray="4 13" stroke-linecap="round"/>'
        if k == 'G': return f'<path d="M{fl}V930H0Z {core("B")}{core("C")}{core("D")}" fill-rule="evenodd" fill="#35B777" fill-opacity="{.62 if on_ else .46}"/>'
        return f'<path d="{c.can(k)}" {f} stroke="{col}" stroke-width="{w_}" stroke-linejoin="round" {"stroke-dasharray=" + chr(34) + "22 14" + chr(34) if k == "D" else ""}/>'
    @classmethod
    def piece(c, k, name=True, **kw): return c.shape(k, **kw) + (tile(k, *c.AT[k], s=60 if k == 'G' else 88) if name else '')
    @classmethod
    def marks(c, ts, end='@end', hot=None, name=True):
        """ts: {'G': cue, ...} when each piece comes; hot: {'G': [a, b]} when it is the one the voice talks about"""
        out = [html([.02, end], c.base())]
        for k in 'GEDCBA':
            if k in ts: out.append(html([ts[k], end], c.piece(k, name=name)))
            if hot and k in hot: out.append(html(hot[k], c.shape(k, on_=True, w_=11) + tile(k, *c.AT[k], s=72 if k == 'G' else 112)))
        return out


def sideplane(s=1.0, fill='#FFFFFF', trim='#FF5E1A'):
    """a small high-wing airplane from the side, nose to the right, for mk('sprite')"""
    return (f'<g transform="scale({s})"><g stroke="#14181B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-150 -14L-172 -70H-140L-104 -22Z" fill="{trim}"/><path d="M-160 -20C-110 -26 -60 -34 -40 -38L-14 -58H34C48 -52 58 -40 64 -28L112 -22C124 -18 126 6 112 12L60 20H-20C-70 14 -120 0 -160 -8Z" fill="{fill}"/>'
            f'<path d="M-10 -52L-26 -32H8V-52ZM16 -52V-32H56C50 -42 42 -50 32 -52Z" fill="#BFE4F7" stroke-width="4"/><path d="M-150 -6C-80 0 20 4 118 -4" stroke="{trim}" stroke-width="7" fill="none"/><rect x="-36" y="-70" width="92" height="13" rx="6" fill="{fill}"/><path d="M14 18L2 44M92 14L96 42M46 -56L30 14" fill="none"/><circle cx="0" cy="46" r="11" fill="#39424A"/><circle cx="97" cy="44" r="9" fill="#39424A"/><path d="M126 -44V34" stroke="#56616A" stroke-width="6"/></g></g>')


class Tall:
    """G, E and A as layers over the whole picture (heights not to scale): Tall.y(ft) gives the line"""
    P = [(0, 940), (700, 862), (1200, 800), (3000, 700), (10000, 440), (14500, 270), (18000, 150), (24000, 20)]
    @classmethod
    def y(c, ft):
        for (a, ya), (b, yb) in zip(c.P, c.P[1:]):
            if ft <= b: return round(ya + (yb - ya) * (ft - a) / (b - a), 1)
        return 0
    @classmethod
    def ground(c):
        tr = lambda x, s: f'<g transform="translate({x} 942) scale({s})"><rect x="-5" y="-18" width="10" height="20" fill="#7A5A3A"/><circle cy="-38" r="26" fill="#3F7F3A"/></g>'
        return '<path d="M0 940V900C260 868 460 906 760 884S1240 866 1480 896S1800 872 1920 890V940Z" fill="#9CC98A"/><rect y="940" width="1920" height="140" fill="#6FA657"/><rect y="940" width="1920" height="12" fill="#A5D17B"/><rect x="180" y="936" width="330" height="15" rx="5" fill="#39424A"/>' + ''.join(tr(x, s) for x, s in ((60, 1.1), (110, .8), (610, .9), (980, 1), (1030, .7), (1500, 1.1), (1850, .9)))
    @classmethod
    def layer(c, k, lo, hi, o=.62):
        col = {'G': '#35B777', 'E': '#F9B9DA', 'A': '#4A5C6A'}[k]; a, b = c.y(hi), c.y(lo); return f'<rect x="0" y="{a}" width="1920" height="{b - a:.1f}" fill="{col}" fill-opacity="{o}"/>'
    @classmethod
    def line(c, ft, col='#14181B', dash=False): d = f'M0 {c.y(ft)}H1920'; return f'<path d="{d}" stroke="#fff" stroke-width="13"/><path d="{d}" stroke="{col}" stroke-width="7" {"stroke-dasharray=" + chr(34) + "30 20" + chr(34) if dash else ""}/>'


def road():
    """a quiet country road (left) and a busy crossing with a light (right)"""
    car = lambda x, y, c, f=1: f'<g transform="translate({x} {y}) scale({f} 1)"><path d="M-64 0V-24C-64 -34 -54 -36 -42 -38L-22 -62C-18 -66 -12 -68 -4 -68H22C30 -68 36 -64 40 -58L54 -38C68 -36 74 -30 74 -20V0Z" fill="{c}" stroke="#14181B" stroke-width="5" stroke-linejoin="round"/><path d="M-28 -40L-14 -57H4V-40ZM12 -40V-57H24L38 -40Z" fill="#DFF1FA" stroke="#14181B" stroke-width="3"/><circle cx="-34" cy="0" r="16" fill="#14181B"/><circle cx="-34" cy="0" r="7" fill="#C9D2D8"/><circle cx="42" cy="0" r="16" fill="#14181B"/><circle cx="42" cy="0" r="7" fill="#C9D2D8"/></g>'
    tree = lambda x, y, s: f'<g transform="translate({x} {y}) scale({s})"><rect x="-7" y="-30" width="14" height="34" fill="#7A5A3A"/><circle cy="-70" r="48" fill="#3F7F3A"/><circle cx="-26" cy="-48" r="30" fill="#4A9043"/><circle cx="28" cy="-50" r="28" fill="#4A9043"/></g>'
    a = f'<rect x="60" y="180" width="860" height="700" rx="26" fill="#BFE4F7"/><clipPath id="r1"><rect x="60" y="180" width="860" height="700" rx="26"/></clipPath><g clip-path="url(#r1)"><path d="M60 640C260 560 520 600 920 540V880H60Z" fill="#9CC98A"/><rect x="60" y="680" width="860" height="200" fill="#6FA657"/><rect x="60" y="706" width="860" height="74" fill="#5D6A73"/><path d="M60 743H920" stroke="#fff" stroke-width="7" stroke-dasharray="44 34"/>{tree(190, 690, 1.25)}{tree(760, 684, 1.0)}{tree(660, 872, .8)}{car(430, 748, "#FF5E1A")}</g>'
    lamp = '<g transform="translate(1330 690)"><rect x="-8" y="-210" width="16" height="214" fill="#39424A"/><rect x="-42" y="-400" width="84" height="196" rx="18" fill="#14181B" stroke="#fff" stroke-width="6"/><circle cy="-364" r="24" fill="#E5261B"/><circle cy="-302" r="24" fill="#4A4327"/><circle cy="-240" r="24" fill="#1D4A2C"/></g>'
    b = f'<rect x="1000" y="180" width="860" height="700" rx="26" fill="#D5E6EF"/><clipPath id="r2"><rect x="1000" y="180" width="860" height="700" rx="26"/></clipPath><g clip-path="url(#r2)">' + ''.join(f'<rect x="{x}" y="{690 - h}" width="{w_}" height="{h}" fill="{f}"/>' + ''.join(f'<rect x="{x + 18 + 36 * i}" y="{690 - h + 26 + 52 * j}" width="18" height="26" fill="#EAF4FA"/>' for i in range(int((w_ - 20) / 36)) for j in range(int((h - 40) / 52))) for x, w_, h, f in ((1010, 120, 330, '#9FB0BC'), (1140, 100, 240, '#B8C4CC'), (1560, 130, 390, '#A5B4BF'), (1700, 150, 280, '#B8C4CC'))) + f'<rect x="1000" y="690" width="860" height="190" fill="#5D6A73"/><path d="M1390 690L1330 880H1590L1500 690Z" fill="#6B7881"/><path d="M1000 786H1330M1590 786H1860" stroke="#fff" stroke-width="7" stroke-dasharray="44 34"/>{lamp}{car(1120, 762, "#1D5FA8")}{car(1262, 762, "#C48A1C")}{car(1730, 762, "#1E7A46", -1)}{car(1180, 856, "#7A4DB3")}{car(1470, 846, "#C62A1F")}</g>'
    return a, b
