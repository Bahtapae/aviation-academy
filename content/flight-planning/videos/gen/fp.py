"""Section 11 (Plan a Complete Flight), the steps Weather (3), Performance (6), Airports, NOTAMs and airspace (9), File and fly (10).
Helpers on top of Section 10's jd.py; new: photo() and form() (walkaround/src/plan/demo/fpcards.js).
Every number of the practice flight comes from planning/data/scenarios/practice-tqe-sux.json and the site's own calculation code
(charts.mjs -> charts.json), so a video shows exactly what the student works out in Study. check_fp.py compares them."""
import json, os, sys
HEREF = os.path.dirname(os.path.abspath(__file__)); REPOF = os.path.abspath(os.path.join(HEREF, '../../../..'))
for d in ('content/airports/videos/gen', 'content/judgment/videos/gen'): sys.path.insert(0, os.path.join(REPOF, d))
from pf import *  # noqa: E402,F401,F403
from pf import JD, _V, card  # noqa: E402
FROOT = os.path.join(REPOF, 'content/flight-planning/videos'); TRAINM = 'Training only. FAA practice chart, not current'
TRAINF = 'Training only. Made-up reports and times'
FVER = ['The practice flight, its weather, NOTAMs, TFR, times and people are made up for training. The airplane of the performance numbers is the sample airplane of the FAA testing supplement, not the Cessna in the pictures.',
        'Written from FAA texts read in December 2026 (see the sources of each line). A flight instructor should check these scripts.']
SCN = json.load(open(os.path.join(REPOF, 'planning/data/scenarios/practice-tqe-sux.json'))); CHT = json.load(open(os.path.join(HEREF, 'charts.json')))
TYPES11 = ['Why it matters', 'Key terms', 'How it works', 'Watch it done', 'Mistakes and recap']


class FP(JD):
    def __init__(self, path, module, n, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(FROOT, path), f'fp-{module:02d}-v{n}', module, n, TYPES11[n - 1], title, (module + n) % 5 if music is None else music, poster, FVER + (verify or []))
        self.talks = {}
        self.V.update(endcard='Plan a Complete Flight', enddemo='wend', course='planning', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from our own 3D people, land, airport and Cessna (no AI footage), and from the FAA chart, graphs and form of the practice flight. '
                              'The voices are computer voices (Kokoro).')
    def sh(self, kind, chapter, about, cfg, lines, **kw):
        ty = {c['type'] for c in cfg.get('cards', [])}
        if 'photo' in ty: cfg.setdefault('train', TRAINM)
        elif cfg.get('flat'): cfg.setdefault('train', TRAINF)
        return super().sh(kind, chapter, about, cfg, lines, **kw)


# ---------------------------------------------------------------- the FAA practice chart (Figure 78), its own pixels: 1942 x 2591, 37.87 to a mile
PXNM = 37.87
TQE, SUX, DEC, LAK, SGB, LRJ, PEN, MEY, GRA = (1213, 2398), (845, 934), (1075, 1847), (1009, 1237), (871, 1036), (1158, 88), (270, 1576), (1854, 1472), (669, 615)
def on(k):
    """a point of the course line, k = 0 at Tekamah, 1 at Sioux City"""
    return round(TQE[0] + (SUX[0] - TQE[0]) * k, 1), round(TQE[1] + (SUX[1] - TQE[1]) * k, 1)
ROT = -14.1                                                     # the course on the chart
def photo(src, iw, ih, box, h, marks=(), views=None, t=.05, **kw):
    return card('photo', list(box), t, src='../img/' + src, iw=iw, ih=ih, h=h, marks=list(marks), **({'views': views} if views else {}), **kw)
def vw(t, cx, cy, w, h=1080, W=1920, d=1.2): return {'t': t, 'x': round(cx - w / 2, 1), 'y': round(cy - w * h / W / 2, 1), 'w': w, 'd': d}
TABLE = '<path fill-rule="evenodd" fill="#BFE1F4" d="M-9000-9000H12000V12000H-9000ZM0 0V2591H1942V0Z"/><rect x="-26" y="-26" width="1994" height="2643" fill="none" stroke="#14324A" stroke-opacity=".10" stroke-width="30"/><rect x="-9" y="-9" width="1960" height="2609" fill="none" stroke="#fff" stroke-width="18"/>'
def chart78(marks=(), views=None, box=(0, 0, 1920), h=1080, **kw):
    kw.setdefault('still', True); kw.setdefault('cls', 'bare' if box[0] <= 0 else '')
    if box[0] <= 0: marks = [sv([-1, None], TABLE), *marks]   # full screen: the chart lies on a light blue table, not on white
    return photo('fig78-full.jpg', 1942, 2591, box, h, marks, views or [vw(0, 1029, 1666, 3100, h, box[2])], **kw)
def tt(t): return list(t) if isinstance(t, (list, tuple)) else [t, None]
def ln(t, *pts, c='#FF5E1A', w=14, dur=1.2, **kw): return {'t': tt(t), 'line': [list(p) for p in pts], 'color': c, 'w': w, 'dur': dur, **kw}
def sv(t, svg): return {'t': tt(t), 'svg': svg}
def pln(t, *keys, s=1.3, **kw): return {'t': tt(t), 'plane': [{'t': k[0], 'x': k[1], 'y': k[2], 'rot': k[3]} for k in keys], 's2': s, **kw}
def dot(p, r=30, c='#FF5E1A'): return f'<circle cx="{p[0]}" cy="{p[1]}" r="{r}" fill="none" stroke="#fff" stroke-width="{r * .62:.0f}"/><circle cx="{p[0]}" cy="{p[1]}" r="{r}" fill="none" stroke="{c}" stroke-width="{r * .36:.0f}"/>'
def tagm(p, s, size=56, dx=0, dy=0, c='#14181B', bg='#fff'):
    w = len(s) * size * .56 + size * .9; x, y = p[0] + dx, p[1] + dy
    return f'<rect x="{x - w / 2:.0f}" y="{y - size * .78:.0f}" width="{w:.0f}" height="{size * 1.42:.0f}" rx="{size * .2:.0f}" fill="{bg}" stroke="#14181B" stroke-width="{size * .06:.1f}"/><text x="{x}" y="{y + size * .3:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{c}">{s}</text>'
def disc(p, nm, c, o=.28, w=9, dash=''): return f'<circle cx="{p[0]}" cy="{p[1]}" r="{nm * PXNM:.0f}" fill="{c}" fill-opacity="{o}" stroke="{c}" stroke-width="{w}" {f"stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""}/>'
def zone(pts, c, o=.3): return f'<path d="M{"L".join(f"{x} {y}" for x, y in pts)}Z" fill="{c}" fill-opacity="{o}" stroke="{c}" stroke-width="10"/>'
ROUTE = [TQE, SUX]


# ---------------------------------------------------------------- real report text, group by group
def grp(code): return [[f'g{i}', s] for i, s in enumerate(code.split())]
def say(t, k, head=None, body=None, **kw): return {'t': t, 'k': k if isinstance(k, list) else [k], **({'head': head} if head else {}), **({'body': body} if body else {}), **kw}
def report(code, says, y=620, fs=56, box=None, t=.1, keys=None, **kw):
    """one report on one line. keys: names for its words, in order"""
    w = code.split(); k = keys or [f'g{i}' for i in range(len(w))]; assert len(k) == len(w), (len(k), w)
    return card('metar', list(box or [80, y, 1760]), t, fs=fs, rep=[[a, b.replace('_', ' ')] for a, b in zip(k, w)], say=says, **kw)
def reports(rows, says, box=(80, 200, 1760), fs=56, t=.1, **kw): return card('lines', list(box), t, fs=fs, rows=[[[k, s] for k, s in r] for r in rows], say=says, **kw)
def METAR(st): return next(m['raw'] for m in SCN['weather']['metars'] if m['station'] == st)


# ---------------------------------------------------------------- drawings
def calc(box, lines, t=.05, fs=58, **kw): return card('calc', list(box), t, fs=fs, lines=[[list(p) for p in l] for l in lines], **kw)
def form(box, rows, t=.05, fs=46, **kw): return card('form', list(box), t, fs=fs, rows=rows, **kw)
def fi(no, name, v, t, w=1, hot=None): return {'no': no, 'name': name, 'v': v, 't': t, 'w': w, **({'hot': hot} if hot else {})}
def rwyd(x, y, L, W, brg, a, b, col='#5E666B', num=True, closed=False):
    """a runway from above, a the number at its near (bottom) end, turned to brg"""
    n = f'<text x="0" y="{L / 2 - 26}" text-anchor="middle" style="font:850 {W * .62:.0f}px Archivo;fill:#fff">{a}</text><text x="0" y="{-L / 2 + 26}" text-anchor="middle" transform="rotate(180 0 {-L / 2 + 26})" style="font:850 {W * .62:.0f}px Archivo;fill:#fff">{b}</text>' if num else ''
    X = lambda yy: f'<path d="M{-W * .42:.0f} {yy - W * .42:.0f}L{W * .42:.0f} {yy + W * .42:.0f}M{W * .42:.0f} {yy - W * .42:.0f}L{-W * .42:.0f} {yy + W * .42:.0f}" stroke="#FFC91F" stroke-width="{W * .2:.0f}"/>'
    return f'<g transform="translate({x} {y}) rotate({brg})"><rect x="{-W / 2}" y="{-L / 2}" width="{W}" height="{L}" rx="5" fill="{col}" stroke="#fff" stroke-width="7"/><path d="M0 {L / 2 - 90}V{-L / 2 + 90}" stroke="#fff" stroke-width="6" stroke-dasharray="34 26"/>{n}{(X(L / 2 - 120) + X(-L / 2 + 120)) if closed else ""}</g>'
def windarr(x, y, frm, L=230, c='#1565A8', w=24):
    """an arrow that blows from the bearing frm to the point (x, y)"""
    p = pol(x, y, frm, L); return arr(p[0], p[1], x, y, c, w)
def fig40(which, marks, box, h, views=None, **kw):
    f, _ = ('fig40.jpg', 0) if which == 'takeoff' else ('fig37.jpg', 0); return photo(f, 634, 379, box, h, marks, views or [{'t': 0, 'x': 84, 'y': 124, 'w': 634}], ix=84, iy=124, **kw)
def cpath(which):
    """the reading on the FAA graph, part by part: temperature, weight, wind, obstacle"""
    P = CHT[which]['pts']; T, W_, K_, O_ = ([[u, v] for s, u, v in P if s == q] for q in 'TWKO'); return T, [T[-1], *W_], [W_[-1], *K_], [K_[-1], *O_]
def fig8(marks, box, h, views=None, **kw): return photo('fig8.jpg', 508, 480, box, h, marks, views or [{'t': 0, 'x': 44, 'y': 52, 'w': 508}], ix=44, iy=52, **kw)
GREYSKY = lambda a, b, dk=.35: dict(ceil=dict(ft=[a, b], along=[[0, -9], [-14, -3]], dk=dk, o=.95))
def J_(pose='yoke', mood='calm', **kw): return seat('jordan', 'L', pose, mood, **kw)      # "you", the pilot of the practice flight
def MR(pose='ride', mood='calm', **kw): return seat('maya', 'R', pose, mood, **kw)       # Maya, your friend, at the right
