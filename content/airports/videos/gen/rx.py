"""Section 7 (Airports and Radio Communication) video helpers: the radio, from zero. Shots are the demo 'rxf'
(walkaround/src/plan/demo/rxf.js): Section 7's own airports and Cessnas, rings from whoever talks, the words as they are
spoken, the radio, the frequencies as lanes, the conversation, the airport diagram.

    v = RX('01-radio/v1', 1, 1, 'Start here', 'Title')
    a1 = v.n('a1', 'What the narrator says.', 'aim-4-2-1')
    g1 = v.call('g1', 'gnd', [('you', 'Cessna One Seven Two Alpha Victor,'), ('hold', 'hold short of runway two seven.')])
    v.sh('SCENE', 'Chapter', 'what the shot shows', scene(RAMP), [a1, g1])      # calls in the lines become the shot's talk
    v.save()

v.S('a1', 'words') is the moment the voice starts to say those words; v.E('a1', 'words') the moment it has said them.
Radio lines have their own voices and sound like a radio (make.py, sfxlib.radio). wait: seconds of silence after a line for
the student to answer out loud (not stretched). Places are metres east, north, up from the field."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path[:0] = [os.path.join(REPO, 'content/performance/videos/gen'), os.path.join(REPO, 'content/flight/videos/gen')]
from wb import spell, item, board, push, card, show  # noqa: E402,F401
from vb import Video  # noqa: E402

ROOT = os.path.join(REPO, 'content/airports/videos'); END = 'Airports and Radio Communication'
snd = lambda n, g, d=-6, at=0, **k: {'name': n, 'at': at, 'gain_db': g, 'duck_db': d, **k}
RAMPS, CRUISE, QUIET, TAXI, CABIN = [snd('wind', -25)], [snd('cruise', -24)], [snd('wind', -30)], [snd('taxi', -25)], [snd('cabin', -26)]
def beep(at): return {'name': 'beep', 'at': at, 'gain_db': -14}
VERIFY = ['Aviationary Field (KXYZ), Cedar Flats (KXYW), their frequencies and every aircraft call sign in these videos are fictional. Never use these frequencies for a real flight: look them up in the Chart Supplement.',
          'The calls follow the examples in the Aeronautical Information Manual. Controllers and pilots word things in slightly different ways: a flight instructor should check these scripts.']

# who speaks: Kokoro voice, speed, how it sounds, the name in the captions. The same voices as Section 7's Study page, except
# you: Study's own voice for you is the narrator's here
VOICE = {'you': ('af_bella', .92, 'me', 'You'), 'gnd': ('am_michael', .90, 'atc', 'Ground'), 'twr': ('am_fenrir', .92, 'atc', 'Tower'), 'atis': ('af_sarah', .92, 'rec', 'ATIS'), 'awos': ('am_adam', .90, 'rec', 'AWOS'),
         'app': ('af_kore', .92, 'atc', 'Approach'), 'dep': ('af_kore', .92, 'atc', 'Departure'), 'ctr': ('am_onyx', .92, 'atc', 'Center'), 'fss': ('af_nova', .90, 'atc', 'Flight Service'), 'uni': ('am_echo', .92, 'air', 'UNICOM'),
         'oth': ('am_puck', .92, 'air', 'Cessna 127AV'), 'p1': ('af_aoede', .94, 'air', 'Skyhawk 486LM'), 'p2': ('am_eric', .92, 'air', 'Skylane 93KE'), 'p3': ('am_liam', .94, 'air', 'Cessna 55TG'), 'p4': ('bf_emma', .92, 'air', 'Another pilot')}
ME, OTH, SKY, LANE, CES = 'Cessna One Seven Two Alpha Victor', 'Cessna One Two Seven Alpha Victor', 'Skyhawk Four Eight Six Lima Mike', 'Skylane Niner Three Kilo Echo', 'Cessna Five Five Tango Golf'


class RX(Video):
    def __init__(self, path, module, n, type, title, music=None, poster=None, verify=None):
        super().__init__(os.path.join(ROOT, path), f'ap-{module}-v{n}', module, n, type, title, (n - 1) % 5 if music is None else music, poster, VERIFY + (verify or []))
        self.talks = {}
        self.V.update(endcard=END, enddemo='wend', course='airports', hold=1.6, crf=29, music_db=-1)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from Section 7\'s own 3D airports and Cessna (no AI footage). Rings show who is '
                              'transmitting; the speaker badges show who hears it. Airplanes are drawn larger than life where a shot says so. The voices '
                              'are computer voices (Kokoro), and the radio sound is made by content/flight-planning/videos/tools/sfxlib.py.')

    def n(self, id, text, *cite, gap=None, wait=None):
        d = super().line(id, spell(text), *cite, gap=gap)
        if wait: d['wait'] = wait
        return d

    def call(self, id, who, parts, *cite, gap=None, wait=None, speed=None, name=None, voice=None, sound=None, **kw):
        """one transmission. parts: a string, or [(key, words), ...]. kw go to the shot's talk entry (at, hear, hl, lane, strip, color, hold, reach)"""
        parts = [('x', parts)] if isinstance(parts, str) else parts; text = ' '.join(p[1] for p in parts); v, sp, kind, nm = VOICE[who]; kind = sound or kind
        d = super().line(id, text, *cite, gap=gap); d.update(voice=voice or v, speed=speed or sp, radio=kind, who=name or nm)
        if wait: d['wait'] = wait
        T = {'id': id, 'who': who, 't0': f'@{id}+0.08', 't1': f'@{id}$-0.15', 'env': f'@env:{id}', 'parts': []}; pre = ''
        for k, s in parts: T['parts'].append({'k': k, 's': re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', s), **({'t': f'@{id}>{pre}'} if pre else {})}); pre = (pre + ' ' + s).strip()
        if name or who in ('p1', 'p2', 'p3', 'p4'): T['name'] = name or nm
        T.update(kw); self.talks[id] = T; return d

    def E(self, id, upto='$', off=0): return super().cue(id, spell(upto) if upto != '$' and id not in self.talks else upto, float(off))

    def S(self, id, words=None, off=0):
        """the start of `words` in line id"""
        off = float(off)   # a whole number would look like a part of the line's name
        if words is None: return super().cue(id, None, off)
        text = self.lines[id]; w = words if id in self.talks else spell(words); i = text.find(w)
        if i < 0: raise SystemExit(f'S: {words!r} not in line {id}: {text!r}')
        pre = text[:i].rstrip()
        return super().cue(id, None, off) if not pre else super().cue(id, pre, round(off + .04, 3))

    def sh(self, kind, chapter, about, cfg, lines, sfx=None, demo='rxf', talk=None, **kw):
        """a shot. The calls among its lines are its talk; with cards on it the words are on the cards (strip=False) unless cfg['strips']"""
        if demo == 'rxf':
            T = [dict(self.talks[L['id']], **(talk or {}).get(L['id'], {})) for L in lines if L['id'] in self.talks]; big = any(c['type'] in ('chat', 'build', 'lanes', 'turns') for c in cfg.get('cards', [])); st = cfg.pop('strips', None)
            for q in T:
                if st is False or (big and st is None): q['strip'] = False
            if T: cfg['talk'] = T
        return self.shot(kind, chapter, about, demo, cfg, lines, sfx=sfx, **kw)

    def save(self):
        d = self.folder; os.makedirs(d, exist_ok=True)
        if self.V['poster'] is None: self.V.pop('poster')
        for s in self.V['shots']:
            if s.get('sfx') is None: s.pop('sfx', None)
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False); print('wrote', os.path.relpath(os.path.join(d, 'video.json'), REPO))


# ---------------------------------------------------------------- cameras
def cam(p, t, hfov=50): return {'p': list(p), 't': list(t), 'hfov': hfov}
RAMP = cam((-150, 280, 8.5), (-255, 375, 8), 62)              # over the ramp: your Cessna in front, the tower behind it
RAMPW = cam((-60, 150, 60), (-260, 430, 6), 56)               # the same from farther back: the whole ramp, Taxiway Alpha
TOWER = cam((-300, 395, 12), (-352, 470, 22), 50)             # up at the tower
CAB = cam((-341, 474, 27.5), (-60, 520, -8), 66)              # what the controller sees
HOLD = cam((-160, 905, 9), (-108, 985, 1), 62)                # at the hold line of runway 9-27 on Alpha
HOLD18 = cam((-95, 1558, 10), (-5, 1470, 0), 62)              # at the hold line of runway 18 on Alpha Five
RWY18 = cam((-44, 1590, 14), (6, 1250, 2), 50)                # behind an airplane on runway 18, looking south
FIELD = cam((-1250, -760, 760), (-60, 760, 0), 52)            # the whole airport from the southwest
HIGH = cam((-2600, -2900, 2300), (300, 800, 0), 50)           # the airport and its traffic pattern
FINAL = cam((-120, 1370, 16), (10, 2100, 60), 56)             # beside the numbers, looking up the final approach
NORTH = cam((1500, 23200, 1480), (-60, 23900, 1330), 46)      # 15 miles north, beside you in the air
CEDAR = cam((-560, -420, 190), (20, 60, 0), 54)               # Cedar Flats, the whole field
CEDARP = cam((-2300, -2300, 1900), (500, 100, 0), 50)         # Cedar Flats and its traffic pattern
CEDARR = cam((-55, -20, 9), (-130, -80, 3), 62)             # the ramp at Cedar Flats
def seat(x, y, z, hdg, yaw=0, pitch=-5, hfov=70, **kw): return {'seat': True, 'pose': [x, y, z, hdg], 'yaw': yaw, 'pitch': pitch, 'hfov': hfov, **kw}
RADIOS = dict(yaw=27, pitch=-27, hfov=34)                     # the seat, looking down at the radios


# ---------------------------------------------------------------- shots
def at(x, y, hdg, z=0, k=1.0, **kw): return {'k': k, 'keys': [{'t': 0, 'p': [x, y, z], 'hdg': hdg}], **kw}
def go(*keys, k=1.0, **kw):
    """keys: (t, (x, y, z), hdg[, {pitch, bank}])"""
    return {'k': k, 'keys': [{'t': q[0], 'p': list(q[1]) + ([0] if len(q[1]) == 2 else []), **({'hdg': q[2]} if len(q) > 2 and q[2] is not None else {}), **(q[3] if len(q) > 3 else {})} for q in keys], **kw}
SPOT6, SPOT2, SPOT8 = (-203, 315, 90), (-203, 255, 90), (-203, 345, 90)
def scene(cam=RAMP, planes=None, **kw): return {'cam': dict(cam), 'planes': planes if planes is not None else {}, **{k: v for k, v in kw.items() if v is not None}}
def flat(color='sky', **kw): return {'flat': color, **kw}
def word(t, text, p=None, **kw):
    d = {'t': list(t) if isinstance(t, (list, tuple)) else [t, '@end'], 'text': text}
    if p is not None: d['p'] = p if isinstance(p, str) else list(p)
    d.update(kw); return d
def intro(until, text, y=540, **kw): return word([.1, until], text, xy=[960, y], kind='big', **{'fs': 92, **kw})   # what a drawn shot is about, until its first picture is there: never an empty screen
def big(t, text, y=150, x=960, kind='big', **kw): return word(t, text, xy=[x, y], kind=kind, **kw)
def mk(type, t, **kw): return {'type': type, 't': list(t) if isinstance(t, (list, tuple)) else [t, '@end'], **kw}
def dim(k=.55, t=0): return [{'t': t, 'k': k}]


# ---------------------------------------------------------------- cards
def chat(box, h, fs=44, had=None, t=0.2, **kw): return card('chat', box, t, fs=fs, h=h, **({'had': had} if had else {}), **kw)
def said(who, text, name=None): return {'who': who, 'text': text, **({'name': name or VOICE[who][3]} if who[0] == 'p' or name else {})}
def dgm(box, h, view, t=0.2, **kw): return card('dgm', box, t, w=box[2], h=h, view=view, **kw)
def row(n, label, k, tone, **kw): return {'n': n, 'label': label, 'k': k, 'tone': tone, **kw}
WHO4 = [row(1, 'Who you are calling', 'to', 'green'), row(2, 'Who you are', 'you', 'hot'), row(3, 'Where you are', 'pos', 'blue'), row(4, 'What you want', 'want', 'violet')]
def build(box, rows, t=0.2, fs=54, **kw): return card('build', box, t, fs=fs, rows=rows, **kw)
def com(box, t=0.2, **kw): return card('com', box, t, **kw)
def lane(name, freq=None, tone='blue', **kw): return {'name': name, 'tone': tone, **({'freq': freq} if freq else {}), **kw}
def tok(id, lane, x, name=None, **kw): return {'id': id, 'lane': lane, 'x': x, **({'name': name} if name else {}), **kw}
def lanes(box, L, T, t=0.2, h=780, **kw): return card('lanes', box, t, w=box[2], h=h, lanes=L, tok=T, **kw)
def words(box, items, t=0.2, fs=50, **kw): return card('said', box, t, fs=fs, items=items, **kw)
def w(t, b, s, tone=None, note=None, **kw): return {'t': t, 'b': b, 's': s, **({'tone': tone} if tone else {}), **({'note': note} if note else {}), **kw}
def turn(box, a, b, text='Your turn: say it out loud', hint=None, **kw): return card('turn', box, a, b, a=a, b=b, text=text, **({'hint': hint} if hint else {}), **kw)
def terms(box, items, t=0.2, fs=44, **kw): return card('terms', box, t, fs=fs, items=items, **kw)
def term(t, head, body=None, **kw): return {'t': t, 'head': head, **({'body': body} if body else {}), **kw}
def checks(box, items, t=0.2, fs=42, **kw): return card('checks', box, t, fs=fs, items=items, **kw)
def ck(t, name, ok=True, body=None, vt=None, **kw): return {'t': t, 'name': name, 'ok': ok, 'vt': vt or t, **({'body': body} if body else {}), **kw}
def digits(box, sets, t=0.2, fs=110, **kw): return card('digits', box, t, fs=fs, sets=sets, **kw)

def digits_of(v, id, seq, words_, tail='', sep='.'):
    """the items of a digits set: seq like '118.3', each digit shown when the voice says its word in line id"""
    out, pre, L = [], '', v.lines[id]; i = 0
    for d, q in zip(seq, words_):
        j = L.index(q, i); out.append({'d': d, 'w': re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', q).strip(' ,.'), 't': v.S(id) if j == 0 else ('@' + id + '>' + L[:j].rstrip()), **({'sep': True} if d in sep else {})}); i = j + len(q)
    return out
def sight(t=-1, **kw): return {'type': 'sight', 't': t, 'box': [0, 0, 1920], 'fs': 40, 'h': 990, 'full': True, 'still': True, 'lift': 150, **kw}


# ---------------------------------------------------------------- more cameras, shared by the later parts
K = 1.75                                                      # airplanes on the ramp are drawn larger than life
NEAR = cam((-160, 291, 5.6), (-236, 352, 6.5), 60)            # beside your airplane: the tower behind it
NEAR2 = cam((-158, 296, 5), (-222, 338, 5), 52)               # your airplane on the left, room beside it on the right
DESK = cam((-338, 452, 30), (-190, 300, 1), 40)               # the controller's view of the ramp
PROFILE = cam((-330, -2600, 440), (-170, -2380, 425), 58)     # an airplane crossing in front of you over farmland
CROSS = cam((-295, 540, 150), (-295, 970, 0), 64)             # both places where a taxiway crosses runway 9-27
FINALV = cam((-34, 1925, 60), (14, 1990, 63), 56)             # beside the final approach to runway 18
DOWNW = cam((600, 20, 285), (430, 180, 215), 56)              # beside you on the downwind leg, the airport below
def fly(a=0, b=26, k=1.7, z=434, hdg=116): return go((a, (-319, -2545, z), hdg), (b, (-287, -2569, z + 1), hdg), k=k)
def hover(b=30, k=1.7, z=434): return go((0, (-317, -2546.5, z), 116), (b, (-309, -2552.5, z + 1), 116), k=k)   # the same place, almost standing still: room for a card at the right
def downwind(b=36, k=1.7): return go((0, (541, 44, 266), 0), (b, (541, 60, 266), 0), k=k)


# ---------------------------------------------------------------- a map from above, drawn: north is up. Pieces for mk('html', t, svg=...)
class Map:
    """m = Map(cx, cy, px): the airport at (cx, cy) of the picture, px pixels for a mile"""
    ICON = 'M0 -46 C5 -46 7 -38 7 -28 L7 -16 L58 -11 L58 3 L7 7 L4 34 L20 41 L20 49 L-20 49 L-20 41 L-4 34 L-7 7 L-58 3 L-58 -11 L-7 -16 L-7 -28 C-7 -38 -5 -46 0 -46Z'
    def __init__(self, cx=640, cy=540, px=38, box=(70, 60, 1140, 960), rwy=((180, 1.0), (90, .72)), name='Aviationary Field', name_at=(0, 112)):
        self.cx, self.cy, self.px, self.box, self.rwy, self.name, self.name_at = cx, cy, px, box, rwy, name, name_at
    def at(self, brg, mi):
        import math; a = math.radians(brg); return self.cx + math.sin(a) * mi * self.px, self.cy - math.cos(a) * mi * self.px
    def text(self, x, y, s, size=44, fill='#14181B', anchor='middle', bg=True):
        w_ = len(s) * size * .6 + 36; x0 = x - (w_ / 2 if anchor == 'middle' else 18 if anchor == 'start' else w_ - 18)
        return (f'<rect x="{x0:.0f}" y="{y - size * .92:.0f}" width="{w_:.0f}" height="{size * 1.4:.0f}" rx="9" fill="#fff"/>' if bg else '') + f'<text x="{x:.0f}" y="{y + size * .14:.0f}" text-anchor="{anchor}" style="font:800 {size}px Archivo;fill:{fill}">{s}</text>'
    def base(self, rings=(), lake=None, road=False):
        x, y, w_, h = self.box; g = f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="22" fill="#CFE3B4"/>'
        cl = 'mp'; g += f'<clipPath id="{cl}"><rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="22"/></clipPath><g clip-path="url(#{cl})">'
        for i, (a, b, c, d, f) in enumerate([(.03, .05, .26, .22, '#BFD9A0'), (.62, .1, .3, .2, '#DCE9BE'), (.1, .62, .24, .3, '#DCE9BE'), (.68, .66, .28, .26, '#BFD9A0'), (.4, .78, .2, .2, '#E9E3BD')]): g += f'<rect x="{x + a * w_:.0f}" y="{y + b * h:.0f}" width="{c * w_:.0f}" height="{d * h:.0f}" fill="{f}"/>'
        if road: g += f'<path d="M{x} {y + h * .30:.0f} C{x + w_ * .3:.0f} {y + h * .26:.0f} {x + w_ * .45:.0f} {y + h * .8:.0f} {x + w_} {y + h * .74:.0f}" fill="none" stroke="#fff" stroke-width="16"/><path d="M{x} {y + h * .30:.0f} C{x + w_ * .3:.0f} {y + h * .26:.0f} {x + w_ * .45:.0f} {y + h * .8:.0f} {x + w_} {y + h * .74:.0f}" fill="none" stroke="#9AA3A8" stroke-width="9"/>'
        if lake: lx, ly = self.at(*lake); g += f'<path d="M{lx - 105:.0f} {ly + 8:.0f} C{lx - 95:.0f} {ly - 70:.0f} {lx - 15:.0f} {ly - 62:.0f} {lx + 20:.0f} {ly - 48:.0f} C{lx + 95:.0f} {ly - 62:.0f} {lx + 120:.0f} {ly + 22:.0f} {lx + 58:.0f} {ly + 50:.0f} C{lx + 8:.0f} {ly + 82:.0f} {lx - 92:.0f} {ly + 74:.0f} {lx - 105:.0f} {ly + 8:.0f}Z" fill="#7EC3EA" stroke="#4A9CCB" stroke-width="5"/>'
        for r in rings: g += f'<circle cx="{self.cx}" cy="{self.cy}" r="{r * self.px:.0f}" fill="none" stroke="#1D5FA8" stroke-width="5" stroke-dasharray="6 16" stroke-linecap="round"/>'
        import math
        for a, L in self.rwy: s, c = math.sin(math.radians(a)) * 62 * L, math.cos(math.radians(a)) * 62 * L; g += f'<line x1="{self.cx - s:.0f}" y1="{self.cy + c:.0f}" x2="{self.cx + s:.0f}" y2="{self.cy - c:.0f}" stroke="#14181B" stroke-width="17"/><line x1="{self.cx - s * .9:.0f}" y1="{self.cy + c * .9:.0f}" x2="{self.cx + s * .9:.0f}" y2="{self.cy - c * .9:.0f}" stroke="#fff" stroke-width="3" stroke-dasharray="12 9"/>'
        g += self.text(self.cx + self.name_at[0], self.cy + self.name_at[1], self.name, 34) + '</g>'
        nx, ny = x + 70, y + 92; g += f'<circle cx="{nx}" cy="{ny}" r="46" fill="#fff" stroke="#14181B" stroke-width="5"/><path d="M{nx} {ny - 38} L{nx + 13} {ny - 12} L{nx - 13} {ny - 12}Z" fill="#FF5E1A"/><text x="{nx}" y="{ny + 26}" text-anchor="middle" style="font:850 40px Archivo;fill:#14181B">N</text>'
        return g
    def plane(self, brg, mi, hdg, fill='#FF5E1A', s=1.0):
        x, y = self.at(brg, mi); return f'<g transform="translate({x:.0f} {y:.0f}) rotate({hdg}) scale({s})"><path d="{self.ICON}" fill="{fill}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/><path d="{self.ICON}" fill="{fill}" stroke="#14181B" stroke-width="3.5" stroke-linejoin="round"/></g>'
    def line(self, brg, mi, label=None, a=.06, b=.86, size=44, k=.5, dx=0, dy=0):
        (x1, y1), (x2, y2) = self.at(brg, mi * a), self.at(brg, mi * b); (xm, ym) = self.at(brg, mi * k)
        return f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#fff" stroke-width="15" stroke-linecap="round"/><line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#14181B" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 17"/>' + (self.text(xm + dx, ym + dy, label, size) if label else '')
def html(t, svg, **kw): return mk('html', t, svg=svg, **kw)
def sprite(keys, svg='', t=(.05, '@end'), **kw): return mk('sprite', t, svg=svg, keys=keys, **kw)


# ---------------------------------------------------------------- one flight seen from the side, and who you talk to on the way
class Trip:
    """marks(...) for a flat shot: named: {part: cue} colors that part of the path and names it; before that its name is a question mark"""
    PART = {'gnd': (150, 400, '#1E7A46', 'Ground', (276, 966)), 'twr': (400, 580, '#1D5FA8', 'Tower', (400, 650)), 'dep': (580, 830, '#7A4DB3', 'Departure', (520, 432)), 'ctr': (830, 1090, '#B86E00', 'Center', (960, 210)),
            'app': (1090, 1340, '#7A4DB3', 'Approach', (1410, 432)), 'twr2': (1340, 1520, '#1D5FA8', 'Tower', (1520, 650)), 'gnd2': (1520, 1770, '#1E7A46', 'Ground', (1644, 966))}
    @staticmethod
    def y(x):
        s = lambda a, b: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (x - a) / (b - a)))); return 846 - 540 * s(400, 860) + 540 * s(1060, 1520)
    @classmethod
    def line(c, a, b): return [[x, round(c.y(x), 1)] for x in range(a, b + 1, 10)]
    @staticmethod
    def pill(x, y, s, col, size=50):
        w_ = len(s) * size * .6 + 50; return f'<rect x="{x - w_ / 2:.0f}" y="{y - size * .86:.0f}" width="{w_:.0f}" height="{size * 1.5:.0f}" rx="{size * .3:.0f}" fill="#fff" stroke="{col}" stroke-width="6"/><text x="{x}" y="{y + size * .25:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{col}">{s}</text>'
    @classmethod
    def base(c, ap2='Another airport'):
        hill = 'M0 880 L0 780 C160 700 300 760 460 772 C620 700 760 640 930 716 C1080 650 1240 700 1400 768 C1560 740 1760 690 1920 760 L1920 880Z'; tw = lambda x: f'<g transform="translate({x} 880)"><path d="M-17 0L-12 -104H12L17 0Z" fill="#F4F1EA" stroke="#14181B" stroke-width="4"/><path d="M-34 -104H34L26 -144H-26Z" fill="#2E5E86" stroke="#14181B" stroke-width="4"/><path d="M0 -144V-176" stroke="#14181B" stroke-width="5"/></g>'
        path = ' '.join(f'{x},{y}' for x, y in c.line(150, 1770))
        return f'<path d="{hill}" fill="#8FC08A" opacity=".75"/><rect y="870" width="1920" height="210" fill="#6FA657"/><rect y="870" width="1920" height="12" fill="#A5D17B"/><rect x="110" y="872" width="420" height="16" rx="6" fill="#5D6A73"/><rect x="1390" y="872" width="420" height="16" rx="6" fill="#5D6A73"/>' + tw(120) + tw(1800) + f'<polyline points="{path}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-dasharray="2 30"/>'
    @classmethod
    def seg(c, k, name=None):
        a, b, col, nm, at_ = c.PART[k]; p = ' '.join(f'{x},{y}' for x, y in c.line(a, b)); return f'<polyline points="{p}" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/><polyline points="{p}" fill="none" stroke="{col}" stroke-width="20" stroke-linecap="round"/>' + c.pill(*at_, name or nm, col)
    @classmethod
    def marks(c, named, fly=None, ask=True, end='@end'):
        out = [html([.05, end], c.base())]
        for k, (a, b, col, nm, at_) in c.PART.items():
            t = named.get(k)
            if ask and t != .05: out.append(html([.05, t if t is not None else end], c.pill(*at_, '?', '#7D8A93')))
            if t is not None: out.append(html([t, end], c.seg(k)))
        if fly: out.append(sprite([{'t': t, 'x': x} for t, x in fly], t=[.05, end], along=c.line(100, 1820), side=190, up=26))
        return out


# ---------------------------------------------------------------- an airport as the chart prints it (Chart Users' Guide p. 15)
def chart_ap(x, y, name, ident, lines, tower=True, s=1.0, rwy=((180, 1.0), (90, .75))):
    """lines: rows under the name; '(C)' prints the CTAF mark, '*' the star"""
    import math; col = '#1F6FB5' if tower else '#B0247A'; g = f'<g transform="translate({x} {y}) scale({s})">'
    g += f'<circle r="66" fill="none"/>'
    for w_, c2 in ((34, col), (14, '#EEF3DF')):
        for a, L in rwy: u, v = math.sin(math.radians(a)) * 84 * L, math.cos(math.radians(a)) * 84 * L; k = 1 if w_ == 34 else .86; g += f'<line x1="{-u * k:.0f}" y1="{v * k:.0f}" x2="{u * k:.0f}" y2="{-v * k:.0f}" stroke="{c2}" stroke-width="{w_}"/>'
    yy = 168; g += f'<text y="{yy}" text-anchor="middle" style="font:800 56px Archivo;fill:{col}">{name} ({ident})</text>'
    for L in lines:
        yy += 68; ws = L.split(' '); wd = [34 if q == '*' else 52 if q == '(C)' else len(q) * 32 + 18 for q in ws]; xx = -sum(wd) / 2
        for q, w_ in zip(ws, wd):
            if q == '(C)': g += f'<g transform="translate({xx + 22:.0f} {yy - 18})"><circle r="24" fill="{col}"/><text y="14" text-anchor="middle" style="font:850 38px Archivo;fill:#fff">C</text></g>'
            elif q == '*': g += f'<text x="{xx + 12:.0f}" y="{yy + 16}" text-anchor="middle" style="font:850 66px Archivo;fill:{col}">*</text>'
            else: g += f'<text x="{xx + w_ / 2 - 6:.0f}" y="{yy}" text-anchor="middle" style="font:750 54px &quot;IBM Plex Mono&quot;;fill:{col}">{q}</text>'
            xx += w_
    return g + '</g>'
def paper(x=80, y=70, w_=1080, h=900):
    """a piece of chart paper to put chart_ap on"""
    return f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="20" fill="#EEF3DF" stroke="#fff" stroke-width="10"/><path d="M{x + 20} {y + h * .82:.0f}C{x + w_ * .3:.0f} {y + h * .7:.0f} {x + w_ * .5:.0f} {y + h:.0f} {x + w_ - 20} {y + h * .86:.0f}" fill="none" stroke="#C9D7A8" stroke-width="16"/><path d="M{x + 30} {y + h * .3:.0f}C{x + w_ * .2:.0f} {y + h * .12:.0f} {x + w_ * .6:.0f} {y + h * .1:.0f} {x + w_ - 30} {y + h * .22:.0f}" fill="none" stroke="#7EC3EA" stroke-width="12"/>'


# ---------------------------------------------------------------- the traffic pattern from above: runway up and down, north up
class Pattern:
    """runway 18 (left pattern) as pieces of picture: base(), leg(k), and points for a sprite. sprite keys are screen places"""
    def __init__(s, cx=560, cy=540, half=250, w=300, box=(60, 50, 1080, 980), num='18', opp='36', hold27=True):
        s.cx, s.cy, s.half, s.w, s.box, s.num, s.opp, s.x27 = cx, cy, half, w, box, num, opp, hold27; a, b, r = cy - half, cy + half, cx + w; s.top, s.bot = a - 170, b + 170
        s.PT = {'dep': [(cx, a + 30), (cx, s.bot)], 'xw': [(cx, s.bot), (r, s.bot)], 'dw': [(r, s.bot), (r, s.top)], 'base': [(r, s.top), (cx, s.top)], 'fin': [(cx, s.top), (cx, a + 30)]}
        s.LB = {'dep': ('Departure', cx - 170, b + 110), 'xw': ('Crosswind', cx + w / 2, s.bot + 62), 'dw': ('Downwind', r + 145, cy), 'base': ('Base', cx + w / 2, s.top - 40), 'fin': ('Final', cx - 110, a - 90)}
    def base(s, ghost=True):
        x, y, w_, h = s.box; g = f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="22" fill="#CFE3B4"/>'
        for i, (a, b, c, d, f) in enumerate([(.03, .04, .3, .2, '#BFD9A0'), (.68, .08, .28, .22, '#DCE9BE'), (.04, .6, .26, .32, '#DCE9BE'), (.72, .66, .25, .28, '#BFD9A0')]): g += f'<rect x="{x + a * w_:.0f}" y="{y + b * h:.0f}" width="{c * w_:.0f}" height="{d * h:.0f}" fill="{f}"/>'
        if ghost: g += f'<path d="M{s.cx} {s.cy - s.half} V{s.top} H{s.cx + s.w} V{s.bot} H{s.cx} V{s.cy + s.half}" fill="none" stroke="#fff" stroke-width="15" stroke-linejoin="round" stroke-dasharray="26 22"/>'
        if s.x27: yy = s.cy - 88; g += f'<line x1="{s.cx - 190}" y1="{yy}" x2="{s.cx + 130}" y2="{yy}" stroke="#7D8A93" stroke-width="26"/>'
        g += f'<rect x="{s.cx - 26}" y="{s.cy - s.half}" width="52" height="{2 * s.half}" fill="#39424A"/><line x1="{s.cx}" y1="{s.cy - s.half + 80}" x2="{s.cx}" y2="{s.cy + s.half - 80}" stroke="#fff" stroke-width="5" stroke-dasharray="26 20"/>'
        g += f'<text transform="translate({s.cx} {s.cy - s.half + 26}) rotate(180)" y="0" text-anchor="middle" style="font:850 40px Archivo;fill:#fff">{s.num}</text><text x="{s.cx}" y="{s.cy + s.half - 18}" text-anchor="middle" style="font:850 40px Archivo;fill:#fff">{s.opp}</text>'
        nx, ny = x + 70, y + 76; return g + f'<circle cx="{nx}" cy="{ny}" r="46" fill="#fff" stroke="#14181B" stroke-width="5"/><path d="M{nx} {ny - 38} L{nx + 13} {ny - 12} L{nx - 13} {ny - 12}Z" fill="#FF5E1A"/><text x="{nx}" y="{ny + 26}" text-anchor="middle" style="font:850 40px Archivo;fill:#14181B">N</text>'
    def leg(s, k, col='#1D5FA8', name=True, w_=20):
        (x1, y1), (x2, y2) = s.PT[k]; import math; a = math.atan2(y2 - y1, x2 - x1); g = ''
        for c, w2 in (('#fff', w_ + 14), (col, w_)): g += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{c}" stroke-width="{w2}" stroke-linecap="round"/>'
        mx, my = x1 + (x2 - x1) * .62, y1 + (y2 - y1) * .62; g += f'<path transform="translate({mx:.0f} {my:.0f}) rotate({math.degrees(a):.0f})" d="M-24 -34L30 0L-24 34Z" fill="{col}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>'
        return g + (s.label(k, col) if name else '')
    def label(s, k, col='#1D5FA8', text=None, size=46):
        n, x, y = s.LB[k]; n = text or n; w2 = len(n) * size * .6 + 44; return f'<rect x="{x - w2 / 2:.0f}" y="{y - size * .84:.0f}" width="{w2:.0f}" height="{size * 1.44:.0f}" rx="13" fill="#fff" stroke="{col}" stroke-width="5"/><text x="{x:.0f}" y="{y + size * .25:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{col}">{n}</text>'
    def at(s, k, u=.5): (x1, y1), (x2, y2) = s.PT[k]; return x1 + (x2 - x1) * u, y1 + (y2 - y1) * u
def topplane(fill='#FF5E1A', s=1.0): return f'<g transform="scale({s})"><path d="{Map.ICON}" fill="{fill}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/><path d="{Map.ICON}" fill="{fill}" stroke="#14181B" stroke-width="3.5" stroke-linejoin="round"/></g>'
def mv(t, xy, rot): return {'t': t, 'x': round(xy[0], 1), 'y': round(xy[1], 1), 'rot': rot}
