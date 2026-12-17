"""Section 6 (Weather and Weather Reports) videos, module 3: clouds, fronts and thunderstorms (5 videos).
Writes content/weather/videos/03-fronts/v1..v5/video.json. Facts: Aviation Weather Handbook FAA-H-8083-28B (2026
revision) 11.3 (fronts), 12.2 and 12.3 (rising air), 13.1 to 13.3 (stability), 15.1 (radar), 22.1 to 22.8
(thunderstorms, microbursts, avoidance), 24.4.3 (CB, remarks), 3.2.2 (latency) and 3.4.2 (VCTS); ACS PA.I.C.
The reports and scenes are the course's own (cases S5 cold front, S6 warm front, S7 storm at the fictional KXYZ)."""
import sys
from wx import *

F = '03-fronts'
C1, C2, C3 = 'S5.m1753', 'S5.s1928', 'S5.m2153'
W1, W2, W3 = 'S6.m1753', 'S6.m2353', 'S6.m0553'
T7 = 'S7.m2153'
TC, MAT, DIS = 0.5, 1.5, 2.5   # the storm scene's stage control: towering cumulus (the page says "Developing"), mature, dissipating


def hdr(*ids): return [(0, i + '#type') for i in ids] + [(0, i + '#station') for i in ids]


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WXVideo(F + '/v1', 'wx-3-v1', 3, 1, 'Why it matters', 'Rising air makes the weather', music=0, poster=70.0)
    c = v.cue
    a1 = v.line('a1', 'A clear morning can turn into towering cloud by the afternoon. To see it coming, you need one idea: rising air cools.', 'awh-12-2')
    a2 = v.line('a2', 'Let it rise far enough, and it cools to its dewpoint, and cloud forms.', 'awh-12-3')
    v.shot('SCENE', 'Why it matters', '3D side view: a towering cumulus grows into a mature thunderstorm with an anvil',
           'wx', wx(study=('storms', 0), dock=False, acts=[ctl(c('a1', 'To see it coming', -0.3), 'st', MAT)],
                    cam=[ck(0, zoom=1.1, fy=0.3), ck('@end', zoom=1.15, fy=0.27)]), [a1, a2], sfx=WIND)

    a3 = v.line('a3', 'Follow one bubble of air, a parcel, up from the ground. It starts at 20 degrees Celsius, with a dewpoint of 15. As it rises, it cools about 3 degrees every 1,000 feet, and its dewpoint only about half a degree. At 2,000 feet the two meet, and cloud begins: the cloud base.', 'awh-12-2', 'awh-12-3')
    v.shot('TEACH', 'A parcel rises', '3D side view and the balloon sounding: the parcel climbs, reaches its dewpoint at the cloud base and builds a cumulus',
           'wx', wx(study=('fronts', 0), dh=300, acts=[slide(c('a3', 'As it rises', -0.2), 'h', 2000, 7.5), slide(c('a3', 'and cloud begins', -0.2), 'h', 6000, 4.5)],
                    num=[(c('a3', 'It starts at 20 degrees', -0.6), c('a3', 'As it rises', 0), '20'), (c('a3', 'At 2,000 feet', -0.9), '@end', '2,000')],
                    cam=[ck(0, zoom=0.45, fy=-0.08), ck('@end', zoom=0.5, fy=-0.07)]),
           [a3], sfx=WIND)

    a4 = v.line('a4', 'What happens above the base depends on the air around it. If the parcel stays warmer than its surroundings, it keeps rising on its own. That is unstable air, and the cloud builds upward. If the parcel turns colder, it sinks back. That is stable air, and the cloud spreads out in a flat layer.', 'awh-13-2', 'awh-13-1')
    v.shot('TEACH', 'Stable or unstable', '3D side view: the same lift on an unstable day, then on a stable day with an inversion',
           'wx', wx(study=('fronts', 1), dh=300, acts=[ctl(c('a4', 'If the parcel turns colder', -0.3), 'air', 's')],
                    chip=[(c('a4', 'keeps rising on its own', -0.4), c('a4', 'If the parcel turns colder', -0.3), 'Unstable: it keeps rising'), (c('a4', 'If the parcel turns colder', -0.3), '@end', 'Stable: it sinks back')],
                    cam=[ck(0, zoom=0.7, fy=-0.05), ck('@end', zoom=0.7, fy=-0.05)]),
           [a4], sfx=WIND)

    a5 = v.line('a5', 'Something has to do the lifting, and a front is one way. Here a cold front pushes in under warm air and throws it up steeply: a narrow band of showers, sometimes thunderstorms, then a wind shift, and cooler, drier air.', 'awh-11-6')
    v.shot('TEACH', 'A front lifts the air', '3D side view of a cold front and the surface map; the front moves through the field',
           'wx', wx(study=('fronts', 3), dh=230, acts=[slide(c('a5', 'Here a cold front', -0.3), 't', 240, 11.0)], reveal=hdr(C1, C2, C3),
                    cam=[ck(0, zoom=0.9, fy=0.45), ck('@end', zoom=0.8, fy=0.45)]),
           [a5], sfx=WIND)

    a6 = v.line('a6', 'Give moist, unstable air a strong lift, and you get the most dangerous cloud of all. A thunderstorm always brings lightning, and usually strong gusts and heavy rain, sometimes hail. The handbook says to treat any of it as hazardous.', 'awh-22-1', 'awh-22-2')
    v.shot('TEACH', 'The thunderstorm', '3D side view of a mature thunderstorm: updraft, downdraft with the rain, the gust front and the anvil',
           'wx', wx(study=('storms', 0), dock=False, acts=[ctl(0.2, 'st', MAT)], cam=[ck(0, zoom=0.92, fy=0.0), ck('@end', zoom=1.12, fy=0.28)]),
           [a6], sfx=RAIN)

    a7 = v.line('a7', 'That is why the private pilot test asks you to know stability, air masses and fronts, clouds, thunderstorms and microbursts.', 'acs-wx')
    v.shot('TEACH', 'On the test', 'Board: the ACS weather knowledge elements this module covers',
           'board', wxboard('Private Pilot ACS, PA.I.C Weather Information', 'What the test expects you to know', [
               item(c('a7', 'stability', -0.2), 'Stability', 'Why some air rises on its own'),
               item(c('a7', 'air masses and fronts', -0.3), 'Air masses and fronts', 'What a front brings, and when'),
               item(c('a7', 'clouds', -0.2), 'Clouds', 'Layers or towers'),
               item(c('a7', 'thunderstorms and microbursts', -0.4), 'Thunderstorms and microbursts', 'What to avoid, and by how far', tone='amber')], cols=2),
           [a7])

    a8 = v.line('a8', 'In this module: the key terms, how a parcel makes cloud, a cold front and a warm front in the reports, a thunderstorm from the seat and on radar, and the mistakes to avoid.')
    v.shot('SCENE', 'This module', '3D side view of a warm front: layered cloud lowering ahead of it as it moves in',
           'wx', wx(study=('fronts', 5), dock=False, acts=[slide(0.3, 't', 720, 14.0)], cam=[ck(0, zoom=0.85, fy=0.5), ck('@end', zoom=1.0, fy=0.5)]),
           [a8], sfx=WIND)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WXVideo(F + '/v2', 'wx-3-v2', 3, 2, 'Key terms', 'Parcels, stability, fronts and storms', music=1, poster=40.0)
    c = v.cue
    b1 = v.line('b1', 'A parcel is a bubble of air you imagine lifting, to see what the air will do. The spread is the gap between its temperature and its dewpoint. Where that gap reaches zero, the air is saturated and cloud forms. That height is called the lifted condensation level: the cloud base.', 'awh-12-3', 'awh-13-2')
    v.shot('TEACH', 'Parcel and cloud base', '3D side view and sounding: the parcel climbs to its cloud base',
           'wx', wx(study=('fronts', 0), dh=300, acts=[slide(c('b1', 'The spread is', -0.3), 'h', 2000, 8.0)], cam=[ck(0, zoom=0.5, fy=-0.07), ck('@end', zoom=0.45, fy=-0.08)]),
           [b1], sfx=WIND)

    b2 = v.line('b2', 'Stable air resists being lifted. Pushed up, it sinks back, and its cloud forms in flat layers. Unstable air keeps rising once it starts, and its cloud heaps up into towers and showers.', 'awh-13-2', 'awh-13-1')
    b3 = v.line('b3', 'An inversion is a layer where the air gets warmer with height instead of colder. That is very stable air.', 'awh-13-2')
    v.shot('TEACH', 'Stable and unstable', '3D side view: the stable day with its inversion, then the unstable day',
           'wx', wx(study=('fronts', 1), dh=300, acts=[ctl(0.2, 'air', 's'), ctl(c('b2', 'Unstable air', -0.3), 'air', 'u'), ctl(c('b3', 'An inversion', -0.3), 'air', 's')],
                    chip=[(0.3, c('b2', 'Unstable air', -0.3), 'Stable'), (c('b2', 'Unstable air', -0.3), c('b3', 'An inversion', -0.3), 'Unstable'), (c('b3', 'An inversion', -0.3), '@end', 'Inversion: very stable')],
                    cam=[ck(0, zoom=0.7, fy=-0.05), ck('@end', zoom=0.7, fy=-0.05)]),
           [b2, b3], sfx=WIND)

    b4 = v.line('b4', 'A front is the boundary between two air masses. At a cold front, cold air pushes in and lifts the warm air steeply, so the weather comes in a narrow band.', 'awh-11-5', 'awh-11-6')
    b5 = v.line('b5', 'At a warm front, warm air slides slowly up over the cold air on a gentle slope, so its layered cloud and rain spread far ahead of it.', 'awh-11-5')
    v.shot('TEACH', 'Fronts', '3D side views: a cold front, then a warm front',
           'wx', wx(study=('fronts', 3), dock=False, acts=[slide(c('b4', 'At a cold front', -0.3), 't', 120, 6.0), goto(c('b5', 'At a warm front', -0.4), 'fronts', 5), slide(c('b5', 'slides slowly up', 0), 't', 480, 6.0)],
                    chip=[(c('b4', 'At a cold front', -0.3), c('b5', 'At a warm front', -0.4), 'Cold front: steep and narrow'), (c('b5', 'At a warm front', -0.3), '@end', 'Warm front: gentle and wide')],
                    cam=[ck(0, zoom=0.85, fy=0.45), ck('@end', zoom=0.9, fy=0.5)]),
           [b4, b5], sfx=WIND)

    b6 = v.line('b6', 'Cumulonimbus is the thunderstorm cloud. A station with an observer adds CB to the cloud group, as in scattered cumulonimbus at 5,000 feet, and says where the storm is in the remarks.', 'awh-22-1', 'awh-24-17', 'awh-24-23')
    b7 = v.line('b7', 'VC means in the vicinity, 5 to 10 miles from the airport. DSNT means distant, more than 10 miles away.', 'awh-3-14', 'awh-24-19')
    v.shot('TEACH', 'CB in a report', '3D from the seat and the side: a mature storm to the north-west; the CB layer and the remarks of the report',
           'wx', wx(study=('storms', 1), reveal=hdr(T7) + [(c('b6', 'as in scattered cumulonimbus at 5,000 feet', -1.0), T7 + '#sky0'), (c('b6', 'in the remarks', -0.4), T7 + '#rmk')],
                    num=[(c('b6', 'as in scattered cumulonimbus at 5,000 feet', -1.0), '@end', 'SCT050CB')],
                    ring=[(c('b6', 'as in scattered cumulonimbus at 5,000 feet', -1.0), c('b6', 'in the remarks', -0.5), T7 + '#sky0'), (c('b6', 'in the remarks', -0.4), '@end', T7 + '#rmk')]),
           [b6, b7], sfx=WIND)

    b8 = v.line('b8', 'A gust front is the cold air from a storm\'s downdraft, spreading out along the ground well ahead of the storm. The anvil is the flat top, spread out downwind by the winds aloft.', 'awh-22-3')
    v.shot('TEACH', 'Gust front and anvil', '3D side view of the mature storm: the outflow along the ground, then the anvil',
           'wx', wx(study=('storms', 0), dock=False, acts=[ctl(0.2, 'st', MAT)],
                    cam=[ck(0, zoom=0.6, fx=0.6, fy=-0.05), ck(c('b8', 'The anvil', -0.6), zoom=0.6, fx=0.6, fy=-0.05), ck(c('b8', 'The anvil', 1.2), zoom=0.65, fx=0.5, fy=0.75), ck('@end', zoom=0.7, fx=0.5, fy=0.72)]),
           [b8], sfx=RAIN)

    b9 = v.line('b9', 'And a microburst is a small, violent downdraft that spreads out in all directions when it hits the ground. It is usually less than 2 and a half miles across, and over in 5 to 15 minutes.', 'awh-22-8')
    v.shot('TEACH', 'Microburst', '3D side view: a microburst under the storm and the path of an airplane taking off through it',
           'wx', wx(study=('storms', 4), dock=False, cam=[ck(0, zoom=0.9, fy=0.4), ck('@end', zoom=0.8, fy=0.35)]),
           [b9], sfx=RAIN)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WXVideo(F + '/v3', 'wx-3-v3', 3, 3, 'How it works', 'From rising air to a storm', music=2, poster=60.0)
    c = v.cue
    d1 = v.line('d1', 'Start with the cloud base. A parcel leaves the ground at 20 degrees, with a dewpoint of 15: a spread of 5. As it rises, the air cools about 3 degrees per 1,000 feet and the dewpoint about half a degree, so the gap closes by about two and a half degrees per 1,000 feet. 5 divided by two and a half is 2. The cloud base is about 2,000 feet above the ground.', 'awh-12-2', 'awh-12-3')
    v.shot('TEACH', 'Work out the base', '3D side view and sounding: the parcel climbs and stops at the cloud base',
           'wx', wx(study=('fronts', 0), dh=300, acts=[slide(c('d1', 'As it rises', -0.2), 'h', 2000, 12.0)],
                    num=[(c('d1', 'A parcel leaves the ground at 20 degrees', -0.6), c('d1', 'As it rises', 0), '20'), (c('d1', 'The cloud base is about 2,000 feet', -0.9), '@end', '2,000')],
                    chip=[(c('d1', 'The cloud base is about', -0.3), '@end', 'Spread ÷ 2.5 = base in thousands of feet')],
                    cam=[ck(0, zoom=0.45, fy=-0.08), ck('@end', zoom=0.5, fy=-0.07)]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'It is an estimate of height above the ground, not above sea level. And it works for cloud made by air rising from the surface, like the cumulus on a warm afternoon.', 'awh-12-3')
    v.shot('TEACH', 'Above the ground', '3D side view: the cumulus above its base on a day of rising air',
           'wx', wx(study=('fronts', 2), dock=False, cam=[ck(0, zoom=0.6, fy=-0.06), ck('@end', zoom=0.55, fy=-0.06)]),
           [d2], sfx=WIND)

    d3 = v.line('d3', 'A thunderstorm needs three things: enough water vapor, unstable air, and something to lift it, like a front, rising ground or a sea breeze.', 'awh-22-2')
    d4 = v.line('d4', 'Then a cell lives about 30 minutes, in three stages. First, towering cumulus: all updraft, which can rise faster than 3,000 feet a minute.', 'awh-22-2')
    d5 = v.line('d5', 'Then the mature stage, which begins when rain reaches the ground. The falling rain drags a downdraft down beside the updraft, and its cold air spreads out along the ground as a gust front. The hazards peak toward the end of this stage.', 'awh-22-3')
    d6 = v.line('d6', 'Last, the dissipating stage. The downdraft takes over, the rain tapers off, and the cloud fades from below, leaving the anvil.', 'awh-22-3')
    v.shot('TEACH', 'Three stages', '3D side view of one cell through its three stages',
           'wx', wx(study=('storms', 0), dock=False, acts=[ctl(0.2, 'st', TC), ctl(c('d5', 'Then the mature stage', -0.3), 'st', MAT), ctl(c('d6', 'Last, the dissipating stage', -0.3), 'st', DIS)],
                    chip=[(c('d4', 'First, towering cumulus', -0.3), c('d5', 'Then the mature stage', -0.3), 'Towering cumulus'), (c('d5', 'Then the mature stage', -0.3), c('d6', 'Last', -0.3), 'Mature'), (c('d6', 'Last, the dissipating stage', -0.3), '@end', 'Dissipating')],
                    cam=[ck(0, zoom=1.05, fy=0.3), ck('@end', zoom=1.12, fy=0.28)]),
           [d3, d4, d5, d6], sfx=RAIN)

    d7 = v.line('d7', 'Fronts are one of the lifts. A cold front\'s steep slope throws warm air up hard, so if that air is unstable, storms line up along the front or just ahead of it. A warm front lifts gently, so stable air spreads into wide layers of cloud and steady rain.', 'awh-11-6', 'awh-11-5')
    v.shot('TEACH', 'Fronts do the lifting', '3D side views: cumulonimbus on the cold front, then the warm front\'s layers',
           'wx', wx(study=('fronts', 3), dock=False, acts=[slide(0.3, 't', 90, 6.0), goto(c('d7', 'A warm front lifts gently', -0.4), 'fronts', 5), slide(c('d7', 'A warm front lifts gently', 0.2), 't', 480, 6.0)],
                    cam=[ck(0, zoom=0.75, fx=0.55, fy=0.5), ck(c('d7', 'A warm front', -0.5), zoom=0.8, fx=0.55, fy=0.5), ck(c('d7', 'A warm front', -0.3), zoom=0.9, fy=0.5), ck('@end', zoom=0.95, fy=0.5)]),
           [d7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WXVideo(F + '/v4', 'wx-3-v4', 3, 4, 'Watch it done', 'A front and a storm in the reports', music=3, poster=30.0)
    c = v.cue
    e1 = v.line('e1', 'Watch a cold front pass the field in three reports. The first, at 17 53 Zulu: wind from {190|one nine zero} at 12 knots, gusting 18. 10 miles. Temperature 24, dewpoint 13. Warm, moist air, ahead of the front.', 'awh-11-6')
    e2 = v.line('e2', 'On the surface analysis the front is 32 miles west, moving east at 22 knots: about an hour and a half away.')
    v.shot('TEACH', 'Before the front', '3D side view of the cold front, the three reports and the surface map; the first report is read',
           'wx', wx(study=('fronts', 3), dh=230,
                    reveal=hdr(C1, C2, C3) + [(c('e1', 'gusting 18', -1.6), C1 + '#wind'), (c('e1', '10 miles', -0.6), C1 + '#vis'), (c('e1', 'dewpoint 13', -1.4), C1 + '#td')],
                    ring=[(c('e1', 'gusting 18', -1.6), c('e1', 'dewpoint 13', -1.4), C1 + '#wind'), (c('e1', 'dewpoint 13', -1.4), '@end', C1 + '#td')],
                    num=[(c('e2', 'the front is 32 miles west', -0.6), '@end', '32')],
                    cam=[ck(0, zoom=0.85, fy=0.45), ck('@end', zoom=0.8, fy=0.45)]),
           [e1, e2], sfx=WIND)

    e3 = v.line('e3', 'At 19 28, a special report. Wind from {290|two nine zero} at 22, gusting 35. 2 miles in heavy rain showers. Broken at 2,500 feet. The temperature has dropped to 15. And in the remarks, PRESRR: pressure rising rapidly. The front is going through.', 'awh-11-6', 'awh-24-24')
    v.shot('TEACH', 'The front passes', '3D side view and map: the clock moves until the front is at the field; the special report is read',
           'wx', wx(study=('fronts', 3), dh=230, acts=[slide(0.3, 't', 90, 5.0)],
                    reveal=hdr(C1, C2, C3) + [(0, C1 + '#wind'), (0, C1 + '#vis'), (0, C1 + '#td'), (c('e3', 'gusting 35', -1.6), C2 + '#wind'),
                                              (c('e3', '2 miles', -0.5), C2 + '#vis'), (c('e3', 'in heavy rain showers', -0.6), C2 + '#wx0'), (c('e3', 'Broken at 2,500 feet', -0.9), C2 + '#sky0'), (c('e3', 'dropped to 15', -0.5), C2 + '#td'), (c('e3', 'PRESRR', -0.3), C2 + '#rmk')],
                    ring=[(c('e3', 'gusting 35', -1.6), c('e3', '2 miles', -0.5), C2 + '#wind'), (c('e3', 'PRESRR', -0.3), '@end', C2 + '#rmk')],
                    cam=[ck(0, zoom=0.8, fy=0.45), ck('@end', zoom=0.75, fy=0.45)]),
           [e3], sfx=RAIN)

    e4 = v.line('e4', 'At 21 53: wind from {310|three one zero} at 14. 10 miles, a few clouds at 6,000 feet, temperature 13 and dewpoint 4. Cooler, drier and clearing, with a north-west wind, just as expected behind a cold front.', 'awh-11-6')
    v.shot('TEACH', 'Behind the front', '3D side view and map: the front has passed east of the field; the last report is read',
           'wx', wx(study=('fronts', 3), dh=230, acts=[slide(0.3, 't', 240, 6.0)],
                    reveal=hdr(C1, C2, C3) + [(0, C1 + '#wind'), (0, C1 + '#vis'), (0, C1 + '#td')] + [(0, C2 + '#' + k) for k in ('wind', 'vis', 'wx0', 'sky0', 'td', 'rmk')] +
                           [(c('e4', 'at 14', -0.4), C3 + '#wind'), (c('e4', '10 miles', -0.6), C3 + '#vis'), (c('e4', 'a few clouds at 6,000 feet', -1.0), C3 + '#sky0'), (c('e4', 'dewpoint 4', -0.4), C3 + '#td')],
                    ring=[(c('e4', 'dewpoint 4', -0.4), '@end', C3 + '#td')], cam=[ck(0, zoom=0.75, fy=0.45), ck('@end', zoom=0.85, fy=0.45)]),
           [e4], sfx=WIND)

    e5 = v.line('e5', 'A different afternoon. You are south-east of a mature storm. The report: scattered cumulonimbus at 5,000 feet, distant lightning to the north-west, and the storm north-west of the field, moving east.', 'awh-24-17', 'awh-24-19', 'awh-24-23')
    v.shot('TEACH', 'A storm in the report', '3D from the seat and from the side: the mature storm; the CB layer and the remarks',
           'wx', wx(study=('storms', 1), reveal=hdr(T7) + [(c('e5', 'scattered cumulonimbus at 5,000 feet', -1.2), T7 + '#sky0'), (c('e5', 'distant lightning', -0.6), T7 + '#rmk')],
                    ring=[(c('e5', 'scattered cumulonimbus at 5,000 feet', -1.2), c('e5', 'distant lightning', -0.5), T7 + '#sky0'), (c('e5', 'distant lightning', -0.6), '@end', T7 + '#rmk')]),
           [e5], sfx=WIND)

    e6 = v.line('e6', 'Now the radar. Radar shows precipitation, not cloud. This picture was stamped at 21 40 Zulu, and you are reading it at 21 52, so it is already 12 minutes old. The storm is moving from {270|two seven zero} at 15 knots.', 'awh-15-1', 'awh-3-2')
    e7 = v.line('e7', 'And the weather it shows may be 15 to 20 minutes older than that stamp. So the heavy core may now be up to 8 miles east of where it is drawn.', 'awh-22-21')
    v.shot('TEACH', 'The storm on radar', '3D from the seat and side with the radar mosaic and its timeline',
           'wx', wx(study=('storms', 2), acts=[tap(c('e6', 'Radar shows precipitation', -0.3), 'map#radar'), tab(c('e7', 'And the weather it shows', -0.3), 1)],
                    reveal=hdr(T7), num=[(c('e6', 'at 15 knots', -0.3), '@end', '2140'), (c('e6', 'at 15 knots', -0.3), '@end', '2152')]),
           [e6, e7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WXVideo(F + '/v5', 'wx-3-v5', 3, 5, 'Mistakes and recap', 'Five ways to misjudge rising air', music=4, poster=55.0)
    c = v.cue
    f1 = v.line('f1', 'Mistake one: treating a front\'s arrival as a timetable. 32 miles at 22 knots says about an hour and a half. But the analysis is a snapshot of where the front was, and fronts speed up, slow down and push gusts out ahead. Expect it around then, and confirm with newer reports and radar.', 'awh-11-6')
    v.shot('TEACH', 'A front is not a timetable', '3D side view and the surface map: the cold front before it arrives',
           'wx', wx(study=('fronts', 6), dh=230, chip=[(0.3, '@end', 'Mistake: a front on a timetable')],
                    num=[(c('f1', '32 miles at 22 knots', -1.2), c('f1', 'But the analysis', 0), '32')], cam=[ck(0, zoom=0.85, fy=0.45), ck('@end', zoom=0.8, fy=0.45)]),
           [f1], sfx=WIND)

    f2 = v.line('f2', 'Mistake two: reading a radar picture as live. It shows where the storm was, and the guidance is never to use it alone to pick a way through a line of storms.', 'awh-22-21')
    v.shot('TEACH', 'Radar is not live', '3D from the seat with the radar mosaic: the storm ahead',
           'wx', wx(study=('storms', 3), dh=230, chip=[(0.3, '@end', 'Mistake: radar as live')]),
           [f2], sfx=WIND)

    f3 = v.line('f3', 'Mistake three: thinking the clear air beside a storm is safe. Hail can fall miles from the cloud, and turbulence can reach 20 miles from the echo. Stay at least 20 miles from a severe or intense storm. Never fly under it or its anvil, and never take off or land with one approaching.', 'awh-22-21')
    v.shot('TEACH', 'Clear air is not safe', '3D side view of the mature storm: the anvil and the gust front reach far from the rain',
           'wx', wx(study=('storms', 0), dock=False, acts=[ctl(0.2, 'st', MAT)], chip=[(0.3, '@end', 'Mistake: close in clear air')],
                    cam=[ck(0, zoom=1.15, fy=0.27), ck('@end', zoom=1.05, fx=0.45, fy=0.3)]),
           [f3], sfx=RAIN)

    f4 = v.line('f4', 'Mistake four: trusting a sudden gain in airspeed near a storm. In a microburst the headwind comes first, then the downdraft, then a tailwind that takes away airspeed and climb, close to the ground.', 'awh-22-10')
    v.shot('TEACH', 'The gain is the warning', '3D side view: the path of an airplane taking off through a microburst',
           'wx', wx(study=('storms', 4), dock=False, chip=[(0.3, '@end', 'Mistake: trusting the gain')], cam=[ck(0, zoom=0.8, fx=0.3, fy=0.25), ck('@end', zoom=0.8, fx=0.7, fy=0.25)]),
           [f4], sfx=RAIN)

    f5 = v.line('f5', 'Mistake five: reading the cloud base estimate as a height above sea level. It is above the ground, so add the field elevation for your altimeter.', 'awh-12-3')
    v.shot('TEACH', 'Above the ground', '3D side view: the cumulus base above the field',
           'wx', wx(study=('fronts', 2), dock=False, chip=[(0.3, '@end', 'Mistake: base above sea level')], cam=[ck(0, zoom=0.55, fy=-0.06), ck('@end', zoom=0.6, fy=-0.06)]),
           [f5], sfx=WIND)

    f6 = v.line('f6', 'So: air that rises cools, and cloud forms where the spread reaches zero. Stable air makes layers, unstable air builds towers. Cold fronts are fast and narrow, warm fronts slow and wide. And give a severe or intense storm at least 20 miles.', 'awh-12-3', 'awh-13-2', 'awh-11-5', 'awh-11-6', 'awh-22-21')
    v.shot('TEACH', 'Recap', 'Board: the module in four lines',
           'board', wxboard('Recap', 'Rising air, fronts and storms', [
               item(c('f6', 'air that rises cools', -0.3), 'Rising air', 'Cools; cloud forms where the spread reaches zero'),
               item(c('f6', 'Stable air makes layers', -0.3), 'Stability', 'Stable: layers. Unstable: towers'),
               item(c('f6', 'Cold fronts are fast', -0.3), 'Fronts', 'Cold: fast and narrow. Warm: slow and wide'),
               item(c('f6', 'And give a severe', -0.3), 'Thunderstorms', 'Severe or intense: at least', num='20 miles', tn=c('f6', 'at least 20 miles', -1.0), tone='no')], cols=2),
           [f6])

    f7 = v.line('f7', 'Next: mountains and turbulence, icing, and the pilot reports that tell you what is really out there.')
    v.shot('SCENE', 'Next', '3D: the ridge west of the field with wind blowing across it',
           'wx', wx(study=('mountain', 0), dock=False, cam=[ck(0, dolly=0), ck('@end', dolly=250)]), [f7], sfx=WIND)
    return v


if __name__ == '__main__':
    want = sys.argv[1:] or ['1', '2', '3', '4', '5']
    for n in want: {'1': v1, '2': v2, '3': v3, '4': v4, '5': v5}[n]().save()
