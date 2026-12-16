"""Section 3 (How Airplanes Fly) video helpers: shots recorded from the Section 3 page itself (aero/?rec=1, see
walkaround/src/aero/rec.js), boards, and the module video writer. Times are seconds into a shot or cues ('@a1>...')."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vb import Video, item, board  # noqa: F401

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
HFROOT = os.path.join(REPO, 'content/flight/videos')
TRAIN = 'For training. Your own airplane’s POH is the one that counts.'
END = 'How Airplanes Fly'
CRUISE = [{'name': 'cruise', 'at': 0, 'gain_db': -20, 'duck_db': -6}]
LOW = [{'name': 'wind', 'at': 0, 'gain_db': -18, 'duck_db': -5}]


class HFVideo(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(HFROOT + '/' + folder, id, module, n, type, title, music, poster, verify)
        self.V['endcard'] = END
        self.V['course'] = 'flight'
        self.V['hold'] = 2.0  # a board's last card stays up at least 2 s before the cut (make.py's default is 1.1)
        self.V['crf'] = 30  # x264 CRF: about a quarter smaller than 27 with no visible loss (keeps the Pages site under 1 GB)
        self.V['shotnote'] = ('3D shots are recorded frame by frame from Section 3\'s own lesson page (aero/?rec=1): the site\'s Cessna '
                              'model, its force arrows, lines, airflow and vortex markers, and its diagram cards, driven by the lesson steps\' '
                              'own code (no AI footage; saz, Dec 15 2026). Boards are drawn by the site\'s demo mode. Arrows, airflow, '
                              'vortices and curves show directions and shapes, not measured sizes. Numbers on screen are the ones the voice '
                              'says; the page\'s other numbers are hidden while recording.')


def aero(step=None, view=None, acts=(), cards=None, lab=None, orbit=None, zoom=None, rect=None, set=None, phase=None, defs=None,
         insetnum=None, tags=None, iw=None, hide=None, gaugenum=None, dots=None, ipos=None):
    c = {}
    if ipos: c['ipos'] = ipos
    if gaugenum: c['gaugenum'] = gaugenum
    if dots: c['dots'] = dots
    if hide: c['hide'] = hide
    if iw: c['iw'] = iw
    if step: c['step'] = step
    if phase: c['phase'] = phase
    if set: c['set'] = set
    if view: c['view'] = view
    if defs: c['defs'] = defs
    if rect: c['rect'] = rect
    if orbit: c['orbit'] = orbit
    if zoom: c['zoom'] = zoom
    if acts: c['acts'] = list(acts)
    if cards: c['cards'] = cards
    if lab: c['lab'] = lab
    if insetnum: c['insetnum'] = insetnum
    if tags: c['tags'] = tags
    return c


# acts
def run(t, i): return {'t': t, 'run': i}
def slide(t, v, dur=2.0): return {'t': t, 'slide': v, 'dur': dur}
def seg(t, v): return {'t': t, 'seg': v}
def emph(t, key, secs=1.8): return {'t': t, 'emph': key, 'secs': secs}
def look(t, name): return {'t': t, 'view': name}
def put(t, **o): return {'t': t, 'set': o}
def trynow(t): return {'t': t, 'try': True}
def pick(t, lines): return {'t': t, 'pick': list(lines)}
def check(t): return {'t': t, 'check': True}


def ok(t, yaw=0, pitch=0): return {'t': t, 'yaw': yaw, 'pitch': pitch}
def zk(t, k): return {'t': t, 'k': k}
def gauges(t0, t1, *only): return {'t': [t0, t1], **({'only': list(only)} if only else {})}
def lab_(t0, t1, text): return {'t': [t0, t1], 'text': text}


def hfboard(kicker, title, items, **kw):
    c = board(kicker, title, items, **kw); c['train'] = TRAIN; return c
