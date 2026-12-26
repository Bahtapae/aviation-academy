"""Section 12 (Flying exercises) video helpers. The picture is Study's own: the same flights, flown by the same flight model, the same
land, Cessna and instruments (demo 'rxf', world 'fly': walkaround/src/plan/demo/flyworld.js, cards in flcards.js). Everything a card or
a number shows is read from the flight at that moment.
  fl('steepR', [(0, 'in-3'), (S('b1', 'bank'), 'steady'), ('@end', 'out')], V(0, 'chase'), V(t, 'side', glide=1.5), arrows=[AR(t, 'lift')])
        play: the shot's second -> the place in the flight (a mark of ../../../../walkaround/src/fly/flights.js, plus or minus seconds)
  pose(dict(bank=45), V(...), poses=[(t, dict(bank=60))])       the Cessna in the air without a flight
  pan, gau, hud, curve, hands                                     cards: instruments, numbers, a line on squared paper, hands and feet
Words, rooms, people, quiz: jd.py (Section 10); drawings: nav.py (Section 9). S('a1', 'words') is the moment the voice starts to say them."""
import os, sys
HERE12 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.abspath(os.path.join(HERE12, '../../../judgment/videos/gen')))
from jd import *  # noqa: E402,F401,F403
from jd import JD, _V, card, opts, turn, studio, who, STUDL, beep, QUIET, CRUISE  # noqa: E402,F401
MROOT = os.path.abspath(os.path.join(HERE12, '..')); AIRS, GLIDE = [snd('cruise', -24)], [snd('wind', -23)]  # noqa: F405
MEND = 'Flying Exercises'
MVERIFY = ['The flights are computed with this site\'s own flight model of a Cessna 172. The place is made up. Fly these exercises only with a flight instructor, and use the numbers of the handbook of the airplane you fly.',
           'Written from FAA sources read in December 2026. A flight instructor should check these scripts.']


class MN(JD):
    def __init__(self, part, n, type, title, music=None, poster=None, verify=None):
        self.part = part; path = f'{FOLD[part]}/v{n}'
        _V.__init__(self, os.path.join(MROOT, path), f'mn-{part}-v{n}', part, n, type, title, (part + n) % 5 if music is None else music, poster, MVERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=MEND, enddemo='wend', course='maneuvers', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D land and Cessna, flown by its own flight model: the same pictures as in the exercises '
                              '(no AI footage). Some flights are shown faster than in real life. The voices are computer voices (Kokoro).')

    def askf(self, q, a, items, right, scene, head=None, cites=(), gid='g1', hid='h1', wait=2.2, about=None, box=(1010, 170, 830), fs=44, sfx=None, text='Your turn'):
        """the question at the end, beside a picture of the flight (scene: fl(...) or pose(...), the airplane at the left: V(..., sx=.2))"""
        g = self.n(gid, q, wait=wait); h = self.n(hid, a, *cites); S, E = self.S, self.E
        sc = scene(S, E) if callable(scene) else scene
        sc['cards'] = [*sc.get('cards', []), opts(list(box), [(S(gid, i[0], -.1) if i[0] else .1, *i[1:]) for i in items], q=head, pick=(S(hid, None, .1), right), fs=fs), self.reply([box[0] + 40, 830, 640], gid, hid, text)]
        return self.sh('LIST', 'Your turn', about or 'A question about the flight; the choices: ' + '; '.join(i[1] for i in items) + '. The answer: ' + items[right][1], sc, [g, h], sfx=[*(sfx or AIRS), beep(E(gid, '$', .1))])


FOLD = {10: '10-basics', 11: '11-start', 12: '12-takeoff', 13: '13-pattern', 14: '14-landing', 15: '15-slow', 16: '16-spins', 17: '17-down',
        1: '01-steep', 2: '02-stalls', 3: '03-rectangle', 4: '04-circles', 5: '05-slip', 6: '06-short', 7: '07-soft', 8: '08-instruments', 9: '09-unusual'}
GROUND = {'slip': 'strip', 'highGlide': 'strip', 'highDive': 'strip', 'cross8': 'strip', 'crossDrift': 'strip', 'normalLand': 'strip', 'normalOff': 'strip', 'shortLand': 'short', 'shortOff': 'short', 'shortFlat': 'short', 'softLand': 'soft', 'softOff': 'soft', 'softSettle': 'soft'}
WINDW = {'rect': [270, 15], 'point': [180, 15], 'pointSame': [180, 15], 'sturn': [270, 15], 'slip': [270, 8], 'cross8': [270, 12], 'crossDrift': [270, 12]}
_t = lambda t: list(t) if isinstance(t, (list, tuple)) else [t, None]
def front():
    """the Cessna seen from the front, drawn in the colors of the 3D model; wing tips at x 420 and 1500, y 552; wheels at y 744"""
    L = 'stroke="#16202B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
    leg = lambda k: f'<path d="M{960 + k * 58} 640L{960 + k * 150} 694" stroke="#1D5FA8" stroke-width="13" stroke-linecap="round"/><path d="M{960 + k * 150} 676c-20 0 -25 18 -25 32s9 24 25 24s25 -10 25 -24s-5 -32 -25 -32z" fill="#1D5FA8" {L}/><rect x="{960 + k * 150 - 13}" y="716" width="26" height="28" rx="8" fill="#16202B"/>'
    tip = lambda k: f'<path d="M{960 + k * 540} 541q{k * 16} 12 {k * 2} 25L{960 + k * 478} 566L{960 + k * 478} 536Z" fill="#FF5E1A" {L}/><path d="M{960 + k * 478} 536L{960 + k * 452} 534L{960 + k * 452} 566L{960 + k * 478} 566Z" fill="#1D5FA8" {L}/>'
    return ('<g><path d="M953 420q7 -10 14 0l6 116h-26z" fill="#FF5E1A" ' + L + '/><path d="M742 604H1178" stroke="#16202B" stroke-width="15" stroke-linecap="round"/><path d="M746 604H1174" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M905 634L664 562M1015 634L1256 562" stroke="#16202B" stroke-width="14" stroke-linecap="round"/><path d="M905 634L664 562M1015 634L1256 562" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
            + leg(-1) + leg(1) +
            f'<path d="M898 552Q896 520 912 512H1008Q1024 520 1022 552Z" fill="#fff" {L}/>'
            f'<path d="M1500 541Q960 510 420 541L420 566Q960 552 1500 566Z" fill="#fff" {L}/>' + tip(-1) + tip(1) +
            f'<path d="M894 560H1026Q1040 596 1034 640Q1022 676 960 678Q898 676 886 640Q880 596 894 560Z" fill="#fff" {L}/><path d="M902 566H1018L1026 598H894Z" fill="#33526B" {L}/><path d="M960 566V598" stroke="#16202B" stroke-width="5"/>'
            f'<path d="M889 640Q960 656 1031 640Q1018 674 960 676Q902 674 889 640Z" fill="#1D5FA8"/><rect x="902" y="614" width="36" height="20" rx="9" fill="#16202B"/><rect x="982" y="614" width="36" height="20" rx="9" fill="#16202B"/>'
            f'<path d="M960 668V704" stroke="#1D5FA8" stroke-width="13"/><path d="M960 688c-15 0 -20 14 -20 26s7 18 20 18s20 -6 20 -18s-5 -26 -20 -26z" fill="#1D5FA8" {L}/><rect x="949" y="718" width="22" height="26" rx="7" fill="#16202B"/>'
            '<circle cx="960" cy="628" r="104" fill="#16202B" fill-opacity=".07"/><path d="M960 524q12 52 4 104q8 52 -4 104q-12 -52 -4 -104q-8 -52 4 -104z" fill="#4E5A63" fill-opacity=".55"/><circle cx="960" cy="628" r="16" fill="#FF5E1A" ' + L + '/></g>')


def sidec(x, y, s=1.0, rot=0):
    """the Cessna seen from the side, nose to the right, in the colors of the 3D model; rot turns the nose up (degrees); center at x, y"""
    L = 'stroke="#16202B" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
    wheel = lambda x0, x1, y0, y1, r: f'<path d="M{x0} {y0}L{x1} {y1}" stroke="#1D5FA8" stroke-width="12" stroke-linecap="round"/><circle cx="{x1 + 3}" cy="{y1 + 10}" r="{r - 3}" fill="#16202B"/><path d="M{x1 - r * 1.5} {y1 + 2}q{r * .4} {-r} {r * 1.8} {-r * .8}q{r * 1.3} {r * .2} {r * 1.3} {r * .9}q{-r * .2} {r * .6} {-r * 1.5} {r * .6}h{-r * .8}q{-r * .8} 0 {-r * .8} {-r * .7}z" fill="#1D5FA8" {L}/>'
    return (f'<g transform="translate({x} {y}) rotate({-rot}) scale({s})"><path d="M-204 -14L-232 -106H-190L-132 -32Z" fill="#fff" {L}/><path d="M-222 -74L-232 -106H-190L-167 -74Z" fill="#FF5E1A" {L}/>' + wheel(150, 156, 22, 58, 15) + wheel(12, -2, 30, 62, 18) +
            f'<path d="M-212 -18C-130 -34 -76 -44 -46 -54L-16 -86H54C74 -76 88 -56 98 -42L170 -32C192 -26 196 12 170 22L84 36H-30C-110 26 -172 8 -212 0Z" fill="#fff" {L}/><path d="M-206 0C-110 26 -60 30 -30 34H84L170 20C178 16 184 10 186 2C80 12 -80 12 -206 0Z" fill="#1D5FA8"/>'
            f'<path d="M-8 -76L-34 -46H16V-76ZM28 -76V-46H86C78 -60 68 -74 54 -76Z" fill="#33526B" {L}/><path d="M66 -88L34 18" stroke="#16202B" stroke-width="13" stroke-linecap="round"/><path d="M66 -88L34 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-46" y="-104" width="140" height="18" rx="9" fill="#fff" {L}/><rect x="-244" y="-26" width="74" height="13" rx="6.5" fill="#FF5E1A" {L}/><path d="M186 -26Q212 -8 186 10Z" fill="#FF5E1A" {L}/><ellipse cx="198" cy="-8" rx="9" ry="84" fill="#16202B" fill-opacity=".16"/></g>')


def V(t, mode='chase', **kw): return {'t': t, 'mode': mode, **kw}
def fl(name, play, *views, ground=None, wind=None, opt=None, **kw):
    play = play if isinstance(play, list) else [(0, play)]
    if name.startswith('ifr') and 'fog' not in kw: kw['fog'] = 1
    w = wind if wind is not None else ([WINDW[name][0], (opt or {}).get('wind', WINDW[name][1])] if name in WINDW else None)
    return {'world': 'fly', 'cam': {}, 'flight': name, **({'opt': opt} if opt else {}), 'ground': ground or GROUND.get(name, 'practice'), **({'wind': w} if w else {}), 'play': [[a, b] for a, b in play], 'views': list(views) or [V(0)], **{k: v for k, v in kw.items() if v is not None}}
def pose(p, *views, poses=(), ground='practice', **kw): return {'world': 'fly', 'cam': {}, 'pose': p, 'poses': [{'t': 0, **p}, *[{'t': q[0], **q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in poses]], 'ground': ground, 'views': list(views) or [V(0)], **{k: v for k, v in kw.items() if v is not None}}
def AR(t, kind, L=6, **kw): return {'t': _t(t), 'kind': kind, 'L': L, **kw}
def WAY(t=0, **kw): return {'t': _t(t), 'live': True, 'ground': True, **kw}
def marks_(ms): return [{'t': _t(m[0]), 'k': m[1].split() if m[1] else None} for m in ms]
def pan(box, t=.05, mark=(), only=(), fail=(), **kw): return card('panel', list(box), t, mark=marks_(mark), only=marks_(only), fail=marks_(fail), **kw)
def gau(box, k, t=.05, ring=None, **kw): return card('gauge', list(box), t, k=k, **({'ring': ring} if ring else {}), **kw)
def hud(box, items, t=.05, hot=(), fs=52, cols=1, **kw): return card('hud', list(box), t, fs=fs, cols=cols, items=[i if isinstance(i, str) else {'k': i[0], **({'t': i[1]} if len(i) > 1 and i[1] is not None else {}), **({'name': i[2]} if len(i) > 2 else {})} for i in items], hot=[{'t': _t(q[0]), 'k': q[1]} for q in hot], **kw)
def curve(box, t=.05, **kw):
    """xt, yt: [(value, text), ...]"""
    for k in ('xt', 'yt'): kw[k] = [{'v': a, 's': b} for a, b in kw.get(k, ())]
    return card('curve', list(box), t, **kw)
def hands(box, rows, t=.05, fs=46, **kw): return card('keysq', list(box), t, fs=fs, rows=[{'k': r[0], 't': r[1], 'text': r[2], **({'now': r[3]} if len(r) > 3 else {})} for r in rows], **kw)
def wing(box, *keys, t=.05, **kw):
    """keys: (t, angle[, seconds]); live=True: the angle of the flight"""
    return card('wing', list(box), t, keys=[{'t': k[0], 'a': k[1], **({'d': k[2]} if len(k) > 2 else {})} for k in keys] or [{'t': 0, 'a': 0}], **kw)
def tag(t, text, p, dy=-46, **kw): return word(t, text, p, dy=dy, **kw)  # noqa: F405
def load(b): return 1 / math.cos(math.radians(b))  # noqa: F405


# ---------------------------------------------------------------- over the ground: the field with its line, the crossroads with its circle, the road
RC, RW_, RD_, ROFF, RR = (805, 512), 1585, 1000, 800, 420; RHW, RHD = RW_ / 2 + ROFF, RD_ / 2 + ROFF
def _rl():
    P = []
    for x, y, a in ((RC[0] + RHW - RR, RC[1] - RHD + RR, 180), (RC[0] + RHW - RR, RC[1] + RHD - RR, 90), (RC[0] - RHW + RR, RC[1] + RHD - RR, 0), (RC[0] - RHW + RR, RC[1] - RHD + RR, -90)):
        for i in range(13): b = math.radians(a - i * 7.5); P.append([round(x + math.sin(b) * RR, 1), round(y + math.cos(b) * RR, 1), 0])  # noqa: F405
    return P + [P[0]]
RLINE = _rl()
def RT(play, *views, crab=True, sx=0, h=3650, way=True, line=True, size=26, words=(), wind=15, **kw):
    """the field from above, as in Study: north up, the wind from the west (left)"""
    vs = list(views) or [V(0, 'top', c=list(RC), h=h, lean=16, sx=sx)]
    return fl('rect', play, *vs, opt={'wind': wind, 'crab': crab}, size=size, windy={'at': list(RC), 'span': 4600, 'up': 300, 'len': 170, 'w': 9, 'k': 5} if wind else None, lines=[{'t': 0, 'path': RLINE, 'w': 12, 'o': .75}] if line else None, ways=[WAY(0, w=26)] if way else None, words=[WINDR, *words] if wind else list(words), **kw)
WINDR = word([0, None], 'Wind', [RC[0] - RHW - 330, RC[1] - 120, 0], num='→', nt=0)  # noqa: F405
TOPR = lambda t=0, **kw: V(t, 'top', **{'c': list(RC), 'h': 3650, 'lean': 16, **kw})
CR = 450
def PT_(play, *views, name='point', sx=0, h=1650, c=(0, 0), way=True, ring=True, size=11, words=(), opt=None, **kw):
    """the crossroads from above: north up, the wind from the south (below)"""
    vs = list(views) or [V(0, 'top', c=list(c), h=h, lean=18, sx=sx)]
    return fl(name, play, *vs, opt=opt, size=size, windy={'at': list(c), 'span': 2300, 'up': 300, 'len': 110, 'w': 6, 'k': 5}, rings=[{'t': 0, 'c': [0, 0], 'r': CR, 'w': 7, 'o': .8}] if ring else None, ways=[WAY(0, w=12)] if way else None, words=[word([0, None], 'Wind', [-1050, -520, 0], num='↑', nt=0), *words], **kw)  # noqa: F405
TOPP_ = lambda t=0, **kw: V(t, 'top', **{'c': [0, 0], 'h': 1650, 'lean': 18, **kw})
def ST(play, *views, sx=0, h=2300, size=13, words=(), opt=None, **kw):
    """the straight road from above, north to the right: the wind from the west blows down the picture, across the road"""
    vs = list(views) or [V(0, 'top', c=[0, 480], h=h, lean=14, yaw=-90, sx=sx)]
    return fl('sturn', play, *vs, opt=opt, size=size, windy={'at': [0, 480], 'span': 3300, 'up': 300, 'len': 130, 'w': 7, 'k': 5}, lines=[{'t': 0, 'path': [[0, -1500, 0], [0, 2500, 0]], 'w': 16, 'o': .9}], ways=[WAY(0, w=15)], words=[word([0, None], 'Wind', [-900, -1050, 0], num='↓', nt=0), *words], **kw)  # noqa: F405
TOPS = lambda t=0, **kw: V(t, 'top', **{'c': [0, 480], 'h': 2300, 'lean': 14, 'yaw': -90, **kw})
def at3(t, text, x, y, dy=0, **kw): return word(t, text, [x, y, 0], dy=dy, **kw)  # noqa: F405
