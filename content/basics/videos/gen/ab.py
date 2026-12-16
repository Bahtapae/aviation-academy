"""Section 2 (Airplane basics) video helpers: Section 2's own part data and views, in the 3D demo's C172S frame."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vb
from vb import *

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
ABROOT = os.path.join(REPO, 'content/basics/videos')
P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts.json')))
PART = {p['id']: p for p in P['PARTS']}
SEAT = (2.72, 1.76, -0.27)          # walk/main.js SEAT.pos, build coordinates
TRAIN = 'For training. Your own airplane’s POH is the one that counts.'
END = 'Airplane Basics'
EMPTY = {'seats': {'pilot': 0, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 44}


def B(s, h, r):
    """Section 2's build coordinates (s metres aft of the spinner, h up, r toward the right wing) to the C172S frame."""
    return [round(-r, 3), round(h, 3), round(-s, 3)]


def view(pid, t=0, **kw):
    """a camera key at part pid's own Section 2 view"""
    v = PART[pid]['view']
    if v['kind'] == 'out': k = {'t': t, 'pos': B(*v['from']), 'at': B(*v['at']), 'fov': v['fov']}
    else:
        l = v.get('lean', [0, 0, 0]); k = {'t': t, 'pos': B(SEAT[0] - l[0], SEAT[1] + l[1], SEAT[2] + l[2]), 'at': B(*v['at']), 'fov': v['fov']}
    k.update(kw); return k


def nodes(pid, both=False):
    p = PART[pid]; return p['nodes'] + (p['alias'] if both else [])


def lit(t0, t1, *pids, both=False, through=False, extra=()):
    n = []
    for pid in pids: n += nodes(pid, both)
    d = {'t': [t0, t1], 'names': n + list(extra)}
    if through: d['through'] = True
    return d


class ABVideo(Video):
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        super().__init__(ABROOT + '/' + folder, id, module, n, type, title, music, poster, verify)
        self.V['endcard'] = END
        self.V['course'] = 'basics'
        self.V['shotnote'] = ('All shots are 3D renders of the site\'s own Cessna model (models/c172s.glb), in the Section 3 airport '
                              'or in the air, or boards drawn by the site\'s demo mode; all recorded frame by frame (no AI footage; '
                              'saz, Dec 15 2026). No scenario data is used. Numbers on boards and labels are the ones the voice says; placards and '
                              'dial markings printed on the model are part of the airplane.')


def abboard(kicker, title, items, **kw):
    c = board(kicker, title, items, **kw); c['train'] = TRAIN; return c


import math

# the airplane in the air for the axes and control shots (verified Dec 16: +roll right wing down, +pitch nose up,
# +yaw nose right); a world camera stands still while the airplane turns about its own axes
AIR = {'x': -1700, 'z': 0, 'h': 120, 'hdg': 0.35}


def W(f, s, u, place=AIR):
    """a world point f metres ahead of the airplane's origin, s to its LEFT, u above it (heading place['hdg'])"""
    h = place['hdg']; return [round(place['x'] + f * math.cos(h) + s * math.sin(h), 3), round(place['h'] + u, 3), round(place['z'] + f * math.sin(h) - s * math.cos(h), 3)]


def wkey(t, f, s, u, at=(-3.3, 0, 0.9), fov=40, **kw):
    """a world camera key: eye at (f, s, u) from the airplane, looking at (f, s, u) = at"""
    k = {'t': t, 'pos': W(f, s, u), 'at': W(*at), 'fov': fov}; k.update(kw); return k


def ckey(t, pos, at, fov=40, **kw):
    k = {'t': t, 'pos': list(pos), 'at': list(at), 'fov': fov}; k.update(kw); return k


def orbit(times, centre, r, h, a0, a1, fov=40, at_h=None):
    """camera keys round the airplane (C172S frame) at the given times (numbers or cues): azimuth a in degrees from the
    nose toward the left wing, evenly spread from a0 to a1; the middle keys run at an even speed"""
    keys, n = [], len(times) - 1
    for i, t in enumerate(times):
        a = math.radians(a0 + (a1 - a0) * i / n)
        keys.append({'t': t, 'pos': [round(centre[0] + r * math.sin(a), 3), h, round(centre[2] + r * math.cos(a), 3)],
                     'at': [centre[0], at_h if at_h is not None else centre[1], centre[2]], 'fov': fov, **({'ease': 'linear'} if 0 < i < n else {})})
    return keys


# Section 2's parts grouped as the five big pieces (PHAK p. 3-3)
FUSELAGE = ['Fuselage']
WINGS = ['Wing_L', 'Wing_R']
EMPENNAGE = ['Horizontal_Stabilizer', 'Vertical_Fin', 'Dorsal_Fin', 'Elevator_L', 'Elevator_R', 'Rudder', 'Elevator_Trim_Tab']
GEAR = ['Main_Gear_Leg_L', 'Main_Gear_Leg_R', 'Main_Tire_L', 'Main_Tire_R', 'Main_Wheel_L', 'Main_Wheel_R', 'Wheel_Fairing_L', 'Wheel_Fairing_R',
        'Nose_Tire', 'Nose_Wheel', 'Nose_Wheel_Fairing', 'Nose_Gear_Fork', 'Nose_Gear_Strut_Barrel', 'Nose_Gear_Torque_Links']
POWER = ['Cowl_Upper', 'Cowl_Lower', 'Propeller', 'Spinner']


def L(t0, t1, names, **kw):
    d = {'t': [t0, t1], 'names': list(names)}; d.update(kw); return d


def lab(t0, t1, text, at, dx=0, dy=0, kind=None):
    d = {'t': [t0, t1], 'text': text, 'at': list(at), 'dx': dx, 'dy': dy}
    if kind: d['kind'] = kind
    return d
