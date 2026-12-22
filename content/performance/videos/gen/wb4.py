"""Section 5 (Weight, Balance and Performance) videos, module 4: takeoff and landing distance (5 videos).
Writes content/performance/videos/04-distance/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 11-12 to 11-22 and 11-26,
ACS 6C Task I.F. Numbers: Study's own tables and corrections (walkaround/src/wb/data.js, lessons.js takeoff, landing)."""
import sys
from wb import *

F = '04-distance'
VERIFY_MARGIN = 'The 50% margin is this course\'s own rule. The FAA and the handbook do not set one: ask your instructor what to use.'
ROLL = [{'name': 'taxi', 'at': 0, 'gain_db': -20, 'duck_db': -6}]
P3 = {'elev': 3000, 'altim': 29.92, 'oat': 20, 'kind': 'takeoff'}
RUN = [60, 572, 1800]


def strip(x=300, trees=-80, **kw):
    """the airplane at the start of a runway, trees at the far end"""
    return dict(scene={'load': L3['fixed'], 'world': True, 'place': ground(x), 'scale': 1, 'cam': above_card(x)}, trees={'x': trees, 'z': 0, 'n': 30, 'w': 150}, push=push(1, 1.05, 60, 30), **kw)


def rolling(t_lift, x=420, v0=14, acc=1.05, left=False):
    """a takeoff roll with the camera moving along: from ahead of the right wing, or (left) with room for a card on the left"""
    a, b = ((9.4, 2.2, 5.4), (-2.4, 1.2, 1.3)), ((10.2, 1.6, 3.6), (-2.4, 1.3, 0.9))
    if not left: a, b = ((-7.5, 1.9, 6.6), (-0.6, 1.5, -1.6)), ((-6.2, 1.5, 8.4), (-0.4, 1.6, -1.8))
    return {'load': L3['fixed'], 'place': ground(x), 'fly': {'v': v0, 'acc': acc, 'rot': {'t': [t_lift - 1.6, t_lift + 0.4], 'deg': 7}, 'lift': {'t': t_lift, 'rate': 0.8, 'pow': 1.4}}, 'prop': 2300, 'scale': 0.6 if left else 0.75,
            'cam': cam((0, *a, 44), ('@end', *b, 44))}


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WBVideo(F + '/v1', 'wb-4-v1', 4, 1, 'Why it matters', 'Is this runway long enough?', music=0, poster=20.0, verify=[VERIFY_TAB])
    c = v.cue
    a1 = v.line('a1', 'Every flight asks the same question twice. Is this runway long enough to leave? And is the next one long enough to stop?', 'acs-if')
    a2 = v.line('a2', 'It is worth getting right. Most accidents caused by pilots happen during takeoff and landing, and landing has the most of all.', 'phak-11-12', 'phak-11-17')
    v.shot('SCENE', 'Twice every flight', '3D: the airplane rolls and lifts off, seen from beside the runway',
           'wbf', wb(train=False, scene=rolling(13), say=[{'t': [c('a1', 'Is this runway', -0.1), c('a2', 'It is worth', 0)], 'text': 'Long enough?', 'box': [90, 84], 'fs': 118}]),
           [a1, a2], sfx=ROLL)

    b1 = v.line('b1', 'The handbook answers in feet, and it gives you two numbers. At 3,000 feet and 20 degrees, the ground roll is 1,310 feet. The total, until the airplane is 50 feet high, is 2,240 feet.', 'wb-tables', 'phak-11-20', 'phak-11-21')
    b2 = v.line('b2', 'Now say the runway is 2,600 feet long, with trees at the end. The first number looks easy. But the second one is what gets you over the trees, and it leaves only 360 feet.', 'wb-tables', 'phak-11-12')
    v.shot('TEACH', 'Two numbers', '3D: the airplane at the start of a runway with trees at the end; below, the takeoff drawn to scale with its two distances',
           'wbf', wb(**strip(), cards=[card('run', RUN, 0.3, fs=30, trees=True, h=400, rwy=2600, P=P3, runs=[{'t': [c('b1', 'At 3,000 feet', -0.2), c('b1', 'is 2,240 feet.', -0.4)]}], show=show((c('b1', '1,310 feet.', -1.2), 'gr'), (c('b1', '2,240 feet.', -1.3), 'tot'), (c('b2', '2,600 feet', -1.2), 'end'), (c('b2', '360 feet.', -1.0), 'left')))]),
           [b1, b2], sfx=RAMP)

    c1 = v.line('c1', 'And those numbers move. 10 percent more weight means at least 21 percent more takeoff distance. A tailwind of only 10 percent of your takeoff speed adds about 21 percent too. Hot air and high airports stretch it further, as you saw in the last module.', 'phak-11-14', 'phak-11-16')
    v.shot('TEACH', 'What stretches it', 'Two bars: the takeoff distance grows with weight, and with a tailwind',
           'wbf', wb(**open_sky(), cards=[card('terms', [180, 210, 1560], 0.3, fs=66, items=[item(c('c1', '10 percent more', -0.2), '10% more weight', num='at least 21% more distance', tn=c('c1', '21 percent more', -0.6)), item(c('c1', 'A tailwind', -0.1), 'Tailwind, 10% of takeoff speed', num='about 21% more distance', tn=c('c1', 'about 21', -0.2))])]),
           [c1])

    d1 = v.line('d1', 'And the tables come from test flights, in a new airplane, in good working order, flown with average skill. Your airplane may not be new. If anything is worse than that, the real distance is longer. So you leave extra room.', 'phak-11-19')
    e1 = v.line('e1', 'The regulations ask for this too: before a flight, know the runway lengths, and your takeoff and landing distances. In this module you will read the tables, correct them for wind and for grass, add a margin, and then decide if the runway works.', 'cfr-91-103', 'acs-if', 'phak-11-16')
    v.shot('TEACH', 'What you will do', '3D: the airplane parked; the steps of the module are listed',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55),
                     cards=[card('checks', [1000, 170, 820], c('d1', 'in a new airplane,', -0.4), fs=42, items=[{'t': c('d1', 'in a new airplane,', -0.3), 'name': 'Leave extra room', 'body': 'The tables come from a new airplane', 'vt': c('d1', 'So you leave', 0), 'ok': True}, {'t': c('e1', 'read the tables,', -0.2), 'name': 'Read the table', 'vt': c('e1', 'read the tables,', 0.3), 'ok': True}, {'t': c('e1', 'correct them', -0.2), 'name': 'Correct it for wind and grass', 'vt': c('e1', 'correct them', 0.4), 'ok': True}, {'t': c('e1', 'add a margin,', -0.2), 'name': 'Add a margin', 'vt': c('e1', 'add a margin,', 0.3), 'ok': True}, {'t': c('e1', 'and then decide', -0.1), 'name': 'Compare with the runway', 'vt': c('e1', 'and then decide', 0.5), 'ok': True}])]),
           [d1, e1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WBVideo(F + '/v2', 'wb-4-v2', 4, 2, 'Key terms', 'Ground roll, total distance, margin', music=1, poster=28.0, verify=[VERIFY_MARGIN])
    c = v.cue
    a1 = v.line('a1', 'The tables use a few words in a very exact way. Learn them once, and every table gets easier.', 'phak-11-19')
    b1 = v.line('b1', 'Ground roll is the part on the wheels. On takeoff, it starts when you release the brakes, and ends when the wheels leave the runway.', 'phak-11-21', 'phak-11-20')
    b2 = v.line('b2', 'Total distance is longer. It starts at the same place, but it ends when the airplane is 50 feet high. The table calls it total feet to clear a 50-foot obstacle. If there is anything to get over, this is the number you need.', 'phak-11-21', 'phak-11-20')
    v.shot('TEACH', 'Takeoff: two distances', '3D: the airplane at the start of the runway; below, a takeoff drawn to scale, the ground roll and then the total marked',
           'wbf', wb(**strip(), cards=[card('run', RUN, 0.3, fs=30, trees=True, h=400, rwy=2600, P=P3, runs=[{'t': [c('b1', 'it starts when', -0.1), c('b2', '50 feet high.', -0.2)]}], show=[]),
                                       card('terms', [70, 60, 880], c('b1', 'Ground roll', -0.1), fs=42, solo=True, items=[item(c('b1', 'Ground roll', 0), 'Ground roll', 'The part on the wheels'), item(c('b2', 'Total distance', -0.1), 'Total distance', 'From the start until it is', num='50 feet high', tn=c('b2', '50 feet high.', -0.8))])]),
           [a1, b1, b2], sfx=RAMP)

    b3 = v.line('b3', 'Landing works the other way around. The total starts 50 feet above the start of the runway, and ends when the airplane stops. The ground roll is only the part after touchdown. In this table, more than half of the total is in the air.', 'phak-11-26', 'wb-tables')
    v.shot('TEACH', 'Landing: from 50 feet to a stop', '3D on short final; below, a landing drawn to scale: down from 50 feet, touchdown, stop',
           'wbf', wb(scene={'load': L3['fixed'], 'world': True, 'place': {'x': -1420, 'z': 0, 'h': 16, 'hdg': 0.0}, 'scale': 1, 'att': [{'t': 0, 'pitch': -2}, {'t': 1, 'pitch': -2}], 'cam': above_card(-1420, 0, 14.6, -1)}, push=push(1, 1.05, 50, 30),
                     cards=[card('run', RUN, 0.3, fs=30, trees=True, h=400, rwy=2600, P={'elev': 4000, 'altim': 29.92, 'oat': 20, 'kind': 'landing'}, runs=[{'t': [c('b3', 'The total starts', 0), c('b3', 'airplane stops.', 0.2)]}], show=[])]),
           [b3], sfx=CRUISE)

    c1 = v.line('c1', 'A headwind blows toward your nose, and shortens both distances. A tailwind blows from behind, and makes them longer. Only the part of the wind along the runway counts. Slope matters too: uphill makes the takeoff longer, and downhill makes the landing longer.', 'phak-11-14', 'phak-11-16', 'phak-11-12')
    c2 = v.line('c2', 'A short field takeoff is a technique: some flaps, and full power before you release the brakes. The table\'s numbers are only for that technique.', 'phak-11-20', 'wb-tables')
    v.shot('TEACH', 'Wind, and technique', '3D: the airplane rolls and lifts off; headwind, tailwind and short field technique are defined',
           'wbf', wb(train=False, scene=rolling(15, left=True), cards=[card('terms', [80, 90, 700], c('c1', 'A headwind', -0.1), fs=38, items=[item(c('c1', 'A headwind', 0), 'Headwind', 'On your nose: shorter'), item(c('c1', 'A tailwind', 0), 'Tailwind', 'From behind: longer'), item(c('c2', 'A short field', 0), 'Short field takeoff', 'Some flaps, full power, then brakes off')])]),
           [c1, c2], sfx=ROLL)

    d1 = v.line('d1', 'To interpolate is to find a number between two printed ones. If you are halfway between two rows, your answer is halfway between their numbers.', 'phak-11-20')
    d2 = v.line('d2', 'And a safety margin is runway you add on purpose. The table adds none for you. This course adds 50 percent. Ask your instructor what to use.', 'phak-11-19', 'wb-margin')
    v.shot('TEACH', 'Between the lines, and a margin', 'Study\'s takeoff table with two rows and the gap between them lit; then the two terms',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 90, 960], 0.3, fs=28, tab='to2550', cols=[1, 2, 3, 4], rows=[1, 2, 3, 4], show=[], hi=[{'t': [c('d1', 'halfway between two', -0.2), c('d2', 'And a safety', 0)], 'k': ['p2', 'p3']}]),
                                        card('terms', [1090, 150, 760], c('d1', 'To interpolate', -0.1), fs=42, items=[item(c('d1', 'To interpolate', 0), 'Interpolate', 'Find a number between two printed ones'), item(c('d2', 'And a safety', 0), 'Safety margin', 'Extra runway, added by you', num='+50% in this course', tn=c('d2', '50 percent.', -0.6))])]),
           [d1, d2])
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WBVideo(F + '/v3', 'wb-4-v3', 4, 3, 'How it works', 'Reading the table, then correcting it', music=2, poster=56.0, verify=[VERIFY_TAB, VERIFY_MARGIN])
    c = v.cue
    a1 = v.line('a1', 'Step one: pick the table. The 172S has takeoff tables for 2,550, 2,400 and 2,200 pounds. Use the one at or above your weight. We weigh 2,451, so we use 2,550.', 'wb-tables', 'phak-11-20')
    b1 = v.line('b1', 'Step two: find the row. That is your pressure altitude, 3,000 feet. Step three: find the column. That is the temperature, 20 degrees. Between two rows, interpolate, or simply use the worse row.', 'phak-11-20', 'phak-11-16')
    b2 = v.line('b2', 'Where they meet, you get both numbers. The ground roll is 1,310 feet, and the total is 2,240. If there are trees, a fence or a hill at the end, use the total.', 'wb-tables', 'phak-11-21')
    v.shot('TEACH', 'Table, row, column', 'Study\'s takeoff table above the parked airplane: the weight in its title, then the row, the column and the two numbers where they meet; the three weights beside it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 70, 1060], 0.3, fs=29, tab='to2550', cols=[1, 2, 3, 4], rows=[1, 2, 3, 4, 5], show=show((c('a1', 'so we use 2,550.', -0.1), 'cap'), (c('b1', '3,000 feet.', -1.0), 'p3'), (c('b1', '20 degrees.', -0.7), 't2'), (c('b2', '1,310 feet,', -1.2), 'c3.2.0'), (c('b2', '2,240.', -1.2), 'c3.2.1')),
                                             hi=[{'t': [c('b1', '3,000 feet.', -1.0), '@end'], 'k': 'p3'}, {'t': [c('b1', '20 degrees.', -0.7), '@end'], 'k': 't2'}], hit=[{'t': [c('b2', 'Where they meet,', 0), '@end'], 'k': ['c3.2.0', 'c3.2.1']}]),
                                        card('checks', [1180, 130, 670], c('a1', 'The 172S has', -0.2), fs=44, items=[{'t': c('a1', '2,550,', -1.3), 'name': '2,550 lb', 'body': 'At or above our weight', 'vt': c('a1', 'so we use 2,550.', 0), 'ok': True}, {'t': c('a1', '2,400', -0.9), 'name': '2,400 lb', 'body': 'Lighter than we are', 'vt': c('a1', 'so we use 2,550.', 0.3), 'ok': False}, {'t': c('a1', '2,200 pounds.', -1.1), 'name': '2,200 lb', 'body': 'Lighter than we are', 'vt': c('a1', 'so we use 2,550.', 0.5), 'ok': False}]),
                                        card('terms', [1180, 640, 670], c('a1', 'We weigh 2,451,', -0.5), fs=40, items=[item(c('a1', 'We weigh 2,451,', -0.4), 'Our takeoff weight', num='2,451 lb', tn=c('a1', '2,451,', -1.4))])]),
           [a1, b1, b2])

    c1 = v.line('c1', 'Step four: the wind. Each 9 knots of headwind takes away 10 percent. Each 2 knots of tailwind adds 10 percent. Look at that again. A small tailwind costs as much as a strong headwind saves.', 'phak-11-21', 'phak-11-20')
    v.shot('TEACH', 'Correct for wind', '3D: the parked airplane; the two wind rules beside it',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55), cards=[card('terms', [1000, 210, 820], c('c1', 'Each 9 knots', -0.2), fs=54, items=[item(c('c1', 'Each 9 knots', -0.1), 'Headwind', num='−10% for each 9 kt', tn=c('c1', '10 percent.', -0.7)), item(c('c1', 'Each 2 knots', -0.1), 'Tailwind (up to 10 kt)'.replace(' (up to 10 kt)', ''), num='+10% for each 2 kt', tn=c('c1', 'adds 10', -0.2))])]),
           [c1], sfx=WIND)

    c2 = v.line('c2', 'Step five: the surface. The table is for a paved, level, dry runway. On dry grass, a takeoff needs 15 percent of the ground roll added, to both numbers. A landing needs 45 percent. Wet grass and soft ground are not in these notes. Expect them to be worse.', 'phak-11-21', 'phak-11-20', 'wb-tables', 'phak-11-12')
    v.shot('TEACH', 'Correct for grass', '3D: a takeoff from a grass strip; the two grass rules',
           'wbf', wb(train=False, scene={**rolling(17, v0=12, acc=0.9, left=True), 'place': {**ground(900), 'z': 170}},
                     cards=[card('terms', [80, 90, 760], c('c2', 'On dry grass,', -0.2), fs=44, items=[item(c('c2', 'a takeoff needs', -0.2), 'Takeoff on dry grass', num='+15% of the ground roll', tn=c('c2', '15 percent', -0.6)), item(c('c2', 'A landing needs', -0.1), 'Landing on dry grass', num='+45% of the ground roll', tn=c('c2', '45 percent.', -0.8))])]),
           [c2], sfx=ROLL)

    d1 = v.line('d1', 'Step six: add your margin, and compare. If the answer is longer than the runway, you do not go. You wait for cooler air, carry less, or pick another runway. Waiting is better than a runway that ends too soon.', 'acs-if', 'wb-margin', 'phak-11-16')
    v.shot('TEACH', 'Compare with the runway', 'A takeoff drawn to scale: the distance fits, the margin runs past the end of the runway',
           'wbf', wb(**open_sky(), cards=[card('run', [60, 120, 1800], 0.2, fs=30, trees=True, h=400, rwy=2800, margin=True, P={'elev': 2000, 'altim': 29.92, 'oat': 10, 'kind': 'takeoff', 'grass': True, 'rwy': 2800, 'margin': 0.5}, runs=[{'t': [0.1, c('d1', 'add your margin,', -0.3)]}], show=show((c('d1', 'add your margin,', 0), 'mar'))),
                                        card('checks', [260, 650, 1400], c('d1', 'You wait', -0.3), fs=46, items=[{'t': c('d1', 'You wait', -0.1), 'name': 'Wait for cooler air', 'vt': c('d1', 'You wait', 0.4), 'ok': True}, {'t': c('d1', 'carry less,', -0.1), 'name': 'Carry less', 'vt': c('d1', 'carry less,', 0.4), 'ok': True}, {'t': c('d1', 'or pick another', -0.1), 'name': 'Pick another runway', 'vt': c('d1', 'or pick another', 0.4), 'ok': True}])]),
           [d1])
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WBVideo(F + '/v4', 'wb-4-v4', 4, 4, 'Watch it done', 'Between the rows, on grass, and into the wind', music=3, poster=81.0, verify=[VERIFY_TAB, VERIFY_MARGIN])
    c = v.cue
    a1 = v.line('a1', 'Three real questions. One: a pressure altitude of 2,500 feet, at 25 degrees. The table has no such row, and no such column.', 'phak-11-20', 'wb-tables')
    a2 = v.line('a2', 'So go halfway, twice. At 2,000 feet, halfway from 2,035 to 2,190 is about 2,113. At 3,000 feet, halfway from 2,240 to 2,420 is 2,330. Halfway between those two is 2,221 feet.', 'phak-11-20', 'wb-tables')
    v.shot('TEACH', 'Halfway, twice', 'Study\'s takeoff table above the parked airplane, with the four total distances lit as they are read; the halfway steps are written beside it',
           'wbf', wb(scene=below_card('fixed'), push=push(1, 1.04, 25, 70), cards=[card('table', [70, 90, 1000], 0.3, fs=31, tab='to2550', cols=[2, 3], rows=[1, 2, 3, 4], show=show((c('a2', 'At 2,000 feet,', -0.1), 'p2'), (c('a2', '2,035', -1.0), 'c2.2.1'), (c('a2', '2,190', -1.0), 'c2.3.1'), (c('a2', 'At 3,000 feet,', -0.1), 'p3'), (c('a2', '2,240', -1.0), 'c3.2.1'), (c('a2', '2,420', -1.0), 'c3.3.1')),
                                             hi=[{'t': [c('a2', 'At 2,000 feet,', -0.1), '@end'], 'k': 'p2'}, {'t': [c('a2', 'At 3,000 feet,', -0.1), '@end'], 'k': 'p3'}], hit=[{'t': [c('a2', '2,035', -1.0), c('a2', 'At 3,000 feet,', 0)], 'k': ['c2.2.1', 'c2.3.1']}, {'t': [c('a2', '2,240', -1.0), '@end'], 'k': ['c3.2.1', 'c3.3.1']}]),
                                        card('calc', [1120, 130, 730], 0.3, fs=48, title='Today', lines=[[[c('a1', '2,500 feet,', -1.2), '2,500 ft,'], [c('a1', '25 degrees.', -0.8), '25 °C']], [[c('a2', 'At 2,000 feet,', 0), 'At 2,000 ft:', 'mut'], [c('a2', '2,113.', -1.1), '2,113', 'hot']], [[c('a2', 'At 3,000 feet,', 0), 'At 3,000 ft:', 'mut'], [c('a2', '2,330.', -1.1), '2,330', 'hot']], [[c('a2', 'Halfway between those', 0), 'Halfway:', 'mut'], [c('a2', '2,221 feet.', -1.4), '2,221 ft', 'res']]])]),
           [a1, a2])

    b1 = v.line('b1', 'Two: a grass strip, 2,000 feet and 10 degrees. The table says 1,110 and 1,890. Grass adds 15 percent of 1,110, which is 167 feet. So the total is 2,057 feet.', 'wb-tables', 'phak-11-21')
    b2 = v.line('b2', 'The strip is 2,800 feet long, with trees at the end. 2,057 fits. But with our 50 percent margin, we need 3,085 feet. That does not fit. So the answer is no.', 'wb-margin', 'acs-if')
    v.shot('TEACH', 'Grass, with a margin', '3D: the airplane at the start of a grass strip; below, the takeoff to scale, then the margin past the end',
           'wbf', wb(scene={'load': L3['fixed'], 'world': True, 'place': {**ground(300), 'z': 62}, 'scale': 1, 'cam': above_card(300, 62)}, trees={'x': -80, 'z': 62, 'n': 30, 'w': 150}, push=push(1, 1.05, 60, 30),
                     cards=[card('run', [60, 572, 1800], 0.3, fs=30, trees=True, h=400, rwy=2800, margin=True, P={'elev': 2000, 'altim': 29.92, 'oat': 10, 'kind': 'takeoff', 'grass': True, 'rwy': 2800, 'margin': 0.5}, runs=[{'t': [c('b1', 'Grass adds', -0.1), c('b1', '2,057 feet.', -0.9)]}],
                                 show=show((c('b1', '2,057 feet.', -0.7), 'tot'), (c('b2', '2,800 feet', -1.2), 'end'), (c('b2', 'But with our', 0), 'mar'), (c('b2', '3,085 feet.', -1.3), 'marn'))),
                            card('calc', [70, 60, 800], c('b1', 'The table says', -0.2), fs=44, lines=[[[c('b1', 'The table says', 0), 'Table:', 'mut'], [c('b1', '1,110', -0.9), '1,110'], [c('b1', '1,890.', -1.2), 'and 1,890 ft']], [[c('b1', 'Grass adds', 0), 'Grass:', 'mut'], [c('b1', '167 feet.', -1.0), '+167 ft', 'hot']], [[c('b1', 'So the total', 0), 'Total:', 'mut'], [c('b1', '2,057 feet.', -1.2), '2,057 ft', 'res']]])]),
           [b1, b2], sfx=RAMP)

    c1 = v.line('c1', 'Three: a landing, 4,000 feet and 20 degrees. The total is 1,495 feet. We have an 18-knot headwind. That is two steps of 9 knots, so 20 percent less: 1,196 feet.', 'wb-tables', 'phak-11-21')
    c2 = v.line('c2', 'With no wind, on dry grass, add 45 percent of the 675-foot ground roll instead. That is 304 feet more: 1,799.', 'wb-tables')
    v.shot('TEACH', 'A landing', '3D over the threshold; below, the landing to scale, with the headwind and then on grass',
           'wbf', wb(scene={'load': L3['fixed'], 'world': True, 'place': {'x': -1420, 'z': 0, 'h': 16, 'hdg': 0.0}, 'scale': 1, 'att': [{'t': 0, 'pitch': -2}, {'t': 1, 'pitch': -2}], 'cam': above_card(-1420, 0, 14.6, -1)}, push=push(1, 1.05, 50, 30),
                     cards=[card('run', [60, 572, 1800], 0.3, fs=30, h=400, rwy=2300, P={'elev': 4000, 'altim': 29.92, 'oat': 20, 'kind': 'landing'}, runs=[{'t': [c('c1', 'We have', -0.2), c('c1', '1,196 feet.', -1.0)], 'P': {'wind': 18}, 'out': c('c2', 'With no wind,', 0.3)}, {'t': [c('c2', 'With no wind,', 0.3), c('c2', '1,799.', -1.2)], 'P': {'grass': True}}],
                                 show=show((c('c1', '1,196 feet.', -1.0), 'tot'), (c('c2', '1,799.', -1.2), 'tot1'))),
                            card('calc', [70, 60, 840], c('c1', 'The total is', -0.2), fs=40, lines=[[[c('c1', 'The total is', 0), 'Table:', 'mut'], [c('c1', '1,495 feet.', -1.2), '1,495 ft']], [[c('c1', 'an 18-knot', -0.1), 'Wind:', 'mut'], [c('c1', '20 percent less:', -0.5), '−20%', 'hot'], [c('c1', '1,196 feet.', -1.2), '= 1,196 ft', 'res']], [[c('c2', 'With no wind,', 0), 'No wind, grass:', 'mut'], [c('c2', '304 feet', -1.0), '+304 ft', 'hot'], [c('c2', '1,799.', -1.2), '= 1,799 ft', 'res']]])]),
           [c1, c2], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WBVideo(F + '/v5', 'wb-4-v5', 4, 5, 'Mistakes and recap', 'Five ways to run out of runway', music=0, poster=15.0, verify=[VERIFY_TAB, VERIFY_MARGIN])
    c = v.cue
    b1 = v.line('b1', 'Mistake one: using the ground roll when there are trees. The wheels leave the ground at 1,310 feet, but the airplane is not 50 feet high until 2,240. A 2,000-foot runway would look fine, and end in the trees.', 'wb-tables', 'phak-11-21')
    v.shot('TEACH', 'The wrong number', '3D: the airplane at the start of a runway with trees at the end; the takeoff to scale with both distances',
           'wbf', wb(**strip(), cards=[card('run', RUN, 0.3, fs=30, trees=True, h=400, rwy=2600, P=P3, runs=[{'t': [c('b1', 'using the ground', -0.2), c('b1', '2,240.', -1.2)]}], show=show((c('b1', '1,310 feet,', -1.0), 'gr'), (c('b1', '2,240.', -1.0), 'tot')))]),
           [b1], sfx=RAMP)
    b2 = v.line('b2', 'Mistake two: using a lighter table because it is closer. At 2,451 pounds, 2,400 is closer, but it promises less runway than you need. Always go up to the heavier table.', 'wb-tables', 'phak-11-20')
    b4 = v.line('b4', 'Mistake three: taking the grass percentage from the total. It is a percentage of the ground roll. You then add it to both numbers. For a roll of 1,110 feet, that is 167 feet.', 'phak-11-21', 'phak-11-20', 'wb-tables')
    v.shot('TEACH', 'Table and grass', 'Two checks: the heavier table, and the percentage of the ground roll',
           'wbf', wb(scene=front34('fixed'), push=push(1, 1.05, 25, 55), cards=[card('checks', [980, 170, 850], c('b2', 'using a lighter', -0.3), fs=44, items=[{'t': c('b2', '2,400 is', -0.9), 'name': '2,400 lb table', 'body': 'Lighter than we are', 'vt': c('b2', 'but it promises', 0), 'ok': False}, {'t': c('b2', 'Always go', -0.1), 'name': 'The heavier table', 'vt': c('b2', 'the heavier table.', -0.1), 'ok': True}, {'t': c('b4', 'taking the grass', -0.1), 'name': 'Grass: a share of the total', 'vt': c('b4', 'from the total.', 0.1), 'ok': False}, {'t': c('b4', 'It is a percentage', -0.1), 'name': 'Grass: a share of the ground roll', 'vt': c('b4', 'the ground roll.', -0.1), 'ok': True}])]),
           [b2, b4], sfx=RAMP)
    b3 = v.line('b3', 'Mistake four: ignoring a small tailwind. 4 knots from behind adds 20 percent. The 1,495-foot landing becomes 1,794. When you have the choice, use the runway that faces the wind.', 'phak-11-21', 'wb-tables', 'phak-11-16')
    b5 = v.line('b5', 'Mistake five: treating the table as a promise. It assumes a good airplane, and the right speed. Land 10 percent too fast, and you use at least 21 percent more runway.', 'phak-11-19', 'phak-11-17')
    v.shot('TEACH', 'Tailwind, and speed', '3D on short final to the runway; the last two mistakes listed',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'place': {'x': -2350, 'z': 0, 'h': 48, 'hdg': 0.0}, 'fly': {'v': 31, 'climb': -1.1}, 'prop': 1700, 'scale': 0.6, 'cam': cam((0, (9.4, 2.6, 5.4), (-2.4, 1.0, 1.3), 44), ('@end', (10.2, 2.0, 3.6), (-2.4, 1.0, 0.9), 43))},
                     cards=[card('terms', [80, 80, 820], 0.3, fs=40, items=[item(c('b3', '4 knots', -0.4), '4 kt of tailwind', num='+20%', tn=c('b3', '20 percent.', -0.6)), item(c('b5', 'treating the table', -0.2), 'The table is not a promise', 'A good airplane, the right speed'), item(c('b5', 'Land 10', -0.2), '10% too fast', num='at least 21% more runway', tn=c('b5', '21 percent', -0.8))])]),
           [b3, b5], sfx=CRUISE)
    c1 = v.line('c1', 'So: take the table at or above your weight. Pressure altitude picks the row, temperature picks the column. Read the total. Correct for wind, then for grass. Add your margin, and compare with the runway.', 'phak-11-20', 'phak-11-16', 'acs-if')
    c2 = v.line('c2', 'Now open Study. Two skills are ready for you: takeoff distance, and landing distance. Trace the table yourself, correct it, and say go or no go.', 'acs-if')
    v.shot('TEACH', 'Recap', 'Board: the six steps, then on to Study',
           'wboard', board('Will it fit?', [
               item(c('c1', 'take the table', -0.2), 'Table at or above your weight'), item(c('c1', 'Pressure altitude', -0.2), 'Row: pressure altitude', 'Column: temperature'), item(c('c1', 'Read the total.', -0.2), 'Read the total'), item(c('c1', 'Correct for wind,', -0.2), 'Wind, then grass'), item(c('c1', 'Add your margin,', -0.2), 'Margin, then compare'), item(c('c2', 'Now open Study.', -0.2), 'Next: Study', 'Skills: Takeoff distance, and Landing distance', big='▶')], cols=2, flat='sec'),
           [c1, c2])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
