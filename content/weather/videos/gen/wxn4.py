"""Section 6 (Weather) videos, module 4: mountains, ice, pilot reports, radar and satellite (5 videos), second version. Writes 04-hazards/v1..v5/video.json.
Facts: AWH FAA-H-8083-28B (2026) p. 15-1, 16-2, 16-10, 16-16, 18-12, 19-1, 19-10, 20-1, 20-2, 20-3, 20-6, 20-7, 21-5, 24-15, 24-26 to 24-28, 24-45 to 24-47.
Reports: Study's days S7 (thunderstorm pictures), S8 (cloud on the ridge) and S9 (cloud in freezing air)."""
import sys
from wxn import *
F = '04-hazards'
A1 = rep('METAR KXYZ 221753Z 26012G19KT 10SM FEW100 05/M08 A2992 RMK AO2')
A2 = rep('METAR KXYW 221755Z AUTO 27010KT 10SM BKN035 01/M03 A2989 RMK AO2')
I1 = rep('METAR KXYZ 141753Z 02006KT 9SM OVC028 01/M02 A3012 RMK AO2')
T0 = rep('METAR KXYZ 242053Z 16008KT 10SM SCT055TCU 31/13 A2996 RMK AO2 TCU NW')
P1 = rep('UA /OV XYZ275013/TM 1735/FL045/TP C172/TB MOD/RM RIDGE TOPS OBSCD CLOUD BASE NEAR PASS LEVEL TURNED BACK')
P2 = rep('UA /OV XYZ180015/TM 1725/FL050/TP PA28/TA M04/IC LGT RIME/RM IN CLOUD BASES 042 TOPS 068')
P3 = rep('UA /OV XYZ360030/TM 1505/FL085/TP B737/TA M09/IC NEG/RM ON TOP')
RADAR = [[-15, 36, 5.2, 55], [-11, 37.5, 3.4, 44], [-19, 34, 3.2, 33], [-15, 36, 9, 24]]
SAT = {'vis': [[-15, 36, 8, 1], [-4, 37, 14, .75], [-30, 20, 4, .5], [12, 18, 3, .45], [-36, 2, 5, .5]], 'ir': [[-15, 36, 8, 1], [-4, 37, 14, .9], [-30, 20, 4, .3], [12, 18, 3, .25], [-36, 2, 5, .3]]}   # data.js S7
MAP = [-62, -3.4, 88]
RIDGE = {'file': 'ridge', 'seed': 5, 'back': -60}
RIDGE_FIELD = {**RIDGE, 'base': 1.45, 'floor': 0, 'airport': {'x': 7.6, 'z0': 1.6, 'z1': -1.8}}                      # heights above sea level; the airport east of the ridge
WIDE = {'pos': [1.6, 4.4, 21], 'at': [1.6, 3.2, 0], 'fov': 27}
MSL = {'pos': [1.2, 5.6, 23], 'at': [1.2, 3.7, 0], 'fov': 27}
WAVE = [(-13, 1.0), (-8, 1.2), (-4.4, 2.2), (-1.4, 3.7), (.4, 4.2), (2.0, 3.3), (3.6, 1.7), (5.2, 1.6), (7.0, 3.0), (8.8, 3.3), (10.6, 2.0), (13, 1.8)]     # the air crossing the ridge from the left


def wind(t, b=0, rows=((0, 2.2), (.9, 1.6), (2.0, 1.2)), color='#FFFFFF', n=11, **kw):
    """air from the left over the ridge, in waves behind it; b: the height of the ground"""
    return [flow([(x, y * (1 - .10 * i) + dy + b, z) for x, y in WAVE], t=t, n=n, sp=3.6, w=10, len=1.7, wob=.14, color=color, **kw) for i, (dy, z) in enumerate(rows)]
def rotor(t, x=5.6, y=1.35, r=.62, color='no', b=0):
    """air rolling over and over"""
    import math
    turn = [(x + r * 1.25 * math.sin(a), y + b + r * math.cos(a), 2.3) for a in [i * math.pi / 4 for i in range(17)]]
    return [flow(turn, t=t, n=7, sp=2.6, w=9, len=1.2, wob=.05, color='#C62A1F')]
def lens(t, b=0, o=1): return {'id': 'lens', 'x': 7.9, 'y': 5.0 + b, 'z': .6, 'w': 4.6, 't': t, 'o': o}
def pi(code, say, t=.3, out=None, y=738, fs=43, had=None, **kw):
    """a pilot report, its remarks on the second line: keys ua ov tm fl tp ta tb ic rm"""
    g = [['ua', code.split('/')[0].strip()]] + [[q[:2].lower(), '/' + q.strip()] for q in code.split('/')[1:]]; top = [q for q in g if q[0] != 'rm']; rows = [top, [q for q in g if q[0] == 'rm']]
    fs = min(fs, *(int(1770 / (sum(len(q[1]) for q in r) * .585 + len(r) * .74)) for r in rows)); return {'type': 'lines', 't': [t, out] if out is not None else t, 'box': [30, y, 1860], 'fs': fs, 'rows': rows, 'say': [gsay(-1, had or ['ua'])] + say, **kw}
def rounded(pts, z, n=8):
    """a soft outline through these points"""
    out, k = [], len(pts)
    for i in range(k):
        a, b, c, d = (pts[(i + j) % k] for j in (-1, 0, 1, 2))
        for q in range(n):
            u = q / n; out.append([round(.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3), 3) for m in (0, 1)] + [z])
    return out
def cloudblock(b0, b1, z=.4, **kw):
    """a layer of cloud from b0 to b1, cut open at the front, with soft cloud on top of it"""
    return {'id': 'ns1', 'x': 0, 'y': b0, 'z': z, 'w': 30, 'tile': 2, 'sy': round((b1 - b0) / 3.37, 3), 'tint': [.93, .95, .97], **kw}
def ice(cfg, marks=None, words=None, **kw): return {'ice': cfg, 'scaled': False, 'marks': marks or [], 'words': words or [], **kw}


def v1():
    v = WX(F + '/v1', 'wx-4-v1', 4, 1, 'Why it matters', 'The weather in between', music=0, poster=26.0); S, E = v.S, v.E
    a1 = v.line('a1', 'The airport report looks great. 10 miles, and a few high clouds. And it is true, at the airport. But your flight does not stay at the airport. Three things can change on the way.', 'awh-18-12')
    v.sh('SCENE', 'Good at the airport', '3D: the airport in the sun with its report; then the camera slides away to a ridge standing beside it, its top in cloud',
         scene(land={**RIDGE, 'airport': {'x': 7.6, 'z0': 1.6, 'z1': -1.8}}, cam={'pos': [7.8, 1.5, 11], 'at': [7.8, .75, 0], 'fov': 27}, cams=[{'t': [S('a1', 'But your flight', -.4), S('a1', 'does not', 1.0)], 'pos': [2.0, 3.4, 20], 'at': [2.0, 2.4, 0]}], mood='day', socks=[sock((8.9, 0, 2.0), .5, frm=260, kt=13)], planes=[plane((0, (7.62, .075, 1.2), {'yaw': 90}), (400, (7.62, .075, 1.2), {'yaw': 90}), k=1.15, prop=False)],
               clouds=[{'id': 'cu4', 'x': -.2, 'y': 3.0, 'z': .9, 'w': 7.0, 'sy': .8, 'shade': .15}, {'id': 'cu6', 'x': -.8, 'y': 3.4, 'z': -3.4, 'w': 6.4, 'flip': True}],
               words=[word([S('a1', 'But your flight', .8), '@end'], 'Your route', (.2, 1.2, 2.5), dy=0, line=False, kind='big hot')], marks=[mk('path', [S('a1', 'But your flight', .6), '@end'], path=[[7.4, .5, 1.6], [5, 2.6, 1.6], [2, 3.4, 1.6], [-3, 3.4, 1.6], [-7, 2.2, 1.6]], color='hot', dash=True, dur=2.0, w=8)],
               cards=[strip(A1, [gsay(S('a1', '10 miles'), 'vis', '10 miles'), gsay(S('a1', 'a few'), 'sky1', 'A few high clouds')], .2, S('a1', 'But your flight', -.3), had=['type', 'stn'])]), [a1], sfx=WIND)
    b1 = v.line('b1', 'First, the ridge. Up there, the wind is 32 knots, straight across it. With 20 or more, expect rough air on the far side. The air pours down the slope and tumbles, like water over a rock. It can push a small airplane down faster than it can climb.', 'awh-19-10', 'awh-16-2')
    v.sh('TEACH', 'The ridge', '3D slice of a ridge: wind from the left climbs one side, then pours down the other side and rolls over; the Cessna flying in from the right is pushed down and shaken',
         scene(land=RIDGE, cam=WIDE, mood='day', flow=[*wind([.4, '@end']), *rotor([S('b1', 'The air pours'), '@end'])], planes=[plane((0, (11.4, 3.3, 1.9), {'yaw': 180}), (S('b1', 'The air pours'), (7.4, 3.0, 1.9), {'yaw': 180, 'pitch': 3}), ('@end', (4.3, 1.45, 1.9), {'yaw': 180, 'pitch': 9}), k=3.4, shake=[{'t': [S('b1', 'and tumbles'), S('b1', 'like water')], 'to': .8}])],
               words=[word([S('b1', '32 knots'), S('b1', 'The air pours')], 'Wind', (-4.6, 2.6, 1.6), num='32 knots', dx=-20, dy=-150, line=False, kind='big'), word([S('b1', 'expect rough'), '@end'], 'Rough air', (4.4, 2.6, 1.6), dx=60, dy=-330, kind='big no'), word([S('b1', '20 or more'), S('b1', 'The air pours')], 'Watch for', xy=[960, 130], num='20 knots or more')]), [b1], sfx=GUSTY)
    b2 = v.line('b2', 'Second, cloud on the ridge. The tops can be hidden while the airport is still in the clear. The report from the airport will not mention it. It only sees its own sky.', 'awh-18-12')
    v.sh('TEACH', 'Cloud on the ridge', '3D: a gray layer of cloud hides the top of the ridge while the airport beside it stays clear',
         scene(land={**RIDGE, 'airport': {'x': 6.6, 'z0': 1.6, 'z1': -1.8}}, cam={'pos': [2.4, 2.5, 17], 'at': [2.4, 2.25, 0], 'fov': 27}, mood='over', ceil=[{'y': 2.3, 'z': [2.2, -120], 'front': True}], clouds=[cloudblock(2.3, 4.7, 2.5)], socks=[sock((7.9, 0, 2.0), .5, frm=260, kt=13)],
               words=[word([S('b2', 'The tops'), '@end'], 'Tops hidden', (.2, 3.0, 2.6), dy=0, line=False, kind='big no'), word([S('b2', 'the airport is'), '@end'], 'Airport clear', (6.6, 1.3, 1.5), dy=0, line=False, kind='big ok')]), [b2], sfx=WIND)
    c1 = v.line('c1', 'Third, ice. In a cloud below freezing, tiny drops are still liquid. They freeze the moment they hit your wing, and the longer you stay, the more you collect. Ice breaks up the smooth air: less lift, more drag. And a Cessna 172 is not approved to fly into known icing.', 'awh-20-1', 'awh-20-2', 'awh-20-6', 'poh-ice')
    v.sh('TEACH', 'Ice', 'A wing cut open, flying left through cloud: small blue drops hit the front edge and freeze into a rough white lump; the smooth air above the wing breaks up',
         ice({'kind': 'rime', 'grow': [[S('c1', 'They freeze'), 0], [S('c1', 'Ice breaks'), .55], ['@end', 1]], 'drops': [S('c1', 'tiny drops', -.4), '@end'], 'air': [S('c1', 'Ice breaks', -.6), '@end'], 'rough': 1, 'aoa': 5},
             words=[word([S('c1', 'still liquid', -.2), S('c1', 'Ice breaks')], 'Liquid, below freezing', (-2.45, .5), dx=250, dy=-250, kind='big'), word([S('c1', 'They freeze'), S('c1', 'Ice breaks')], 'Frozen on the front edge', (-2.0, -.1), dx=250, dy=300, kind='big hot'), word([S('c1', 'less lift'), '@end'], 'Less lift', xy=[1330, 210], kind='big no'), word([S('c1', 'more drag'), '@end'], 'More drag', xy=[1640, 210], kind='big no')]), [c1], sfx=CRUISE)
    d1 = v.line('d1', 'So how do you find out? Ask the pilots who are up there. A pilot report tells you what one pilot really met: where, when, how high, and in what airplane. And give one yourself, good or bad. It helps the next pilot.', 'awh-24-26', 'awh-24-28')
    v.sh('TEACH', 'Pilot reports', '3D: another Cessna near the ridge top turns back from the cloud; four questions appear beside it',
         scene(land=RIDGE, cam={'pos': [3.6, 3.3, 15], 'at': [3.6, 3.0, 0], 'fov': 27}, mood='day', clouds=[{'id': 'cu4', 'x': .2, 'y': 2.75, 'z': .9, 'w': 7.4, 'sy': .8, 'shade': .15}, {'id': 'cu6', 'x': -1.2, 'y': 3.2, 'z': -3.4, 'w': 7, 'flip': True}], planes=[plane((0, (6.6, 3.0, 1.9), {'yaw': 180}), (S('d1', 'A pilot report'), (4.2, 3.1, 1.9), {'yaw': 180}), (S('d1', 'where'), (3.6, 3.15, 1.2), {'yaw': 90, 'roll': -20}), ('@end', (6.6, 2.6, .2), {'yaw': -5}), k=3.0, curve=True)],
               words=[word([S('d1', 'where'), '@end'], 'Where?', xy=[1640, 120], kind='big'), word([S('d1', 'when, how'), '@end'], 'When?', xy=[1640, 230], kind='big'), word([S('d1', 'how high'), '@end'], 'How high?', xy=[1640, 340], kind='big'), word([S('d1', 'and in what'), '@end'], 'What airplane?', xy=[1640, 450], kind='big')]), [d1], sfx=CRUISE)
    e1 = v.line('e1', 'And look at the pictures from above. Radar shows where the rain is. Satellite shows the cloud itself. You need both.', 'awh-15-1', 'awh-24-45')
    v.sh('TEACH', 'Radar and satellite', 'The training area from above: first the radar echo of a storm, then the cloud seen by satellite over the same land',
         {'map': {'view': MAP, 'wash': .12, 'radar': [{'t': [.4, S('e1', 'Satellite', -.1)], 'cells': RADAR}], 'sat': [{'t': S('e1', 'Satellite', -.3), 'kind': 'vis', 'cells': SAT['vis']}], 'apts': []}, 'scaled': False, 'words': [word([.2, '@end'], 'KXYZ', (0, 0), dx=130, dy=-50), word([S('e1', 'Radar'), S('e1', 'Satellite', -.2)], 'Radar: rain', xy=[330, 170], kind='big hot'), word([S('e1', 'Satellite'), '@end'], 'Satellite: cloud', xy=[380, 170], kind='big hot')]}, [e1], sfx=QUIET)
    f1 = v.line('f1', 'In this module: the key words, how the ridge and the ice work, reading a pilot report, and the mistakes people make.')
    v.sh('LIST', 'In this module', 'A board of the four videos that follow', board('In this module', [item(S('f1', 'the key words'), 'The key words', big='1'), item(S('f1', 'how the ridge'), 'The ridge and the ice', big='2'), item(S('f1', 'reading'), 'Reading a pilot report', big='3'), item(S('f1', 'the mistakes'), 'The mistakes', big='4')], cols=2), [f1], demo='wboard')
    v.save()


def v2():
    v = WX(F + '/v2', 'wx-4-v2', 4, 2, 'Key terms', 'Lee side, rotor, rime and frost', music=1, poster=36.0); S, E = v.S, v.E
    a1 = v.line('a1', 'When wind crosses a ridge, the side it hits is the windward side. The air climbs there. The other side is the lee side. There, the air pours down.', 'awh-16-2', 'awh-12-5')
    v.sh('TEACH', 'Windward and lee', '3D slice of a ridge: wind from the left climbs the left side and pours down the right side; each side gets its name',
         scene(land=RIDGE, cam=WIDE, mood='day', flow=wind([.4, '@end']), words=[word([S('a1', 'the windward'), '@end'], 'Windward side', (-3.4, .7, 2.6), dx=-30, dy=130, kind='big'), word([S('a1', 'the lee'), '@end'], 'Lee side', (3.4, .7, 2.6), dx=230, dy=80, kind='big hot')],
               marks=[mk('arrow', [S('a1', 'The air climbs'), S('a1', 'The other')], a=[-3.6, 1.6, 2.4], b=[-1.4, 3.4, 2.4], color='ok', w=15), mk('arrow', [S('a1', 'the air pours'), '@end'], a=[1.7, 3.5, 2.4], b=[3.7, 1.5, 2.4], color='no', w=15)]), [a1], sfx=GUSTY)
    b1 = v.line('b1', 'Behind the ridge, the air can bounce up and down for miles. That is a mountain wave. Under it, near the height of the ridge or lower, air can roll over and over. That is a rotor, and it can be severe or extreme. Smooth clouds shaped like a lens mark the wave. But in dry air, there may be no cloud at all to warn you.', 'awh-16-2', 'awh-16-10', 'awh-16-16')
    v.sh('TEACH', 'Wave and rotor', '3D slice of a ridge: the air makes a wave behind it; under the wave red arrows roll in a circle inside ragged cloud; a smooth lens cloud sits on the wave; then both clouds fade and the air goes on',
         scene(land=RIDGE, cam={'pos': [3.0, 4.0, 19], 'at': [3.0, 3.3, 0], 'fov': 27}, mood='day', flow=[*wind([.4, '@end']), *rotor([S('b1', 'air can roll', -.3), '@end'])], clouds=[lens([S('b1', 'Smooth clouds', -.2), S('b1', 'But in dry', 1.2)]), {'id': 'rotor', 'x': 5.6, 'y': .9, 'z': .8, 'w': 3.0, 't': [S('b1', 'air can roll', -.3), S('b1', 'But in dry', 1.2)]}],
               words=[word([S('b1', 'That is a mountain'), '@end'], 'Mountain wave', (8.4, 3.4, 1.6), dx=-10, dy=-120, kind='big'), word([S('b1', 'That is a rotor'), '@end'], 'Rotor', (5.6, .7, 2.3), dx=250, dy=110, kind='big no'), word([S('b1', 'mark the wave', -1.4), S('b1', 'But in dry')], 'Lens cloud', (6.8, 5.5, .6), dx=-330, dy=20), word([S('b1', 'no cloud'), '@end'], 'Dry air: no warning', xy=[430, 170], kind='big hot')]), [b1], sfx=GUSTY)
    c1 = v.line('c1', 'Mountain obscuration means cloud, rain or haze is hiding the ridge. The valley can still look fine.', 'awh-18-12')
    v.sh('TEACH', 'Mountain obscuration', '3D: a gray cloud layer hides the upper part of the ridge while the airport beside it is in the clear below',
         scene(land={**RIDGE, 'airport': {'x': 7.0, 'z0': 1.6, 'z1': -1.8}}, cam={'pos': [2.6, 2.6, 18], 'at': [2.6, 2.4, 0], 'fov': 27}, mood='over', ceil=[{'y': 2.2, 'z': [2.2, -120], 'front': True}], clouds=[cloudblock(2.2, 4.7, 2.5)],
               words=[word([S('c1', 'is hiding'), '@end'], 'Ridge: hidden', (.3, 2.5, 2.6), dx=-330, dy=-60, kind='big no'), word([S('c1', 'The valley'), '@end'], 'Valley: fine', (7.0, 1.0, 1.5), dy=0, line=False, kind='big ok')]), [c1], sfx=WIND)
    d1 = v.line('d1', 'Supercooled water is still liquid below freezing. When it hits the airplane, it freezes. Small drops freeze at once into rime. It is rough and milky.', 'awh-20-2')
    v.sh('TEACH', 'Rime', 'A wing cut open, flying left through cloud: small drops freeze on the front edge into rough, milky white ice',
         ice({'kind': 'rime', 'aoa': 4, 'grow': [[S('d1', 'When it hits'), 0], ['@end', .95]], 'drops': [.2, '@end']},
             words=[word([S('d1', 'still liquid', -.3), S('d1', 'Small drops', -.1)], 'Supercooled water', (-2.6, .5), dx=250, dy=-250, kind='big'), word([S('d1', 'into rime'), '@end'], 'Rime: rough and milky', (-2.1, .12), dx=330, dy=-330, kind='big hot')]), [d1], sfx=CRUISE)
    d2 = v.line('d2', 'Big drops spread out before they freeze. That is clear ice. It is glossy, hard to see, and more dangerous.', 'awh-20-2')
    v.sh('TEACH', 'Clear ice', 'The same wing: larger drops run back along the skin and freeze into a smooth, see-through layer with a horn at the front',
         ice({'kind': 'clear', 'aoa': 4, 'grow': [[.4, 0], [S('d2', 'It is glossy'), .85], ['@end', 1]], 'drops': [0, '@end'], 'big': 1.9},
             words=[word([S('d2', 'That is clear'), '@end'], 'Clear ice: hard to see', (-1.75, .3), dx=330, dy=-300, kind='big hot')]), [d2], sfx=CRUISE)
    e1 = v.line('e1', 'Frost needs no cloud at all. It can cover a parked airplane overnight. A layer as rough as coarse sandpaper can cut the lift by 30 percent. So take all of it off before you fly.', 'awh-20-7', 'awh-21-5')
    v.sh('TEACH', 'Frost', 'The wing on a clear night turning white with a thin layer of frost; then air over it breaks up',
         ice({'kind': 'frost', 'aoa': 0, 'clear': True, 'grow': [[.3, 0], [S('e1', 'A layer'), 1]], 'air': [S('e1', 'can cut', -.6), S('e1', 'So take', .2)], 'rough': .8},
             words=[word([S('e1', 'It can cover'), '@end'], 'Frost', (-.6, .32), dx=-260, dy=-260, kind='big'), word([S('e1', 'can cut'), '@end'], 'Lift lost', xy=[1540, 200], num='30 percent', nt=S('e1', '30 percent'), kind='big no')]), [e1], sfx=QUIET)
    e2 = v.line('e2', 'The freezing level is the lowest height where the air is at 0 degrees. In cloud above that line, expect ice.', 'awh-3-35', 'awh-20-3')
    v.sh('TEACH', 'Freezing level', '3D from the side: a height line at the freezing level with warmer air below it and a cloud standing above it, the part above the line tinted blue',
         scene(land={'kind': 'field', 'airport': True, 'seed': 5, 'landmarks': lms()[:2]}, cam=SIDE, mood='day', clouds=[{'id': 'cu4', 'x': 1.4, 'y': 3.1, 'z': .2, 'w': 6.4, 'sh': True}, {'id': 'cu2', 'x': -5, 'y': 3.2, 'z': -2, 'w': 3}],
               marks=[level([S('e2', 'The freezing', .3), '@end'], 2.4)], words=[word([S('e2', '0 degrees'), '@end'], 'Freezing level', (-3.9, 2.4, .3), num='0°C', dy=54, line=False), word([S('e2', 'In cloud'), '@end'], 'Ice', (1.4, 4.0, .4), dy=0, line=False, kind='big no')]), [e2], sfx=QUIET)
    f0 = v.line('f0', 'Turbulence has steps. Light: small bumps. Moderate: stronger, but you stay in control. Severe: you may lose control for a moment.', 'awh-19-1')
    v.sh('TEACH', 'Light, moderate, severe', 'The Cessna from the side in three steps: small bumps, bigger ones, then thrown about; a word for each',
         scene(land=OPEN, cam={'pos': [0, 3.0, 9], 'at': [0, 3.0, 0], 'fov': 27}, mood='day', clouds=[{'id': 'cu2', 'x': -5, 'y': 3.4, 'z': -9, 'w': 4}, {'id': 'cu3', 'x': 6, 'y': 2.8, 'z': -11, 'w': 4}], planes=[plane((0, (-1.0, 2.75, 0), {'yaw': 0}), ('@end', (1.2, 2.75, 0), {'yaw': 0}), k=4.2, shake=[{'t': [S('f0', 'Light'), S('f0', 'Light', .6)], 'to': .35}, {'t': [S('f0', 'Moderate'), S('f0', 'Moderate', .5)], 'to': 1.1}, {'t': [S('f0', 'Severe'), S('f0', 'Severe', .4)], 'to': 2.6}])],
               words=[word([S('f0', 'Light'), S('f0', 'Moderate')], 'Light', xy=[960, 170], kind='big ok'), word([S('f0', 'Moderate'), S('f0', 'Severe')], 'Moderate', xy=[960, 170], kind='big hot'), word([S('f0', 'Severe'), '@end'], 'Severe', xy=[960, 170], kind='big no')]), [f0], sfx=CRUISE)
    f1 = v.line('f1', 'And a pirep is a pilot report. U A means routine. U U A means urgent: severe turbulence, severe ice, hail.', 'awh-24-26', 'awh-24-27')
    v.sh('LIST', 'PIREP', 'A board: UA is routine, UUA is urgent, with the three examples', board('PIREP: a pilot report', [item(S('f1', 'U A means'), 'UA: routine', big='UA'), item(S('f1', 'U U A'), 'UUA: urgent', 'severe turbulence, severe ice, hail', big='UUA', tb=S('f1', 'severe turbulence'))], cols=2), [f1], demo='wboard')
    v.save()


def v3():
    v = WX(F + '/v3', 'wx-4-v3', 4, 3, 'How it works', 'Will there be ice?', music=2, poster=16.0); S, E = v.S, v.E
    a1 = v.line('a1', 'A cloudy December morning. Your route goes over the ridge. Can you pick up ice today? Ask two things. Where is the cloud? And is it freezing in there?', 'awh-20-2', 'awh-20-3')
    FL = {'kind': 'field', 'airport': True, 'seed': 5, 'landmarks': lms()[:2], 'base': 1.45, 'floor': 0}
    CAM = {'pos': [0, 3.9, 21], 'at': [0, 3.7, 0], 'fov': 27}
    deck = [cloudblock(4.25, 6.8, .4)]; fly = plane((0, (-9.5, 5.5, 1.7), {'yaw': 0}), ('@end', (-2.0, 5.5, 1.7), {'yaw': 0}), k=2.0)
    v.sh('SCENE', 'Two questions', '3D from the side: the airport under a thick gray layer of cloud; two questions appear', scene(land=FL, cam={'pos': [0, 2.7, 15], 'at': [0, 3.1, 0], 'fov': 27}, cams=[{'t': [S('a1', 'Ask two'), '@end'], **CAM}], mood='over', clouds=deck,
         words=[word([S('a1', 'Where is'), '@end'], '1. Where is the cloud?', xy=[960, 760], kind='big'), word([S('a1', 'And is it'), '@end'], '2. Is it freezing in there?', xy=[960, 890], kind='big')]), [a1], sfx=QUIET)
    b1 = v.line('b1', 'The report says overcast at 2,800 feet. But that is above the airport. The airport itself is at 1,450. Add them. The cloud starts at about 4,250 feet above sea level.', 'awh-24-15')
    v.sh('TEACH', 'Where is the cloud?', '3D from the side, cut down to sea level: one measure from sea level to the airport, a second from the airport to the cloud, and the two together',
         scene(land=FL, cam=CAM, mood='over', clouds=deck, marks=[mk('dim', [S('b1', '2,800'), '@end'], a=[-3.6, 1.45, 2.0], b=[-3.6, 4.2, 2.0]), mk('dim', [S('b1', '1,450'), '@end'], a=[-3.6, .02, 2.5], b=[-3.6, 1.42, 2.5]), mk('dim', [S('b1', 'The cloud starts'), '@end'], a=[3.4, .02, 2.5], b=[3.4, 4.2, 2.5], color='hot')],
               words=[word([S('b1', '2,800'), '@end'], 'Above the airport', (-3.6, 2.9, 2.0), num='2,800 ft', dx=-262, dy=0, line=False), word([S('b1', '1,450'), '@end'], 'The airport', (-3.6, .7, 2.5), num='1,450 ft', dx=-232, dy=0, line=False), word([S('b1', 'The cloud starts'), '@end'], 'Above sea level', (3.4, 2.4, 2.5), num='4,250 ft', nt=S('b1', '4,250'), dx=282, dy=0, line=False, kind='hot'), word([S('b1', 'above the airport'), '@end'], 'Sea level', (0, .02, 2.4), dy=30, line=False)],
               cards=[strip(I1, [gsay(S('b1', 'overcast at'), 'sky1', 'Overcast at 2,800 feet', 'above the airport')], .1, S('b1', 'The airport itself', -.1), y=30, had=['type', 'stn', 'time'])]), [b1], sfx=QUIET)
    c1 = v.line('c1', 'Now the temperature. 1 degree at the airport, and colder as you climb. Freezing just above the ground. Minus 3 where the cloud starts. So all of this cloud is below freezing, and that is where ice forms.', 'awh-20-2', 'awh-20-3')
    TX = lambda d: round(5.6 + d * .62, 3); ZG = .5; at = lambda d, h: (TX(d), h, ZG)
    v.sh('TEACH', 'Is it freezing?', 'The same picture; a graph of temperature is drawn into its right side at the true heights: a red line starts at the airport, crosses the blue freezing line just above the ground and stays on its cold side all through the cloud',
         scene(land=FL, cam=CAM, mood='over', clouds=deck,
               marks=[mk('area', [.1, '@end'], pts=[[.9, .1, ZG], [7.7, .1, ZG], [7.7, 7.75, ZG], [.9, 7.75, ZG]], color='white', o=.80, line=False), mk('area', [S('c1', 'where the cloud', -.2), '@end'], pts=[[.9, 4.25, ZG], [7.7, 4.25, ZG], [7.7, 6.8, ZG], [.9, 6.8, ZG]], color='grey', o=.26, line=False),
                      mk('area', [S('c1', 'So all'), '@end'], pts=[[.9, 4.25, ZG], [TX(0), 4.25, ZG], [TX(0), 6.8, ZG], [.9, 6.8, ZG]], color='cold', o=.25, line=False), mk('path', [.1, '@end'], path=[at(0, .2), at(0, 7.6)], color='cold', dur=0, w=6), mk('path', [S('c1', 'and colder'), '@end'], path=[at(1, 1.45), at(.02, 1.8), at(-3, 4.25), at(-6, 6.8), at(-7.0, 7.45)], color='no', dur=6.0, w=11)],
               words=[word([.3, '@end'], 'Freezing', at(0, 7.45), dx=140, dy=0, line=False), word([.3, '@end'], 'Colder', at(-6.0, .55), dy=0, line=False), word([S('c1', '1 degree'), '@end'], '1°', at(1, 1.45), dx=105, dy=0, line=False, kind='big hot'), word([S('c1', 'Minus 3'), '@end'], '−3°', at(-3, 4.25), dx=-95, dy=30, line=False, kind='big hot'), word([S('c1', 'where the cloud'), '@end'], 'Cloud', (-4.6, 5.4, .6), dy=0, line=False, kind='big'), word([S('c1', 'So all'), '@end'], 'All below freezing', (-4.2, 5.4, .6), dy=100, line=False, kind='big no')]), [c1], sfx=QUIET)
    c2 = v.line('c2', 'The forecast agrees. An advisory called Zulu warns of moderate icing from 2,000 up to 10,000 feet.', 'awh-26-16')
    v.sh('TEACH', 'The forecast', '3D from the side: a see-through blue band for the advisory lies over the cloud layer, from low down to far above it',
         scene(land=FL, cam={'pos': [0, 6.0, 27], 'at': [0, 5.6, 0], 'fov': 27}, mood='over', clouds=deck, marks=[mk('area', [S('c2', 'moderate icing', -.4), '@end'], pts=[[-10.4, 2.0, 1.6], [10.4, 2.0, 1.6], [10.4, 10.0, 1.6], [-10.4, 10.0, 1.6]], color='#1D6FD0'), level([S('c2', '2,000'), '@end'], 2.0, z=1.7, x0=-10.4, x1=10.4), level([S('c2', '10,000'), '@end'], 10.0, z=1.7, x0=-10.4, x1=10.4)],
               words=[word([S('c2', 'called Zulu'), '@end'], 'AIRMET Zulu: icing', xy=[960, 130], kind='big hot'), word([S('c2', '2,000'), '@end'], 'From', (8.0, 2.0, 1.7), num='2,000 ft', dy=-46, line=False), word([S('c2', '10,000'), '@end'], 'Up to', (8.0, 10.0, 1.7), num='10,000 ft', dy=52, line=False)]), [c2], sfx=QUIET)
    d1 = v.line('d1', 'So far, that only says ice is possible. Did anyone find it? Yes. A pilot at 5,000 feet, in this cloud, at minus 4 degrees, reported light rime.', 'awh-24-28', 'awh-20-2')
    v.sh('TEACH', 'Did anyone find it?', '3D inside the edge of the cloud: another small airplane in the layer; its report below, a group at a time',
         scene(land=FL, cam={'pos': [0, 4.4, 14], 'at': [0, 4.0, 0], 'fov': 27}, mood='over', clouds=[cloudblock(4.25, 6.8, .4), {'id': 'fog1', 'x': 0, 'y': 4.4, 'z': 2.6, 'w': 12, 'sy': 1.2, 'o': .55}], planes=[plane((0, (-5.6, 5.0, 1.9), {'yaw': 0}), ('@end', (2.4, 5.0, 1.9), {'yaw': 0}), k=2.6)],
               words=[word([S('d1', 'ice is possible'), S('d1', 'Did anyone')], 'Possible', xy=[230, 110], kind='big'), word([S('d1', 'Yes'), '@end'], 'Found', xy=[200, 110], kind='big no')],
               cards=[pi(P2, [gsay(S('d1', 'A pilot at'), 'fl', '5,000 feet', 'above sea level'), gsay(S('d1', 'in this cloud'), 'rm', 'In the cloud'), gsay(S('d1', 'at minus 4'), 'ta', 'Minus 4 degrees'), gsay(S('d1', 'reported light'), 'ic', 'Light rime ice')], S('d1', 'Yes', -.3))]), [d1], sfx=CRUISE)
    e1 = v.line('e1', 'The longer you stay, the more ice you collect. The wing makes less lift, so you raise the nose. Then ice builds underneath too.', 'awh-20-1', 'awh-20-6')
    v.sh('TEACH', 'Why you leave early', 'The wing cut open: rime grows on the front edge, the nose comes up, and drops start to strike the underside',
         ice({'kind': 'rime', 'grow': [[.1, .25], ['@end', 1]], 'drops': [0, '@end'], 'aoa': 2, 'aoas': [{'t': [S('e1', 'so you raise'), S('e1', 'Then ice')], 'to': 10}], 'air': [S('e1', 'The wing makes', -.4), '@end'], 'rough': 1},
             words=[word([S('e1', 'the more ice'), S('e1', 'The wing makes')], 'More every minute', (-2.1, 0), dx=300, dy=-330, kind='big hot'), word([S('e1', 'less lift'), S('e1', 'Then ice')], 'Less lift', xy=[1500, 190], kind='big no'), word([S('e1', 'Then ice'), '@end'], 'Ice underneath', (-1.2, -.35), dx=60, dy=250, kind='big no')]), [e1], sfx=CRUISE)
    e2 = v.line('e2', 'Near a ridge it is worse. The heaviest ice is over the top, and on the side the wind hits. And with rock below, you may not be able to go down.', 'awh-20-6')
    v.sh('TEACH', 'Worst over a ridge', '3D slice of a ridge: wind from the left lifts cloud up the slope and over the top; that zone turns red; the Cessna is boxed in between the zone and the rock',
         scene(land=RIDGE, cam={'pos': [-1.4, 3.9, 19], 'at': [-1.4, 3.5, 0], 'fov': 27}, mood='over', flow=wind([.3, '@end'], rows=((0, 2.2), (.9, 1.6))), clouds=[{'id': 'deck1', 'x': -5.5, 'y': 2.9, 'z': -.6, 'w': 15, 'sy': 1.8, 'tint': [.95, .97, .99]}, {'id': 'cu4', 'x': -.6, 'y': 3.3, 'z': -.4, 'w': 7.4}], planes=[plane((0, (-7.8, 3.9, 1.9), {'yaw': 0}), ('@end', (-2.6, 4.3, 1.9), {'yaw': 0, 'pitch': 5}), k=3.0)],
               marks=[mk('area', [S('e2', 'The heaviest'), '@end'], pts=rounded([[-6.2, 2.6], [-3.6, 2.5], [-1.4, 3.9], [.6, 4.5], [1.3, 5.5], [-.4, 6.5], [-3.4, 6.1], [-6.2, 5.0]], 2.0), color='no')], words=[word([S('e2', 'over the top'), '@end'], 'Heaviest ice', (-1.6, 5.6, 2.0), dy=0, line=False, kind='big no'), word([S('e2', 'And with rock'), '@end'], 'Nowhere to go down', (-1.6, 1.6, 2.4), dy=0, line=False, kind='big')]), [e2], sfx=GUSTY)
    f1 = v.line('f1', 'So get out of the cloud, first thing. Go down below it. Or up on top. Or turn back the way you came. If none of those work, find air above freezing.', 'awh-20-7')
    v.sh('TEACH', 'The way out', '3D from the side: the Cessna in the cloud layer; three arrows show down below the cloud, up on top, and back the way it came; then the shallow layer of warmer air near the ground lights up',
         scene(land=FL, cam={'pos': [0, 5.0, 21], 'at': [0, 4.75, 0], 'fov': 27}, mood='over', clouds=[cloudblock(4.25, 6.8, .4)], planes=[plane((0, (-1.6, 5.4, 1.7), {'yaw': 0}), ('@end', (.8, 5.4, 1.7), {'yaw': 0}), k=2.4)],
               marks=[mk('arrow', [S('f1', 'Go down'), '@end'], a=[1.4, 5.0, 2.0], b=[3.6, 3.0, 2.0], color='ok', w=17), mk('arrow', [S('f1', 'Or up'), '@end'], a=[1.4, 5.8, 2.0], b=[3.6, 7.6, 2.0], color='ok', w=17), mk('arrow', [S('f1', 'Or turn'), '@end'], a=[-2.6, 5.4, 2.0], b=[-5.8, 5.4, 2.0], color='ok', w=17), mk('area', [S('f1', 'find air'), '@end'], pts=[[-9, 1.45, 2.4], [9, 1.45, 2.4], [9, 1.8, 2.4], [-9, 1.8, 2.4]], color='hot')],
               words=[word([S('f1', 'below it', -.3), '@end'], 'Below', (3.8, 2.8, 2.0), dx=120, dy=10, line=False, kind='big ok'), word([S('f1', 'on top', -.2), '@end'], 'On top', (3.8, 7.7, 2.0), dx=130, dy=-10, line=False, kind='big ok'), word([S('f1', 'turn back'), '@end'], 'Back', (-6.0, 5.4, 2.0), dx=-90, dy=0, line=False, kind='big ok'), word([S('f1', 'find air'), '@end'], 'Above freezing', (-5.0, 1.7, 2.4), dy=-60, line=False, kind='big hot')]), [f1], sfx=CRUISE)
    v.save()


KM = 1.852
HERE_P1 = [-13 * KM * .9962, 13 * KM * .0872]              # 13 NM from XYZ on the 275 bearing, on the map (km)


def v4():
    v = WX(F + '/v4', 'wx-4-v4', 4, 4, 'Watch it done', 'Is the pass open?', music=3, poster=34.0); S, E = v.S, v.E
    a1 = v.line('a1', 'You want to fly west, through a pass in the ridge. The airport on this side reports 10 miles. Cedar Flats, on the far side, reports 10 miles too. It looks fine. But look at its cloud.', 'awh-24-11', 'awh-18-12')
    v.sh('TEACH', 'Two good reports', 'The training area from above: KXYZ on the right, the ridge in the middle, Cedar Flats on the left; the route is drawn; each airport gets a green 10 miles',
         {'map': {'view': [-62, -19.5, 88], 'wash': .10, 'apts': []}, 'scaled': False, 'marks': [mk('path', [S('a1', 'through a pass', -.4), '@end'], path=[[0, 0], [-26, 1.2], [-50, .6]], color='hot', dash=True, dur=2.4, w=10)],
          'words': [word([.2, '@end'], 'KXYZ', (0, 0), dx=-10, dy=-110, kind='big'), word([S('a1', 'in the ridge', -.3), '@end'], 'Ridge Pass', (-26, 1.2), dx=0, dy=-190, kind='big hot'), word([S('a1', 'Cedar Flats'), '@end'], 'Cedar Flats', (-50, .6), dx=30, dy=-110, kind='big'),
                    word([S('a1', '10 miles.'), '@end'], '10 miles', (0, 0), dx=-10, dy=100, line=False, kind='big ok'), word([S('a1', '10 miles too'), '@end'], '10 miles', (-50, .6), dx=30, dy=110, line=False, kind='big ok')]}, [a1], sfx=QUIET)
    b1 = v.line('b1', 'Broken at 3,500 feet, above that airport. The airport is at 1,480. So the cloud base is near 5,000 feet above sea level. The ridge tops reach 5,800. If the same cloud sits here, the tops are inside it. But that report cannot see the ridge.', 'awh-24-15', 'awh-18-12')
    CR = {'id': 'deck1', 'x': 0, 'y': 4.98, 'z': .9, 'w': 30, 'tile': 2, 'sy': 1.1, 'tint': [.95, .97, .99]}
    v.sh('TEACH', 'The same units', '3D slice of the ridge, cut down to sea level: a height line at the cloud base and one at the ridge tops; the cloud layer slides in and hides the tops',
         scene(land=RIDGE_FIELD, cam=MSL, mood='day', moods=[{'t': [S('b1', 'If the same'), S('b1', 'the tops are')], 'to': 'dull'}], clouds=[{**CR, 'o': 0, 'to': [{'t': [S('b1', 'If the same'), S('b1', 'the tops are')], 'o': 1}]}],
               marks=[mk('level', [S('b1', 'So the cloud'), '@end'], y=4.98, x0=-9, x1=10.4, z=1.6), mk('dim', [S('b1', 'So the cloud'), '@end'], a=[8.9, .02, 2.4], b=[8.9, 4.95, 2.4], color='hot'), mk('dim', [S('b1', 'The ridge tops'), S('b1', 'If the same', .6)], a=[-6.6, .02, 2.4], b=[-6.6, 5.78, 2.4])],
               words=[word([S('b1', 'So the cloud'), '@end'], 'Cloud base', (8.9, 2.9, 2.4), num='near 5,000 ft', nt=S('b1', '5,000'), dx=-262, dy=0, line=False, kind='hot'), word([S('b1', 'The ridge tops'), S('b1', 'If the same', .6)], 'Ridge tops', (-6.6, 3.4, 2.4), num='5,800 ft', nt=S('b1', '5,800'), dx=205, dy=0, line=False), word([S('b1', 'the tops are'), '@end'], 'Hidden?', (0, 5.5, 2.4), dy=0, line=False, kind='big no'), word([S('b1', 'above sea level'), '@end'], 'Sea level', (1.2, .02, 2.4), dy=30, line=False)],
               cards=[strip(A2, [gsay(S('b1', 'Broken at'), 'sky1', 'Broken at 3,500 feet', 'above Cedar Flats')], .1, S('b1', 'The ridge tops', -.1), y=30, had=['type', 'stn', 'time', 'auto', 'wind', 'vis'])]), [b1], sfx=WIND)
    c1 = v.line('c1', 'You need a pilot who was there. Here is one. O V is where: 13 miles from X Y Z, on the {275|two seven five} bearing. The foot of the ridge. T M is when: 17 35 Zulu. F L is how high: zero four five means 4,500 feet above sea level.', 'awh-24-26', 'awh-24-27', 'awh-24-28')
    v.sh('TEACH', 'Where, when, how high', 'The training area from above: a line runs out from KXYZ to the west and stops at the foot of the ridge; the pilot report below, a group at a time',
         {'map': {'view': [-46, -19.5, 62], 'wash': .10, 'apts': []}, 'scaled': False, 'marks': [mk('arrow', [S('c1', '13 miles'), '@end'], a=[0, 0, 0], b=[*HERE_P1, 0], w=13), mk('ring', [S('c1', 'bearing'), '@end'], p=HERE_P1, r=64, ry=64, color='hot')],
          'words': [word([.2, '@end'], 'KXYZ', (0, 0), dx=60, dy=-90, kind='big'), word([S('c1', '13 miles'), '@end'], 'Out here', (HERE_P1[0] / 2, HERE_P1[1] / 2), num='13 NM', dx=20, dy=-90, line=False, kind='hot'), word([S('c1', 'The foot'), '@end'], 'Foot of the ridge', HERE_P1, dx=-60, dy=-150, kind='big hot'), word([S('c1', 'T M is'), '@end'], 'When', xy=[1660, 130], num='1735Z', nt=S('c1', '17 35'), kind='big'), word([S('c1', 'F L is'), '@end'], 'How high', xy=[1630, 250], num='4,500 ft', nt=S('c1', '4,500'), kind='big')],
          'cards': [pi(P1, [gsay(S('c1', 'O V is'), 'ov', 'OV: where', '13 miles out, bearing 275'), gsay(S('c1', 'T M is'), 'tm', 'TM: when', '1735 Zulu'), gsay(S('c1', 'F L is'), 'fl', 'FL: how high', '4,500 feet above sea level')], S('c1', 'Here is one', -.3))]}, [c1], sfx=QUIET)
    d1 = v.line('d1', 'T P is the airplane: a Cessna 172, like yours. T B: moderate turbulence. And the remarks: ridge tops hidden, cloud near the level of the pass, turned back. One pilot told you more than two airports. So the pass is not for you today. Wait for the cloud to lift, or stay on this side.', 'awh-24-28', 'awh-19-1')
    v.sh('TEACH', 'What the pilot found', '3D slice of the ridge with cloud down on its top: another Cessna comes in low from the right, bumps, and turns back; the last part of the report below',
         scene(land=RIDGE_FIELD, cam={'pos': [2.6, 3.9, 19], 'at': [2.6, 3.3, 0], 'fov': 27}, mood='dull', clouds=[{**CR, 'y': 4.4}, {'id': 'fog1', 'x': -.2, 'y': 3.9, 'z': 2.6, 'w': 8, 'sy': 1.3, 'o': .7}], flow=wind([.3, '@end'], b=1.45, rows=((0, 2.2), (.8, 1.6))),
               planes=[plane((0, (9.4, 4.3, 1.9), {'yaw': 180}), (S('d1', 'T B'), (6.6, 4.4, 1.9), {'yaw': 180}), (S('d1', 'cloud near'), (4.4, 4.3, 1.7), {'yaw': 180}), (S('d1', 'turned back', .4), (3.7, 4.3, .8), {'yaw': 90, 'roll': -28}), ('@end', (8.0, 4.3, .2), {'yaw': 0}), k=3.4, curve=True, shake=[{'t': [S('d1', 'T B'), S('d1', 'And the remarks')], 'to': 1}])],
               words=[word([S('d1', 'ridge tops hidden'), '@end'], 'Tops hidden', (-.2, 5.2, 2.6), dy=0, line=False, kind='big no'), word([S('d1', 'So the pass'), '@end'], 'Not today', xy=[1640, 120], kind='big no')],
               cards=[pi(P1, [gsay(S('d1', 'T P is'), 'tp', 'TP: the airplane', 'a Cessna 172'), gsay(S('d1', 'T B'), 'tb', 'TB: moderate turbulence'), gsay(S('d1', 'And the remarks'), 'rm', 'Remarks', 'tops hidden, turned back')], .1, had=['ua', 'ov', 'tm', 'fl'])]), [d1], sfx=GUSTY)
    e1 = v.line('e1', 'On another day, there is a storm. Three pictures, taken at the same time. Radar shows only rain. The visible satellite picture shows all the cloud, but only in daylight. Infrared shows temperature: the coldest tops are the highest. It works day and night.', 'awh-15-1', 'awh-24-45', 'awh-24-47')
    v.sh('TEACH', 'Three pictures of one storm', 'The training area from above, three times: the radar echo of a storm, then the visible satellite picture with much more cloud, then the infrared picture where the storm top is brightest',
         {'map': {'view': MAP, 'wash': .10, 'radar': [{'t': [.3, S('e1', 'The visible', -.1)], 'cells': RADAR}], 'sat': [{'t': [S('e1', 'The visible', -.3), S('e1', 'Infrared', .3)], 'kind': 'vis', 'cells': SAT['vis']}, {'t': S('e1', 'Infrared', -.3), 'kind': 'ir', 'cells': SAT['ir']}], 'apts': []}, 'scaled': False,
          'words': [word([.2, '@end'], 'KXYZ', (0, 0), dx=130, dy=-50), word([S('e1', 'Radar shows', -.3), S('e1', 'The visible', -.1)], 'Radar: rain only', xy=[390, 130], kind='big hot'), word([S('e1', 'The visible'), S('e1', 'Infrared', -.1)], 'Visible: all the cloud', xy=[450, 130], kind='big hot'), word([S('e1', 'but only in'), S('e1', 'Infrared', -.1)], 'Daylight only', xy=[330, 250], kind='big'), word([S('e1', 'Infrared'), '@end'], 'Infrared: temperature', xy=[460, 130], kind='big hot'), word([S('e1', 'the coldest'), '@end'], 'Coldest = highest', (-15, 36), dx=560, dy=60, kind='big'), word([S('e1', 'It works'), '@end'], 'Day and night', xy=[340, 250], kind='big')]}, [e1], sfx=QUIET)
    v.save()


def v5():
    v = WX(F + '/v5', 'wx-4-v5', 4, 5, 'Mistakes and recap', 'What the report does not say', music=4, poster=8.0); S, E = v.S, v.E
    a1 = v.line('a1', 'Mistake 1: a clear sky means smooth air. This sky is clear. But the wind is 32 knots across the ridge, and the air behind it is rolling. Dry air just makes no cloud to show you. So check the wind up at the ridge. 20 knots or more: expect rough air.', 'awh-16-16', 'awh-19-10')
    v.sh('TEACH', 'Clear is not smooth', '3D slice of a ridge under a clear blue sky: the air looks empty, then the wind and the rolling air behind the ridge are drawn in; the Cessna is thrown about',
         scene(land=RIDGE, cam=WIDE, mood='noon', flow=[*wind([S('a1', 'But the wind', -.2), '@end']), *rotor([S('a1', 'and the air behind'), '@end'])], planes=[plane((0, (11.6, 2.3, 1.9), {'yaw': 180}), (S('a1', 'and the air behind'), (7.6, 2.2, 1.9), {'yaw': 180}), ('@end', (5.2, 1.3, 1.9), {'yaw': 180, 'pitch': 6}), k=2.6, shake=[{'t': [S('a1', 'and the air behind', .5), '@end'], 'to': 1}])],
               words=[chip('Mistake 1'), word([S('a1', 'This sky'), S('a1', 'But the wind')], 'Clear sky', xy=[960, 160], kind='big'), word([S('a1', '32 knots'), '@end'], 'Wind', (-4.6, 2.6, 1.6), num='32 knots', dx=-20, dy=-150, line=False, kind='big'), word([S('a1', '20 knots'), '@end'], 'Watch for', xy=[960, 150], num='20 knots or more', kind='big hot'), word([S('a1', 'is rolling'), '@end'], 'Rolling air', (5.6, .8, 2.3), dx=290, dy=90, kind='big no')]), [a1], sfx=GUSTY)
    b1 = v.line('b1', 'Mistake 2: a pilot said no ice, so there is none. Look closer. It is almost three hours old. It was 30 miles north. The airplane was at 8,500 feet, on top of the cloud, and it was an airliner. You will be at 5,500, inside the cloud.', 'awh-24-26', 'awh-24-28')
    FL = {'kind': 'field', 'airport': True, 'seed': 5, 'landmarks': lms()[:2], 'base': 1.45, 'floor': 0}
    v.sh('TEACH', 'No ice, but where?', '3D from the side: a thick layer of cloud; a small jet symbol marks the report high above it; the Cessna is inside the layer; the report below, a group at a time',
         scene(land=FL, cam={'pos': [0, 5.0, 24], 'at': [0, 4.0, 0], 'fov': 27}, mood='over', clouds=[cloudblock(4.25, 6.8, .4)], planes=[plane((0, (-4.6, 5.5, 1.7), {'yaw': 0}), ('@end', (-1.2, 5.5, 1.7), {'yaw': 0}), k=2.4, t=[S('b1', 'You will be', -.6), '@end'])],
               marks=[mk('ring', [S('b1', 'The airplane was'), '@end'], p=[4.6, 8.5, 1.0], r=44, ry=44, color='hot')],
               words=[chip('Mistake 2'), word([S('b1', 'at 8,500'), '@end'], 'The report', (4.6, 8.5, 1.0), num='8,500 ft', dx=-20, dy=125, kind='big'), word([S('b1', 'on top'), '@end'], 'On top: no cloud', (4.6, 8.5, 1.0), dx=-260, dy=0, line=False), word([S('b1', '5,500'), '@end'], 'You', (-2.0, 5.5, 1.7), num='5,500 ft', dx=-260, dy=10, kind='big no')],
               cards=[pi(P3, [gsay(S('b1', 'said no ice'), 'ic', 'No ice'), gsay(S('b1', 'It is almost'), 'tm', 'Almost 3 hours old'), gsay(S('b1', 'It was 30'), 'ov', '30 miles north'), gsay(S('b1', 'at 8,500'), 'fl', '8,500 feet'), gsay(S('b1', 'on top of'), 'rm', 'On top of the cloud'), gsay(S('b1', 'an airliner'), 'tp', 'An airliner')], S('b1', 'a pilot said', -.2))]), [b1], sfx=CRUISE)
    c1 = v.line('c1', 'Mistake 3: mixing up the heights. A pilot report counts from sea level. Zero five zero is 5,000 feet, but only 3,550 above this ground. Cloud heights in an airport report count from the airport.', 'awh-24-15', 'awh-24-28')
    v.sh('TEACH', 'From sea level or from the airport?', '3D from the side, cut down to sea level: one measure from sea level to an airplane, one from the ground to it, then one from the airport to a cloud',
         scene(land=FL, cam={'pos': [0, 3.4, 18], 'at': [0, 3.2, 0], 'fov': 27}, mood='day', clouds=[{'id': 'cu4', 'x': 5.2, 'y': 4.3, 'z': 0, 'w': 4.2, 'sh': True}, {'id': 'cu2', 'x': 1.6, 'y': 4.4, 'z': -3, 'w': 3.4}], planes=[plane((0, (-3.6, 5.0, 1.2), {'yaw': 0}), ('@end', (-2.4, 5.0, 1.2), {'yaw': 0}), k=2.4)],
               marks=[mk('dim', [S('c1', 'A pilot report'), '@end'], a=[-4.6, .02, 2.45], b=[-4.6, 4.95, 2.45], color='hot'), mk('dim', [S('c1', 'but only'), '@end'], a=[-2.2, 1.47, 2.0], b=[-2.2, 4.75, 2.0]), mk('dim', [S('c1', 'Cloud heights'), '@end'], a=[5.0, 1.47, 1.6], b=[5.0, 4.3, 1.6], color='ok')],
               words=[chip('Mistake 3'), word([S('c1', 'A pilot report'), '@end'], 'From sea level', (-4.6, 1.0, 2.45), num='5,000 ft', nt=S('c1', '5,000'), dx=240, dy=0, line=False, kind='hot'), word([S('c1', 'but only'), '@end'], 'Above the ground', (-2.2, 3.1, 2.0), num='3,550 ft', nt=S('c1', '3,550'), dx=210, dy=0, line=False), word([S('c1', 'Cloud heights'), '@end'], 'From the airport', (5.0, 2.7, 1.6), dx=-190, dy=0, line=False, kind='ok'), word([S('c1', 'counts from sea'), '@end'], 'Sea level', (1.2, .02, 2.4), dy=30, line=False)]), [c1], sfx=CRUISE)
    d1 = v.line('d1', 'Mistake 4: nothing on the radar, so no cloud. Radar only shows rain. Look at the satellite, and there it is: cloud, right at the ridge.', 'awh-15-1', 'awh-24-45')
    v.sh('TEACH', 'Empty radar is not clear sky', 'The training area from above: the radar shows nothing over the ridge; then the satellite picture shows a patch of cloud there',
         {'map': {'view': MAP, 'wash': .10, 'radar': [{'t': [.2, S('d1', 'Look at', .2)], 'cells': RADAR}], 'sat': [{'t': S('d1', 'Look at', -.2), 'kind': 'vis', 'cells': SAT['vis']}], 'apts': []}, 'scaled': False, 'marks': [mk('ring', [S('d1', 'nothing on'), '@end'], p=[-30.2, 19.6], r=160, ry=160, color='hot')],
          'words': [chip('Mistake 4'), word([S('d1', 'nothing on'), S('d1', 'Look at')], 'Radar: nothing here', (-30.2, 19.6), dy=210, line=False, kind='big'), word([S('d1', 'and there'), '@end'], 'Cloud', (-30.2, 19.6), dy=210, line=False, kind='big no'), word([.2, '@end'], 'KXYZ', (0, 0), dx=130, dy=-50)]}, [d1], sfx=QUIET)
    e1 = v.line('e1', 'And one clue to use. T C U in an airport report is a towering cloud, growing toward a storm. A person saw it. The automatic sensor only reads the height of cloud right above it.', 'awh-24-17', 'awh-22-2')
    v.sh('TEACH', 'TCU: somebody saw it', '3D from the airport: a tall white cloud grows in the distance to the left; the report below with TCU lit up',
         scene(land={'kind': 'field', 'airport': True, 'seed': 5, 'hill': False, 'landmarks': lms()[:2]}, cam={'pos': [2.4, 1.3, 9.5], 'at': [-1.4, 2.5, -10], 'fov': 36}, mood='day', haze=.008, storm={'x': -7.0, 'y': 1.9, 'z': -24, 'w': 17, 'u': [[0, .45], ['@end', .95]]}, socks=[sock((-.9, 0, 1.6), .5, frm=160, kt=8)],
               words=[word([S('e1', 'is a towering'), '@end'], 'Towering cumulus', (-6.6, 6.0, -24), dx=470, dy=0, kind='big hot'), word([S('e1', 'A person'), '@end'], 'Seen by a person', xy=[1560, 190], kind='big')],
               cards=[strip(T0, [gsay(S('e1', 'T C U'), ['sky1', 'rmk2'], 'TCU: towering cumulus')], .1, rmk=True, had=['type', 'stn', 'time'])]), [e1], sfx=WIND)
    f1 = v.line('f1', 'So: wind across a ridge means rough air behind it. Cloud below freezing means ice, and you get out of it. Place every pilot report: where, when, how high, what airplane. And an airport report only speaks for its airport.')
    v.sh('LIST', 'Recap', 'A board with the four points', board('Remember', [item(S('f1', 'wind across'), 'Wind across a ridge: rough air behind it', big='1'), item(S('f1', 'Cloud below'), 'Cloud below freezing: ice, get out', big='2'), item(S('f1', 'Place every'), 'Place every pilot report', 'where, when, how high, what airplane', big='3', tb=S('f1', 'where, when')), item(S('f1', 'And an airport'), 'An airport report speaks for its airport', big='4')], cols=2), [f1], demo='wboard')
    v.save()


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
