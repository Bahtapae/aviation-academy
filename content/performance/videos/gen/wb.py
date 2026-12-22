"""Section 5 (Weight, Balance and Performance) video helpers: shots of the site's own Cessna with Study's worksheet, tables
and graphs over it (demo 'wbf', walkaround/src/plan/demo/wbf.js), boards in the same colors, and the module video writer.
Times are seconds into a shot or cues ('@a1>...', written with c('a1', 'words', offset)). Numerals in a line are spoken as
words by themselves: 'The CG is 43.29 inches' is captioned as written and said 'forty-three point two nine'."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'content/flight/videos/gen'))
from vb import Video  # noqa: E402

WBROOT = os.path.join(REPO, 'content/performance/videos')
END = 'Weight, Balance and Performance'
RAMP = [{'name': 'wind', 'at': 0, 'gain_db': -24, 'duck_db': -6}]
CRUISE = [{'name': 'cruise', 'at': 0, 'gain_db': -21, 'duck_db': -6}]
WIND = [{'name': 'wind', 'at': 0, 'gain_db': -22, 'duck_db': -6}]
VERIFY_POH = 'The 172S arms (front seats 37, Baggage Area 1 95, Baggage Area 2 123), the 8 lb taxi fuel and the course airplane (1,705 lb at 40.00 in, fictional) are training numbers: check them in the POH/AFM and the weight and balance record of the airplane you fly.'
VERIFY_TAB = 'Table values are the ones Study uses: a third-party copy of the Cessna 172S Section 5 tables, checked against the Information Manual\'s summary figures only. Verify against the POH/AFM.'

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + words(n % 100) if n % 100 else '')
    return words(n // 1000) + ' thousand' + (' ' + words(n % 1000) if n % 1000 else '')


def say(num):
    a, _, b = num.replace(',', '').partition('.')
    return words(int(a)) + (' point ' + ' '.join(ONES[int(d)] for d in b) if b else '')


NUM = re.compile(r'\{[^{}]*\}|(?<![\w.])\d[\d,]*(?:\.\d+)?(?![\w])')


def spell(text):
    text = text.replace('172S', '{172S|one seventy-two S}') if '{172S' not in text else text   # left alone it is read 'one hundred seventy two z'
    return _spell(text)


def _spell(text):
    """numerals outside {shown|said} marks become {1,234|one thousand two hundred thirty-four}"""
    def f(m):
        s = m.group(0)
        if s[0] == '{': return s
        tail = ',' if s.endswith(',') else ''
        s = s.rstrip(',')
        return '{%s|%s}%s' % (s, say(s), tail)
    return NUM.sub(f, text)


class WBVideo(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(WBROOT + '/' + folder, id, module, n, type, title, music, poster, verify)
        self.V.update(endcard=END, enddemo='wend', course='performance', hold=2.0, crf=30)
        self.V['shotnote'] = ('3D shots are drawn frame by frame from the site\'s own Cessna 172S model with Section 5\'s people, bags and '
                              'fuel (no AI footage). The worksheet, envelope, tables, conditions and graphs are Section 5\'s own, drawn from '
                              'the same numbers Study uses (walkaround/src/wb/data.js). Every number stays hidden until the voice says it; '
                              'a gray bar marks a table or worksheet cell that has not been read out. The 50-ft trees, the ridge and the '
                              'seesaw are drawn for the video. The course airplane is fictional.')

    def line(self, id, text, *cite, gap=None):
        return super().line(id, spell(text), *cite, gap=gap)

    def cue(self, id, upto=None, off=0):
        return super().cue(id, spell(upto) if upto and upto != '$' else upto, off)

    def save(self):
        import json
        d = self.folder; os.makedirs(d, exist_ok=True)
        if self.V['poster'] is None: self.V.pop('poster')
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False)
        print('wrote', os.path.relpath(os.path.join(d, 'video.json'), REPO))


# ---------------------------------------------------------------- the airplane
# loadings as Study has them (lessons.js LOADS), for the 3D cabin
L3 = {
    'core': {'seats': {'pilot': 1, 'front': 0, 'rearL': 1, 'rearR': 1}, 'bags': [{'id': 'duffel', 'at': 'b2'}, {'id': 'backpack', 'at': 'b1'}], 'fuelGal': 24},
    'fixed': {'seats': {'pilot': 1, 'front': 0, 'rearL': 1, 'rearR': 1}, 'bags': [{'id': 'duffel', 'at': 'b1'}, {'id': 'backpack', 'at': 'b1'}], 'fuelGal': 24},
    's2': {'seats': {'pilot': 1, 'front': 1, 'rearL': 1, 'rearR': 0}, 'bags': [{'id': 'backpack', 'at': 'b1'}], 'fuelGal': 40},
    'over': {'seats': {'pilot': 1, 'front': 1, 'rearL': 1, 'rearR': 0}, 'bags': [{'id': 'backpack', 'at': 'b1'}], 'fuelGal': 53},
    'bag': {'seats': {'pilot': 1, 'front': 1, 'rearL': 0, 'rearR': 0}, 'bags': [{'id': 'backpack', 'at': 'b1'}, {'id': 'duffel', 'at': 'b2'}], 'fuelGal': 40},
    'trip': {'seats': {'pilot': 1, 'front': 1, 'rearL': 0, 'rearR': 0}, 'bags': [{'id': 'carryon', 'at': 'b1'}], 'fuelGal': 50},
    'empty': {'seats': {'pilot': 0, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 0},
    'pilot': {'seats': {'pilot': 1, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 40},
    'four': {'seats': {'pilot': 1, 'front': 1, 'rearL': 1, 'rearR': 1}, 'bags': [], 'fuelGal': 40},
}


def cam(*keys):
    """camera keys: (t, pos, at, fov)"""
    return [{'t': k[0], 'pos': list(k[1]), 'at': k[2] if isinstance(k[2], str) else list(k[2]), 'fov': k[3]} for k in keys]


def side(load, up=1.6, z=-3.55, fov=13.5, x=24, **kw):
    """the cabin from the left, cut open, through a long lens: stations read straight down onto a ruler"""
    return {'load': L3[load] if isinstance(load, str) else load, 'cutaway': True, 'scale': 1, 'cam': cam((0, (x, up + 0.7, z), (0, up, z), fov)), **kw}


def front34(load, **kw):
    """the airplane from ahead of its left wing, on the left of the frame: room for a card on the right"""
    return {'load': L3[load] if isinstance(load, str) else load, 'cutaway': True, 'scale': 1, 'cam': cam((0, (7.5, 2.6, -0.2), (-0.6, 0.9, -5.3), 46)), **kw}


def below_card(load, **kw):
    """the parked airplane in the lower left, below a wide card in the upper left; room for a card down the right side"""
    return {'load': L3[load] if isinstance(load, str) else load, 'cutaway': True, 'scale': 1, 'cam': cam((0, (10.4, 2.4, 0.6), (-1.2, 2.9, -5.6), 46)), **kw}


def open_sky(up=0.24):
    """no airplane: the sky over the fields, a calm picture behind cards that fill the frame (used where the lesson is the air)"""
    return dict(scene={'load': L3['fixed'], 'world': True, 'place': {'x': 9000, 'z': 9000, 'h': 300, 'hdg': 0.0}, 'scale': 1, 'cam': cam((0, (900, 260, 1400), (0, 260 + 1000 * up, 400), 52))}, push=push(1, 1.05, 50, 80))


def above_card(x, z=0, h=0, d=1):
    """behind the airplane's left side, looking down the runway, with everything above the card in the lower half (d=-1: the airplane points the other way, heading 0)"""
    return cam((0, (x + d * 21, h + 2.4, z + d * 10), (x - d * 17.3, h - 5.9, z + d * 1.9), 40))


def ground(x, z=0, hdg=3.14159, h=1.45): return {'x': x, 'z': z, 'h': h, 'hdg': hdg}


# ---------------------------------------------------------------- cards
def card(type, box, t=0.3, out=None, fs=32, **kw):
    return {'type': type, 'box': list(box), 't': [t, out] if out is not None else t, 'fs': fs, **kw}


def show(*pairs):
    """show(('@a1>...', 'front.w', 'front.a'), ...): each cue uncovers its cells"""
    return [{'t': p[0], 'k': list(p[1:])} for p in pairs]


def word(t, text, at=None, **kw):
    d = {'t': list(t), 'text': text}
    if at is not None: d['at'] = at
    d.update(kw); return d


def wb(scene=None, flat=None, **kw):
    c = {}
    if scene: c['scene'] = scene
    if flat: c['flat'] = flat
    for k, v in kw.items():
        if v is not None: c[k] = v
    return c


def push(a=1.0, b=1.05, x=50, y=50): return {'from': a, 'to': b, 'x': x, 'y': y}


def item(t, head, body=None, **kw):
    d = {'t': t, 'head': head}
    if body: d['body'] = body
    d.update(kw); return d


def board(title, items, cols=2, flat='sky', kicker=None, out=None):
    c = {'title': title, 'items': items, 'cols': cols, 'flat': flat}
    if kicker: c['kicker'] = kicker
    if out is not None: c['out'] = out
    return c
