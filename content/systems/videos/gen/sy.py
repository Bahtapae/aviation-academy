"""Section 4 (Aircraft Systems and Manuals) video helpers: shots recorded from the Section 4 page itself (systems/?rec=1,
see walkaround/src/systems/rec.js), boards, and the module video writer. Times are seconds into a shot or cues ('@a1>...')."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'content/flight/videos/gen'))
from vb import Video, item, board  # noqa: E402,F401

SYROOT = os.path.join(REPO, 'content/systems/videos')
TRAIN = 'Simplified systems, for training only'
END = 'Aircraft Systems and Manuals'
CABIN = [{'name': 'cabin', 'at': 0, 'gain_db': -21, 'duck_db': -6}]      # engine running, heard from the seat
CRUISE = [{'name': 'cruise', 'at': 0, 'gain_db': -21, 'duck_db': -6}]    # engine running, heard from outside
WIND = [{'name': 'wind', 'at': 0, 'gain_db': -22, 'duck_db': -6}]        # a quiet ramp
# the magnetic compass sits high, at the top of the windshield, out of the panel views: a small second picture shows it
COMPIP = {'compassPip': {'seat': True, 'look': [2.03, 1.85, 0.0], 'fov': 26, 'lean': [-0.12, 0.02, 0.1]}}
VERIFY_POH = 'Airplane-specific numbers come from the Cessna 172S Information Manual (Revision 5), a study copy: check them in the POH/AFM of the airplane you fly.'


class SYVideo(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(SYROOT + '/' + folder, id, module, n, type, title, music, poster, verify)
        self.V['endcard'] = END
        self.V['course'] = 'systems'
        self.V['hold'] = 2.0   # a board's last card stays up at least 2 s before the cut
        self.V['crf'] = 30
        self.V['shotnote'] = ('3D shots are recorded frame by frame from Section 4\'s own lesson page (systems/?rec=1): the site\'s '
                              'Cessna 172S model with its engine, fuel, oil, electrical, pitot-static, vacuum, flap, brake and cabin heat '
                              'systems, driven by the page\'s own simulation, lesson scenes, labels, paths and schematic cards (no AI '
                              'footage). Pipe and wire routes and the schematic cards are simplified, as the lessons say. A label or card '
                              'entry holding a number appears only when the voice says it; the page\'s other numbers and the radio and '
                              'clock screens and the compass deviation card are blanked while recording. Printed instrument scales and the '
                              'panel\'s printed placards (such as the maneuvering speed placard) stay, as in the real cockpit.')

    def save(self):
        import json, re
        d = self.folder; os.makedirs(d, exist_ok=True)
        # "Mistake 3" may show only once the voice has said "Mistake three": chips and number windows wait for those words,
        # and a board's kicker (up from the board's first frame) does not carry the number
        words = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five'}
        for sh in self.V['shots']:
            c = sh.get('cfg') or {}
            for key in ('chip', 'num'):
                for w in c.get(key, []) or []:
                    m = re.match(r'Mistake (\d)\b', w[2])
                    if not m or not isinstance(w[0], (int, float)): continue
                    L = next((L for L in sh.get('lines', []) if L['text'].startswith('Mistake ' + words[m[1]])), None)
                    if L: w[0] = '@%s>Mistake %s' % (L['id'], words[m[1]])
            if sh.get('demo') == 'board' and re.match(r'^Mistake \d$', c.get('kicker') or ''): c['kicker'] = 'A common mistake'
        if self.V['poster'] is None: self.V.pop('poster')
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False)
        print('wrote', os.path.relpath(os.path.join(d, 'video.json'), REPO))


_NO = object()


def sy(lesson=None, setup=None, set=None, cond=None, view=None, defs=None, diagram=_NO, card=None, acts=(), slide=(), cam=None,
       num=None, chip=None, tasks=None, place=None, warm=None, screens=None):
    """one shot on the Section 4 page: a lesson moment (lesson=('elec', 2)) or a bare scenario (setup='idle'), then timed acts"""
    c = {}
    if lesson: c['lesson'] = list(lesson)
    if setup: c['setup'] = setup
    if set: c['set'] = dict(set)
    if cond: c['cond'] = dict(cond)
    if view: c['view'] = view
    if defs: c['defs'] = defs
    if diagram is not _NO: c['diagram'] = diagram
    if card is not None: c['card'] = [list(w) for w in card]
    if acts: c['acts'] = list(acts)
    if slide: c['slide'] = list(slide)
    if cam: c['cam'] = list(cam)
    if num: c['num'] = [list(n) for n in num]
    if chip: c['chip'] = [list(x) for x in chip]
    if tasks: c['tasks'] = True
    if place: c['place'] = place
    if warm is not None: c['warm'] = warm
    if screens: c['screens'] = True
    return c


# acts
def at(t, **o): return {'t': t, **o}
def sw(t, **ctl): return {'t': t, 'set': ctl}                       # controls: bat, alt, avn, key, thr, mix, sel, flapLever, ...
def cond(t, **k): return {'t': t, 'cond': k}                       # the airplane's condition: altFail, pitotIn, oilQt, ...
def view(t, name, instant=False): return {'t': t, 'view': name, **({'instant': True} if instant else {})}
def run(t, ctl): return {'t': t, 'run': ctl}
def hl(t, key, parts, **o): return {'t': t, 'hl': [key, list(parts) if not isinstance(parts, str) else [parts], o]}
def unhl(t, key): return {'t': t, 'hl': [key, None, {}]}
def label(t, key, text, at_, **o): return {'t': t, 'label': [key, {'text': text, 'at': at_, 'pin': True, **o}]}
def unlabel(t, key): return {'t': t, 'label': [key, {}]}
def path(t, key, route, color, **o): return {'t': t, 'path': [key, route, color, o]}
def unpath(t, key): return {'t': t, 'path': [key, None, None, {}]}
def pip(t, view_, text): return {'t': t, 'pip': {'view': view_, 'label': text}}
def nopip(t): return {'t': t, 'pip': None}
def ghost(t, part, on=True): return {'t': t, 'ghost': [part, on]}
def hide(t, parts, on=True): return {'t': t, 'hide': [list(parts) if not isinstance(parts, str) else [parts], on]}
def diag(t, id): return {'t': t, 'diagram': id}
def lesson(t, id, mi): return {'t': t, 'lesson': [id, mi]}
def setup(t, name): return {'t': t, 'setup': name}
def freeze(t, on=True): return {'t': t, 'freeze': on}
def speed(t, k): return {'t': t, 'timeScale': k}
def clear(t): return {'t': t, 'clear': True}
def crank(t, deg): return {'t': t, 'crank': deg}
def move(t, id, to, dur=2.0): return {'t': t, 'id': id, 'to': to, 'dur': dur}   # for slide=[...]


def ck(t, **o): return {'t': t, **o}   # a camera key: yaw, pitch (degrees), zoom (< 1 closer)


def syboard(kicker, title, items, **kw):
    c = board(kicker, title, items, **kw); c['train'] = TRAIN; return c
