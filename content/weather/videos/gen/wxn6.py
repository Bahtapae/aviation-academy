"""Section 6 (Weather) videos, module 6: pressure, wind and the big weather maps (5 videos, Dec 26 2026). Writes 06-pressure/v1..v5/video.json.
Facts: AWH FAA-H-8083-28B (2026) 8.2 to 8.4 (pressure, altimetry), 10.3 to 10.5 (forces, wind aloft and near the ground), 12.4.2 (highs sink,
lows rise), 25.2 (surface analysis, station plots), 27.9.1 (low-level significant weather), 27.10 (short-range prog charts), 3.3.1.1 (the standard
briefing); PHAK FAA-H-8083-25C, chapter 8 (altimeter errors). The maps are the ones of the lesson (walkaround/src/wx/pmap.js), computed: the
wind arrows come out of the same pressure as the lines."""
import sys
from wxn import *
from wxn3 import PARKED
F = '06-pressure'
MX, MY, MW = 110, 26, 1700                                       # where the map stands on the screen
MH = MW * 234 / 380
def M(x, y): return [round(MX + x / 1200 * MW), round(MY + (740 - y) / 740 * MH)]
def bigmap(day='pair', **kw): return {'type': 'bigmap', 't': -1, 'bare': True, 'box': [MX, MY, MW], 'day': day, **kw}
def mapshot(card, words=None, **kw): return flat('sky', cards=[card], words=words or [], **kw)
PLAIN = {'kind': 'field', 'airport': True, 'seed': 5, 'hill': False, 'landmarks': lms()[:2]}
BARE = {'kind': 'field', 'airport': True, 'seed': 5, 'hill': False, 'landmarks': []}
WIDE = {'pos': [0, 3.2, 21], 'at': [0, 2.9, 0], 'fov': 27}
HI, LO = '#2F7FE0', '#F2542D'
def slab(x0, x1, y0, y1, color, o, t, to=None, z=(2.3, -7)):
    d = {'pts': [[x0, y1], [x1, y1], [x1, y0], [x0, y0]], 'top': 2, 'z': list(z), 'color': color, 'o': o, 't': t}
    if to: d['to'] = to
    return d
def dome(cx, w, h, color, o, t): return {'pts': [[round(cx + w * k / 6, 2), round(h * (1 - (k / 6) ** 2) + .25, 2)] for k in range(-6, 7)] + [[cx + w, 0], [cx - w, 0]], 'top': 13, 'z': [2.3, -7], 'color': color, 'o': o, 't': t}
def fair(t=0, o=1): return [{'id': 'cu5', 'x': -7.0, 'y': 3.2, 'z': -2, 'w': 1.6, 'o': o}]


def v1():
    v = WX(F + '/v1', 'wx-6-v1', 6, 1, 'Why it matters', 'Why the wind blows', music=0, poster=62); S, E = v.S, v.E
    a1 = v.line('a1', 'Air feels like nothing. But there are miles of it above you, and all of it has weight. That weight presses on the ground, on the airplane, and on you. We call it air pressure. At sea level it is almost 15 pounds on every square inch.', 'awh-8-2', 'awh-8-4')
    v.sh('SCENE', 'Air has weight', '3D from the side: the airport under a see-through column of air that reaches out of the picture; arrows press down on the ground',
         scene(land=PLAIN, cam=WIDE, mood='day', clouds=[{'id': 'cu2', 'x': -7, 'y': 3.6, 'z': -4, 'w': 3}, {'id': 'cu3', 'x': 7.5, 'y': 3.4, 'z': -4, 'w': 3}],
               mass=[slab(-1.7, 1.7, 0, 9, HI, .30, S('a1', 'there are miles'))],
               flow=[flow([(x, 5.6, 1.4), (x, 3.0, 1.4), (x, .35, 1.4)], t=[S('a1', 'That weight'), '@end'], n=6, sp=2.6, w=13, len=1.2, wob=.03, color=HI) for x in (-1.1, 0, 1.1)],
               words=[word([S('a1', 'miles of it'), S('a1', 'That weight')], 'Miles of air', (1.7, 4.6, 1), dx=300, dy=-30, kind='big'), word([S('a1', 'air pressure'), '@end'], 'Air pressure', (1.7, 1.6, 1), dx=320, dy=-60, kind='big hot'), word([S('a1', 'almost 15 pounds', -.1), '@end'], 'Almost 15 pounds<br>on every square inch', (-1.7, 1.6, 1), dx=-380, dy=-60, kind='big')]), [a1], sfx=QUIET)
    b1 = v.line('b1', 'Climb, and less air is left above you. So the pressure goes down, by about 1 inch of mercury for every 1,000 feet.', 'awh-8-4', 'phak-8-4')
    b2 = v.line('b2', 'Your altimeter is built on exactly that. It measures the pressure, and shows it to you as a height.', 'awh-8-11')
    v.sh('TEACH', 'Climb, and it falls', '3D from the side: the Cessna climbs beside a scale of heights; the number for the pressure falls with every thousand feet',
         scene(land=PLAIN, cam={'pos': [0, 2.3, 17], 'at': [0, 2.35, 0], 'fov': 27}, mood='day', clouds=[{'id': 'cu2', 'x': 6.6, 'y': 4.4, 'z': -5, 'w': 3}],
               planes=[plane((0, (-2.8, .25, .6), {'yaw': 0, 'pitch': 6}), (S('b2', 'It measures'), (2.6, 3.0, .6), {'yaw': 0, 'pitch': 6}), ('@end', (3.4, 3.05, .6), {'yaw': 0, 'pitch': 0}), k=2.6)],
               marks=[ruler(.4, top=4, x=-5.6), *[level([S('b1', 'So the pressure', .5 * k), '@end'], k, x0=-5.6, x1=5.6) for k in (0, 1, 2, 3)]],
               words=[*[word([S('b1', 'about 1 inch', .5 * k), '@end'], t, (5.6, k, .6), dx=0, dy=-34, line=False) for k, t in ((0, '29.92 inches'), (1, '28.92'), (2, '27.92'), (3, '26.92'))],
                      word([S('b2', 'Your altimeter'), '@end'], 'Pressure in, height out', xy=[960, 110], kind='big hot')]), [b1, b2], sfx=CRUISE)
    c1 = v.line('c1', 'The pressure is not the same everywhere. Where it is higher than all around, that is a high. Where it is lower, that is a low.', 'awh-25-7')
    c2 = v.line('c2', 'And air always gets pushed from the high to the low. That moving air is the wind.', 'awh-10-2')
    v.sh('TEACH', 'High and low', '3D from the side: a tall blue dome of heavy air on the left, a small red one on the right; streams of air run over the fields from left to right',
         scene(land=PLAIN, cam=WIDE, mood='day', mass=[dome(-4.9, 3.4, 4.4, HI, .42, S('c1', 'Where it is higher', -.2)), dome(4.9, 3.4, 1.5, LO, .42, S('c1', 'Where it is lower', -.2))],
               flow=[flow([(-3.4, y, z), (0, y * .9, z), (3.6, y * .8, z)], t=[S('c2', 'air always'), '@end'], n=8, sp=3.6, w=13, len=1.5, wob=.1, color='#1D6FD0') for y, z in ((.5, 1.8), (1.1, 1.2), (.8, .3))],
               socks=[sock((.1, 0, 1.9), .9, frm=270, kt=3, to=[{'t': [S('c2', 'air always', .4), S('c2', 'from the high', .8)], 'from': 270, 'kt': 22}])],
               words=[word([S('c1', 'that is a high'), '@end'], 'High', (-4.9, 4.9, 0), dy=-30, line=False, kind='big'), word([S('c1', 'that is a low'), '@end'], 'Low', (4.9, 2.1, 0), dy=-30, line=False, kind='big no'), word([S('c2', 'That moving'), '@end'], 'Wind', (0, 1.7, 1.2), dy=-60, line=False, kind='big hot')]), [c1, c2], sfx=GUSTY)
    d1 = v.line('d1', 'On a weather map you see it from above. Each of these lines joins places that have the same pressure. It is called an isobar. Follow one of them with your finger, and the pressure stays the same, all the way.', 'awh-25-7')
    d2 = v.line('d2', 'Look here: the lines are close together. The pressure changes fast, like on a steep hill. So the push is strong, and the wind is strong.', 'awh-10-2')
    d3 = v.line('d3', 'And here they are far apart. The hill is almost flat, and the wind is light. So if you want to know where the wind is strong today, look for the lines that are close together.', 'awh-10-2')
    p, q = M(760, 410), M(120, 120)
    v.sh('TEACH', 'Lines on the map', 'A weather map with a high, a low and the lines of equal pressure; first the place with close lines is marked, then one with wide lines; wind arrows appear',
         mapshot(bigmap(at={'iso': .1, 'wind': S('d2', 'So the push')}, mode=[[0, 'pgf']], lit=[{'t': [S('d1', 'Each of these'), S('d2')], 'id': 'iso'}]),
                 marks=[mk('ring', [S('d2', 'Look here'), S('d3')], xy=p, r=150), mk('ring', [S('d3', 'And here'), '@end'], xy=q, r=150)],
                 words=[word([S('d1', 'an isobar'), S('d2')], 'Isobar: the same pressure', xy=[960, 990], kind='big hot'), word([S('d2', 'the lines are close'), S('d3')], 'Close lines: strong wind', xy=[960, 990], kind='big hot'), word([S('d3', 'they are far'), '@end'], 'Wide lines: light wind', xy=[960, 990], kind='big')]), [d1, d2, d3], sfx=QUIET)
    e1 = v.line('e1', 'So: air has weight. It gets pushed from high to low. And the closer the lines, the stronger the wind. But the wind does not go straight across. It turns. Why? That is the next video.')
    v.sh('LIST', 'Remember', 'A board with the three things to remember', board('Why the wind blows', [item(S('e1', 'air has weight'), 'Air has weight', big='1'), item(S('e1', 'It gets pushed'), 'From high to low', big='2'), item(S('e1', 'the closer the lines'), 'Close lines, strong wind', big='3')], cols=3), [e1], demo='wboard')
    v.save()


def v2():
    v = WX(F + '/v2', 'wx-6-v2', 6, 2, 'How it works', 'Three things make the wind', music=1, poster=34); S, E = v.S, v.E
    a1 = v.line('a1', 'Here is a high, and here is a low. If the pressure were alone, the air would go straight from one to the other, across the lines. These arrows show it.', 'awh-10-2')
    v.sh('TEACH', 'One: the pressure', 'A weather map; arrows point straight across the lines from the high to the low',
         mapshot(bigmap(at={'iso': .1, 'wind': S('a1', 'If the pressure')}, mode=[[0, 'pgf']], lit=[{'t': [S('a1', 'Here is a high'), S('a1', 'and here')], 'id': 'H'}, {'t': [S('a1', 'here is a low'), S('a1', 'If the')], 'id': 'L'}]),
                 words=[word([S('a1', 'straight'), '@end'], '1. The pressure pushes', xy=[960, 990], kind='big hot')]), [a1], sfx=QUIET)
    b1 = v.line('b1', 'But the earth turns under the air. North of the equator, that bends everything that moves to the right. So high up, the wind bends until it blows along the lines, not across them.', 'awh-10-3', 'awh-10-6')
    v.sh('TEACH', 'Two: the turning earth', 'The same map; the arrows turn to the right until they run along the lines',
         mapshot(bigmap(at={'iso': -1, 'wind': -1}, mode=[[0, 'pgf'], [S('b1', 'to the right'), 'aloft']]),
                 words=[word([S('b1', 'to the right'), S('b1', 'So high up')], '2. The earth turns: bend right', xy=[960, 990], kind='big hot'), word([S('b1', 'So high up'), '@end'], 'High up: along the lines', xy=[960, 990], kind='big hot')]), [b1], sfx=QUIET)
    c1 = v.line('c1', 'Near the ground there are hills, trees and houses. They slow the wind down. A slower wind bends less. So down here it crosses the lines at an angle, toward the low. That is why the wind at the airport is not the wind up high.', 'awh-10-5', 'awh-10-7')
    m = S('c1', 'A slower wind')
    v.sh('TEACH', 'Three: the ground', '3D from the side first: wind slows down over trees and houses; then the map: the arrows cross the lines at an angle',
         scene(land=FIELD, cam={'pos': [0, 1.2, 13], 'at': [0, 1.35, 0], 'fov': 27}, mood='day', clouds=[{'id': 'cu3', 'x': 5, 'y': 3.4, 'z': -8, 'w': 4}],
               flow=[*[flow([(-6, y, 1.2), (6, y, 1.2)], t=[.1, '@end'], n=9, sp=5.4, w=13, len=1.8, wob=.05, color='#1D6FD0') for y in (2.3, 1.9)], *[flow([(-6, y, 1.2), (6, y, 1.2)], t=[.1, '@end'], n=9, sp=1.8, w=13, len=.9, wob=.35, color='#2F7FD6') for y in (.35, .7)]],
               words=[word([S('c1', 'They slow'), '@end'], 'Slower near the ground', (0, .9, 1.2), dy=-70, line=False, kind='big hot')]), [c1], sfx=GUSTY, cut=None)
    c2 = v.line('c2', 'On the map it looks like this.')
    c3 = v.line('c3', 'Around a high, the wind goes clockwise, and out. Around a low, it goes counterclockwise, and in.', 'awh-12-6', 'awh-10-7')
    h, l = M(270, 390), M(930, 420)
    v.sh('TEACH', 'Around a high, around a low', 'The map with the wind near the ground: clockwise and out of the high, counterclockwise and into the low',
         mapshot(bigmap(at={'iso': -1, 'wind': -1}, mode=[[0, 'ground']], lit=[{'t': [S('c3', 'Around a high'), S('c3', 'Around a low')], 'id': 'H'}, {'t': [S('c3', 'Around a low'), '@end'], 'id': 'L'}]),
                 words=[word([S('c3', 'clockwise'), S('c3', 'Around a low')], 'High: clockwise, and out', xy=[960, 990], kind='big hot'), word([S('c3', 'counterclockwise'), '@end'], 'Low: counterclockwise, and in', xy=[960, 990], kind='big no')]), [c2, c3], sfx=QUIET)
    d1 = v.line('d1', 'This also makes the weather. Out of a high, air flows away near the ground, so more air sinks down from above. Sinking air gets warmer, and clouds dissolve. A high usually brings fair weather.', 'awh-12-6')
    v.sh('TEACH', 'A high: air sinks', '3D from the side: air sinks in the middle and runs out along the ground; the small clouds fade away',
         scene(land=PLAIN, cam=WIDE, mood='day', clouds=[{'id': i, 'x': x, 'y': 3.0, 'z': -1, 'w': w, 'to': [{'t': [S('d1', 'and clouds'), S('d1', 'A high usually')], 'o': 0}]} for i, x, w in (('cu3', -3.6, 3.4), ('cu2', .6, 3.8), ('cu4', 4.4, 3.2))],
               flow=[*[flow([(x * .5, 5.6, 1.4), (x * .55, 3.0, 1.4), (x, .8, 1.4), (x * 4, .35, 1.4)], t=[S('d1', 'Out of a high'), '@end'], n=9, sp=2.8, w=13, len=1.5, wob=.1, color=HI) for x in (-1.5, -.7, .7, 1.5)]],
               words=[word([S('d1', 'more air sinks'), '@end'], 'Air sinks', (0, 4.5, 1.4), dx=330, dy=-20, kind='big'), word([S('d1', 'fair weather'), '@end'], 'High: fair weather', xy=[960, 990], kind='big hot')]), [d1], sfx=WIND)
    d2 = v.line('d2', 'Into a low, air flows from all sides. It can only go up. It cools, and you get cloud and rain. That is why a low usually brings bad weather.', 'awh-12-6')
    v.sh('TEACH', 'A low: air rises', '3D from the side: air streams in along the ground from both sides and climbs in the middle; a big cloud grows and it rains',
         scene(land=PLAIN, cam=WIDE, mood='day', moods=[{'t': [S('d2', 'It cools'), '@end'], 'to': 'dull'}], clouds=[{'id': i, 'x': x, 'y': y, 'z': z, 'w': 1.6, 'o': 0, 'shade': .2, 'to': [{'t': [S('d2', 'It can only', .5), S('d2', 'and you get')], 'o': 1, 'w': w}]} for i, x, y, z, w in (('cu6', 0, 2.5, .2, 8.0), ('cu4', -3.0, 2.6, -2, 6.0), ('cu2', 3.4, 2.6, -2, 6.0))],
               rain=[{'x': 0, 'w': 5.4, 'y0': 0, 'y1': 2.7, 'z': 1.0, 't': S('d2', 'cloud and rain', -.2), 'k': .9, 'slant': .08}],
               flow=[flow([(x * 6, .35, 1.4), (x * 2, .5, 1.4), (x * .7, 1.8, 1.4), (x * .5, 4.6, 1.4)], t=[.1, '@end'], n=9, sp=3.2, w=13, len=1.5, wob=.1, color='warm') for x in (-1.1, -.7, .7, 1.1)],
               words=[word([S('d2', 'It can only'), '@end'], 'Air rises', (0, 3.2, 1.6), dx=520, dy=-40, kind='big hot'), word([S('d2', 'cloud and rain'), '@end'], 'Low: cloud and rain', xy=[960, 990], kind='big no')]), [d2], sfx=GUSTY)
    e1 = v.line('e1', 'Now you. The star is your airport. The high is west of it, the low is east. Which way does the wind blow on the ground? Think about it.', 'awh-10-7')
    e2 = v.line('e2', 'Clockwise around the high, counterclockwise around the low: both push it south. And the ground lets it slip toward the low. So it comes from the north-west.', 'awh-10-7', 'awh-12-6', gap=2.6)
    k = M(640, 330)
    v.sh('CHECK', 'Your airport', 'The map without arrows and the airport as a star; then the arrows appear and the wind at the airport comes from the north-west',
         mapshot(bigmap(at={'iso': .1, 'apt': S('e1', 'The star'), 'wind': S('e2', 'both push')}, mode=[[0, 'ground']], lit=[{'t': [S('e1', 'The star'), S('e1', 'The high')], 'id': 'KXYZ'}]),
                 marks=[mk('ring', [S('e2', 'So it comes'), '@end'], xy=k, r=130)], words=[word([S('e1', 'Which way'), S('e2')], 'Where from?', xy=[960, 990], kind='big hot'), word([S('e2', 'the north-west'), '@end'], 'From the north-west', xy=[960, 990], kind='big ok')]), [e1, e2], sfx=QUIET)
    v.save()


def v3():
    v = WX(F + '/v3', 'wx-6-v3', 6, 3, 'How to', 'From a high to a low, look out below', music=2, poster=58); S, E = v.S, v.E
    SIDEV = {'pos': [0, 2.5, 19], 'at': [0, 2.45, 0], 'fov': 27}
    HILLY = {'file': 'ridge', 'seed': 5, 'back': -60}
    a1 = v.line('a1', 'You hold your altitude perfectly. The altimeter shows 3,500 feet, the whole way. And still you fly lower and lower. How can that be?', 'awh-8-12', 'phak-8-4')
    v.sh('SCENE', 'Perfect, and too low', '3D from the side: the Cessna flies from left to right and sinks slowly, although the number on the altimeter stays the same',
         scene(land=PLAIN, cam=SIDEV, mood='day', clouds=[{'id': 'cu2', 'x': -6, 'y': 4.6, 'z': -6, 'w': 3.4}, {'id': 'cu3', 'x': 6, 'y': 4.4, 'z': -6, 'w': 3}],
               planes=[plane((0, (-4.6, 3.5, .8), {'yaw': 0}), ('@end', (4.4, 2.35, .8), {'yaw': 0, 'pitch': -1}), k=2.8)], marks=[level([.6, '@end'], 3.5, x0=-5.6, x1=5.6)],
               words=[word([S('a1', '3,500'), '@end'], 'Altimeter', xy=[400, 130], num='3,500 ft', kind='big'), word([S('a1', 'lower and'), '@end'], 'Lower and lower', (2.6, 2.75, .8), dy=150, line=False, kind='big no')]), [a1], sfx=CRUISE)
    b1 = v.line('b1', 'The altimeter does not see the ground. It only feels the air pressure. And you told it, on the ground, what the pressure at sea level was. Today: 30.20. That number is the altimeter setting.', 'awh-8-11', 'phak-8-4')
    b2 = v.line('b2', 'Think of the air as layers. Each layer has one pressure. At 3,500 feet you sit on one of them. The altimeter says: same layer, same height.', 'awh-8-12')
    tilt = lambda y, t, tilted=0: {'pts': [[-22, y + .06 + tilted], [22, y + .06 - tilted], [22, y - .06 - tilted], [-22, y - .06 + tilted]], 'top': 2, 'z': [2.2, -7], 'color': HI, 'o': .55, 't': t}
    v.sh('TEACH', 'Layers of air', '3D from the side: thin blue layers of equal pressure lie flat over the land; the Cessna flies along one of them',
         scene(land=PLAIN, cam=SIDEV, mood='day', mass=[tilt(y, S('b2', 'Think of', .25 * i)) for i, y in enumerate((1.0, 1.85, 2.65, 3.4, 4.2))], planes=[plane((0, (-2.6, 3.5, .8), {'yaw': 0}), ('@end', (2.2, 3.5, .8), {'yaw': 0}), k=2.8)],
               words=[word([S('b1', '30.20'), S('b2')], 'Set', xy=[400, 130], num='30.20', kind='big hot'), word([S('b2', 'one of them'), '@end'], 'Same layer', (3.4, 3.45, .8), dy=-90, line=False, kind='big')]), [b1, b2], sfx=CRUISE)
    c1 = v.line('c1', 'But you fly toward a low. There, the pressure is less, so every layer lies lower. You stay on your layer. And your layer goes down, toward the hills.', 'awh-8-12', 'phak-8-4')
    v.sh('TEACH', 'The layers go down', '3D from the side: the same layers slope down to the right; the Cessna follows one of them, down toward a ridge',
         scene(land=HILLY, cam={'pos': [-1.5, 2.9, 20], 'at': [-1.5, 2.75, 0], 'fov': 27}, mood='day', mass=[tilt(y - .15, .1, 2.4 * .9) for y in (2.2, 3.05, 3.85, 4.7)],
               planes=[plane((0, (-9.0, 4.65, 1.6), {'yaw': 0, 'pitch': -2}), ('@end', (-2.4, 4.0, 1.6), {'yaw': 0, 'pitch': -2}), k=2.8)],
               words=[word([S('c1', 'There, the pressure'), '@end'], 'Low pressure this way', xy=[1500, 130], kind='big no'), word([S('c1', 'your layer goes'), '@end'], 'Your layer goes down', (-5.5, 4.4, 1.6), dy=-150, line=False, kind='big hot')]), [c1], sfx=CRUISE)
    d1 = v.line('d1', 'How much? 1 inch is about 1,000 feet. You set 30.20. At the airport ahead it is 29.60. That is 0.6 inches less, so you are about 600 feet lower than the altimeter says.', 'phak-8-4', 'awh-8-12')
    v.sh('TEACH', 'Do the numbers', 'Big words, one after another: you set 30.20, there it is 29.60, the difference is 0.6 inches, that is 600 feet lower',
         board('How much lower?', [item(S('d1', 'You set'), 'You set', num='30.20', nt=S('d1', '30.20')), item(S('d1', 'At the airport'), 'There it is', num='29.60', nt=S('d1', '29.60')), item(S('d1', 'That is 0.6'), 'The difference', num='0.6 inches', nt=S('d1', '0.6')), item(S('d1', 'so you are'), 'You are lower by', num='600 ft', nt=S('d1', '600'))], cols=2), [d1], demo='wboard')
    e1 = v.line('e1', 'Pilots have a saying for it: from a high to a low, look out below. Cold air does the same: from hot to cold, look out below.', 'phak-8-4', 'awh-8-12')
    v.sh('TEACH', 'Look out below', '3D: the Cessna passes close over the top of a ridge',
         scene(land=HILLY, cam={'pos': [3.2, 3.7, 13], 'at': [-.6, 3.1, 0], 'fov': 30}, mood='day', clouds=[{'id': 'cu3', 'x': -6, 'y': 4.9, 'z': -7, 'w': 3.4}], planes=[plane((0, (-5.0, 3.95, 1.4), {'yaw': 0}), ('@end', (2.2, 3.55, 1.4), {'yaw': 0}), k=2.6)],
               words=[word([S('e1', 'from a high'), S('e1', 'Cold air')], 'From a high to a low, look out below', xy=[960, 990], kind='big hot'), word([S('e1', 'from hot'), '@end'], 'From hot to cold, look out below', xy=[960, 990], kind='big hot')]), [e1], sfx=GUSTY)
    f1 = v.line('f1', 'The cure is easy. On the way, ask again and again for the altimeter setting of an airport near you, and turn the knob to it. You hear it in the weather report of the airport, or from a controller. Then the layers count from the right place, and 3,500 feet is really 3,500 feet.', 'awh-8-11', 'cfr-91-121')
    v.sh('TEACH', 'Set it again', '3D from the side: with the new setting the Cessna climbs back to its real height',
         scene(land=PLAIN, cam=SIDEV, mood='day', clouds=[{'id': 'cu2', 'x': -6, 'y': 4.6, 'z': -6, 'w': 3.4}], marks=[level([.2, '@end'], 3.5, x0=-5.6, x1=5.6)],
               planes=[plane((0, (-4.2, 2.9, .8), {'yaw': 0}), (S('f1', 'and turn the knob'), (-.6, 2.9, .8), {'yaw': 0}), (S('f1', 'and 3,500'), (2.0, 3.5, .8), {'yaw': 0, 'pitch': 3}), ('@end', (3.6, 3.5, .8), {'yaw': 0}), k=2.8)],
               words=[word([S('f1', 'ask again'), S('f1', 'Then the')], 'Get the new setting', xy=[960, 130], kind='big hot'), word([S('f1', 'really'), '@end'], 'Really', xy=[400, 130], num='3,500 ft', kind='big ok')]), [f1], sfx=CRUISE)
    v.save()


def v4():
    v = WX(F + '/v4', 'wx-6-v4', 6, 4, 'Example', 'Read the big weather map', music=3, poster=30); S, E = v.S, v.E
    a1 = v.line('a1', 'Before you look at one airport, look at the whole country. This map is called the surface analysis. It shows the weather at the ground at one moment that has already passed. So first, read the time that is printed on it.', 'awh-25-1', 'awh-25-7')
    v.sh('SCENE', 'Surface analysis', 'A large weather map: lines of equal pressure, a low, a high, a blue and a red front, and the airport as a star',
         mapshot(bigmap('low', at={'iso': .1, 'fronts': .6, 'apt': 1.0}), words=[word([S('a1', 'the surface analysis'), S('a1', 'It shows')], 'Surface analysis', xy=[960, 990], kind='big hot'), word([S('a1', 'already passed'), '@end'], 'What was', xy=[960, 990], kind='big')]), [a1], sfx=QUIET)
    b1 = v.line('b1', 'Read it in this order. First the low: the bad weather turns around it.', 'awh-25-7')
    b2 = v.line('b2', 'Then the fronts. Blue line with triangles: a cold front. Cold air pushes in behind it. The triangles point the way it moves.', 'awh-25-9')
    b3 = v.line('b3', 'Red line with half circles: a warm front. Warm air follows behind it. The half circles point the way it moves.', 'awh-25-9')
    b4 = v.line('b4', 'And last, yourself. Your airport is in the warm air, ahead of the cold front. So the cold front is coming to you.', 'awh-11-6', 'awh-25-9')
    v.sh('TEACH', 'In this order', 'The same map; the low, the cold front, the warm front and the airport light up one after another',
         mapshot(bigmap('low', at={'iso': -1, 'fronts': -1, 'apt': -1}, lit=[{'t': [S('b1', 'First'), S('b2')], 'id': 'L'}, {'t': [S('b2', 'Blue line'), S('b3')], 'id': 'cold'}, {'t': [S('b3', 'Red line'), S('b4')], 'id': 'warm'}, {'t': [S('b4', 'And last'), '@end'], 'id': 'KXYZ'}]),
                 marks=[mk('ring', [S('b1', 'First'), S('b2')], xy=M(330, 500), r=140), mk('ring', [S('b4', 'Your airport'), '@end'], xy=M(640, 330), r=120)],
                 words=[word([S('b1', 'the low'), S('b2')], '1. The low', xy=[960, 990], kind='big no'), word([S('b2', 'a cold front'), S('b3')], '2. Cold front', xy=[960, 990], kind='big'), word([S('b3', 'a warm front'), S('b4')], '3. Warm front', xy=[960, 990], kind='big hot'), word([S('b4', 'yourself'), '@end'], '4. You', xy=[960, 990], kind='big ok')]), [b1, b2, b3, b4], sfx=QUIET)
    c1 = v.line('c1', 'What comes next? For that there are other maps, the prog charts. Prog is short for prognostic: a forecast. Each one shows a single moment in the future. Green means that rain can fall at that moment.', 'awh-27-48', 'awh-27-49')
    c2 = v.line('c2', '12 hours later: the front stands right at your airport, and the rain with it. A bad time to fly.', 'awh-27-48')
    c3 = v.line('c3', '24 hours later: the front has gone by. The rain is in the east, and a high comes in from the west. That is your time. If you wait one day, you get a much better flight.', 'awh-27-48', 'awh-12-6')
    v.sh('TEACH', 'Prog charts', 'The map moves on: the low and its fronts travel east, a green band of rain crosses the airport and leaves it',
         mapshot(bigmap('low', at={'iso': -1, 'fronts': -1, 'apt': -1, 'rain': S('c1', 'Green means')}, hrs=[[0, 0], [S('c2', 'the front'), 12, 2.6], [S('c3', 'the front'), 24, 2.6]]),
                 words=[word([S('c1', 'a forecast'), S('c1', 'Green means')], 'Prog chart: a forecast', xy=[960, 990], kind='big hot'), word([S('c1', 'Green means'), S('c2')], 'Green: rain', xy=[960, 990], kind='big ok'), word([S('c2', '12 hours'), S('c3')], 'In', xy=[960, 990], num='12 hours', kind='big no'), word([S('c3', '24 hours'), '@end'], 'In', xy=[960, 990], num='24 hours', kind='big ok')]), [c1, c2, c3], sfx=QUIET)
    d1 = v.line('d1', 'One mistake you can avoid: a prog chart is a photo, not a film. It is true for one moment. For the hours in between, and for one airport, you read the T A F. The map tells you why the weather comes. The T A F tells you when it reaches your airport.', 'awh-27-48', 'awh-27-4')
    v.sh('MISTAKE', 'A photo, not a film', 'A board with two lines: the prog chart shows one moment for the whole country, the TAF shows every hour for one airport',
         board('Which one do you need?', [item(S('d1', 'a prog chart'), 'Prog chart', 'the whole country, one moment'), item(S('d1', 'you read the'), 'TAF', 'one airport, hour by hour')], cols=2), [d1], demo='wboard')
    v.save()


def v5():
    v = WX(F + '/v5', 'wx-6-v5', 6, 5, 'Try it', 'One town, one trouble map, one briefing', music=4, poster=20); S, E = v.S, v.E
    WN = {'west': [360, 20], 'mid': [190, 20], 'east': [180, 15]}
    a1 = v.line('a1', 'On the big map every town has a small drawing. It is a whole weather report. Here is one, large.', 'awh-25-12')
    a2 = v.line('a2', 'Upper left, the temperature. Lower left, the dewpoint. On this map both are in Fahrenheit.', 'awh-25-12')
    a3 = v.line('a3', 'The circle is the sky. Half filled: half of the sky is covered. All black: overcast.', 'awh-25-15')
    a4 = v.line('a4', 'The line points to where the wind comes from: here, from the south. A long feather is 10 knots, a short one is 5. 2 long ones: 20 knots.', 'awh-25-13')
    from_mid = [520 * 380 / 1200 - 38, (740 - 250) * 380 / 1200 - 18, 76]
    v.sh('TEACH', 'One town', 'The map closes in on one town: temperature 72, dewpoint 61, a half filled circle, a wind line with two feathers',
         mapshot(bigmap('low', at={'iso': -1, 'fronts': -1, 'st': .1}, st=['west', 'mid', 'east'], winds=WN, view=[[0, [0, 0, 380]], [S('a1', 'Here is one', 1.4), from_mid, 1.8]]),
                 words=[word([S('a2', 'the temperature'), S('a3')], 'Temperature', xy=[420, 330], kind='hot'), word([S('a2', 'the dewpoint'), S('a3')], 'Dewpoint', xy=[420, 700], kind='hot'), word([S('a3', 'the sky'), S('a4')], 'The sky', xy=[1330, 420], kind='hot'), word([S('a4', 'where the wind'), S('a4', 'A long')], 'From the south', xy=[1330, 760], kind='hot'), word([S('a4', 'A long'), '@end'], 'Wind', xy=[1400, 800], num='20 knots', kind='big hot')]), [a1, a2, a3, a4], sfx=QUIET)
    b1 = v.line('b1', 'One more map shows only trouble. Inside the red line: I F R weather. You cannot fly there by sight. Inside the blue line: marginal. And where nothing is drawn, the forecast is V F R.', 'awh-27-37')
    b2 = v.line('b2', 'Brown dashes: rough air. 0 8 0 with a line means: from the ground up to 8,000 feet. Blue dashes: the height where it freezes.', 'awh-27-37', 'awh-27-38')
    v.sh('TEACH', 'The trouble map', 'A forecast map without fronts: a red outline, a blue scalloped outline, a brown dashed area with 080, blue dashed lines with 40, 80 and 120',
         mapshot(bigmap('low', hrs=[[0, 12]], at={'iso': [-3, -2], 'sig': .1, 'apt': .1}, lit=[{'t': [S('b1', 'Inside the red'), S('b1', 'Inside the blue')], 'id': 'ifr'}, {'t': [S('b1', 'Inside the blue'), S('b2')], 'id': 'mvfr'}, {'t': [S('b2', 'Brown'), S('b2', 'Blue dashes')], 'id': 'turb'}, {'t': [S('b2', 'Blue dashes'), '@end'], 'id': 'frz80'}]),
                 words=[word([S('b1', 'I F R'), S('b1', 'Inside the blue')], 'Red: IFR', xy=[960, 990], kind='big no'), word([S('b1', 'marginal'), S('b2')], 'Blue: marginal', xy=[960, 990], kind='big'), word([S('b2', 'rough air'), S('b2', 'Blue dashes')], 'Brown: rough air', xy=[960, 990], kind='big hot'), word([S('b2', 'the height where'), '@end'], 'Blue dashes: it freezes', xy=[960, 990], kind='big')]), [b1, b2], sfx=QUIET)
    c1 = v.line('c1', 'Now put it all together. Before a flight you get a standard briefing, by phone from Flight Service, or by yourself on a website. It always has the same order.', 'awh-3-2', 'awh-3-14')
    c2 = v.line('c2', 'First, what could stop you. Then V F R not recommended, if that is so. Then the big picture. The weather now. The forecast for your route. The forecast where you land. The winds up high. And the NOTAMs, for example a closed runway.', 'awh-3-3', 'awh-3-4')
    v.sh('SCENE', 'Two ways to get it', 'Big words: by phone from Flight Service, or by yourself on a website', flat('sky', words=[word([S('c1', 'a standard'), '@end'], 'Standard briefing', xy=[960, 220], kind='big hot'), word([S('c1', 'by phone'), '@end'], 'By phone: Flight Service', xy=[960, 480], kind='big'), word([S('c1', 'or by yourself'), '@end'], 'By yourself: a website', xy=[960, 650], kind='big'), word([S('c1', 'It always'), '@end'], 'Always the same order', xy=[960, 860], kind='big hot')]), [c1], sfx=QUIET)
    names = [('what could stop', 'What could stop you'), ('V F R not', 'VFR not recommended'), ('the big picture', 'The big picture'), ('The weather now', 'The weather now'), ('The forecast for your', 'Your route'), ('The forecast where', 'Where you land'), ('The winds', 'Winds aloft'), ('And the NOTAMs', 'NOTAMs')]
    v.sh('LIST', 'The briefing', 'A board that fills with the eight parts of a standard briefing in their order',
         board('A standard briefing', [item(S('c2', w), n, big=str(i + 1)) for i, (w, n) in enumerate(names)], cols=2), [c2], demo='wboard')
    d1 = v.line('d1', 'Why this order? If the first thing already says no, you can stop listening, and stay on the ground. There will be another day. If you brief yourself, keep the same order. Then you forget nothing.', 'awh-3-3', 'awh-3-2')
    v.sh('SCENE', 'It can end at number one', '3D from the airport: dark sky and rain over the runway; the Cessna stays parked',
         scene(land=FIELD, cam={'pos': [2.0, .9, 8.0], 'at': [-1.2, 1.7, -10], 'fov': 34}, mood='dull', haze=.01, ceil=[ovc(1.6)[0]], clouds=[ovc(1.6)[1]], rain=[rain(.8, 1.6, w=14, z=-1)], planes=PARKED,
               words=[word([S('d1', 'already says no'), S('d1', 'If you brief')], 'No? Then stay on the ground', xy=[960, 990], kind='big no'), word([S('d1', 'keep the same'), '@end'], 'Always the same order', xy=[960, 990], kind='big hot')]), [d1], sfx=GUSTY)
    v.save()


if __name__ == '__main__':
    todo = sys.argv[1:] or ['1', '2', '3', '4', '5']
    for k in todo: globals()['v' + k]()
