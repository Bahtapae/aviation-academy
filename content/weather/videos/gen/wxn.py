"""Section 6 (Weather) video helpers, second version (Dec 2026): a slice of farmland with its weather, seen from outside, with
Study's own reports in big type (demo 'wxf', walkaround/src/plan/demo/wxf.js), boards in the same colors ('wboard') and the
module video writer. Heights are true to scale (1 unit = 1,000 ft); airplanes and buildings are drawn larger.
S('a1', 'words') is the moment the voice starts to say those words; E('a1', 'words') the moment it has said them."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'content/performance/videos/gen'))
from wb import WBVideo, spell, item, board, push, card, show  # noqa: E402,F401
from vb import Video  # noqa: E402
from numcue import cue_at, said_time, when  # noqa: E402

WXROOT = os.path.join(REPO, 'content/weather/videos'); END = 'Weather and Weather Reports'
snd = lambda n, g, d=-6: [{'name': n, 'at': 0, 'gain_db': g, 'duck_db': d}]
WIND, GUSTY, CRUISE, QUIET = snd('wind', -20), snd('wind', -16, -5), snd('cruise', -21), snd('wind', -27)
VERIFY_WX = 'Every report, forecast, chart and place in this video is simulated for training (KXYZ, KXYW and XYZ are fictional). Formats follow the FAA Aviation Weather Handbook, FAA-H-8083-28B.'


class WX(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(WXROOT + '/' + folder, id, module, n, type, title, music, poster, [VERIFY_WX] + (verify or []))
        self.V.update(endcard=END, enddemo='wend', course='weather', hold=2.0, crf=29)
        self.V['shotnote'] = ('The pictures are drawn frame by frame from the site\'s own 3D models (no AI footage): a slice of farmland, the '
                              'Cessna 172S, and clouds computed by content/weather/videos/gen/art. Cloud and mountain heights are drawn to '
                              'scale; airplanes, buildings and landmarks are larger than life, and distances along the ground are squeezed '
                              'where a shot shows a whole ridge, front or storm. The reports are the ones Study uses (walkaround/src/wx/data.js). '
                              'A number stays hidden behind a grey bar until the voice says it.')

    def line(self, id, text, *cite, gap=None): return super().line(id, spell(text), *cite, gap=gap)

    def E(self, id, upto='$', off=0): return super().cue(id, spell(upto) if upto != '$' else '$', off)

    def S(self, id, words=None, off=0):
        """the start of `words` in line id"""
        text = self.lines[id]
        if words is None: return super().cue(id, None, off)
        w = spell(words); i = text.find(w)
        if i < 0: raise SystemExit(f'S: {words!r} not in line {id}: {text!r}')
        pre = text[:i].rstrip()
        return super().cue(id, None, off) if not pre else super().cue(id, pre, round(off + .04, 3))

    def sh(self, kind, chapter, about, cfg, lines, sfx=None, demo='wxf', **kw): return self.shot(kind, chapter, about, demo, cfg, lines, sfx=sfx, **kw)

    def hold_numbers(self, lead):
        """a number that would show more than `lead` seconds before the voice says it waits: a label gets its own number cue, and
        the words under a report grow a number at a time ('Broken', then 'Broken at 1,200 feet')"""
        num = re.compile(r'\d[\d,.:]*\d|\d')
        early = lambda sh, d, t: (said_time(sh, d) or 0) - (when(t, sh) or 0) > lead + .09 * len(d) and cue_at(sh, d)
        for sh in self.V['shots']:
            c = sh.get('cfg') or {}
            for w in c.get('words', []):
                t = w['t'][0] if isinstance(w['t'], list) else w['t']; m = num.search(w.get('num') or '')
                if m and 'nt' not in w:
                    q = early(sh, m[0].replace(',', ''), t)
                    if q: w['nt'] = q
            for card in c.get('cards', []):
                if card.get('type') not in ('metar', 'lines'): continue
                out = []
                for s in card.get('say', []):
                    if s['t'] == -1 or not (s.get('head') or s.get('body')): out.append(s); continue
                    now = dict(s); steps = []
                    for key in ('head', 'body'):
                        for m in num.finditer(s.get(key) or ''):
                            q = early(sh, m[0].replace(',', '').replace(':', ' ').split()[0], s['t'])
                            if q: steps.append((said_time(sh, m[0].replace(',', '').replace(':', ' ').split()[0]), q, key, m.start()))
                    steps.sort(key=lambda z: z[0])
                    cut = lambda key, i: re.sub(r'[\s,]*(?:\b(?:at|gusting|dewpoint|and|only|bearing|a|from)\b)?[\s,+-]*$', '', s[key][:i])
                    # before each held number: what comes in front of it; after the last one: all of it
                    for n in range(len(steps) + 1):
                        e = dict(s); e['t'] = s['t'] if n == 0 else steps[n - 1][1]
                        if n < len(steps) and steps[n][1] == e['t']: continue
                        for key in ('head', 'body'):
                            left = [i for (_, _, k, i) in steps[n:] if k == key]
                            if key in s and left:
                                e[key] = cut(key, min(left))
                                if not e[key]: e.pop(key)
                        if any(k == 'head' for (_, _, k, _) in steps[n:]) and 'body' in e: e.pop('body')
                        out.append(e)
                card['say'] = out

    def save(self, lead=1.3):
        self.hold_numbers(lead)
        d = self.folder; os.makedirs(d, exist_ok=True)
        if self.V['poster'] is None: self.V.pop('poster')
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False); print('wrote', os.path.relpath(os.path.join(d, 'video.json'), REPO))


# ---------------------------------------------------------------- places
def lms(k=1.0): return [{'id': 'tower', 'at': [-1.35, -5.3], 'k': 1.15 * k}, {'id': 'silo', 'at': [-2.6, -9.5], 'k': 1.2 * k}, {'id': 'turbines', 'at': [-5, -22], 'k': 1.4 * k}, {'id': 'plant', 'at': [1.9, -34], 'k': 1.7 * k}]
EYE_LM = [{'id': 'tower', 'at': [-2.35, -5.3], 'k': 1.15}, {'id': 'silo', 'at': [-2.75, -10.6], 'k': 1.35}, {'id': 'turbines', 'at': [-4.3, -26.4], 'k': 3.1}, {'id': 'plant', 'at': [1.4, -37], 'k': 3.1}]
FIELD = {'kind': 'field', 'airport': True, 'seed': 5, 'landmarks': lms()}
OPEN = {'kind': 'field', 'airport': True, 'seed': 5, 'landmarks': lms()[:2]}          # no far landmarks: they would stand as tall as low cloud
REPORT = {'pos': [0, 1.7, 17], 'at': [0, 1.95, 0], 'fov': 27}                          # the field from the side, room for a report below
SIDE = {'pos': [0, 1.8, 17], 'at': [0, 2.75, 0], 'fov': 27}                            # the same with nothing below
EYE = {'pos': [0.0, .34, 1.95], 'at': [0, .74, -10], 'fov': 38}                        # from the runway's end, looking north at the landmarks
FAR = {'pos': [0.0, .42, 2.3], 'at': [0, 1.02, -10], 'fov': 26}                          # the same through a longer lens: the far landmarks are larger
TOP = {'pos': [0, 11.5, 5.6], 'at': [0, 0, -1.2], 'fov': 27}                           # down on the runway


def scene(land=None, cam=None, **kw): return {'land': land or FIELD, 'cam': cam or SIDE, **{k: v for k, v in kw.items() if v is not None}}
def flat(color='sky', **kw): return {'flat': color, 'train': False, **kw}


# ---------------------------------------------------------------- clouds
def ovc(y, z=.7, **kw):
    """an overcast: its front edge as cloud and its underside going on to the horizon. Returns (ceil, cloud)"""
    return {'y': y, 'z': [z - .1, -120], **{k: v for k, v in kw.items() if k in ('t', 'to', 'o', 'dark', 'drift')}}, {'id': 'deck1', 'x': 0, 'y': y, 'z': z, 'w': 30, 'tile': 2, 'tint': [.93, .95, .97], **{k: v for k, v in kw.items() if k in ('t', 'to', 'o')}}
def bkn(y, **kw): return [{'id': 'deck2', 'x': -2.7, 'y': y, 'w': 7.4, 'rows': [0, -2.4], 'sh': True, **kw}, {'id': 'deck3', 'x': 4.9, 'y': y, 'w': 5, 'rows': [.3, -2.8], 'sh': True, **kw}]
def sct(y, **kw): return [{'id': 'cu2', 'x': -4.4, 'y': y, 'z': -.4, 'w': 2.7, 'sh': True, **kw}, {'id': 'cu4', 'x': .4, 'y': y, 'z': -1.4, 'w': 3.0, 'sh': True, **kw}, {'id': 'cu3', 'x': 5.0, 'y': y, 'z': .1, 'w': 2.3, 'sh': True, **kw}]
def valley_fog(o=.85, **kw): return {'id': 'fog1', 'x': 0, 'y': -.05, 'w': 14, 'rows': [2.36, 1.6, .6, -.8, -2.6, -5], 'o': o, 'tint': [.95, .98, 1.02], **kw}
def few(y, **kw): return [{'id': 'cu5', 'x': -3.9, 'y': y, 'z': -.6, 'w': 1.7, 'sh': True, **kw}, {'id': 'cu3', 'x': 4.6, 'y': y, 'z': -1.2, 'w': 2.1, 'sh': True, **kw}]
def rain(k=.7, top=3.0, w=15, z=.8, x=0, **kw): return {'x': x, 'w': w, 'y0': 0, 'y1': top, 'z': z, 't': 0, 'k': k, 'slant': .12, **kw}


# ---------------------------------------------------------------- words, marks, cards
def word(t, text, p=None, **kw):
    d = {'t': list(t) if isinstance(t, (list, tuple)) else t, 'text': text}
    if p is not None: d['p'] = list(p)
    d.update(kw); return d
def chip(text, x=165, t=.25): return {'t': [t, '@end'], 'text': text, 'xy': [x, 62], 'kind': 'hot'}
def mk(type, t, **kw): return {'type': type, 't': list(t) if isinstance(t, (list, tuple)) else t, **kw}
def ruler(t, top=5, x=-5.7, z=.8): return mk('ruler', t, x=x, y0=0, y1=top, z=z)
def level(t, y, z=.2, x0=-5.7, x1=6.6, **kw): return mk('level', t, y=y, x0=x0, x1=x1, z=z, **kw)


def groups(code):
    """'METAR KXYZ 081753Z ...' -> [[key, code], ...]: type stn time auto wind vis wx sky1.. temp alt rmk"""
    out, n, w = [], 0, 0
    parts = code.split(' RMK ')
    toks = parts[0].split(); i = 0
    while i < len(toks):
        x = toks[i]
        if x in ('METAR', 'SPECI'): k = 'type'
        elif re.fullmatch(r'K[A-Z]{3}', x): k = 'stn'
        elif re.fullmatch(r'\d{6}Z', x): k = 'time'
        elif x == 'AUTO': k = 'auto'
        elif x.endswith('KT'): k = 'wind'
        elif re.fullmatch(r'\d{3}V\d{3}', x): k = 'var'
        elif x.endswith('SM'): k = 'vis'
        elif i + 1 < len(toks) and re.fullmatch(r'\d', x) and toks[i + 1].endswith('SM'): x = x + ' ' + toks[i + 1]; i += 1; k = 'vis'
        elif re.match(r'(FEW|SCT|BKN|OVC|VV|CLR|SKC)', x): n += 1; k = f'sky{n}'
        elif re.fullmatch(r'M?\d\d/M?\d\d', x): k = 'temp'
        elif re.fullmatch(r'A\d{4}', x): k = 'alt'
        else: w += 1; k = 'wx' if w == 1 else f'wx{w}'
        out.append([k, x]); i += 1
    if len(parts) > 1:
        r = parts[1].split(); out.append(['rmk', 'RMK ' + r[0]]); rest = ' '.join(r[1:])
        if rest: out.append(['rmk2', rest])
    return out


def gsay(t, k, head=None, body=None, **kw): return {'t': t, 'k': k if isinstance(k, list) else [k], **({'head': head} if head else {}), **({'body': body} if body else {}), **kw}
def strip(code, say, t=.3, out=None, y=None, fs=None, box=None, rmk=False, had=None, **kw):
    """the report along the bottom of the picture, a group at a time, as large as fits. Remarks only when rmk (they are not read out).
    had: groups already read earlier in the video, shown from the start"""
    g = [q for q in groups(code) if rmk or not q[0].startswith('rmk')]; w = sum(len(q[1]) for q in g) * .585 + len(g) * .74
    fs = fs or min(46, int(1770 / w)); say = ([gsay(-1, had)] if had else []) + say
    return {'type': 'metar', 't': [t, out] if out is not None else t, 'box': box or [30, y or round(1064 - fs * 5.7), 1860], 'fs': fs, 'rep': g, 'say': say, **kw}


def plane(*keys, k=2.0, **kw): return {'k': k, 'keys': [{'t': q[0], 'p': list(q[1]), **(q[2] if len(q) > 2 else {})} for q in keys], **kw}
def sock(p=(-.75, 0, 1.4), k=.5, frm=320, kt=14, **kw): return {'p': list(p), 'k': k, 'from': frm, 'kt': kt, **kw}
def flow(path, t=0, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else t, 'path': [list(p) for p in path], **kw}


# the reports Study uses (walkaround/src/wx/data.js), so a video cannot drift from the lesson
DATA = open(os.path.join(REPO, 'walkaround/src/wx/data.js'), encoding='utf-8').read()
def rep(code):
    if code.replace('\n', '\\n') not in DATA: raise SystemExit('not a Study report: ' + code)
    return code
