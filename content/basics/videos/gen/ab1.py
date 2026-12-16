"""Section 2 (Airplane basics) videos, module 1: the airframe, the flight controls and the landing gear (5 videos).
Writes content/basics/videos/01-airframe/v1..v5/video.json. Facts: PHAK 25C ch. 3, 5, 6, 7; AFH 3C ch. 2; 14 CFR 91.7;
ACS 6C Task I.G; the 172S POH only where Section 2 already uses it (flagged VERIFY)."""
from ab import *

F = '01-airframe'
SEATK = [0.27, 1.76, -2.72]           # the pilot's eye in the C172S frame (Section 2's seat)


def seat(t, at, fov=50, lean=(0, 0, 0), **kw):
    p = [SEATK[0] - lean[2], SEATK[1] + lean[1], SEATK[2] + lean[0]]
    return ckey(t, p, at, fov, **kw)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = ABVideo(F + '/v1', 'ab-1-v1', 1, 1, 'Why it matters', 'Know your airplane before you fly it', music=0, poster=9.0)
    a1 = v.line('a1', 'Before every flight, you walk around the airplane and check it. But you can only check a part if you know its name, and you can only judge it if you know what it does.', 'afh-2-4')
    a2 = v.line('a2', 'And that judgment is yours. Under {14 CFR 91.7|fourteen C F R ninety-one point seven}, the pilot in command is responsible for deciding whether the airplane is in condition for safe flight.', 'cfr-91-7')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna on the ramp, the camera circling slowly from the front left to the side',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': orbit([0, '@a2', '@end'], [0, 1.05, -3.4], 9.5, 1.6, 25, 95, fov=38, at_h=1.15)},
           [a1, a2], sfx=WIND)

    a3 = v.line('a3', 'Most airplanes are built from the same five big pieces.', 'phak-3-3')
    a4 = v.line('a4', 'The fuselage is the body. It carries you, your passengers and your bags, and the other pieces attach to it.', 'phak-3-3')
    a5 = v.line('a5', 'The wings make the lift that holds the airplane up.', 'phak-3-3')
    a6 = v.line('a6', 'The tail is called the empennage.', 'phak-3-6')
    a7 = v.line('a7', 'The landing gear carries the airplane on the ground.', 'phak-3-7')
    a8 = v.line('a8', 'And the powerplant, the engine and propeller, pulls it through the air.', 'phak-3-7')
    c = v.cue
    v.shot('TEACH', 'Five big pieces', '3D: wide from high on the left; each piece lights up amber and is named as the voice says it',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [9.5, 5.2, 4.0], [0, 1.0, -3.6], 40), ckey('@end', [8.2, 4.3, 1.6], [0, 1.0, -3.6], 40)],
                       'parts': [L(c('a4'), c('a5', off=-0.1), FUSELAGE), L(c('a5'), c('a6', off=-0.1), WINGS), L(c('a6'), c('a7', off=-0.1), EMPENNAGE),
                                 L(c('a7'), c('a8', off=-0.1), GEAR), L(c('a8'), '@end', POWER)],
                       'labels': [lab(c('a4'), '@end', 'Fuselage', [0.55, 1.3, -5.5], 0, 0), lab(c('a5'), '@end', 'Wings', [4.6, 2.2, -2.6], 0, -18),
                                  lab(c('a6'), '@end', 'Empennage (tail)', [0, 2.8, -7.7], 0, -14), lab(c('a7'), '@end', 'Landing gear', [1.3, 0.1, -3.0], 0, 26),
                                  lab(c('a8'), '@end', 'Powerplant', [0, 1.6, 0.1], -40, -40)]},
           [a3, a4, a5, a6, a7, a8], sfx=WIND)

    a9 = v.line('a9', 'From the left seat, you fly with your hands and your feet.')
    a10 = v.line('a10', 'The control wheel moves the ailerons and the elevator.', 'phak-6-3', 'phak-6-5')
    v.shot('TEACH', 'Your controls', '3D from the pilot\'s seat: the control wheel lit, turning and then pulled back',
           'plane3d', {'load': EMPTY,
                       'cam': [seat(0, [0.3, 1.3, -2.0], 52), seat('@end', [0.3, 1.28, -2.0], 46)],
                       'parts': [L(c('a10'), '@end', nodes('yoke'))],
                       'rig': [{'k': 'yoke_roll', 't': [c('a10', 'moves the ailerons', off=-0.4), c('a10', 'moves the ailerons', off=0.4)], 'to': 1},
                               {'k': 'yoke_roll', 't': [c('a10', 'and the elevator', off=-0.6), c('a10', 'and the elevator', off=0.1)], 'to': 0},
                               {'k': 'yoke_pitch', 't': [c('a10', 'and the elevator', off=-0.2), c('a10', 'and the elevator.', off=0.5)], 'to': 1},
                               {'k': 'yoke_pitch', 't': ['@end-1.0', '@end-0.3'], 'to': 0}]},
           [a9, a10])
    a10b = v.line('a10b', 'The rudder pedals move the rudder. On the ground, they also steer the nosewheel, and pressing their tops works the brakes.', 'phak-6-8', 'phak-3-7', 'phak-7-34')
    v.shot('TEACH', 'Your controls', '3D: the cabin wall cut away, the rudder pedals lit and moving',
           'plane3d', {'load': EMPTY, 'cutaway': True,
                       'cam': [ckey(0, [1.75, 1.15, -2.3], [0.3, 0.9, -1.85], 40), ckey('@end', [1.6, 1.12, -2.45], [0.3, 0.9, -1.85], 38)],
                       'parts': [L(c('a10b'), '@end', nodes('pedals', True))],
                       'rig': [{'k': 'rudder', 't': [c('a10b', 'move the rudder', off=-0.4), c('a10b', 'move the rudder', off=0.3)], 'to': -1},
                               {'k': 'rudder', 't': [c('a10b', 'steer the nosewheel', off=-0.6), c('a10b', 'steer the nosewheel', off=0.1)], 'to': 1},
                               {'k': 'rudder', 't': [c('a10b', 'works the brakes', off=-0.6), c('a10b', 'works the brakes', off=0.2)], 'to': 0}]},
           [a10b])

    a11 = v.line('a11', 'On the checkride, these systems come up by name. The Private Pilot ACS lists them under Operation of Systems.', 'acs-systems')
    a12 = v.line('a12', 'If the examiner quizzes you on them, it covers at least three. And you operate at least three on the flight. This course takes them one at a time.', 'acs-systems')
    v.shot('TEACH', 'On the checkride', 'Board: the airplane systems the ACS lists in Task G, Operation of Systems',
           'board', abboard('Private Pilot ACS, Task G', 'Operation of Systems', [
               item(c('a11', 'come up by name.', off=0.0), 'Primary flight controls'), item(c('a11', 'come up by name.', off=0.3), 'Secondary flight controls'),
               item(c('a11', 'come up by name.', off=0.6), 'Powerplant and propeller'), item(c('a11', 'come up by name.', off=0.9), 'Landing gear'),
               item(c('a11', 'come up by name.', off=1.2), 'Fuel, oil and hydraulic'), item(c('a11', 'come up by name.', off=1.5), 'Electrical'),
               item(c('a11', 'come up by name.', off=1.8), 'Avionics'), item(c('a11', 'come up by name.', off=2.1), 'Pitot-static, vacuum and flight instruments')], cols=2),
           [a11, a12])

    a13 = v.line('a13', 'This module is the airframe, the flight controls and the landing gear. Module two is the engine, fuel and electrical system, and module three is the instruments and lights.')
    a14 = v.line('a14', 'For every part, you\'ll learn what it\'s called, what it does, and what to look for on the walkaround.')
    v.shot('SCENE', 'This module', '3D: the Cessna in flight over farmland, the camera sliding from the front quarter to the side',
           'plane3d', {'place': {'x': -2400, 'z': 2600, 'h': 1050, 'hdg': 0.6}, 'fly': {'v': 55}, 'prop': 2100, 'load': LOAD_PILOT, 'grade': WARM,
                       'cam': [ckey(0, [7.5, 1.9, 6.5], [0, 1.0, -3.0], 36), ckey('@end', [10.5, 1.3, -1.5], [0, 1.0, -3.4], 34)]},
           [a13, a14], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = ABVideo(F + '/v2', 'ab-1-v2', 1, 2, 'Key terms', 'Key terms: the airframe and its controls', music=1, poster=20.0,
                verify=['That each wing of this airplane holds a fuel tank is from the Cessna 172S POH as Section 2 cites it (pp. 1-5, 2-11); the POH was not re-opened for this video.'])
    c = v.cue
    k1 = v.line('k1', 'Here are the words you\'ll use on every walkaround. Each one is a part you can walk up and touch.')
    k2 = v.line('k2', 'Fuselage: the body of the airplane.', 'phak-3-3')
    k3 = v.line('k3', 'Empennage: the whole tail group.', 'phak-3-6')
    v.shot('TEACH', 'The big pieces', '3D: the left side; the fuselage lights up, then the tail',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [11.5, 2.0, -3.2], [0, 1.25, -4.0], 44), ckey('@end', [10.0, 2.2, -4.6], [0, 1.25, -4.4], 44)],
                       'parts': [L(c('k2'), c('k3', off=-0.1), FUSELAGE), L(c('k3'), '@end', EMPENNAGE)],
                       'labels': [lab(c('k2'), c('k3', off=-0.1), 'Fuselage', [0, 2.1, -4.2], 0, -10), lab(c('k3'), '@end', 'Empennage', [0, 2.9, -7.7], 0, -10)]},
           [k1, k2, k3], sfx=WIND)

    k4 = v.line('k4', 'Wing: it makes the lift. On this airplane, each wing also holds a fuel tank.', 'phak-3-3', 'poh-172s')
    k5 = v.line('k5', 'Wing strut: it braces the wing from below. A high wing held up by struts is called semi-cantilever.', 'phak-3-4')
    k6 = v.line('k6', 'Aileron: the hinged part on the back edge, out near the wingtip. Ailerons roll the airplane into a bank.', 'phak-6-3')
    k7 = v.line('k7', 'Flap: the hinged part closer to the body. Flaps add lift and drag, so you can fly slower to land.', 'phak-6-8')
    v.shot('TEACH', 'The wing', '3D: the left wing from in front, the strut from below, then the aileron and flap from behind; each part lit as it is named',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [7.6, 3.6, 2.6], [2.9, 1.8, -2.7], 46), ckey(c('k5', off=-0.3), [7.6, 3.6, 2.6], [2.9, 1.8, -2.7], 46),
                               ckey(c('k5', off=0.9), [4.9, 1.05, 0.2], [1.6, 1.35, -2.7], 50), ckey(c('k6', off=-0.3), [4.9, 1.05, 0.0], [1.6, 1.35, -2.7], 50),
                               ckey(c('k6', off=1.0), [6.6, 3.6, -8.2], [3.3, 1.9, -3.3], 46), ckey('@end', [5.8, 3.4, -8.0], [2.8, 1.9, -3.2], 46)],
                       'parts': [L(c('k4'), c('k5', off=-0.1), ['Wing_L']), L(c('k5'), c('k6', off=-0.1), nodes('strut')),
                                 L(c('k6'), c('k7', off=-0.1), nodes('aileron')), L(c('k7'), '@end', nodes('flap'))],
                       'labels': [lab(c('k4'), c('k5', off=-0.1), 'Wing', [4.2, 2.15, -2.4], 0, -30), lab(c('k5', off=0.9), c('k6', off=-0.1), 'Wing strut', [1.7, 1.45, -2.6], 0, -24),
                                  lab(c('k6', off=1.0), '@end', 'Aileron', [4.2, 2.05, -3.5], 0, -26), lab(c('k7'), '@end', 'Flap', [1.9, 2.0, -3.3], 0, -26)],
                       'rig': [{'k': 'flaps', 't': [c('k7', 'add lift and drag', off=-0.8), c('k7', 'add lift and drag', off=0.8)], 'to': 20}]},
           [k4, k5, k6, k7], sfx=WIND)

    k8 = v.line('k8', 'Horizontal stabilizer: the fixed part of the tail that lies flat. It steadies the nose up and down.', 'phak-3-6', 'phak-5-12')
    k9 = v.line('k9', 'Elevator: hinged to the back of it. The elevator pitches the nose up and down.', 'phak-3-6', 'phak-6-5')
    k10 = v.line('k10', 'Trim tab: a small hinged tab on the elevator. It takes away the pressure you\'d otherwise hold on the controls.', 'phak-3-6', 'phak-6-10')
    k11 = v.line('k11', 'Vertical stabilizer, or fin: the fixed part that stands up. Like a weather vane, it keeps the nose pointed into the wind of flight.', 'phak-3-6', 'phak-5-19')
    k12 = v.line('k12', 'Rudder: hinged to the fin. It swings the nose left and right.', 'phak-6-8')
    v.shot('TEACH', 'The tail', '3D: the tail from behind on the right; stabilizer, elevator, trim tab, fin and rudder lit in turn (the trim tab close up)',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [-4.6, 2.7, -12.6], [0, 1.45, -7.7], 40), ckey(c('k10', off=-0.3), [-4.3, 2.6, -12.3], [0, 1.45, -7.7], 40),
                               ckey(c('k10', off=0.9), [-1.25, 1.6, -9.4], [-0.45, 1.13, -8.1], 32), ckey(c('k11', off=-0.3), [-1.3, 1.62, -9.45], [-0.45, 1.13, -8.1], 32),
                               ckey(c('k11', off=0.9), [-4.4, 2.2, -11.6], [0, 1.75, -7.8], 42), ckey('@end', [-4.0, 2.3, -11.2], [0, 1.75, -7.8], 42)],
                       'parts': [L(c('k8'), c('k9', off=-0.1), nodes('hstab')), L(c('k9'), c('k10', off=-0.1), nodes('elevator')),
                                 L(c('k10'), c('k11', off=-0.1), nodes('trimtab')), L(c('k11'), c('k12', off=-0.1), nodes('vstab')), L(c('k12'), '@end', nodes('rudder'))],
                       'labels': [lab(c('k8'), c('k9', off=-0.1), 'Horizontal stabilizer', [-1.3, 1.25, -7.3], 0, -30), lab(c('k9'), c('k10', off=-0.1), 'Elevator', [-1.2, 1.2, -8.1], 0, 34),
                                  lab(c('k10', off=0.9), c('k11', off=-0.1), 'Trim tab', [-0.45, 1.2, -8.1], 0, -60), lab(c('k11', off=0.9), c('k12', off=-0.1), 'Vertical stabilizer (fin)', [0, 2.35, -7.4], -40, -24),
                                  lab(c('k12'), '@end', 'Rudder', [0, 2.0, -8.15], 30, -10)],
                       'rig': [{'k': 'yoke_pitch', 't': [c('k9', 'pitches the nose', off=-0.4), c('k9', 'pitches the nose', off=0.4)], 'to': 1},
                               {'k': 'yoke_pitch', 't': [c('k9', 'up and down.', off=-0.2), c('k9', 'up and down.', off=0.6)], 'to': 0},
                               {'k': 'trim', 't': [c('k10', 'on the elevator.', off=0.2), c('k10', 'on the elevator.', off=1.2)], 'to': -1},
                               {'k': 'trim', 't': [c('k10', 'on the controls.', off=-0.6), c('k10', 'on the controls.', off=0.4)], 'to': 0},
                               {'k': 'rudder', 't': [c('k12', 'left', off=-0.4), c('k12', 'left', off=0.3)], 'to': -1},
                               {'k': 'rudder', 't': [c('k12', 'and right.', off=-0.4), c('k12', 'and right.', off=0.4)], 'to': 1},
                               {'k': 'rudder', 't': [c('k12', 'and right.', off=0.9), c('k12', 'and right.', off=1.7)], 'to': 0}]},
           [k8, k9, k10, k11, k12], sfx=WIND)

    k13 = v.line('k13', 'Landing gear: two main wheels and a nosewheel. That layout is called tricycle gear, and you steer the nosewheel with the rudder pedals.', 'phak-3-7')
    k14 = v.line('k14', 'Brakes: one on each main wheel, worked by your toes on the pedals, left and right separately.', 'phak-7-34')
    v.shot('TEACH', 'The landing gear', '3D: low at the front left; the three wheels lit, the nosewheel steering, then the brake on the left main wheel close up',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [4.8, 1.05, 2.8], [0.5, 0.45, -2.0], 48), ckey(c('k14', off=-0.3), [4.4, 1.0, 2.2], [0.5, 0.45, -2.0], 48),
                               ckey(c('k14', off=1.1), [2.7, 0.75, -1.9], [1.25, 0.3, -3.0], 40), ckey('@end', [2.85, 0.78, -2.1], [1.25, 0.3, -3.0], 40)],
                       'farNear': 0.3,
                       'parts': [L(c('k13'), c('k14', off=-0.1), GEAR), L(c('k14', off=1.0), '@end', nodes('brakes', True), through=True)],
                       'labels': [lab(c('k13'), c('k14', off=-0.1), 'Main gear', [1.35, 0.05, -3.0], 0, 30), lab(c('k13', 'and a nosewheel'), c('k14', off=-0.1), 'Nosewheel', [0, 0.05, -1.35], 0, 30),
                                  lab(c('k14', off=1.1), '@end', 'Brake (inside the wheel fairing)', [1.25, 0.3, -3.0], 0, -120)],
                       'rig': [{'k': 'rudder', 't': [c('k13', 'you steer', off=-0.2), c('k13', 'you steer', off=0.6)], 'to': -1},
                               {'k': 'rudder', 't': [c('k13', 'the rudder pedals.', off=-0.6), c('k13', 'the rudder pedals.', off=0.4)], 'to': 1},
                               {'k': 'rudder', 't': [c('k14', off=-0.4), c('k14', off=0.6)], 'to': 0}]},
           [k13, k14], sfx=WIND)

    k15 = v.line('k15', 'One more pair of words. Ailerons, elevator and rudder are the primary flight controls. Flaps and trim are the secondary flight controls.', 'phak-6-2', 'phak-6-8')
    v.shot('TEACH', 'Primary and secondary', 'Board: the primary and the secondary flight controls',
           'board', abboard('Key terms', 'Flight controls', [
               item(c('k15', 'One more pair of words.', off=0.1), 'Primary', 'Ailerons, elevator, rudder', tone='amber'),
               item(c('k15', 'primary flight controls.', off=0.1), 'Secondary', 'Flaps, trim')], cols=2),
           [k15])
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = ABVideo(F + '/v3', 'ab-1-v3', 1, 3, 'How it works', 'How the controls move the airplane', music=2, poster=14.0)
    c = v.cue
    h1 = v.line('h1', 'In the air, an airplane turns about three lines, called axes. All three pass through its center of gravity.', 'phak-5-12')
    h2 = v.line('h2', 'It rolls about the line from nose to tail. It pitches, nose up and down, about the line from wingtip to wingtip. And it yaws, nose left and right, about a line straight up and down.', 'phak-5-12')
    v.shot('TEACH', 'Three axes', '3D in the air: the airplane rolls, then pitches, then yaws, each motion named as it happens',
           'plane3d', {'place': AIR, 'prop': 2100, 'load': LOAD_PILOT, 'world': True,
                       'cam': [wkey(0, 9.5, -6.5, 2.6, fov=40), wkey('@end', 8.5, -7.5, 2.2, fov=40)],
                       'att': [{'t': c('h2', off=-0.2)}, {'t': c('h2', 'nose to tail.', off=-0.6), 'roll': 30}, {'t': c('h2', 'It pitches', off=-0.3)},
                               {'t': c('h2', 'nose up and down', off=-0.2), 'pitch': 14}, {'t': c('h2', 'And it yaws', off=-0.3)},
                               {'t': c('h2', 'nose left and right', off=0.2), 'yaw': -22}, {'t': '@end'}],
                       'labels': [lab(c('h2'), c('h2', 'It pitches', off=-0.1), 'Roll', [0, 2.6, -3.0], 0, -20),
                                  lab(c('h2', 'It pitches'), c('h2', 'And it yaws', off=-0.1), 'Pitch', [0, 2.6, -3.0], 0, -20),
                                  lab(c('h2', 'And it yaws'), '@end', 'Yaw', [0, 2.6, -3.0], 0, -20)]},
           [h1, h2], sfx=CRUISE)

    h3 = v.line('h3', 'Turn the control wheel to the right. The right aileron goes up, and the left one goes down.', 'phak-6-3')
    h4 = v.line('h4', 'The lowered aileron gives the left wing more lift, the raised one gives the right wing less, and the airplane rolls to the right.', 'phak-6-3')
    h4b = v.line('h4b', 'There\'s a side effect. The lowered aileron also makes more drag, so the nose swings away from the turn. That\'s adverse yaw, and rudder cancels it. Every turn uses aileron and rudder together.', 'phak-6-3', 'phak-6-4')
    v.shot('TEACH', 'Ailerons', '3D in the air from behind: both ailerons lit; they move with the wheel, then the airplane rolls right',
           'plane3d', {'place': AIR, 'prop': 2100, 'load': LOAD_PILOT, 'world': True,
                       'cam': [wkey(0, -16.5, 0.0, 2.6, at=(-3.0, 0, 1.6), fov=40), wkey('@end', -15.5, 1.5, 2.2, at=(-3.0, 0, 1.6), fov=40)],
                       'parts': [L(c('h3'), c('h4b', 'and rudder cancels it.', off=-1.2), nodes('aileron', True)),
                                 L(c('h4b', 'and rudder cancels it.', off=-0.9), '@end', nodes('rudder'))],
                       'rig': [{'k': 'yoke_roll', 't': [c('h3', 'to the right.', off=-0.5), c('h3', 'to the right.', off=0.4)], 'to': 1},
                               {'k': 'rudder', 't': [c('h4b', 'and rudder cancels it.', off=-0.6), c('h4b', 'and rudder cancels it.', off=0.2)], 'to': 1}],
                       'att': [{'t': c('h4', 'and the airplane rolls', off=-0.6)}, {'t': c('h4b', off=-0.2), 'roll': 28},
                               {'t': c('h4b', 'swings away', off=-0.5), 'roll': 28}, {'t': c('h4b', 'from the turn.', off=0.3), 'roll': 28, 'yaw': -9},
                               {'t': c('h4b', 'and rudder cancels it.', off=-0.6), 'roll': 28, 'yaw': -9}, {'t': c('h4b', 'and rudder cancels it.', off=0.6), 'roll': 28}, {'t': '@end', 'roll': 28}],
                       'labels': [lab(c('h3', 'The right aileron'), c('h4b', off=-0.2), 'Right aileron up', [-4.0, 2.2, -3.5], -30, -40),
                                  lab(c('h3', 'and the left one'), c('h4b', off=-0.2), 'Left aileron down', [4.0, 2.2, -3.5], 30, -40),
                                  lab(c('h4b', 'That\'s adverse yaw', off=-0.2), c('h4b', 'and rudder cancels it.', off=-0.3), 'Adverse yaw', [0, 2.7, -3.0], 0, -30),
                                  lab(c('h4b', 'and rudder cancels it.', off=-0.6), '@end', 'Rudder', [0, 2.2, -8.1], 0, -30)]},
           [h3, h4, h4b], sfx=CRUISE)

    h5 = v.line('h5', 'Pull the wheel back, and the elevator rises. The air pushes the tail down, so the nose comes up. Push forward, and the nose goes down.', 'phak-6-5')
    v.shot('TEACH', 'Elevator', '3D in the air from the left of the tail: the elevator lit; it rises and the nose comes up, then the reverse',
           'plane3d', {'place': AIR, 'prop': 2100, 'load': LOAD_PILOT, 'world': True,
                       'cam': [wkey(0, -10.5, 7.5, 1.6, at=(-4.2, 0, 1.1), fov=46), wkey('@end', -9.5, 8.2, 1.9, at=(-4.0, 0, 1.1), fov=46)],
                       'parts': [L(c('h5'), '@end', nodes('elevator'))],
                       'rig': [{'k': 'yoke_pitch', 't': [c('h5', off=0.1), c('h5', 'the elevator rises.', off=-0.2)], 'to': 1},
                               {'k': 'yoke_pitch', 't': [c('h5', 'Push forward', off=-0.6), c('h5', 'Push forward', off=0.3)], 'to': -1},
                               {'k': 'yoke_pitch', 't': ['@end-1.2', '@end-0.4'], 'to': 0}],
                       'att': [{'t': c('h5', 'the tail down', off=-0.4)}, {'t': c('h5', 'nose comes up.', off=0.3), 'pitch': 14},
                               {'t': c('h5', 'Push forward', off=0.0), 'pitch': 14}, {'t': c('h5', 'goes down.', off=0.4), 'pitch': -8}, {'t': '@end', 'pitch': -8}]},
           [h5], sfx=CRUISE)

    h6 = v.line('h6', 'Push the left rudder pedal, and the rudder swings left. That pushes the tail right, and the nose yaws to the left.', 'phak-6-8')
    v.shot('TEACH', 'Rudder', '3D in the air from above and behind: the rudder lit; it swings left and the nose yaws left',
           'plane3d', {'place': AIR, 'prop': 2100, 'load': LOAD_PILOT, 'world': True,
                       'cam': [wkey(0, -15.0, -2.0, 7.0, at=(-3.6, 0, 1.0), fov=42), wkey('@end', -14.0, -3.0, 7.5, at=(-3.6, 0, 1.0), fov=42)],
                       'parts': [L(c('h6'), '@end', nodes('rudder'))],
                       'rig': [{'k': 'rudder', 't': [c('h6', 'the rudder swings left.', off=-0.9), c('h6', 'the rudder swings left.', off=0.1)], 'to': -1}],
                       'att': [{'t': c('h6', 'That pushes', off=-0.2)}, {'t': c('h6', 'yaws to the left.', off=0.4), 'yaw': -24}, {'t': '@end', 'yaw': -24}]},
           [h6], sfx=CRUISE)

    h7 = v.line('h7', 'On the ground, the same pedals steer the nosewheel. You taxi with your feet, not with the control wheel.', 'phak-3-7')
    v.shot('TEACH', 'Steering', '3D on the ramp, low at the nose: the nosewheel lit, turning left and right with the pedals',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [1.6, 0.75, 2.6], [0, 0.35, -1.3], 40), ckey('@end', [2.0, 0.8, 2.3], [0, 0.35, -1.3], 40)],
                       'parts': [L(c('h7', off=0.2), '@end', nodes('nosewheel', True))],
                       'rig': [{'k': 'rudder', 't': [c('h7', 'steer', off=-0.2), c('h7', 'steer', off=0.6)], 'to': -1},
                               {'k': 'rudder', 't': [c('h7', 'the nosewheel.', off=-0.2), c('h7', 'the nosewheel.', off=0.8)], 'to': 1},
                               {'k': 'rudder', 't': [c('h7', 'You taxi', off=0.2), c('h7', 'with your feet', off=0.4)], 'to': -1},
                               {'k': 'rudder', 't': ['@end-1.6', '@end-0.6'], 'to': 0}]},
           [h7], sfx=WIND)

    h8 = v.line('h8', 'The trim wheel moves the trim tab. Once the airplane is flying the way you want, trim holds the elevator there, so you don\'t have to keep pressure on the wheel.', 'phak-6-10')
    v.shot('TEACH', 'Trim', '3D: the trim wheel lit from the seat, then the tab on the elevator moving',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [seat(0, [0.0, 0.96, -2.03], 36, lean=(-0.12, -0.18, 0.12)), seat(c('h8', 'moves the trim tab.', off=-0.2), [0.0, 0.96, -2.03], 36, lean=(-0.12, -0.18, 0.12)),
                               ckey(c('h8', 'moves the trim tab.', off=0.4), [-1.25, 1.6, -9.4], [-0.45, 1.13, -8.1], 32), ckey('@end', [-1.45, 1.66, -9.6], [-0.45, 1.13, -8.1], 32)],
                       'parts': [L(c('h8'), c('h8', 'moves the trim tab.', off=0.2), nodes('trimwheel')), L(c('h8', 'moves the trim tab.', off=0.4), '@end', nodes('trimtab'))],
                       'rig': [{'k': 'trim', 't': [c('h8', 'The trim wheel', off=0.2), c('h8', 'moves the trim tab.', off=-0.2)], 'to': -1},
                               {'k': 'trim', 't': [c('h8', 'trim holds', off=-0.4), c('h8', 'the elevator there', off=0.2)], 'to': 0.6}]},
           [h8], sfx=WIND)

    h9 = v.line('h9', 'And the flap lever lowers the flaps. They add lift and drag, so the airplane can fly slower for landing.', 'phak-6-8')
    h10 = v.line('h10', 'Ailerons, elevator and rudder: those are the primary controls. Flaps and trim are the secondary ones.', 'phak-6-2', 'phak-6-8')
    v.shot('TEACH', 'Flaps', '3D in flight beside the left wing: the flaps lit and lowering; then the primary controls lit together, then flaps and trim',
           'plane3d', {'place': {'x': -2400, 'z': 2600, 'h': 1050, 'hdg': 0.6}, 'fly': {'v': 40}, 'prop': 1900, 'load': LOAD_PILOT, 'grade': WARM,
                       'cam': [ckey(0, [8.5, 3.6, -9.5], [2.0, 1.6, -3.6], 40), ckey(c('h10', off=-0.3), [8.0, 3.4, -9.0], [2.0, 1.6, -3.6], 40),
                               ckey(c('h10', off=0.8), [9.0, 5.5, -13.0], [0, 1.3, -4.4], 44), ckey('@end', [8.4, 5.3, -12.4], [0, 1.3, -4.4], 44)],
                       'parts': [L(c('h9', off=0.3), c('h10', off=-0.1), nodes('flap', True)),
                                 L(c('h10', off=0.8), c('h10', 'Flaps and trim', off=-0.2), nodes('aileron', True) + nodes('elevator') + nodes('rudder')),
                                 L(c('h10', 'Flaps and trim'), '@end', nodes('flap', True) + nodes('trimtab'))],
                       'labels': [lab(c('h10', off=0.8), c('h10', 'Flaps and trim', off=-0.2), 'Primary', [0, 2.9, -6.0], 0, -30),
                                  lab(c('h10', 'Flaps and trim'), '@end', 'Secondary', [0, 2.9, -6.0], 0, -30)],
                       'rig': [{'k': 'flaps', 't': [c('h9', 'lowers the flaps.', off=-0.6), c('h9', 'They add lift', off=0.6)], 'to': 30},
                               {'k': 'flaps', 't': [c('h10', off=0.0), c('h10', off=0.6)], 'to': 0}]},
           [h9, h10], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v4 Watch it done: the walkaround
def v4():
    v = ABVideo(F + '/v4', 'ab-1-v4', 1, 4, 'Watch it done', 'Walk around the airframe', music=3, poster=40.0,
                verify=['The control surface items (freedom of movement and security, trim tab security) follow the Cessna 172S POH preflight checklist as Section 2 cites it (p. 4-7); the POH was not re-opened for this video.'])
    c = v.cue
    w1 = v.line('w1', 'Here\'s a walkaround of the airframe and landing gear, following the Airplane Flying Handbook.', 'afh-2-6')
    w2 = v.line('w2', 'It starts as you walk up. Look at the airplane as a whole. Is anything bent or out of line? Any drips or puddles under it?', 'afh-2-4')
    v.shot('SCENE', 'Walking up', '3D: walking toward the airplane on the ramp from the front left',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [13.0, 1.7, 8.0], [0, 1.0, -3.2], 40), ckey('@end', [7.0, 1.7, 3.5], [0, 0.9, -3.2], 42)]},
           [w1, w2], sfx=WIND)

    w3 = v.line('w3', 'Inside first. The master, alternator and magneto switches off. The control lock removed. The trim set for takeoff.', 'afh-2-5')
    v.shot('TEACH', 'The cabin', '3D from the pilot\'s seat: the switches, the control wheel and the trim wheel lit in turn',
           'plane3d', {'load': EMPTY,
                       'cam': [ckey(0, [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 34), ckey(c('w3', 'The control lock', off=-0.4), [0.35, 1.64, -2.87], [0.42, 1.12, -1.94], 34),
                               seat(c('w3', 'The control lock', off=0.4), [0.29, 1.32, -2.0], 50), seat(c('w3', 'The trim', off=-0.4), [0.29, 1.32, -2.0], 50),
                               seat(c('w3', 'The trim', off=0.4), [0.0, 0.96, -2.03], 38, lean=(-0.12, -0.18, 0.12)), seat('@end', [0.0, 0.96, -2.03], 38, lean=(-0.12, -0.18, 0.12))],
                       'parts': [L(c('w3', 'The master'), c('w3', 'The control lock', off=-0.2), nodes('master'), ring=True, pad=1.6),
                                 L(c('w3', 'The master'), c('w3', 'The control lock', off=-0.2), nodes('ignition'), ring=True, pad=1.4),
                                 L(c('w3', 'The control lock', off=0.4), c('w3', 'The trim', off=-0.2), nodes('yoke')),
                                 L(c('w3', 'The trim', off=0.4), '@end', nodes('trimwheel'))]},
           [w3])

    # the walk itself: counterclockwise from the cabin door (C172S frame, x toward the left wing)
    w4 = v.line('w4', 'Then start at the cabin door and work your way around, counterclockwise.', 'afh-2-6')
    w5 = v.line('w5', 'Along the skin, look for dents, ripples and creases, and loose rivets. A loose rivet often shows a dark ring of oxide around its head.', 'afh-2-6')
    w6 = v.line('w6', 'At the tail, check the leading edges for dents from rocks, birds or hangar rash. The elevator and rudder should move freely and be secure, and so should the trim tab.', 'afh-2-7', 'poh-172s')
    w7 = v.line('w7', 'Then the right wing. The flap secure, the aileron moving freely.', 'poh-172s')
    w8 = v.line('w8', 'Wingtips are often thin fiberglass: look for cracks around the screw holes. Check the leading edge, and the strut where it attaches. Stress gathers at attach points.', 'afh-2-6', 'afh-2-7')
    w9 = v.line('w9', 'At each main wheel: the tire\'s inflation, its tread, and any cuts or bulges. The brake lines should be dry. Any fluid leaking from the gear or brakes is not acceptable.', 'afh-2-11')
    w10 = v.line('w10', 'At the nose: the strut properly inflated, the nose tire, and the shimmy damper, which stops the nosewheel from shaking. The engine and fuel checks come in module two.', 'afh-2-11')
    w11 = v.line('w11', 'Then the left wing the same way: leading edge, wingtip, aileron and flap. And you\'re back where you started.')
    walk = [ckey(0, [2.9, 1.55, -3.7], [0.6, 1.2, -2.4], 50),
            ckey(c('w5', off=-0.2), [2.9, 1.55, -3.9], [0.6, 1.2, -2.6], 50),
            ckey(c('w5', off=1.6), [2.1, 1.6, -5.0], [0.45, 1.2, -6.2], 50),
            ckey(c('w6', off=-0.4), [2.4, 1.7, -6.2], [0.4, 1.2, -7.2], 50),
            ckey(c('w6', off=1.4), [3.1, 1.8, -7.2], [0.2, 1.4, -7.9], 52),
            ckey(c('w6', 'The elevator', off=-0.2), [0.9, 1.9, -11.2], [0, 1.4, -7.9], 46),
            ckey(c('w6', 'and so should', off=-0.4), [-1.3, 1.62, -9.5], [-0.45, 1.13, -8.1], 34),
            ckey(c('w7', off=-0.2), [-2.6, 1.7, -6.0], [-2.6, 1.6, -3.6], 50),
            ckey(c('w7', 'the aileron', off=-0.2), [-4.6, 1.7, -5.4], [-4.1, 1.9, -3.4], 50),
            ckey(c('w8', off=-0.2), [-6.9, 2.3, -1.3], [-5.4, 2.0, -2.7], 42),
            ckey(c('w8', 'Check the leading edge', off=-0.2), [-6.8, 1.75, 0.3], [-4.6, 1.95, -2.2], 46),
            ckey(c('w8', 'the strut', off=-0.2), [-4.5, 1.45, 0.1], [-1.9, 1.45, -2.6], 50),
            ckey(c('w9', off=-0.2), [-2.9, 0.95, -1.4], [-1.26, 0.35, -3.0], 46),
            ckey(c('w9', 'The brake', off=-0.2), [-2.6, 0.8, -1.8], [-1.2, 0.3, -3.0], 42),
            ckey(c('w10', off=-0.2), [-1.4, 1.3, 2.3], [0, 0.6, -1.1], 46),
            ckey(c('w10', 'The engine', off=-0.2), [-0.3, 1.5, 2.8], [0, 0.8, -1.0], 46),
            ckey(c('w11', off=-0.2), [4.0, 1.6, 0.8], [3.4, 1.8, -2.2], 48),
            ckey(c('w11', 'aileron and flap.', off=-0.6), [7.2, 1.8, -4.6], [4.6, 1.9, -3.0], 48),
            ckey('@end', [3.0, 1.55, -4.1], [0.6, 1.2, -2.4], 50)]
    for k in walk[1:-1]: k['ease'] = 'linear'      # an even walking pace between the stops
    v.shot('TEACH', 'The walkaround', '3D: one walk round the airplane at eye height, counterclockwise from the cabin door; each part lit as it is named',
           'plane3d', {'load': EMPTY, 'grade': WARM, 'cam': walk, 'farNear': 0.3,
                       'parts': [L(c('w5'), c('w6', off=-0.1), FUSELAGE),
                                 L(c('w6'), c('w6', 'The elevator', off=-0.1), ['Horizontal_Stabilizer', 'Vertical_Fin', 'Dorsal_Fin']),
                                 L(c('w6', 'The elevator'), c('w6', 'and so should', off=-0.1), nodes('elevator') + nodes('rudder')),
                                 L(c('w6', 'and so should'), c('w7', off=-0.1), nodes('trimtab')),
                                 L(c('w7'), c('w7', 'the aileron', off=-0.1), ['Flap_R']),
                                 L(c('w7', 'the aileron'), c('w8', off=-0.1), ['Aileron_R']),
                                 L(c('w8', 'Check the leading edge'), c('w8', 'the strut', off=-0.1), ['Wing_R']),
                                 L(c('w8', 'the strut'), c('w9', off=-0.1), ['Wing_Strut_R']),
                                 L(c('w9'), c('w9', 'The brake', off=-0.1), ['Main_Tire_R', 'Main_Wheel_R']),
                                 L(c('w9', 'The brake'), c('w10', off=-0.1), ['Brake_Disc_R', 'Brake_Caliper_R', 'Brake_Line_Leg_R']),
                                 L(c('w10'), c('w10', 'The engine', off=-0.1), nodes('nosestrut', True) + ['Nose_Tire']),
                                 L(c('w11'), c('w11', 'aileron and flap.', off=-1.4), ['Wing_L']),
                                 L(c('w11', 'aileron and flap.', off=-1.3), c('w11', 'And you\'re back', off=-0.1), ['Aileron_L', 'Flap_L'])],
                       'rig': [{'k': 'yoke_pitch', 't': [c('w6', 'The elevator', off=0.2), c('w6', 'move freely', off=0.0)], 'to': 1},
                               {'k': 'yoke_pitch', 't': [c('w6', 'move freely', off=0.0), c('w6', 'and be secure', off=0.0)], 'to': 0},
                               {'k': 'rudder', 't': [c('w6', 'move freely', off=-0.2), c('w6', 'and be secure', off=-0.2)], 'to': 1},
                               {'k': 'rudder', 't': [c('w6', 'and be secure', off=-0.2), c('w6', 'and so should', off=-0.4)], 'to': 0},
                               {'k': 'yoke_roll', 't': [c('w7', 'moving freely', off=-0.6), c('w7', 'moving freely', off=0.2)], 'to': -1},
                               {'k': 'yoke_roll', 't': [c('w7', 'moving freely', off=0.4), c('w8', off=-0.2)], 'to': 0}],
                       'labels': [lab(c('w5', off=1.6), c('w6', off=-0.1), 'Dents, ripples, loose rivets', [0.55, 1.45, -5.6], 0, -60),
                                  lab(c('w6'), c('w6', 'The elevator', off=-0.1), 'Leading edges', [1.0, 1.3, -7.3], 0, -40),
                                  lab(c('w8'), c('w8', 'Check the leading edge', off=-0.1), 'Wingtip: cracks at screw holes', [-5.45, 2.1, -2.7], 0, -50),
                                  lab(c('w8', 'the strut'), c('w9', off=-0.1), 'Attach points', [-0.8, 1.0, -2.6], 0, -40),
                                  lab(c('w9'), c('w9', 'The brake', off=-0.1), 'Tire: inflation, tread, cuts', [-1.3, 0.6, -3.0], 0, -60)]},
           [w4, w5, w6, w7, w8, w9, w10, w11], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = ABVideo(F + '/v5', 'ab-1-v5', 1, 5, 'Mistakes and recap', 'Airframe mistakes, and the recap', music=4, poster=8.0)
    c = v.cue
    m1 = v.line('m1', 'Here are the airframe mistakes that catch new pilots, and the fix for each.')
    m2 = v.line('m2', 'One: the control lock. While it\'s in, the controls can\'t move. Remove it in the cabin before anything else, and put it back in when you secure the airplane after the flight.', 'afh-2-5', 'afh-2-23')
    v.shot('TEACH', 'The control lock', '3D from the pilot\'s seat: the control wheel lit',
           'plane3d', {'load': EMPTY,
                       'cam': [seat(0, [0.29, 1.32, -2.0], 52), seat('@end', [0.29, 1.3, -2.0], 44)],
                       'parts': [L(c('m2'), '@end', nodes('yoke'))]},
           [m1, m2])

    m3 = v.line('m3', 'Two: a lazy control check. Before takeoff, move the controls through their entire range: full aileron, elevator and rudder, in every direction. The handbook says not doing that is not acceptable.', 'afh-2-21')
    v.shot('TEACH', 'Full and free', '3D from above and behind: all the control surfaces lit, moving to their stops one after another',
           'plane3d', {'load': LOAD_PILOT, 'grade': WARM,
                       'cam': [ckey(0, [5.5, 6.5, -15.5], [0, 1.4, -4.6], 44), ckey('@end', [4.0, 6.0, -14.5], [0, 1.4, -4.6], 44)],
                       'parts': [L(c('m3', 'full aileron'), '@end', nodes('aileron', True) + nodes('elevator') + nodes('rudder'))],
                       'rig': [{'k': 'yoke_roll', 't': [c('m3', 'full aileron', off=-0.2), c('m3', 'full aileron', off=0.5)], 'to': -1},
                               {'k': 'yoke_roll', 't': [c('m3', 'full aileron', off=0.6), c('m3', 'elevator', off=0.1)], 'to': 1},
                               {'k': 'yoke_roll', 't': [c('m3', 'elevator', off=0.2), c('m3', 'and rudder', off=-0.2)], 'to': 0},
                               {'k': 'yoke_pitch', 't': [c('m3', 'elevator', off=-0.1), c('m3', 'elevator', off=0.5)], 'to': 1},
                               {'k': 'yoke_pitch', 't': [c('m3', 'elevator', off=0.6), c('m3', 'and rudder', off=0.2)], 'to': -1},
                               {'k': 'yoke_pitch', 't': [c('m3', 'and rudder', off=0.3), c('m3', 'in every direction.', off=-0.3)], 'to': 0},
                               {'k': 'rudder', 't': [c('m3', 'and rudder', off=0.0), c('m3', 'and rudder', off=0.6)], 'to': -1},
                               {'k': 'rudder', 't': [c('m3', 'and rudder', off=0.7), c('m3', 'in every direction.', off=0.2)], 'to': 1},
                               {'k': 'rudder', 't': [c('m3', 'in every direction.', off=0.3), c('m3', 'The handbook', off=0.2)], 'to': 0}]},
           [m3], sfx=WIND)

    m4 = v.line('m4', 'Three: the trim. Set it for takeoff on the cabin check, and check it again before takeoff.', 'afh-2-5', 'afh-2-21')
    m5 = v.line('m5', 'Four: a glance instead of a look. Damage hides along the rivet lines and at the attach points: ripples, creases, dents, and loose rivets.', 'afh-2-6')
    m6 = v.line('m6', 'Five: the tires. A cut, a bulge or visible cord makes a tire unairworthy. Move the airplane a little, so you see the whole tire.', 'afh-2-11')
    m7 = v.line('m7', 'Six: leaks. Look at the gear and the ground under it. Any amount of fluid leaking from the struts or the brakes is not acceptable.', 'afh-2-10', 'afh-2-11')
    v.shot('TEACH', 'Trim, skin, tires', '3D: the trim tab, then the wing strut attach point, then the left main tire close up',
           'plane3d', {'load': EMPTY, 'grade': WARM,
                       'cam': [ckey(0, [-1.25, 1.6, -9.4], [-0.45, 1.13, -8.1], 32), ckey(c('m5', off=-0.3), [-1.4, 1.65, -9.55], [-0.45, 1.13, -8.1], 32),
                               ckey(c('m5', off=0.6), [4.6, 1.3, -0.9], [1.7, 1.4, -2.7], 46), ckey(c('m6', off=-0.3), [4.4, 1.3, -1.1], [1.7, 1.4, -2.7], 46),
                               ckey(c('m6', off=0.6), [2.6, 0.55, -1.6], [1.3, 0.28, -3.0], 42), ckey(c('m7', off=-0.3), [2.75, 0.6, -1.9], [1.3, 0.28, -3.0], 42),
                               ckey(c('m7', off=0.8), [2.7, 0.75, -1.9], [1.25, 0.3, -3.0], 40), ckey('@end', [2.85, 0.78, -2.1], [1.25, 0.3, -3.0], 40)], 'farNear': 0.3,
                       'parts': [L(c('m4'), c('m5', off=-0.1), nodes('trimtab')), L(c('m5', off=0.6), c('m6', off=-0.1), nodes('strut') + ['Wing_L']),
                                 L(c('m6', off=0.6), c('m7', off=-0.1), ['Main_Tire_L']), L(c('m7', off=0.8), '@end', nodes('brakes', True) + ['Main_Gear_Leg_L'], through=True)]},
           [m4, m5, m6, m7], sfx=WIND)

    r1 = v.line('r1', 'Now the recap. Five big pieces: fuselage, wings, empennage, landing gear, and powerplant.', 'phak-3-3')
    r2 = v.line('r2', 'The wheel works the ailerons and elevator; your feet work the rudder, the nosewheel and the brakes.', 'phak-6-3', 'phak-6-5', 'phak-6-8', 'phak-3-7')
    r2b = v.line('r2b', 'Ailerons, elevator and rudder are the primary controls. Flaps and trim are secondary.', 'phak-6-2', 'phak-6-8')
    r3 = v.line('r3', 'Walk around counterclockwise from the door. And the call on whether it\'s safe to fly is yours.', 'afh-2-6', 'cfr-91-7')
    r4 = v.line('r4', 'Next, module two: the engine, the fuel, and the electrical system.')
    v.shot('TEACH', 'Recap', 'Board: the recap cards',
           'board', abboard('Module 1 recap', 'Airframe, controls, gear', [
               item(c('r1', 'Five big pieces', off=-0.2), 'Five big pieces', 'Fuselage, wings, empennage, landing gear, powerplant'),
               item(c('r2', off=-0.1), 'Hands', 'Control wheel: ailerons and elevator'),
               item(c('r2', 'your feet', off=-0.2), 'Feet', 'Rudder pedals: rudder, nosewheel, brakes'),
               item(c('r2b', off=-0.1), 'Primary and secondary', 'Ailerons, elevator, rudder; flaps and trim'),
               item(c('r3', off=-0.1), 'Walkaround', 'Counterclockwise from the cabin door'),
               item(c('r3', 'And the call', off=-0.2), 'Your call', 'Is it in condition for safe flight?', tone='amber')], cols=2),
           [r1, r2, r2b, r3, r4])
    v.save()


if __name__ == '__main__':
    import sys
    want = sys.argv[1:] or ['1', '2', '3', '4', '5']
    for n in want: globals()['v' + n]()
