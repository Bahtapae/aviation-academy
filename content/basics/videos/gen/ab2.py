"""Section 2 (Airplane basics) videos, module 2: the engine and propeller, its controls, the fuel system and the
electrical system (5 videos). Writes content/basics/videos/02-engine/v1..v5/video.json. Facts: PHAK 25C ch. 3 and 7;
AFH 3C ch. 2; ACS 6C Task I.G; the 172S POH only where Section 2 already uses it (flagged VERIFY)."""
from ab import *

F = '02-engine'
SEATK = [0.27, 1.76, -2.72]


def seat(t, at, fov=50, lean=(0, 0, 0), **kw):
    return ckey(t, [SEATK[0] - lean[2], SEATK[1] + lean[1], SEATK[2] + lean[0]], at, fov, **kw)


PANEL = ([0.35, 1.64, -2.87], [0.3, 1.25, -1.94])          # the pilot's view of the lower panel and the engine controls
ENGINE = nodes('engine', True)
MAGS = ['Magneto_Left', 'Magneto_Right', 'Magneto_P_Leads']
PLUGS = [f'Spark_Plug_{i}_{w}' for i in range(1, 5) for w in ('Top', 'Bottom')]
FUELPATH = ['Fuel_Selector_Valve', 'Fuel_Selector_Valve_Body', 'Fuel_Hose_Firewall_To_Strainer', 'Fuel_Strainer', 'Fuel_Hose_Strainer_To_Pump',
            'Engine_Driven_Fuel_Pump', 'Fuel_Hose_Pump_To_Servo', 'Fuel_Hose_Servo_To_Divider', 'Fuel_Flow_Divider'] + \
           [f'Fuel_Injector_Line_{i}' for i in range(1, 5)] + [f'Fuel_Injector_Nozzle_{i}' for i in range(1, 5)]
SUMPV = ([2.5, 1.35, -1.9], [1.5, 1.98, -2.65], 32)        # under the left wing, the three tank drains
STRAINV = ([1.0, 0.4, -0.95], [0.12, 0.9, -1.5], 40)       # low by the nose wheel, the strainer drain under the firewall


def sk(t, v, fov=None):
    return ckey(t, v[0], v[1], fov or v[2])


def drains(t0, t1):
    """the three small tank drains, each ringed (too small to see lit)"""
    return [L(t0, t1, [n], ring=True, pad=5) for n in nodes('sumps')]


ELEC = ['Battery', 'Battery_Box', 'Battery_Cable', 'Alternator', 'Alternator_Belt', 'Alternator_Output_Cable']


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = ABVideo(F + '/v1', 'ab-2-v1', 2, 1, 'Why it matters', 'Why the engine, fuel and electrics matter', music=0, poster=34.0)
    c = v.cue
    b1 = v.line('b1', 'In a single-engine airplane, everything depends on what\'s up front. The engine turns the propeller. It also makes your electrical power, the suction for some of your flight instruments, and in most single-engine airplanes, your cabin heat.', 'phak-3-7')
    b2 = v.line('b2', 'The Airplane Flying Handbook calls an engine or propeller failure likely to become a major emergency, with very little time to respond.', 'afh-2-11')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in flight over farmland, the camera moving in toward the spinning propeller',
           'plane3d', {'place': {'x': -2400, 'z': 2600, 'h': 1050, 'hdg': 0.6}, 'fly': {'v': 55}, 'prop': 2100, 'load': LOAD_PILOT, 'grade': WARM,
                       'cam': [ckey(0, [9.5, 2.2, 5.5], [0, 1.0, -2.6], 36), ckey('@end', [4.6, 1.6, 3.6], [0, 1.15, -0.9], 38)]},
           [b1, b2], sfx=CRUISE)

    b3 = v.line('b3', 'The good news: a lot of what stops engines can be found on the ground. Accidents blamed on bad fuel have often been traced to an inadequate preflight by the pilot.', 'phak-7-27')
    b4 = v.line('b4', 'Water in the fuel. The wrong fuel. A blocked fuel vent. A tank run dry. A careful preflight and good fuel planning catch every one of them.', 'afh-2-7', 'afh-2-10', 'phak-7-26')
    v.shot('TEACH', 'Found on the ground', '3D on the ramp under the left wing: the fuel drains, the filler cap and the fuel vent lit in turn',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [4.2, 1.3, 0.2], [1.6, 1.7, -2.6], 48), ckey(c('b4', off=-0.3), [4.0, 1.3, -0.1], [1.6, 1.7, -2.6], 48),
                               ckey(c('b4', 'The wrong fuel.', off=-0.6), [2.6, 3.1, -4.0], [1.0, 2.18, -2.52], 40), ckey(c('b4', 'A blocked', off=-0.6), [2.6, 3.0, -4.0], [1.0, 2.18, -2.52], 40),
                               ckey(c('b4', 'A blocked', off=0.4), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32), ckey(c('b4', 'A tank run dry.', off=-0.6), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32),
                               ckey(c('b4', 'A tank run dry.', off=0.6), [5.5, 4.2, -6.0], [1.5, 1.9, -2.6], 44), ckey('@end', [5.0, 4.0, -5.6], [1.5, 1.9, -2.6], 44)],
                       'parts': [L(c('b4'), c('b4', 'The wrong fuel.', off=-0.7), nodes('sumps', True)),
                                 L(c('b4', 'The wrong fuel.', off=-0.4), c('b4', 'A blocked', off=-0.1), ['Fuel_Cap_L']),
                                 L(c('b4', 'A blocked', off=0.4), c('b4', 'A tank run dry.', off=-0.1), nodes('vent')),
                                 L(c('b4', 'A tank run dry.', off=0.6), '@end', ['Wing_L', 'Wing_R'])],
                       'rig': [{'k': 'fuel_cap_L', 't': [c('b4', 'The wrong fuel.', off=0.0), c('b4', 'The wrong fuel.', off=0.8)], 'to': 1}],
                       'labels': [lab(c('b4'), c('b4', 'The wrong fuel.', off=-0.7), 'Fuel drains', [2.65, 1.85, -1.5], 0, 40),
                                  lab(c('b4', 'A blocked', off=0.4), c('b4', 'A tank run dry.', off=-0.1), 'Fuel vent', [2.45, 1.9, -2.62], 0, 60)]},
           [b3, b4], sfx=WIND)

    b5 = v.line('b5', 'On the checkride, three of the systems the examiner can choose are in this module: the powerplant and propeller; fuel, oil and hydraulic; and electrical.', 'acs-systems')
    b6 = v.line('b6', 'You\'re also expected to know how a problem shows up, what you\'d see on the gauges, and what you\'d do about it.', 'acs-systems-k2')
    v.shot('TEACH', 'On the checkride', 'Board: the three ACS Task G systems in this module, then abnormalities and failures',
           'board', abboard('Private Pilot ACS, Task G', 'Operation of Systems', [
               item(c('b5', 'the powerplant and propeller', off=-0.3), 'Powerplant and propeller'),
               item(c('b5', 'fuel, oil and hydraulic', off=-0.3), 'Fuel, oil and hydraulic'),
               item(c('b5', 'and electrical.', off=-0.3), 'Electrical'),
               item(c('b6', off=-0.2), 'Abnormalities and failures', 'How they show up, and what you do', tone='amber')], cols=2),
           [b5, b6])

    b7 = v.line('b7', 'So this module covers the engine and propeller, the controls that run them, the fuel system and the electrical system, one piece at a time.')
    b8 = v.line('b8', 'Keep one idea in mind. An engine needs air, fuel and a spark. Almost every part you\'ll see feeds one of those three.', 'phak-7-3')
    b9 = v.line('b9', 'By the end, you\'ll be able to name the parts under the cowling, follow the fuel from the tank to the cylinder, and read the ammeter. Then you\'ll watch the whole check done on the ramp.')
    v.shot('SCENE', 'This module', '3D on the ramp: the nose and propeller close, the cowling lifting to show the engine',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [3.2, 1.7, 3.6], [0, 1.2, -0.6], 40), ckey('@end', [2.0, 2.5, 1.6], [0, 1.15, -0.7], 44)],
                       'rig': [{'k': 'cowl_lift', 't': [c('b8', off=-0.4), c('b8', off=1.4)], 'to': 1}],
                       'parts': [L(c('b8', 'air,', off=-0.2), '@end', nodes('airfilter')), L(c('b8', 'fuel', off=-0.2), '@end', ['Fuel_Flow_Divider'] + [f'Fuel_Injector_Line_{i}' for i in range(1, 5)]),
                                 L(c('b8', 'and a spark.', off=-0.3), '@end', PLUGS + MAGS)],
                       'labels': [lab(c('b8', 'air,', off=-0.2), '@end', 'Air', [0, 1.0, -0.3], -40, 30), lab(c('b8', 'fuel', off=-0.2), '@end', 'Fuel', [0, 1.55, -0.75], 0, -40),
                                  lab(c('b8', 'and a spark.', off=-0.3), '@end', 'Spark', [0.4, 1.2, -0.9], 50, 0)]},
           [b7, b8, b9], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = ABVideo(F + '/v2', 'ab-2-v2', 2, 2, 'Key terms', 'Key terms: engine, fuel and electrical', music=1, poster=12.0,
                verify=['The knob colors (a black throttle, a red mixture) are this airplane\'s, from the Cessna 172S POH as Section 2 cites it (p. 7-19); the POH was not re-opened for this video.'])
    c = v.cue
    k1 = v.line('k1', 'Engine: a piston engine. Fuel and air burn inside the cylinders and push the pistons, and the pistons turn the crankshaft.', 'phak-7-2')
    k2 = v.line('k2', 'Four-stroke: every cylinder repeats four steps, intake, compression, power and exhaust.', 'phak-7-3')
    k3 = v.line('k3', 'Propeller: a rotating airfoil. It makes thrust much the way a wing makes lift.', 'phak-7-4')
    k4 = v.line('k4', 'Cowling: the cover around the engine. Air comes in at the front and is guided over the cylinders to cool them.', 'phak-7-17')
    v.shot('TEACH', 'The engine', '3D: the cowling lifted; the cylinders lit, then the propeller, then the cowling',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}, {'k': 'cowl_lift', 't': [c('k4', off=-0.6), c('k4', off=0.6)], 'to': 0}],
                       'cam': [ckey(0, [1.55, 2.35, 0.3], [0, 1.2, -0.65], 46), ckey(c('k3', off=-0.3), [1.45, 2.3, 0.4], [0, 1.2, -0.65], 46),
                               ckey(c('k3', off=0.8), [1.7, 1.7, 2.6], [0, 1.24, -0.15], 46), ckey(c('k4', off=-0.3), [1.8, 1.7, 2.8], [0, 1.24, -0.15], 46),
                               ckey(c('k4', off=0.8), [2.6, 1.4, 2.0], [0, 1.2, -0.8], 46), ckey('@end', [2.8, 1.45, 2.2], [0, 1.2, -0.8], 46)],
                       'parts': [L(c('k1'), c('k3', off=-0.1), ENGINE), L(c('k3', off=0.8), c('k4', off=-0.1), nodes('prop', True)), L(c('k4', off=0.8), '@end', nodes('cowl'))],
                       'labels': [lab(c('k1'), c('k3', off=-0.1), 'Cylinders', [0.45, 1.25, -0.8], 40, -10)]},
           [k1, k2, k3, k4], sfx=WIND)

    k5 = v.line('k5', 'Throttle: the black knob. It sets the power by controlling how much fuel and air reach the engine.', 'phak-7-5', 'poh-172s')
    k6 = v.line('k6', 'Mixture: the red knob. It sets the ratio of fuel to air. As you climb into thinner air, you lean it, which means less fuel.', 'phak-7-9', 'poh-172s')
    k7 = v.line('k7', 'Magnetos: there are two. Each makes its own electricity for the spark plugs, completely separate from the airplane\'s electrical system.', 'phak-7-15')
    k8 = v.line('k8', 'The ignition switch picks them: off, right, left, both, and start.', 'phak-7-15')
    v.shot('TEACH', 'Engine controls', '3D from the pilot\'s seat: the throttle and mixture lit and moving, then the magnetos on the engine, then the ignition switch ringed and turning',
           'plane3d', {'load': EMPTY,
                       'cam': [ckey(0, PANEL[0], [0.0, 1.12, -1.97], 30), ckey(c('k7', off=-0.3), PANEL[0], [0.0, 1.12, -1.97], 30),
                               ckey(c('k7', off=0.5), [-1.35, 1.75, -1.85], [0, 1.15, -1.0], 44), ckey(c('k8', off=-0.3), [-1.35, 1.75, -1.85], [0, 1.15, -1.0], 44),
                               ckey(c('k8', off=0.4), [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32), ckey('@end', [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32)],
                       'parts': [L(c('k5'), c('k6', off=-0.1), nodes('throttle')), L(c('k6'), c('k7', off=-0.1), nodes('mixture')),
                                 L(c('k7', off=0.5), c('k8', off=-0.1), MAGS, through=True), L(c('k8', off=0.4), '@end', ['Ignition_Switch', 'Ignition_Key'], ring=True, pad=1.4)],
                       'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1},
                               {'k': 'throttle', 't': [c('k5', 'It sets the power', off=-0.2), c('k5', 'It sets the power', off=0.8)], 'to': 1},
                               {'k': 'throttle', 't': [c('k5', 'reach the engine.', off=-0.2), c('k5', 'reach the engine.', off=0.8)], 'to': 0.3},
                               {'k': 'mixture', 't': [0, 0.01], 'to': 1},
                               {'k': 'mixture', 't': [c('k6', 'you lean it', off=-0.2), c('k6', 'which means less fuel.', off=0.0)], 'to': 0.6},
                               {'k': 'ignition', 't': [c('k8', 'off,', off=0.0), c('k8', 'off,', off=0.05)], 'to': 0},
                               {'k': 'ignition', 't': [c('k8', 'right,', off=-0.1), c('k8', 'right,', off=0.1)], 'to': 1},
                               {'k': 'ignition', 't': [c('k8', 'left,', off=-0.1), c('k8', 'left,', off=0.1)], 'to': 2},
                               {'k': 'ignition', 't': [c('k8', 'both,', off=-0.1), c('k8', 'both,', off=0.1)], 'to': 3}]},
           [k5, k6, k7, k8])

    k9 = v.line('k9', 'Fuel tanks: one in each wing. On a high wing, gravity brings the fuel down toward the engine.', 'phak-7-25')
    k10 = v.line('k10', 'Fuel vent: lets air into the tank as fuel is used, so the fuel keeps flowing.', 'phak-7-26', 'afh-2-10')
    k11 = v.line('k11', 'Sumps and strainer: low points with drains. Water and dirt are heavier than fuel, so they settle there, where you can drain them out.', 'phak-7-27')
    k12 = v.line('k12', 'Fuel selector: left, right, both, or off.', 'phak-7-26')
    v.shot('TEACH', 'Fuel', '3D: both wings lit from above, then the vent under the left wing, the drains, and the fuel selector on the cabin floor',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [7.5, 6.5, 2.0], [0, 1.5, -3.2], 46), ckey(c('k10', off=-0.3), [7.2, 6.2, 1.6], [0, 1.5, -3.2], 46),
                               ckey(c('k10', off=0.5), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32), ckey(c('k11', off=-0.3), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32),
                               sk(c('k11', off=0.5), SUMPV), sk(c('k11', 'Water and dirt', off=-0.3), SUMPV, 30), sk(c('k11', 'Water and dirt', off=0.7), STRAINV), sk(c('k12', off=-0.3), STRAINV, 36),
                               ckey(c('k12', off=0.4), [0.1, 1.64, -2.74], [0, 0.84, -2.16], 40), ckey('@end', [0.1, 1.64, -2.74], [0, 0.84, -2.16], 40)],
                       'farNear': 0.3,
                       'parts': [L(c('k9'), c('k10', off=-0.1), ['Wing_L', 'Wing_R']), L(c('k10', off=0.5), c('k11', off=-0.1), nodes('vent'))] +
                                drains(c('k11', off=0.5), c('k11', 'Water and dirt', off=0.0)) +
                                [L(c('k11', 'Water and dirt', off=0.7), c('k12', off=-0.1), nodes('strainer'), through=True), L(c('k12', off=0.4), '@end', nodes('selector'))],
                       'rig': [{'k': 'fuel_selector', 't': [c('k12', 'left,', off=-0.2), c('k12', 'left,', off=0.2)], 'to': 1},
                               {'k': 'fuel_selector', 't': [c('k12', 'right,', off=-0.2), c('k12', 'right,', off=0.2)], 'to': 2},
                               {'k': 'fuel_selector', 't': [c('k12', 'both,', off=-0.2), c('k12', 'both,', off=0.2)], 'to': 0}],
                       'labels': [lab(c('k11', off=0.5), c('k11', 'Water and dirt', off=0.0), 'Tank drains', [1.5, 1.98, -2.65], 0, 70),
                                  lab(c('k11', 'Water and dirt', off=0.7), c('k12', off=-0.1), 'Strainer drain', [0.12, 0.9, -1.5], -60, -40)]},
           [k9, k10, k11, k12], sfx=WIND)

    k13 = v.line('k13', 'Master switch: turns on the electrical equipment, everything except the ignition.', 'phak-7-30')
    k14 = v.line('k14', 'Alternator: driven by the engine. It powers the electrical system and keeps the battery charged.', 'phak-7-30')
    k15 = v.line('k15', 'Ammeter: shows whether the alternator is keeping up, and whether the battery is being charged.', 'phak-7-31')
    v.shot('TEACH', 'Electrical', '3D: the master switch ringed from the seat, the alternator and battery lit under the lifted cowling, then the ammeter ringed',
           'plane3d', {'load': EMPTY,
                       'cam': [ckey(0, [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32), ckey(c('k14', off=-0.3), [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32),
                               ckey(c('k14', off=0.5), [-1.4, 1.5, 0.9], [-0.1, 1.05, -0.6], 42), ckey(c('k15', off=-0.3), [-1.4, 1.5, 0.9], [-0.1, 1.05, -0.6], 42),
                               ckey(c('k15', off=0.4), [0.43, 1.68, -2.82], [0.49, 1.27, -1.86], 22), ckey('@end', [0.43, 1.68, -2.82], [0.49, 1.27, -1.86], 22)],
                       'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}, {'k': 'master', 't': [c('k13', 'turns on', off=-0.2), c('k13', 'turns on', off=0.1)], 'to': 1}],
                       'parts': [L(c('k13'), c('k14', off=-0.1), nodes('master'), ring=True, pad=1.6), L(c('k14', off=0.5), c('k15', off=-0.1), ELEC, through=True),
                                 L(c('k15', off=0.4), '@end', nodes('vacamm'), ring=True)],
                       'labels': [lab(c('k14', off=0.5), c('k15', off=-0.1), 'Alternator', [-0.34, 1.08, -0.16], -60, -20)]},
           [k13, k14, k15])
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = ABVideo(F + '/v3', 'ab-2-v3', 2, 3, 'How it works', 'How the engine, fuel and electrics work', music=2, poster=20.0,
                verify=['That this airplane\'s engine is fuel injected (an engine-driven pump feeding injector nozzles, no carburetor) is from the Cessna 172S POH as Section 2 uses it, and from the model\'s own parts; the POH was not re-opened for this video.'])
    c = v.cue
    e1 = v.line('e1', 'Here\'s what happens inside each cylinder, over and over.')
    e2 = v.line('e2', 'Intake: the piston moves down and draws in fuel and air. Compression: it moves up and squeezes them. Power: the spark plug fires, and the burning mixture drives the piston down. Exhaust: the piston pushes the burned gases out.', 'phak-7-3')
    e3 = v.line('e3', 'The pistons turn the crankshaft, and the crankshaft turns the propeller.', 'phak-7-2', 'phak-7-4')
    v.shot('TEACH', 'Four strokes', '3D: the cowling lifted, the cylinders lit; the four strokes named in turn; then the propeller turning',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}], 'prop': 900, 'propStart': c('e3', off=0.2),
                       'cam': [ckey(0, [1.55, 2.35, 0.3], [0, 1.2, -0.65], 46), ckey(c('e3', off=-0.3), [1.35, 2.25, 0.5], [0, 1.2, -0.65], 44),
                               ckey(c('e3', off=1.2), [2.0, 1.75, 2.9], [0, 1.2, -0.4], 44), ckey('@end', [2.2, 1.75, 3.1], [0, 1.2, -0.4], 44)],
                       'parts': [L(c('e1'), c('e3', off=0.4), ENGINE), L(c('e2', 'Power:', off=-0.2), c('e2', 'Exhaust:', off=-0.2), PLUGS)],
                       'labels': [lab(c('e2', 'Intake:', off=-0.2), c('e2', 'Compression:', off=-0.2), 'Intake', [0.45, 1.6, -0.8], 0, -40),
                                  lab(c('e2', 'Compression:', off=-0.2), c('e2', 'Power:', off=-0.2), 'Compression', [0.45, 1.6, -0.8], 0, -40),
                                  lab(c('e2', 'Power:', off=-0.2), c('e2', 'Exhaust:', off=-0.2), 'Power', [0.45, 1.6, -0.8], 0, -40),
                                  lab(c('e2', 'Exhaust:', off=-0.2), c('e3', off=-0.2), 'Exhaust', [0.45, 1.6, -0.8], 0, -40)]},
           [e1, e2, e3], sfx=WIND)

    e4 = v.line('e4', 'The spark comes from two magnetos. Each one fires one of the two spark plugs in every cylinder, which makes the ignition more reliable.', 'phak-7-15')
    e5 = v.line('e5', 'And because a magneto makes its own electricity, the engine can fire with the master switch off, if the ignition is left on and someone moves the propeller.', 'phak-7-16')
    v.shot('TEACH', 'Ignition', '3D: the two magnetos and the spark plugs lit at the back of the engine, then the propeller with the master and ignition named',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}],
                       'cam': [ckey(0, [-1.35, 1.75, -1.85], [0, 1.15, -1.0], 44), ckey(c('e5', off=-0.3), [-1.3, 1.8, -1.75], [0, 1.15, -1.0], 44),
                               ckey(c('e5', off=0.5), [-0.6, 2.9, 1.0], [0, 1.2, -0.6], 44), ckey(c('e5', off=1.3), [1.8, 1.5, 2.9], [0, 1.24, -0.15], 42), ckey('@end', [1.6, 1.45, 2.6], [0, 1.24, -0.15], 42)],
                       'parts': [L(c('e4'), c('e5', off=-0.1), MAGS, through=True), L(c('e4', 'one of the two spark plugs', off=-0.2), c('e5', off=-0.1), PLUGS, through=True),
                                 L(c('e5', 'if the ignition', off=-0.2), '@end', nodes('prop', True))],
                       'labels': [lab(c('e4'), c('e5', off=-0.1), 'Magnetos', [0, 1.35, -1.35], 0, -40),
                                  lab(c('e5', 'if the ignition', off=-0.2), '@end', 'Treat it as live', [0, 1.6, 0.05], 0, -60, 'no')]},
           [e4, e5], sfx=WIND)

    e6 = v.line('e6', 'The fuel starts in the tanks in the wings. Vents let air in as it\'s used. Gravity brings it down to the fuel selector, then through the strainer to the engine.', 'phak-7-25', 'phak-7-26', 'phak-7-27')
    e7 = v.line('e7', 'This engine is fuel injected. An engine-driven pump sends the fuel to a nozzle at each cylinder, with no carburetor.', 'phak-7-11', 'poh-172s')
    v.shot('TEACH', 'Fuel', '3D from high on the left: the wings lit, then the fuel lines and parts lit through the skin from the selector to the injector nozzles',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}],
                       'cam': [ckey(0, [7.0, 5.6, 1.5], [0, 1.4, -2.6], 44), ckey(c('e6', 'Gravity', off=-0.3), [6.6, 5.2, 1.2], [0, 1.4, -2.6], 44),
                               ckey(c('e6', 'Gravity', off=0.8), [2.6, 2.1, 0.4], [0, 1.0, -1.4], 46), ckey('@end', [2.4, 2.2, 0.6], [0, 1.05, -1.1], 46)],
                       'parts': [L(c('e6'), c('e6', 'Gravity', off=-0.1), ['Wing_L', 'Wing_R']), L(c('e6', 'Vents', off=-0.1), c('e6', 'Gravity', off=-0.1), nodes('vent'), through=True),
                                 L(c('e6', 'to the fuel selector', off=-0.4), '@end', nodes('selector', True), through=True),
                                 L(c('e6', 'through the strainer', off=-0.4), '@end', nodes('strainer'), through=True),
                                 L(c('e7', 'An engine-driven pump', off=-0.3), '@end', FUELPATH, through=True)],
                       'labels': [lab(c('e6', 'to the fuel selector', off=-0.4), '@end', 'Selector', [0, 0.84, -2.16], -90, -30),
                                  lab(c('e6', 'through the strainer', off=-0.4), '@end', 'Strainer', [0.12, 0.9, -1.5], 60, 45),
                                  lab(c('e7', 'An engine-driven pump', off=-0.3), '@end', 'Pump and nozzles', [0, 1.45, -0.75], 0, -50)]},
           [e6, e7], sfx=WIND)

    e8 = v.line('e8', 'Air comes in through the air filter at the front. The exhaust leaves through the muffler. Exhaust gas carries carbon monoxide: no color, no smell, and deadly.', 'phak-7-7', 'phak-7-18')
    v.shot('TEACH', 'Air and exhaust', '3D: the air filter in the nose lit, then the muffler and tailpipe under the engine',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.3,
                       'cam': [ckey(0, [0.75, 0.95, 1.4], [0, 1.0, -0.3], 40), ckey(c('e8', 'The exhaust', off=-0.3), [0.8, 0.95, 1.5], [0, 1.0, -0.3], 40),
                               ckey(c('e8', 'The exhaust', off=0.6), [-1.35, 0.5, -1.05], [-0.08, 0.9, -1.18], 46), ckey('@end', [-1.45, 0.55, -1.0], [-0.08, 0.9, -1.18], 46)],
                       'parts': [L(c('e8'), c('e8', 'The exhaust', off=-0.1), nodes('airfilter')), L(c('e8', 'The exhaust', off=0.6), '@end', nodes('exhaust', True), through=True)],
                       'labels': [lab(c('e8', 'Exhaust gas carries', off=-0.2), '@end', 'Carbon monoxide', [-0.3, 0.7, -1.3], 0, 60, 'no')]},
           [e8], sfx=WIND)

    e9 = v.line('e9', 'The electrical system has a battery and an alternator. The master switch turns it on. Once the engine runs, the alternator powers everything and recharges the battery.', 'phak-7-30')
    e10 = v.line('e10', 'The ammeter shows how it\'s going: on the plus side, the battery is charging; on the minus side, you\'re using more than the alternator makes.', 'phak-7-31')
    v.shot('TEACH', 'Electrical', '3D: the battery and alternator lit through the cowling, then the ammeter ringed on the panel',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'rig': [{'k': 'cowl_lift', 't': [0, 0.01], 'to': 1}], 'prop': 900, 'propStart': c('e9', 'Once the engine runs', off=0.2),
                       'cam': [ckey(0, [-1.4, 1.5, 0.9], [-0.1, 1.05, -0.6], 42), ckey(c('e10', off=-0.3), [-1.5, 1.55, 1.0], [-0.1, 1.05, -0.6], 42),
                               ckey(c('e10', off=0.5), [0.43, 1.68, -2.82], [0.49, 1.27, -1.86], 22), ckey('@end', [0.43, 1.68, -2.82], [0.49, 1.27, -1.86], 22)],
                       'parts': [L(c('e9'), c('e10', off=-0.1), ELEC, through=True), L(c('e10', off=0.5), '@end', nodes('vacamm'), ring=True)],
                       'labels': [lab(c('e9', 'a battery', off=-0.2), c('e10', off=-0.1), 'Battery', [0, 1.2, -1.7], 40, -30),
                                  lab(c('e9', 'and an alternator.', off=-0.3), c('e10', off=-0.1), 'Alternator', [-0.34, 1.08, -0.16], -60, -20)]},
           [e9, e10], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = ABVideo(F + '/v4', 'ab-2-v4', 2, 4, 'Watch it done', 'Check the engine and fuel', music=3, poster=30.0,
                verify=['That the fuel vent is under the left wing is this airplane\'s layout, from the Cessna 172S POH as Section 2 cites it (pp. 4-10, 7-26); the POH was not re-opened for this video.'])
    c = v.cue
    w1 = v.line('w1', 'Here\'s the engine and fuel part of the preflight, following the Airplane Flying Handbook. It starts in the cabin.', 'afh-2-5')
    w2 = v.line('w2', 'With the master switch on, read the fuel gauges, then compare them with what you see in the tanks. Move the fuel selector through every position, including off. Then the master goes off again.', 'afh-2-5')
    v.shot('TEACH', 'The cabin', '3D from the seat: the fuel gauges ringed, then the fuel selector lit and turning',
           'plane3d', {'load': EMPTY,
                       'cam': [ckey(0, [0.43, 1.68, -2.82], [0.49, 1.36, -1.86], 26), ckey(c('w2', 'Move the fuel selector', off=-0.3), [0.43, 1.68, -2.82], [0.49, 1.36, -1.86], 26),
                               ckey(c('w2', 'Move the fuel selector', off=0.5), [0.1, 1.64, -2.74], [0, 0.84, -2.16], 40), ckey('@end', [0.1, 1.64, -2.74], [0, 0.84, -2.16], 40)],
                       'parts': [L(c('w2'), c('w2', 'Move the fuel selector', off=-0.1), nodes('master'), ring=True, pad=1.6),
                                 L(c('w2', 'read the fuel gauges', off=-0.2), c('w2', 'Move the fuel selector', off=-0.1), nodes('fuelgauge'), ring=True),
                                 L(c('w2', 'Move the fuel selector', off=0.5), '@end', nodes('selector'))],
                       'rig': [{'k': 'master', 't': [c('w2', off=0.2), c('w2', off=0.5)], 'to': 1},
                               {'k': 'fuel_L', 't': [c('w2', off=0.6), c('w2', off=1.6)], 'to': 20}, {'k': 'fuel_R', 't': [c('w2', off=0.6), c('w2', off=1.6)], 'to': 20},
                               {'k': 'fuel_selector', 't': [c('w2', 'through every position', off=-0.4), c('w2', 'through every position', off=0.2)], 'to': 1},
                               {'k': 'fuel_selector', 't': [c('w2', 'including off.', off=-0.9), c('w2', 'including off.', off=-0.4)], 'to': 2},
                               {'k': 'fuel_selector', 't': [c('w2', 'Then the master', off=-0.4), c('w2', 'Then the master', off=0.2)], 'to': 0}]},
           [w1, w2])

    w3 = v.line('w3', 'Outside, on each wing, take off the fuel cap and look in. Confirm the quantity with your own eyes, then make sure the cap is back on tight. Fuel stains anywhere on the wing are a sign of a probable leak, no matter how old they look.', 'afh-2-9')
    w4 = v.line('w4', 'Drain a sample from each tank sump and from the fuel strainer. Hold it up against something white and check the color: the common fuel, {100LL|one hundred low lead}, is dyed blue. Water shows up as beads at the bottom. If you find water, keep draining until it\'s gone.', 'afh-2-7', 'afh-2-10')
    v.shot('TEACH', 'Fuel', '3D: the left fuel cap lit and lifted, then the drains under the wing lit',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [1.8, 2.85, -3.2], [1.0, 2.18, -2.52], 36), ckey(c('w4', off=-0.3), [1.9, 2.9, -3.3], [1.0, 2.18, -2.52], 36),
                               sk(c('w4', off=0.6), SUMPV), sk(c('w4', 'and from the fuel strainer', off=-0.3), SUMPV, 30), sk(c('w4', 'and from the fuel strainer', off=0.6), STRAINV),
                               sk(c('w4', 'Hold it up', off=0.4), STRAINV, 36), ckey(c('w4', 'Hold it up', off=2.4), [3.3, 1.2, -1.0], [1.4, 1.7, -2.5], 46), ckey('@end', [3.1, 1.15, -0.8], [1.4, 1.7, -2.5], 46)],
                       'farNear': 0.3,
                       'parts': [L(c('w3'), c('w4', off=-0.1), ['Fuel_Cap_L'])] + drains(c('w4', off=0.6), c('w4', 'and from the fuel strainer', off=0.0)) +
                                [L(c('w4', 'and from the fuel strainer', off=0.6), c('w4', 'Hold it up', off=2.4), nodes('strainer'), through=True)],
                       'rig': [{'k': 'fuel_cap_L', 't': [c('w3', 'take off the fuel cap', off=-0.2), c('w3', 'and look in.', off=0.0)], 'to': 1},
                               {'k': 'fuel_cap_L', 't': [c('w3', 'make sure the cap', off=-0.2), c('w3', 'make sure the cap', off=0.8)], 'to': 0}],
                       'labels': [lab(c('w4', off=0.6), c('w4', 'and from the fuel strainer', off=0.0), 'Tank drains', [1.5, 1.98, -2.65], 0, 70),
                                  lab(c('w4', 'and from the fuel strainer', off=0.6), c('w4', 'Hold it up', off=2.4), 'Strainer drain', [0.12, 0.9, -1.5], -60, -40)]},
           [w3, w4], sfx=WIND)

    w5 = v.line('w5', 'Check the fuel vent under the left wing. If air can\'t get into the tank, the engine will eventually be starved of fuel.', 'afh-2-10', 'poh-172s')
    w6 = v.line('w6', 'At the nose, check the oil level on the dipstick at every preflight. Oil lubricates the engine, carries heat away and holds dirt. Look inside the cowling with a flashlight too: for oil leaks, a loose oil cap, and anything that doesn\'t belong, like a rag or a tool.', 'afh-2-10', 'afh-2-12')
    w7 = v.line('w7', 'Then the cowling fasteners. The spinner: no dents or cracks. The propeller: no nicks, cracks or erosion. The air filter: clean, with no bird nests.', 'afh-2-11', 'afh-2-12')
    w8 = v.line('w8', 'And the exhaust: white stains can mean a leak or a crack.', 'afh-2-12')
    v.shot('TEACH', 'The nose', '3D: the fuel vent, then the oil door open and the dipstick out, the cowling, spinner and propeller, the air filter and the exhaust lit in turn',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'farNear': 0.3,
                       'cam': [ckey(0, [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32), ckey(c('w6', off=-0.4), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32),
                               ckey(c('w6', off=0.6), [-1.0, 2.2, -0.55], [-0.2, 1.48, -1.1], 40), ckey(c('w7', off=-0.3), [-1.0, 2.2, -0.55], [-0.2, 1.48, -1.1], 40),
                               ckey(c('w7', off=0.6), [2.6, 1.4, 2.0], [0, 1.2, -0.8], 46), ckey(c('w7', 'The propeller', off=-0.3), [2.0, 1.5, 2.6], [0, 1.24, -0.15], 46),
                               ckey(c('w7', 'The air filter', off=-0.3), [0.75, 0.95, 1.4], [0, 1.0, -0.3], 40), ckey(c('w8', off=-0.3), [0.8, 0.95, 1.5], [0, 1.0, -0.3], 40),
                               ckey(c('w8', off=0.6), [-1.35, 0.5, -1.05], [-0.08, 0.9, -1.18], 46), ckey('@end', [-1.45, 0.55, -1.0], [-0.08, 0.9, -1.18], 46)],
                       'parts': [L(c('w5'), c('w6', off=-0.1), nodes('vent')), L(c('w6', off=0.6), c('w7', off=-0.1), nodes('oil')),
                                 L(c('w7', off=0.6), c('w7', 'The spinner', off=-0.1), nodes('cowl')), L(c('w7', 'The spinner'), c('w7', 'The air filter', off=-0.4), nodes('prop', True)),
                                 L(c('w7', 'The air filter'), c('w8', off=-0.1), nodes('airfilter')), L(c('w8', off=0.6), '@end', nodes('exhaust', True), through=True)],
                       'rig': [{'k': 'oil_door', 't': [c('w6', off=0.0), c('w6', off=0.5)], 'to': 1}, {'k': 'dipstick', 't': [c('w6', 'on the dipstick', off=-0.4), c('w6', 'on the dipstick', off=0.6)], 'to': 1},
                               {'k': 'dipstick', 't': [c('w6', 'and holds dirt.', off=-0.2), c('w6', 'and holds dirt.', off=0.6)], 'to': 0}],
                       'labels': [lab(c('w5'), c('w6', off=-0.1), 'Fuel vent', [2.45, 1.9, -2.62], 0, 60)]},
           [w5, w6, w7, w8], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = ABVideo(F + '/v5', 'ab-2-v5', 2, 5, 'Mistakes and recap', 'Engine and fuel mistakes, and the recap', music=4, poster=8.0)
    c = v.cue
    m1 = v.line('m1', 'Here are the engine and fuel mistakes to avoid.')
    m2 = v.line('m2', 'One: the wrong fuel. Jet fuel in an engine like this one can let it start, run and even take off, and then fail. Watch the fueling, and check the color and smell of every sample.', 'afh-2-7', 'afh-2-10')
    m3 = v.line('m3', 'Two: trusting the fuel gauges. The rules only require them to be accurate when they read empty. Always look in the tanks.', 'phak-7-26', 'afh-2-9')
    v.shot('TEACH', 'Fuel', '3D: the fuel cap lifted on the left wing, then the fuel gauges ringed from the seat',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [2.0, 3.0, -3.4], [1.0, 2.18, -2.52], 38), ckey(c('m3', off=-0.3), [1.9, 2.9, -3.3], [1.0, 2.18, -2.52], 36),
                               ckey(c('m3', off=0.5), [0.43, 1.68, -2.82], [0.49, 1.36, -1.86], 26), ckey('@end', [0.43, 1.68, -2.82], [0.49, 1.36, -1.86], 26)],
                       'parts': [L(c('m2'), c('m3', off=-0.1), ['Fuel_Cap_L']), L(c('m3', off=0.5), '@end', nodes('fuelgauge'), ring=True)],
                       'rig': [{'k': 'fuel_cap_L', 't': [c('m2', off=0.4), c('m2', off=1.2)], 'to': 1}, {'k': 'fuel_cap_L', 't': [c('m3', off=-1.2), c('m3', off=-0.4)], 'to': 0},
                               {'k': 'master', 't': [0, 0.01], 'to': 1}, {'k': 'fuel_L', 't': [0, 0.01], 'to': 14}, {'k': 'fuel_R', 't': [0, 0.01], 'to': 16}]},
           [m1, m2, m3], sfx=WIND)

    m4 = v.line('m4', 'Three: stopping at the first sample. Water is heavier than fuel, so it collects at the low points. If you find water, keep draining until no water or dirt appears.', 'afh-2-9', 'afh-2-10')
    m5 = v.line('m5', 'Four: a loose cap or a blocked vent. Water gets in through a bad cap seal, and a blocked vent can starve the engine.', 'afh-2-9', 'afh-2-10')
    m6 = v.line('m6', 'Five: leaving the ignition on. A magneto needs no outside power, so a moved propeller can start the engine. After shutdown, the ignition goes off.', 'phak-7-16')
    m7 = v.line('m7', 'Six: ignoring the magneto check. If the engine quits on one magneto, or the drop in {RPM|R P M} is too big, don\'t fly. No drop at all isn\'t normal either.', 'phak-7-15', 'phak-7-16')
    v.shot('TEACH', 'Drains, vent, ignition', '3D: the drains, the vent, then the propeller, then the ignition switch ringed and turning',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [sk(0, SUMPV), sk(c('m5', off=-0.3), SUMPV, 30),
                               ckey(c('m5', off=0.6), [2.0, 3.0, -3.4], [1.0, 2.18, -2.52], 38), ckey(c('m5', 'and a blocked vent', off=-0.3), [2.0, 3.0, -3.4], [1.0, 2.18, -2.52], 38),
                               ckey(c('m5', 'and a blocked vent', off=0.4), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32), ckey(c('m6', off=-0.3), [3.1, 1.55, -2.1], [2.45, 1.98, -2.62], 32),
                               ckey(c('m6', off=0.6), [1.8, 1.5, 2.9], [0, 1.24, -0.15], 42), ckey(c('m7', off=-0.3), [1.7, 1.5, 2.7], [0, 1.24, -0.15], 42),
                               ckey(c('m7', off=0.5), [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32), ckey('@end', [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 32)],
                       'farNear': 0.5,
                       'parts': drains(c('m4'), c('m5', off=-0.1)) + [L(c('m5', off=0.6), c('m5', 'and a blocked vent', off=-0.1), ['Fuel_Cap_L']),
                                 L(c('m5', 'and a blocked vent', off=0.4), c('m6', off=-0.1), nodes('vent')), L(c('m6', off=0.6), c('m7', off=-0.1), nodes('prop', True)),
                                 L(c('m7', off=0.5), '@end', ['Ignition_Switch', 'Ignition_Key'], ring=True, pad=1.4)],
                       'rig': [{'k': 'ignition', 't': [0, 0.01], 'to': 3},
                               {'k': 'ignition', 't': [c('m7', 'on one magneto', off=-0.4), c('m7', 'on one magneto', off=0.0)], 'to': 1},
                               {'k': 'ignition', 't': [c('m7', 'or the drop', off=-0.2), c('m7', 'or the drop', off=0.2)], 'to': 3},
                               {'k': 'ignition', 't': [c('m7', 'is too big', off=-0.2), c('m7', 'is too big', off=0.2)], 'to': 2},
                               {'k': 'ignition', 't': [c('m7', 'don\'t fly.', off=-0.2), c('m7', 'don\'t fly.', off=0.2)], 'to': 3}],
                       'labels': [lab(c('m6', off=0.6), c('m7', off=-0.1), 'Treat it as live', [0, 1.6, 0.05], 0, -60, 'no')]},
           [m4, m5, m6, m7], sfx=WIND)

    r1 = v.line('r1', 'The recap. An engine needs air, fuel and a spark. Two magnetos make the spark, on their own power.', 'phak-7-3', 'phak-7-15')
    r2 = v.line('r2', 'Fuel goes from the wing tanks, through the selector and strainer, to the engine. Drain and check it before every flight.', 'phak-7-26', 'phak-7-27')
    r3 = v.line('r3', 'The alternator runs the electrics and charges the battery, and the ammeter tells you if it\'s keeping up. A minus reading means more current is leaving the battery than going back in.', 'phak-7-30', 'phak-7-31')
    r4 = v.line('r4', 'Next, module three: the instruments and the lights.')
    v.shot('TEACH', 'Recap', 'Board: the recap cards',
           'board', abboard('Module 2 recap', 'Engine, fuel, electrical', [
               item(c('r1', off=-0.1), 'Air, fuel, spark', 'What every engine needs'),
               item(c('r1', 'Two magnetos', off=-0.2), 'Two magnetos', 'Spark on their own power: ignition off after shutdown'),
               item(c('r2', off=-0.1), 'Fuel path', 'Wing tanks, selector, strainer, engine'),
               item(c('r2', 'Drain and check', off=-0.2), 'Every flight', 'Look in the tanks; drain every sump and the strainer', tone='amber'),
               item(c('r3', off=-0.1), 'Electrical', 'Alternator and battery; the ammeter shows charging')], cols=2),
           [r1, r2, r3, r4])
    v.save()


if __name__ == '__main__':
    import sys
    want = sys.argv[1:] or ['1', '2', '3', '4', '5']
    for n in want: globals()['v' + n]()
