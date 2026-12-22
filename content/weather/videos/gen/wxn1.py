"""Section 6 (Weather) videos, module 1: the airport weather report (5 videos), second version. Writes 01-metar/v1..v5/video.json.
Facts: AWH FAA-H-8083-28B (2026) p. 3-15, 24-5 to 24-19; 14 CFR 91.103; ACS 6C PA.I.C. Reports: Study's day S1."""
import sys
from wxn import *
F = '01-metar'
M1 = rep('METAR KXYZ 081753Z 32012G20KT 5SM -RA BKN030 OVC050 09/06 A2985 RMK AO2')
SP = rep('SPECI KXYZ 081826Z 33015G25KT 3SM RA BR BKN012 OVC030 08/07 A2987 RMK AO2')
M2 = rep('METAR KXYZ 081853Z 33014G22KT 4SM -RA BR SCT010 BKN018 OVC035 08/06 A2988 RMK AO2')
C5, D5 = ovc(5)
WET = dict(ceil=[C5], clouds=[D5, *bkn(3)], rain=[rain()])
NW = lambda t, y=.5, z=1.0, **kw: [flow([(-7.5, y + dy, z - 2 - dz), (-3, y + dy, z - 1.2 - dz), (2, y + dy, z + .2 - dz), (7.5, y + dy, z + 1.4 - dz)], t=t, n=7, sp=3.2, w=8, len=1.6, wob=.14, color='#FFFFFF', **kw) for dy, dz in ((0, 0), (.35, 1.4))]
PARK = [plane((0, (.02, .075, 1.1), {'yaw': 90}), (400, (.02, .075, 1.1), {'yaw': 90}), k=1.15, prop=False)]


def v1():
    v = WX(F + '/v1', 'wx-1-v1', 1, 1, 'Why it matters', 'One line that tells you the weather', music=0, poster=15.6); S, E = v.S, v.E
    a1 = v.line('a1', 'You want to go flying. It is raining, the clouds are low, and the wind is gusting. You can see that much. But how low are the clouds? How strong are the gusts? You cannot measure that by looking.')
    v.sh('SCENE', 'Can you fly today?', '3D: a gray, rainy day at the airport; low cloud, the wind sock swinging, the Cessna waiting on the runway; the camera moves in slowly',
         scene(cam={'pos': [-.95, .56, 4.6], 'at': [.32, 1.0, -4.6], 'fov': 40}, cams=[{'t': [0, 15], 'pos': [-.7, .48, 3.8], 'at': [.3, 1.0, -5]}], land={**FIELD, 'landmarks': EYE_LM}, mood='dull', haze=.03, ceil=[{'y': 2.7, 'z': [60, -120], 'drift': .012}], rain=[rain(k=.5, top=2.8, w=22, z=1.8, y0=-.7)], planes=[plane((0, (.02, .075, 1.0), {'yaw': 90}), (99, (.02, .075, 1.0), {'yaw': 90}), k=1.15, prop=False)], socks=[sock((.62, 0, 1.6), .42)],
               words=[word([S('a1', 'But how low'), '@end'], 'How low?', (-.9, 2.4, -6), dx=-150, dy=-60, kind='big'), word([S('a1', 'How strong'), '@end'], 'How strong?', (.62, .5, 1.6), dx=-40, dy=-190, kind='big')]), [a1], sfx=GUSTY)
    b1 = v.line('b1', 'The airport measures it for you, and sends it out in one line. It is called a METAR: the routine weather report, made near the top of every hour.', 'awh-24-6')
    b2 = v.line('b2', 'It looks like a secret code. But every piece is something real, right outside. This piece is the wind.', 'awh-24-10')
    b3 = v.line('b3', 'This one is how far you can see. This one is the weather: light rain. And these two are the clouds.', 'awh-24-11', 'awh-24-12', 'awh-24-15')
    v.sh('TEACH', 'What a METAR is', '3D from the side: the same field, two cloud layers and rain. The report sits below in big type; each piece lights up with the thing it describes',
         scene(cam=REPORT, mood='dull', **WET, planes=PARK, socks=[sock((-4.35, 0, 1.6), 1.0)], push=push(1, 1.04, 50, 60),
               flow=NW([S('b2', 'This piece'), S('b3', 'This one is how')]),
               marks=[mk('ring', [S('b2', 'This piece'), S('b3', 'This one is how')], p=[-4.15, 1.2, 1.6], r=120), mk('dim', [S('b3', 'This one is how'), S('b3', 'This one is the')], a=[0, .08, 1.5], b=[-5, .3, -22], one=True),
                      level([S('b3', 'And these two'), '@end'], 3), level([S('b3', 'And these two'), '@end'], 5, z=.8)],
               words=[word([S('b2', 'This piece'), S('b3', 'This one is how')], 'Wind', (-4.15, 1.2, 1.6), dx=230, dy=-70, kind='big'), word([S('b3', 'This one is how'), S('b3', 'This one is the')], 'How far you can see', (-5, 1.0, -22), dx=120, dy=-120, kind='big'), word([S('b3', 'light rain'), S('b3', 'And these two')], 'Rain', (3.4, 1.7, .8), dx=0, dy=-60, line=False, kind='big'), word([S('b3', 'And these two'), '@end'], 'Clouds', (0, 4, .2), dy=0, line=False, kind='big')],
               cards=[strip(M1, [gsay(S('b1', 'METAR'), 'type', 'METAR', 'the routine weather report, every hour'), gsay(S('b2', 'This piece'), 'wind', 'Wind'), gsay(S('b3', 'This one is how'), 'vis', 'Visibility', 'how far you can see'), gsay(S('b3', 'This one is the'), 'wx', 'Weather', 'light rain'), gsay(S('b3', 'And these two'), ['sky1', 'sky2'], 'Clouds', 'how much of the sky, and how high')], t=.1, hold=1)]), [b1, b2, b3], sfx=WIND)
    c1 = v.line('c1', 'Cloud heights are measured up from the airport, not from sea level. Here, the lowest big layer is 3,000 feet above the runway. That is all the room you have to fly in.', 'awh-24-15')
    v.sh('TEACH', 'Heights from the ground up', '3D from the side: a ruler stands on the field, and the cloud layer sits at 3,000 feet on it; the Cessna flies underneath',
         scene(cam=SIDE, mood='dull', **WET, planes=[plane((0, (-6.6, 1.5, 1.2)), (16, (2.6, 1.7, 1.2)), k=2.4)],
               marks=[ruler([.2, '@end'], 5), level([S('c1', '3,000'), '@end'], 3), mk('dim', [S('c1', 'That is all the'), '@end'], a=[3.9, 0, 1.0], b=[3.9, 3, 1.0])],
               words=[word([S('c1', '3,000'), '@end'], 'Lowest big layer', (-5.7, 3, .8), num='3,000 ft', dx=300, dy=-70), word([S('c1', 'That is all the'), '@end'], 'Your room to fly', (3.9, 1.5, 1.0), dx=0, dy=-150, line=False)]), [c1], sfx=CRUISE)
    d1 = v.line('d1', 'But remember: a report is a look at the past. This one was made at 17 53. Thirty-three minutes later, the cloud had come down to 1,200 feet, and the airport sent a special report, called a SPECI.', 'awh-24-6', 'awh-24-9')
    v.sh('TEACH', 'It is already old', '3D from the side: the cloud sinks from 3,000 to 1,200 feet while the report below changes from a METAR to a SPECI',
         scene(cam=REPORT, mood='dull', moods=[{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'to': 'grey'}], ceil=[{**C5, 'to': [{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'y': 3}]}],
               clouds=[{**D5, 'to': [{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'y': 3}]}, *bkn(3, to=[{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'y': 1.2}])], rain=[rain(.7, to=[{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'k': 1, 'y1': 1.4}])], planes=PARK, socks=[sock()],
               marks=[mk('level', [S('d1', 'This one'), '@end'], y=3, x0=-5.7, x1=6.6, z=.2, to=[{'t': [S('d1', 'Thirty-three'), E('d1', '1,200 feet,')], 'y': 1.2}])],
               words=[word([S('d1', '1,200'), '@end'], 'Cloud now', (-5.7, 1.2, .2), num='1,200 ft', dx=250, dy=-74)],
               cards=[strip(M1, [gsay(.1, 'type', 'METAR', 'a look at the past'), gsay(S('d1', '17 53'), 'time', 'Made at 17:53', 'every report has a time on it')], .1, S('d1', 'Thirty-three'), had=['wind', 'vis', 'wx', 'sky1', 'sky2']), strip(SP, [gsay(S('d1', 'Thirty-three'), 'type', 'SPECI', 'a new report'), gsay(S('d1', '1,200'), 'sky1', 'Cloud at 1,200 feet'), gsay(S('d1', 'special report'), 'type', 'SPECI', 'a special report, sent when the weather changes')], S('d1', 'Thirty-three', .1))]), [d1], sfx=GUSTY)
    e1 = v.line('e1', 'The rules expect you to check. Before a flight, the pilot in command must become familiar with all available information. Away from the airport, that includes weather reports and forecasts.', 'cfr-91-103')
    e2 = v.line('e2', 'And on the private pilot checkride, you will read these reports and make the call: go, or no-go.', 'acs-wx')
    v.sh('TEACH', 'Your job as pilot in command', '3D: the Cessna on the runway with the weather ahead; the rule and the checkride task are listed beside it',
         scene(cam={'pos': [-1.35, .55, 3.6], 'at': [1.5, .75, -4], 'fov': 40}, land={**FIELD, 'landmarks': EYE_LM}, mood='dull', haze=.03, ceil=[{'y': 2.7, 'z': [60, -120], 'drift': .012}], planes=[plane((0, (-.42, .11, 1.15), {'yaw': 62}), (99, (-.42, .11, 1.15), {'yaw': 62}), k=1.9, prop=False)], push=push(1, 1.05, 30, 70),
               cards=[card('terms', [1000, 110, 850], S('e1', 'Before a flight'), fs=42, items=[item(S('e1', 'Before a flight'), 'The rule (91.103)', 'Know all available information. Away from the airport: weather reports and forecasts too.', num='', tn=0), item(S('e2', 'checkride'), 'The checkride', 'Read the reports. Decide: go, or no-go.')])]), [e1, e2], sfx=WIND)
    f1 = v.line('f1', 'In this module: the words you need, the code piece by piece, a real change in the weather, and the mistakes people make.')
    v.sh('LIST', 'In this module', 'A board of the four videos that follow', board('In this module', [item(S('f1', 'the words'), 'The words', big='1'), item(S('f1', 'the code'), 'The code, piece by piece', big='2'), item(S('f1', 'a real change'), 'A real change', big='3'), item(S('f1', 'the mistakes'), 'The mistakes', big='4')], cols=2), [f1], demo='wboard')
    v.save(lead=1.8)


def v2():
    v = WX(F + '/v2', 'wx-1-v2', 1, 2, 'Key terms', 'The words inside a weather report', music=1, poster=64.0); S, E = v.S, v.E
    a1 = v.line('a1', 'Weather reports use one clock for the whole world. It is called Zulu time, and it ends with a Z. When it is 17 53 Zulu here, your watch says 10 53 in the morning.', 'awh-24-9')
    v.sh('TEACH', 'Zulu time', '3D: the airport in the morning; above it one clock line shows Zulu time on top and local time below',
         scene(cam={**SIDE, 'at': [0, 2.4, 0]}, mood='dull', **WET, planes=PARK, socks=[sock()], dim=[{'t': [.2, '@end'], 'k': .25}],
               cards=[{'type': 'tline', 't': S('a1', 'It is called'), 'box': [90, 170, 1740], 'title': 'Zulu time', 'fs': 46, 'from': 12, 'to': 24, 'step': 3, 'off': -7, 'local': S('a1', 'your watch says'), 'bars': [], 'cur': [{'t': S('a1', '17 53'), 'h': 17.883}], 'lab': '17:53 Zulu', 'rows': 1, 'rh': 60}],
               words=[word([S('a1', '10 53'), '@end'], 'Your watch', xy=[872, 640], num='10:53 AM', kind='big')]), [a1], sfx=WIND)
    b1 = v.line('b1', 'The wind is named for where it comes from. The direction is measured from true north, and the speed is in knots. This wind comes from 320 degrees, the north-west.', 'awh-24-10')
    b2 = v.line('b2', 'A gust means the speed is jumping: at least 10 knots between the peaks and the lulls. Here it is 12 knots, with gusts to 20.', 'awh-24-10')
    v.sh('TEACH', 'Wind and gusts', '3D from above the runway: north at the top, the wind streaming in from the north-west across the runway and the wind sock',
         scene(land=OPEN, cam={'pos': [0, 9.4, 5.6], 'at': [.1, 0, -.95], 'fov': 27}, mood='dull', socks=[sock((-1.2, 0, .6), 1.25, kt=12, to=[{'t': [S('b2', 'A gust'), S('b2', 'A gust', .8)], 'kt': 21}, {'t': [S('b2', 'at least'), S('b2', 'at least', .8)], 'kt': 11}, {'t': [S('b2', 'between'), S('b2', 'between', .8)], 'kt': 21}])],
               planes=PARK, flow=[flow([(-4.4 + dx, .4, -4.6 + dz), (-1.6 + dx, .4, -2.2 + dz), (1.6 + dx, .4, .6 + dz), (4.6 + dx, .4, 3.2 + dz)], t=[S('b1', 'where it comes'), '@end'], n=6, sp=3.4, w=8, len=1.5, wob=.2, color='#FFFFFF') for dx, dz in ((0, 0), (2.2, -.4), (-2.2, .5))],
               marks=[mk('arrow', [S('b1', 'true north'), '@end'], xy=True, a=[250, 960], b=[250, 720], color='ink', w=17), mk('arrow', [S('b1', '320'), '@end'], a=[-3.3, .1, -3.6], b=[-1.55, .1, -2.05], color='hot', w=17)],
               words=[word([S('b1', 'true north'), '@end'], 'True north', xy=[250, 665]), word([S('b1', '320'), '@end'], 'Wind from', (-3.3, .1, -3.6), num='320°', dx=10, dy=-64, line=False), word([S('b2', '12 knots'), '@end'], 'Speed', xy=[1450, 250], num='12 knots', kind='big'), word([S('b2', 'gusts to'), '@end'], 'Gusts', xy=[1450, 360], num='20 knots', nt=S('b2', '20.'), kind='big')]), [b1, b2], sfx=GUSTY)
    c1 = v.line('c1', 'Visibility is how far you can see, in statute miles. At a staffed station they report the prevailing visibility: the farthest you can see around at least half the horizon.', 'awh-24-11')
    c2 = v.line('c2', 'At 5 miles, you can still make out the wind turbines, 5 miles away. The power plant, 7 miles away, is gone.', 'awh-24-11')
    v.sh('TEACH', 'Visibility', '3D from the end of the runway, looking at landmarks 1, 2, 5 and 7 miles away; the air thickens until the farthest one is gone',
         scene(land={**FIELD, 'landmarks': EYE_LM}, cam=FAR, mood='dull', haze=.008, hazes=[{'t': [S('c1', 'At a staffed'), S('c2', 'The power plant', .8)], 'to': .08}], ceil=[{'y': 3, 'z': [60, -120]}],
               words=[word([S('c2', 'the wind turbines'), '@end'], 'Wind turbines', (-4.3, 2.3, -26.4), num='5 miles', nt=S('c2', '5 miles away'), dx=-90, dy=-150), word([.8, S('c2', 'The power plant')], 'Power plant', (1.4, 1.9, -37), dx=60, dy=-140), word([S('c2', 'The power plant'), '@end'], 'Power plant: gone', (1.4, 1.9, -37), num='7 miles', nt=S('c2', '7 miles away'), dx=170, dy=-140, kind='no')]), [c1, c2], sfx=WIND)
    d1 = v.line('d1', 'Cloud is counted in eighths of the sky. Few: 1 or 2 eighths. Scattered: 3 or 4. Broken: 5 to 7. Overcast: all 8. Those last two cover more than half of the sky.', 'awh-24-16')
    n = [('Few', 'FEW', S('d1', 'Few'), '1 to 2', S('d1', '1 or 2'), 2), ('Scattered', 'SCT', S('d1', 'Scattered'), '3 to 4', S('d1', '3 or 4'), 4), ('Broken', 'BKN', S('d1', 'Broken'), '5 to 7', S('d1', '5 to 7'), 7), ('Overcast', 'OVC', S('d1', 'Overcast'), 'all 8', S('d1', 'all 8'), 8)]
    v.sh('TEACH', 'How much of the sky', 'The sky as a disc cut in eight slices, filling with cloud: few, scattered, broken, overcast, with the code for each',
         flat('sky', cards=[{'type': 'sky8', 't': .2, 'box': [110, 120, 840], 'fs': 40, 'steps': [{'t': q[2], 'n': q[5]} for q in n]}, card('bigs', [1000, 200, 830], .2, title='Eighths of the sky covered', fs=52, items=[{'t': q[2], 'a': q[0], 'b': q[3], 'tb': q[4], 'on': [q[2], (n[i + 1][2] if i < 3 else None)]} for i, q in enumerate(n)])]), [d1])
    e1 = v.line('e1', 'The most important word is ceiling: the lowest layer that is broken or overcast. A few clouds, or scattered clouds, are never a ceiling. You can go around them.', 'awh-24-16')
    v.sh('TEACH', 'The ceiling', '3D from the side: scattered cloud low down and a broken layer above it; the ceiling line is drawn on the broken layer, not on the scattered one',
         scene(cam=SIDE, land=OPEN, mood='day', clouds=[*sct(1.9), *bkn(3.4)], planes=[plane((0, (-6.6, .95, 1)), (6, (-3.2, 1.2, 1), {'pitch': 7}), (10, (-1.5, 2.5, 1), {'pitch': 9}), (16, (3.4, 2.75, 1)), k=2.2, curve=True)],
               marks=[level([S('e1', 'the lowest layer'), '@end'], 3.4), mk('badge', [S('e1', 'never a ceiling'), '@end'], p=[-4.4, 2.3, .3], ok=False, r=34), mk('badge', [S('e1', 'never a ceiling'), '@end'], p=[.4, 2.3, .4], ok=False, r=34)],
               words=[word([S('e1', 'the lowest layer'), '@end'], 'Ceiling', (4.7, 3.4, .2), dx=0, dy=80, line=False, kind='big hot'), word([S('e1', 'broken'), '@end'], 'Broken', (-3.4, 4.35, 0), dy=0, line=False), word([S('e1', 'scattered'), '@end'], 'Scattered', (-4.4, 1.7, 0), dy=0, line=False)]), [e1], sfx=CRUISE)
    f1 = v.line('f1', 'Last, two temperatures. The air temperature, and the dewpoint: how cool the air must get before it is full of water. The gap between them is the spread. Small spread, moist air. No spread, and you get fog or cloud.', 'awh-24-18', 'awh-18-2')
    v.sh('TEACH', 'Dewpoint and spread', '3D: evening air over the field cools until fog appears; two thermometers beside it close together',
         scene(land={'kind': 'valley', 'airport': True, 'seed': 5, 'landmarks': lms()[:1]}, cam={'pos': [1.9, 1.5, 15], 'at': [2.6, 1.6, 0], 'fov': 27}, mood='dusk', moods=[{'t': [S('f1', 'how cool'), S('f1', 'fog or cloud')], 'to': 'dawn'}], clouds=[valley_fog(0, to=[{'t': [S('f1', 'Small spread'), S('f1', 'fog or cloud', .6)], 'o': .95}])],
               cards=[{'type': 'thermo', 't': S('f1', 'The air'), 'box': [1290, 150, 520], 'fs': 34, 'range': [-2, 22], 'h': 460, 'temp': [[S('f1', 'Small spread'), 17], [S('f1', 'fog or cloud'), 8]], 'dew': [[0, 8]], 'gap': S('f1', 'The gap')}],
               words=[word([S('f1', 'The gap'), S('f1', 'No spread')], 'Spread', xy=[1550, 620], kind='hot'), word([S('f1', 'fog or cloud'), '@end'], 'Fog', (-1.5, .5, 1.6), dx=-120, dy=-190, kind='big')]), [f1], sfx=QUIET)
    v.save(lead=1.8)


def v3():
    v = WX(F + '/v3', 'wx-1-v3', 1, 3, 'How it works', 'Read a METAR in order', music=2, poster=39.5); S, E = v.S, v.E
    st = lambda say, prev, **kw: strip(M1, say, .05, lit=[], **kw)
    done = lambda *k: [gsay(-1, list(k))]
    a1 = v.line('a1', 'A METAR always comes in the same order. Learn the order once, and you can read any airport in the country. First, the name: METAR, for KXYZ. The K means it is in the United States.', 'awh-24-7', 'awh-24-9')
    a2 = v.line('a2', 'Then the time. The first two numbers are the day of the month: the 8th. The rest is the clock: 17 53 Zulu.', 'awh-24-9')
    v.sh('TEACH', 'Name and time', '3D from the side: the airport under low cloud with the report below it; the station and time groups light up',
         scene(cam=REPORT, mood='dull', **WET, planes=PARK, socks=[sock()], push=push(1, 1.05, 50, 70),
               words=[word([S('a1', 'KXYZ'), '@end'], 'KXYZ', (1.35, .75, -1.8), dx=170, dy=-130, kind='big mono')],
               cards=[strip(M1, [gsay(S('a1', 'METAR, for'), 'type', 'METAR'), gsay(S('a1', 'KXYZ'), 'stn', 'The airport'), gsay(S('a2', 'Then the time'), 'time', 'Day and time'), gsay(S('a2', '8th'), 'time', 'The 8th, at 17:53 Zulu')], .1)]), [a1, a2], sfx=WIND)
    b1 = v.line('b1', 'Next, the wind. Three numbers for the direction it comes from: 320. Then the speed: 12 knots. Then G, for gusts: 20.', 'awh-24-10')
    v.sh('TEACH', 'Wind', '3D close to the wind sock: the wind streams past it from the north-west; the wind group is lit',
         scene(cam={'pos': [-.5, .95, 5.6], 'at': [.1, .72, 0], 'fov': 30}, mood='dull', haze=.03, ceil=[{'y': 2.8, 'z': [60, -120]}], rain=[rain(.7, 2.8, 14, .6)], socks=[sock((-.62, 0, 2.2), .95, kt=13)], planes=PARK, flow=NW(0, .85, 2.0) + NW(0, .5, 1.2),
               words=[word([S('b1', '320'), '@end'], 'From', xy=[1500, 170], num='320°', kind='big'), word([S('b1', '12 knots'), '@end'], 'Speed', xy=[1500, 285], num='12 knots', kind='big'), word([S('b1', 'for gusts'), '@end'], 'Gusts', xy=[1500, 400], num='20 knots', nt=S('b1', '20.'), kind='big')],
               cards=[strip(M1, [*done('type', 'stn', 'time'), gsay(S('b1', 'the wind'), 'wind', 'Wind'), gsay(S('b1', '320'), 'wind', 'Wind from 320°'), gsay(S('b1', '12 knots'), 'wind', 'Wind from 320° at 12 knots'), gsay(S('b1', '20.'), 'wind', 'Wind from 320° at 12 knots, gusting 20')], -1)]), [b1], sfx=GUSTY)
    c1 = v.line('c1', 'Then visibility: 5 statute miles. Then what is falling or floating: R A is rain. A minus sign means light. A plus means heavy. No sign means moderate. Two more to know: B R is mist, and F G is fog.', 'awh-24-11', 'awh-24-12')
    v.sh('TEACH', 'Visibility and weather', '3D from the runway: landmarks fading at 5 miles in light rain; the rain grows heavier and lighter as the signs are named',
         scene(land={**FIELD, 'landmarks': EYE_LM[:3]}, cam={**FAR, 'at': [0, .62, -10]}, mood='dull', haze=.04, ceil=[{'y': 3, 'z': [60, -120]}], rain=[rain(.45, 2.6, 8, .3, to=[{'t': [S('c1', 'A plus'), S('c1', 'heavy', .3)], 'k': 1.6}, {'t': [S('c1', 'No sign'), S('c1', 'moderate', .3)], 'k': .9}, {'t': [S('c1', 'Two more'), S('c1', 'B R', .3)], 'k': .4}])],
               words=[word([S('c1', '5 statute'), S('c1', 'R A')], 'The farthest you can see', (-4.3, 2.3, -26.4), num='5 miles', dx=90, dy=-150)],
               cards=[strip(M1, [*done('type', 'stn', 'time', 'wind'), gsay(S('c1', 'visibility'), 'vis', 'Visibility'), gsay(S('c1', '5 statute'), 'vis', '5 statute miles'), gsay(S('c1', 'what is falling'), 'wx', 'Weather'), gsay(S('c1', 'R A'), 'wx', 'RA: rain'), gsay(S('c1', 'A minus'), 'wx', '-RA: light rain')], -1),
                      card('bigs', [1330, 130, 510], S('c1', 'A minus'), fs=40, items=[{'t': S('c1', 'A minus'), 'a': '-RA', 'b': 'light', 'tone': 'mono'}, {'t': S('c1', 'A plus'), 'a': '+RA', 'b': 'heavy', 'tone': 'mono'}, {'t': S('c1', 'No sign'), 'a': 'RA', 'b': 'moderate', 'tone': 'mono'}, {'t': S('c1', 'B R'), 'a': 'BR', 'b': 'mist', 'tone': 'mono'}, {'t': S('c1', 'F G'), 'a': 'FG', 'b': 'fog', 'tone': 'mono'}])]), [c1], sfx=GUSTY)
    d1 = v.line('d1', 'Now the sky, from the lowest layer up. Three letters say how much. Three numbers say how high, in hundreds of feet above the airport. So add two zeros: broken at 3,000. Broken counts as a ceiling. Above it, overcast at 5,000.', 'awh-24-15', 'awh-24-16')
    v.sh('TEACH', 'Sky', '3D from the side with a height ruler: the broken layer at 3,000 feet is marked as the ceiling, then the overcast at 5,000',
         scene(cam=REPORT, mood='dull', **WET, planes=PARK, socks=[sock()],
               marks=[ruler([S('d1', 'how high'), '@end']), level([S('d1', 'broken at'), '@end'], 3), level([S('d1', 'overcast at'), '@end'], 5, z=.8, color='ink')],
               words=[word([S('d1', 'broken at'), '@end'], 'Broken', (-5.7, 3, .8), num='3,000 ft', dx=250, dy=-62), word([S('d1', 'Broken counts'), '@end'], 'Ceiling', (3.6, 3, .2), dy=66, line=False, kind='hot big'), word([S('d1', 'overcast at'), '@end'], 'Overcast', (-5.7, 5, .8), num='5,000 ft', dx=270, dy=64)],
               cards=[strip(M1, [*done('type', 'stn', 'time', 'wind', 'vis', 'wx'), gsay(S('d1', 'the sky'), ['sky1', 'sky2'], 'Sky', 'lowest layer first'), gsay(S('d1', 'broken at'), 'sky1', 'Broken at 3,000 feet'), gsay(S('d1', 'Broken counts'), 'sky1', 'Broken at 3,000 feet', 'this is the ceiling'), gsay(S('d1', 'overcast at'), 'sky2', 'Overcast at 5,000 feet')], -1)]), [d1], sfx=WIND)
    e1 = v.line('e1', 'Then temperature and dewpoint, in Celsius: 9 and 6. Below zero, they put an M in front. Then the altimeter setting: 29.85. You set that in your altimeter. Last, the remarks. A O 2 means an automatic station that can tell rain from snow.', 'awh-24-18', 'awh-24-19')
    v.sh('TEACH', 'The last three', '3D behind three cards: two thermometers at 9 and 6 degrees, and the altimeter setting in big figures',
         scene(cam=REPORT, mood='dull', **WET, planes=PARK, socks=[sock()], dim=[{'t': [.1, '@end'], 'k': .45}],
               cards=[{'type': 'thermo', 't': [S('e1', 'temperature'), '@end'], 'box': [330, 90, 500], 'fs': 34, 'range': [-6, 22], 'h': 400, 'temp': [[0, 9]], 'dew': [[0, 6]], 'nt': S('e1', '9 and'), 'nd': S('e1', '6.')},
                      card('bigs', [980, 120, 620], S('e1', 'Below zero'), fs=50, items=[{'t': S('e1', 'Below zero'), 'a': 'M04', 'b': '4 below zero', 'tone': 'mono'}, {'t': S('e1', 'the altimeter setting'), 'a': 'Altimeter', 'b': None}, {'t': S('e1', '29.85'), 'a': '29.85', 'b': 'set this', 'tone': 'hot'}]),
                      strip(M1, [*done('type', 'stn', 'time', 'wind', 'vis', 'wx', 'sky1', 'sky2'), gsay(S('e1', 'temperature'), 'temp', 'Temperature and dewpoint'), gsay(S('e1', '9 and'), 'temp', '9 and 6 degrees Celsius'), gsay(S('e1', 'the altimeter setting'), 'alt', 'Altimeter setting'), gsay(S('e1', '29.85'), 'alt', 'Altimeter 29.85'), gsay(S('e1', 'the remarks'), 'rmk', 'Remarks'), gsay(S('e1', 'A O 2'), 'rmk', 'Remarks', 'an automatic station that knows rain from snow')], -1, rmk=True)]), [e1], sfx=WIND)
    f1 = v.line('f1', 'So, in order. Airport, time, wind, visibility, weather, sky, temperature, altimeter, remarks. If something is missing, there was nothing to report.', 'awh-24-7')
    names = ['Airport', 'Time', 'Wind', 'Visibility', 'Weather', 'Sky', 'Temperature', 'Altimeter', 'Remarks']; keys = ['Airport', 'time,', 'wind,', 'visibility', 'weather', 'sky', 'temperature', 'altimeter', 'remarks']; codes = ['KXYZ', '081753Z', '32012G20KT', '5SM', '-RA', 'BKN030', '09/06', 'A2985', 'RMK']
    v.sh('LIST', 'The order', 'A board: the nine pieces in order', board('Always in this order', [item(S('f1', k), n, big=str(i + 1), tone='') for i, (n, k) in enumerate(zip(names, keys))], cols=3), [f1], demo='wboard')
    v.save(lead=1.8)


def v4():
    v = WX(F + '/v4', 'wx-1-v4', 1, 4, 'Watch it done', 'The weather changes. Read the new report', music=3, poster=44.0); S, E = v.S, v.E
    a1 = v.line('a1', 'It is still the same rainy Sunday. The hourly report said 5 miles, and broken cloud at 3,000 feet. Now a new line comes in, and it does not start with METAR. It starts with SPECI. Something changed, enough that the station did not wait for the next hour.', 'awh-24-6')
    v.sh('TEACH', 'A new report', '3D from the side: the hourly weather, then the SPECI slides in below',
         scene(cam=REPORT, mood='dull', **WET, planes=PARK, socks=[sock()], marks=[level([S('a1', 'broken cloud'), '@end'], 3)], words=[word([S('a1', 'broken cloud'), '@end'], 'Broken', (-5.7, 3, .2), num='3,000 ft', nt=S('a1', '3,000'), dx=250, dy=-70)],
               cards=[strip(M1, [gsay(S('a1', 'hourly'), 'type', 'METAR', 'the hourly report'), gsay(S('a1', '5 miles'), 'vis', '5 miles'), gsay(S('a1', 'broken cloud'), 'sky1', 'Broken at 3,000 feet')], .1, S('a1', 'Now a new')), strip(SP, [gsay(S('a1', 'SPECI'), 'type', 'SPECI', 'a special report')], S('a1', 'Now a new', .2))]), [a1], sfx=WIND)
    b1 = v.line('b1', 'Read it in order. The time is 18 26, so it is newer. The wind is a little stronger: 330 at 15, gusting 25. Visibility, 3 miles, in rain and mist. And the sky: broken at 1,200, overcast at 3,000.', 'awh-24-7')
    T = [S('b1', 'And the sky'), S('b1', '1,200', .5)]
    v.sh('TEACH', 'Read it in order', '3D from the side: as the new report is read, the wind picks up, the air thickens and the cloud sinks to 1,200 feet',
         scene(cam=REPORT, mood='dull', moods=[{'t': [S('b1', 'Visibility'), S('b1', 'And the sky')], 'to': 'grey'}], ceil=[{**C5, 'to': [{'t': T, 'y': 3}]}], clouds=[{**D5, 'to': [{'t': T, 'y': 3}]}, *bkn(3, to=[{'t': T, 'y': 1.2}])], rain=[rain(.7, to=[{'t': [S('b1', 'in rain'), S('b1', 'And the sky')], 'k': 1.1}, {'t': T, 'y1': 1.4}])], planes=PARK, socks=[sock(kt=14, to=[{'t': [S('b1', 'The wind'), S('b1', '330')], 'kt': 20}])],
               marks=[mk('level', [S('b1', 'broken at'), '@end'], y=1.2, x0=-5.7, x1=6.6, z=.2)], words=[word([S('b1', 'broken at'), '@end'], 'New ceiling', (-5.7, 1.2, .2), num='1,200 ft', nt=S('b1', '1,200'), dx=280, dy=-74, kind='')],
               cards=[strip(SP, [gsay(-1, ['type', 'stn']), gsay(S('b1', '18 26'), 'time', '18:26 Zulu', 'newer than the hourly report'), gsay(S('b1', '330'), 'wind', '330 at 15, gusting 25'), gsay(S('b1', '3 miles'), 'vis', '3 miles'), gsay(S('b1', 'in rain'), ['wx', 'wx2'], 'Rain and mist'), gsay(S('b1', 'broken at'), 'sky1', 'Broken at 1,200 feet'), gsay(S('b1', 'overcast'), 'sky2', 'Overcast at 3,000 feet')], -1)]), [b1], sfx=GUSTY)
    c1 = v.line('c1', 'So what set it off? A special is sent when the ceiling drops through certain heights. 3,000 feet is one. 1,500 is another. This cloud fell through both. In half an hour, you lost 1,800 feet of room.', 'awh-24-6')
    T2 = [S('c1', 'This cloud'), S('c1', 'both', .4)]
    v.sh('TEACH', 'What set it off', '3D from the side with a ruler: two trigger lines at 3,000 and 1,500 feet; the cloud falls through both and the lost room is measured',
         scene(cam=SIDE, land=OPEN, mood='grey', ceil=[{**C5, 'y': 4.6, 'to': [{'t': T2, 'y': 3}]}], clouds=[{**D5, 'y': 4.6, 'to': [{'t': T2, 'y': 3}]}, *bkn(3.35, to=[{'t': T2, 'y': 1.2}])], rain=[rain(.8, 3.2, to=[{'t': T2, 'y1': 1.4}])], socks=[sock(kt=20)], planes=PARK,
               marks=[ruler([.2, '@end'], 4), level([S('c1', '3,000'), '@end'], 3, z=.8, color='no'), level([S('c1', '1,500'), '@end'], 1.5, z=.8, color='no'), mk('dim', [S('c1', 'you lost'), '@end'], a=[5.6, 1.2, .9], b=[5.6, 3.0, .9])],
               words=[word([S('c1', '3,000'), '@end'], 'Trigger', (-5.7, 3, .8), num='3,000 ft', dx=230, dy=-60), word([S('c1', '1,500'), '@end'], 'Trigger', (-5.7, 1.5, .8), num='1,500 ft', dx=230, dy=-60), word([S('c1', 'you lost'), '@end'], 'Lost', (5.6, 2.1, .9), num='1,800 ft', nt=S('c1', '1,800'), dx=-190, dy=0, line=False, kind='no')]), [c1], sfx=GUSTY)
    d1 = v.line('d1', 'Does it matter? Look at the hill beside the airport. Its top is 1,440 feet above the runway. With cloud at 3,000, you could see it. With cloud at 1,200, the top is inside the cloud.')
    T3 = [S('d1', 'With cloud at 1,200'), S('d1', 'the top is', .2)]
    v.sh('TEACH', 'Why it matters', '3D: Departure Hill beyond the field; as the cloud comes down to 1,200 feet its top disappears',
         scene(land={**OPEN, 'landmarks': []}, cam={'pos': [2.6, .75, -3], 'at': [5.4, 1.15, -21], 'fov': 24}, mood='dull', haze=.022, ceil=[{'y': 3, 'z': [60, -120], 'front': True, 'to': [{'t': T3, 'y': 1.2}]}], clouds=[{'id': i, 'x': x, 'y': 2.9, 'z': z, 'w': w, 'sy': sy, 'o': 0, 'tint': [.86, .90, .94], 'to': [{'t': [T3[0], S('d1', 'With cloud at 1,200', .9)], 'o': o}, {'t': T3, 'y': y}]} for i, x, y, z, w, o, sy in (('fog1', 6.4, 1.0, -18.2, 12, .95, 1.5), ('fog2', 3.4, 1.1, -18.6, 13, .9, 1.4), ('fog2', 8.6, 1.08, -17.8, 10, .8, 1.3))],
               words=[word([S('d1', 'Its top'), S('d1', 'With cloud at 1,200')], 'Hilltop', (6.2, 1.4, -21), num='1,440 ft', nt=S('d1', '1,440'), dx=-330, dy=-130), word([S('d1', 'the top is'), '@end'], 'The top is in the cloud', (6.2, 1.36, -18), dx=-420, dy=-150, kind='no')]), [d1], sfx=WIND)
    e1 = v.line('e1', 'Now the runway. You are using runway 36, pointing north. The wind is from 330: ahead of you, and from the left. So plan for a crosswind from the left, stronger in the gusts.', 'awh-24-10')
    e2 = v.line('e2', 'One detail. Runway numbers are magnetic. This wind is true. The wind you hear on the radio at the airport is magnetic, so use that one to land.', 'awh-3-15')
    v.sh('TEACH', 'Wind and runway', '3D from above: the Cessna lines up on runway 36 with the wind arriving from ahead and left; the two parts of the wind are drawn',
         scene(land=OPEN, cam={'pos': [0, 9.8, 5.9], 'at': [.1, 0, -.55], 'fov': 27}, mood='dull', socks=[sock((-1.6, 0, -.5), 1.25, frm=330, kt=20)], planes=[plane((0, (0, .1, 1.05), {'yaw': 90}), (99, (0, .1, 1.05), {'yaw': 90}), k=2.4)],
               flow=[flow([(-3.4 + dx, .4, -4.8 + dz), (-1.4 + dx, .4, -1.6 + dz), (.4 + dx, .4, 1.4 + dz), (1.8 + dx, .4, 3.6 + dz)], t=[S('e1', 'The wind is'), '@end'], n=6, sp=3.4, w=8, len=1.5, wob=.2) for dx, dz in ((0, 0), (2.4, -.2), (-2.2, .3), (4.4, -.2))],
               marks=[mk('arrow', [S('e1', 'ahead of you'), '@end'], a=[0, .1, -2.1], b=[0, .1, -.1], color='blue', w=15), mk('arrow', [S('e1', 'from the left'), '@end'], a=[-2.0, .1, .9], b=[-.62, .1, .9], color='hot', w=15)],
               words=[word([S('e1', 'runway 36'), S('e2', 'One detail')], 'Runway 36', (.1, 0, 1.7), dx=330, dy=20, num='north', nt=S('e1', 'pointing north')), word([S('e1', 'ahead of you'), '@end'], 'Headwind', (0, .1, -1.1), dx=170, dy=-60, line=False), word([S('e1', 'crosswind'), '@end'], 'Crosswind', (-2.0, .1, .9), dx=-130, dy=0, line=False, kind='hot')],
               cards=[card('bigs', [1170, 600, 700], S('e2', 'Runway numbers'), fs=42, items=[{'t': S('e2', 'Runway numbers'), 'a': 'Runway', 'b': 'magnetic'}, {'t': S('e2', 'This wind'), 'a': 'METAR wind', 'b': 'true'}, {'t': S('e2', 'The wind you'), 'a': 'Radio wind', 'b': 'magnetic', 'tone': 'ok'}])]), [e1, e2], sfx=GUSTY)
    v.save(lead=1.8)


def v5():
    v = WX(F + '/v5', 'wx-1-v5', 1, 5, 'Mistakes and recap', 'Five ways to misread a METAR', music=4, poster=24.5); S, E = v.S, v.E
    a1 = v.line('a1', 'Mistake one: reading cloud heights as sea level heights. A METAR gives the height above the airport. This airport sits 1,450 feet above the sea. Cloud reported at 3,000 is 3,000 above the ground, so your altimeter will read about 4,450 when you reach it.', 'awh-24-15')
    v.sh('TEACH', 'Mistake 1', '3D slice of the land down to sea level: the field at 1,450 feet, the cloud 3,000 feet above it, and the two heights added up',
         scene(land={'kind': 'flat', 'base': 1.45, 'floor': 0, 'cutDepth': 1.6, 'airport': True, 'seed': 5, 'shadowAt': [0, 1.4, -4], 'landmarks': []}, cam={'pos': [0, 2.9, 17], 'at': [0, 2.55, 0], 'fov': 27}, mood='day', clouds=[*bkn(4.45)], planes=[plane((0, (-6.8, 2.7, 1.2)), (16, (5, 3.4, 1.2), {'pitch': 3}), k=2.4)],
               marks=[mk('level', [S('a1', 'sea level'), '@end'], y=0, x0=-6.6, x1=6.6, z=2.41, color='blue'), mk('dim', [S('a1', '1,450'), '@end'], a=[-4.79, 0, 2.45], b=[-4.79, 1.45, 2.45], color='blue'), mk('dim', [S('a1', '3,000 above'), '@end'], a=[-5.2, 1.45, 1.2], b=[-5.2, 4.45, 1.2]), mk('dim', [S('a1', 'your altimeter'), '@end'], a=[4.51, 0, 2.45], b=[4.9, 4.45, 1.2], color='ink')],
               words=[chip('Mistake 1'), word([S('a1', 'sea level'), '@end'], 'Sea level', (0, 0, 2.41), dy=-34, line=False, kind='sm'), word([S('a1', '1,450'), '@end'], 'Airport', (-4.79, .75, 2.45), num='1,450 ft', dx=170, dy=0, line=False), word([S('a1', '3,000 above'), '@end'], 'Above ground', (-5.2, 3, 1.2), num='3,000 ft', dx=220, dy=0, line=False), word([S('a1', 'your altimeter'), '@end'], 'Altimeter', (4.9, 2.6, 1.8), num='4,450 ft', nt=S('a1', '4,450'), dx=-215, dy=0, line=False, kind='hot')]), [a1], sfx=CRUISE)
    b1 = v.line('b1', 'Mistake two: calling scattered cloud the ceiling. Only broken or overcast counts, because it covers more than half the sky. Here, scattered at 1,000 is not the ceiling. Broken at 1,800 is.', 'awh-24-16')
    v.sh('TEACH', 'Mistake 2', '3D from the side: scattered cloud at 1,000 feet crossed out, the ceiling line on the broken layer at 1,800',
         scene(cam=REPORT, land=OPEN, mood='dull', ceil=[{**C5, 'y': 3.5}], clouds=[{**D5, 'y': 3.5}, *bkn(1.8), *sct(1.0, sy=.8)], socks=[sock()], planes=PARK,
               marks=[level([S('b1', 'Broken at 1,800'), '@end'], 1.8, z=.2), mk('badge', [S('b1', 'is not the ceiling'), '@end'], p=[.4, 1.3, .2], ok=False, r=36)],
               words=[chip('Mistake 2'), word([S('b1', 'scattered at'), '@end'], 'Scattered', (-4.4, 1.0, .1), num='1,000 ft', dx=0, dy=62, line=False), word([S('b1', 'Broken at 1,800'), '@end'], 'Ceiling', (3.2, 1.8, .2), num='1,800 ft', dx=0, dy=-72, line=False, kind='hot')],
               cards=[strip(M2, [gsay(S('b1', 'scattered at'), 'sky1', 'Scattered at 1,000 feet', 'not a ceiling', tone='no'), gsay(S('b1', 'Broken at 1,800'), 'sky2', 'Broken at 1,800 feet', 'this is the ceiling', tone='ok')], .1, had=['type', 'stn', 'wx', 'wx2'])]), [b1], sfx=WIND)
    c1 = v.line('c1', 'Mistake three: forgetting how old the report is. Even the newest one can be an hour old. This morning, the ceiling fell 1,800 feet in 33 minutes. Read the time first, every time.', 'awh-24-9')
    T = [S('c1', 'the ceiling fell'), E('c1', '33 minutes.')]
    v.sh('TEACH', 'Mistake 3', '3D from the side: the cloud drops while a clock line runs from 17:53 to 18:26 Zulu',
         scene(cam=SIDE, land=OPEN, mood='dull', moods=[{'t': T, 'to': 'grey'}], ceil=[{**C5, 'to': [{'t': T, 'y': 3}]}], clouds=[{**D5, 'to': [{'t': T, 'y': 3}]}, *bkn(3, to=[{'t': T, 'y': 1.2}])], rain=[rain(.8, 3, to=[{'t': T, 'y1': 1.4}])], socks=[sock()], planes=PARK,
               marks=[ruler([.2, '@end'], 4), mk('dim', [S('c1', '1,800'), '@end'], a=[3.9, 3, 1], b=[3.9, 1.2, 1], color='no', one=True)], words=[chip('Mistake 3'), word([S('c1', '1,800'), '@end'], 'Down', (3.9, 2.1, 1), num='1,800 ft', dx=190, dy=0, line=False, kind='no'), word([S('c1', '33 minutes'), '@end'], 'In', (3.9, 2.1, 1), num='33 minutes', dx=180, dy=90, line=False), word([S('c1', 'Read the time'), '@end'], 'Read the time first', xy=[960, 130], kind='big hot')]), [c1], sfx=GUSTY)
    d1 = v.line('d1', 'Mistake four: mixing up the two norths. A METAR gives the wind from true north. The radio at the airport gives it from magnetic north, like the runway numbers.', 'awh-3-15')
    v.sh('TEACH', 'Mistake 4', '3D from above the runway with two north arrows, true and magnetic, a few degrees apart',
         scene(land=OPEN, cam={'pos': [0, 9.4, 5.6], 'at': [.1, 0, -.95], 'fov': 27}, mood='day', socks=[sock((-1.2, 0, .6), 1.25)], planes=PARK, push=push(1, 1.05, 45, 40),
               marks=[mk('arrow', [S('d1', 'true north'), '@end'], xy=True, a=[470, 860], b=[470, 290], color='ink', w=15), mk('arrow', [S('d1', 'magnetic north'), '@end'], xy=True, a=[470, 860], b=[570, 300], color='hot', w=15)],
               words=[chip('Mistake 4'), word([S('d1', 'true north'), '@end'], 'True north: METAR', xy=[268, 235]), word([S('d1', 'magnetic north'), '@end'], 'Magnetic north: radio', xy=[702, 235], kind='hot'), word([S('d1', 'like the runway'), '@end'], 'Runway numbers: magnetic', (.1, 0, 1.0), dx=400, dy=-60)]), [d1], sfx=WIND)
    e1 = v.line('e1', 'Mistake five: thinking C L R means a clear sky. At an automatic station, it means no cloud was found at or below 12,000 feet. There can still be a whole layer of cloud above that.', 'awh-24-16')
    v.sh('TEACH', 'Mistake 5', '3D from the side, a taller view: the sensor looks up to 12,000 feet and finds nothing; a high layer sits above its reach',
         scene(land=OPEN, vs=.36, cam=SIDE, mood='day', clouds=[{'id': 'ci1', 'x': -1.8, 'y': 13.2, 'z': -2, 'w': 9, 'o': 0, 'to': [{'t': [S('e1', 'There can'), S('e1', 'There can', .9)], 'o': 1}]}, {'id': 'ci2', 'x': 4.4, 'y': 13.6, 'z': -3, 'w': 9, 'o': 0, 'to': [{'t': [S('e1', 'There can'), S('e1', 'There can', .9)], 'o': 1}]}], planes=PARK, socks=[sock()],
               marks=[mk('area', [S('e1', 'it means'), '@end'], pts=[[.9, 0, 0], [-1.3, 12, 0], [3.1, 12, 0]], color='blue', o=.18, line=False), mk('level', [S('e1', '12,000'), '@end'], y=12, x0=-6, x1=6.4, z=0, color='blue')],
               words=[chip('Mistake 5'), word([S('e1', 'C L R'), '@end'], 'CLR', xy=[960, 720], kind='big mono'), word([S('e1', '12,000'), '@end'], 'Sensor looks up to', (-6, 12, 0), num='12,000 ft', dx=290, dy=56, line=False), word([S('e1', 'There can'), '@end'], 'Cloud it cannot see', (3.4, 14.4, -2), dx=60, dy=-20, line=False, kind='no')]), [e1], sfx=WIND)
    f1 = v.line('f1', 'To recap. Read the time first. Read the rest in order. Heights are above the airport. The ceiling is the lowest broken or overcast layer. And METAR wind is from true north.', 'awh-24-16')
    f2 = v.line('f2', 'Next: ceiling, visibility and fog.')
    v.sh('LIST', 'Recap', 'A board of the five things to keep', board('Keep these five', [item(S('f1', 'Read the time'), 'Time first', big='1'), item(S('f1', 'Read the rest'), 'Then read in order', big='2'), item(S('f1', 'Heights are'), 'Heights are above the airport', big='3'), item(S('f1', 'The ceiling'), 'Ceiling: lowest broken or overcast', big='4'), item(S('f1', 'And METAR wind'), 'Wind is from true north', big='5')], cols=2), [f1, f2], demo='wboard')
    v.save(lead=1.8)


if __name__ == '__main__':
    for n in (sys.argv[1:] or ['1', '2', '3', '4', '5']): globals()['v' + n]()
