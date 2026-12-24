"""Section 9 (Charts and navigation) video helpers. Every picture comes from the site's own models:
  nav(...)     the practice region in 3D with the land of land_*.py (demo 'rxf', world 'nav': walkaround/src/plan/demo/nvworld.js).
               Places are nautical miles east and north of KXYZ and feet above sea level; heights are stretched 2 times
  sec(...)     the lesson's own sectional chart, with the VOR, landmarks, latitude and longitude, and the plotter (ascards.js)
  cards        compass rose, magnetic compass, VOR instrument, flight computer, navigation log, GPS map (nvcards.js)
Words, cards, radio calls: rx.py (Section 7); chart helpers: air.py (Section 8). S('a1', 'words') is the moment the voice starts
to say those words, E(...) the moment it has said them."""
import json, math, os, re, sys
HERE9 = os.path.dirname(os.path.abspath(__file__)); REPO9 = os.path.abspath(os.path.join(HERE9, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO9, 'content/airspace/videos/gen'))
import air  # noqa: E402
from air import *  # noqa: E402,F401,F403
from air import AIR, _V, cam, card, word, mk, html, sprite, mv, go, pill, sideplane, chart, hl, tag, ring, cp, quiz, turn, terms, term, checks, ck, beep, countryside, flat, snd  # noqa: E402,F401
import rx  # noqa: E402

NROOT = os.path.join(REPO9, 'content/navigation/videos'); NEND = 'Charts and Navigation'
NVERIFY = ['The region, its airports, towns, frequencies, VOR and chart in these videos are fictional (Section 9\'s own). Never use them for a real flight: use a current FAA chart, Chart Supplement and NOTAMs.',
           'Cruise speed and fuel flow in the examples come from a copy of the Cessna 172S handbook\'s tables, not from the handbook itself: check them against the handbook of the airplane you fly.',
           'Written from FAA sources read in December 2026. A flight instructor should check these scripts.']


def digits9(t): return re.sub(r'~(\d{3})', lambda m: '{%s|%s}' % (m[1], ' '.join('zero one two three four five six seven eight niner'.split()[int(c)] for c in m[1])), t)


class NAV(AIR):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(NROOT, path), f'nv-{module}-v{n}', module, n, type, title, (n - 1) % 5 if music is None else music, poster, NVERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=NEND, enddemo='wend', course='navigation', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D land, chart, instruments and Cessna (no AI footage). '
                              'Heights are stretched 2 times, and landmarks and some airplanes are drawn larger than life, or they could not be '
                              'seen. The voices are computer voices (Kokoro).')

    # ~276 in a line is a direction: said digit by digit, "two seven six" (AIM 4-2-10); 276 alone stays a plain number
    def n(self, id, text, *cite, **kw): return super().n(id, digits9(text), *cite, **kw)
    def S(self, id, words=None, off=0): return super().S(id, digits9(words) if words else words, off)
    def E(self, id, upto='$', off=0): return super().E(id, digits9(upto) if upto != '$' else upto, off)


# ---------------------------------------------------------------- the land in 3D
def nav(cam_, planes=None, **kw): return {'world': 'nav', 'cam': dict(cam_), 'planes': planes or {}, **{k: v for k, v in kw.items() if v is not None}}
def fly(*keys, k=.3, drop=True, **kw): return go(*keys, k=k, drop=drop, **kw)          # (t, (x, y, ft), hdg[, {bank, pitch}]); k: wingspan in NM
def stay(x, y, ft, hdg, k=.3, drop=True, **kw): return {'k': k, 'drop': drop, 'keys': [{'t': 0, 'p': [x, y, ft], 'hdg': hdg}], **kw}
REAL = .0065
CHASE9 = {'follow': 'you', 'p': [-.0075, -.021, 60], 't': [0, .004, -10], 'hfov': 48, 'turn': True}          # close behind a real-size Cessna
SIDE9 = {'follow': 'you', 'p': [-.02, .004, 22], 't': [0, .001, 0], 'hfov': 48, 'turn': True}
def seat9(yaw=9, pitch=-9, hfov=74, **kw): return {'seat': True, 'follow': 'you', 'yaw': yaw, 'pitch': pitch, 'hfov': hfov, **kw}
OVERW = cam((-6.5, -6.5, 13500), (-14, 3, 3200), 50)          # the Ridge and the way west
FIELDC = cam((.02, -.75, 1900), (0, .35, 1450), 50)           # Aviationary Field
ELEV = cam((-23.9, 2.35, 2300), (-24.6, 3.1, 1620), 40)       # the grain elevator beside the highway, Cedar Flats behind
WEST9 = cam((8, -16, 17500), (-12.6, 1.6, 1500), 56)       # the whole leg from the southeast

ROADS9 = json.load(open(os.path.join(HERE9, 'roads.json')))
def road(t, name, x0, x1, up=25, **kw):
    """a bright line over a piece of highway 26 or interstate 9 (x0..x1 along east-west for 26, south-north for 9)"""
    k = 0 if name == '26' else 1; return mk('path', t, path=[[p[0], p[1], p[2] + up] for p in ROADS9[name] if min(x0, x1) <= p[k] <= max(x0, x1)], head=False, **{'dur': 1.6, 'color': '#FFD43B', 'w': 9, **kw})


# ---------------------------------------------------------------- the chart
def sec(view, t=.05, s=2.4, box=(0, 0, 1920), h=1080, vor=False, vorBox=False, mef=False, **kw):
    return chart(view, t, s, box, h, nav=True, **({'mef': True} if mef else {}), **({} if vor else {'vor': False}), **({} if vor and vorBox else {'vorBox': False}), **kw)
def around(x, y, w_, h=1080, W=1920): d = w_ * h / W; return (round(x - w_ / 2, 2), round(y - d / 2, 2), round(x + w_ / 2, 2), round(y + d / 2, 2))   # a view w_ NM wide around a place, in the shape of the picture
V_LEG, V_REG = around(-13.2, 1.4, 34), (-42, -38, 64, 32)
def ang(t, x, y, a, b, text=None, r=170, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'x': x, 'y': y, 'a': a, 'b': b, 'r': r, **({'text': text} if text else {}), **kw}
def line(t, *pts, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'pts': [list(p) for p in pts], **kw}
def plot(t, *keys): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'keys': [{'t': q[0], 'hole': list(q[1]), 'brg': q[2], **({'d': q[3]} if len(q) > 3 else {})} for q in keys]}
XYZ, XYW, XYN, XYO, PASS, ELEVATOR, TANK, TOWER9, VOR9 = (0, 0), (-27, 2.8), (-3, 21), (22.5, -2), (-13.13, 1.6), (-24.6, 3.1), (-19.6, 2.35), (-7.4, -3.2), (.9, -.7)
def on_leg(d, k=27.144): return (-27 * d / k, 2.8 * d / k)     # the place d NM from KXYZ on the course line to Cedar Flats


# ---------------------------------------------------------------- drawn pictures (SVG, 1920 x 1080)
HOT, BLU, MAGE, GRN, INK9, GOLD, RED = '#FF5E1A', '#1257C4', '#C01C78', '#1E7A46', '#14181B', '#E9A800', '#C62A1F'
def lab(t, text, y=140, x=960, **kw): return word(t, text, xy=[x, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 68), **kw)
def txt(x, y, s, size=48, col=INK9, w=800, anchor='middle', rot=0): return f'<text x="{x}" y="{y}" text-anchor="{anchor}" {f"transform={chr(34)}rotate({rot} {x} {y}){chr(34)}" if rot else ""} style="font:{w} {size}px Archivo;fill:{col}">{s}</text>'
def pol(x, y, brg, r): a = math.radians(brg); return (round(x + math.sin(a) * r, 1), round(y - math.cos(a) * r, 1))
def arr(x0, y0, x1, y1, col=HOT, w=16, head=None, dash=False):
    """an arrow from one point of the screen to another"""
    L = math.hypot(x1 - x0, y1 - y0) or 1; u, v = (x1 - x0) / L, (y1 - y0) / L; h = head or w * 2.9; X, Y = x1 - u * h, y1 - v * h; n = h * .62; bx, by = x1 - u * h * .8, y1 - v * h * .8
    d = f'stroke-dasharray="{w * 1.8:.0f} {w * 1.5:.0f}"' if dash else ''
    return f'<path d="M{x0:.1f} {y0:.1f}L{bx:.1f} {by:.1f}" stroke="#fff" stroke-width="{w + 10}" {d}/><path d="M{x1:.1f} {y1:.1f}L{X - v * n:.1f} {Y + u * n:.1f}L{X + v * n:.1f} {Y - u * n:.1f}Z" fill="{col}" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><path d="M{x0:.1f} {y0:.1f}L{bx:.1f} {by:.1f}" stroke="{col}" stroke-width="{w}" {d}/>'
def arc(x, y, r, a, b, col=HOT, w=10, head=True, fill=None):
    """an arc between two directions (degrees from up, clockwise), with an arrowhead at b"""
    n = max(8, int(abs(b - a) / 4)); P = [pol(x, y, a + (b - a) * i / n, r) for i in range(n + 1)]; d = 'L'.join(f'{p[0]} {p[1]}' for p in P); e = P[-1]; s = 1 if b >= a else -1; an = b + 90 * s - 90
    return (f'<path d="M{x} {y}L{d}Z" fill="{fill or col}" opacity=".2"/>' if fill != 'none' else '') + f'<path d="M{d}" fill="none" stroke="#fff" stroke-width="{w + 8}"/><path d="M{d}" fill="none" stroke="{col}" stroke-width="{w}"/>' + (f'<path transform="translate({e[0]} {e[1]}) rotate({an})" d="M20 0L-14 -20V20Z" fill="{col}" stroke="#fff" stroke-width="4"/>' if head else '')
TOPP = 'M0-52c6 0 9 8 9 22v10l58 18v13L9 4v26l18 13v9L0 45l-27 7v-9l18-13V4l-58 7V-2L-9-20v-10c0-14 3-22 9-22z'
def top(s=1.0, col=HOT):
    """the airplane from above, nose up, for html (inside a translate/rotate) or a sprite"""
    return f'<g transform="scale({s})"><path d="{TOPP}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="{TOPP}" fill="{col}" stroke="#14181B" stroke-width="3.5" stroke-linejoin="round"/></g>'
def at_(x, y, svg, rot=0): return f'<g transform="translate({x} {y}) rotate({rot})">{svg}</g>'
def ground(road=True, y0=0):
    """fields from straight above, for drawings of drift: seamless enough, soft colors, so that arrows stand out"""
    F = ['#BFD9A2', '#CFE0A9', '#B4D197', '#DCE3B0', '#C7DBA0', '#E4DFB4']; g = '<rect width="1920" height="1080" fill="#C5DAA3"/>'
    for i in range(6):
        for j in range(4): g += f'<rect x="{i * 330 - 20}" y="{j * 280 - 20 + y0}" width="322" height="272" fill="{F[(i * 3 + j * 5 + i * j) % 6]}"/>'
    return g + (f'<path d="M0 {540 + y0}H1920" stroke="#fff" stroke-width="30"/><path d="M0 {540 + y0}H1920" stroke="#7D8890" stroke-width="20"/>' if road else '')
def wind_lines(x0, y0, x1, y1, n=5, gap=150, brg=180, L=150, col=BLU, o=.8, w=12):
    return f'<g opacity="{o}">' + ''.join(arr(*q, col, w) for q in ((x0 + (x1 - x0) * i / max(1, n - 1), y0 + (y1 - y0) * i / max(1, n - 1), *pol(x0 + (x1 - x0) * i / max(1, n - 1), y0 + (y1 - y0) * i / max(1, n - 1), brg, L)) for i in range(n))) + '</g>'
def houses(x, y, s=1.0):
    """a small town from straight above: streets, roofs with a ridge line, trees"""
    R = [(-150, -96, 62, 40, 0), (-66, -100, 50, 44, 0), (34, -98, 70, 40, 0), (126, -96, 46, 46, 0), (-150, 40, 54, 44, 0), (-70, 44, 58, 36, 0), (38, 42, 50, 46, 0), (120, 44, 64, 38, 0), (-108, 104, 50, 34, 0), (60, 106, 66, 34, 0)]; C = ['#B9553A', '#8C5A44', '#6F7F8A', '#A8483A', '#7A6A5C', '#B9553A', '#5E7486', '#9A5B3F', '#B9553A', '#6F7F8A']
    g = '<rect x="-200" y="-150" width="400" height="300" rx="34" fill="#D9CDB0"/><path d="M-200 0H200M0 -150V150" stroke="#8B9298" stroke-width="20"/><path d="M-200 0H200M0 -150V150" stroke="#fff" stroke-width="2" stroke-dasharray="12 10"/>'
    for (a, b, w_, h_, _), c in zip(R, C): g += f'<rect x="{a + 5 - w_ / 2 + 25}" y="{b + 6 - h_ / 2 + 20}" width="{w_}" height="{h_}" fill="#14181B" opacity=".25"/><rect x="{a - w_ / 2 + 25}" y="{b - h_ / 2 + 20}" width="{w_}" height="{h_}" fill="{c}"/><rect x="{a - w_ / 2 + 25}" y="{b - h_ / 2 + 20}" width="{w_}" height="{h_ / 2}" fill="#fff" opacity=".16"/>'
    return f'<g transform="translate({x} {y}) scale({s})">{g}' + ''.join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="#4A8A3E"/><circle cx="{a - 3}" cy="{b - 3}" r="{r * .6}" fill="#63A552"/>' for a, b, r in ((-178, -20, 13), (-90, -28, 12), (90, 24, 13), (176, 22, 14), (-28, 118, 12), (150, 112, 13), (-176, 122, 12), (12, -128, 11))) + '</g>'
def car(x, y, c='#C62A1F', f=1, s=1.0): return f'<g transform="translate({x} {y}) scale({f * s} {s})"><path d="M-64 0V-24C-64 -34 -54 -36 -42 -38L-22 -62C-18 -66 -12 -68 -4 -68H22C30 -68 36 -64 40 -58L54 -38C68 -36 74 -30 74 -20V0Z" fill="{c}" stroke="#14181B" stroke-width="5" stroke-linejoin="round"/><path d="M-28 -40L-14 -57H4V-40ZM12 -40V-57H24L38 -40Z" fill="#DFF1FA" stroke="#14181B" stroke-width="3"/><circle cx="-34" cy="0" r="16" fill="#14181B"/><circle cx="-34" cy="0" r="7" fill="#C8D2D9"/><circle cx="42" cy="0" r="16" fill="#14181B"/><circle cx="42" cy="0" r="7" fill="#C8D2D9"/></g>'
def tile9(x, y, w_, h_, inner, fill='#fff'): return f'<g transform="translate({x} {y})"><rect width="{w_}" height="{h_}" rx="26" fill="{fill}" stroke="#fff" stroke-width="8"/>{inner}</g>'
LEG = json.load(open(os.path.join(HERE9, 'leg.json')))
class Prof:
    """the leg from the side, KXYZ at the right as on the chart (or left=True: at the left): x(d) for a distance, y(ft) for a height"""
    def __init__(s, x0=130, x1=1790, y0=930, y1=200, f0=1000, f1=8000, left=False): s.x0, s.x1, s.y0, s.y1, s.f0, s.f1, s.left = x0, x1, y0, y1, f0, f1, left
    def x(s, d): k = d / 27.144; return round(s.x0 + (s.x1 - s.x0) * (k if s.left else 1 - k), 1)
    def y(s, ft): return round(s.y0 - (s.y0 - s.y1) * (ft - s.f0) / (s.f1 - s.f0), 1)
    def land(s, sky=True):
        P = [(s.x(27.144 * i / 160), s.y(h)) for i, h in enumerate(LEG['leg'])]; P.sort(); d = 'L'.join(f'{a} {b}' for a, b in P)
        return ('<rect width="1920" height="1080" fill="#CFE6F5"/><rect width="1920" height="500" fill="#BFE0F6" opacity=".6"/>' if sky else '') + f'<path d="M-20 {P[0][1]}L{d}L1940 {P[-1][1]}V1100H-20Z" fill="#8DBB6C"/><path d="M-20 {P[0][1]}L{d}L1940 {P[-1][1]}" fill="none" stroke="#4F7F3C" stroke-width="7" stroke-linejoin="round"/><path d="M-20 {s.y0 + 60}H1940V1100H-20Z" fill="#7DAA5D"/>'
    def level(s, ft, col=HOT, a=0, b=27.144, dash=True, w=9): return f'<path d="M{s.x(a)} {s.y(ft)}H{s.x(b)}" stroke="#fff" stroke-width="{w + 7}"/><path d="M{s.x(a)} {s.y(ft)}H{s.x(b)}" stroke="{col}" stroke-width="{w}" {"stroke-dasharray=" + chr(34) + "30 20" + chr(34) if dash else ""}/>'
def signpost(x, y, name, w=None, col=BLU): w = w or len(name) * 25 + 50; return f'<rect x="{x - 5}" y="{y - 60}" width="10" height="66" fill="#7A5A3A"/><rect x="{x - w / 2}" y="{y - 116}" width="{w}" height="62" rx="10" fill="{col}" stroke="#fff" stroke-width="5"/>' + txt(x, y - 72, name, 38, '#fff')


# ---------------------------------------------------------------- the instrument and paper cards
def rose(box, t=.05, **kw): return card('rose', box, t, size=box[2] - 30, **kw)
def hd(*keys): return [{'t': q[0], 'hdg': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in keys]
def ray(t, brg, tone=None, text=None, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'brg': brg, **({'tone': tone} if tone else {}), **({'text': text} if text else {}), **kw}
def rarc(t, a, b, text=None, r=250, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'a': a, 'b': b, 'r': r, **({'text': text} if text else {}), **kw}
def wet(box, t=.05, *keys, **kw): return card('wet', box, t, size=box[2] - 30, keys=hd(*keys), **kw)
def cdi(box, t=.05, **kw): return card('cdi', box, t, size=box[2] - 40, **kw)
def hot9(t, k, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, None], 'k': k, **kw}
def ladder(box, rows, t=.05, fs=48, **kw): return card('lad', box, t, fs=fs, rows=rows, **kw)
def R9(k, name, v, t, **kw): return {'k': k, 'name': name, 'v': v, 't': t, **kw}
def O9(name, v, t, **kw): return {'op': True, 'name': name, 'v': v, 't': t, **kw}
def nlog(box, head, rows, w, t=.05, fs=46, **kw): return card('nlog', box, t, fs=fs, head=head, rows=rows, w=w, **kw)
def c9(t, v, **kw): return {'t': t, 'v': v, **kw}
def wheel(box, t=.05, **kw): return card('wheel', box, t, size=box[2] - 20, **kw)
def wside(box, t=.05, **kw): return card('wside', box, t, size=box[2] - 20, **kw)
def watch(box, *keys, t=.05, **kw): return card('watch', box, t, size=box[2] - 60, keys=[{'t': q[0], 's': q[1]} for q in keys], **kw)
def gps(box, *keys, t=.05, h=None, ok=True, **kw): return card('gps', box, t, size=box[2], **({'h': h} if h else {}), ok=ok, keys=[{'t': q[0], 'x': q[1], 'y': q[2], 'trk': q[3], 'gs': q[4] if len(q) > 4 else 90} for q in keys], **kw)
def gpsbox(box, *keys, t=.05, h=None, notes=(), **kw):
    """the big colored moving map. keys (t, x, y, true track, groundspeed); notes [(time, 'WORDS'), ...]; line: when the line appears; hl [(time, 'GS'), ...]; off: when it goes dark"""
    kw['hl'] = [{'t': list(q[0]) if isinstance(q[0], (list, tuple)) else [q[0], None], 'k': q[1]} for q in kw.get('hl', ())]
    return card('gpsbox', box, t, size=box[2], **({'h': h} if h else {}), notes=[{'t': list(q[0]) if isinstance(q[0], (list, tuple)) else [q[0], None], 'text': q[1]} for q in notes], keys=[{'t': q[0], 'x': q[1], 'y': q[2], 'trk': q[3], 'gs': q[4] if len(q) > 4 else 90} for q in keys], **kw)
def three(t0, items, x=960, y=150, dy=118, fs=62, end='@end', first=1):
    """a numbered list that grows while it is said: [(time, text), ...]"""
    return [lab([t, end], f'{i + first}  {s}', x=x, y=y + dy * i, fs=fs, kind='big') for i, (t, s) in enumerate(items)]
