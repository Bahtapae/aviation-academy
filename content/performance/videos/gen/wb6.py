"""Section 5 (Weight, Balance and Performance) videos, module 6: the FAA's crosswind chart and cruise power table (5 videos,
Dec 28 2026). Writes content/performance/videos/06-faa-charts/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 11-24 (Sample
Problem 7), 11-25 and 11-26 (Crosswind and Headwind Component Chart, Sample Problem 10), 7-6, 14-5; AFH FAA-H-8083-3C p. 9-18
and 9-19; the two figures are FAA-CT-8080-2H, Figure 35 (p. 2-32) and Figure 36 (p. 2-33), drawn again by src/wb/faacharts.js."""
import math, sys
from wb import *

F = '06-faa-charts'
NOTE = ('3D shots are drawn frame by frame from the site\'s own Cessna 172S model (no AI footage). The crosswind graph and the cruise table are the FAA\'s '
        'Figures 36 and 35 of FAA-CT-8080-2H, drawn again from the same numbers (walkaround/src/wb/faacharts.js); one shot shows the FAA\'s own picture.')
FIG36 = '../../assets/practice/fig/36.webp'
C36, C30 = math.cos(math.radians(30)), 0.5


def say3(h): return '{%03d|%s}' % (h, ' '.join('zero one two three four five six seven eight nine'.split()[int(d)] for d in '%03d' % h))
def rw(n): return '{%s|%s}' % (n, ' '.join('zero one two three four five six seven eight nine'.split()[int(d)] for d in str(n)))


class V6(WBVideo):
    def __init__(self, *a, **k):
        super().__init__(*a, **k); self.V['shotnote'] = NOTE


def final(x=1800, h=30, v=26, sink=1.45, crab=8, **kw):
    """on final to runway 36, the wind from the right: the nose points into it, the path stays on the centerline"""
    a = math.radians(crab)
    return {'load': L3['pilot'], 'world': True, 'place': {'x': x, 'z': 0, 'h': h, 'hdg': round(math.pi + a, 4)}, 'fly': {'v': v, 'climb': -sink, 'drift': [0, round(v * math.sin(a), 2)]}, 'prop': 1900, 'scale': 0.62, **kw}


SOCK = {'from': 210, 'kt': 12}
TOPX = 1040   # where the parked-in-the-air airplane of the view from above stands
def topview(h=26):
    """the airplane over the runway, seen from high up: north is up in the picture"""
    return {'load': L3['pilot'], 'world': True, 'place': {'x': TOPX, 'z': 0, 'h': h, 'hdg': 3.14159}, 'prop': 1900, 'scale': 1,
            'cam': cam((0, (TOPX + 24, h + 60, 0.01), (TOPX - 10, h - 14, 0), 42), ('@end', (TOPX + 22, h + 56, 0.01), (TOPX - 10, h - 14, 0), 42))}
P0 = (TOPX - 6.5, 26.6, 0)            # just ahead of the nose
def W(L, a=30): return [round(P0[0] - L * math.cos(math.radians(a)), 2), P0[1], round(-L * math.sin(math.radians(a)), 2)]


CH = [60, 30, 1090]                  # the big chart on the left
SIDE = [1190, 130, 670]              # words beside it
def chart(box=CH, **kw): return card('xw', box, 0.0, **kw)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = V6(F + '/v1', 'wb-6-v1', 6, 1, 'Why it matters', 'How much of that wind is from the side?', music=0, poster=31.0); c = v.cue
    a1 = v.line('a1', 'You are about to land on runway %s. The tower gives you the wind: %s, at 20 knots. Is that a strong wind from the side, or a weak one? The numbers alone do not tell you. One chart does, in a few seconds.' % (rw(36), say3(30)), 'phak-11-25')
    v.shot('SCENE', 'Is that too much?', '3D: the Cessna on final to runway 36, its nose a little into the wind from the right; the wind the tower gives stands on the picture',
           'wbf', wb(train=False, wind=SOCK, scene={**final(), 'world': False, 'cam': cam((0, (-3.6, 3.3, -17), (0.4, 0.4, 9), 44), ('@end', (-2.2, 2.7, -14.5), (0.6, 0.2, 9), 44))},
                     say=[{'t': [c('a1', 'the wind:', -0.1), '@end'], 'text': 'Wind 030 at 20 knots', 'box': [90, 84], 'fs': 92}, {'t': [c('a1', 'Is that a strong', 0), '@end'], 'text': 'From the side: how much?', 'box': [90, 196], 'fs': 64}]),
           [a1], sfx=CRUISE)

    b1 = v.line('b1', 'Look from above. Runway %s points north. The wind comes from %s, a little to the right. So the angle between the runway and the wind is 30 degrees.' % (rw(36), say3(30)), 'phak-11-25', 'phak-14-5')
    b2 = v.line('b2', 'A wind like this has two parts. One part blows along the runway, against your nose. That is the headwind component. It helps you, because you need less runway. The other part pushes you sideways. That is the crosswind component. And that is the part you have to handle.', 'phak-11-25', 'phak-11-14')
    v.shot('TEACH', 'Two parts of one wind', '3D from high above the runway, north up: the wind arrow comes in from 30 degrees to the right, then it is split into the part along the runway and the part across it',
           'wbf', wb(wind=SOCK, scene=topview(), vec=[
               {'t': [c('b1', 'So the angle', 0), c('b2', 'One part', -0.2)], 'kind': 'hot', 'arc': {'c': list(P0), 'r': 12, 'a0': math.pi, 'a1': math.radians(210), 'at': 1.0}, 'text': '30°', 'lab': 'big', 'nt': 0, 'dx': 6, 'dy': -58},
               {'t': [c('b1', 'The wind comes', 0), '@end'], 'a': W(23), 'b': W(1.5), 'kind': 'ink', 'w': 22, 'text': 'Wind', 'lab': 'big', 'dx': 150, 'dy': -30},
               {'t': [c('b2', 'One part', 0), '@end'], 'a': [P0[0] - 23 * C36, P0[1], 0], 'b': [P0[0] - 1.5, P0[1], 0], 'kind': 'blue', 'w': 22, 'text': 'Headwind component', 'lab': 'big', 'dx': -290, 'dy': -40},
               {'t': [c('b2', 'The other part', 0), '@end'], 'a': [P0[0], P0[1], -11.5], 'b': [P0[0], P0[1], -1.5], 'kind': 'hot', 'w': 22, 'text': 'Crosswind component', 'lab': 'big', 'dx': 330, 'dy': 78}]),
           [b1, b2], sfx=WIND)

    c1 = v.line('c1', 'And that part has a limit. Every airplane type is tested in a wind from the side before it is approved. The strongest one in those tests is in your handbook. It is called the maximum demonstrated crosswind component. In more wind than you or the airplane can handle, a landing can be dangerous.', 'phak-11-25', 'afh-9-18')
    v.shot('TEACH', 'The part with a limit', '3D: the Cessna comes over the runway with its nose into the wind, seen from beside the runway; the term stands on a card',
           'wbf', wb(wind=SOCK, scene={**final(x=1330, h=10.6, v=22, sink=0.42), 'world': False, 'cam': cam((0, (5.4, 1.5, 17.5), (-3.2, 0.9, 0), 44), ('@end', (3.6, 1.1, 15.5), (-3.0, 0.9, 0), 44))},
                     cards=[card('terms', [80, 70, 760], c('c1', 'It is called', 0), fs=46, items=[item(c('c1', 'It is called', 0.1), 'Maximum demonstrated crosswind component', 'The strongest side wind in the tests. It is in your handbook.')])]),
           [c1], sfx=CRUISE)

    d1 = v.line('d1', 'So how big is each part? The crosswind chart tells you. It is the first of two charts in this module. The second is the cruise power table. It tells you how to set the engine, how much fuel you burn, and how fast you go.', 'fig-36', 'fig-35')
    d2 = v.line('d2', 'Both are in the book of figures at the FAA knowledge test. And our wind, 20 knots at 30 degrees? In the next video, you will find both parts of it yourself.', 'fig-36', 'fig-35')
    v.shot('TEACH', 'Two charts', 'The two charts side by side over the sky: the crosswind graph, then the cruise power table',
           'wbf', wb(**open_sky(), cards=[card('xw', [70, 120, 760], c('d1', 'The crosswind chart', -0.2)), card('pow', [880, 330, 980], c('d1', 'The second is', -0.2), fs=24, blocks=['std'], head=True),
                                          card('terms', [880, 150, 700], c('d1', 'The crosswind chart', 0), out=c('d1', 'The second is', -0.1), fs=48, items=[item(c('d1', 'The crosswind chart', 0.1), 'Chart one', 'The wind, split into its two parts')])]),
           [d1, d2])
    v.save()


# ---------------------------------------------------------------- v2 How it works
def v2():
    v = V6(F + '/v2', 'wb-6-v2', 6, 2, 'How it works', 'The crosswind chart, step by step', music=1, poster=62.0); c = v.cue
    a1 = v.line('a1', 'This is the crosswind chart. It looks like a spider web, but there are only three things on it.', 'fig-36')
    a2 = v.line('a2', 'The straight lines are angles: how far the wind is off the runway. 0 degrees is straight on your nose. 90 degrees is straight from the side.', 'fig-36', 'phak-11-25')
    a3 = v.line('a3', 'The curves are the speed of the wind. 10 knots, 20 knots, 30, and so on.', 'fig-36')
    a4 = v.line('a4', 'And the two edges are your answers. Along the bottom is the crosswind. Up the left side is the headwind.', 'fig-36')
    v.shot('TEACH', 'Three things on it', 'The crosswind graph; its angle lines, its speed curves and its two edges light up one after another, each with its name',
           'wbf', wb(**open_sky(), cards=[chart(show=[{'t': -1, 'k': k} for k in ('ang', 'arc', 'bot', 'left')],
                                                hi=[{'t': [c('a2', 'The straight lines', 0), c('a3', 'The curves', -0.1)], 'k': 'ang'}, {'t': [c('a3', 'The curves', 0), c('a4', 'And the two', -0.1)], 'k': 'arc'}, {'t': [c('a4', 'Along the bottom', 0), c('a4', 'Up the left', -0.1)], 'k': 'bot'}, {'t': [c('a4', 'Up the left', 0), '@end'], 'k': 'left'}]),
                                          card('terms', SIDE, c('a2', 'The straight lines', -0.1), fs=43, items=[item(c('a2', 'The straight lines', 0), 'Straight lines: the angle', 'How far the wind is off the runway'), item(c('a3', 'The curves', 0), 'Curves: the wind speed', 'In knots'), item(c('a4', 'Along the bottom', 0), 'Bottom: the crosswind'), item(c('a4', 'Up the left', 0), 'Left side: the headwind')])]),
           [a1, a2, a3, a4])

    b1 = v.line('b1', 'Now our wind: 20 knots, 30 degrees off. Step one. Find the line for 30 degrees, and follow it out from the corner. Step two. Stop at the curve for 20 knots, and make a dot.', 'fig-36', 'phak-11-25')
    b2 = v.line('b2', 'Step three. From the dot, go straight down. The crosswind is 10 knots. Step four. From the dot, go straight left. The headwind is about 17 knots.', 'fig-36', 'phak-11-25')
    v.shot('TEACH', 'Line, curve, down, left', 'The graph: the 30 degree line grows from the corner to the 20 knot curve, a dot, then a line down to the crosswind and a line left to the headwind; the four steps are listed',
           'wbf', wb(**open_sky(), cards=[chart(ways=[{'t': [0, None], 'kt': 20, 'ang': 30, 'lit': c('b1', 'Find the line', 0), 'ray': c('b1', 'and follow it', 0), 'arc': c('b1', 'Stop at the curve', 0), 'dot': c('b1', 'make a dot.', -0.5), 'down': c('b2', 'go straight down.', -0.9), 'nDown': c('b2', '10 knots.', -0.8), 'left': c('b2', 'go straight left.', -0.9), 'nLeft': c('b2', '17 knots.', -0.9)}]),
                                          card('checks', SIDE, c('b1', 'Step one.', -0.2), fs=43, title='20 knots, 30 degrees off', items=[
                                              {'t': c('b1', 'Step one.', 0), 'name': '1. The line for the angle', 'vt': c('b1', 'and follow it', 0.8), 'ok': True}, {'t': c('b1', 'Step two.', 0), 'name': '2. The curve for the wind', 'vt': c('b1', 'make a dot.', 0), 'ok': True},
                                              {'t': c('b2', 'Step three.', 0), 'name': '3. Straight down', 'val': 'Crosswind 10 kt', 'valt': c('b2', '10 knots.', -0.8), 'vt': c('b2', '10 knots.', -0.4), 'ok': True}, {'t': c('b2', 'Step four.', 0), 'name': '4. Straight left', 'val': 'Headwind 17 kt', 'valt': c('b2', '17 knots.', -0.9), 'vt': c('b2', '17 knots.', -0.4), 'ok': True}])]),
           [b1, b2])

    c1 = v.line('c1', 'One more, from the FAA\'s handbook. You use runway %s. The wind is from %s, at 25 knots. First, the angle. Runway %s points to 170 degrees. 170 minus 140 is 30 degrees.' % (rw(17), say3(140), rw(17)), 'phak-11-25', 'phak-14-5')
    c2 = v.line('c2', 'There is no curve for 25 knots. So stop halfway between 20 and 30. Down: 13 knots of crosswind. Left: 22 knots of headwind.', 'phak-11-25', 'fig-36')
    v.shot('TEACH', 'Runway 17, wind 140 at 25', 'Left: the runway and the wind from above, north up, with the angle between them; right: the graph with the dot halfway between two curves',
           'wbf', wb(**open_sky(), cards=[card('rose', [50, 170, 750], 0.0, rwys=[{'hdg': 170, 'name': '17'}], plane=0, wind={'from': 140, 'kt': 25, 't': c('c1', 'The wind is from', 0)}, line={'t': c('c1', 'points to 170', -0.6), 'text': '170', 'da': 17, 'dr': 48, 'nt': c('c1', 'points to 170', -0.2)}, arc=[{'t': [c('c1', '170 minus', 0), None], 'r': 218, 'text': '30°', 'nt': c('c1', 'is 30 degrees.', -0.8), 'tr': 190}]),
                                          chart([850, 96, 1010], ways=[{'t': [0, None], 'kt': 25, 'ang': 30, 'lit': c('c2', 'There is no', 0), 'ray': c('c2', 'There is no', 0.2), 'arc': c('c2', 'So stop halfway', 0), 'dot': c('c2', 'So stop halfway', 0.5), 'down': c('c2', 'Down:', -0.2), 'nDown': c('c2', '13 knots', -0.7), 'left': c('c2', 'Left:', -0.2), 'nLeft': c('c2', '22 knots', -0.8), 'tDown': '13', 'tLeft': '22'}])]),
           [c1, c2])

    d1 = v.line('d1', 'Then ask if the answer makes sense. A wind near your nose gives you more headwind. A wind near the side gives you more crosswind. If yours is the other way around, you read the wrong edge.', 'phak-11-25')
    v.shot('TEACH', 'Does it make sense?', '3D from above the runway: first a wind close to the nose, then a wind close to the side, each split into its two parts',
           'wbf', wb(wind=SOCK, scene=topview(), vec=[x for a, t in ((20, [c('d1', 'A wind near your nose', 0), c('d1', 'A wind near the side', -0.1)]), (70, [c('d1', 'A wind near the side', 0), '@end'])) for x in (
               {'t': t, 'a': W(23, a), 'b': W(1.5, a), 'kind': 'ink', 'w': 20, 'text': 'Wind', 'lab': 'big', 'dx': 130 if a < 45 else 20, 'dy': -20 if a < 45 else -78},
               {'t': t, 'a': [round(P0[0] - 23 * math.cos(math.radians(a)), 2), P0[1], 0], 'b': [P0[0] - (1.5 if a < 45 else 0.6), P0[1], 0], 'kind': 'blue', 'w': 20, 'text': 'Headwind', 'lab': 'big', 'dx': -190, 'dy': -10},
               {'t': t, 'a': [P0[0], P0[1], round(-23 * math.sin(math.radians(a)), 2)], 'b': [P0[0], P0[1], -1.0], 'kind': 'hot', 'w': 20, 'text': 'Crosswind', 'lab': 'big', 'dx': 240 if a < 45 else 60, 'dy': 76})]),
           [d1], sfx=WIND)
    v.save()


# ---------------------------------------------------------------- v3 Watch it done
def v3():
    v = V6(F + '/v3', 'wb-6-v3', 6, 3, 'Watch it done', 'Your limit, and the right runway', music=2, poster=30.0); c = v.cue
    a1 = v.line('a1', 'You can also use the chart backwards. Say your limit is 12 knots from the side. The wind is 30 degrees off the runway. How strong may it be?', 'fig-36', 'afh-9-18')
    a2 = v.line('a2', 'Now you know the bottom, and you want the curve. So start at the bottom, at 12 knots. Go straight up, until you meet the line for 30 degrees. Then read the curve at that point. It is 24 knots. With more wind than that, you are over your limit.', 'fig-36')
    v.shot('TEACH', 'Backwards: from the limit', 'The graph: a line goes up from 12 knots of crosswind to the 30 degree line; the curve there is 24 knots',
           'wbf', wb(**open_sky(), cards=[chart(ways=[{'t': [0, None], 'kt': 24, 'ang': 30, 'back': True, 'lit': c('a2', 'until you meet', 0), 'ray': c('a2', 'until you meet', 0.1), 'nDown': c('a2', 'at 12 knots.', -0.8), 'down': c('a2', 'Go straight up,', -0.3), 'dot': c('a2', 'the line for 30', 0), 'arc': c('a2', 'Then read', 0), 'nArc': c('a2', '24 knots.', -0.9), 'tDown': '12', 'tArc': '24 kt'}]),
                                          card('terms', SIDE, c('a1', 'Say your limit', -0.1), fs=46, items=[item(c('a1', 'Say your limit', 0), 'Your limit', num='12 knots from the side', tn=c('a1', '12 knots', -0.7)), item(c('a1', 'The wind is', 0), 'The angle', num='30 degrees', tn=c('a1', '30 degrees', -0.7)), item(c('a1', 'How strong', 0), 'The most wind', num='24 knots', tn=c('a2', '24 knots.', -0.9))])]),
           [a1, a2])

    b1 = v.line('b1', 'Here is another question. Which runway can you use? The wind is from %s, at 20 knots. Your limit is still 12. And there are three runways: %s, %s, and %s.' % (say3(360), rw(3), rw(9), rw(30)), 'phak-11-25')
    b2 = v.line('b2', 'Take them one by one. Runway %s points to %s. That is 30 degrees from the wind. The chart says 10 knots. That works.' % (rw(3), say3(30)), 'fig-36', 'phak-14-5')
    b3 = v.line('b3', 'Runway %s points to %s. Now the wind is 90 degrees off, straight from the side. All 20 knots are crosswind. No. Runway %s points to %s. That is 60 degrees from the wind, and about 17 knots. No again. So you take runway %s.' % (rw(9), say3(90), rw(30), say3(300), rw(3)), 'fig-36', 'phak-14-5')
    R3 = [{'hdg': 30, 'name': '3', 't': c('b1', 'three runways:', 0.2), 'tone': [{'t': c('b2', 'That works.', -0.4), 'k': 'ok'}]}, {'hdg': 90, 'name': '9', 't': c('b1', 'three runways:', 0.7), 'tone': [{'t': c('b3', 'crosswind. No.', -0.5), 'k': 'no'}]}, {'hdg': 300, 'name': '30', 't': c('b1', 'three runways:', 1.2), 'tone': [{'t': c('b3', 'No again.', -0.6), 'k': 'no'}]}]
    L1, L2, L3_, OUT = c('b2', 'Runway', 0), c('b3', 'Runway', 0), c('b3', 'No. Runway', 0), c('b3', 'So you take', 0)
    v.shot('TEACH', 'Which runway?', 'Left: three runways and the wind from above, north up; the angle of each is drawn in turn; right: the same angle on the graph, and its crosswind; the runway that works turns green',
           'wbf', wb(**open_sky(), cards=[card('rose', [50, 170, 750], 0.0, rwys=R3, len=104, plane=[{'t': [L1, L2], 'rwy': 0}, {'t': [L2, L3_], 'rwy': 1}, {'t': [L3_, OUT], 'rwy': 2}, {'t': [OUT, None], 'rwy': 0}], wind={'from': 360, 'kt': 20, 't': c('b1', 'The wind is from', 0), 'to': 122},
                                               line=[{'t': [L1, L2], 'rwy': 0}, {'t': [L2, L3_], 'rwy': 1}, {'t': [L3_, OUT], 'rwy': 2}],
                                               arc=[{'t': [c('b2', 'That is 30', 0), L2], 'rwy': 0, 'r': 218, 'text': '30°', 'tr': 190}, {'t': [c('b3', 'Now the wind', 0), L3_], 'rwy': 1, 'r': 218, 'text': '90°', 'nt': c('b3', '90 degrees off,', -0.8), 'tr': 150}, {'t': [c('b3', 'That is 60', 0), OUT], 'rwy': 2, 'r': 218, 'text': '60°', 'tr': 150}]),
                                          chart([850, 96, 1010], ways=[
                                              {'t': [c('b2', 'That is 30', 0), L2], 'kt': 20, 'ang': 30, 'ray': c('b2', 'That is 30', 0.1), 'arc': c('b2', 'The chart', 0), 'dot': c('b2', 'The chart', 0.1), 'down': c('b2', 'The chart', 0.3), 'nDown': c('b2', '10 knots.', -0.7)},
                                              {'t': [c('b3', 'Now the wind', 0), L3_], 'kt': 20, 'ang': 90, 'ray': c('b3', 'Now the wind', 0.1), 'arc': c('b3', 'All 20', 0), 'dot': c('b3', 'All 20', 0.1), 'nDown': c('b3', 'All 20', 0)},
                                              {'t': [c('b3', 'That is 60', 0), None], 'kt': 20, 'ang': 60, 'ray': c('b3', 'That is 60', 0.1), 'arc': c('b3', 'and about', -0.3), 'dot': c('b3', 'and about', -0.2), 'down': c('b3', 'and about', 0), 'nDown': c('b3', '17 knots.', -0.9)}])]),
           [b1, b2, b3])

    c1 = v.line('c1', 'On the test, you get the FAA\'s own picture. It already has red lines on it. They are only an example: 40 knots, at 30 degrees. Do not follow them. Lay your plastic sheet on top, and draw your own.', 'fig-36')
    c2 = v.line('c2', 'And if the wind is more than 90 degrees off, it comes from behind you. Then the other end of the runway faces the wind. Work it out for that end.', 'phak-11-25')
    v.shot('TEACH', 'The real picture', 'The FAA\'s own Figure 36 from the test book; a frame around the red example lines, then around the box that explains them',
           'wbf', wb(**open_sky(), cards=[card('page', [60, 30, 1200], 0.0, src=FIG36, h=990, rings=[{'t': [c('c1', 'It already has', 0), c('c1', 'an example:', -0.3)], 'r': [0.05, 0.24, 0.36, 0.69]}, {'t': [c('c1', 'an example:', -0.2), c('c1', 'Do not follow', 0)], 'r': [0.6, 0.215, 0.32, 0.2]}]),
                                          card('terms', [1330, 150, 540], c('c1', 'They are only', -0.1), fs=41, items=[item(c('c1', 'They are only', 0), 'Red lines', 'Only an example. Draw your own.'), item(c('c2', 'And if the wind', 0), 'More than 90 degrees?', 'The wind is behind you. Use the other end of the runway.')])]),
           [c1, c2])
    v.save()


# ---------------------------------------------------------------- v4 How it works
def v4():
    v = V6(F + '/v4', 'wb-6-v4', 6, 4, 'How it works', 'The cruise power table', music=3, poster=96.0); c = v.cue
    a1 = v.line('a1', 'The second chart is a table. It looks like a wall of numbers. But it answers just three questions about cruise, with the engine at 65 percent of its power. How do I set the engine? How much fuel do I burn? And how fast do I go?', 'fig-35', 'phak-11-24')
    v.shot('SCENE', 'Three questions', '3D: the Cessna in cruise over the fields; the three questions the table answers',
           'wbf', wb(train=False, scene={'load': L3['trip'], 'place': {'x': 900, 'z': -500, 'h': 420, 'hdg': 1.2}, 'fly': {'v': 55}, 'prop': 2300, 'scale': 0.6, 'cam': cam((0, (7.8, 2.6, 0.4), (-0.6, 0.9, -5.0), 47), ('@end', (8.3, 2.2, -0.4), (-0.6, 0.9, -5.3), 46))},
                     cards=[card('terms', [1040, 170, 780], c('a1', 'How do I set', -0.2), fs=50, items=[item(c('a1', 'How do I set', 0), 'How do I set the engine?'), item(c('a1', 'How much fuel', 0), 'How much fuel do I burn?'), item(c('a1', 'And how fast', 0), 'How fast do I go?')])]),
           [a1], sfx=CRUISE)

    a2 = v.line('a2', 'First, how it is built. The left column is your pressure altitude. Then the same table comes three times. One for a cold day, 20 degrees Celsius below standard. One for a standard day. And one for a hot day, 20 degrees above. In Fahrenheit, that is 36 degrees.', 'fig-35')
    v.shot('TEACH', 'One table, three days', 'The whole cruise power table, drawn like the FAA\'s: the altitude column lights up, then the cold, the standard and the hot part one after another',
           'wbf', wb(**open_sky(), cards=[card('pow', [30, 150, 1860], 0.0, fs=24.6, head=True, notes=True,
                                               hi=[{'t': [c('a2', 'The left column', 0), c('a2', 'Then the same', -0.1)], 'alt': True}, {'t': [c('a2', 'One for a cold', 0), c('a2', 'One for a standard', -0.1)], 'b': 'cold', 'head': True}, {'t': [c('a2', 'One for a standard', 0), c('a2', 'And one for', -0.1)], 'b': 'std', 'head': True}, {'t': [c('a2', 'And one for', 0), '@end'], 'b': 'hot', 'head': True}],
                                               dim=[{'t': [c('a2', 'One for a cold', 0), c('a2', 'One for a standard', 0)], 'b': ['cold']}, {'t': [c('a2', 'One for a standard', 0), c('a2', 'And one for', 0)], 'b': ['std']}, {'t': [c('a2', 'And one for', 0), None], 'b': ['hot']}])]),
           [a2])

    b1 = v.line('b1', 'Now the columns. {IOAT|I, O, A, T} is the temperature on your gauge. RPM is how fast the engine turns. Manifold pressure shows how much power you set, and you set it with the throttle. Then the fuel flow. You want gallons per hour. And last, your true airspeed, in knots and in miles per hour.', 'fig-35', 'phak-7-6', 'phak-11-24')
    BIG = [60, 120, 1130]
    v.shot('TEACH', 'What each column says', 'The hot-day part of the table, large; each column lights up as it is named, with its meaning beside it',
           'wbf', wb(**open_sky(), cards=[card('pow', BIG, 0.0, fs=39, blocks=['hot'], hi=[{'t': [c('b1', 'is the temperature', -0.9), c('b1', 'RPM is', -0.1)], 'j': [0, 1]}, {'t': [c('b1', 'RPM is', 0), c('b1', 'Manifold', -0.1)], 'j': 2}, {'t': [c('b1', 'Manifold', 0), c('b1', 'Then the fuel', -0.1)], 'j': 3}, {'t': [c('b1', 'Then the fuel', 0), c('b1', 'And last,', -0.1)], 'j': 5}, {'t': [c('b1', 'And last,', 0), '@end'], 'j': [6, 7]}]),
                                          card('terms', [1250, 130, 620], c('b1', 'is the temperature', -1.0), fs=33, items=[item(c('b1', 'is the temperature', -0.9), 'IOAT', 'The temperature on your gauge'), item(c('b1', 'RPM is', 0), 'Engine speed', 'RPM'), item(c('b1', 'Manifold', 0), 'Manifold pressure', 'Power, set with the throttle'), item(c('b1', 'Then the fuel', 0), 'Fuel flow', 'GPH: gallons per hour'), item(c('b1', 'And last,', 0), 'True airspeed', 'KTS: knots. MPH: miles per hour')])]),
           [b1])

    c1 = v.line('c1', 'An example from the FAA\'s handbook. You fly at 6,000 feet, and it is 36 degrees Fahrenheit warmer than standard. So you need the hot day. Find 6,000 on the left, and go straight across.', 'phak-11-24', 'fig-35')
    c2 = v.line('c2', '{2,450|Twenty-four fifty} RPM. Manifold pressure, 21.0 inches. Fuel, 11.5 gallons per hour. And the speed: 161 knots.', 'phak-11-24', 'fig-35')
    d1 = v.line('d1', 'And between two rows? At 6,500 feet, you are a quarter of the way to 8,000. The manifold pressure there is 20.8. A quarter of the way from 21.0 to 20.8 is still about 21.0.', 'fig-35', 'phak-11-20')
    SHOWN = c('d1', 'And between', 0)
    v.shot('TEACH', '6,000 feet, on a hot day', 'The hot-day part of the table, large: the row for 6,000 feet lights up, then each answer in it; beside it the answers; then the row for 8,000 feet for the value in between',
           'wbf', wb(**open_sky(), cards=[card('pow', BIG, 0.0, fs=39, blocks=['hot'], hi=[{'t': [c('c1', 'So you need', 0), c('c1', 'Find 6,000', -0.1)], 'b': 'hot', 'head': True}, {'t': [c('c1', 'Find 6,000', 0), c('c1', 'and go straight', -0.1)], 'i': 3, 'alt': True}, {'t': [c('c1', 'and go straight', 0), '@end'], 'i': 3}, {'t': [c('d1', 'quarter of the way to 8,000.', -0.6), '@end'], 'i': 4}],
                                               hit=[{'t': [c('c2', 'RPM.', -1.3), SHOWN], 'i': 3, 'j': 2}, {'t': [c('c2', '21.0 inches.', -1.4), '@end'], 'i': 3, 'j': 3}, {'t': [c('c2', '11.5 gallons', -1.2), SHOWN], 'i': 3, 'j': 5}, {'t': [c('c2', '161 knots.', -1.6), SHOWN], 'i': 3, 'j': 6}, {'t': [c('d1', 'there is 20.8.', -0.9), '@end'], 'i': 4, 'j': 3}]),
                                          card('calc', [1250, 130, 620], c('c1', 'You fly at', -0.1), out=SHOWN, fs=46, lines=[[[c('c1', '6,000 feet,', -0.9), '6,000 ft,'], [c('c1', '36 degrees', -0.8), '36 °F warmer']], [[c('c2', 'RPM.', -1.3), 'Engine:', 'mut'], [c('c2', 'RPM.', -1.2), '2,450 RPM', 'hot']], [[c('c2', 'Manifold pressure,', -0.6), 'Manifold:', 'mut'], [c('c2', '21.0 inches.', -1.2), '21.0 in', 'hot']], [[c('c2', 'Fuel,', -0.2), 'Fuel:', 'mut'], [c('c2', '11.5 gallons', -1.0), '11.5 gal/h', 'hot']], [[c('c2', 'And the speed:', -0.4), 'Speed:', 'mut'], [c('c2', '161 knots.', -1.4), '161 kt', 'hot']]]),
                                          card('calc', [1250, 130, 620], SHOWN, fs=46, title='Between two rows', lines=[[[c('d1', 'At 6,500', 0.2), '6,500 ft:', 'mut'], [c('d1', 'a quarter', 0), 'a quarter of the way']], [[c('d1', 'from 21.0', -0.6), '21.0'], [c('d1', 'to 20.8 is', -0.7), 'to 20.8:', None], [c('d1', 'about 21.0.', -1.1), 'about 21.0', 'res']]])]),
           [c1, c2, d1])
    v.save()


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = V6(F + '/v5', 'wb-6-v5', 6, 5, 'Mistakes and recap', 'Time, fuel, and five mistakes', music=0, poster=24.0); c = v.cue
    a1 = v.line('a1', 'What is the table good for? Planning. Say you fly 320 nautical miles, with no wind. You cruise at 10,000 feet, on a cold day. The table gives you 160 knots.', 'fig-35', 'phak-11-24')
    a2 = v.line('a2', '320 divided by 160 is 2 hours. You burn 11.5 gallons in one hour. So the cruise takes 23 gallons. The fuel for taxi, climb and your reserve comes on top. And with a wind, you divide by your ground speed instead.', 'fig-35', 'cfr-91-151')
    v.shot('TEACH', 'Time and fuel', 'The cold-day part of the table with the row for 10,000 feet; beside it the time and the fuel of the trip are worked out',
           'wbf', wb(**open_sky(), cards=[card('pow', [60, 120, 1130], 0.0, fs=39, blocks=['cold'], hi=[{'t': [c('a1', '10,000 feet,', -0.8), '@end'], 'i': 5}], hit=[{'t': [c('a1', '160 knots.', -1.3), '@end'], 'i': 5, 'j': 6}, {'t': [c('a2', '11.5 gallons', -1.0), '@end'], 'i': 5, 'j': 5}]),
                                          card('calc', [1250, 130, 620], c('a1', 'Say you fly', -0.1), fs=48, lines=[[[c('a1', '320 nautical', -1.0), 'Trip: 320 NM']], [[c('a1', '160 knots.', -1.2), 'Speed: 160 kt']], [[c('a2', '320 divided', 0), '320 ÷ 160 =', 'mut'], [c('a2', '2 hours.', -0.7), '2 hours', 'hot']], [[c('a2', 'You burn', 0), '2 × 11.5 =', 'mut'], [c('a2', '23 gallons.', -1.0), '23 gallons', 'res']]])]),
           [a1, a2])

    b1 = v.line('b1', 'Now five mistakes. One: the wrong edge. The crosswind is along the bottom. Two: the runway number. Runway %s is not 17 degrees. It is 170.' % rw(17), 'fig-36', 'phak-11-25', 'phak-14-5')
    b2 = v.line('b2', 'Three: across north. Runway %s points to %s. The wind is from %s. Do not say 350 minus 20. Count across the top: 10 degrees to north, and 20 more. That is 30 degrees.' % (rw(2), say3(20), say3(350)), 'phak-14-5')
    v.shot('TEACH', 'Three on the crosswind chart', 'Left: runway 2 and a wind from 350 from above, north up: the angle is counted across north; right: the three mistakes',
           'wbf', wb(**open_sky(), cards=[card('xw', [50, 150, 800], [0.0, c('b1', 'Two:', 0.1)], hi=[{'t': [c('b1', 'The crosswind is', 0), c('b1', 'Two:', 0.2)], 'k': 'bot'}]),
                                          card('rose', [70, 170, 730], [c('b1', 'Two:', -0.1), c('b2', 'Three:', 0.1)], rwys=[{'hdg': 170, 'name': '17'}], plane=0, line={'t': c('b1', 'It is 170.', -0.8), 'text': '170', 'da': 17, 'dr': 48, 'nt': c('b1', 'It is 170.', -0.6)}),
                                          card('rose', [70, 170, 730], c('b2', 'Three:', -0.1), rwys=[{'hdg': 20, 'name': '2'}], plane=0, line={'t': c('b2', 'points to', 0)}, wind={'from': 350, 'kt': 15, 't': c('b2', 'The wind is from', 0), 'to': 128},
                                               arc=[{'t': [c('b2', '10 degrees to north,', -0.9), None], 'a0': 350, 'a1': 360, 'r': 226}, {'t': [c('b2', 'and 20 more.', -0.6), None], 'a0': 0, 'a1': 20, 'r': 226, 'text': '30°', 'nt': c('b2', 'That is 30', 0), 'tr': 196}]),
                                          card('slips', [960, 200, 860], c('b1', 'One:', -0.2), fs=48, items=[
                                              {'t': c('b1', 'One:', 0), 'name': '1. The wrong edge', 'fix': 'The crosswind is along the bottom', 'ft': c('b1', 'The crosswind is', 0)},
                                              {'t': c('b1', 'Two:', 0), 'name': '2. The runway number', 'fix': 'Runway 17 is 170 degrees', 'ft': c('b1', 'It is 170.', -0.8)},
                                              {'t': c('b2', 'Three:', 0), 'name': '3. Across north', 'fix': '350 to 020 is 30 degrees', 'ft': c('b2', 'That is 30', 0.1)}])]),
           [b1, b2])

    c1 = v.line('c1', 'Four: miles per hour. That column has the bigger number. But for nautical miles, you need knots. Five: the wrong day. Cold, standard, or hot: choose that first, then the row. And if the day is halfway between two of them, your answer is halfway too. At 8,000 feet, that is 157 knots cold and 161 standard, so 159. Last, a hint. In the gray part, your throttle is already all the way in.', 'fig-35')
    v.shot('TEACH', 'Two on the cruise table', 'The whole table: the knots column and the miles-per-hour column, then the three days, then the gray area; the two mistakes below',
           'wbf', wb(**open_sky(), cards=[card('pow', [30, 104, 1860], 0.0, fs=24.6, head=True,
                                               hit=[{'t': [c('c1', 'you need knots.', -0.8), c('c1', 'Five:', -0.1)], 'j': 6}, {'t': [c('c1', '157 knots cold', -0.3), c('c1', 'Last, a', -0.1)], 'b': 'cold', 'i': 4, 'j': 6}, {'t': [c('c1', '161 standard,', -0.3), c('c1', 'Last, a', -0.1)], 'b': 'std', 'i': 4, 'j': 6}], hi=[{'t': [c('c1', 'At 8,000', 0), c('c1', 'Last, a', -0.1)], 'b': ['cold', 'std'], 'i': 4, 'alt': True}, {'t': [c('c1', 'That column', 0), c('c1', 'But for', 0)], 'j': 7}, {'t': [c('c1', 'Cold,', 0), c('c1', 'standard,', -0.1)], 'b': 'cold', 'head': True}, {'t': [c('c1', 'standard,', 0), c('c1', 'or hot:', -0.1)], 'b': 'std', 'head': True}, {'t': [c('c1', 'or hot:', 0), c('c1', 'And if the', -0.1)], 'b': 'hot', 'head': True},
                                                   {'t': [c('c1', 'In the gray', 0), '@end'], 'b': ['cold', 'std'], 'i': [6, 7, 8], 'alts': False}, {'t': [c('c1', 'In the gray', 0), '@end'], 'b': 'hot', 'i': [5, 6, 7, 8], 'alts': False}]),
                                          card('slips', [30, 800, 1860], c('c1', 'Four:', -0.2), fs=42, cols=2, items=[
                                              {'t': c('c1', 'Four:', 0), 'name': '4. Miles per hour', 'fix': 'For nautical miles you need knots', 'ft': c('c1', 'But for', 0)}, {'t': c('c1', 'Five:', 0), 'name': '5. The wrong day', 'fix': 'Cold, standard or hot first, then the row', 'ft': c('c1', 'Cold,', 0)}])]),
           [c1])

    d1 = v.line('d1', 'So, the crosswind chart: the angle, the curve, down, and left. The cruise table: the day, the altitude, and across. Now open Study. Work both charts there yourself, with new numbers every time.', 'fig-36', 'fig-35')
    v.shot('TEACH', 'Both charts', 'Board: the way through each chart, then on to Study',
           'wboard', board('Two charts, two ways through', [
               item(c('d1', 'the crosswind chart:', -0.6), 'Crosswind chart', 'The angle, the curve, down, and left', big='1'), item(c('d1', 'The cruise table:', -0.1), 'Cruise table', 'The day, the altitude, and across', big='2'), item(c('d1', 'Now open Study.', -0.1), 'Next: Study', 'The FAA\'s two charts, with new numbers every time', big='▶')], cols=2, flat='sec'),
           [d1])
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
