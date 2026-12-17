"""Section 6 (Weather and Weather Reports) videos, module 5: forecasts, advisories and the briefing (5 videos).
Writes content/weather/videos/05-forecasts/v1..v5/video.json. Facts: Aviation Weather Handbook FAA-H-8083-28B (2026
revision) 3.2.2 and 3.3.1 (latency, briefings), 25.1 (analysis), 26.2 and 26.3 (SIGMET, Convective SIGMET,
AIRMET), 27.2.1 (FB winds aloft), 27.4 (TAF), 27.17.1 (convective outlook), 28.2 (GFA); 14 CFR 91.103; ACS PA.I.C.
Reports, forecasts and scenes are the course's own (cases S8, S11, S14 and the flight briefing J at the fictional KXYZ
and Cedar Flats, KXYW)."""
import sys
from wx import *

F = '05-forecasts'
TAF, TAF2 = 'S11.taf', 'S11.taf2'
JM, JW, JU, JT, JT2 = 'J.m1353', 'J.w1355', 'J.ua', 'J.taf', 'J.taf2'
J2SC = {'place': 'airport', 'views': ['seat', 'side'], 'all': ['seat', 'side'], 'fromTaf': [JT2, 1], 'mk': [['layers', {'ceil': 0}], 'ground'], 'illus': 'Simulated view of that forecast, drawn at KXYZ for scale'}
T2SC = {'place': 'airport', 'views': ['seat', 'side'], 'all': ['seat', 'side'], 'fromTaf': [TAF, 2], 'mk': ['landmarks', ['layers', {'ceil': 0}], 'ground'], 'illus': 'Simulated view of what the forecast group expects'}
K2SC = {'place': 'airport', 'views': ['seat', 'side'], 'all': ['seat', 'side'], 'fromTaf': [TAF2, 1], 'mk': [['layers', {'ceil': 0}], 'ground'], 'illus': 'Simulated view of that forecast, drawn at KXYZ for scale'}
CRUISESC = {'place': 'mtn', 'views': ['seat'], 'p': {'cap': 0, 'wave': False}, 'illus': 'Illustration: cruising west toward the ridge'}
S14SC = {'place': 'airport', 'views': ['seat'], 'from': 'S14.m1853'}
WAVE = [setp(0, {'cap': 0.6, 'wave': True}), fx(0, {'mk': [['mtn', {'flow': True, 'seat': True}]]})]


def hdr(*ids): return [(0, i + '#type') for i in ids] + [(0, i + '#station') for i in ids]


def grp(rep, gi, keys, t): return [(t, f'{rep}#g{gi}.{k}') for k in keys]


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WXVideo(F + '/v1', 'wx-5-v1', 5, 1, 'Why it matters', 'A forecast for when you will be there', music=0, poster=60.0)
    c = v.cue
    p1 = v.line('p1', 'Saturday morning at Aviationary Field. Light wind, a few high clouds, and good visibility. Out of the windshield it is a fine day to fly through the pass to Cedar Flats.')
    v.shot('SCENE', 'Why it matters', '3D from the seat: a fine morning at the field, the wind sock barely moving',
           'wx', wx(study=('flight', 0), dock=False, cam=[ck(0, yaw=-8), ck('@end', yaw=6)]), [p1], sfx=WIND)

    p2 = v.line('p2', 'And everything observed agrees. Both airports report 10 miles, and at 14 20 Zulu a pilot found the pass open, the ridge tops clear. But all of it was seen around 8 this morning, and you leave at 1 PM.', 'awh-3-2')
    p2b = v.line('p2b', 'Weather changes, and every report has an age. What matters is the weather for the time you will actually be flying, and at the place where you will land.', 'awh-3-2')
    v.shot('TEACH', 'Everything observed', 'The briefing desk: the two airport reports and the pilot report from the pass',
           'wx', wx(study=('flight', 1), dh=300, reveal=hdr(JM, JW) + [(0, JU + '#type'), (c('p2', 'Both airports report 10 miles', -0.6), JM + '#vis'), (c('p2', 'Both airports report 10 miles', -0.6), JW + '#vis'),
                                                          (c('p2', 'at 14 20 Zulu', -0.6), JU + '#tm'), (c('p2', 'the ridge tops clear', -0.5), JU + '#rm')],
                    ring=[(c('p2', 'the ridge tops clear', -0.5), c('p2', 'But all of it', -0.3), JU + '#rm')]),
           [p2, p2b], sfx=WIND)

    p3 = v.line('p3', 'The forecast for Cedar Flats says that from 18 hundred Zulu on the 16th: wind from {270|two seven zero} at 12, 5 miles in light rain showers, broken cloud at 2,500 feet, overcast at 4,000. That is what you would land in.', 'awh-27-15')
    v.shot('TEACH', 'What is forecast', 'The Cedar Flats forecast: the group in force when you would land, and the side view of that weather drawn at the field',
           'wx', wx(study=('flight', 2), dh=230, acts=[newscene(0, J2SC), pick(c('p3', 'That is what you would land in', -0.3), JT2 + '#g1'), submit(c('p3', 'That is what you would land in', 0.2))],
                    num=[(c('p3', 'broken cloud at 2,500 feet', -0.9), '@end', '2,500'), (c('p3', 'overcast at 4,000', -0.6), '@end', '4,000')],
                    reveal=hdr(JT2) + [(c('p3', 'on the 16th', -0.5), JT2 + '#g1.fm'), (c('p3', 'at 12', -0.3), JT2 + '#g1.wind'), (c('p3', '5 miles', -0.4), JT2 + '#g1.vis'), (c('p3', 'in light rain showers', -0.6), JT2 + '#g1.wx0'),
                                       (c('p3', 'broken cloud at 2,500 feet', -0.9), JT2 + '#g1.sky0'), (c('p3', 'overcast at 4,000', -0.6), JT2 + '#g1.sky1')]),
           [p3], sfx=RAIN)

    p4 = v.line('p4', 'The rule says that before a flight away from the airport, the pilot in command must become familiar with all available information, including weather reports and forecasts.', 'cfr-91-103')
    v.shot('TEACH', 'The rule', 'Board: 14 CFR 91.103, preflight action',
           'board', wxboard('14 CFR 91.103, Preflight action', 'Reports and forecasts, before you go', [
               item(c('p4', 'before a flight away from the airport', -0.4), 'Every pilot in command', 'Before a flight away from the vicinity of an airport'),
               item(c('p4', 'all available information', -0.4), 'All available information', 'Including weather reports and forecasts', tone='amber')], cols=2),
           [p4])

    p5 = v.line('p5', 'The private pilot test expects you to read a TAF, the winds aloft, AIRMETs and SIGMETs, the graphical forecasts and the convective outlook, and then to make a go or no-go decision from all of it.', 'acs-wx')
    v.shot('TEACH', 'On the test', 'Board: the ACS weather products and the decision',
           'board', wxboard('Private Pilot ACS, PA.I.C Weather Information', 'What the test expects you to know', [
               item(c('p5', 'read a TAF', -0.2), 'TAF', 'The forecast for one airport'),
               item(c('p5', 'the winds aloft', -0.2), 'Winds aloft', 'Wind and temperature at altitude'),
               item(c('p5', 'AIRMETs and SIGMETs', -0.3), 'AIRMET and SIGMET', 'Hazards along the route'),
               item(c('p5', 'the graphical forecasts', -0.3), 'GFA and outlook', 'The picture between airports'),
               item(c('p5', 'make a go or no-go decision', -0.4), 'The decision', 'Go, wait, or change the plan', tone='amber')], cols=3),
           [p5])

    p6 = v.line('p6', 'In this module: the key terms, how to find the forecast for the time you will actually be there, how to lay an advisory over your route, a whole briefing worked through, and the mistakes to avoid.')
    v.shot('SCENE', 'This module', '3D from the seat and the side: the ridge with cloud on its tops',
           'wx', wx(study=('advisories', 0), dock=False, acts=WAVE, cam=[ck(0, yaw=4), ck('@end', yaw=-4)]), [p6], sfx=WIND)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WXVideo(F + '/v2', 'wx-5-v2', 5, 2, 'Key terms', 'TAF, winds aloft, AIRMET and SIGMET', music=1, poster=97.0)
    c = v.cue
    q1 = v.line('q1', 'A TAF is a forecast for one airport: for the area within 5 statute miles of its runways. It uses the same codes as a METAR. This one was issued on the 4th at 17 30 Zulu, and is valid from 18 Zulu on the 4th to 18 Zulu on the 5th.', 'awh-27-6', 'awh-27-8')
    v.shot('TEACH', 'TAF', 'The KXYZ forecast with its timeline: the issue time and the valid period',
           'wx', wx(study=('taf', 0), dh=300, acts=[tap(c('q1', 'This one was issued', -0.3), TAF + '#issued'), tap(c('q1', 'and is valid from', -0.3), TAF + '#valid')],
                    reveal=hdr(TAF) + [(c('q1', 'at 17 30 Zulu', -0.6), TAF + '#issued'), (c('q1', '18 Zulu on the 5th', -0.6), TAF + '#valid')],
                    num=[(c('q1', '18 Zulu on the 5th', -0.6), '@end', '0418')]),
           [q1], sfx=WIND)

    q2 = v.line('q2', 'Inside it, FM means from: a lasting change, which replaces everything before it. TEMPO means temporary changes, each lasting an hour or less, and more likely than not. PROB30 is a 30 percent chance.', 'awh-27-15', 'awh-27-17')
    v.shot('TEACH', 'FM, TEMPO, PROB30', 'Board: the three change groups of a TAF',
           'board', wxboard('Aviation Weather Handbook, TAF change groups', 'How a TAF changes over time', [
               item(c('q2', 'FM means from', -0.3), 'FM', 'From: a lasting change; replaces everything before it'),
               item(c('q2', 'TEMPO means temporary', -0.3), 'TEMPO', 'Temporary: each an hour or less, more likely than not', tone='amber'),
               item(c('q2', 'PROB30 is', -0.3), 'PROB30', 'A chance of', num='30%', tn=c('q2', 'a 30 percent chance', -0.8))], cols=3),
           [q2])

    q3 = v.line('q3', 'The winds aloft forecast gives wind and temperature at set altitudes. At Cedar Flats, at 6,000 feet, {3035+02|three zero three five, plus zero two} means: from 300 degrees true, at 35 knots, and plus 2 degrees Celsius. The direction is in tens of degrees. No wind is forecast within 1,500 feet of the station, and no temperature within 2,500.', 'awh-27-4')
    v.shot('TEACH', 'Winds aloft', '3D cockpit view cruising toward the ridge, with the winds aloft blocks',
           'wx', wx(study=('taf', 3), dh=330, views=['seat'], acts=[tap(c('q3', 'At Cedar Flats, at 6,000 feet', -0.3), 'S11.fb1#XYW@6000')],
                    num=[(c('q3', 'At Cedar Flats, at 6,000 feet', -0.8), '@end', '6000'), (c('q3', 'At Cedar Flats, at 6,000 feet', 0.1), '@end', '3035+02')], cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [q3], sfx=CRUISE)

    q4 = v.line('q4', 'A G-AIRMET warns of weather that matters most to small airplanes. Sierra is IFR and mountain obscuration. Tango is moderate turbulence, strong surface wind and low-level wind shear. Zulu is moderate icing.', 'awh-26-15', 'awh-26-16')
    v.shot('TEACH', 'G-AIRMET', '3D from the seat and side of the ridge, with the advisory areas over the route map',
           'wx', wx(study=('advisories', 0), dh=300, acts=WAVE + [tap(c('q4', 'Sierra is', -0.3), 'map#sierra'), tap(c('q4', 'Tango is', -0.3), 'map#tango')],
                    chip=[(c('q4', 'Sierra is', -0.3), c('q4', 'Tango is', -0.3), 'Sierra: IFR, mountain obscuration'), (c('q4', 'Tango is', -0.3), c('q4', 'Zulu is', -0.3), 'Tango: turbulence, wind, wind shear'), (c('q4', 'Zulu is', -0.3), '@end', 'Zulu: icing')]),
           [q4], sfx=WIND)

    q5 = v.line('q5', 'A SIGMET is for hazards to every aircraft, such as severe turbulence or severe icing. A Convective SIGMET is for thunderstorms, and it always implies severe turbulence, severe icing and low-level wind shear.', 'awh-26-5', 'awh-26-7')
    v.shot('TEACH', 'SIGMET', '3D side view of a mature thunderstorm',
           'wx', wx(study=('advisories', 3), dock=False, cam=[ck(0, zoom=1.05, fy=0.3), ck('@end', zoom=1.15, fy=0.27)]),
           [q5], sfx=RAIN)

    q6 = v.line('q6', 'And there are three kinds of briefing. Standard: the full picture before a flight. Abbreviated: an update to an earlier briefing, or for a delayed departure. Outlook: for a departure six or more hours away.', 'awh-3-3', 'awh-3-4')
    v.shot('TEACH', 'Briefings', 'Board: standard, abbreviated and outlook briefings',
           'board', wxboard('Aviation Weather Handbook, weather briefings', 'Three kinds of briefing', [
               item(c('q6', 'Standard', -0.2), 'Standard', 'The full picture before a flight'),
               item(c('q6', 'Abbreviated', -0.2), 'Abbreviated', 'An update, or a delayed departure'),
               item(c('q6', 'Outlook', -0.2), 'Outlook', 'Departure six or more hours away')], cols=3),
           [q6])
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WXVideo(F + '/v3', 'wx-5-v3', 5, 3, 'How it works', 'Find the forecast for your arrival', music=2, poster=40.0)
    c = v.cue
    r1 = v.line('r1', 'A TAF is a timeline. Its first group is in force from the start, until the first FM replaces it. Move your arrival along it, and the view shows what each group expects.', 'awh-27-15')
    v.shot('TEACH', 'A TAF is a timeline', '3D from the seat: the weather each forecast group expects, as the arrival time slides along the forecast',
           'wx', wx(study=('taf', 1), dh=230, acts=[slide(c('r1', 'Move your arrival', -0.3), 'eta', 600, 7.0)], reveal=hdr(TAF), cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [r1], sfx=WIND)

    r2 = v.line('r2', 'Say you land at 8:30 PM Mountain Daylight Time on the 4th. Add six hours for Zulu: that is 02 30 Zulu, and the date is now the 5th. The last FM at or before that is FM, the 5th, 02 hundred: wind from {300|three zero zero} at 12, gusting 20, 4 miles in light rain, broken at 2,000. Everything before that FM no longer applies.', 'awh-27-15')
    v.shot('TEACH', 'Your arrival, in Zulu', 'The KXYZ forecast and its timeline: the group in force at 0230Z on the 5th is picked',
           'wx', wx(study=('taf', 2), dh=230, acts=[newscene(0, T2SC), pick(c('r2', 'The last FM at or before that', -0.3), TAF + '#g2'), submit(c('r2', 'broken at 2,000', 0.1))],
                    num=[(c('r2', 'broken at 2,000', -0.6), '@end', '2,000')],
                    reveal=hdr(TAF) + grp(TAF, 2, ['fm'], c('r2', '02 hundred', -0.6)) + grp(TAF, 2, ['wind'], c('r2', 'gusting 20', -0.5)) + grp(TAF, 2, ['vis', 'wx0'], c('r2', 'in light rain', -0.4)) + grp(TAF, 2, ['sky0'], c('r2', 'broken at 2,000', -0.6)),
                    chip=[(c('r2', 'that is 02 30 Zulu', -0.5), '@end', '8:30 PM MDT on the 4th = 0230Z on the 5th')]),
           [r2], sfx=RAIN)

    r3 = v.line('r3', 'For the winds aloft, make three choices: the block whose for-use period holds your flight time, the station nearest that part of the route, and the altitude nearest your cruise. For 02 30 Zulu that is the second block, not the first on the page. Near Cedar Flats at 6,000 feet: from 300 degrees at 35 knots, and plus 2 degrees.', 'awh-27-4', 'awh-27-6')
    v.shot('TEACH', 'Winds aloft: three choices', 'The three winds aloft blocks and their for-use periods on the timeline',
           'wx', wx(study=('taf', 3), dh=330, views=['seat'], acts=[newscene(0, CRUISESC), tap(c('r3', 'that is the second block', -0.3), 'S11.fb1'), tap(c('r3', 'Near Cedar Flats at 6,000 feet', -0.3), 'S11.fb1#XYW@6000')],
                    num=[(c('r3', 'Near Cedar Flats at 6,000 feet', -0.8), '@end', '6000'), (c('r3', 'and plus 2 degrees', -0.5), '@end', '3035+02')]),
           [r3], sfx=CRUISE)

    r4 = v.line('r4', 'An advisory comes down to four facts: what, where, how high, and when. Here, Sierra: mountains obscured, over the pass. Tango: moderate turbulence, below 14,000 feet, over the whole route.', 'awh-26-16')
    r5 = v.line('r5', 'G-AIRMETs are snapshots no more than three hours apart. Between two of them, assume the hazard is there. And an advisory matters to you only when your route, your altitude and your time are all inside it. So check every snapshot that covers your flight, not only the first one.', 'awh-26-15', 'awh-26-16')
    v.shot('TEACH', 'Four facts', 'The advisories over the route, in the terrain figure and on the timeline',
           'wx', wx(study=('advisories', 0), dh=330, acts=WAVE + [tap(c('r4', 'Here, Sierra', -0.3), 'map#sierra'), tap(c('r4', 'Tango', -0.3), 'map#tango'), tab(c('r4', 'below 14,000 feet', -1.0), 1), tap(c('r4', 'below 14,000 feet', -0.8), 'alt#tango'), tab(c('r5', 'G-AIRMETs are snapshots', -0.4), 2), tap(c('r5', 'G-AIRMETs are snapshots', -0.3), 'time#sierra')],
                    num=[(c('r4', 'below 14,000 feet', -1.0), '@end', '14,000')]),
           [r4, r5], sfx=WIND)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WXVideo(F + '/v4', 'wx-5-v4', 5, 4, 'Watch it done', 'One briefing, two departure times', music=3, poster=70.0)
    c = v.cue
    s1 = v.line('s1', 'Saturday, 8:50 in the morning. You plan to fly through Ridge Pass to Cedar Flats: 27 miles, about 20 minutes at 6,500 feet, leaving at 1 PM. Your personal minimums: a 3,000 foot ceiling, 5 miles, and 2,000 feet above the pass.')
    v.shot('TEACH', 'The plan', '3D from the seat at KXYZ, with the route map and the terrain along it',
           'wx', wx(study=('flight', 0), dh=230, reveal=hdr(JM), num=[(c('s1', '27 miles', -0.5), '@end', '27')], cam=[ck(0, yaw=-4), ck('@end', yaw=4)],
                    chip=[(c('s1', 'Your personal minimums', -0.3), '@end', 'Minimums: 3,000 ft ceiling · 5 miles · 2,000 ft above the pass')]),
           [s1], sfx=WIND)

    s2 = v.line('s2', 'Everything observed this morning says go. But you land at 19 20 Zulu, and the Cedar Flats forecast from 18 Zulu is 5 miles in rain showers, broken at 2,500. That is below your 3,000 foot minimum.', 'awh-27-15')
    s3 = v.line('s3', 'And it is worse than that. TAF cloud heights are above the airport. 2,500 above Cedar Flats is 3,980 feet above sea level: lower than the 4,100 foot pass.', 'awh-27-14')
    v.shot('TEACH', 'The forecast for your landing', 'The Cedar Flats forecast group for 1920Z and the terrain figure with the forecast cloud base',
           'wx', wx(study=('flight', 2), dh=330, acts=[newscene(0, J2SC), pick(c('s2', 'and the Cedar Flats forecast', -0.3), JT2 + '#g1'), submit(c('s2', 'That is below', -0.3))],
                    reveal=hdr(JT2) + grp(JT2, 1, ['fm'], c('s2', 'from 18 Zulu', -0.5)) + grp(JT2, 1, ['vis', 'wx0'], c('s2', 'in rain showers', -0.5)) + grp(JT2, 1, ['sky0'], c('s2', 'broken at 2,500', -0.7)),
                    num=[(c('s3', 'is 3,980 feet', -1.0), '@end', '3,980'), (c('s3', 'the 4,100 foot pass', -0.8), '@end', '4,100')]),
           [s2, s3], sfx=RAIN)

    s4 = v.line('s4', 'And G-AIRMET Sierra, mountains obscured, lies across the pass for the time you would be there. Two forecasts agree. So at 1 PM, you do not go. You wait: the Cedar Flats forecast improves from 00 Zulu on the 17th, to more than 6 miles and scattered cloud at 5,000.', 'awh-26-16', 'awh-27-15')
    v.shot('TEACH', 'Decide', 'The briefing map at the flight time: Sierra across the pass, and the forecast that improves later',
           'wx', wx(study=('flight', 3), dh=300, reveal=hdr(JT2) + grp(JT2, 2, ['fm'], c('s4', 'improves from 00 Zulu on the 17th', -0.6)) + grp(JT2, 2, ['vis'], c('s4', 'more than 6 miles', -0.6)) + grp(JT2, 2, ['sky0'], c('s4', 'scattered cloud at 5,000', -0.8)),
                    ring=[(c('s4', 'improves from 00 Zulu on the 17th', -0.6), '@end', JT2 + '#g2')]),
           [s4], sfx=WIND)

    s5 = v.line('s5', 'Now keep the briefing exactly as it is, and slide the departure earlier. Leave at 15 Zulu, 9 in the morning, and the same products support going. A briefing answers a question about one flight time.')
    s6 = v.line('s6', 'Whatever you choose, get an update before you leave: an abbreviated briefing, giving the time of the first one.', 'awh-3-4')
    v.shot('TEACH', 'Same briefing, earlier departure', '3D from the seat with the timeline: the departure slides to 1500Z and the forecast groups in force change',
           'wx', wx(study=('flight', 6), dh=300, acts=[slide(c('s5', 'slide the departure earlier', -0.3), 'dep', 0, 5.0)], cam=[ck(0, yaw=-3), ck('@end', yaw=3)], reveal=hdr(JT, JT2),
                    chip=[(c('s5', 'Leave at 15 Zulu', -0.4), '@end', 'Depart 1500Z: go')]),
           [s5, s6], sfx=WIND)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WXVideo(F + '/v5', 'wx-5-v5', 5, 5, 'Mistakes and recap', 'Five ways to misread a forecast', music=4, poster=24.0)
    c = v.cue
    t1 = v.line('t1', 'Mistake one: forgetting that the date changes at midnight Zulu. Landing at 6:15 PM Mountain Daylight Time on the 4th is 00 15 Zulu on the 5th. Find the group for that. Here, it is still the one from 23 Zulu on the 4th: 3 miles in light rain and mist, and overcast at 1,500.', 'awh-27-8')
    G = TAF2 + '#g1.'
    v.shot('TEACH', 'The date changes', 'The Cedar Flats forecast and its timeline across midnight UTC',
           'wx', wx(study=('taf', 5), dh=230, acts=[newscene(0, K2SC)],
                    reveal=hdr(TAF2) + [(c('t1', 'the one from 23 Zulu', -0.4), G + 'fm'), (c('t1', '3 miles', -0.4), G + 'vis'),
                                        (c('t1', 'light rain', -0.3), G + 'wx0'), (c('t1', 'and mist', -0.3), G + 'wx1'), (c('t1', 'overcast at 1,500', -0.4), G + 'sky0')],
                    ring=[(c('t1', 'the one from 23 Zulu', -0.4), '@end', G + 'fm')],
                    chip=[(0.3, '@end', 'Mistake: the date at 0000Z')]),
           [t1], sfx=WIND)

    t2 = v.line('t2', 'Mistake two: reading a surface analysis as a forecast. It shows where the fronts and pressure systems were, from observations, at the time printed on it. A new one comes out only every 3 hours.', 'awh-25-1', 'awh-25-8')
    v.shot('TEACH', 'An analysis is the past', '3D side view of the cold front and the surface analysis',
           'wx', wx(study=('charts', 0), dh=230, reveal=hdr('S5.m1753'), chip=[(0.3, '@end', 'Mistake: an analysis as a forecast')], cam=[ck(0, zoom=0.95, fy=0.4), ck('@end', zoom=0.9, fy=0.4)]),
           [t2], sfx=WIND)

    t3 = v.line('t3', 'Mistake three: thinking no SIGMET means smooth air. Moderate turbulence and moderate icing are in the AIRMETs, and they matter most to small airplanes.', 'awh-26-5', 'awh-26-15')
    v.shot('TEACH', 'No SIGMET is not smooth air', '3D from the seat and side: the ridge in strong wind, with the turbulence advisory over the route',
           'wx', wx(study=('advisories', 1), dh=300, acts=WAVE, chip=[(0.3, '@end', 'Mistake: no SIGMET, so smooth')]),
           [t3], sfx=WIND)

    t4 = v.line('t4', 'Mistake four: leaning on an old observation. Pass open at 16 40 was true at 16 40. By 20 Zulu, a newer report and an amended forecast show the weather has moved in. And an amended TAF replaces the old one at once.', 'awh-3-2', 'awh-27-8')
    v.shot('TEACH', 'Old news', 'The briefing desk at 2000Z: the old pilot report, the newer report and the amended forecast',
           'wx', wx(study=('briefing', 5), dh=330, acts=[newscene(0, S14SC)], reveal=[(0, 'S14.ua#type'), (c('t4', 'Pass open at 16 40', -0.6), 'S14.ua#tm'), (c('t4', 'Pass open at 16 40', -0.6), 'S14.ua#rm')] + hdr('S14.w1855', 'S14.tafA'),
                    chip=[(0.3, '@end', 'Mistake: an old observation')], ring=[(c('t4', 'Pass open at 16 40', -0.6), c('t4', 'By 20 Zulu', -0.3), 'S14.ua#tm')]),
           [t4], sfx=WIND)

    t5 = v.line('t5', 'Mistake five: taking the first winds aloft block on the page. Use the one whose for-use period holds your flight time.', 'awh-27-4')
    v.shot('TEACH', 'The right block', 'The three winds aloft blocks and the flight time on the timeline',
           'wx', wx(study=('taf', 4), dh=330, acts=[newscene(0, CRUISESC)], chip=[(0.3, '@end', 'Mistake: the first block on the page')]),
           [t5], sfx=CRUISE)

    t6 = v.line('t6', 'So: read the time of every product before what it says. Find the forecast for when you will actually be there. Lay each advisory over your route, altitude and time. Then decide against your own minimums, and update before you go.', 'awh-3-2', 'awh-27-15', 'awh-26-16', 'awh-3-4')
    v.shot('TEACH', 'Recap', 'Board: the module in four lines',
           'board', wxboard('Recap', 'Forecasts and the decision', [
               item(c('t6', 'read the time', -0.3), 'Time first', 'When was it observed, issued, valid?'),
               item(c('t6', 'Find the forecast', -0.3), 'Your arrival', 'The group in force when you get there'),
               item(c('t6', 'Lay each advisory', -0.3), 'Advisories', 'Route, altitude and time all inside?'),
               item(c('t6', 'Then decide', -0.3), 'Decide', 'Against your own minimums, then update', tone='amber')], cols=2),
           [t6])

    t7 = v.line('t7', 'That completes Weather and Weather Reports. Next in the course: airports and radio communication.')
    v.shot('SCENE', 'Next', '3D from the seat: a clear day at the field',
           'wx', wx(study=('flight', 0), dock=False, cam=[ck(0, yaw=6), ck('@end', yaw=-6)]), [t7], sfx=WIND)
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
