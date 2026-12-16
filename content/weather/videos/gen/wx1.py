"""Section 6 (Weather and Weather Reports) videos, module 1: the airport report, METAR and SPECI (5 videos).
Writes content/weather/videos/01-metar/v1..v5/video.json. Facts: Aviation Weather Handbook FAA-H-8083-28B (2026
revision) 24.4 and Table 3-5; 14 CFR 91.103; ACS 6C Task I.C. The reports are the course's own (case S1, Aviationary
Field KXYZ, fictional), shown on the Section 6 page."""
import sys
from wx import *

F = '01-metar'
M1, SP, M2 = 'S1.m1753', 'S1.s1826', 'S1.m1853'
LM = ['landmarks']
SKY = [['layers', {'ceil': 0}], 'ground']


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WXVideo(F + '/v1', 'wx-1-v1', 1, 1, 'Why it matters', 'A report is a look at the past', music=0, poster=30.0)
    c = v.cue
    a1 = v.line('a1', 'Rain on the windshield, cloud over the field, and a gusty wind. What you can see from the seat is real, but it is only a small piece of the sky.')
    a2 = v.line('a2', 'Before a flight, the FAA expects more than a look outside. The pilot in command must become familiar with all available information about the flight, and away from the airport, that includes weather reports and forecasts.', 'cfr-91-103')
    v.shot('SCENE', 'Why it matters', '3D from the pilot\'s seat at KXYZ: light rain, low cloud, the wind sock swinging; the view turns slowly',
           'wx', wx(scene=apt(M1), dock=False, cam=[ck(0, yaw=9, pitch=1), ck('@end', yaw=-4, pitch=0)]), [a1, a2], sfx=RAIN)

    a3 = v.line('a3', 'The first report you will read is the METAR: the airport\'s routine weather report, made near the top of every hour.', 'awh-24-5')
    a4 = v.line('a4', 'This one says the wind is from {320|three two zero} degrees at 12 knots, gusting 20. The visibility is 5 miles, in light rain. And there is broken cloud at 3,000 feet, with an overcast layer at 5,000.', 'awh-24-10', 'awh-24-11', 'awh-24-12', 'awh-24-16')
    v.shot('TEACH', 'The METAR', '3D from the seat with the report desk: the METAR fills in group by group as the voice reads it',
           'wx', wx(scene=apt(M1, mk=[]), reports=[M1], cam=[ck(0, yaw=4), ck('@end', yaw=-2)],
                    reveal=[(c('a3', 'the METAR', -0.4), M1 + '#type'), (c('a3', 'the METAR', -0.4), M1 + '#station'),
                            (c('a4', 'gusting 20', -1.6), M1 + '#wind'), (c('a4', 'The visibility is 5 miles', -0.5), M1 + '#vis'),
                            (c('a4', 'in light rain', -0.4), M1 + '#wx0'), (c('a4', 'broken cloud at 3,000 feet', -0.6), M1 + '#sky0'),
                            (c('a4', 'overcast layer at 5,000', -0.5), M1 + '#sky1')],
                    ring=[(c('a4', 'This one says', -0.2), c('a4', 'The visibility', -0.3), M1 + '#wind'), (c('a4', 'The visibility', -0.3), c('a4', 'And there is', -0.3), M1 + '#vis'),
                          (c('a4', 'And there is', -0.3), '@end', M1 + '#sky0')]),
           [a3, a4], sfx=RAIN)

    a5 = v.line('a5', 'Every cloud height is measured above the airport, not above sea level. From the side, the layers sit at 3,000 and 5,000 feet above the field.', 'awh-24-15')
    a6 = v.line('a6', 'And every report is a look at the past. It tells you what the weather was at the minute it was made, so the first thing to check is its time: the 8th, at 17 53 Zulu.', 'awh-24-9')
    v.shot('TEACH', 'Heights and time', '3D: the pilot\'s view above, the side view below with both cloud layers to scale; the time group appears',
           'wx', wx(scene=apt(M1, views=('seat', 'side'), mk=SKY), reports=[M1],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#wind'), (0, M1 + '#vis'), (0, M1 + '#wx0'), (0, M1 + '#sky0'), (0, M1 + '#sky1'),
                            (c('a6', 'the 8th, at 17 53', -0.6), M1 + '#time')],
                    num=[(c('a5', 'the layers sit at 3,000', -0.6), c('a6', 'the first thing', -0.3), '3,000'), (c('a5', 'and 5,000', -0.5), c('a6', 'the first thing', -0.3), '5,000')],
                    ring=[(c('a6', 'the 8th, at 17 53', -0.4), '@end', M1 + '#time')],
                    cam=[ck(0, yaw=2), ck('@end', yaw=-2)]),
           [a5, a6], sfx=RAIN)

    a7 = v.line('a7', 'When the weather changes enough between the hourly reports, the station sends a special report, a SPECI, as soon as it can. Here, the cloud base came down from 3,000 feet to 1,200.', 'awh-24-6')
    v.shot('TEACH', 'The special report', '3D: the cloud comes down over the field; the SPECI arrives on the desk with its new cloud group',
           'wx', wx(scene=apt(SP, views=('seat', 'side'), mk=[['layers', {'ceil': 0}], 'ground']), reports=[M1, SP],
                    reveal=[(0, M1 + '#' + k) for k in ('type', 'station', 'time', 'wind', 'vis', 'wx0', 'sky0', 'sky1')] + [(c('a7', 'a SPECI', -0.3), SP + '#type'), (c('a7', 'a SPECI', -0.3), SP + '#station'), (c('a7', 'to 1,200', -0.6), SP + '#sky0')],
                    num=[(c('a7', 'came down from 3,000', -0.6), '@end', '3,000'), (c('a7', 'to 1,200', -0.6), '@end', '1,200')],
                    ring=[(c('a7', 'to 1,200', -0.5), '@end', SP + '#sky0')],
                    cam=[ck(0, yaw=-3), ck('@end', yaw=2)]),
           [a7], sfx=RAIN)

    a8 = v.line('a8', 'On the checkride, the ACS lists airport observations, the METAR and the SPECI, among the weather products you must understand, and asks you to correlate weather information to make a go or no-go decision.', 'acs-wx')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about airport reports',
           'board', wxboard('Private Pilot ACS, Area I, Task C', 'Weather information', [
               item(c('a8', 'airport observations', -0.4), 'Airport observations', 'The METAR and the SPECI, with pilot reports (PA.I.C.K2a)'),
               item(c('a8', 'to correlate weather information', -0.4), 'The decision', 'Correlate weather information to make a go/no-go decision (PA.I.C.S3)', tone='amber')], cols=2),
           [a8])

    a9 = v.line('a9', 'In this module: the key terms, how a METAR is built, a report read from start to finish, and the common mistakes.')
    v.shot('SCENE', 'This module', '3D: the side view of the field under its two cloud layers',
           'wx', wx(scene=apt(M1, views=('side',), mk=[]), dock=False, cam=[ck(0, zoom=1.0), ck('@end', zoom=0.9, fx=0.3, fy=0.3)]), [a9], sfx=RAIN)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WXVideo(F + '/v2', 'wx-1-v2', 1, 2, 'Key terms', 'The words inside a METAR', music=1, poster=60.0)
    c = v.cue
    b1 = v.line('b1', 'A METAR is the routine weather report, made near the top of every hour. A SPECI is a special report between them, when the weather changes enough to matter.', 'awh-24-5', 'awh-24-6')
    b2 = v.line('b2', 'Times are in Zulu, which is Coordinated Universal Time. The time group always ends with a Z.', 'awh-24-9')
    b3 = v.line('b3', 'AUTO means the report was fully automated, with no person checking it.', 'awh-24-9')
    v.shot('TEACH', 'Report and time', 'Board: METAR, SPECI, Zulu time, AUTO',
           'board', wxboard('Key terms', 'The report itself', [
               item(c('b1', 'A METAR', -0.3), 'METAR', 'The routine hourly report'),
               item(c('b1', 'A SPECI', -0.3), 'SPECI', 'A special report between the hourly ones'),
               item(c('b2', 'Times are in Zulu', -0.3), 'Zulu (UTC)', 'Coordinated Universal Time: the time group ends in Z'),
               item(c('b3', 'AUTO', -0.3), 'AUTO', 'Fully automated: no person checked it', tone='amber')], cols=2),
           [b1, b2, b3])

    b4 = v.line('b4', 'Wind is reported from the direction it blows from, measured from true north, in knots. A gust means the speed varies by 10 knots or more between peaks and lulls. Here: from {320|three two zero} at 12, gusting 20.', 'awh-24-10')
    v.shot('TEACH', 'Wind and gusts', '3D from the seat: the wind sock swings in the gusts; the wind group is picked on the desk',
           'wx', wx(scene=apt(M1, mk=['wind']), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('b4', 'Here: from', -0.3), M1 + '#wind')],
                    num=[(c('b4', 'Here: from', -0.3), '@end', 'wind sock')], ring=[(c('b4', 'Here: from', -0.2), '@end', M1 + '#wind')],
                    cam=[ck(0, yaw=-6), ck('@end', yaw=-10)]),
           [b4], sfx=RAIN)

    b5 = v.line('b5', 'Visibility is in statute miles. At a staffed station it is the prevailing visibility: the greatest distance you can see throughout at least half of the horizon. With 5 miles, the wind turbines 5 miles away are in sight. The power plant stacks, 7 miles out, are lost in the rain.', 'awh-24-11')
    v.shot('TEACH', 'Visibility', '3D from the seat with the landmark labels: the turbines at 5 miles still seen, the stacks at 7 miles gone',
           'wx', wx(scene=apt(M1, mk=LM), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#wind'), (c('b5', 'With 5 miles', -0.3), M1 + '#vis')],
                    num=[(c('b5', 'With 5 miles', -0.3), '@end', 'Wind turbines'), (c('b5', 'The power plant stacks', -0.3), '@end', 'Power plant')],
                    ring=[(c('b5', 'With 5 miles', -0.2), '@end', M1 + '#vis')],
                    cam=[ck(0, yaw=-4), ck('@end', yaw=6)]),
           [b5], sfx=RAIN)

    b6 = v.line('b6', 'Sky cover is counted in eighths of the sky. Few is up to two eighths. Scattered, three to four. Broken, five to seven. And overcast, all eight.', 'awh-24-16')
    b7 = v.line('b7', 'The ceiling is the lowest layer reported broken or overcast. Few and scattered layers are never a ceiling. And when fog or snow hides the whole sky, the report gives a vertical visibility, written VV, and that is the ceiling.', 'awh-24-15', 'awh-24-16')
    v.shot('TEACH', 'Sky cover and ceiling', 'Board: few, scattered, broken and overcast in eighths; the ceiling rule',
           'board', wxboard('Key terms', 'Sky cover, in eighths of the sky', [
               item(c('b6', 'Few is', -0.3), 'FEW', 'Few', num='up to 2/8', tn=c('b6', 'up to two eighths', -0.6)),
               item(c('b6', 'Scattered', -0.3), 'SCT', 'Scattered', num='3/8 to 4/8', tn=c('b6', 'three to four', -0.4)),
               item(c('b6', 'Broken', -0.3), 'BKN', 'Broken', num='5/8 to 7/8', tn=c('b6', 'five to seven', -0.4), tone='amber'),
               item(c('b6', 'And overcast', -0.3), 'OVC', 'Overcast', num='8/8', tn=c('b6', 'all eight', -0.4), tone='amber'),
               item(c('b7', 'The ceiling', -0.3), 'Ceiling', 'The lowest broken or overcast layer', tone='no'),
               item(c('b7', 'And when fog or snow', -0.3), 'VV', 'Vertical visibility into a hidden sky: also a ceiling', tone='no')], cols=3),
           [b6, b7])

    b8 = v.line('b8', 'Cloud heights are in hundreds of feet above the ground at the station. So {BKN030|B K N zero three zero} is broken at 3,000 feet above the field.', 'awh-24-15', 'awh-24-16')
    v.shot('TEACH', 'Heights above the ground', '3D: the side view; the broken layer and its height appear with the ruler from the ground',
           'wx', wx(scene=apt(M1, views=('seat', 'side'), mk=SKY), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('b8', 'So {BKN030|B K N zero three zero}', -0.4), M1 + '#sky0')],
                    num=[(c('b8', 'So {BKN030|B K N zero three zero}', -0.4), '@end', 'BKN030')], ring=[(c('b8', 'So {BKN030|B K N zero three zero}', -0.3), '@end', M1 + '#sky0')]),
           [b8], sfx=RAIN)

    b9 = v.line('b9', 'The dewpoint is the temperature the air must cool to before it is saturated. The gap between them is the spread. Here, temperature 9 and dewpoint 6: a spread of only 3 degrees, so the air is moist.', 'awh-24-18')
    v.shot('TEACH', 'Dewpoint', '3D from the seat in the rain; the temperature and dewpoint group is picked',
           'wx', wx(scene=apt(M1, mk=[]), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('b9', 'Here, temperature 9', -0.4), M1 + '#td')],
                    ring=[(c('b9', 'Here, temperature 9', -0.2), '@end', M1 + '#td')], cam=[ck(0, yaw=3, pitch=4), ck('@end', yaw=-1, pitch=6)]),
           [b9], sfx=RAIN)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WXVideo(F + '/v3', 'wx-1-v3', 1, 3, 'How it works', 'One report, group by group', music=2, poster=40.0)
    c = v.cue
    d1 = v.line('d1', 'A METAR always runs in the same order, so you can read any report the same way. Here is the one from Aviationary Field.', 'awh-24-7')
    d2 = v.line('d2', 'First the type, METAR, and the station, KXYZ. Then the day and time: the 8th, at 17 53 Zulu. Zulu time is the same everywhere, so convert it: here, that is 10 53 in the morning, local time.', 'awh-24-9')
    v.shot('TEACH', 'Type, station, time', '3D from the seat with the desk: the first three groups appear as they are read',
           'wx', wx(study=('metar', 1), reveal=[(c('d2', 'First the type', -0.2), M1 + '#type'), (c('d2', 'and the station', -0.2), M1 + '#station'), (c('d2', 'Then the day and time', -0.2), M1 + '#time')],
                    ring=[(c('d2', 'Then the day and time', -0.2), '@end', M1 + '#time')], cam=[ck(0, yaw=3), ck('@end', yaw=0)]),
           [d1, d2], sfx=RAIN)

    d3 = v.line('d3', 'Next, the wind: from {320|three two zero} degrees true, at 12 knots, gusting 20. Find the wind sock beside the runway.', 'awh-24-10')
    v.shot('TEACH', 'Wind', '3D from the seat: the wind group is selected and the wind sock is labelled',
           'wx', wx(study=('metar', 1), acts=[tap(c('d3', 'Next, the wind', -0.2), M1 + '#wind')],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#time'), (c('d3', 'Next, the wind', -0.2), M1 + '#wind')],
                    num=[(c('d3', 'Find the wind sock', -0.4), '@end', 'wind sock')], cam=[ck(0, yaw=0), ck('@end', yaw=-8)]),
           [d3], sfx=RAIN)

    d4 = v.line('d4', 'Then the visibility, 5 statute miles, and the weather: light rain. A minus sign means light, a plus sign heavy, and no sign moderate. Mist is written BR, and fog FG.', 'awh-24-11', 'awh-24-12')
    v.shot('TEACH', 'Visibility and weather', '3D from the seat: the visibility and weather groups are selected; the turbines at 5 miles are labelled',
           'wx', wx(study=('metar', 1), acts=[tap(c('d4', 'Then the visibility', -0.2), M1 + '#vis'), tap(c('d4', 'and the weather', -0.2), M1 + '#wx0')],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#time'), (0, M1 + '#wind'), (c('d4', 'Then the visibility', -0.2), M1 + '#vis'), (c('d4', 'and the weather', -0.2), M1 + '#wx0')],
                    num=[(c('d4', 'Then the visibility', 0.2), c('d4', 'and the weather', -0.2), 'Wind turbines')], cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [d4], sfx=RAIN)

    d5 = v.line('d5', 'Then the sky, from the lowest layer up. Broken at 3,000 feet: more than half the sky is covered, so this layer is the ceiling. Above it, overcast at 5,000. The side view shows both layers to scale, measured from the ground.', 'awh-24-15', 'awh-24-16')
    v.shot('TEACH', 'Sky condition', '3D: the pilot\'s view and the side view; each cloud group lights its layer, and the ceiling ruler appears',
           'wx', wx(study=('metar', 1), acts=[tap(c('d5', 'Broken at 3,000 feet', -0.3), M1 + '#sky0'), tap(c('d5', 'Above it', -0.2), M1 + '#sky1')],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#time'), (0, M1 + '#wind'), (0, M1 + '#vis'), (0, M1 + '#wx0'),
                            (c('d5', 'Broken at 3,000 feet', -0.3), M1 + '#sky0'), (c('d5', 'Above it', -0.2), M1 + '#sky1')],
                    num=[(c('d5', 'Broken at 3,000 feet', -0.3), '@end', '3,000'), (c('d5', 'Above it, overcast at 5,000', -0.6), '@end', '5,000')]),
           [d5], sfx=RAIN)

    d6 = v.line('d6', 'Then temperature and dewpoint, in degrees Celsius: 9 and 6. A minus temperature would start with an M.', 'awh-24-18')
    d7 = v.line('d7', 'The altimeter setting comes next, with an A and no decimal point: 29 85, which is 29.85 inches of mercury.', 'awh-24-18')
    d8 = v.line('d8', 'Last, the remarks, after RMK. AO2 means an automated station that can tell rain from snow.', 'awh-24-18')
    v.shot('TEACH', 'Temperature, altimeter, remarks', '3D from the seat; the last groups of the report appear and are picked in turn',
           'wx', wx(study=('metar', 1), acts=[tap(c('d6', 'Then temperature and dewpoint', -0.2), M1 + '#td')],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (0, M1 + '#time'), (0, M1 + '#wind'), (0, M1 + '#vis'), (0, M1 + '#wx0'), (0, M1 + '#sky0'), (0, M1 + '#sky1'),
                            (c('d6', 'Then temperature and dewpoint', -0.2), M1 + '#td'), (c('d7', 'The altimeter setting', -0.2), M1 + '#alt'), (c('d8', 'Last, the remarks', -0.2), M1 + '#rmk')],
                    ring=[(c('d7', 'The altimeter setting', -0.2), c('d8', 'Last', -0.3), M1 + '#alt'), (c('d8', 'Last, the remarks', -0.2), '@end', M1 + '#rmk')],
                    cam=[ck(0, yaw=1, pitch=3), ck('@end', yaw=-2, pitch=5)]),
           [d6, d7, d8], sfx=RAIN)

    d9 = v.line('d9', 'Station, time, wind, visibility, weather, sky, temperature and dewpoint, altimeter, remarks. Always in that order. When a group has nothing to report, it is simply left out.', 'awh-24-7')
    v.shot('TEACH', 'The order', 'Board: the groups of a METAR in order',
           'board', wxboard('How it works', 'A METAR, in order', [
               item(c('d9', 'Station', -0.2), 'Station and time', 'KXYZ, day and time in Zulu'),
               item(c('d9', 'wind', -0.2), 'Wind', 'From, in degrees true; knots; gusts'),
               item(c('d9', 'visibility', -0.2), 'Visibility', 'Statute miles'),
               item(c('d9', 'weather', -0.2), 'Weather', 'Light, moderate or heavy; rain, mist, fog...'),
               item(c('d9', 'sky', -0.2), 'Sky', 'Lowest layer first, feet above the ground'),
               item(c('d9', 'temperature and dewpoint', -0.3), 'Temperature / dewpoint', 'Degrees Celsius; M is minus'),
               item(c('d9', 'altimeter', -0.2), 'Altimeter', 'A, then inches of mercury'),
               item(c('d9', 'remarks', -0.2), 'Remarks', 'After RMK')], cols=4),
           [d9])
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WXVideo(F + '/v4', 'wx-1-v4', 1, 4, 'Watch it done', 'Why the station sent a special', music=3, poster=40.0)
    c = v.cue
    e1 = v.line('e1', 'Same airport, same morning. Thirty-three minutes after the hourly report, Aviationary Field sends a SPECI. Something changed enough to matter. Which group was it?', 'awh-24-6')
    v.shot('TEACH', 'The question', '3D: the pilot\'s view and the side view under the lower cloud; the two reports on the desk',
           'wx', wx(study=('metar', 2), reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('e1', 'sends a SPECI', -0.3), SP + '#type'), (c('e1', 'sends a SPECI', -0.3), SP + '#station')],
                    cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [e1], sfx=RAIN)

    e2 = v.line('e2', 'The rules are in a table in the FAA\'s Aviation Weather Handbook. For visibility, a special is needed when it drops below 3 miles, 2 miles or 1 mile. For the ceiling, when it passes 3,000, 1,500, 1,000 or 500 feet.', 'awh-24-6')
    v.shot('TEACH', 'The criteria', 'Board: some of the SPECI criteria from the Handbook\'s Table 24-2',
           'board', wxboard('Aviation Weather Handbook, Table 24-2', 'When a special report is needed (part of the list)', [
               item(c('e2', 'For visibility', -0.3), 'Visibility', 'Drops below', num='3, 2 or 1 mile (and lower values)', tn=c('e2', 'below 3 miles', -0.3)),
               item(c('e2', 'For the ceiling', -0.3), 'Ceiling', 'Passes through', num='3,000, 1,500, 1,000 or 500 ft', tn=c('e2', 'passes 3,000', -0.4), tone='amber'),
               item(c('e2', 'The rules are in a table', 0.5), 'Also', 'Wind shifts, thunderstorms, some precipitation, and more')], cols=3),
           [e2])

    e3 = v.line('e3', 'Visibility fell from 5 miles to 3. But 3 is not below 3, so that alone is not the reason.', 'awh-24-6')
    v.shot('TEACH', 'Not the visibility', '3D: the visibility group of the SPECI is picked and marked wrong',
           'wx', wx(study=('metar', 2), acts=[pick(c('e3', 'Visibility fell', -0.2), SP + '#vis'), submit(c('e3', 'But 3 is not below 3', -0.3))],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('e3', 'Visibility fell', -0.2), M1 + '#vis'), (0, SP + '#type'), (0, SP + '#station'), (c('e3', 'to 3', -0.2), SP + '#vis')],
                    ring=[(c('e3', 'Visibility fell', -0.2), '@end', SP + '#vis')]),
           [e3], sfx=RAIN)

    e4 = v.line('e4', 'Now the sky. The broken layer came down from 3,000 feet to 1,200. That is a new, lower ceiling, and on the way down it passed both 3,000 and 1,500 feet. Either one requires a special report.', 'awh-24-6', 'awh-24-16')
    v.shot('TEACH', 'The ceiling', '3D: the cloud group of the SPECI is picked; the side view shows the ceiling now at 1,200 feet',
           'wx', wx(study=('metar', 2), acts=[pick(c('e4', 'The broken layer came down', -0.3), SP + '#sky0'), submit(c('e4', 'That is a new, lower ceiling', -0.4))],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('e4', 'from 3,000 feet', -0.3), M1 + '#sky0'), (0, SP + '#type'), (0, SP + '#station'), (c('e4', 'to 1,200', -0.3), SP + '#sky0')],
                    num=[(c('e4', 'to 1,200', -0.3), '@end', '1,200')],
                    ring=[(c('e4', 'The broken layer came down', -0.2), '@end', SP + '#sky0')]),
           [e4], sfx=RAIN)

    e5 = v.line('e5', 'Twenty-seven minutes later, the next hourly report comes in.', 'awh-24-5')
    e5b = v.line('e5b', 'In about an hour, the ceiling has gone from 3,000 feet to 1,800, and the visibility from 5 miles to 4, in rain and mist.', 'awh-24-16')
    e5w = v.line('e5w', 'Runway 36 is in use, and the wind is from {330|three three zero} degrees at 14 knots, gusting 22.', 'awh-24-10')
    e6 = v.line('e6', 'Wind is given as the direction it comes from. An airplane pointing north has this wind ahead of it and from the left, so expect a crosswind from the left, stronger in the gusts.', 'awh-24-10')
    v.shot('TEACH', 'The trend', '3D: the pilot\'s view and the side view under the lower ceiling; the next report arrives under the first',
           'wx', wx(scene=apt(M2, views=('seat', 'side'), mk=[['layers', {'ceil': 1}], 'ground']), reports=[M1, M2],
                    reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('e5b', 'from 3,000 feet', -0.3), M1 + '#sky0'), (c('e5b', 'to 1,800', -0.3), M2 + '#sky1'),
                            (c('e5b', 'from 5 miles', -0.3), M1 + '#vis'), (c('e5b', 'to 4', -0.2), M2 + '#vis'), (c('e5b', 'in rain and mist', -0.4), M2 + '#wx0'), (c('e5b', 'in rain and mist', -0.4), M2 + '#wx1'),
                            (c('e5', 'the next hourly report', -0.3), M2 + '#type'), (c('e5', 'the next hourly report', -0.3), M2 + '#station')],
                    num=[(c('e5b', 'to 1,800', -0.3), '@end', '1,800')], ring=[(c('e5b', 'to 1,800', -0.3), '@end', M2 + '#sky1')], cam=[ck(0, yaw=2), ck('@end', yaw=-2)]),
           [e5, e5b], sfx=RAIN)

    v.shot('TEACH', 'The next report', '3D from the seat on runway 36: the new report and its wind group; the wind sock label',
           'wx', wx(study=('metar', 3), reveal=[(0, M2 + '#type'), (0, M2 + '#station'), (c('e5w', 'and the wind is from', -0.3), M2 + '#wind')],
                    acts=[fx(c('e6', 'An airplane pointing north', -0.3), {'mk': ['wind']})],
                    num=[(c('e6', 'An airplane pointing north', -0.3), '@end', 'wind sock')],
                    ring=[(c('e5w', 'and the wind is from', -0.2), '@end', M2 + '#wind')], cam=[ck(0, yaw=0), ck('@end', yaw=-9)]),
           [e5w, e6], sfx=RAIN)

    e7 = v.line('e7', 'The runway number is magnetic and this wind is true, so check the tower\'s broadcast too: on the radio, wind is given from magnetic north.', 'awh-3-15')
    v.shot('TEACH', 'True and magnetic', 'Board: where the wind is given from true north and where from magnetic north',
           'board', wxboard('Aviation Weather Handbook, Table 3-5', 'Which north?', [
               item(c('e7', 'this wind is true', -0.3), 'Written reports', 'METAR, SPECI, TAF: from true north'),
               item(c('e7', 'on the radio', -0.3), 'Radio broadcasts', 'ATIS, ASOS and AWOS by voice: from magnetic north', tone='amber')], cols=2),
           [e7])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WXVideo(F + '/v5', 'wx-1-v5', 1, 5, 'Mistakes and recap', 'Six ways to misread a METAR', music=4, poster=50.0)
    c = v.cue
    f1 = v.line('f1', 'Mistake one: reading cloud heights as heights above sea level. They are above the airport. At a field 1,450 feet high, broken at 3,000 is about 4,450 above sea level.', 'awh-24-15')
    v.shot('TEACH', 'Above the airport', '3D: the side view of the field with its elevation label and the ceiling ruler from the ground',
           'wx', wx(scene=apt(M1, views=('side',), mk=SKY), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('f1', 'broken at 3,000', -0.3), M1 + '#sky0')],
                    num=[(c('f1', 'At a field 1,450 feet high', -0.4), '@end', '1,450'), (c('f1', 'broken at 3,000', -0.3), '@end', '3,000')],
                    cam=[ck(0, zoom=1.0), ck('@end', zoom=0.94, fx=0.25, fy=0.2)]),
           [f1], sfx=RAIN)

    f2 = v.line('f2', 'Mistake two: calling a few or scattered layer the ceiling. Here, scattered at 1,200 feet is not the ceiling. Broken at 2,500 is, because only broken or overcast counts.', 'awh-24-16')
    f2b = v.line('f2b', 'And a related trap: treating the visibility as the same all around. It only has to hold through at least half the horizon. Elsewhere, it can be less than the 5 miles reported.', 'awh-24-11')
    v.shot('TEACH', 'Not every layer', '3D: a low scattered layer under a higher broken one; the broken one is the ceiling',
           'wx', wx(study=('ceiling', 0), acts=[tap(c('f2', 'Here, scattered at 1,200 feet', -0.3), 'S2.m1753#sky0'), tap(c('f2', 'Broken at 2,500', -0.3), 'S2.m1753#sky1')],
                    reveal=[(0, 'S2.m1753#type'), (0, 'S2.m1753#station'), (c('f2', 'Here, scattered at 1,200 feet', -0.3), 'S2.m1753#sky0'), (c('f2', 'Broken at 2,500', -0.3), 'S2.m1753#sky1')],
                    num=[(c('f2', 'Here, scattered at 1,200 feet', -0.3), '@end', '1,200'), (c('f2', 'Broken at 2,500', -0.3), '@end', '2,500')]),
           [f2], sfx=WIND)

    v.shot('TEACH', 'Half the horizon', '3D from the seat with the landmark labels: what can be seen in one direction is not the whole story',
           'wx', wx(scene=apt(M1, mk=LM), reports=[M1], reveal=[(0, M1 + '#type'), (0, M1 + '#station'), (c('f2b', 'than the 5 miles', -0.3), M1 + '#vis')],
                    ring=[(c('f2b', 'than the 5 miles', -0.2), '@end', M1 + '#vis')], cam=[ck(0, yaw=-14), ck('@end', yaw=14)]),
           [f2b], sfx=RAIN)

    f3 = v.line('f3', 'Mistake three: reading the wind as magnetic. In a METAR it is from true north. The radio broadcasts give it from magnetic north.', 'awh-24-10', 'awh-3-15')
    f4 = v.line('f4', 'Mistake four: forgetting how old the report is. The weather may have changed since. At Aviationary Field this morning, the ceiling fell 1,800 feet in half an hour.', 'awh-24-9')
    f5 = v.line('f5', 'And mistake five: taking clear at an automated station to mean a clear sky. CLR means no cloud was detected at or below 12,000 feet.', 'awh-24-16')
    v.shot('TEACH', 'Three more', 'Board: magnetic wind, the report\'s age, and CLR',
           'board', wxboard('Mistakes', 'Three more', [
               item(c('f3', 'Mistake three', -0.3), 'Wind is true', 'A METAR gives it from true north', tone='no'),
               item(c('f4', 'Mistake four', -0.3), 'Check the time', 'Zulu time: the report shows the past', tone='no'),
               item(c('f5', 'And mistake five', -0.3), 'CLR', 'No cloud detected', num='at or below 12,000 ft', tn=c('f5', 'at or below 12,000 feet', -0.9), tone='no')], cols=3),
           [f3, f4, f5])

    f6 = v.line('f6', 'To recap. A METAR is the hourly report and a SPECI the special one between. Read it in order: station, time, wind, visibility, weather, sky, temperature and dewpoint, altimeter, remarks.', 'awh-24-5', 'awh-24-6', 'awh-24-7')
    f7 = v.line('f7', 'Wind is from true north, and a gust is 10 knots or more between peaks and lulls. Heights are above the ground. The ceiling is the lowest broken or overcast layer. And check the time first.', 'awh-24-10', 'awh-24-15', 'awh-24-16', 'awh-24-9')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', wxboard('Recap', 'The airport report', [
               item(c('f6', 'A METAR is the hourly report', -0.3), 'METAR and SPECI', 'Hourly, and special between'),
               item(c('f6', 'Read it in order', -0.3), 'Always in order', 'Station, time, wind, visibility, weather, sky, temp/dew, altimeter, remarks'),
               item(c('f7', 'Wind is from true north', -0.3), 'Wind', 'From true north'),
               item(c('f7', 'Heights are above the ground', -0.3), 'Heights', 'Above the ground'),
               item(c('f7', 'The ceiling', -0.3), 'Ceiling', 'Lowest broken or overcast', tone='amber'),
               item(c('f7', 'And check the time first', -0.3), 'Time first', 'Every report is the past', tone='amber')], cols=3),
           [f6, f7])

    f8 = v.line('f8', 'Next, in module two: ceiling, visibility and fog.')
    v.shot('SCENE', 'Next', '3D from the air: the field and the low ground in the early light',
           'wx', wx(study=('ceiling', 5), dock=False, cam=[ck(0, dolly=0), ck('@end', dolly=260)]), [f8], sfx=WIND)
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
