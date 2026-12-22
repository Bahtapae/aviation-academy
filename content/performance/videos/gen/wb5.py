"""Section 5 (Weight, Balance and Performance) videos, module 5: climb, cruise and the go or no-go decision (5 videos).
Writes content/performance/videos/05-climb-decide/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 11-6 to 11-10 and 11-20 to
11-25, 14 CFR 91.103 and 91.151, ACS 6C Task I.F. Numbers: Study's own tables and steps (walkaround/src/wb/data.js,
lessons.js climb, decide)."""
import sys
from wb import *
from wb4 import VERIFY_MARGIN, ROLL, RUN, rolling

F = '05-climb-decide'
VERIFY_GS = 'The groundspeeds in the climb (73 knots less or plus the wind) use the indicated climb speed as the true airspeed, as Study does. At altitude the true airspeed is higher, so the real gradient is a little lower.'
# in cruise, the airplane on the left, a card on the right
CRUISE_CAM = cam((0, (7.8, 2.6, 0.4), (-0.6, 0.9, -5.0), 47), ('@end', (8.3, 2.2, -0.4), (-0.6, 0.9, -5.3), 46))
RIDGE_PIC = {'x': 3, 'y': 1400, 'l': 0.6, 'r': 0.6}
DAY = {'elev': 4500, 'altim': 29.82, 'oat': 30, 'kind': 'takeoff', 'rwy': 3800, 'obstacle': True, 'margin': 0.5}


def ahead(t1='@end', h=120, climb=3, scale=0.75, left=False):
    """climbing out with a ridge across the way, seen from behind and above the airplane; left: room for a card on the left"""
    k = ((-2.0, 3.4, -20), (6.6, 0.6, 4)), ((-1.0, 2.8, -17.5), (6.6, 0.6, 4))
    if not left: k = ((-3.5, 3.2, -16), (0, 0.8, 4)), ((-2.5, 2.6, -13), (0, 0.8, 4))
    return dict(scene={'load': L3['four'], 'place': {'x': -1500, 'z': 0, 'h': h, 'hdg': 3.14159}, 'fly': {'v': 38, 'climb': climb}, 'prop': 2300, 'scale': scale,
                       'cam': cam((0, *k[0], 42), (t1, *k[1], 42))}, ridge={'x': -7200, 'z': 0, 'h': 427, 'l': 14000, 'd': 1500})


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WBVideo(F + '/v1', 'wb-5-v1', 5, 1, 'Why it matters', 'The ridge, the wind and the fuel', music=1, poster=6.0, verify=[VERIFY_TAB, VERIFY_GS])
    c = v.cue
    a1 = v.line('a1', 'You are off the ground, and there is a ridge ahead. It is 3 miles away, and 1,400 feet above the field. Will you clear it?', 'phak-11-7')
    a2 = v.line('a2', 'The climb table says 555 feet per minute. But that alone does not answer the question. The ridge is not some minutes away. It is some miles away.', 'wb-tables', 'phak-11-7')
    v.shot('SCENE', 'A ridge ahead', '3D from behind the airplane: climbing out with a long ridge across the way',
           'wbf', wb(train=False, **ahead(), say=[{'t': [c('a1', 'Will you clear', -0.1), c('a2', 'The climb table', 0)], 'text': 'Will you clear it?', 'box': [90, 84], 'fs': 104}],
                     words=[word([c('a1', 'It is 3 miles', -0.2), c('a1', 'Will you clear', -0.1)], 'The ridge', xy=[960, 150], dx=0, dy=0, num='1,400 ft', nt=c('a1', '1,400 feet', -1.2), kind='big'), word([c('a2', '555 feet per', -1.0), '@end'], 'Climb', xy=[400, 150], dx=0, dy=0, num='555 ft per minute', nt=c('a2', '555 feet per', -0.9), kind='big')]),
           [a1, a2], sfx=CRUISE)

    b1 = v.line('b1', 'Climb into a 10-knot headwind, and you cross the ground slowly. You reach the ridge at 1,586 feet, and you clear it. Climb with a 10-knot tailwind, and you get there sooner, at only 1,204 feet. You do not.', 'wb-tables', 'phak-11-7')
    b2 = v.line('b2', 'It is the same airplane, with the same climb rate. Only the wind is different. So you cannot judge a ridge until you know your speed over the ground. In this module, you will turn feet per minute into feet per mile.', 'phak-11-7')
    v.shot('TEACH', 'Two climbs, one ridge', 'Study\'s climb picture: the ridge to scale, the climb into the wind above it, the climb with the wind into it',
           'wbf', wb(**open_sky(), cards=[
               card('paths', [70, 190, 1200], 0.3, xMax=4.4, yMax=2150, ridge=RIDGE_PIC, lines=[
                   {'t': [c('b1', 'Climb into', 0), c('b1', '1,586 feet,', 0.6)], 'k': 555 * 60 / 63, 'x': 3.75, 'name': 'Into the wind', 'nx': 1.5, 'num': {'t': c('b1', '1,586 feet,', -1.3), 'x': 3, 's': '1,586 ft'}},
                   {'t': [c('b1', 'Climb with a', 0), c('b1', '1,204 feet.', -1.2)], 'k': 555 * 60 / 83, 'x': 2.89, 'tone': 'b', 'name': 'With the wind', 'nx': 1.6, 'below': True, 'hit': c('b1', '1,204 feet.', -0.6), 'num': {'t': c('b1', '1,204 feet.', -1.3), 'x': 2.89, 's': '1,204 ft', 'an': 'start', 'dx': 130, 'dy': 14}}]),
               card('checks', [1320, 300, 530], c('b1', 'Climb into', -0.1), fs=42, items=[{'t': c('b1', 'Climb into', 0), 'name': 'Into the wind', 'vt': c('b1', 'and you clear it.', 0), 'ok': True, 'val': '1,586 ft at the ridge', 'valt': c('b1', '1,586 feet,', -1.3)}, {'t': c('b1', 'Climb with a', 0), 'name': 'With the wind', 'vt': c('b1', 'You do not.', 0), 'ok': False, 'val': '1,204 ft at the ridge', 'valt': c('b1', '1,204 feet.', -1.3)}])]),
           [b1, b2])

    c1 = v.line('c1', 'After the climb comes the cruise, and the question of fuel. The tables tell you how fast you will go, and how many gallons an hour you will burn. If you run out, none of the other numbers matter.', 'phak-11-23', 'phak-11-9')
    c2 = v.line('c2', 'The rules set a floor. By day, you may not start a visual flight without enough fuel to reach your destination, and then fly 30 more minutes. At night, it is 45. Treat that as a floor, not as a plan.', 'cfr-91-151')
    v.shot('TEACH', 'Fuel, by rule', '3D in cruise: the day and night reserves appear as they are said',
           'wbf', wb(train=False, scene={'load': L3['trip'], 'place': {'x': 900, 'z': -500, 'h': 420, 'hdg': 1.2}, 'fly': {'v': 55}, 'prop': 2300, 'scale': 0.6, 'cam': CRUISE_CAM},
                     cards=[card('terms', [1040, 150, 800], c('c2', 'The rules', -0.1), fs=46, title='Fuel to start with', items=[item(c('c2', 'enough fuel to reach', -0.2), 'To your destination'), item(c('c2', 'By day,', 0), 'By day, plus', num='30 minutes', tn=c('c2', '30 more', -0.2)), item(c('c2', 'At night,', -0.1), 'At night, plus', num='45 minutes', tn=c('c2', '45.', -0.7))])]),
           [c1, c2], sfx=CRUISE)

    d1 = v.line('d1', 'And at the end of this module, everything in Section 5 comes together: the loading, the air, the runway and your margin. There is one question left. Do we go, or not? That is the last skill in Study, and this module walks you through it.', 'acs-if', 'cfr-91-103')
    v.shot('TEACH', 'Go, or not', '3D: the loaded airplane at the start of the runway with trees at the end; the four checks appear',
           'wbf', wb(scene=front34('core'), push=push(1, 1.05, 25, 55), cards=[card('checks', [1040, 190, 780], c('d1', 'the loading,', -0.3), fs=52, items=[{'t': c('d1', 'the loading,', -0.2), 'name': 'The loading'}, {'t': c('d1', 'the air,', -0.2), 'name': 'The air'}, {'t': c('d1', 'the runway', -0.1), 'name': 'The runway'}, {'t': c('d1', 'and your margin.', -0.1), 'name': 'Your margin'}])]),
           [d1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WBVideo(F + '/v2', 'wb-5-v2', 5, 2, 'Key terms', 'Rate, gradient, range, endurance', music=2, poster=20.0)
    c = v.cue
    b1 = v.line('b1', 'Rate of climb is the height you gain each minute. The table gives it in feet per minute. It answers one question: how soon will I be high enough?', 'phak-11-7', 'phak-11-23')
    b2 = v.line('b2', 'Climb gradient is the height you gain for each mile over the ground, in feet per nautical mile. The gradient is what gets you over a ridge. The faster you cross the ground, the smaller it is. And more weight or more altitude makes both of them smaller.', 'phak-11-7')
    v.shot('TEACH', 'Per minute, per mile', '3D from behind, climbing toward a ridge; the two terms',
           'wbf', wb(train=False, **ahead(scale=0.6, left=True), cards=[card('terms', [70, 60, 860], 0.3, fs=42, items=[item(c('b1', 'Rate of climb', 0), 'Rate of climb', 'Height gained each minute'), item(c('b2', 'Climb gradient', 0), 'Climb gradient', 'Height gained each mile over the ground')])]),
           [b1, b2], sfx=CRUISE)

    b3 = v.line('b3', 'Two speeds go with them. {VX|V X} is the best angle of climb. It gains the most height in the shortest distance, so it is for obstacles. {VY|V Y} is the best rate of climb. It gains the most height in the shortest time.', 'phak-11-7')
    v.shot('TEACH', 'Best angle, best rate', 'Two airplanes climb from the same spot for the same time: V X steeper, over the trees; V Y farther and higher (drawn for the idea, not to scale)',
           'wbf', wb(**open_sky(), cards=[
               card('paths', [70, 190, 1120], 0.3, xMax=10, yMax=5.2, note='Not to scale', trees={'x': 4.1, 'h': 1.45}, level=c('b3', 'It gains the most height in the shortest time.', -0.3), lines=[
                   {'t': [c('b3', 'is the best angle', -0.3), c('b3', 'so it is for', 1.2)], 'k': 0.66, 'x': 5.0, 'name': 'VX', 'nx': 2.4},
                   {'t': [c('b3', 'is the best rate', -0.3), c('b3', 'It gains the most height in the shortest time.', -0.5)], 'k': 0.47, 'x': 8.6, 'tone': 'b', 'name': 'VY', 'nx': 6.4}]),
               card('terms', [1230, 230, 620], c('b3', 'Two speeds', 0), fs=42, items=[item(c('b3', 'is the best angle', -0.7), 'VX: best angle', 'Most height in the shortest distance. For obstacles.'), item(c('b3', 'is the best rate', -0.7), 'VY: best rate', 'Most height in the shortest time.')])]),
           [b3])

    c1 = v.line('c1', 'True airspeed is how fast you really move through the air. The cruise table lists it as {KTAS|K-tass}, knots true airspeed. Add or subtract the wind, and you have groundspeed, how fast you move over the ground.', 'phak-11-23', 'phak-11-9')
    c2 = v.line('c2', 'Fuel flow is how many gallons the engine burns each hour. The table lists it as {GPH|G P H}. Multiply it by your time, and you know the fuel for the leg.', 'phak-11-9', 'phak-11-23')
    v.shot('TEACH', 'Reading the cruise table', 'Study\'s cruise table: the airspeed and fuel flow columns light as they are explained; the terms beside it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 90, 960], 0.3, fs=30, tab='cruise', cols=[0, 1, 3, 4], rows=[9, 10, 11, 12, 13], show=[]),
                                        card('terms', [1090, 170, 760], c('c1', 'True airspeed', -0.1), fs=40, items=[item(c('c1', 'True airspeed', 0), 'True airspeed (KTAS)', 'Speed through the air'), item(c('c1', 'and you have groundspeed,', -0.2), 'Groundspeed', 'Speed over the ground: true airspeed and the wind'), item(c('c2', 'Fuel flow', 0), 'Fuel flow (GPH)', 'Gallons burned each hour')])]),
           [c1, c2])

    d1 = v.line('d1', 'Now two words that sound alike. Range is how far you can fly. Endurance is how long you can fly. A headwind cuts your range, because each hour covers fewer miles. It does not change your endurance, because the engine burns the same fuel each hour.', 'phak-11-9')
    d2 = v.line('d2', 'And reserve fuel is fuel you plan not to use. It is there for the day the plan is wrong. The rules ask for 30 minutes by day, and 45 at night.', 'cfr-91-151')
    v.shot('TEACH', 'Range and endurance', '3D in cruise: range and endurance defined; the headwind changes one and not the other',
           'wbf', wb(train=False, scene={'load': L3['trip'], 'place': {'x': 900, 'z': -500, 'h': 420, 'hdg': 1.2}, 'fly': {'v': 55}, 'prop': 2300, 'scale': 0.6, 'cam': CRUISE_CAM},
                     cards=[card('terms', [1020, 100, 820], c('d1', 'Range is', -0.1), fs=42, items=[item(c('d1', 'Range is', 0), 'Range: how far', 'A headwind cuts it'), item(c('d1', 'Endurance is', 0), 'Endurance: how long', 'The wind does not change it'), item(c('d2', 'And reserve', 0), 'Reserve fuel', 'Fuel you plan not to use')])]),
           [d1, d2], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WBVideo(F + '/v3', 'wb-5-v3', 5, 3, 'How it works', 'From the tables to the ridge and the fuel', music=3, poster=41.0, verify=[VERIFY_TAB, VERIFY_GS])
    c = v.cue
    a1 = v.line('a1', 'Start with the ridge. At 4,000 feet and 20 degrees, the table says 555 feet per minute.', 'wb-tables', 'phak-11-23')
    a2 = v.line('a2', 'We climb at 73 knots, into a 10-knot headwind, so we cross the ground at 63. Take the climb rate, times 60, divided by groundspeed. That is 529 feet for every mile.', 'wb-tables', 'phak-11-7')
    a3 = v.line('a3', 'The ridge is 3 miles away, so we are at 1,586 feet when we get there. It is 1,400 feet high. We clear it, but not by much. In thin air your true speed is higher than the airspeed indicator shows, so the real climb is a little shallower. With a 10-knot tailwind instead, the gradient would be only 401, and we would not.', 'wb-tables', 'phak-8-9')
    v.shot('TEACH', 'Rate to gradient', 'Study\'s climb table with the cell read out, then the climb picture with the ridge; the arithmetic beside it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[
               card('table', [70, 80, 940], [0.3, c('a3', 'The ridge is', -0.2)], fs=34, tab='climb', cols=[1, 2, 3], rows=[1, 2, 3, 4], show=show((c('a1', '4,000 feet', -0.9), 'p2'), (c('a1', '20 degrees,', -0.7), 't2'), (c('a1', '555 feet', -1.4), 'c2.2')), hi=[{'t': [c('a1', '4,000 feet', -0.9), '@end'], 'k': 'p2'}, {'t': [c('a1', '20 degrees,', -0.7), '@end'], 'k': 't2'}], hit=[{'t': [c('a1', '555 feet', -1.4), '@end'], 'k': 'c2.2'}]),
               card('paths', [70, 80, 940], c('a3', 'The ridge is', -0.1), xMax=4.4, yMax=2150, ridge={**RIDGE_PIC, 'num': {'t': c('a3', '1,400 feet', -1.1), 's': '1,400 ft'}}, along={'t': c('a3', '3 miles', -0.3), 'x': 3, 's': '3 miles'}, lines=[
                   {'t': [c('a3', 'The ridge is', 0.2), c('a3', '1,586 feet', 0.8)], 'k': 555 * 60 / 63, 'x': 3.75, 'name': 'Into the wind', 'nx': 1.5, 'num': {'t': c('a3', '1,586 feet', -1.3), 'x': 3, 's': '1,586 ft'}},
                   {'t': [c('a3', 'With a 10-knot', 0), c('a3', 'and we would not.', 0)], 'k': 555 * 60 / 83, 'x': 2.89, 'tone': 'b', 'name': 'With the wind', 'nx': 1.6, 'below': True, 'hit': c('a3', 'and we would not.', 0.1)}]),
               card('calc', [1080, 130, 770], c('a2', 'We climb at', -0.2), fs=48, title='Gradient', sm=[4, 5], lines=[
                   [[c('a2', '73 knots,', -0.9), '73'], [c('a2', '10-knot', -0.4), '− 10 ='], [c('a2', 'at 63.', -0.5), '63 kt', 'hot']], [[c('a2', 'Take the climb', 0), '555'], [c('a2', 'times 60,', -0.6), '× 60'], [c('a2', 'divided by', -0.3), '÷ 63']], [[c('a2', '529 feet', -1.1), '='], [c('a2', '529 feet', -1.0), '529 ft per mile', 'res']], [[c('a3', '3 miles', -0.3), '× 3 ='], [c('a3', '1,586 feet', -1.4), '1,586 ft', 'res']],
                   [[c('a3', 'when we get there.', 0), '529 is rounded']], [[c('a3', 'the real climb', -0.2), 'Real climb: a little shallower']]])]),
           [a1, a2, a3])

    b1 = v.line('b1', 'Next, the time, fuel and distance to climb. Every row counts from sea level. So for a climb from 2,000 to 6,000 feet, read both rows and subtract.', 'phak-11-23', 'wb-tables')
    b2 = v.line('b2', '6,000 feet: 10 minutes, 2.2 gallons, 13 miles. 2,000 feet: 3 minutes, 0.8 gallons, 4 miles. The climb takes 7 minutes, 1.4 gallons and 9 miles.', 'wb-tables')
    v.shot('TEACH', 'Subtract the rows', 'Study\'s time, fuel and distance table: two rows read out and subtracted',
           'wbf', wb(scene=below_card('trip'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 80, 1060], 0.3, fs=29, tab='tfd', cols=[0, 3, 4, 5], rows=[1, 2, 3, 4, 5, 6], show=show((c('b1', '2,000 to', -0.8), 'p2'), (c('b1', '6,000 feet,', -0.9), 'p6'), (c('b2', '10 minutes,', -0.6), 'c6.3'), (c('b2', '2.2 gallons,', -0.9), 'c6.4'), (c('b2', '13 miles.', -0.7), 'c6.5'), (c('b2', '3 minutes,', -0.5), 'c2.3'), (c('b2', '0.8 gallons,', -0.9), 'c2.4'), (c('b2', '4 miles.', -0.5), 'c2.5')), hi=[{'t': [c('b1', '2,000 to', -0.8), '@end'], 'k': 'p2'}, {'t': [c('b1', '6,000 feet,', -0.9), '@end'], 'k': 'p6'}]),
                                        card('calc', [1180, 130, 670], c('b2', 'The climb takes', -0.2), fs=50, title='The climb', lines=[
                                            [[c('b2', 'The climb takes', -0.1), '10 − 3 ='], [c('b2', '7 minutes,', -0.6), '7 min', 'res']], [[c('b2', '7 minutes,', 0.2), '2.2 − 0.8 ='], [c('b2', '1.4 gallons', -0.9), '1.4 gal', 'res']], [[c('b2', '1.4 gallons', 0.2), '13 − 4 ='], [c('b2', '9 miles.', -0.5), '9 NM', 'res']]])]),
           [b1, b2])

    c1 = v.line('c1', 'Then the cruise. At 6,000 feet and 2,500 {RPM|R P M}, the table gives 114 knots, and 9 gallons an hour. A 14-knot headwind leaves 100 knots over the ground.', 'wb-tables', 'phak-11-23')
    c2 = v.line('c2', 'So a 120-mile leg takes 1.2 hours, and burns 10.8 gallons. Then add the climb, and your reserve. If the wind is stronger than you planned, work it again.', 'wb-tables', 'cfr-91-151')
    v.shot('TEACH', 'Fuel for a leg', 'Study\'s cruise table with the row read out; the leg worked beside it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 90, 900], 0.3, fs=34, tab='cruise', cols=[0, 1, 3, 4], rows=[9, 10, 11, 12, 13], show=show((c('c1', '6,000 feet', -0.9), 'p9', 'p10', 'p11', 'p12', 'p13'), (c('c1', '2,500', -1.0), 'c11.1'), (c('c1', '114 knots,', -1.0), 'c11.3'), (c('c1', '9 gallons', -0.4), 'c11.4')), hi=[{'t': [c('c1', '2,500', -1.0), '@end'], 'k': 'p11'}]),
                                         card('calc', [1030, 150, 820], c('c1', 'A 14-knot', -0.2), fs=52, title='The leg', lines=[
                                             [[c('c1', 'A 14-knot', 0), '114 − 14 ='], [c('c1', '100 knots', -0.8), '100 kt', 'hot']], [[c('c2', '120-mile', -0.7), '120 ÷ 100 ='], [c('c2', '1.2 hours,', -0.9), '1.2 h', 'hot']], [[c('c2', 'and burns', 0), '1.2 × 9 ='], [c('c2', '10.8 gallons.', -1.0), '10.8 gal', 'res']], [[c('c2', 'Then add', 0), '+ the climb'], [c('c2', 'and your reserve.', -0.1), '+ reserve']]])]),
           [c1, c2])
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WBVideo(F + '/v4', 'wb-5-v4', 5, 4, 'Watch it done', 'Go or no go: one whole departure', music=0, poster=97.0, verify=[VERIFY_POH, VERIFY_TAB, VERIFY_MARGIN])
    c = v.cue
    a1 = v.line('a1', 'Three friends want to go camping. The field is at 4,500 feet. It is 30 degrees. The runway is 3,800 feet long, with trees at the end. Do we go?', 'acs-if', 'cfr-91-103')
    b1 = v.line('b1', 'First, the loading. The weight, 2,451 pounds, is fine. But the CG is 47.60, behind the limit of 47.3.', 'wb-sheet', 'tcds')
    b2 = v.line('b2', 'Would less fuel fix it? No. The fuel sits almost exactly at the CG, so removing it changes nothing, and you may need it. Move the duffel forward instead. Now the CG is 47.02, and every check passes.', 'phak-10-3', 'phak-10-10', 'wb-sheet', 'cfr-91-151')
    v.shot('TEACH', 'Load and check', '3D: the duffel is carried forward while the point crosses back into the envelope',
           'wbf', wb(scene=front34('core', moves=[{'bag': 'duffel', 'to': 'b1', 't': [c('b2', 'Move the duffel', -0.1), c('b2', 'instead.', 0.2)]}]), push=push(1, 1.05, 25, 55),
                     cards=[card('cond', [960, 110, 880], [0.4, c('b1', 'First, the', -0.1)], fs=46, P=DAY, load='core', items=['elev', 'oat', 'rwy', 'obst'], show=show((c('a1', '4,500 feet.', -1.2), 'elev'), (c('a1', '30 degrees.', -0.8), 'oat'), (c('a1', '3,800 feet', -1.2), 'rwy'), (c('a1', 'with trees', -0.1), 'obst'))),
                            card('env', [960, 110, 880], c('b1', 'First, the', 0), fs=30, show=show((c('b1', '47.3.', -1.0), 'aft')), lim=[{'t': [c('b1', 'behind the limit', -0.1), c('b2', 'Would less', 0)], 'k': 'aft'}], shade=[{'t': [c('b1', 'behind the limit', -0.1), c('b2', 'Now the CG', 0)], 'k': 'aft'}],
                                 pts=[{'t': c('b1', '2,451 pounds,', -1.4), 'cg': 47.596, 'w': 2451, 'name': 'Takeoff', 'dx': -28, 'dy': 4, 'trail': True, 'path': [{'t': [c('b2', 'Move the duffel', 0), c('b2', 'instead.', 0.4)], 'cg': 47.025}],
                                       'nums': [{'t': c('b1', '2,451 pounds,', -1.3), 's': '2,451 lb'}, {'t': c('b1', '47.60,', -1.2), 'out': c('b2', 'Move the duffel', 0.2), 's': '47.60 in'}]}]),
                            card('calc', [960, 880, 880], c('b2', 'Now the CG', -0.1), fs=44, lines=[[[c('b2', 'Now the CG', 0), 'After the move:', 'mut'], [c('b2', '47.02,', -1.1), '47.02 in', 'ok']]])]),
           [a1, b1, b2], sfx=RAMP)

    c1 = v.line('c1', 'Next, the air. The altimeter setting is 29.82. That is 0.10 low, so add 100 feet. The pressure altitude is 4,600 feet.', 'phak-11-3')
    c2 = v.line('c2', 'Then the table, at 30 degrees. At 4,000 feet it says 2,685. At 5,000 it says 2,975. We are 60 percent of the way up, so 2,859 feet.', 'wb-tables', 'phak-11-20')
    v.shot('TEACH', 'Air and table', 'Study\'s takeoff table: the 30 degree column and the two rows around 4,600 feet; the steps beside it',
           'wbf', wb(scene=below_card('core'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 90, 980], 0.3, fs=32, tab='to2550', cols=[2, 3], rows=[3, 4, 5, 6], show=show((c('c2', '30 degrees.', -0.7), 't3'), (c('c2', '4,000 feet', -0.9), 'p4'), (c('c2', '2,685.', -1.4), 'c4.3.1'), (c('c2', 'At 5,000', -0.2), 'p5'), (c('c2', '2,975.', -1.4), 'c5.3.1')), hi=[{'t': [c('c2', '4,000 feet', -0.9), '@end'], 'k': 'p4'}, {'t': [c('c2', 'At 5,000', -0.2), '@end'], 'k': 'p5'}], hit=[{'t': [c('c2', '2,685.', -1.4), '@end'], 'k': 'c4.3.1'}, {'t': [c('c2', '2,975.', -1.4), '@end'], 'k': 'c5.3.1'}]),
                                         card('calc', [1110, 150, 740], c('c1', 'The altimeter', -0.1), fs=46, title='Pressure altitude', lines=[[[c('c1', '29.82.', -1.2), '29.82'], [c('c1', '0.10 low,', -0.8), '0.10 low', 'mut']], [[c('c1', 'so add 100', -0.3), '+100 ft ='], [c('c1', '4,600 feet.', -1.2), '4,600 ft', 'res']]]),
                                         card('calc', [1110, 550, 740], c('c2', '60 percent', -0.6), fs=46, title='Total distance', lines=[[[c('c2', '60 percent', -0.5), '60% of the way', 'mut']], [[c('c2', '2,859 feet.', -1.5), '2,859 ft', 'res']]])]),
           [c1, c2])

    d1 = v.line('d1', 'With our 50 percent margin, we need 4,289 feet. The runway is 3,800. So this afternoon, it is no go.', 'wb-margin', 'acs-if')
    d2 = v.line('d2', 'What can we change? The temperature. At 10 degrees, early in the morning, we need 3,668 feet, margin included. That fits. So plan for the morning, and check it all again before you start.', 'wb-tables', 'wb-margin', 'acs-if')
    v.shot('TEACH', 'Against the runway', '3D at the start of the runway; below, the afternoon and then the morning takeoff to scale with the margin',
           'wbf', wb(scene={'load': L3['fixed'], 'world': True, 'place': ground(300), 'scale': 1, 'cam': above_card(300)}, trees={'x': -80, 'z': 0, 'n': 30, 'w': 150}, push=push(1, 1.05, 60, 30),
                     cards=[card('run', RUN, 0.2, fs=30, trees=True, h=400, rwy=3800, margin=True, P=DAY, load='fixed', runs=[{'t': [0.2, 1.6], 'out': c('d2', 'At 10', 0)}, {'t': [c('d2', 'At 10', 0), c('d2', 'early in the', 0.6)], 'P': {'oat': 10}}],
                                 show=show((c('d1', 'With our', 0.1), 'mar'), (c('d1', '4,289 feet.', -1.5), 'marn'), (c('d1', '3,800.', -1.1), 'end'), (c('d2', 'we need 3,668', -0.1), 'mar1'), (c('d2', '3,668 feet,', -1.5), 'marn1')))],
                     words=[word([c('d1', 'So this afternoon,', -0.1), c('d2', 'At 10', -0.1)], 'Afternoon: no go', xy=[330, 130], dx=0, dy=0, kind='big no'), word([c('d2', 'That fits.', -0.1), '@end'], 'Morning: go', xy=[300, 130], dx=0, dy=0, kind='big ok')]),
           [d1, d2], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WBVideo(F + '/v5', 'wb-5-v5', 5, 5, 'Mistakes and recap', 'Five last mistakes, and all of Section 5', music=1, poster=15.0, verify=[VERIFY_TAB])
    c = v.cue
    b1 = v.line('b1', 'Mistake one: judging a ridge by feet per minute. Use feet per mile, and remember that a tailwind makes the climb shallower over the ground. The rate can look fine, and the ridge can still win.', 'phak-11-7')
    v.shot('TEACH', 'Per minute is not per mile', '3D from behind, climbing toward the ridge; the wrong and the right measure',
           'wbf', wb(train=False, **ahead(left=True), cards=[card('checks', [70, 60, 860], 0.3, fs=44, items=[{'t': c('b1', 'by feet per minute.', -0.2), 'name': 'Feet per minute', 'vt': c('b1', 'by feet per minute.', 0.3), 'ok': False}, {'t': c('b1', 'Use feet per', -0.1), 'name': 'Feet per mile over the ground', 'vt': c('b1', 'Use feet per', 0.5), 'ok': True}])]),
           [b1], sfx=CRUISE)
    b2 = v.line('b2', 'Mistake two: reading one row of the climb table. The rows count from sea level, so subtract the row for the height you start from. Forget it, and the time, the fuel and the distance are all wrong.', 'phak-11-23', 'wb-tables')
    b3 = v.line('b3', 'Mistake three: going past the edge of a table. It is 45 degrees, and the last column is 40. Do not stretch the numbers, because the table has no data out there. Wait for cooler air.', 'wb-tables', 'phak-11-19')
    v.shot('TEACH', 'Rows and edges', 'Study\'s takeoff table with its last column lit and nothing beyond it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 80, 1040], [c('b2', '$', 0.1), None], fs=29, tab='to2550', cols=[1, 2, 3, 4], rows=[2, 3, 4, 5, 6], show=show((c('b3', 'is 40.', -0.3), 't4')), hi=[{'t': [c('b3', 'the last column', -0.1), '@end'], 'k': 't4'}]),
                                        card('table', [70, 80, 1040], [0.3, c('b2', '$', 0.1)], fs=32, tab='tfd', cols=[0, 3, 4, 5], rows=[1, 2, 3, 4, 5, 6], show=[], hi=[{'t': [c('b2', 'so subtract', -0.1), '@end'], 'k': ['p2', 'p6']}]),
                                        card('checks', [1170, 150, 680], c('b2', 'reading one row', -0.2), fs=42, items=[{'t': c('b2', 'reading one row', -0.1), 'name': 'One row', 'vt': c('b2', 'The rows count', 0), 'ok': False}, {'t': c('b2', 'so subtract', -0.1), 'name': 'The row you climb to, minus the row you start from', 'vt': c('b2', 'so subtract', 0.5), 'ok': True}, {'t': c('b3', 'It is 45', -0.1), 'name': 'Past the last column', 'vt': c('b3', 'Do not stretch', 0), 'ok': False, 'val': '45 °C', 'valt': c('b3', '45 degrees,', -0.8)}])]),
           [b2, b3])
    b4 = v.line('b4', 'Mistake four: guessing a missing number. If the report has no temperature, you have no takeoff distance yet. Go and get it. A guess that looks normal can hide hundreds of feet of runway.', 'cfr-91-103', 'phak-11-16', 'wb-tables')
    b5 = v.line('b5', 'Mistake five: changing one thing, and not checking the rest. After any change, look at the weight, the CG and the runway again. Moving a bag fixed our CG. It did nothing for the hot runway.', 'acs-if', 'phak-10-10')
    v.shot('TEACH', 'Missing, and changed', '3D: the airplane parked beside Study\'s conditions card, with the temperature missing; then the checks again',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55),
                     cards=[card('cond', [980, 150, 860], [0.3, c('b5', 'changing one', -0.3)], fs=46, P={**DAY, 'known': {'oat': False, 'altim': True, 'wind': True}}, load='fixed', items=['oat', 'da'], show=show((c('b4', 'If the report', 0), 'oat'), (c('b4', 'you have no', 0), 'da'))),
                            card('checks', [980, 150, 860], c('b5', 'changing one', -0.2), fs=50, title='After any change', items=[{'t': c('b5', 'the weight,', -0.2), 'name': 'Weight', 'vt': c('b5', 'the weight,', 0.2), 'ok': True}, {'t': c('b5', 'the CG', -0.2), 'name': 'CG', 'vt': c('b5', 'the CG', 0.3), 'ok': True}, {'t': c('b5', 'the runway', -0.1), 'name': 'Runway', 'vt': c('b5', 'the runway', 0.4), 'ok': True}])]),
           [b4, b5], sfx=RAMP)
    c1 = v.line('c1', 'And that is Section 5. Weigh it, and balance it. Find out how high the air feels. Read the distance, correct it, and add your margin. Check the climb, and the fuel. Then decide: go, or no go.', 'acs-if', 'cfr-91-103')
    c2 = v.line('c2', 'Now open Study. Do Climb and cruise, and then The departure decision. When those feel easy, take the test. On your checkride, you do the same with the charts for the airplane you fly.', 'acs-if')
    v.shot('TEACH', 'All of Section 5', 'Board: the five steps of the section, then on to Study',
           'wboard', board('Go, or no go?', [
               item(c('c1', 'Weigh it,', -0.2), 'Weigh and balance'), item(c('c1', 'Find out', -0.2), 'The air', 'Pressure altitude and temperature'), item(c('c1', 'Read the distance,', -0.2), 'The runway', 'Distance, corrections, margin'), item(c('c1', 'Check the climb,', -0.2), 'Climb and fuel'), item(c('c1', 'Then decide:', -0.2), 'Decide'), item(c('c2', 'Now open Study.', -0.2), 'Next: Study', 'Climb and cruise, then The departure decision', big='▶')], cols=2, flat='sec'),
           [c1, c2])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
