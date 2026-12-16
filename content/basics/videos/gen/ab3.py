"""Section 2 (Airplane basics) videos, module 3: the flight instruments, the pitot-static and vacuum systems, the magnetic
compass, the stall warning and the lights (5 videos). Writes content/basics/videos/03-instruments/v1..v5/video.json.
Facts: PHAK 25C ch. 8; AFH 3C ch. 2 and 11; 14 CFR 91.205, 91.209; ACS 6C Tasks I.B and I.G; the 172S POH only where
Section 2 already uses it (flagged VERIFY)."""
from ab import *

F = '03-instruments'
FLT = {'x': -2400, 'z': 2600, 'h': 1050, 'hdg': 0.6}

# the instruments, in the C172S frame (x toward the pilot's left)
I = {'asi': [0.4, 1.41, -1.86], 'ai': [0.3, 1.4, -1.87], 'alt': [0.21, 1.4, -1.87],
     'tc': [0.4, 1.31, -1.86], 'hi': [0.3, 1.3, -1.87], 'vsi': [0.21, 1.31, -1.86],
     'compass': [0, 1.85, -2.03], 'tach': [0.2, 1.2, -1.86], 'oil': [0.49, 1.38, -1.86], 'fuel': [0.49, 1.44, -1.86],
     'vacamm': [0.49, 1.235, -1.86], 'ann': [0.3, 1.49, -1.93]}
NODE = {'asi': 'Airspeed_Indicator', 'ai': 'Attitude_Indicator', 'alt': 'Altimeter', 'tc': 'Turn_Coordinator', 'hi': 'Heading_Indicator',
        'vsi': 'Vertical_Speed_Indicator', 'compass': 'Magnetic_Compass', 'tach': 'Tachometer', 'oil': 'Oil_Temp_Pressure_Gauge',
        'fuel': 'Fuel_Quantity_Gauge', 'vacamm': 'Vacuum_Ammeter_Gauge', 'ann': 'Annunciator_Panel'}

PANEL = ([0.3, 1.62, -2.62], [0.3, 1.37, -1.87], 30)          # the six and the left column, from just ahead of the seat
WIDE = ([0.27, 1.74, -2.75], [0.3, 1.45, -1.6], 62)            # the seat: panel, windshield and compass
# outside views (camera, target, fov)
PITOT = ([2.85, 1.6, -1.85], [2.25, 1.99, -2.45], 32)
STATIC = ([1.25, 1.2, -1.25], [0.56, 1.15, -1.7], 26)
STALL = ([2.45, 2.15, -1.25], [1.88, 2.11, -2.02], 26)
BEACON = ([4.0, 3.3, -10.6], [0, 2.3, -7.5], 30)              # the fin from behind and to the left, beacon on top
SEAT2 = ([0.27, 1.72, -2.75], [0.2, 1.56, -1.6], 52)         # the seat, aimed a little up: the heading indicator and the whole compass
LIGHTSV = ([3.2, 5.6, -15.5], [0, 1.7, -3.6], 36)             # high behind: both wingtips, the tail and the beacon in one frame
NAVL = ([6.4, 2.5, -2.0], [5.39, 2.19, -2.94], 38)
NAVR = ([-6.4, 2.5, -2.0], [-5.39, 2.19, -2.94], 38)
LAND = ([1.95, 1.72, -0.55], [1.45, 2.03, -2.0], 28)        # in front of and below the left wing's leading edge
LIGHTS_ALL = ['Beacon_Light', 'Strobe_Light_L', 'Strobe_Light_R', 'Nav_Light_L', 'Nav_Light_R', 'Tail_Position_Light', 'Landing_Light_Lens']
ON = lambda t0, t1, *ks: [{'k': k, 't': [t0, t1], 'to': 1} for k in ks]


def at(t, v, fov=None):
    """a camera key at view v = (pos, at, fov)"""
    return ckey(t, v[0], v[1], fov or v[2])


def ic(t, name, fov=15, back=None, up=None):
    """a camera key close on one instrument, from just above and behind it (the suction gauge from higher up, over the yoke)"""
    p = I[name]; ub = (0.22, 0.40) if name == 'vacamm' else (0.07, 0.46)
    up = ub[0] if up is None else up; back = ub[1] if back is None else back
    return ckey(t, [p[0] - (0.02 if name == 'vacamm' else 0), p[1] + up, p[2] - back], p, fov)


def ring(t0, t1, *names, pad=1.25):
    return L(t0, t1, [NODE[n] for n in names], ring=True, pad=pad)


def rings(t0, t1, *names, pad=1.25):
    """one ring per instrument (a single ring round several would take in their neighbours too)"""
    return [L(t0, t1, [NODE[n]], ring=True, pad=pad) for n in names]


def set0(**kw):
    """instrument and switch values from the first frame"""
    return [{'k': k, 't': [0, 0.01], 'to': v} for k, v in kw.items()]


def ilab(t0, t1, text, name, dx=0, dy=-70):
    return lab(t0, t1, text, I[name], dx, dy)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = ABVideo(F + '/v1', 'ab-3-v1', 3, 1, 'Why it matters', 'Why the instruments matter', music=0, poster=40.0,
                verify=['Where this airplane\'s pitot tube (under the left wing) and static port (on the left side of the fuselage) are is from the Cessna 172S POH as Section 2 cites it (pp. 4-7, 4-9, 7-41); the POH was not re-opened for this video.'])
    c = v.cue
    i1 = v.line('i1', "Look outside and you can see a lot: the horizon, the ground, other traffic. But you can't see your exact airspeed, your altitude, or whether you're slowly climbing. That's the instruments' job.")
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in flight over farmland, the camera moving in toward the windshield',
           'plane3d', {'place': FLT, 'fly': {'v': 55}, 'prop': 2100, 'load': LOAD_PILOT, 'grade': WARM,
                       'cam': [ckey(0, [9.5, 2.4, 4.5], [0, 1.2, -2.6], 38), ckey('@end', [3.6, 2.3, 0.6], [0.2, 1.6, -2.3], 42)]},
           [i1], sfx=CRUISE)

    i2 = v.line('i2', "The Pilot's Handbook of Aeronautical Knowledge puts it plainly: to fly safely, you need to understand what the flight instruments tell you, and to recognize when one of them is wrong.", 'phak-8-1')
    i3 = v.line('i3', 'Six main instruments sit right in front of you. Three of them work from air pressure: the airspeed indicator, the altimeter and the vertical speed indicator. The other three use spinning gyroscopes.', 'phak-8-1', 'phak-8-16')
    v.shot('TEACH', 'The instruments', '3D from the seat in flight: the panel and the windshield, then the six instruments, the air-pressure three ringed, then the gyro three',
           'plane3d', {'place': FLT, 'fly': {'v': 55}, 'prop': 2100, 'load': EMPTY,
                       'cam': [at(0, WIDE), at(c('i3', off=-0.6), WIDE), at(c('i3', off=1.4), PANEL), at('@end', PANEL, 28)],
                       'rig': set0(master=1, airspeed=105, altitude=3500, heading=200),
                       'parts': [ring(c('i3', 'the airspeed indicator', off=-0.5), c('i3', 'The other three', off=-0.2), 'asi'),
                                 ring(c('i3', 'the altimeter', off=-0.4), c('i3', 'The other three', off=-0.2), 'alt'),
                                 ring(c('i3', 'the vertical speed indicator', off=-0.8), c('i3', 'The other three', off=-0.2), 'vsi'),
                                 *rings(c('i3', 'The other three', off=0.2), '@end', 'ai', 'tc', 'hi')]},
           [i2, i3], sfx=CRUISE)

    i4 = v.line('i4', 'Those air-pressure instruments get their air from two small openings outside: the pitot tube under the left wing, and the static port on the side of the fuselage.', 'phak-8-1', 'phak-8-2', 'poh-172s')
    i5 = v.line('i5', 'If one of them is blocked, the instruments can be wrong. A blocked static port can freeze the altimeter. That is why you check both openings before every flight.', 'phak-8-10', 'phak-8-11')
    v.shot('TEACH', 'Where the air comes in', '3D on the ramp: the pitot tube lit under the left wing, then the static port lit on the side of the fuselage',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.5,
                       'cam': [ckey(0, [4.6, 1.5, 1.4], [1.8, 1.7, -2.4], 46), ckey(c('i4', 'the pitot tube', off=-0.6), [4.4, 1.5, 1.2], [1.8, 1.7, -2.4], 46),
                               at(c('i4', 'the pitot tube', off=0.6), PITOT), at(c('i4', 'and the static port', off=-0.6), PITOT),
                               at(c('i4', 'and the static port', off=0.6), STATIC), at(c('i5', 'That is why', off=-0.4), STATIC, 30),
                               ckey(c('i5', 'That is why', off=0.8), [3.6, 1.4, 0.6], [1.2, 1.55, -2.2], 46), ckey('@end', [3.5, 1.4, 0.4], [1.2, 1.55, -2.2], 46)],
                       'parts': [L(c('i4', 'the pitot tube', off=-0.3), c('i4', 'and the static port', off=-0.1), nodes('pitot')),
                                 L(c('i4', 'and the static port', off=0.4), c('i5', 'That is why', off=-0.1), nodes('static')),
                                 L(c('i5', 'That is why', off=0.6), '@end', nodes('pitot') + nodes('static'))],
                       'labels': [lab(c('i4', 'the pitot tube', off=0.6), c('i4', 'and the static port', off=-0.1), 'Pitot tube', [2.25, 1.99, -2.45], 0, 70),
                                  lab(c('i4', 'and the static port', off=0.6), c('i5', 'That is why', off=-0.1), 'Static port', [0.56, 1.15, -1.7], 0, -70)]},
           [i4, i5], sfx=WIND)

    i6 = v.line('i6', 'On the checkride, the examiner can ask about the pitot-static system, the vacuum system and the instruments they feed, and how a failure would show up.', 'acs-systems', 'acs-systems-k2')
    i7 = v.line('i7', "You're also expected to know which instruments and equipment the rules require for day and night flight under visual flight rules, and that includes the lights.", 'acs-equip', 'cfr-91-205')
    v.shot('TEACH', 'On the checkride', 'Board: the ACS items this module covers',
           'board', abboard('Private Pilot ACS', 'What you need to know', [
               item(c('i6', 'the pitot-static system', off=-0.3), 'Pitot-static system', 'Airspeed, altitude, vertical speed'),
               item(c('i6', 'the vacuum system', off=-0.3), 'Vacuum system', 'The gyro instruments it spins'),
               item(c('i6', 'and how a failure', off=-0.3), 'Failures', 'How a problem shows up', tone='amber'),
               item(c('i7', off=-0.2), 'Required equipment', 'Day and night VFR, lights included')], cols=2),
           [i6, i7])

    i8 = v.line('i8', 'So this module covers the instruments, where their information comes from, the stall warning and the lights.')
    i9 = v.line('i9', "By the end, you'll know what each instrument tells you, what can make it wrong, and how to check it before you fly.")
    v.shot('SCENE', 'This module', '3D on the ramp: the camera circling the Cessna with its lights on, the stall warning inlet lit, then the lights',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': orbit([0, c('i8', 'the stall warning', off=-0.2), c('i8', 'and the lights.', off=-0.2), c('i9'), '@end'], [0, 1.4, -2.6], 9.5, 2.9, 20, 75, fov=44),
                       'rig': set0(master=1, beacon=1, nav_lights=1, strobe=1),
                       'parts': [L(c('i8', 'the stall warning', off=-0.2), c('i8', 'and the lights.', off=-0.3), nodes('stall')),
                                 L(c('i8', 'and the lights.', off=-0.2), c('i9', off=0.6), LIGHTS_ALL)]},
           [i8, i9], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = ABVideo(F + '/v2', 'ab-3-v2', 3, 2, 'Key terms', 'Key terms: instruments, pitot-static and lights', music=1, poster=14.0,
                verify=['That the stall warning inlet sounds a horn as the wing nears a stall is from the Cessna 172S POH as Section 2 cites it (p. 7-46); the POH was not re-opened for this video.',
                        'That the white wingtip strobes and the red beacon make up this airplane\'s anticollision lights is from the Cessna 172S POH as Section 2 cites it (p. 7-37); the POH was not re-opened for this video.',
                        'That the landing light is in the left wing is from the Cessna 172S POH as Section 2 cites it (p. 7-37); the POH was not re-opened for this video.',
                        'The layout of this airplane\'s panel (engine and system gauges down the left side, the tachometer below the six, the annunciator panel across the top) and the pitot tube under the left wing are from the Cessna 172S POH as Section 2 cites it (pp. 2-6, 4-7, 7-35, 7-41) and the model; the POH was not re-opened for this video.'])
    c = v.cue
    k1 = v.line('k1', 'The six main flight instruments sit in two rows. Top row: the airspeed indicator, in knots; the attitude indicator, a picture of your nose and wings against the horizon; and the altimeter, your height above sea level.', 'phak-8-3', 'phak-8-8', 'phak-8-18')
    k2 = v.line('k2', 'Bottom row: the turn coordinator, which shows how fast you are turning, with a ball that shows whether the turn is coordinated; the heading indicator; and the vertical speed indicator, your climb or descent in feet per minute.', 'phak-8-7', 'phak-8-17', 'phak-8-19')
    rows = [('k1', 'the airspeed indicator', 'asi', 'Airspeed indicator'), ('k1', 'the attitude indicator', 'ai', 'Attitude indicator'), ('k1', 'and the altimeter', 'alt', 'Altimeter'),
            ('k2', 'the turn coordinator', 'tc', 'Turn coordinator'), ('k2', 'the heading indicator', 'hi', 'Heading indicator'), ('k2', 'and the vertical speed', 'vsi', 'Vertical speed indicator')]
    nxt = [c(r[0], r[1], off=-0.3) for r in rows[1:]] + ['@end']
    parts, labels = [], []
    for (lid, w, n, name), t1 in zip(rows, nxt):
        t0 = c(lid, w, off=-0.3); parts.append(ring(t0, t1, n)); labels.append(ilab(t0, t1, name, n, 0, -88 if n in ('asi', 'ai', 'alt') else 88))
    v.shot('TEACH', 'The six', '3D from the seat: the six flight instruments, each ringed and named as it is said',
           'plane3d', {'load': EMPTY,
                       'cam': [at(0, PANEL, 32), at('@end', PANEL, 27)],
                       'rig': set0(master=1, heading=330),
                       'parts': parts, 'labels': labels},
           [k1, k2])

    k3 = v.line('k3', 'Up at the top of the windshield is the magnetic compass: two small magnets on a float, in a bowl of fluid, lining up with the Earth\'s magnetic field.', 'phak-8-23')
    k4 = v.line('k4', 'Down the left side are the engine and system gauges: fuel quantity, oil temperature and pressure, and the suction gauge and ammeter. Below the six is the tachometer, which shows engine {RPM|R P M}.', 'phak-7-5', 'phak-7-17', 'phak-7-31', 'phak-8-16', 'poh-172s')
    k5 = v.line('k5', 'And across the top, the annunciator panel: a row of warning lights.', 'afh-2-5', 'poh-172s')
    v.shot('TEACH', 'Compass and gauges', '3D from the seat: the compass ringed, then the left column of gauges, the tachometer and the annunciator panel',
           'plane3d', {'load': EMPTY,
                       'cam': [at(0, WIDE, 56), at(c('k4', off=-0.4), WIDE, 56), ckey(c('k4', off=0.8), [0.42, 1.6, -2.62], [0.42, 1.35, -1.87], 30),
                               ckey(c('k5', off=-0.2), [0.36, 1.6, -2.62], [0.34, 1.38, -1.87], 32), ckey('@end', [0.34, 1.62, -2.66], [0.32, 1.4, -1.9], 32)],
                       'rig': set0(master=1, fuel_L=20, fuel_R=20, heading=330),
                       'parts': [ring(c('k3', off=0.2), c('k4', off=-0.3), 'compass', pad=1.5),
                                 ring(c('k4', 'fuel quantity', off=-0.3), c('k4', 'Below the six', off=-0.2), 'fuel'),
                                 ring(c('k4', 'oil temperature', off=-0.3), c('k4', 'Below the six', off=-0.2), 'oil'),
                                 ring(c('k4', 'and the suction gauge', off=-0.3), c('k4', 'Below the six', off=-0.2), 'vacamm'),
                                 ring(c('k4', 'Below the six', off=0.1), c('k5', off=-0.2), 'tach'),
                                 L(c('k5', 'the annunciator', off=-0.3), '@end', [NODE['ann']])],
                       'labels': [lab(c('k3', off=0.2), c('k4', off=-0.3), 'Magnetic compass', I['compass'], 0, 80)]},
           [k3, k4, k5])

    k6 = v.line('k6', 'Outside, the pitot tube under the left wing faces into the wind and picks up ram air. Only the airspeed indicator uses it.', 'phak-8-2', 'poh-172s')
    k7 = v.line('k7', 'The static port, on the side of the fuselage, feels the still air pressure around you. The altimeter, the vertical speed indicator and the airspeed indicator all use it.', 'phak-8-2', 'phak-8-3')
    k8 = v.line('k8', "In the left wing's leading edge is the stall warning inlet. As the wing nears a stall, it sounds a horn in the cabin.", 'poh-172s')
    v.shot('TEACH', 'Pitot, static, stall warning', '3D on the ramp: the pitot tube, the static port and the stall warning inlet, each lit and named',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.5,
                       'cam': [at(0, PITOT, 34), at(c('k7', off=-0.6), PITOT, 30), at(c('k7', off=0.6), STATIC), at(c('k8', off=-0.6), STATIC, 30),
                               at(c('k8', off=0.6), STALL, 28), at('@end', STALL, 24)],
                       'parts': [L(c('k6', off=0.3), c('k7', off=-0.1), nodes('pitot')), L(c('k7', off=0.5), c('k8', off=-0.1), nodes('static')),
                                 L(c('k8', off=0.5), '@end', nodes('stall'))],
                       'labels': [lab(c('k6', off=0.3), c('k7', off=-0.1), 'Pitot tube', [2.25, 1.99, -2.45], 0, 70),
                                  lab(c('k7', off=0.5), c('k8', off=-0.1), 'Static port', [0.56, 1.15, -1.7], 0, -70),
                                  lab(c('k8', off=0.5), '@end', 'Stall warning inlet', [1.88, 2.11, -2.02], 0, 70)]},
           [k6, k7, k8], sfx=WIND)

    k9 = v.line('k9', 'Last, the lights. The red beacon on the tail and the white strobes on the wingtips are the anticollision lights.', 'afh-11-6', 'poh-172s')
    k10 = v.line('k10', 'The position lights are red on the left wingtip, green on the right, and white on the tail.', 'afh-11-6')
    v.shot('TEACH', 'Lights', '3D on the ramp, lights on: the beacon on the fin, then the whole airplane from behind, each light ringed as it is said',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [at(0, BEACON, 32), at(c('k9', 'and the white strobes', off=-0.9), BEACON, 28),
                               at(c('k9', 'and the white strobes', off=0.6), LIGHTSV, 38), at('@end', LIGHTSV, 34)],
                       'rig': set0(master=1, beacon=1, strobe=1) + ON(c('k10', off=-0.3), c('k10', off=-0.2), 'nav_lights'),
                       'parts': [L(c('k9', 'The red beacon', off=-0.2), c('k9', 'and the white strobes', off=-0.1), ['Beacon_Light'], ring=True, pad=4),
                                 L(c('k9', 'and the white strobes', off=0.5), c('k10', off=-0.1), ['Strobe_Light_L'], ring=True, pad=16),
                                 L(c('k9', 'and the white strobes', off=0.5), c('k10', off=-0.1), ['Strobe_Light_R'], ring=True, pad=16),
                                 L(c('k10', 'red on the left', off=-0.2), '@end', ['Nav_Light_L'], ring=True, pad=16),
                                 L(c('k10', 'green on the right', off=-0.2), '@end', ['Nav_Light_R'], ring=True, pad=16),
                                 L(c('k10', 'and white on the tail', off=-0.2), '@end', ['Tail_Position_Light'], ring=True, pad=16)]},
           [k9, k10], sfx=WIND)

    k11 = v.line('k11', 'And the landing light is in the left wing.', 'poh-172s')
    v.shot('TEACH', 'Landing light', '3D on the ramp: the landing light in the left wing, lit',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [at(0, LAND, 30), at('@end', LAND, 25)],
                       'rig': set0(master=1, beacon=1, strobe=1, nav_lights=1),
                       'parts': [L(c('k11', off=0.3), '@end', ['Landing_Light_Lens'])],
                       'labels': [lab(c('k11', 'the landing light', off=0.0), '@end', 'Landing light', [1.45, 2.03, -2.0], 0, 80)]},
           [k11], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = ABVideo(F + '/v3', 'ab-3-v3', 3, 3, 'How it works', 'How the instruments work', music=2, poster=30.0,
                verify=['That this airplane\'s attitude and heading indicators are driven by an engine-driven vacuum pump is from the Cessna 172S POH as Section 2 cites it (pp. 7-43, 7-45). That its turn coordinator is electric is from the model\'s own dial (it reads D.C. ELEC.) and the usual layout in PHAK p. 8-16; Section 2 gives no POH page for it. The POH was not re-opened for this video.',
                        'How this airplane\'s stall warning works (air drawn through the inlet sounds a horn; no electricity) is from the Cessna 172S POH as Section 2 cites it (p. 7-46); the POH was not re-opened for this video.'])
    c = v.cue
    h1 = v.line('h1', 'As you fly, the pitot tube feels the push of the air rushing into it. The static port, on the side, feels only the still air around you.', 'phak-8-2')
    v.shot('TEACH', 'Two pressures', '3D on the ramp: the pitot tube lit, then the static port lit',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.5,
                       'cam': [at(0, PITOT, 34), at(c('h1', 'The static port', off=-0.6), PITOT, 30), at(c('h1', 'The static port', off=0.6), STATIC), at('@end', STATIC, 30)],
                       'parts': [L(c('h1', 'the pitot tube', off=-0.2), c('h1', 'The static port', off=-0.1), nodes('pitot')),
                                 L(c('h1', 'The static port', off=0.5), '@end', nodes('static'))],
                       'labels': [lab(c('h1', 'the pitot tube', off=-0.2), c('h1', 'The static port', off=-0.1), 'Ram air', [2.25, 1.99, -2.45], 0, 70),
                                  lab(c('h1', 'The static port', off=0.5), '@end', 'Still air', [0.56, 1.15, -1.7], 0, -70)]},
           [h1], sfx=WIND)

    h2 = v.line('h2', 'The airspeed indicator compares the two. The faster you go, the bigger the difference, and the further the needle moves.', 'phak-8-8')
    h3 = v.line('h3', 'The altimeter has sealed wafers inside. As you climb and the air pressure drops, they expand and turn the hands. It only reads correctly once you set the current altimeter setting in the small window.', 'phak-8-3', 'phak-8-4')
    h4 = v.line('h4', 'The vertical speed indicator shows how fast that pressure is changing. In this climb, about {500|five hundred} feet a minute. Level, it reads zero.', 'phak-8-7')
    v.shot('TEACH', 'The air-pressure three', '3D from the seat in a climb: the airspeed needle moving, the altimeter hands turning, the vertical speed needle',
           'plane3d', {'place': FLT, 'fly': {'v': 50, 'climb': 2.5, 'pitch': 0.08}, 'prop': 2300, 'load': EMPTY,
                       'cam': [at(0, PANEL, 32), at(c('h2', off=0.2), PANEL, 32), ic(c('h2', 'The faster', off=-0.4), 'asi', 17), ic(c('h3', off=-0.4), 'asi', 17),
                               ic(c('h3', off=0.6), 'alt', 17), ic(c('h4', off=-0.4), 'alt', 17), ic(c('h4', off=0.6), 'vsi', 17), ic('@end', 'vsi', 18)],
                       'rig': set0(master=1, airspeed=70, altitude=3000, heading=200, pitch=4) +
                              [{'k': 'airspeed', 't': [c('h2', 'The faster', off=0.0), c('h2', 'the further the needle', off=0.6)], 'to': 105},
                               {'k': 'altitude', 't': [c('h3', 'As you climb', off=0.0), c('h3', 'turn the hands.', off=0.4)], 'to': 3600},
                               {'k': 'vspeed', 't': [c('h4', 'In this climb', off=-0.4), c('h4', 'In this climb', off=0.6)], 'to': 500},
                               {'k': 'vspeed', 't': [c('h4', 'Level,', off=-0.2), c('h4', 'Level,', off=0.8)], 'to': 0}],
                       'parts': [ring(c('h2', off=0.0), c('h3', off=-0.2), 'asi'), ring(c('h3', off=0.4), c('h4', off=-0.2), 'alt'), ring(c('h4', off=0.4), '@end', 'vsi')]},
           [h2, h3, h4], sfx=CRUISE)

    h5 = v.line('h5', 'The attitude and heading indicators each have a spinning gyroscope inside. A spinning wheel holds its position in space, so as the airplane banks and turns around it, the instrument shows it.', 'phak-8-15')
    h6 = v.line('h6', 'In this airplane, a vacuum pump on the engine spins those two, and the suction gauge shows it is working. If suction is low, they may not give you reliable information.', 'phak-8-16', 'poh-172s')
    h7 = v.line('h7', 'The turn coordinator runs on electricity instead, so one failure cannot take out all your bank information.', 'phak-8-16', 'poh-172s')
    h8 = v.line('h8', 'Gyros also drift slowly, so about every fifteen minutes, you line the heading indicator up with the compass.', 'phak-8-15', 'phak-8-22')
    h9 = v.line('h9', 'The compass itself is just magnets on a float. But it is only accurate in straight, level flight at a steady speed. In turns, or when you speed up or slow down, it swings.', 'phak-8-22', 'phak-8-23', 'phak-8-26', 'phak-8-27')
    v.shot('TEACH', 'The gyros and the compass', '3D from the seat in a right turn: the attitude and heading indicators ringed, the suction gauge, the turn coordinator, then the compass',
           'plane3d', {'place': FLT, 'fly': {'v': 55, 'turn': 0.0524, 'bank': 0.3}, 'prop': 2100, 'load': EMPTY,
                       'cam': [at(0, WIDE, 60), at(c('h5', 'so as the airplane', off=-0.4), WIDE, 60), ckey(c('h5', 'so as the airplane', off=1.0), [0.3, 1.6, -2.55], [0.32, 1.36, -1.87], 30),
                               ckey(c('h6', 'and the suction gauge', off=-0.6), [0.3, 1.6, -2.55], [0.32, 1.36, -1.87], 30), ic(c('h6', 'and the suction gauge', off=0.4), 'vacamm', 16),
                               ic(c('h7', off=-0.6), 'vacamm', 16), ic(c('h7', off=0.5), 'tc', 18), ic(c('h8', off=-0.6), 'tc', 18), ic(c('h8', off=0.5), 'hi', 18),
                               ic(c('h8', 'you line', off=-0.4), 'hi', 18), at(c('h8', 'you line', off=1.0), WIDE, 50), at('@end', WIDE, 50)],
                       'rig': set0(master=1, airspeed=105, altitude=3500, heading=200, bank=17, turn_rate=1) +
                              [{'k': 'heading', 't': [0.02, '@end'], 'to': 200 + 0.0524 * 57.3 * 110}],
                       'parts': [*rings(c('h5', off=0.2), c('h6', 'and the suction gauge', off=-0.2), 'ai', 'hi'),
                                 ring(c('h6', 'and the suction gauge', off=0.2), c('h7', off=-0.2), 'vacamm'),
                                 ring(c('h7', off=0.3), c('h8', off=-0.2), 'tc'), ring(c('h8', off=0.3), c('h8', 'you line', off=0.8), 'hi'),
                                 ring(c('h8', 'with the compass', off=-0.3), '@end', 'compass', pad=1.5)]},
           [h5, h6, h7, h8, h9], sfx=CRUISE)

    h10 = v.line('h10', "This airplane's stall warning runs on air too. Near a stall, low pressure at the wing's leading edge draws air through this inlet, and that sounds the horn.", 'poh-172s')
    v.shot('TEACH', 'Stall warning', '3D on the ramp: the stall warning inlet in the left wing lit',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [4.3, 2.6, 1.2], [2.0, 2.1, -2.0], 40), ckey(c('h10', 'draws air', off=-0.6), [3.1, 2.3, -0.6], [1.88, 2.11, -2.02], 32), at('@end', STALL, 24)],
                       'parts': [L(c('h10', off=0.4), '@end', nodes('stall'))],
                       'labels': [lab(c('h10', 'through this inlet', off=-0.5), '@end', 'Stall warning inlet', [1.88, 2.11, -2.02], 0, 70)]},
           [h10], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = ABVideo(F + '/v4', 'ab-3-v4', 3, 4, 'Watch it done', 'Check the instruments and lights', music=3, poster=40.0,
                verify=['The stall warning test (a clean handkerchief over the opening, a gentle draw of air, the horn sounds) is from the Cessna 172S POH preflight checklist as Section 2 cites it (p. 4-10); the POH was not re-opened for this video.'])
    c = v.cue
    w1 = v.line('w1', "Here's the instrument and lights part of the preflight, following the Airplane Flying Handbook. It starts in the cabin.", 'afh-2-5')
    w2 = v.line('w2', 'Look at each instrument. The gyro instruments run on air, so their faces should be clear: haze can mean a leak.', 'afh-2-5')
    w3 = v.line('w3', 'With the master switch on, check the fuel gauges and the annunciator panel, and turn the lights on for a quick look at each one outside.', 'afh-2-5', 'afh-11-8')
    w4 = v.line('w4', 'The airspeed indicator should read zero. Set the altimeter to the current setting: it should show the field elevation, within {75|seventy-five} feet. The vertical speed should read zero. And the compass should be full of fluid, with no bubbles.', 'afh-2-5', 'phak-8-7')
    v.shot('TEACH', 'The cabin', '3D from the seat on the ramp: the gyro faces, the master switch and the fuel gauges and annunciator, then the airspeed, altimeter, vertical speed and compass',
           'plane3d', {'load': EMPTY,
                       'cam': [at(0, PANEL, 32), at(c('w3', off=-0.4), PANEL, 30), ckey(c('w3', off=0.6), [0.35, 1.64, -2.87], [0.42, 1.25, -1.94], 34),
                               ckey(c('w3', 'and the annunciator', off=-0.5), [0.35, 1.62, -2.7], [0.38, 1.4, -1.9], 30), ckey(c('w4', off=-0.5), [0.35, 1.62, -2.7], [0.38, 1.4, -1.9], 30),
                               ic(c('w4', off=0.5), 'asi', 17), ic(c('w4', 'Set the altimeter', off=-0.4), 'asi', 17), ic(c('w4', 'Set the altimeter', off=0.5), 'alt', 17),
                               ic(c('w4', 'The vertical speed', off=-0.4), 'alt', 17), ic(c('w4', 'The vertical speed', off=0.5), 'vsi', 17),
                               ic(c('w4', 'And the compass', off=-0.4), 'vsi', 17), at(c('w4', 'And the compass', off=0.6), WIDE, 48), at('@end', WIDE, 48)],
                       'rig': [{'k': 'master', 't': [c('w3', off=0.3), c('w3', off=0.6)], 'to': 1},
                               {'k': 'fuel_L', 't': [c('w3', off=0.7), c('w3', off=1.7)], 'to': 20}, {'k': 'fuel_R', 't': [c('w3', off=0.7), c('w3', off=1.7)], 'to': 20}] +
                              ON(c('w3', 'and turn the lights on', off=0.3), c('w3', 'and turn the lights on', off=0.4), 'beacon', 'nav_lights', 'strobe') + set0(heading=330),
                       'parts': [*rings(c('w2', 'The gyro instruments', off=-0.2), c('w3', off=-0.1), 'ai', 'hi'),
                                 L(c('w3', off=0.0), c('w3', 'check the fuel gauges', off=-0.1), nodes('master'), ring=True, pad=1.6),
                                 ring(c('w3', 'check the fuel gauges', off=-0.1), c('w3', 'and the annunciator', off=-0.1), 'fuel'),
                                 L(c('w3', 'and the annunciator', off=0.0), c('w4', off=-0.1), [NODE['ann']]),
                                 ring(c('w4', off=0.5), c('w4', 'Set the altimeter', off=-0.1), 'asi'),
                                 ring(c('w4', 'Set the altimeter', off=0.5), c('w4', 'The vertical speed', off=-0.1), 'alt'),
                                 ring(c('w4', 'The vertical speed', off=0.5), c('w4', 'And the compass', off=-0.1), 'vsi'),
                                 ring(c('w4', 'And the compass', off=0.6), '@end', 'compass', pad=1.5)]},
           [w1, w2, w3, w4])

    w5 = v.line('w5', 'Outside, take the cover off the pitot tube, and check that its openings are clear. Bugs and dirt can block it.', 'phak-8-2', 'phak-8-10')
    w6 = v.line('w6', 'Check that the static port is clear too.', 'phak-8-10')
    w7 = v.line('w7', "Look at the stall warning inlet for anything blocking it. This airplane's checklist also has you test it: cover the opening with a clean handkerchief, draw air through it gently, and listen for the horn.", 'poh-172s')
    v.shot('TEACH', 'Pitot, static, stall warning', '3D on the ramp: the pitot tube, the static port and the stall warning inlet lit in turn',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.5,
                       'cam': [at(0, PITOT, 34), at(c('w6', off=-0.6), PITOT, 30), at(c('w6', off=0.5), STATIC), at(c('w7', off=-0.6), STATIC, 30),
                               at(c('w7', off=0.6), STALL, 28), at('@end', STALL, 24)],
                       'rig': set0(master=1, beacon=1, nav_lights=1, strobe=1),
                       'parts': [L(c('w5', off=0.2), c('w6', off=-0.1), nodes('pitot')), L(c('w6', off=0.4), c('w7', off=-0.1), nodes('static')),
                                 L(c('w7', off=0.4), '@end', nodes('stall'))],
                       'labels': [lab(c('w5', off=0.2), c('w6', off=-0.1), 'Pitot tube', [2.25, 1.99, -2.45], 0, 70),
                                  lab(c('w6', off=0.4), c('w7', off=-0.1), 'Static port', [0.56, 1.15, -1.7], 0, -70),
                                  lab(c('w7', off=0.4), '@end', 'Stall warning inlet', [1.88, 2.11, -2.02], 0, 70)]},
           [w5, w6, w7], sfx=WIND)

    w8 = v.line('w8', 'As you walk around, look at every light. Tap each position light: if it blinks, find out why before you fly.', 'afh-11-8')
    w9 = v.line('w9', 'Then back in the cabin, the lights and the master go off until it is time to start.', 'afh-11-8')
    v.shot('TEACH', 'The lights', '3D on the ramp, lights on, from behind: the position lights ringed, then the lights and the master going off',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [at(0, LIGHTSV, 40), at(c('w9', off=-0.2), LIGHTSV, 35), at('@end', LIGHTSV, 33)],
                       'rig': set0(master=1, beacon=1, nav_lights=1, strobe=1) +
                              [{'k': k, 't': [c('w9', 'go off', off=-0.2), c('w9', 'go off', off=-0.1)], 'to': 0} for k in ('beacon', 'nav_lights', 'strobe')] +
                              [{'k': 'master', 't': [c('w9', 'go off', off=0.2), c('w9', 'go off', off=0.3)], 'to': 0}],
                       'parts': [L(c('w8', 'look at every light', off=-0.3), c('w8', 'Tap each', off=-0.4), ['Beacon_Light'], ring=True, pad=8),
                                 L(c('w8', 'look at every light', off=-0.3), c('w8', 'Tap each', off=-0.4), ['Strobe_Light_L', 'Strobe_Light_R'], ring=True, pad=16),
                                 L(c('w8', 'Tap each', off=-0.3), c('w9', off=-0.2), ['Nav_Light_L'], ring=True, pad=16), L(c('w8', 'Tap each', off=-0.3), c('w9', off=-0.2), ['Nav_Light_R'], ring=True, pad=16),
                                 L(c('w8', 'Tap each', off=-0.3), c('w9', off=-0.2), ['Tail_Position_Light'], ring=True, pad=16)]},
           [w8, w9], sfx=WIND)

    w10 = v.line('w10', 'Once you are moving, check the instruments as you taxi. In a turn, the turn coordinator should show the turn, and the ball should move the other way. And before takeoff, make sure the compass and heading indicator agree with the runway you are on.', 'afh-11-8', 'phak-8-18', 'afh-2-22')
    v.shot('TEACH', 'Taxi and before takeoff', '3D from the seat: the turn coordinator showing a right turn with the ball moving left, then the heading indicator and the compass ringed',
           'plane3d', {'load': EMPTY,
                       'cam': [at(0, WIDE, 54), at(c('w10', 'In a turn', off=-0.6), WIDE, 54), ic(c('w10', 'In a turn', off=0.6), 'tc', 18),
                               ic(c('w10', 'And before takeoff', off=-0.4), 'tc', 18), at(c('w10', 'And before takeoff', off=1.0), SEAT2), at('@end', SEAT2, 50)],
                       'rig': set0(master=1, heading=330, nav_lights=1, beacon=1) +
                              [{'k': 'turn_rate', 't': [c('w10', 'should show the turn', off=-0.8), c('w10', 'should show the turn', off=0.2)], 'to': 0.7},
                               {'k': 'heading', 't': [c('w10', 'should show the turn', off=-0.8), c('w10', 'And before takeoff', off=-0.2)], 'to': 352},
                               {'k': 'slip', 't': [c('w10', 'and the ball', off=-0.2), c('w10', 'the other way.', off=0.2)], 'to': -0.5},
                               {'k': 'turn_rate', 't': [c('w10', 'And before takeoff', off=-0.4), c('w10', 'And before takeoff', off=0.6)], 'to': 0},
                               {'k': 'slip', 't': [c('w10', 'And before takeoff', off=-0.4), c('w10', 'And before takeoff', off=0.6)], 'to': 0}],
                       'parts': [ring(c('w10', off=0.3), c('w10', 'In a turn', off=-0.1), 'asi', 'ai', 'alt', 'tc', 'hi', 'vsi'),
                                 ring(c('w10', 'In a turn', off=0.6), c('w10', 'And before takeoff', off=-0.1), 'tc'),
                                 ring(c('w10', 'the compass and heading', off=-0.3), '@end', 'hi'),
                                 ring(c('w10', 'the compass and heading', off=-0.3), '@end', 'compass', pad=1.5)]},
           [w10])
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = ABVideo(F + '/v5', 'ab-3-v5', 3, 5, 'Mistakes and recap', 'Instrument mistakes, and the recap', music=4, poster=8.0,
                verify=['That this airplane has an alternate static source valve in the cabin is from the Cessna 172S POH as Section 2 cites it (p. 7-41); the POH was not re-opened for this video.',
                        'That this airplane\'s attitude and heading indicators are vacuum driven is from the Cessna 172S POH as Section 2 cites it (pp. 7-43, 7-45). That its turn coordinator is electric is from the model\'s own dial (it reads D.C. ELEC.) and the usual layout in PHAK p. 8-16; Section 2 gives no POH page for it. The POH was not re-opened for this video.'])
    c = v.cue
    m1 = v.line('m1', 'Here are the instrument mistakes to avoid.')
    m2 = v.line('m2', 'One: leaving the pitot cover on, or missing a blocked pitot tube. The airspeed indicator is the only instrument that uses it, and it will read wrong.', 'phak-8-2', 'phak-8-10')
    m3 = v.line('m3', 'Two: a blocked static port. The altimeter freezes, the vertical speed indicator sits at zero, and the airspeed reads wrong. This airplane has an alternate static source in the cabin for that.', 'phak-8-11', 'poh-172s')
    v.shot('TEACH', 'Pitot and static', '3D on the ramp: the pitot tube lit, then the static port lit',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.5,
                       'cam': [ckey(0, [4.4, 1.5, 1.2], [1.8, 1.7, -2.4], 46), at(c('m2', off=0.4), PITOT, 34), at(c('m3', off=-0.6), PITOT, 30),
                               at(c('m3', off=0.5), STATIC), at('@end', STATIC, 30)],
                       'parts': [L(c('m2', off=0.4), c('m3', off=-0.1), nodes('pitot')), L(c('m3', off=0.5), '@end', nodes('static'))],
                       'labels': [lab(c('m2', off=0.4), c('m3', off=-0.1), 'Pitot tube', [2.25, 1.99, -2.45], 0, 70),
                                  lab(c('m3', off=0.5), '@end', 'Static port', [0.56, 1.15, -1.7], 0, -70)]},
           [m1, m2, m3], sfx=WIND)

    m4 = v.line('m4', "Three: not setting the altimeter. Fly from high pressure to low without resetting it, and you're lower than it shows. High to low, look out below.", 'phak-8-4')
    m5 = v.line('m5', 'Four: forgetting the heading indicator. It drifts, so check it against the compass about every fifteen minutes.', 'phak-8-22')
    m6 = v.line('m6', "Five: trusting the gyros when suction is low. They may not be reliable, so cross-check them against the other instruments.", 'phak-8-16')
    v.shot('TEACH', 'Altimeter, heading, suction', '3D from the seat: the altimeter, then the heading indicator and compass, then the suction gauge, each ringed',
           'plane3d', {'load': EMPTY,
                       'cam': [ic(0, 'alt', 18), ic(c('m5', off=-0.5), 'alt', 17), at(c('m5', off=0.5), SEAT2), at(c('m6', off=-0.5), SEAT2, 50),
                               ic(c('m6', off=0.5), 'vacamm', 17), ic(c('m6', 'so cross-check', off=-0.3), 'vacamm', 17),
                               ckey(c('m6', 'so cross-check', off=0.6), [0.32, 1.6, -2.55], [0.32, 1.36, -1.87], 30), ckey('@end', [0.32, 1.6, -2.6], [0.32, 1.36, -1.87], 30)],
                       'rig': set0(master=1, heading=330),
                       'parts': [ring(c('m4', off=0.2), c('m5', off=-0.2), 'alt'), ring(c('m5', off=0.5), c('m6', off=-0.2), 'hi'),
                                 ring(c('m5', 'against the compass', off=-0.3), c('m6', off=-0.2), 'compass', pad=1.5),
                                 ring(c('m6', off=0.5), c('m6', 'so cross-check', off=0.2), 'vacamm'),
                                 ring(c('m6', 'so cross-check', off=0.6), '@end', 'asi', 'ai', 'alt', 'tc', 'hi', 'vsi')]},
           [m4, m5, m6])

    m7 = v.line('m7', 'Six: the lights. From sunset to sunrise, the position lights must be on. And if the airplane has anticollision lights, they must be on any time it is operating, day or night, unless the pilot in command turns them off for safety.', 'cfr-91-209')
    v.shot('TEACH', 'Lights', '3D on the ramp: the Cessna with the position lights ringed, then from behind, the beacon and strobes ringed',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [8.6, 3.2, 3.6], [0, 1.4, -3.0], 44), ckey(c('m7', 'And if the airplane', off=-0.4), [8.2, 3.2, 3.0], [0, 1.4, -3.0], 44),
                               at(c('m7', 'And if the airplane', off=1.0), LIGHTSV, 38), at('@end', LIGHTSV, 34)],
                       'rig': set0(master=1) + ON(c('m7', 'the position lights', off=-0.1), c('m7', 'the position lights', off=0.0), 'nav_lights') + ON(c('m7', 'they must be on', off=-0.5), c('m7', 'they must be on', off=-0.4), 'beacon', 'strobe'),
                       'parts': [L(c('m7', 'the position lights', off=0.0), c('m7', 'And if the airplane', off=-0.1), ['Nav_Light_L'], ring=True, pad=10),
                                 L(c('m7', 'the position lights', off=0.0), c('m7', 'And if the airplane', off=-0.1), ['Nav_Light_R'], ring=True, pad=10),
                                 L(c('m7', 'the position lights', off=0.0), c('m7', 'And if the airplane', off=-0.1), ['Tail_Position_Light'], ring=True, pad=10),
                                 L(c('m7', 'And if the airplane', off=0.8), '@end', ['Beacon_Light'], ring=True, pad=8),
                                 L(c('m7', 'And if the airplane', off=0.8), '@end', ['Strobe_Light_L'], ring=True, pad=16),
                                 L(c('m7', 'And if the airplane', off=0.8), '@end', ['Strobe_Light_R'], ring=True, pad=16)]},
           [m7], sfx=WIND)

    r1 = v.line('r1', 'The recap. The pitot tube and static port feed the airspeed indicator, the altimeter and the vertical speed indicator. Check both openings every flight.', 'phak-8-1', 'phak-8-10')
    r2 = v.line('r2', 'The vacuum pump spins the attitude and heading indicators. The turn coordinator is electric.', 'phak-8-16', 'poh-172s')
    r3 = v.line('r3', 'The compass is just magnets on a float, and only reads right in straight, level, steady flight.', 'phak-8-22', 'phak-8-23')
    r3b = v.line('r3b', 'And the position lights go on from sunset to sunrise.', 'cfr-91-209')
    r4 = v.line('r4', "And that's airplane basics: the airframe, the engine and its systems, and the instruments you'll use on every flight.")
    v.shot('TEACH', 'Recap', 'Board: the recap cards',
           'board', abboard('Module 3 recap', 'Instruments and lights', [
               item(c('r1', off=-0.1), 'Pitot-static', 'Airspeed, altimeter, vertical speed'),
               item(c('r1', 'Check both', off=-0.2), 'Every flight', 'Pitot cover off; pitot and static openings clear', tone='amber'),
               item(c('r2', off=-0.1), 'Gyros', 'Vacuum: attitude and heading. Electric: turn coordinator'),
               item(c('r3', off=-0.1), 'Compass', 'Magnets on a float; true only straight, level and steady'),
               item(c('r3b', off=-0.1), 'Lights', 'Position lights on from sunset to sunrise')], cols=2),
           [r1, r2, r3, r3b, r4])
    v.save()


if __name__ == '__main__':
    import sys
    want = sys.argv[1:] or ['1', '2', '3', '4', '5']
    for n in want: globals()['v' + n]()
