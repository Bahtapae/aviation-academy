"""Section 10 (Pilot judgment and risk) video helpers. Every picture comes from the site's own models (demo 'rxf'):
  ramp, room, studio, cabin, outside   people, things and the painted Cessna (world 'stage': walkaround/src/plan/demo/jdstage.js,
                jdfolk.js, jdthings.js, jdactors.js). Places are metres: x to the right, y away from the camera, z up; face 180 = to the camera
  final         one runway and its fields, flown down to, or a field to land in (jdfinal.js). y runs along the runway
  nav           Section 9's land with storms, low clouds, dusk and night (nvworld.js, jdwx.js)
  cards         risk matrix, gauge, check words, my numbers, messages, chain, choices, fuel bar, flight line (jdcards.js)
Words, radio calls: rx.py (Section 7); quiz, drawings: air.py and nav.py (Sections 8, 9). S('a1', 'words') is the moment the voice
starts to say those words, E(...) the moment it has said them. v.say(...) is a line one of the people says themselves."""
import math, os, re, sys
HERE10 = os.path.dirname(os.path.abspath(__file__)); REPO10 = os.path.abspath(os.path.join(HERE10, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO10, 'content/navigation/videos/gen'))
import nav as N9  # noqa: E402
from nav import *  # noqa: E402,F401,F403
from nav import NAV, _V, cam, card, word, mk, html, sprite, mv, lab, txt, arr, arc, at_, quiz, turn, flat, snd, beep, sideplane, top, nav, fly, stay, seat9, CHASE9, SIDE9, REAL, HOT, BLU, GRN, INK9, GOLD, RED  # noqa: E402,F401
from rx import RX, QUIET, CABIN, RAMPS, CRUISE, TAXI, dim, checks, ck, terms, term, spell  # noqa: E402,F401
from vb import Video  # noqa: E402

JROOT = os.path.join(REPO10, 'content/judgment/videos'); JEND = 'Pilot Judgment and Risk'
JVERIFY = ['The people, the airports, the weather reports and the flights in these videos are made up for training. The numbers of the pilots in the stories are examples: work out your own with a flight instructor.',
           'Engine gauge readings and airplane numbers in the pictures are examples. Use the handbook of the airplane you fly.',
           'Written from FAA sources read in December 2026. A flight instructor should check these scripts.']
# the people's own voices: Kokoro voice, speed, name in the captions
CAST = {'maya': ('af_nova', .92, 'Maya'), 'sam': ('am_puck', .95, 'Sam'), 'jordan': ('am_liam', .93, 'Jordan'), 'lee': ('bm_george', .90, 'Lee, the instructor'), 'rosa': ('af_kore', .92, 'Rosa, the mechanic'),
        'max': ('am_fenrir', .95, 'Max'), 'doc': ('bf_emma', .92, 'The doctor'), 'ana': ('af_sarah', .94, 'Ana'), 'kid': ('af_aoede', 1.0, 'Leo')}


class JD(NAV):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        _V.__init__(self, os.path.join(JROOT, path), f'jd-{module}-v{n}', module, n, type, title, (module + n) % 5 if music is None else music, poster, JVERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=JEND, enddemo='wend', course='judgment', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D people, rooms, land and Cessna (no AI footage). '
                              'In the pictures of the whole region heights are stretched 2 times, and some airplanes and clouds are drawn larger than life. The voices are computer voices (Kokoro).')

    def say(self, id, who, text, *cite, gap=None, wait=None, name=None, speed=None):
        """a line one of the people says: their own voice, their name in the captions. The mouth: talks(who's lines) in person()"""
        voice, sp, nm = CAST[who]; d = Video.line(self, id, spell(text), *cite, gap=gap); d.update(voice=voice, speed=speed or sp, who=name or nm)
        if wait: d['wait'] = wait
        return d
    def mouth(self, *ids): return [[f'@{i}', f'@{i}$-0.05'] for i in ids]
    def reply(self, box, g, h, text): return turn(box, self.E(g, '$', .1), self.S(h, None, -.1), text=text)
    def ask(self, q, a, items, right, pid='maya', head=None, cites=(), bg='warm', gid='g1', hid='h1', wait=2.2, mood=('think', 'happy'), pose=('chin', 'thumbs'), text='Your turn', about=None, folk=(), things=(), box=(850, 190, 980), fs=46, sfx=None, face=172, cards=(), marks=None):
        """the question at the end: somebody thinks at the left, the choices appear at the right as they are said, a ring counts down, then the answer.
        items: [(words of the question at which it appears, text[, small text])]"""
        g = self.n(gid, q, wait=wait); h = self.n(hid, a, *cites); S, E = self.S, self.E; end = len(items)
        c = studio([who(pid, (0, 0), face, pose[0], mood[0], keys=[K(S(hid, None, .1), pose=pose[1], mood=mood[1], look='cam', d=.4)]), *folk], things, STUDL, bg,
                   cards=[opts(list(box), [(S(gid, i[0], -.1) if i[0] else .1, *i[1:]) for i in items], q=head, pick=(S(hid, None, .1), right), fs=fs), self.reply([box[0] + 60, 800, 640], gid, hid, text), *cards], **({'marks': marks} if marks else {}))
        return self.sh('LIST', 'Your turn', about or f'{pid.capitalize()} thinks about a question; the choices: ' + '; '.join(i[1] for i in items) + '. The answer: ' + items[right][1], c, [g, h], sfx=[*(sfx or QUIET), beep(E(gid, '$', .1))])


# ---------------------------------------------------------------- the stage
PLANE = {'at': [0, 0], 'hdg': 235, 'props': {}}
_src = lambda f: open(os.path.join(REPO10, 'walkaround/src/plan/demo', f)).read()
def _names(f, head, pat):
    t = _src(f); i = t.index(head); return set(re.findall(pat, t[i + len(head):t.index('\n};', i)]))
POSES, MOODS = _names('jdfolk.js', 'export const POSES = {', r'(?:^|[,\s{])([a-z]+):\s*\{'), _names('jdfolk.js', 'export const MOODS = {', r'([a-z]+):\s*\{')
KINDS = set(re.findall(r'\n  ([a-z]+)\(', _src('jdthings.js')))
def okname(q):
    """stops at a pose, mood or thing that jdfolk.js and jdthings.js do not know"""
    for w in [q, *q.get('keys', [])]:
        for x in str(w.get('pose') or 'stand').split('+'): assert x in POSES, f'no pose {x}'
        assert (w.get('mood') or 'calm') in MOODS, f'no mood {w["mood"]}'
        for h in (w.get('hold') or {}).values(): assert not h or (h['kind'] if isinstance(h, dict) else h) in KINDS, f'no thing {h}'
    assert q.get('kind', 'mug') in KINDS, f'no thing {q["kind"]}'; bad = {'scale', 'on'} & set(q); assert not bad, f'{bad}: write s, t'; return q
def who(id, at=(0, 0, 0), face=180, pose='stand', mood='calm', **kw): return okname({'id': id, 'at': [*at, 0][:3], 'face': face, 'pose': pose, 'mood': mood, **{k: v for k, v in kw.items() if v is not None}})
def seat(id, s='L', pose=None, mood='calm', **kw): return okname({'id': id, 'seat': s, 'pose': pose or {'L': 'yoke', 'R': 'ride'}.get(s, 'ride'), 'mood': mood, 'wear': kw.pop('wear', ['headset']), **{k: v for k, v in kw.items() if v is not None}})
def K(t, **kw): return {'t': t, **kw}
def thing(kind, at=(0, 0, 0), face=180, **kw): return okname({'kind': kind, 'at': [*at, 0][:3], 'face': face, **{k: v for k, v in kw.items() if v is not None}})
def stage(set_, cam_, **kw): return {'world': 'stage', 'set': set_, 'cam': dict(cam_), **{k: v for k, v in kw.items() if v is not None}}
RAMP2 = cam((-7, -9, 1.7), (.4, 0, 1.15), 46)                 # the nose of the Cessna in the middle, people in front of it (keep them away from the propeller)
RAMPL = cam((-7.6, -9.6, 1.7), (1.9, -.3, 1.15), 46)           # the same, people at the left: room for words at the right
R1 = cam((-8.5, -1.5, 1.7), (.4, 1.9, 1.2), 46)               # from the right side of the nose: a person at (-2.4, 1.9) is at the left, the nose at the right
R2 = cam((3.2, -10, 1.6), (1.4, 0, 1.3), 46)                  # the whole airplane from its left side: a person at (1.2, -3.2) in the middle
R3 = cam((-3.2, -9.2, 2.2), (1.9, .4, 1.1), 46)               # nose at the left: a person at (1.6, -2.2) right of the middle
R4 = cam((8.2, -7.8, 1.7), (2.2, .8, 1.2), 46)                # the tail at the right: a person at (3.6, -2.2)
R5 = cam((-9.5, -4.5, 1.6), (-.6, 1.6, 1.25), 46)             # head on: a person at (-4.6, 1.2) at the left
R6 = cam((-4.2, -11, 2.6), (1.5, 1.5, 1.2), 58)               # the whole ramp: people at (-3.6, -4.2) at the left
CHASEH = {'follow': 'you', 'p': [-.011, -.033, 14], 't': [.004, .06, -4], 'hfov': 52, 'turn': True}   # nav: behind a real-size Cessna, with the horizon
def ramp(folk=(), things=(), cam_=RAMP2, plane=PLANE, **kw): return stage('ramp', cam_, folk=list(folk), things=list(things), plane=plane, **kw)
ROOMC = cam((.2, -5.2, 1.55), (0, .4, 1.05), 46)
def room(style, folk=(), things=(), cam_=ROOMC, r=None, **kw): return stage('room', cam_, room={'style': style, **(r or {})}, folk=list(folk), things=list(things), **kw)
STUD = cam((0, -3.4, 1.5), (0, 0, 1.25), 38)
STUDL = cam((0, -3.9, 1.45), (.78, 0, 1.12), 44)               # the person at the left, a card at the right
STUDR = cam((0, -3.9, 1.45), (-.78, 0, 1.12), 44)              # the person at the right
BGS = {'sky': ['#a9d6f3', '#e8f4fb', '#d3e7f2'], 'warm': ['#ffdcae', '#fff3e2', '#f6e2c6'], 'mint': ['#b4e2cd', '#eefaf4', '#d6eee2'], 'rose': ['#f6c5bd', '#fdefeb', '#f4d9d3'], 'dusk': ['#8fa3d4', '#dfe5f5', '#c6cfe6']}
def studio(folk=(), things=(), cam_=STUD, bg='sky', **kw): return stage('studio', cam_, bg=BGS[bg], folk=list(folk), things=list(things), **kw)
def P_(p, t, hfov, **kw): return {'plane': True, 'p': list(p), 't': list(t), 'hfov': hfov, **kw}
FRONT = P_((1.50, 0, 1.62), (3.2, 0, 1.64), 66, near=.55)     # both faces from the front
FRONTL = P_((1.50, .06, 1.62), (3.2, .26, 1.64), 66, near=.55)   # the same, turned: the pilot in the middle, room for words at the left
PILOTC = P_((1.78, -.02, 1.60), (2.75, -.30, 1.66), 54, near=.3)     # the pilot alone
PASSC = P_((1.78, .02, 1.60), (2.75, .30, 1.66), 54, near=.3)        # the passenger alone
TABC = P_((2.75, .25, 1.95), (2.30, -.35, 1.38), 74, near=.05)     # over the shoulder of the pilot: what is in the hands, and the panel
WINDOW = P_((1.95, -2.1, 1.72), (2.55, 0, 1.56), 44)          # through the pilot's window
BEHIND = P_((3.30, -.01, 1.87), (1, 0, 1.58), 76)           # over their shoulders, out of the windshield
SEATC = P_((2.42, -.28, 1.80), (0, -.24, 1.79), 56)          # what the pilot sees
SEATL = P_((2.42, -.28, 1.80), (1.0, -1.7, 1.70), 60)         # out of the pilot's side window
FLYP = P_((-2, -6, 3.4), (3.2, 0, 1.4), 50)                 # beside the airplane, in flight
def cabin(folk, cam_=FRONT, plane=None, **kw): return stage('air', cam_, plane={'at': [0, 0], 'hdg': 300, 'props': {}, 'spin': True, **(plane or {})}, folk=list(folk), **kw)
def inp(x, y, z, hdg=300):
    """a point inside the airplane (x back, y right, z up) as a place of the shot, for look=; 300 is the heading of cabin()"""
    a = math.radians(hdg); return [round(-x * math.sin(a) + y * math.cos(a), 3), round(-x * math.cos(a) - y * math.sin(a), 3), z]
def parked(folk, cam_=FRONT, **kw):
    fix = lambda q: {**q, 'look': inp(*q['look'], PLANE['hdg'])} if isinstance(q.get('look'), (list, tuple)) else q
    return stage('ramp', cam_, plane=PLANE, folk=[{**fix(q), **({'keys': [fix(k) for k in q['keys']]} if q.get('keys') else {})} for q in folk], **kw)      # in the same seats, on the ground: the ramp is behind the windows
def cell(az, el=0, w=40, n='cell/050', **kw): return {'id': n, 'az': az, 'el': el, 'w': w, **kw}
M_, S_ = (lambda pose=None, mood='calm', **kw: seat('maya', 'L', pose, mood, **kw)), (lambda pose=None, mood='calm', **kw: seat('sam', 'R', pose, mood, **kw))


# ---------------------------------------------------------------- one runway (jdfinal.js)
HOME = {'rwy': {'w': 45.7, 'len': 1830, 'no': '27', 'far': '9'}, 'papi': True, 'apt': 'big'}              # the home field: 150 by 6,000 feet
CEDARF = {'rwy': {'w': 18.3, 'len': 1070, 'no': '9', 'far': '27'}, 'papi': True, 'apt': 'small', 'seed': 8}   # Cedar Flats in this section's story: 60 feet wide
def way(*keys, **kw):
    """the airplane's way: (t, x, y, height, {hdg, pitch, bank}) in metres"""
    return {'at': [0, 0], 'spin': True, 'hdg': 0, 'props': {}, **kw, 'track': [{'t': q[0], 'at': [q[1], q[2]], 'up': q[3], **(q[4] if len(q) > 4 else {})} for q in keys]}
def glide(d0, d1, t1='@end', ang=3.0, t0=0, aim=305, x=0, pitch=1.0, hdg=0, **kw):
    """straight down the final approach: d metres before the aiming point"""
    h = lambda d: round(max(0, d * math.tan(math.radians(ang))), 2); return way((t0, x, aim - d0, h(d0), {'pitch': pitch, 'hdg': hdg}), (t1, x, aim - d1, h(d1), {'pitch': pitch, 'hdg': hdg}), **kw)
def final(cam_, plane, ground=HOME, **kw): return stage('final', cam_, plane=plane, ground=ground, **kw)
CHASE = {'follow': True, 'p': [-7, -19, 5.5], 't': [1.5, 12, -.5], 'hfov': 50, 'turn': True}
def FOL(p, t=(0, 0, 0), hfov=50, **kw): return {'follow': True, 'p': list(p), 't': list(t), 'hfov': hfov, **kw}
def ft(m): return m * 3.28084
def mt(f): return round(f / 3.28084, 2)


# ---------------------------------------------------------------- the cards of this section
def matrix(box, t=.05, **kw):
    kw['dots'] = [{'t': list(d[0]) if isinstance(d[0], (list, tuple)) else [d[0], None], 'r': d[1], 'c': d[2], 'text': d[3], **({'to': [{'t': q[0], 'r': q[1], 'c': q[2]} for q in d[4]]} if len(d) > 4 else {})} for d in kw.get('dots', ())]
    kw['hot'] = [{'t': list(d[0]) if isinstance(d[0], (list, tuple)) else [d[0], None], **d[1]} for d in kw.get('hot', ())]
    return card('matrix', box, t, size=box[2], **kw)
def risk(box, *keys, t=.05, label='Risk', **kw): return card('risk', box, t, size=box[2], label=label, keys=[{'t': q[0], 'v': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in keys], **kw)
def letters(box, rows, t=.05, fs=44, **kw): return card('letters', box, t, fs=fs, rows=rows, **kw)
def L(k, name, t, q=None, **kw): return {'k': k, 'name': name, 't': t, **({'q': q} if q else {}), **kw}
def mins(box, rows, t=.05, fs=54, **kw): return card('mins', box, t, fs=fs, rows=rows, **kw)
def phone(box, who_, msgs, sub=None, t=.05, fs=42, **kw): return card('phone', box, t, fs=fs, who=who_, sub=sub, msgs=[{'t': q[0], 'text': q[1], **({'me': 1} if len(q) > 2 else {})} for q in msgs], **kw)
def chain(links, cut=None, box=(120, 130, 1680), t=.05, **kw): return card('chain', list(box), t, w=box[2], links=[{'t': q[0], 'text': q[1]} for q in links], **({'cut': {'t': cut[0], 'i': cut[1]}} if cut else {}), **kw)
def opts(box, items, q=None, pick=None, t=.05, fs=46, **kw): return card('opts', box, t, fs=fs, opts=[{'t': i[0], 'text': i[1], **({'sub': i[2]} if len(i) > 2 else {})} for i in items], **({'q': q} if q else {}), **({'pick': {'t': pick[0], 'i': pick[1]}} if pick else {}), **kw)
def fuelbar(box, total, *keys, parts=(), t=.05, **kw): return card('tankbar', box, t, w=box[2], total=total, keys=[{'t': q[0], 'v': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in keys], parts=[{'t': list(p[0]) if isinstance(p[0], (list, tuple)) else [p[0], None], 'a': p[1], 'b': p[2], 'text': p[3], 'tone': p[4], **(p[5] if len(p) > 5 else {})} for p in parts], **kw)
def flightline(pts, keys=None, box=(140, 400, 1640), t=.05, **kw): return card('line', list(box), t, w=box[2], pts=[{'t': q[0], 'x': q[1], 'text': q[2], **(q[3] if len(q) > 3 else {})} for q in pts], **({'keys': [{'t': q[0], 'x': q[1]} for q in keys]} if keys else {}), **kw)
def dial(box, name, unit, lo, hi, *keys, arcs=(), ticks=(), t=.05, **kw): return card('dial', box, t, size=box[2], min=lo, max=hi, name=name, unit=unit, arcs=[{'a': a[0], 'b': a[1], 'c': a[2]} for a in arcs], ticks=list(ticks), keys=[{'t': q[0], 'v': q[1], **({'d': q[2]} if len(q) > 2 else {})} for q in keys], **kw)
def cheese(slices, line=None, go=None, block=None, box=(110, 170, 1700), t=.05, **kw): return card('cheese', list(box), t, w=box[2], slices=[{'t': q[0], 'text': q[1]} for q in slices], **({'line': line} if line else {}), **({'go': go} if go else {}), **({'block': {'t': block[0], 'i': block[1]}} if block else {}), **kw)
def oilt(box, *keys, **kw): return dial(box, 'OIL TEMP', '°F', 75, 260, *keys, arcs=[(100, 245, '#3FA45B'), (245, 252, '#D8352A')], ticks=(100, 150, 200, 245), **kw)
IMSAFE = [('I', 'Illness'), ('M', 'Medication'), ('S', 'Stress'), ('A', 'Alcohol'), ('F', 'Fatigue'), ('E', 'Emotion')]
PAVE = [('P', 'Pilot'), ('A', 'Aircraft'), ('V', 'enVironment'), ('E', 'External pressures')]
GO, STOP, ASK = 'big ok', 'big hot', 'big'
def bub(t, person, text, **kw): return word(t, text, person, **kw)
CAB, ENGS = [snd('cabin', -22)], [snd('cruise', -22)]
def rows(items, x=960, y=150, dy=118, fs=60, end='@end', hots=()):
    """lines that appear one under the other as they are said: [(time, text), ...]"""
    return [big([t, end], s, x=x, y=y + dy * i, fs=fs, hot=i in hots) for i, (t, s) in enumerate(items)]
def big(t, text, y=140, x=960, fs=76, hot=False, **kw): return lab(t, text, y=y, x=x, fs=fs, kind='big hot' if hot else 'big', **kw)
def hot(t, text, y=140, x=960, fs=80, **kw): return big(t, text, y, x, fs, True, **kw)
def run(modules):
    """python3 jdN.py [1..5]"""
    for k in [int(a) for a in sys.argv[1:]] or range(1, len(modules) + 1): modules[k - 1]()
