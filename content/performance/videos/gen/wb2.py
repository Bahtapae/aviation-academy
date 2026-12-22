"""Section 5 (Weight, Balance and Performance) videos, module 2: the envelope, limits and moving weight (5 videos).
Writes content/performance/videos/02-balance/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 10-2 to 10-11, Weight and
Balance Handbook FAA-H-8083-1B p. 1-3 and 1-4, TCDS 3A12 (limits), 14 CFR 91.9, ACS 6C Task I.F. Loadings and numbers:
Study's own (walkaround/src/wb/lessons.js: over, core, bag, fixed, trip)."""
import sys
from wb import *

F = '02-balance'
AIR = {'x': 900, 'z': -500, 'h': 260, 'hdg': 1.2}
TERM = [70, 40, 1180]


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WBVideo(F + '/v1', 'wb-2-v1', 2, 1, 'Why it matters', 'Nose heavy, tail heavy: why the CG has limits', music=1, poster=22.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'An airplane in the air balances like a scale. The wing\'s lift sits a little behind the center of gravity, so the nose wants to drop. The tail pushes down to hold it level.', 'wbh-1-4', 'phak-10-6')
    b1 = v.line('b1', 'Move the CG forward, and the tail has to push down harder. To the wing, that is like carrying extra weight. The stalling speed goes up. On takeoff, the nose may be hard to raise, and on landing there may not be enough elevator to flare.', 'wbh-1-4', 'phak-10-3')
    b2 = v.line('b2', 'Move the CG back, and the airplane is less stable. The controls get very light, so it is easy to overstress the airplane. If it stalls, there may not be enough elevator to get the nose back down. And a spin may be impossible to stop.', 'wbh-1-4', 'phak-10-3')
    cg = [{'t': [c('a1', 'the center of gravity,', -0.8), '@end'], 'st': 43, 'y': 1.15, 'r': 40, 'to': [{'t': [c('b1', 'Move the CG', 0.2), c('b1', 'forward,', 0.6)], 'st': 31}, {'t': [c('b2', 'Move the CG', 0.0), c('b2', 'back,', 0.6)], 'st': 55}]}]
    arr = [{'t': [c('a1', "The wing's lift", -0.2), '@end'], 'at': {'st': 57, 'y': 2.15}, 'dir': 'up', 'len': 240, 'kind': 'blue', 'w': 22, 'text': 'Lift'},
           {'t': [c('a1', 'so the nose', -0.2), '@end'], 'at': {'st': 43, 'y': 0.4}, 'dir': 'down', 'len': 235, 'kind': 'ink', 'w': 22, 'text': 'Weight', 'grow': [{'t': [c('b1', 'Move the CG', 0.2), c('b1', 'forward,', 0.6)], 'st': 31}, {'t': [c('b2', 'Move the CG', 0.0), c('b2', 'back,', 0.6)], 'st': 55}]},
           {'t': [c('a1', 'The tail pushes', -0.2), '@end'], 'at': {'st': 224, 'y': 0.95}, 'dir': 'down', 'len': 120, 'kind': 'hot', 'w': 17, 'text': 'Tail pushes down', 'dx': -60, 'grow': [{'t': [c('b1', 'the tail has to', -0.2), c('b1', 'harder.', 0.3)], 'len': 230}, {'t': [c('b2', 'Move the CG', 0.3), c('b2', 'less stable.', 0)], 'len': 62}]}]
    v.shot('TEACH', 'The balance in the air', '3D in flight from the side: lift, weight and the tail\'s down force as arrows; the CG symbol slides forward, then back, and the tail force follows (arrow lengths not to scale)',
           'wbf', wb(train=False, scene={'load': L3['trip'], 'place': AIR, 'prop': 2100, 'scale': 0.6,
                            'att': [{'t': 0, 'pitch': 1}, {'t': c('b1', 'there may not', 0), 'pitch': 1}, {'t': c('b1', '$', 0), 'pitch': -4}, {'t': c('b2', 'back,', 0), 'pitch': 1}, {'t': c('b2', 'less stable.', 0.2), 'pitch': 7}, {'t': c('b2', 'very light,', 0), 'pitch': 0}, {'t': c('b2', 'back down.', -0.4), 'pitch': 11}, {'t': '@end', 'pitch': 12}],
                            'cam': cam((0, (24, 1.5, -4.2), (0, 1.0, -4.2), 17))},
                     cg=cg, arrows=arr,
                     words=[word([c('b1', 'The stalling speed', -0.2), c('b2', 'Move the CG', -0.1)], 'Forward: stalls sooner, hard to flare', xy=[960, 1000], dx=0, dy=0, kind='no big'),
                            word([c('b2', 'less stable.', -0.5), '@end'], 'Aft: less stable, hard to recover from a stall', xy=[960, 1000], dx=0, dy=0, kind='no big')]),
           [a1, b1, b2], sfx=CRUISE)

    c1 = v.line('c1', 'So the manufacturer sets a forward limit and an aft limit. Keep the CG between them, and the airplane stays stable and controllable. If it is outside, something has to move before you fly.', 'phak-10-3', 'wbh-1-4')
    v.shot('TEACH', 'Two limits', '3D side view on the ramp: the allowed CG range lights green on the ruler with the CG symbol inside it',
           'wbf', wb(scene=side('trip', up=1.0, datum=[{'t': 0, 'on': True}]), push=push(1, 1.05, 38, 60),
                     ruler={'t': [0.2, '@end'], 'from': -22, 'to': 146, 'y': -0.45, 'x': 0.35, 'band': {'t': [c('c1', 'a forward limit', -0.2), '@end'], 'from': 39.4, 'to': 47.3}, 'marks': [
                         {'t': c('c1', 'a forward limit', -0.2), 'st': 39.4, 'name': 'Forward limit', 'dy': 78, 'dx': -150}, {'t': c('c1', 'an aft limit.', -0.6), 'st': 47.3, 'name': 'Aft limit', 'dy': 78, 'dx': 120}]},
                     cg=[{'t': [c('c1', 'Keep the CG', -0.1), '@end'], 'st': 41.7, 'y': 1.05, 'x': 0.35, 'r': 34}]),
           [c1], sfx=RAMP)

    d1 = v.line('d1', 'Here is the trap. In Study, three people, two bags and some fuel make a takeoff weight of 2,451 pounds, under the maximum of 2,550. The weight is fine. The CG is still behind the aft limit.', 'wb-sheet', 'tcds', 'wbh-1-2')
    d2 = v.line('d2', 'And you may not notice on the ramp. The first sign of bad loading usually comes during takeoff.', 'phak-10-2')
    v.shot('TEACH', 'The trap', '3D: the loaded cabin beside the CG envelope; the point lands outside the aft limit',
           'wbf', wb(scene=front34('core'), push=push(1, 1.05, 25, 55),
                     cards=[card('env', [960, 110, 880], 0.4, fs=30, show=show((c('d1', 'maximum of 2,550.', -1.4), 'w1')), shade=[{'t': [c('d1', 'The CG is still', -0.2), '@end'], 'k': 'aft', 'text': 'Tail|heavy'}],
                                 lim=[{'t': [c('d1', 'the maximum', -0.1), c('d1', 'The weight is fine.', 0)], 'k': 'top'}, {'t': [c('d1', 'The CG is still', 0), '@end'], 'k': 'aft'}],
                                 pts=[{'t': [c('d1', '2,451 pounds,', -1.4), None], 'cg': 47.596, 'w': 2451, 'name': 'This loading', 'dx': -16, 'dy': 4, 'nums': [{'t': c('d1', '2,451 pounds,', -1.3), 's': '2,451 lb'}]}])]),
           [d1, d2], sfx=RAMP)

    e1 = v.line('e1', 'The fix is often simple. Move a bag, or a passenger. In this module you will read the limits graph, make every check, and fix this loading without leaving anything behind.', 'phak-10-10', 'phak-10-3')
    v.shot('SCENE', 'What you will learn', '3D: the duffel is carried from the back of the baggage area to the front',
           'wbf', wb(train=False, scene={'load': L3['core'], 'rig': {'baggage_door': 1}, 'cutaway': True, 'moves': [{'bag': 'duffel', 'to': 'b1', 't': [c('e1', 'Move a bag,', -0.3), c('e1', 'or a passenger.', 0.3)]}], 'scale': 0.75,
                            'cam': cam((0, (5.6, 2.0, -7.6), (0.2, 0.9, -4.4), 40), ('@end', (5.0, 1.8, -7.0), (0.2, 0.9, -4.3), 38))},
                     say=[{'t': [c('e1', 'Move a bag,', -0.2), '@end'], 'text': 'Move it. Don\'t leave it.', 'box': [90, 84], 'fs': 104}]),
           [e1], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WBVideo(F + '/v2', 'wb-2-v2', 2, 2, 'Key terms', 'The envelope, and the other limits', music=2, poster=36.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'The last module gave you one number, the CG. These words tell you if it is allowed.', 'phak-10-5')
    b1 = v.line('b1', 'The CG limits are the farthest forward and the farthest aft the CG may be. The manufacturer sets them, and the handbook lists them. On the 172S, the aft limit is 47.3 inches, at every weight.', 'phak-10-5', 'tcds')
    b2 = v.line('b2', 'The forward limit changes with weight. At 1,950 pounds or less, it is 35 inches. As the airplane gets heavier, it moves back, to 41 inches at 2,550 pounds.', 'tcds', 'phak-10-3')
    b3 = v.line('b3', 'Put those limits on a graph, with weight going up, and you have the CG envelope. To check a loading, go across at its weight, and up from its CG. A point inside is allowed. A point outside is not.', 'phak-10-7', 'tcds')
    v.shot('TEACH', 'The CG envelope', '3D: the airplane on the ramp beside the envelope, drawn limit by limit; then one point inside and one outside',
           'wbf', wb(scene=front34('trip'), push=push(1, 1.05, 25, 55),
                     cards=[card('terms', [70, 60, 820], c('b1', 'The CG limits', -0.2), fs=33, solo=True, items=[
                                item(c('b1', 'The CG limits', -0.2), 'CG limits', 'The farthest forward and the farthest aft the CG may be'), item(c('b2', 'The forward limit', -0.1), 'Forward limit', 'Moves back as the airplane gets heavier'), item(c('b3', 'the CG envelope.', -0.6), 'CG envelope', 'The limits drawn against weight. Inside: allowed.')]),
                            card('env', [960, 110, 880], 0.3, fs=30, show=show((c('b1', '47.3 inches,', -1.2), 'aft'), (c('b2', '1,950 pounds', -1.4), 'w0'), (c('b2', '35 inches.', -0.9), 'fwd0'), (c('b2', '41 inches', -0.8), 'fwd1'), (c('b2', '2,550 pounds.', -1.5), 'w1')),
                                 lim=[{'t': [c('b1', 'the aft limit', -0.2), c('b2', 'The forward limit', -0.1)], 'k': 'aft'}, {'t': [c('b2', 'The forward limit', -0.1), c('b3', 'Put those', 0)], 'k': 'fwd'}, {'t': [c('b3', 'Put those', 0), c('b3', 'A point inside', 0)], 'k': ['fwd', 'aft', 'top']}],
                                 shade=[{'t': [c('b3', 'A point outside', -0.2), '@end'], 'k': 'aft'}, {'t': [c('b3', 'A point outside', -0.2), '@end'], 'k': 'fwd'}, {'t': [c('b3', 'A point outside', -0.2), '@end'], 'k': 'over'}],
                                 pts=[{'t': c('b3', 'A point inside', -0.1), 'cg': 43.3, 'w': 2350, 'name': 'Allowed', 'dx': 14, 'dy': 5}, {'t': c('b3', 'A point outside', -0.1), 'cg': 48.6, 'w': 2100, 'name': 'Not allowed', 'dx': -14, 'dy': 5}])]),
           [a1, b1, b2, b3], sfx=RAMP)

    c1 = v.line('c1', 'You may see the same envelope drawn with moments along the bottom instead of inches. That is the moment envelope, and you read it the same way.', 'phak-10-7')
    v.shot('TEACH', 'Moment envelope', 'The same limits as a moment envelope',
           'wbf', wb(**open_sky(), cards=[card('env', [110, 100, 900], 0.2, fs=30, mode='moment', show=[], pts=[{'t': c('c1', 'you read it', -0.2), 'cg': 43.3, 'w': 2350, 'name': 'Allowed', 'an': 'middle', 'dx': 0, 'dy': 24}]),
                                        card('terms', [1090, 330, 740], c('c1', 'That is the moment', -0.2), fs=36, items=[item(c('c1', 'That is the moment', -0.1), 'Moment envelope', 'The same limits, with moment ÷ 1,000 along the bottom'.replace(' ÷ 1,000', ' index'))])]),
           [c1])

    c2 = v.line('c2', 'The loading graph does the multiplying for you. Find the weight on the left, go across to the line for that seat or bag, then straight down to read the moment.', 'phak-10-7')
    v.shot('TEACH', 'Loading graph', 'Study\'s loading graph with one reading traced: across to the rear-seat line, then down',
           'wbf', wb(**open_sky(), cards=[card('fig', [700, 100, 1120], 0.2, fs=30, states=[{'t': -1, 'name': 'lg', 'args': {}}, {'t': c('c2', 'Find the weight', -0.1), 'name': 'lg', 'args': {'trace': {'st': 'rear', 'w': 300}, 'emph': 'rear', 'hideRead': True}}, {'t': c('c2', 'then straight down', -0.1), 'name': 'lg', 'args': {'trace': {'st': 'rear', 'w': 300}, 'emph': 'rear'}}], show=[], rename=[['Pilot and front passenger', 'Front seats'], ['Rear passengers', 'Rear seats'], ['Moment ÷ 1,000', 'Moment index'], ['Load moment ÷ 1,000 (lb-in)', 'Moment index'], ['Baggage Area 1', 'Forward baggage'], ['Baggage Area 2', 'Aft baggage']]),
                                        card('terms', [70, 330, 580], 0.3, fs=34, items=[item(c('c2', 'The loading graph', -0.2), 'Loading graph', 'A shortcut: weight in, moment out')])]),
           [c2])

    d1 = v.line('d1', 'Baggage areas have their own limits. Area 1 holds up to 120 pounds, Area 2 up to 50, and both together no more than 120. Stay under them even if there is empty space.', 'tcds', 'phak-10-5')
    v.shot('TEACH', 'Baggage limits', '3D side view, tail section: the two baggage areas glow in turn with their limits',
           'wbf', wb(scene=side('core', up=0.95, z=-4.45, fov=8.2, zones=[{'t': c('d1', 'Area 1', -0.4), 'st': 'b1'}, {'t': c('d1', 'Area 2', -0.3), 'st': 'b2'}, {'t': c('d1', 'and both', -0.1), 'st': 'b1', 'soft': ['b2']}]), push=push(1, 1.04, 55, 50),
                     words=[word([c('d1', 'Area 1', -0.4), '@end'], 'Area 1', {'st': 95, 'y': 0.95, 'x': 0.3}, num='120 lb', nt=c('d1', '120 pounds,', -0.9), dx=-150, dy=-330, kind='b1 big'), word([c('d1', 'Area 2', -0.3), '@end'], 'Area 2', {'st': 123, 'y': 1.0, 'x': 0.3}, num='50 lb', nt=c('d1', 'to 50,', -0.3), dx=330, dy=-330, kind='b2 big'),
                            word([c('d1', 'and both', -0.1), '@end'], 'Together', xy=[960, 960], dx=0, dy=0, num='120 lb', nt=c('d1', 'than 120.', -0.6), kind='big')]),
           [d1], sfx=RAMP)

    d2 = v.line('d2', 'And a weight shift is moving something that is already on board. The total weight stays the same. Only the balance changes. That is how you fix a CG without leaving anyone behind.', 'phak-10-10')
    v.shot('TEACH', 'Weight shift', '3D side view: the duffel moves forward and the CG symbol follows it a little',
           'wbf', wb(scene=side('core', up=0.86, moves=[{'bag': 'duffel', 'to': 'b1', 't': [c('d2', 'moving something', -0.2), c('d2', 'on board.', 0.3)]}]), push=push(1, 1.03, 55, 45),
                     cg=[{'t': [0.3, '@end'], 'st': 47.6, 'y': 1.1, 'x': 0.35, 'r': 38, 'to': [{'t': [c('d2', 'moving something', 0), c('d2', 'on board.', 0.5)], 'st': 45.5}]}],
                     cards=[card('checks', [90, 780, 1740], c('d2', 'The total weight', -0.4), fs=38, items=[{'t': c('d2', 'The total weight', -0.3), 'name': 'Total weight: the same', 'vt': c('d2', 'stays the same.', -0.3), 'ok': True}, {'t': c('d2', 'Only the balance', -0.2), 'name': 'CG: moves toward the load\'s new place', 'vt': c('d2', 'changes.', -0.3), 'ok': True}])]),
           [d2], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WBVideo(F + '/v3', 'wb-2-v3', 2, 3, 'How it works', 'Pass every check, and the weight shift rule', music=3, poster=30.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Passing one check is not enough. A loading has to pass them all: the weight, the CG, and each baggage area. Here are three that each fail one.', 'cfr-91-9', 'wbh-1-2')
    b1 = v.line('b1', 'Loading one: three people, a bag, and full tanks. The takeoff weight is 2,585 pounds. The maximum is 2,550, so it is 35 pounds too heavy. Something has to come off, a bag or some fuel.', 'wb-sheet', 'tcds', 'phak-10-2')
    b2 = v.line('b2', 'Loading two: 2,451 pounds, so the weight passes. But the CG is 47.6 inches, and the aft limit is 47.3. It fails.', 'wb-sheet', 'tcds')
    b3 = v.line('b3', 'Loading three passes on weight and on CG. But it has 70 pounds in Baggage Area 2, and that area holds 50. It fails too.', 'wb-sheet', 'tcds')
    v.shot('TEACH', 'Three loadings, three failures', '3D: the cabin changes from loading to loading while the envelope shows each point',
           'wbf', wb(scene={**front34({'seats': {'pilot': 1, 'front': 1, 'rearL': 1, 'rearR': 0}, 'bags': [{'id': 'backpack', 'at': 'b1'}], 'fuelGal': 40}),
                            'fades': [{'who': 'front', 't': [c('b2', 'Loading two:', -0.2), c('b2', 'Loading two:', 0.4)], 'to': 0}, {'who': 'rearR', 't': [c('b2', 'Loading two:', 0), c('b2', 'Loading two:', 0.6)], 'to': 1}, {'who': 'front', 't': [c('b3', 'Loading three', -0.2), c('b3', 'Loading three', 0.4)], 'from': 0, 'to': 1}, {'who': 'rearR', 't': [c('b3', 'Loading three', 0), c('b3', 'Loading three', 0.6)], 'to': 0}, {'who': 'rearL', 't': [c('b3', 'Loading three', 0), c('b3', 'Loading three', 0.6)], 'to': 0}]}, push=push(1, 1.05, 25, 55),
                     cards=[card('env', [1010, 100, 830], c('a1', 'Here are three', -0.2), fs=30, show=show((c('b1', 'maximum is 2,550,', -1.4), 'w1'), (c('b2', '47.3.', -1.1), 'aft')),
                                 shade=[{'t': [c('b1', 'too heavy.', -0.8), c('b2', 'Loading two:', 0)], 'k': 'over'}, {'t': [c('b2', 'and the aft limit', -0.2), c('b3', 'Loading three', 0)], 'k': 'aft'}],
                                 pts=[{'t': [c('b1', '2,585 pounds.', -1.4), c('b2', 'Loading two:', 0.1)], 'cg': 43.34, 'w': 2585, 'name': 'Too heavy', 'dx': 16, 'dy': 34, 'nums': [{'t': c('b1', '2,585 pounds.', -1.3), 's': '2,585 lb'}]},
                                      {'t': [c('b2', '2,451 pounds,', -1.4), c('b3', 'Loading three', 0.1)], 'cg': 47.596, 'w': 2451, 'name': 'Too far aft', 'dx': -16, 'dy': 6, 'nums': [{'t': c('b2', '2,451 pounds,', -1.3), 's': '2,451 lb'}, {'t': c('b2', '47.6 inches,', -1.2), 's': '47.6 in'}]},
                                      {'t': [c('b3', 'passes on weight', 0), None], 'cg': 43.33, 'w': 2347, 'name': 'Inside', 'dx': 16, 'dy': 5}]),
                            card('checks', [70, 60, 890], c('b1', 'Loading one:', -0.2), fs=34, items=[
                                {'t': c('b1', 'Loading one:', -0.1), 'name': 'Weight', 'vt': c('b1', 'so it is 35', -0.1), 'ok': False, 'val': '35 lb over', 'valt': c('b1', '35 pounds', -0.7)}, {'t': c('b2', 'Loading two:', -0.1), 'name': 'Balance', 'vt': c('b2', 'It fails.', -0.2), 'ok': False}, {'t': c('b3', 'Loading three', -0.1), 'name': 'Baggage area', 'vt': c('b3', 'and that area', -0.1), 'ok': False, 'val': '70 lb where 50 is allowed', 'valt': c('b3', 'holds 50.', -0.6)}])]),
           [a1, b1, b2, b3], sfx=RAMP)

    c1 = v.line('c1', 'Now the shift rule. When you move a load, the total weight does not change. So the CG moves by the weight moved, times the distance it moved, divided by the total weight.', 'phak-10-10')
    c2 = v.line('c2', 'Move the load forward, and the CG goes forward. A heavier load, or a longer move, shifts it more. A small bag moved a short way hardly shifts it at all.', 'phak-10-10')
    v.shot('TEACH', 'The shift rule', '3D side view: the duffel moves forward along the ruler; the rule is written out under it',
           'wbf', wb(scene=side('core', up=0.72, moves=[{'bag': 'duffel', 'to': 'b1', 't': [c('c2', 'Move the load', -0.1), c('c2', 'goes forward.', 0)]}]), push=push(1, 1.03, 50, 45),
                     cg=[{'t': [0.3, '@end'], 'st': 47.6, 'y': 1.1, 'x': 0.35, 'r': 38, 'to': [{'t': [c('c2', 'and the CG', -0.3), c('c2', 'goes forward.', 0.4)], 'st': 45.0}]}],
                     cards=[card('calc', [180, 800, 1560], c('c1', 'So the CG', -0.2), fs=50, lines=[[[c('c1', 'So the CG', 0), 'CG change ='], [c('c1', 'the weight moved,', -0.5), 'weight moved', 'hot'], [c('c1', 'times', -0.2), '×', 'mut'], [c('c1', 'the distance it moved,', -0.7), 'distance', 'hot'], [c('c1', 'divided by', -0.4), '÷', 'mut'], [c('c1', 'the total weight.', -0.6), 'total weight', 'hot']]])]),
           [c1, c2], sfx=RAMP)

    d1 = v.line('d1', 'Fuel moves the CG too, as it burns. In the 172S, the tanks are close to the CG, so it moves only a little. On Study\'s trip, burning 25.5 gallons moves it 0.4 inches forward.', 'phak-10-3', 'tcds', 'wb-sheet')
    d2 = v.line('d2', 'Little is not zero, so check the landing as well as the takeoff. A loading can start inside the limits, and end outside.', 'acs-if')
    v.shot('TEACH', 'Burning fuel', '3D in cruise beside the envelope: the point slides down and slightly forward as fuel burns',
           'wbf', wb(scene={'load': L3['trip'], 'place': AIR, 'fly': {'v': 58}, 'prop': 2100, 'scale': 0.6, 'cam': cam((0, (7.8, 2.6, 0.4), (-0.6, 0.9, -5.0), 47), ('@end', (8.3, 2.2, -0.4), (-0.6, 0.9, -5.3), 46))},
                     cards=[card('env', [1010, 100, 830], 0.3, fs=30, show=[], pts=[{'t': 0.5, 'cg': 41.703, 'w': 2387, 'name': 'Takeoff', 'dx': 16, 'dy': -2, 'keep': True, 'trail': True, 'path': [{'t': [c('d1', 'burning 25.5', -0.2), c('d1', 'forward.', 0)], 'cg': 41.272, 'w': 2234}]},
                                                                                       {'t': c('d2', 'check the landing', -0.2), 'cg': 41.272, 'w': 2234, 'name': 'Landing', 'dx': 16, 'dy': 8}]),
                            card('calc', [1010, 880, 830], c('d1', 'burning 25.5', -0.2), fs=40, lines=[[[c('d1', '25.5 gallons', -1.0), '25.5 gal burned:'], [c('d1', '0.4 inches', -0.9), '0.4 in forward', 'res']]])]),
           [d1, d2], sfx=CRUISE)
    v.save()


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WBVideo(F + '/v4', 'wb-2-v4', 2, 4, 'Watch it done', 'One bag moves, and the airplane is legal', music=0, poster=44.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Here is the loading that failed on balance. It weighs 2,451 pounds, and the CG is at 47.60 inches. The aft limit is 47.3. We are 0.3 inches too far back.', 'wb-sheet', 'tcds')
    a2 = v.line('a2', 'That sounds tiny, but outside is outside. We do not go like this, and we do not guess. We move something.', 'cfr-91-9', 'phak-10-3')
    v.shot('TEACH', 'Outside the limit', '3D: the loaded cabin beside the envelope with the point outside the aft limit',
           'wbf', wb(scene=front34('core'), push=push(1, 1.05, 25, 55),
                     cards=[card('env', [960, 110, 880], 0.3, fs=30, show=show((c('a1', 'limit is 47.3.', -1.1), 'aft')), shade=[{'t': [c('a1', 'The aft limit', -0.2), '@end'], 'k': 'aft'}], lim=[{'t': [c('a1', 'The aft limit', -0.2), '@end'], 'k': 'aft'}],
                                 pts=[{'t': c('a1', '2,451 pounds,', -1.4), 'cg': 47.596, 'w': 2451, 'name': 'Takeoff', 'dx': -16, 'dy': 4, 'nums': [{'t': c('a1', '2,451 pounds,', -1.3), 's': '2,451 lb'}, {'t': c('a1', '47.60 inches.', -1.3), 's': '47.60 in'}]}])]),
           [a1, a2], sfx=RAMP)

    b1 = v.line('b1', 'What can we move? People like their seats, so start with the bags. The 50-pound duffel is in Baggage Area 2, at 123 inches. Area 1 is at 95. That is 28 inches farther forward.', 'wb-sheet', 'phak-10-10')
    b2 = v.line('b2', 'First, is there room under the limit? Area 1 has a 30-pound backpack, so it would hold 80 pounds. It can take 120. Good.', 'tcds', 'wb-sheet')
    b3 = v.line('b3', 'So we move the duffel.')
    v.shot('TEACH', 'Find a load to move', '3D side view: the two baggage areas on the ruler; the duffel is carried forward beside the backpack',
           'wbf', wb(scene=side('core', up=1.0, z=-4.05, fov=11.5, datum=[{'t': 0, 'on': False}], moves=[{'bag': 'duffel', 'to': 'b1', 't': [c('b3', 'So we move', -0.2), c('b3', '$', 0.5)]}]), push=push(1, 1.03, 60, 60),
                     words=[word([c('b1', 'The 50-pound duffel', -0.2), c('b3', 'So we move', -0.2)], 'Duffel', {'st': 123, 'y': 1.0, 'x': 0.3}, num='50 lb', dx=230, dy=-270, kind='b2'), word([c('b2', '30-pound', -0.6), c('b3', 'So we move', -0.2)], 'Backpack', {'st': 95, 'y': 0.9, 'x': 0.3}, num='30 lb', dx=10, dy=-375, kind='b1')],
                     ruler={'t': [c('b1', 'in Baggage', -0.2), '@end'], 'from': 50, 'to': 146, 'y': -0.3, 'x': 0.35, 'marks': [{'t': c('b1', 'at 123 inches.', -1.0), 'st': 123, 'kind': 'b2', 'name': 'Area 2', 'num': '123', 'dy': 78}, {'t': c('b1', 'Area 1', -0.3), 'st': 95, 'kind': 'b1', 'name': 'Area 1', 'num': '95', 'nt': c('b1', 'at 95.', -0.6), 'dy': 78}]},
                     cards=[card('calc', [70, 60, 650], c('b1', 'That is 28', -0.3), fs=46, lines=[[[c('b1', 'That is 28', -0.2), 'Move:', 'mut'], [c('b1', '28 inches', -0.8), '28 in forward', 'res']], [[c('b2', 'Area 1 has', -0.1), 'Area 1:', 'mut'], [c('b2', '80 pounds.', -0.8), '80 lb'], [c('b2', '120.', -0.8), 'of 120 lb', 'ok']]])]),
           [b1, b2, b3], sfx=RAMP)

    c1 = v.line('c1', 'Now the shift rule. 50 pounds times 28 inches is 1,400. Divide by 2,451 pounds, and the CG moves 0.57 inches forward.', 'phak-10-10', 'wb-sheet')
    c2 = v.line('c2', '47.60 minus 0.57 is about 47.03. The full worksheet, without rounding, says 47.02. That is inside the limit of 47.3.', 'wb-sheet', 'tcds')
    c3 = v.line('c3', 'And the weight is still 2,451 pounds. Nothing was left behind.', 'phak-10-10')
    v.shot('TEACH', 'Work it out', '3D: the fixed cabin; the shift rule worked beside the envelope as the point crosses back inside',
           'wbf', wb(**open_sky(),
                     cards=[card('env', [960, 100, 880], 0.3, fs=30, show=show((c('c2', 'the limit of 47.3.', -1.1), 'aft')), lim=[{'t': [0.3, '@end'], 'k': 'aft'}], shade=[{'t': [0.2, '@end'], 'k': 'aft'}],
                                 pts=[{'t': 0.4, 'cg': 47.596, 'w': 2451, 'trail': True, 'name': 'Takeoff', 'dx': -30, 'dy': 4, 'path': [{'t': [c('c2', '47.60', -0.2), c('c2', '47.02.', 0)], 'cg': 47.025}], 'nums': [{'t': c('c2', '47.02.', -1.2), 's': '47.02 in'}, {'t': c('c3', '2,451 pounds.', -1.4), 's': '2,451 lb'}]}]),
                            card('calc', [70, 130, 830], 0.3, fs=56, title='The shift rule', lines=[
                                [[c('c1', '50 pounds', -0.6), '50 lb'], [c('c1', 'times 28', -0.5), '× 28 in'], [c('c1', '1,400.', -1.0), '='], [c('c1', '1,400.', -0.9), '1,400']], [[c('c1', 'Divide by', -0.2), '÷'], [c('c1', '2,451 pounds,', -1.4), '2,451 lb'], [c('c1', '0.57 inches', -1.2), '='], [c('c1', '0.57 inches', -1.1), '0.57 in', 'res']],
                                [[c('c2', '47.60', -0.9), '47.60'], [c('c2', 'minus 0.57', -0.9), '− 0.57'], [c('c2', '47.03.', -1.2), '≈'], [c('c2', '47.03.', -1.1), '47.03', 'res']]]),
                            card('checks', [70, 660, 830], c('c2', 'That is inside', -0.4), fs=38, items=[{'t': c('c2', 'That is inside', -0.3), 'name': 'CG inside the aft limit', 'vt': c('c2', 'That is inside', 0.1), 'ok': True}, {'t': c('c3', 'And the weight', -0.1), 'name': 'Same total weight', 'vt': c('c3', '2,451 pounds.', -0.8), 'ok': True}])]),
           [c1, c2, c3])

    d1 = v.line('d1', 'Then run every check again: weight, CG, and each baggage area. Now they all pass.', 'wbh-1-2', 'tcds')
    d2 = v.line('d2', 'Want more margin? Put a heavier passenger in front. The front seats are 36 inches ahead of the back seats.', 'phak-10-3', 'wb-sheet', 'tcds')
    v.shot('SCENE', 'Check again', '3D: the fixed airplane; the checks turn green, then the front seat lights',
           'wbf', wb(scene={**front34('fixed'), 'zones': [{'t': 0, 'st': None}, {'t': c('d2', 'in front.', -0.6), 'st': 'front'}]}, push=push(1, 1.05, 25, 55),
                     cards=[card('checks', [960, 150, 860], 0.3, fs=44, items=[{'t': c('d1', 'weight,', -0.5), 'name': 'Weight', 'vt': c('d1', 'they all pass.', -0.6), 'ok': True}, {'t': c('d1', 'CG,', -0.4), 'name': 'CG', 'vt': c('d1', 'they all pass.', -0.4), 'ok': True}, {'t': c('d1', 'and each', -0.1), 'name': 'Each baggage area', 'vt': c('d1', 'they all pass.', -0.2), 'ok': True}]),
                            card('calc', [960, 640, 860], c('d2', 'The front seats', -0.2), fs=46, lines=[[[c('d2', 'The front seats', -0.1), 'Back seat to front seat:', 'mut']], [[c('d2', '36 inches', -0.9), '36 in forward', 'res']]])]),
           [d1, d2], sfx=RAMP)
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WBVideo(F + '/v5', 'wb-2-v5', 2, 5, 'Mistakes and recap', 'Five ways to miss a bad loading', music=1, poster=15.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'Mistake one: under the maximum, so it must be fine. Weight is only the first check. You also check the CG and every baggage area. An airplane can be light, and still be unsafe to fly.', 'wbh-1-2', 'phak-10-3')
    v.shot('TEACH', 'Only the weight', '3D: the loaded airplane; the weight check is green, the balance check red',
           'wbf', wb(scene=front34('core'), push=push(1, 1.05, 25, 55), cards=[card('checks', [980, 260, 840], 0.4, fs=46, items=[{'t': c('b1', 'under the maximum,', -0.3), 'name': 'Weight', 'vt': c('b1', 'under the maximum,', 0.1), 'ok': True}, {'t': c('b1', 'the CG', -0.3), 'name': 'CG', 'vt': c('b1', 'the CG', 0.2), 'ok': False}, {'t': c('b1', 'every baggage', -0.3), 'name': 'Each baggage area', 'vt': c('b1', 'baggage area.', 0), 'ok': True}])]),
           [b1], sfx=RAMP)
    b2 = v.line('b2', 'Mistake two: filling a baggage area because there is space. The limit is pounds, not room. The aft area of this airplane holds only 50 pounds. And the two areas share one limit of 120, so a full front area leaves nothing for the back.', 'tcds')
    v.shot('TEACH', 'Space is not strength', '3D side view, tail section: the aft baggage area glows with room to spare and its limit',
           'wbf', wb(scene=side('bag', up=0.95, z=-4.45, fov=8.2, zones=[{'t': c('b2', 'filling a baggage', -0.2), 'st': 'b2'}]), push=push(1, 1.05, 60, 50),
                     words=[word([c('b2', 'The aft area', -0.2), '@end'], 'Aft baggage area', {'st': 123, 'y': 1.0, 'x': 0.3}, num='50 lb', nt=c('b2', '50 pounds.', -0.7), dx=-150, dy=-330, kind='b2 big')]),
           [b2], sfx=RAMP)
    b3 = v.line('b3', 'Mistake three: reading the forward limit at the wrong weight. It is 35 inches only when the airplane is light. At 2,447 pounds, it is already close to 40. Go across at your own weight, and read the limit there.', 'tcds', 'wb-sheet')
    v.shot('TEACH', 'The sloping limit', 'The envelope: the forward limit read low down, then at the real weight',
           'wbf', wb(**open_sky(), cards=[card('env', [110, 100, 900], 0.2, fs=30, show=show((c('b3', '35 inches', -0.9), 'fwd0')), lim=[{'t': [0.4, '@end'], 'k': 'fwd'}], pts=[{'t': c('b3', '2,447 pounds,', -1.4), 'cg': 39.97, 'w': 2447, 'name': 'Forward limit here', 'dx': 16, 'dy': 24, 'nums': [{'t': c('b3', 'close to 40.', -0.6), 's': 'about 40 in'}]}]),
                                        card('terms', [1090, 330, 740], c('b3', 'Mistake three:', 0.2), fs=36, items=[item(c('b3', 'reading the forward', -0.2), 'Use your weight', 'Go across at your takeoff weight, then read the limit')])]),
           [b3])
    b4 = v.line('b4', 'Mistake four: changing the total weight after a shift. The bag is still on board. Only its arm changed. If your total changed, look for an arithmetic mistake.', 'phak-10-10')
    b5 = v.line('b5', 'Mistake five: checking the takeoff and forgetting the landing. The fuel you burn moves the CG, so check both ends of the flight. In this airplane it moves only a little. In another, it may move a lot.', 'acs-if', 'phak-10-10')
    v.shot('TEACH', 'After the move, after the flight', '3D in the descent: the last two mistakes listed',
           'wbf', wb(train=False, scene={'load': L3['fixed'], 'place': {'x': 900, 'z': -500, 'h': 260, 'hdg': 1.2}, 'fly': {'v': 45, 'climb': -2.5}, 'prop': 1900, 'scale': 0.6, 'cam': cam((0, (9.4, 2.9, 5.4), (-2.4, 1.0, 1.3), 44), ('@end', (10.2, 2.4, 3.6), (-2.4, 1.0, 0.9), 43))},
                     cards=[card('terms', [80, 80, 900], 0.3, fs=36, items=[item(c('b4', 'changing the total', -0.2), 'A shift never changes the weight', 'Only the arm of what you moved'), item(c('b5', 'forgetting the landing.', -0.8), 'Check takeoff and landing', 'Fuel burn moves the CG')])]),
           [b4, b5], sfx=CRUISE)
    c1 = v.line('c1', 'So: find the takeoff weight and CG. Put the point on the envelope. Check each baggage area. If it fails, move weight before you leave weight behind, and check everything again.', 'phak-10-10', 'phak-10-7')
    c2 = v.line('c2', 'Now open Study. Finish the worksheet, plot the point yourself, and then move the duffel. The checkride asks for the same thing: find a loading that is out of limits, and fix it.', 'acs-if')
    v.shot('TEACH', 'Recap', 'Board: the module in four steps, then on to Study',
           'wboard', board('Before every flight', [
               item(c('c1', 'find the takeoff', -0.2), 'Find the weight and the CG'), item(c('c1', 'Put the point', -0.2), 'Plot the point', 'Inside the envelope, or not'), item(c('c1', 'Check each', -0.2), 'Check each baggage area'), item(c('c1', 'If it fails,', -0.2), 'If it fails, move weight', 'Then check everything again'), item(c('c2', 'Now open Study.', -0.2), 'Next: Study', 'The loading worksheet and the envelope, then Same weight, different balance', big='▶')], cols=2, flat='sec'),
           [c1, c2])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
