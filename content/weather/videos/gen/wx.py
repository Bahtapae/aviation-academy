"""Section 6 (Weather and Weather Reports) video helpers: shots recorded from the Section 6 page itself (weather/?rec=1,
see walkaround/src/wx/rec.js), boards, and the module video writer. Times are seconds into a shot or cues ('@a1>...')."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'content/flight/videos/gen'))
from vb import Video, item, board  # noqa: E402,F401

WXROOT = os.path.join(REPO, 'content/weather/videos')
TRAIN = 'Simulated weather for training. KXYZ and its reports are fictional: never plan a real flight from them.'
END = 'Weather and Weather Reports'
RAIN = [{'name': 'wind', 'at': 0, 'gain_db': -17, 'duck_db': -5}]
WIND = [{'name': 'wind', 'at': 0, 'gain_db': -19, 'duck_db': -6}]
CRUISE = [{'name': 'cruise', 'at': 0, 'gain_db': -21, 'duck_db': -6}]
CABIN = [{'name': 'cabin', 'at': 0, 'gain_db': -21, 'duck_db': -6}]


class WXVideo(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(WXROOT + '/' + folder, id, module, n, type, title, music, poster, verify)
        self.V['endcard'] = END
        self.V['course'] = 'weather'
        self.V['hold'] = 2.0   # a board's last card stays up at least 2 s before the cut
        self.V['crf'] = 30
        self.V['shotnote'] = ('3D shots are recorded frame by frame from Section 6\'s own lesson page (weather/?rec=1): its airport, '
                              'cloud, front, storm, ridge and wing scenes, the site\'s Cessna, and its report desk and figures, driven by '
                              'the lessons\' own code (no AI footage). All weather shown is simulated from the course\'s fictional reports. '
                              'Side views stretch heights so thin layers can be seen. A report group, label or figure entry holding a '
                              'number appears only when the voice says it; the page\'s other numbers are hidden while recording.')

    def save(self):
        # video.json files live in content/weather/videos/<module>/vN (Video.save writes under the planning folder)
        import json
        d = self.folder; os.makedirs(d, exist_ok=True)
        if self.V['poster'] is None: self.V.pop('poster')
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False)
        print('wrote', os.path.relpath(os.path.join(d, 'video.json'), REPO))


def wx(study=None, scene=None, reports=None, panes=None, views=None, dock=None, acts=(), reveal=None, num=None, chip=None,
       cam=None, ring=None, warm=None, dh=None):
    c = {}
    if study: c['study'] = list(study)
    if scene: c['scene'] = scene
    if reports is not None: c['reports'] = list(reports)
    if panes is not None: c['panes'] = panes
    if views: c['views'] = list(views)
    if dock is not None: c['dock'] = dock
    if acts: c['acts'] = list(acts)
    if reveal is not None: c['reveal'] = [list(r) for r in reveal]
    if num: c['num'] = [list(n) for n in num]
    if chip: c['chip'] = [list(x) for x in chip]
    if cam: c['cam'] = list(cam)
    if ring: c['ring'] = [list(r) for r in ring]
    if warm is not None: c['warm'] = warm
    if dh is not None: c['dh'] = dh   # the report dock's height in px (default: fitted to its content)
    return c


def apt(frm, views=('seat',), mk=None, wx_=None, illus=None, **o):
    """an airport scene drawn from one report (the lessons' scene spec)"""
    s = {'place': 'airport', 'views': list(views), 'from': frm, **o}
    if mk is not None: s['mk'] = mk
    if wx_: s['wx'] = wx_
    if illus: s['illus'] = illus
    return s


# acts
def tap(t, id): return {'t': t, 'tap': id}
def ctl(t, id, v=None): return {'t': t, 'ctl': id, **({'v': v} if v is not None else {})}
def slide(t, id, to, dur=2.0): return {'t': t, 'slide': id, 'to': to, 'dur': dur}
def pick(t, id): return {'t': t, 'pick': id}
def submit(t): return {'t': t, 'submit': True}
def look(t, views): return {'t': t, 'views': list(views)}
def fx(t, part): return {'t': t, 'fx': part}
def tween(t, target, to, secs): return {'t': t, 'tween': [target, to, secs]}
def setwx(t, part): return {'t': t, 'wx': part}
def setp(t, part): return {'t': t, 'p': part}
def goto(t, lesson, step): return {'t': t, 'study': [lesson, step]}
def newscene(t, sc): return {'t': t, 'scene': sc}
def reps(t, ids, **o): return {'t': t, 'reports': list(ids), **({'ro': o} if o else {})}
def tab(t, i): return {'t': t, 'tab': i}
def mark(t, ids, k='on'): return {'t': t, 'mark': list(ids), 'k': k}


def ck(t, **o): return {'t': t, **o}   # a camera key: yaw, pitch (degrees), zoom (side views), dolly, lift (metres)


def wxboard(kicker, title, items, **kw):
    c = board(kicker, title, items, **kw); c['train'] = TRAIN; return c
