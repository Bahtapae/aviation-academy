"""Section 5 (Weight, Balance and Performance) videos, module 1: weights, arms and moments (5 videos).
Writes content/performance/videos/01-weight/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C chapter 10 (p. 10-1 to 10-7),
Weight and Balance Handbook FAA-H-8083-1B chapters 1 and 2, 14 CFR 91.9, ACS 6C Task I.F. Worksheet numbers: Study's own
(walkaround/src/wb/lessons.js, loading s2 and core)."""
import sys
from wb import *

F = '01-weight'
RUL = dict(y=-0.45, x=0.35)
TERM = [70, 40, 1180]     # a term card in the sky over the side view


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WBVideo(F + '/v1', 'wb-1-v1', 1, 1, 'Why it matters', 'Under the maximum, and still not safe', music=0, poster=3.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Three friends, two bags, and fuel for a short trip. Everything fits in the airplane. But fitting is not the same as being safe to fly.', 'phak-10-4')
    v.shot('SCENE', 'Everything fits', '3D: the 172S on the ramp, doors open; a duffel and a backpack are carried into the baggage area',
           'wbf', wb(train=False, scene={'load': {**L3['core'], 'bags': []}, 'rig': {'baggage_door': 1, 'door_L': 1}, 'scale': 0.75,
                            'moves': [{'bag': 'duffel', 'to': 'b2', 't': [c('a1', 'Three friends,'), c('a1', 'two bags,', 0.9)]}, {'bag': 'backpack', 'to': 'b1', 't': [c('a1', 'two bags,', 0.6), c('a1', 'short trip.', 0.1)]}],
                            'cam': cam((0, (6.4, 1.9, -9.0), (0.4, 0.95, -4.5), 40), ('@end', (5.2, 1.6, -8.6), (0.4, 0.95, -4.7), 38))},
                     say=[{'t': [c('a1', 'Everything fits', -0.2), '@end'], 'text': 'It all fits.', 'box': [90, 84], 'fs': 118}]),
           [a1], sfx=RAMP)

    a2 = v.line('a2', 'This loading is about 100 pounds under the maximum weight, and it is still not allowed. Too much of the weight sits near the tail.', 'wb-sheet', 'tcds')
    a3 = v.line('a3', 'In many airplanes, you cannot fill every seat, the baggage area and the fuel tanks, and still be inside the limits.', 'phak-10-4')
    v.shot('TEACH', 'Still not allowed', '3D from the side, cabin cut open: two people in the back and the duffel far aft; the weight check passes and the balance check fails',
           'wbf', wb(scene=side('core', up=0.86), push=push(1, 1.03, 55, 45),
                     words=[word([c('a2', 'Too much of the weight', -0.2), '@end'], 'Two in the back', {'st': 78, 'y': 1.55, 'x': 0.3}, dx=-250, dy=-215, kind='rear'),
                            word([c('a2', 'sits near the tail.', -0.8), '@end'], 'Heavy bag, far back', {'st': 123, 'y': 0.95, 'x': 0.3}, dx=130, dy=-250, kind='b2')],
                     cards=[card('checks', [90, 776, 1740], 0.5, fs=36, items=[
                         {'t': 0.6, 'name': 'Weight: under the maximum', 'vt': c('a2', 'the maximum weight,', -0.4), 'ok': True},
                         {'t': 0.9, 'name': 'Balance: outside the limits', 'vt': c('a2', 'still not allowed.', -0.5), 'ok': False}])]),
           [a2, a3], sfx=RAMP)

    b1 = v.line('b1', 'So before any flight, you check two things: how much the airplane weighs, and where it balances. The balance point is called the center of gravity, or CG.', 'phak-10-4', 'phak-10-2', 'wbh-1-2')
    v.shot('TEACH', 'Two things to check', '3D in flight from the side: a weight arrow, then the CG symbol on the airplane',
           'wbf', wb(train=False, scene={'load': L3['core'], 'place': {'x': 900, 'z': -500, 'h': 260, 'hdg': 1.2}, 'fly': {'v': 52}, 'prop': 2100, 'scale': 0.75,
                            'cam': cam((0, (17, 2.0, -2.4), (0, 1.2, -3.9), 28), ('@end', (16, 1.4, -4.6), (0, 1.2, -3.9), 27))},
                     cg=[{'t': [c('b1', 'where it balances.', -0.6), '@end'], 'st': 43.3, 'y': 1.15, 'r': 40}],
                     arrows=[{'t': [c('b1', 'how much', -0.2), '@end'], 'at': {'st': 43.3, 'y': 0.35}, 'dir': 'down', 'len': 250, 'kind': 'hot', 'w': 22, 'text': 'How much it weighs', 'dy': 40}],
                     words=[word([c('b1', 'where it balances.', -0.5), c('b1', 'where it balances.', 2.2)], 'Where it balances', {'st': 43.3, 'y': 1.15}, dx=-420, dy=-230),
                            word([c('b1', 'the center of gravity,', -0.7), '@end'], 'Center of gravity (CG)', {'st': 43.3, 'y': 1.15}, dx=-420, dy=-230, kind='hot')]),
           [b1], sfx=CRUISE)

    c1 = v.line('c1', 'If it weighs too much, it needs a longer takeoff run and a higher takeoff speed. It climbs worse, and it stalls at a higher speed. Flying above the maximum weight also puts the structure at risk.', 'phak-10-1', 'phak-10-3')
    v.shot('TEACH', 'Too heavy', '3D beside the runway: a full airplane rolls a long way before it lifts; the effects are listed',
           'wbf', wb(train=False, scene={'load': {**L3['four'], 'fuelGal': 53}, 'place': ground(300), 'fly': {'v': 16, 'acc': 1.15, 'rot': {'t': [11, 13], 'deg': 7}, 'lift': {'t': 12.4, 'rate': 0.7, 'pow': 1.4}}, 'prop': 2100, 'scale': 0.6, 'cam': cam((0, (9.4, 2.2, 5.4), (-2.4, 1.2, 1.3), 44), ('@end', (10.2, 1.6, 3.6), (-2.4, 1.3, 0.9), 43))},
                     cards=[card('terms', [80, 90, 640], c('c1', 'If it weighs', 0.2), fs=36, title='Too heavy', items=[
                         item(c('c1', 'a longer takeoff run', -0.5), 'Longer takeoff run'), item(c('c1', 'a higher takeoff speed.', -0.5), 'Higher takeoff speed'),
                         item(c('c1', 'It climbs worse,', -0.4), 'Weaker climb'), item(c('c1', 'it stalls at a higher speed.', -0.8), 'Higher stall speed'), item(c('c1', 'puts the structure', -0.6), 'Structure at risk')])]),
           [c1], sfx=[{'name': 'taxi', 'at': 0, 'gain_db': -20, 'duck_db': -6}])

    c2 = v.line('c2', 'If the CG is too far back, the airplane is less stable, and stalls and spins are harder to recover from. The controls also get so light that it is easy to overstress the airplane. If it is too far forward, it can be hard to raise the nose for landing.', 'phak-10-3', 'wbh-1-4')
    v.shot('TEACH', 'Out of balance', '3D in the air: the CG symbol slides back and the nose hunts up and down; then it slides forward and the nose hangs low',
           'wbf', wb(train=False, scene={'load': L3['core'], 'place': {'x': 900, 'z': -500, 'h': 260, 'hdg': 1.2}, 'prop': 2100, 'scale': 0.75,
                            'att': [{'t': 0, 'pitch': 1}, {'t': c('c2', 'too far back,', 0.2), 'pitch': 1}, {'t': c('c2', 'less stable,', -0.2), 'pitch': 8}, {'t': c('c2', 'and stalls', 0.4), 'pitch': 1}, {'t': c('c2', 'harder to recover', 0), 'pitch': 10}, {'t': c('c2', 'If it is', -0.1), 'pitch': 3}, {'t': c('c2', 'too far forward,', 0.4), 'pitch': -3}, {'t': '@end', 'pitch': -5}],
                            'cam': cam((0, (17, 1.8, -3.0), (0, 0.9, -3.9), 29), ('@end', (17, 1.6, -4.4), (0, 0.9, -3.9), 29))},
                     cg=[{'t': [0.2, '@end'], 'st': 43.3, 'y': 1.15, 'r': 40, 'to': [{'t': [c('c2', 'If the CG is', -0.2), c('c2', 'too far back,', 0.3)], 'st': 66}, {'t': [c('c2', 'If it is', 0), c('c2', 'too far forward,', 0.2)], 'st': 22}]}],
                     words=[word([c('c2', 'too far back,', -0.3), c('c2', 'recover from.', 0.3)], 'Too far back: less stable', xy=[960, 170], dx=0, dy=0, kind='no big'),
                            word([c('c2', 'too far forward,', -0.3), '@end'], 'Too far forward: nose hard to raise', xy=[960, 170], dx=0, dy=0, kind='no big')]),
           [c2], sfx=CRUISE)

    d1 = v.line('d1', 'The rule is 14 CFR 91.9. You must stay inside the operating limits in the flight manual, and weight and balance are part of them.', 'cfr-91-9', 'phak-10-4')
    d2 = v.line('d2', 'On your practical test, you compute the weight and balance, and if the CG is out of limits, you correct it.', 'acs-if')
    v.shot('TEACH', 'The rule and the checkride', 'Board: 14 CFR 91.9 and what the ACS asks for',
           'wboard', board('Who says so?', [
               item(c('d1', 'The rule is', -0.1), 'The rule', 'Stay inside the operating limits in the approved flight manual. Weight and balance are part of them.', num='14 CFR 91.9', tn=c('d1', '91.9.', -0.7)),
               item(c('d2', 'On your practical test,', -0.3), 'The checkride', 'Compute the weight and balance, and correct a CG that is out of limits (Private Pilot ACS, Task I.F).')], cols=2),
           [d1, d2])

    e1 = v.line('e1', 'The good news: the math is only multiplying, adding, and one division. In this module you learn the words, see why the method works, and fill in a whole worksheet. Then you do it yourself in Study.', 'phak-10-7')
    v.shot('SCENE', 'What you will learn', '3D: the loaded airplane beside the empty worksheet, the same one Study uses',
           'wbf', wb(scene=front34('s2'), push=push(1, 1.05, 25, 55),
                     cards=[card('ws', [800, 130, 1060], 0.4, fs=28, title='The worksheet', load='s2', show=[], hi=[
                         {'t': [c('e1', 'only multiplying,', -0.5), c('e1', 'adding,', -0.1)], 'k': ['front', 'rear', 'b1', 'fuel']}, {'t': [c('e1', 'adding,', -0.1), c('e1', 'and one', 0)], 'k': ['ramp', 'takeoff']}, {'t': [c('e1', 'and one', 0), c('e1', 'one division.', 1.2)], 'k': 'cg'}])]),
           [e1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WBVideo(F + '/v2', 'wb-1-v2', 1, 2, 'Key terms', 'Datum, arm, moment: the words on the worksheet', music=1, poster=30.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'The worksheet is full of words that sound hard. Each one is a simple idea you can point to on the airplane.', 'phak-10-4')
    v.shot('SCENE', 'Words on a worksheet', '3D: the airplane on the ramp beside the blank worksheet',
           'wbf', wb(scene=front34('core'), push=push(1, 1.04, 25, 55), cards=[card('ws', [800, 130, 1060], 0.4, fs=28, title='The worksheet', load='core', show=[], hi=[])]), [a1], sfx=RAMP)

    b1 = v.line('b1', 'Start with the datum. It is an imaginary vertical plane that every distance is measured from. On the 172S, it is at the lower front face of the firewall.', 'phak-10-5', 'tcds')
    b2 = v.line('b2', 'A station is a distance from the datum, in inches. The datum itself is station {0|zero}.', 'phak-10-5')
    b3 = v.line('b3', 'An arm is that distance for one load, measured to its center. Here, the pilot is at about 37 inches, the rear seats at 73, Baggage Area 1 at 95, and Area 2 at 123.', 'phak-10-4', 'wb-sheet', 'tcds')
    v.shot('TEACH', 'Datum, station, arm', '3D side view, cabin cut open: the datum plane at the firewall, a ruler under the airplane, and the arm of each load',
           'wbf', wb(scene=side('core', up=1.0, datum=[{'t': c('b1', 'the datum.', -0.3), 'on': True}]), push=push(1, 1.02, 40, 60),
                     cards=[card('terms', TERM, 0.4, fs=35, solo=True, items=[
                         item(c('b1', 'the datum.', -0.4), 'Datum', 'The imaginary vertical plane every distance is measured from'), item(c('b2', 'A station', -0.2), 'Station', 'A distance from the datum, in inches'), item(c('b3', 'An arm', -0.2), 'Arm', 'The distance from the datum to the center of one load')])],
                     words=[word([c('b1', 'lower front face', -0.6), c('b2', 'A station', 0.2)], 'Lower front face of the firewall', {'st': 0, 'y': 0.62, 'x': 0.35}, dx=-20, dy=300, kind='hot')],
                     ruler={'t': [c('b2', 'A station', 0), '@end'], 'from': -22, 'to': 146, **RUL, 'marks': [
                         {'t': c('b2', 'station {0|zero}.', -0.7), 'st': 0, 'kind': 'hot', 'name': 'Datum', 'num': '0', 'dy': 74},
                         {'t': c('b3', 'the pilot', -0.2), 'st': 37, 'kind': 'front', 'name': 'Pilot', 'num': '37', 'nt': c('b3', '37 inches,', -0.9), 'dy': 74, 'top': 1.25},
                         {'t': c('b3', 'the rear seats', -0.4), 'st': 73, 'kind': 'rear', 'name': 'Rear', 'num': '73', 'nt': c('b3', '73,', -0.5), 'dy': 74, 'top': 1.25},
                         {'t': c('b3', 'Baggage Area 1', -0.5), 'st': 95, 'kind': 'b1', 'name': 'Area 1', 'num': '95', 'nt': c('b3', '95,', -0.4), 'dy': 74, 'top': 0.75},
                         {'t': c('b3', 'and Area 2', -0.3), 'st': 123, 'kind': 'b2', 'name': 'Area 2', 'num': '123', 'nt': c('b3', '123.', -0.9), 'dy': 74, 'top': 0.85}]}),
           [b1, b2, b3], sfx=RAMP)

    c1 = v.line('c1', 'Multiply a load\'s weight by its arm, and you get its moment. That is the turning effect of the load about the datum. More weight, or a longer arm, makes a bigger moment.', 'phak-10-6', 'phak-10-5')
    c2 = v.line('c2', 'Moments are measured in pound-inches, and they get large. So the worksheet also divides them by 1,000. That is the moment index.', 'phak-10-5')
    v.shot('TEACH', 'Moment', '3D side view: the arm grows from the datum to the pilot, a weight arrow drops, and the product is written out',
           'wbf', wb(scene=side({**L3['pilot'], 'fuelGal': 24}, up=0.72, datum=[{'t': 0, 'on': True}]), push=push(1, 1.03, 35, 45),
                     arms=[{'t': [c('c1', 'by its arm,', -0.5), '@end'], 'st': 37, 'y': 2.0, 'x': 0.35, 'text': 'Arm'}],
                     arrows=[{'t': [c('c1', "a load's weight", -0.5), '@end'], 'at': {'st': 37, 'y': 0.95, 'x': 0.35}, 'dir': 'down', 'len': 190, 'kind': 'front', 'text': 'Weight', 'dx': 150, 'dy': -70,
                              'grow': [{'t': [c('c1', 'More weight,', -0.3), c('c1', 'More weight,', 0.5)], 'len': 270}]}],
                     cards=[card('calc', [330, 775, 1260], c('c1', 'Multiply', 0), fs=58, lines=[
                         [[c('c1', "a load's weight", -0.4), 'Weight'], [c('c1', 'by its arm,', -0.6), '×', 'mut'], [c('c1', 'by its arm,', -0.5), 'arm'], [c('c1', 'its moment.', -0.6), '=', 'mut'], [c('c1', 'its moment.', -0.5), 'moment', 'res']],
                         [[c('c2', 'pound-inches,', -0.6), 'Pound-inches (lb-in).', 'mut'], [c('c2', 'by 1,000.', -0.9), 'Divided by 1,000:'], [c('c2', 'the moment index.', -0.6), 'moment index', 'hot']]], sm=[1])]),
           [c1, c2], sfx=RAMP)

    d1 = v.line('d1', 'Basic empty weight is the airplane before you load it, with its installed equipment, full oil, and the fuel that cannot be used. It comes from the airplane\'s own records.', 'phak-10-4', 'phak-10-5', 'phak-10-6')
    d2 = v.line('d2', 'Ramp weight is everything on board before engine start. Take away the fuel for start, taxi and the runup, and you have takeoff weight.', 'phak-10-5', 'wb-sheet')
    v.shot('TEACH', 'Three weights', '3D: the empty airplane; then the people, the bags and the fuel appear in it',
           'wbf', wb(scene={**front34({**L3['s2'], 'fuelGal': 40, 'seats': {'pilot': 0, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': []}), 'fades': [{'who': w, 't': [c('d2', 'Ramp weight', k), c('d2', 'Ramp weight', k + 0.6)], 'to': 1} for w, k in (('pilot', 0), ('front', 0.4), ('rearL', 0.8))]}, push=push(1, 1.04, 25, 55),
                     cards=[card('terms', [860, 190, 960], 0.3, fs=36, items=[
                         item(c('d1', 'Basic empty weight', -0.6), 'Basic empty weight', 'The airplane itself: equipment, full oil and unusable fuel. From its own records.'),
                         item(c('d2', 'Ramp weight', -0.3), 'Ramp weight', 'Everything on board before engine start'),
                         item(c('d2', 'takeoff weight.', -0.7), 'Takeoff weight', 'Ramp weight minus the fuel for start, taxi and runup')])]),
           [d1, d2], sfx=RAMP)

    e1 = v.line('e1', 'And the CG is the point where the whole loaded airplane would balance. It is the total moment divided by the total weight, and it comes out in inches from the datum.', 'phak-10-4', 'phak-10-5')
    v.shot('TEACH', 'Center of gravity', '3D side view: the CG symbol appears; its arm is drawn from the datum; the division is written out',
           'wbf', wb(scene=side('core', up=0.72, datum=[{'t': 0, 'on': True}]), push=push(1, 1.03, 40, 45),
                     cg=[{'t': [c('e1', 'the CG', -0.4), '@end'], 'st': 47.0, 'y': 1.1, 'x': 0.35, 'r': 40}],
                     arms=[{'t': [c('e1', 'in inches', -0.6), '@end'], 'st': 47.0, 'y': 2.0, 'x': 0.35, 'text': 'CG, in inches'}],
                     cards=[card('calc', [250, 820, 1420], c('e1', 'It is the total', -0.3), fs=62, lines=[
                         [[c('e1', 'It is the total', -0.1), 'CG ='], [c('e1', 'the total moment', -0.6), 'total moment'], [c('e1', 'divided by', -0.4), '÷', 'mut'], [c('e1', 'the total weight,', -0.6), 'total weight']]])]),
           [e1], sfx=RAMP)

    f1 = v.line('f1', 'When Study says arm, think distance. When it says moment, think weight times distance. Everything else on the worksheet is adding.', 'phak-10-7')
    v.shot('TEACH', 'Keep these', 'Board: the four words to keep',
           'wboard', board('Think of it this way', [
               item(c('f1', 'arm,', -0.4), 'Arm', 'Distance from the datum'), item(c('f1', 'moment,', -0.5), 'Moment', 'Weight times distance'), item(c('f1', 'Everything else', -0.2), 'Totals', 'Add the weights. Add the moments.')], cols=3, flat='sec'),
           [f1])
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WBVideo(F + '/v3', 'wb-1-v3', 1, 3, 'How it works', 'Why distance counts as much as weight', music=2, poster=38.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Why multiply weight by distance? Think of a seesaw. 100 pounds sitting 50 inches from the middle balances 50 pounds sitting 100 inches away. Both sides have the same moment, 5,000 pound-inches. That is the law of the lever.', 'phak-10-6', 'wbh-2-2')
    v.shot('TEACH', 'The seesaw', 'A seesaw: a heavy load close in balances a light load far out',
           'wbf', wb(flat='sky', cards=[
               card('lever', [120, 110, 1680], 0.2, bare=True, fs=32, h=600, loads=[
                   {'t': c('a1', '100 pounds', -0.7), 'wt': c('a1', '100 pounds', -0.5), 'at': c('a1', '50 inches', -0.5), 'lb': 100, 'arm': -50, 'tone': '#1D5FA8'},
                   {'t': c('a1', 'balances 50 pounds', -0.6), 'wt': c('a1', 'balances 50 pounds', -0.4), 'at': c('a1', '100 inches away.', -0.9), 'lb': 50, 'arm': 100, 'tone': '#0E7F5C'}]),
               card('calc', [410, 850, 1100], c('a1', 'Both sides', -0.1), fs=52, lines=[[[c('a1', 'the same moment,', -0.5), 'Same moment:'], [c('a1', '5,000 pound-inches.', -1.2), '5,000 lb-in', 'res']]])]),
           [a1])

    b1 = v.line('b1', 'The airplane works the same way. Take a 50-pound duffel bag. In Baggage Area 1, its arm is 95 inches, so its moment is 4,750.', 'phak-10-6', 'wb-sheet')
    b2 = v.line('b2', 'Move it back to Area 2, at 123 inches. It weighs exactly the same, but now its moment is 6,150. Distance counts as much as weight.', 'phak-10-10', 'wb-sheet')
    v.shot('TEACH', 'One bag, two places', '3D side view: the same duffel in Area 1, then carried back to Area 2; the arm stretches and the moment grows',
           'wbf', wb(scene=side({**L3['pilot'], 'bags': [{'id': 'duffel', 'at': 'b1'}]}, up=0.66, z=-4.1, datum=[{'t': 0, 'on': True}], moves=[{'bag': 'duffel', 'to': 'b2', 't': [c('b2', 'Move it back', 0), c('b2', 'at 123', -0.3)]}]), push=push(1, 1.03, 50, 45),
                     arms=[{'t': [c('b1', 'its arm', -0.3), c('b2', 'Move it back', 0)], 'st': 95, 'y': 1.95, 'x': 0.35, 'text': 'Arm', 'num': '95 in', 'nt': c('b1', '95 inches,', -0.7)},
                           {'t': [c('b2', 'at 123', -0.4), '@end'], 'st': 123, 'y': 1.95, 'x': 0.35, 'text': 'Arm', 'num': '123 in', 'nt': c('b2', 'at 123 inches.', -1.0)}],
                     words=[word([c('b1', 'a 50-pound', -0.3), c('b1', 'In Baggage', 0)], 'Duffel', {'st': 95, 'y': 0.9, 'x': 0.3}, num='50 lb', nt=c('b1', 'a 50-pound', -0.3), dx=230, dy=-190, kind='b1')],
                     cards=[card('calc', [330, 760, 1260], c('b1', 'In Baggage', 0), fs=58, lines=[
                         [[c('b1', 'In Baggage Area 1,', -0.5), 'Area 1:', 'mut'], [c('b1', 'its arm', -0.4), '50 lb'], [c('b1', '95 inches,', -0.7), '× 95 in'], [c('b1', '4,750.', -1.2), '='], [c('b1', '4,750.', -1.1), '4,750', 'res'], [c('b1', '4,750.', -0.6), 'lb-in', 'un']],
                         [[c('b2', 'to Area 2,', -0.5), 'Area 2:', 'mut'], [c('b2', 'at 123 inches.', -1.1), '50 lb'], [c('b2', 'at 123 inches.', -1.0), '× 123 in'], [c('b2', '6,150.', -1.2), '='], [c('b2', '6,150.', -1.1), '6,150', 'res'], [c('b2', '6,150.', -0.6), 'lb-in', 'un']]])]),
           [b1, b2], sfx=RAMP)

    c1 = v.line('c1', 'An arm can also be negative. Anything ahead of the datum, like the engine oil, gets a minus sign. But do not add the oil yourself. The basic empty weight already includes it.', 'phak-10-4', 'phak-10-10', 'phak-10-5', 'tcds')
    v.shot('TEACH', 'Minus arms', '3D side view: an arm drawn forward from the datum to the engine, marked minus',
           'wbf', wb(scene=side('pilot', up=0.9, z=-2.35, fov=10.2, datum=[{'t': 0, 'on': True}]), push=push(1, 1.04, 30, 50),
                     arms=[{'t': [c('c1', 'Anything ahead', 0), '@end'], 'st': -13.1, 'y': 1.75, 'x': 0.35, 'text': 'Ahead of the datum: minus', 'dy': -66, 'dx': -150}],
                     words=[word([c('c1', 'like the engine oil,', -0.5), '@end'], 'Engine oil', {'st': -13.1, 'y': 0.75, 'x': 0.2}, dx=-190, dy=330),
                            word([c('c1', 'already includes', -0.6), '@end'], 'Already in the empty weight', xy=[1320, 930], dx=0, dy=0, kind='ok big')]),
           [c1], sfx=RAMP)

    d1 = v.line('d1', 'Fuel needs one extra step. You buy gallons, but the worksheet wants pounds. Aviation gasoline weighs 6 pounds a gallon, so 40 gallons is 240 pounds.', 'phak-10-2')
    v.shot('TEACH', 'Gallons to pounds', '3D: the fuel tanks in the wings; gallons turn into pounds',
           'wbf', wb(scene={'load': L3['pilot'], 'cutaway': True, 'scale': 1, 'zones': [{'t': 0, 'st': 'fuel'}], 'cam': cam((0, (6.6, 3.7, -7.2), (1.0, 1.75, -3.4), 40))}, push=push(1, 1.05, 40, 40),
                     cards=[card('calc', [940, 640, 900], c('d1', 'You buy', -0.1), fs=60, lines=[
                         [[c('d1', '6 pounds a gallon,', -1.0), '6 lb', 'hot'], [c('d1', '6 pounds a gallon,', -0.6), 'per gallon', 'mut']],
                         [[c('d1', 'so 40 gallons', -0.6), '40 gal'], [c('d1', 'so 40 gallons', -0.2), '× 6'], [c('d1', 'is 240 pounds.', -1.0), '='], [c('d1', 'is 240 pounds.', -0.9), '240 lb', 'res']]])]),
           [d1], sfx=RAMP)

    e1 = v.line('e1', 'Now the whole method, in four steps. First, list every weight. Second, multiply each weight by its arm. Third, add the weights, and add the moments. Fourth, divide the total moment by the total weight. That answer is the CG.', 'phak-10-7')
    v.shot('TEACH', 'Four steps', 'The four steps on the left while the worksheet on the right lights up the same way',
           'wbf', wb(**open_sky(), cards=[
               card('terms', [70, 180, 700], 0.3, fs=33, items=[item(c('e1', 'First,', -0.2), 'List', 'every weight'), item(c('e1', 'Second,', -0.2), 'Multiply', 'each weight by its arm'), item(c('e1', 'Third,', -0.2), 'Add', 'the weights, then the moments'), item(c('e1', 'Fourth,', -0.2), 'Divide', 'total moment by total weight')]),
               card('ws', [810, 180, 1050], 0.3, fs=28, load='s2', show=[], hi=[
                   {'t': [c('e1', 'First,', 0), c('e1', 'Second,', -0.1)], 'k': ['empty.w', 'front.w', 'rear.w', 'b1.w', 'b2.w', 'fuel.w']}, {'t': [c('e1', 'Second,', -0.1), c('e1', 'Third,', -0.1)], 'k': [f'{r}.{k}' for r in ('empty', 'front', 'rear', 'b1', 'b2', 'fuel') for k in 'mi']},
                   {'t': [c('e1', 'Third,', -0.1), c('e1', 'Fourth,', -0.1)], 'k': ['ramp', 'takeoff']}, {'t': [c('e1', 'Fourth,', -0.1), '@end'], 'k': 'cg'}])]),
           [e1])

    e2 = v.line('e2', 'One catch: find the CG for takeoff, not for the ramp. So first subtract the fuel burned before takeoff. This worksheet uses 8 pounds, and that fuel has a moment too. Then the division gives you the takeoff CG.', 'phak-10-5', 'wb-sheet')
    v.shot('TEACH', 'Taxi fuel', '3D: the airplane taxis along the taxiway, the camera beside it; ramp weight minus taxi fuel is takeoff weight',
           'wbf', wb(scene={'load': L3['s2'], 'place': {'x': -200, 'z': -130, 'h': 1.45, 'hdg': 0.0}, 'fly': {'v': 5.5}, 'prop': 1500, 'scale': 0.75, 'cam': cam((0, (8.2, 2.0, 9.0), (-0.6, 1.9, -1.4), 44), ('@end', (9.2, 1.8, 7.2), (-0.6, 1.8, -1.6), 43))},
                     cards=[card('calc', [80, 70, 1100], c('e2', 'So first', -0.2), fs=50, lines=[
                         [[c('e2', 'So first subtract', -0.4), 'Ramp weight'], [c('e2', 'the fuel burned', -0.4), '− taxi fuel', 'hot'], [c('e2', '8 pounds,', -0.8), '(8 lb)', 'hot']], [[c('e2', 'before takeoff.', -0.3), '= takeoff weight', 'res']]])]),
           [e2], sfx=[{'name': 'taxi', 'at': 0, 'gain_db': -20, 'duck_db': -6}])
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WBVideo(F + '/v4', 'wb-1-v4', 1, 4, 'Watch it done', 'A whole worksheet, one row at a time', music=3, poster=60.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Let\'s fill in a worksheet. The pilot weighs 180 pounds, the front passenger 140, and a friend in the back 150. There is a 40-pound backpack, and 40 gallons of fuel.', 'wb-sheet')
    b1 = v.line('b1', 'First row: the airplane itself. Its record says 1,705 pounds at 40 inches, so the index is 68.20.', 'wb-sheet', 'phak-10-6')
    b2 = v.line('b2', 'Front seats: 180 plus 140 is 320 pounds. Times 37 inches, the index is 11.84.', 'phak-10-7', 'wb-sheet')
    b3 = v.line('b3', 'Rear seats: 150 times 73, index 10.95. Backpack: 40 times 95, 3.80. Fuel: 240 times 48, 11.52.', 'phak-10-2', 'tcds', 'wb-sheet')
    c1 = v.line('c1', 'Add them up. The ramp weight is 2,455 pounds, with an index of 106.31.', 'phak-10-7')
    c2 = v.line('c2', 'Taxi fuel takes away 8 pounds, and 0.38 of index. The takeoff weight is 2,447 pounds, index 105.93.', 'phak-10-5', 'wb-sheet')
    load0 = {'seats': {'pilot': 0, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 40}
    P = [('pilot', c('a1', 'The pilot weighs', -0.2), c('a1', 'The pilot weighs', 0.6)), ('front', c('a1', 'the front passenger', -0.6), c('a1', 'the front passenger', 0.2)), ('rearL', c('a1', 'a friend', -0.1), c('a1', 'a friend', 0.7))]
    v.shot('TEACH', 'Row by row', '3D: people, the backpack and the fuel appear in the airplane; the worksheet beside it fills in one cell at a time as each number is read',
           'wbf', wb(scene={**front34(load0), 'fades': [{'who': w, 't': [a, b], 'to': 1} for w, a, b in P], 'moves': [{'bag': 'backpack', 'to': 'b1', 't': [c('a1', 'There is', -0.1), c('a1', 'backpack', 0.3)]}]},
                     push=push(1, 1.05, 25, 55),
                     words=[word([c('a1', '180 pounds,', -0.9), c('b1', 'First row:', -0.2)], 'Pilot', {'x': 0.35, 'y': 1.5, 'st': 40}, num='180 lb', dx=-270, dy=-250, kind='front sm'), word([c('a1', '140,', -0.9), c('b1', 'First row:', -0.2)], 'Front', {'x': -0.35, 'y': 1.55, 'st': 40}, num='140 lb', dx=60, dy=-330, kind='front sm')],
                     cards=[card('ws', [800, 100, 1060], c('b1', 'First row:', -0.3), fs=28, title='Loading worksheet', load='s2', cols=['w', 'a', 'i'], show=show(
                         (c('b1', '1,705 pounds', -1.2), 'empty.w'), (c('b1', 'at 40 inches,', -0.7), 'empty.a'), (c('b1', '68.20.', -1.2), 'empty.i'), 
                         (c('b2', '320 pounds.', -1.0), 'front.w'), (c('b2', '180 plus 140', -0.9), 'front.n'), (c('b2', 'Times 37 inches', -0.8), 'front.a'), (c('b2', '11.84.', -1.2), 'front.i'),
                         (c('b3', '150', -0.6), 'rear.w'), (c('b3', 'times 73,', -0.7), 'rear.a'), (c('b3', '10.95.', -1.1), 'rear.i'),
                         (c('b3', 'Backpack: 40', -0.5), 'b1.w'), (c('b3', 'times 95,', -0.7), 'b1.a'), (c('b3', '3.80.', -0.9), 'b1.i'),
                         (c('b3', 'Fuel: 240', -0.9), 'fuel.w'), (c('b3', 'times 48,', -0.7), 'fuel.a'), (c('b3', '11.52.', -1.1), 'fuel.i'),
                         (c('c1', '2,455 pounds,', -1.5), 'ramp.w'), (c('c1', '106.31.', -1.3), 'ramp.i'),
                         (c('c2', '8 pounds', -0.6), 'taxi.w'), (c('c2', '0.38', -0.9), 'taxi.i'), (c('c2', '2,447 pounds,', -1.5), 'takeoff.w'), (c('c2', '105.93.', -1.3), 'takeoff.i')))]),
           [a1, b1, b2, b3, c1, c2], sfx=RAMP)

    d1 = v.line('d1', 'Last step: divide. The takeoff moment is 105,926. The weight is 2,447. The CG is 43.29 inches behind the datum.', 'phak-10-7', 'wb-sheet')
    v.shot('TEACH', 'One division', '3D side view: the CG symbol lands at its station while the division is written out',
           'wbf', wb(scene=side('s2', up=0.72, datum=[{'t': 0, 'on': True}]), push=push(1, 1.03, 40, 45),
                     cg=[{'t': [c('d1', '43.29 inches', -1.2), '@end'], 'st': 43.29, 'y': 1.1, 'x': 0.35, 'r': 40}], arms=[{'t': [c('d1', '43.29 inches', -0.8), '@end'], 'st': 43.29, 'y': 2.0, 'x': 0.35, 'text': 'CG', 'num': '43.29 in'}],
                     cards=[card('calc', [250, 815, 1420], 0.4, fs=60, lines=[[[c('d1', '105,926.', -2.6), '105,926'], [c('d1', 'The weight', -0.2), '÷', 'mut'], [c('d1', '2,447.', -1.5), '2,447'], [c('d1', 'The CG is', -0.2), '='], [c('d1', '43.29 inches', -1.2), '43.29 in', 'res']]])]),
           [d1], sfx=RAMP)

    e1 = v.line('e1', 'Most of the weight is the airplane itself, at 40 inches. The back seat, the bag and the fuel pull the CG back a little. So the low forties is right. If you get 4.3, you lost a decimal point.', 'wbh-2-2')
    v.shot('TEACH', 'A sense check', 'Board: a quick sanity check of the answer',
           'wboard', board('Does it make sense?', [
               item(c('e1', 'the airplane itself,', -0.6), 'The airplane pulls to the front', 'It is most of the weight.', num='40 in', tn=c('e1', 'at 40 inches.', -0.7)), item(c('e1', 'The back seat,', -0.1), 'The loads behind pull it back', 'Only a little: they weigh much less'),
               item(c('e1', 'the low forties', -0.4), 'Low forties: right', 'Between the empty airplane and the back seat', tone='ok', big='✓'), item(c('e1', 'If you get', -0.2), 'A lost decimal point', 'Divide again', num='4.3 in', tn=c('e1', '4.3,', -0.8), tone='no', big='✕')], cols=2),
           [e1])
    f1 = v.line('f1', 'But is it allowed? That is the next module.', 'tcds')
    v.shot('SCENE', 'Next', '3D: the loaded airplane on the ramp',
           'wbf', wb(train=False, scene={'load': L3['s2'], 'scale': 0.75, 'cam': cam((0, (7.6, 1.6, 2.6), (0, 1.1, -3.2), 38), ('@end', (8.2, 1.7, 1.2), (0, 1.1, -3.4), 38))},
                     say=[{'t': [c('f1', 'But is', 0), '@end'], 'text': 'Is it allowed?', 'box': [90, 90], 'fs': 118}]),
           [f1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WBVideo(F + '/v5', 'wb-1-v5', 1, 5, 'Mistakes and recap', 'Five slips that give you the wrong CG', music=1, poster=9.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'The math is easy, and so are the mistakes. These five give you a wrong CG that still looks right.')
    b1 = v.line('b1', 'Mistake one: writing gallons in the pounds column. 40 gallons is not 40 pounds. Times 6, it is 240. That one slip hides 200 pounds, so the airplane looks much lighter than it is.', 'phak-10-2')
    v.shot('TEACH', 'Gallons as pounds', '3D: the fuel tanks glow; the wrong number is crossed out and the right one written',
           'wbf', wb(scene={'load': L3['pilot'], 'cutaway': True, 'scale': 1, 'zones': [{'t': c('b1', 'writing gallons', -0.2), 'st': 'fuel'}], 'cam': cam((0, (6.6, 3.7, -7.2), (1.0, 1.75, -3.4), 40))}, push=push(1, 1.05, 40, 40),
                     cards=[card('checks', [60, 690, 760], c('b1', 'Mistake one:', -0.1), fs=42, title='The fuel row', items=[
                         {'t': c('b1', '40 gallons', -0.6), 'name': '40 lb', 'vt': c('b1', 'is not 40 pounds.', -0.5), 'ok': False}, {'t': c('b1', 'it is 240.', -0.4), 'name': '40 gal × 6 = 240 lb', 'vt': c('b1', 'it is 240.', 0), 'ok': True}])]),
           [a1, b1], sfx=RAMP)

    b2 = v.line('b2', 'Mistake two: averaging the arms. Never add up the arms and divide by the number of rows. The CG is always total moment divided by total weight.', 'phak-10-7')
    v.shot('TEACH', 'Averaging arms', 'The worksheet with its arm column lit and crossed out, then the totals lit',
           'wbf', wb(**open_sky(), cards=[
               card('ws', [70, 180, 1060], 0.3, fs=28, load='s2', show=[], hi=[{'t': [c('b2', 'averaging the arms.', -0.6), c('b2', 'The CG is', -0.1)], 'k': [f'{r}.a' for r in ('empty', 'front', 'rear', 'b1', 'b2', 'fuel')]}, {'t': [c('b2', 'total moment', -0.4), '@end'], 'k': ['takeoff', 'cg']}]),
               card('checks', [1180, 330, 670], c('b2', 'averaging', -0.3), fs=36, items=[{'t': c('b2', 'averaging', -0.2), 'name': 'Average of the arms', 'vt': c('b2', 'Never', 0), 'ok': False}, {'t': c('b2', 'The CG is', -0.1), 'name': 'Total moment ÷ total weight', 'vt': c('b2', 'total weight.', -0.6), 'ok': True}])]),
           [b2])

    b3 = v.line('b3', 'Mistake three: borrowing another airplane\'s empty weight. The handbook\'s sample is only an example. Equipment gets added, and repairs change the weight. So two airplanes of the same model can have different records. Use the record of the one you fly.', 'phak-10-6', 'phak-10-4')
    v.shot('TEACH', 'Someone else\'s numbers', '3D: the course airplane on the ramp with the others parked behind it',
           'wbf', wb(train=False, scene={'load': L3['pilot'], 'scale': 0.75, 'cam': cam((0, (9.5, 2.4, 3.0), (-1.0, 0.8, -4.0), 38), ('@end', (10.2, 2.7, 0.6), (-1.0, 0.8, -4.4), 37))},
                     words=[word([c('b3', 'Use the record', -0.2), '@end'], 'Use its own record', {'st': 30, 'y': 1.2, 'x': 0.6}, dx=-60, dy=-330, kind='ok big')],
                     say=[{'t': [c('b3', 'borrowing', -0.2), c('b3', 'Use the record', -0.4)], 'text': 'Same model.\nDifferent record.', 'box': [90, 84], 'fs': 104}]),
           [b3], sfx=RAMP)

    b4 = v.line('b4', 'Mistake four: forgetting a minus sign. Taxi fuel comes off the weight, and its moment comes off too. And anything ahead of the datum has a minus moment.', 'phak-10-10', 'wb-sheet')
    b5 = v.line('b5', 'Mistake five: guessing what people weigh. Lists of standard weights exist, but they are not for you if the actual weights are available. So ask, and weigh the bags.', 'phak-10-5')
    v.shot('TEACH', 'Minus signs and guesses', '3D cabin: the taxi fuel row with its two minus signs; then the people in their seats',
           'wbf', wb(scene=front34('s2'), push=push(1, 1.05, 25, 55), cards=[
               card('calc', [880, 210, 960], c('b4', 'Taxi fuel', -0.3), fs=52, title='Taxi fuel', lines=[[[c('b4', 'comes off the weight,', -0.6), 'Weight:', 'mut'], [c('b4', 'comes off the weight,', -0.2), 'minus', 'hot']], [[c('b4', 'its moment', -0.4), 'Moment:', 'mut'], [c('b4', 'comes off too.', -0.5), 'minus', 'hot']]]),
               card('checks', [880, 640, 960], c('b5', 'Mistake five:', -0.1), fs=42, items=[{'t': c('b5', 'guessing', -0.3), 'name': 'A guess', 'vt': c('b5', 'people weigh.', -0.3), 'ok': False}, {'t': c('b5', 'So ask,', -0.2), 'name': 'The real weight', 'vt': c('b5', 'weigh the bags.', -0.4), 'ok': True}])]),
           [b4, b5], sfx=RAMP)

    c1 = v.line('c1', 'So here is the whole module. The datum is station {0|zero}. An arm is a distance from it. Weight times arm is moment, and fuel goes in as pounds. Add the weights, add the moments, divide, and you have the CG.', 'phak-10-5', 'phak-10-7')
    c2 = v.line('c2', 'Now click Study. The first step shows the datum and the ruler you just saw, and then the worksheet is yours. If a word slips away, come back to the key terms video.', 'acs-if')
    v.shot('TEACH', 'Recap', 'Board: the module in five lines, then on to Study',
           'wboard', board('The whole module', [
               item(c('c1', 'The datum', -0.2), 'Datum', 'Where every arm starts: station zero'), item(c('c1', 'An arm', -0.2), 'Arm', 'Distance from the datum'), item(c('c1', 'Weight times arm', -0.2), 'Moment', 'Weight times arm'),
               item(c('c1', 'Add the weights,', -0.2), 'Totals', 'Add the weights, add the moments'), item(c('c1', 'divide,', -0.4), 'CG', 'Total moment divided by total weight'), item(c('c2', 'Now click Study.', -0.2), 'Next: Study', 'Skill: Datum, arm and moment', big='▶')], cols=3, flat='sec'),
           [c1, c2])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
