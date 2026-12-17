"""Section 6 (Weather and Weather Reports) videos, module 2: ceiling, visibility and fog (5 videos).
Writes content/weather/videos/02-ceiling/v1..v5/video.json. Facts: Aviation Weather Handbook FAA-H-8083-28B (2026
revision) 18.1.1 to 18.2.2, 24.4.3.6, 24.4.3.9 and the flight categories on p. 3-28; 14 CFR 91.155(c) and (d). The
reports and scenes are the course's own (cases S2, S3, S4 at the fictional Aviationary Field, KXYZ)."""
import sys
from wx import *

F = '02-ceiling'
A, B, X = 'S2.m1753', 'S2.m1853', 'S2.x3'
N0, N1 = 'S3.m0253', 'S3.m1153'
L0, L1 = 'S4.m1553', 'S4.s1631'
HILLWX = {'vis': 10, 'layers': [{'cover': 'OVC', 'base': 3000}], 'wind': {'dir': 160, 'kt': 5}, 'sunEl': 30}
HILLMK = ['landmarks', 'hillSeat', ['layers', {'ceil': 0, 'view': 'hill'}], ['hill', {'view': 'hill'}]]


def hdr(*ids): return [(0, i + '#type') for i in ids] + [(0, i + '#station') for i in ids]


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WXVideo(F + '/v1', 'wx-2-v1', 2, 1, 'Why it matters', 'How high, and how far', music=0, poster=24.0)
    c = v.cue
    g1 = v.line('g1', 'Two things decide whether you can fly by looking outside: how high the cloud is, and how far you can see. Every METAR gives you both.', 'awh-24-7')
    g2 = v.line('g2', 'Stratus is the cloud most often behind a low ceiling. Over land it tends to be lowest at night and in the early morning, and to lift or burn off by late morning or early afternoon.', 'awh-18-12')
    v.shot('SCENE', 'Why it matters', '3D from the air: gray morning light over the field and the low ground',
           'wx', wx(study=('ceiling', 5), dock=False, num=[], cam=[ck(0, yaw=-6, dolly=0), ck('@end', yaw=4, dolly=320)]), [g1, g2], sfx=WIND)

    g3 = v.line('g3', 'Watch what a lower ceiling takes away. The visibility stays at 10 miles. But bring the overcast down, and the hill beside the departure path, 1,440 feet above the field, disappears into the cloud. You can still see for miles, but the room between the cloud and the ground is gone.')
    v.shot('TEACH', 'A low ceiling', '3D: the pilot\'s view and the side view of Departure Hill; the overcast comes down until the hilltop is in cloud',
           'wx', wx(study=('ceiling', 2), dock=False, acts=[slide(c('g3', 'But bring the overcast down', -0.2), 'c', 1200, 5.0)],
                    num=[(c('g3', '1,440 feet above the field', -1.2), '@end', '1,440')], cam=[ck(0, yaw=2), ck('@end', yaw=-3)]),
           [g3], sfx=WIND)

    g4 = v.line('g4', 'Now lower the visibility instead. The cloud never moves, but the landmarks fade out one at a time, from the farthest in. That is what the report measures: how far you can see and identify things, in statute miles.', 'awh-24-11')
    v.shot('TEACH', 'Low visibility', '3D: the same view; the visibility drops and the landmark labels drop out from the farthest in',
           'wx', wx(study=('ceiling', 3), dock=False, acts=[slide(c('g4', 'The cloud never moves', -0.3), 'v', 5, 6.0)], cam=[ck(0, yaw=-8), ck('@end', yaw=8)]),
           [g4], sfx=WIND)

    g5 = v.line('g5', 'Near an airport with controlled airspace down to the surface, the federal rule on basic VFR weather minimums sets both limits. No VFR flight beneath a ceiling of less than 1,000 feet, and no takeoff or landing under VFR unless the ground visibility is at least 3 statute miles.', 'cfr-91-155')
    v.shot('TEACH', 'The rule', 'Board: 14 CFR 91.155(c) and (d) near an airport with a surface area',
           'board', wxboard('14 CFR 91.155, inside a surface area', 'Two limits, both in the rule', [
               item(c('g5', 'No VFR flight beneath a ceiling', -0.3), 'Ceiling', 'No VFR beneath a ceiling of less than', num='1,000 ft', tn=c('g5', 'less than 1,000 feet', -1.0), tone='amber'),
               item(c('g5', 'and no takeoff or landing', -0.3), 'Ground visibility', 'No VFR takeoff or landing unless it is at least', num='3 statute miles', tn=c('g5', 'at least 3 statute miles', -1.0), tone='amber')], cols=2),
           [g5])

    g6 = v.line('g6', 'And fog takes both at once. It is a cloud whose base is on the ground. It forms when the air near the ground cools to its dewpoint, or when moist air drifts over colder ground or water.', 'awh-18-2', 'awh-18-3', 'awh-18-4')
    g7 = v.line('g7', 'In this module: the key terms, how to find which limit you have, fog forming on a calm night and fog blowing in off a lake, and the mistakes to avoid.')
    v.shot('SCENE', 'Fog', '3D from the air: a fog bank rolls in off the lake toward the field',
           'wx', wx(study=('ceiling', 6), dock=False, acts=[ctl(c('g6', 'or when moist air drifts', -0.6), 'go')], cam=[ck(0, dolly=0), ck('@end', dolly=300)]), [g6], sfx=WIND)
    v.shot('SCENE', 'This module', '3D from the air: the field and Departure Hill under a high overcast',
           'wx', wx(study=('ceiling', 2), dock=False, num=[], cam=[ck(0, yaw=-5), ck('@end', yaw=5)]), [g7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WXVideo(F + '/v2', 'wx-2-v2', 2, 2, 'Key terms', 'Ceiling, visibility, mist and fog', music=1, poster=40.0)
    c = v.cue
    h1 = v.line('h1', 'The ceiling is the lowest layer reported broken or overcast, or a vertical visibility into a sky hidden by fog. Here, cloud is scattered at 1,200 feet and broken at 2,500. The ceiling is 2,500, even though there is cloud lower down.', 'awh-24-16')
    v.shot('TEACH', 'Ceiling', '3D: the pilot\'s view and the side view; each cloud group puts its layer in the sky, and the ceiling ruler marks the broken one',
           'wx', wx(study=('ceiling', 0), acts=[tap(c('h1', 'Here, cloud is scattered', -0.2), A + '#sky0'), tap(c('h1', 'and broken at 2,500', -0.3), A + '#sky1')],
                    reveal=hdr(A) + [(c('h1', 'Here, cloud is scattered', -0.2), A + '#sky0'), (c('h1', 'and broken at 2,500', -0.3), A + '#sky1')],
                    num=[(c('h1', 'Here, cloud is scattered', -0.2), '@end', '1,200'), (c('h1', 'and broken at 2,500', -0.3), '@end', '2,500')]),
           [h1], sfx=WIND)

    h2 = v.line('h2', 'Visibility is how far you can see and identify things along the ground, in statute miles. It is reported as the prevailing visibility: what holds through at least half of the horizon. Here it is 8 miles. The power plant stacks, 7 miles away, are in sight.', 'awh-24-11')
    v.shot('TEACH', 'Visibility', '3D from the seat with the landmark labels: what is in sight at 8 miles',
           'wx', wx(scene=apt(A, mk=['landmarks']), reports=[A], reveal=hdr(A) + [(c('h2', 'Here it is 8 miles', -0.4), A + '#vis')],
                    num=[(c('h2', 'The power plant stacks', -0.3), '@end', 'Power plant')], ring=[(c('h2', 'Here it is 8 miles', -0.3), '@end', A + '#vis')], cam=[ck(0, yaw=-10), ck('@end', yaw=10)]),
           [h2], sfx=WIND)

    h3 = v.line('h3', 'Websites color reports by flight category. VFR is a ceiling above 3,000 feet and a visibility above 5 miles. Marginal VFR is a ceiling of 1,000 to 3,000 feet, or 3 to 5 miles. IFR is 500 to below 1,000 feet, or 1 to below 3 miles. And low IFR is a ceiling below 500 feet, or under 1 mile.', 'awh-3-28')
    h4 = v.line('h4', 'The worse of the two sets the category. And the categories are for awareness only. They are not the legal VFR minimums.', 'awh-3-28')
    v.shot('TEACH', 'Flight categories', 'Board: VFR, MVFR, IFR and LIFR with their ceilings and visibilities',
           'board', wxboard('Aviation Weather Handbook, flight categories', 'Four colors on the weather map', [
               item(c('h3', 'VFR is', -0.2), 'VFR', 'Ceiling above 3,000 ft and visibility above 5 miles', tone='ok'),
               item(c('h3', 'Marginal VFR', -0.2), 'MVFR', 'Ceiling 1,000 to 3,000 ft, or 3 to 5 miles'),
               item(c('h3', 'IFR is', -0.2), 'IFR', 'Ceiling 500 to below 1,000 ft, or 1 to below 3 miles', tone='no'),
               item(c('h3', 'And low IFR', -0.2), 'LIFR', 'Ceiling below 500 ft, or below 1 mile', tone='no'),
               item(c('h4', 'And the categories are for awareness', -0.3), 'For awareness only', 'Not the basic VFR weather minimums of 14 CFR 91.155', tone='amber')], cols=2),
           [h3, h4])

    h5 = v.line('h5', 'Mist, written BR, is a thin gray veil of tiny droplets that keeps the visibility below 7 miles. Fog, written FG, brings it below five-eighths of a mile, and its base is on the ground.', 'awh-18-9', 'awh-18-2')
    v.shot('TEACH', 'Mist and fog', '3D from the seat in mist: the visibility group and the mist group of a later report',
           'wx', wx(study=('ceiling', 4), reveal=hdr(X) + [(c('h5', 'Mist, written BR', -0.2), X + '#wx0'), (c('h5', 'below 7 miles', -0.6), X + '#vis')],
                    ring=[(c('h5', 'Mist, written BR', -0.2), c('h5', 'Fog, written FG', -0.3), X + '#wx0')], cam=[ck(0, yaw=3), ck('@end', yaw=-3)]),
           [h5], sfx=WIND)

    h6 = v.line('h6', 'The spread is the gap between temperature and dewpoint. Fog seldom forms when it is more than 2 degrees Celsius. When it closes to nothing, the air is saturated. Here at dawn: temperature 6, dewpoint 6, and fog.', 'awh-18-2')
    v.shot('TEACH', 'The spread', '3D: dawn at the field in thick fog; the temperature and dewpoint are the same',
           'wx', wx(scene=apt(N1, views=('seat',), mk=[]), reports=[N1], reveal=hdr(N1) + [(c('h6', 'Here at dawn: temperature 6', -0.5), N1 + '#td'), (c('h6', 'dewpoint 6, and fog', -0.3), N1 + '#wx0')],
                    ring=[(c('h6', 'Here at dawn: temperature 6', -0.5), '@end', N1 + '#td')], cam=[ck(0, yaw=-4), ck('@end', yaw=4)]),
           [h6], sfx=WIND)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WXVideo(F + '/v3', 'wx-2-v3', 2, 3, 'How it works', 'Which one limits you?', music=2, poster=30.0)
    c = v.cue
    j1 = v.line('j1', 'A low ceiling and a low visibility are two different limits. To see the difference, keep one fixed and move the other.')
    j2 = v.line('j2', 'Start with 10 miles of visibility under an overcast at 3,000 feet. Bring the ceiling down. At 1,000 feet the field is marginal VFR, and below 1,000 it is IFR. Every landmark is still in sight, but the top of Departure Hill is in the cloud. Notice that the visibility never changed. Only the ceiling did.', 'awh-3-28')
    v.shot('TEACH', 'Move the ceiling', '3D: the pilot\'s view and the side view of the hill; the overcast slides down from 3,000 to 900 feet',
           'wx', wx(study=('ceiling', 2), dock=False, acts=[slide(c('j2', 'Bring the ceiling down', -0.2), 'c', 900, 7.0)],
                    chip=[(c('j2', 'At 1,000 feet', -0.2), c('j2', 'and below 1,000', -0.2), 'Marginal VFR'), (c('j2', 'and below 1,000', -0.2), '@end', 'IFR: the ceiling')],
                    cam=[ck(0, yaw=1), ck('@end', yaw=-2)]),
           [j1, j2], sfx=WIND)

    j3 = v.line('j3', 'Now put the cloud back at 3,000 feet and lower the visibility. The ceiling never moves. But below 3 miles the field is IFR anyway, and the far landmarks are gone.', 'awh-3-28')
    v.shot('TEACH', 'Move the visibility', '3D: the same views; the visibility falls step by step and the farthest landmarks fade first',
           'wx', wx(study=('ceiling', 3), dock=False, acts=[slide(c('j3', 'and lower the visibility', -0.2), 'v', 4, 6.0)],
                    chip=[(c('j3', 'But below 3 miles', -0.2), '@end', 'IFR: the visibility')],
                    cam=[ck(0, yaw=-6), ck('@end', yaw=6)]),
           [j3], sfx=WIND)

    j4 = v.line('j4', 'So with a real report, check both, and the worse one decides. This one has broken cloud at 4,500 feet, which alone would be VFR. But the visibility is 2 miles in mist. That makes it IFR, because of the visibility. A high ceiling does not help much if you can only see 2 miles.', 'awh-3-28', 'awh-24-16')
    v.shot('TEACH', 'Check both', '3D from the seat in mist: the ceiling group, then the visibility group, which is picked as the reason',
           'wx', wx(study=('ceiling', 4), acts=[pick(c('j4', 'But the visibility is 2 miles', -0.3), X + '#vis'), submit(c('j4', 'That makes it IFR', -0.3))],
                    reveal=hdr(X) + [(c('j4', 'broken cloud at 4,500 feet', -0.6), X + '#sky0'), (c('j4', 'But the visibility is 2 miles', -0.3), X + '#vis'), (c('j4', 'in mist', -0.3), X + '#wx0')],
                    chip=[(c('j4', 'That makes it IFR', -0.2), '@end', 'IFR: the visibility')], ring=[(c('j4', 'broken cloud at 4,500 feet', -0.4), c('j4', 'But the visibility', -0.3), X + '#sky0')]),
           [j4], sfx=WIND)

    j5 = v.line('j5', 'Another day, a special report: overcast at 400 feet, and 2 miles in mist. The visibility alone is IFR. But a ceiling below 500 feet is low IFR, and the worse one wins: low IFR, because of the ceiling.', 'awh-3-28')
    v.shot('TEACH', 'The worse one wins', '3D from the seat under an overcast at 400 feet; the cloud group is picked as the reason',
           'wx', wx(study=('ceiling', 7), acts=[pick(c('j5', 'But a ceiling below 500 feet', -0.3), L1 + '#sky0'), submit(c('j5', 'and the worse one wins', -0.3))],
                    reveal=hdr(L1) + [(c('j5', 'overcast at 400 feet', -0.6), L1 + '#sky0'), (c('j5', 'and 2 miles in mist', -0.6), L1 + '#vis'), (c('j5', 'and 2 miles in mist', -0.3), L1 + '#wx0')],
                    chip=[(c('j5', 'The visibility alone', -0.2), c('j5', 'But a ceiling', -0.2), 'Visibility: IFR'), (c('j5', 'But a ceiling', -0.2), '@end', 'Ceiling: low IFR')],
                    cam=[ck(0, yaw=2), ck('@end', yaw=-2)]),
           [j5], sfx=WIND)

    j6 = v.line('j6', 'Low ceiling: you can see far, but you are pushed down toward the ground and anything that sticks up. Low visibility: you can climb, but there is little to see. When both are low, you have both problems at once. Know which one you have.')
    v.shot('TEACH', 'Two limits', 'Board: what a low ceiling takes, and what a low visibility takes',
           'board', wxboard('How it works', 'Two different limits', [
               item(c('j6', 'Low ceiling', -0.2), 'Low ceiling', 'Takes away height: you are pushed toward the ground and the hills', tone='amber'),
               item(c('j6', 'Low visibility', -0.2), 'Low visibility', 'Takes away distance, at every height', tone='amber'),
               item(c('j6', 'Know which one you have', -0.3), 'The category', 'Set by the worse of the two', tone='no')], cols=3),
           [j6])
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WXVideo(F + '/v4', 'wx-2-v4', 2, 4, 'Watch it done', 'Two fogs, two causes', music=3, poster=80.0)
    c = v.cue
    k1 = v.line('k1', 'Evening at Aviationary Field. The report: calm wind, 10 miles, sky clear, temperature 12 and dewpoint 10. A spread of only 2 degrees.', 'awh-24-10', 'awh-24-18')
    k2 = v.line('k2', 'The Handbook lists what favors radiation fog: moist air near the ground, clear skies, and light wind. Under a clear sky the ground loses heat all night, and chills the air lying on it.', 'awh-18-3')
    v.shot('TEACH', 'A clear, calm evening', '3D from the air over the field; the evening report on the desk',
           'wx', wx(study=('ceiling', 5), reveal=hdr(N0) + [(c('k1', 'calm wind', -0.2), N0 + '#wind'), (c('k1', '10 miles', -0.3), N0 + '#vis'), (c('k1', 'sky clear', -0.3), N0 + '#sky0'), (c('k1', 'temperature 12', -0.3), N0 + '#td')],
                    num=[], ring=[(c('k1', 'A spread of only 2 degrees', -0.3), '@end', N0 + '#td')], cam=[ck(0, dolly=0), ck('@end', dolly=200)]),
           [k1, k2], sfx=WIND)

    k3 = v.line('k3', 'Let the night pass. Fog forms in the low ground first and spreads. By dawn the air at the ground has cooled to its dewpoint: the report shows calm wind, a half mile in fog, and a vertical visibility of 300 feet.', 'awh-18-3', 'awh-24-15')
    v.shot('TEACH', 'The night passes', '3D from the air: the night is shown in dawn light; fog grows from the low ground and covers the field; the morning report arrives',
           'wx', wx(study=('ceiling', 5), acts=[ctl(c('k3', 'Let the night pass', -0.2), 'go')],
                    reveal=hdr(N0, N1) + [(0, N0 + '#wind'), (0, N0 + '#vis'), (0, N0 + '#sky0'), (0, N0 + '#td'),
                                         (c('k3', 'the report shows calm wind', -0.3), N1 + '#wind'), (c('k3', 'a half mile in fog', -0.4), N1 + '#vis'), (c('k3', 'a half mile in fog', -0.2), N1 + '#wx0'),
                                         (c('k3', 'a vertical visibility of 300 feet', -0.9), N1 + '#sky0')],
                    ring=[(c('k3', 'a vertical visibility of 300 feet', -0.8), '@end', N1 + '#sky0')], cam=[ck(0, dolly=0), ck('@end', dolly=400)]),
           [k3], sfx=WIND)

    k4 = v.line('k4', 'That is a ceiling too. Radiation fog usually burns off after sunrise, and generally before noon unless cloud moves in over it. So a field that was clear at bedtime can be closed at dawn.', 'awh-24-16', 'awh-18-3')
    v.shot('SCENE', 'Dawn', '3D from the seat at dawn in fog: the runway fades a short way ahead',
           'wx', wx(scene=apt(N1, views=('seat',), mk=[]), dock=False, cam=[ck(0, yaw=-5, pitch=1), ck('@end', yaw=5, pitch=2)]), [k4], sfx=WIND)

    k5 = v.line('k5', 'A different day. Mid-morning, some cloud, and an east wind, from {080|zero eight zero} at 8 knots, off the lake. No clear night is needed here. Advection fog forms when the wind carries moist air over a colder surface.', 'awh-18-4')
    k6 = v.line('k6', 'The bank rolls across the field. Thirty-six minutes later, a special: overcast at 400 feet, 2 miles in mist. From 10 miles to 2, in just over half an hour.', 'awh-24-6')
    v.shot('TEACH', 'Wind off the lake', '3D from the air: the fog bank moves west from the lake over the field; the special report arrives',
           'wx', wx(study=('ceiling', 6), acts=[ctl(c('k6', 'The bank rolls across', -0.4), 'go')],
                    reveal=hdr(L0, L1) + [(c('k5', 'an east wind, from {080|zero eight zero} at 8 knots', -0.6), L0 + '#wind'), (c('k6', 'overcast at 400 feet', -0.5), L1 + '#sky0'), (c('k6', '2 miles in mist', -0.4), L1 + '#vis'), (c('k6', '2 miles in mist', -0.2), L1 + '#wx0')],
                    ring=[(c('k5', 'an east wind, from {080|zero eight zero} at 8 knots', -0.4), c('k6', 'The bank', -0.3), L0 + '#wind'), (c('k6', 'overcast at 400 feet', -0.4), '@end', L1 + '#sky0')],
                    cam=[ck(0, dolly=0), ck('@end', dolly=500)]),
           [k5, k6], sfx=WIND)

    k7 = v.line('k7', 'Radiation fog needs a clear, calm night. Advection fog can come in daylight, under cloud. A wind up to about 15 knots deepens it. A stronger one lifts it into low stratus, rather than clearing it away.', 'awh-18-4')
    v.shot('TEACH', 'Two fogs', 'Board: radiation fog and advection fog side by side',
           'board', wxboard('Watch it done', 'Two fogs, two causes', [
               item(c('k7', 'Radiation fog needs', -0.3), 'Radiation fog', 'Clear night, light wind, small spread. Forms in low ground first; burns off after sunrise'),
               item(c('k7', 'Advection fog can come', -0.3), 'Advection fog', 'Wind carries moist air over a colder surface. Day or night, under cloud'),
               item(c('k7', 'A stronger one lifts it', -0.3), 'Stronger wind', 'Lifts advection fog into low stratus', tone='amber')], cols=3),
           [k7])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WXVideo(F + '/v5', 'wx-2-v5', 2, 5, 'Mistakes and recap', 'Clear enough to go?', music=4, poster=72.0)
    c = v.cue
    m1 = v.line('m1', 'Mistake one: checking only the ceiling, or only the visibility. Either one can make the field IFR. Here, broken at 4,500 feet is no problem. But 2 miles in mist makes the field IFR. Check both, and the worse one decides.', 'awh-3-28')
    v.shot('TEACH', 'Check both', '3D from the seat in mist under a high broken layer: the visibility group, then the cloud group',
           'wx', wx(scene=apt(X, mk=['landmarks']), reports=[X], reveal=hdr(X) + [(c('m1', 'Here, broken at 4,500', -0.8), X + '#sky0'), (c('m1', 'But 2 miles', -0.4), X + '#vis'), (c('m1', 'But 2 miles in mist', -0.3), X + '#wx0')],
                    ring=[(c('m1', 'Here, broken at 4,500', -0.8), c('m1', 'But 2 miles', -0.5), X + '#sky0'), (c('m1', 'But 2 miles', -0.4), '@end', X + '#vis')], cam=[ck(0, yaw=-6), ck('@end', yaw=4)]),
           [m1], sfx=WIND)

    m2 = v.line('m2', 'Mistake two: treating the flight categories as the rules. The Handbook says they are only for awareness. The legal limits are in the rule on basic VFR weather minimums.', 'awh-3-28', 'cfr-91-155')
    m3 = v.line('m3', 'Mistake three: trusting a good report from the valley in the hills. A station in a valley can report a VFR ceiling while a hiker on the ridge stands in fog.', 'awh-18-12')
    v.shot('TEACH', 'Two more', 'Board: categories are not the rules; valley reports and the hills',
           'board', wxboard('Mistakes', 'Two more traps', [
               item(c('m2', 'Mistake two', -0.3), 'Categories are not rules', 'VFR, MVFR, IFR and LIFR are for awareness; the limits are in 14 CFR 91.155', tone='no'),
               item(c('m3', 'Mistake three', -0.3), 'The valley is not the ridge', 'A VFR ceiling at a valley station can hide mountains in cloud', tone='no')], cols=2),
           [m2, m3])

    m4 = v.line('m4', 'Mistake four: missing the fog in an evening report. Clear sky, calm wind, and temperature 12 with dewpoint 10: a spread of only 2 degrees. Be ready for fog by morning.', 'awh-18-2', 'awh-18-3')
    v.shot('TEACH', 'The evening clue', '3D from the air; the evening report with its clear sky, calm wind and small spread',
           'wx', wx(study=('ceiling', 5), reveal=hdr(N0) + [(c('m4', 'Clear sky', -0.2), N0 + '#sky0'), (c('m4', 'calm wind', -0.2), N0 + '#wind'), (c('m4', 'temperature 12 with dewpoint 10', -0.5), N0 + '#td')],
                    ring=[(c('m4', 'temperature 12 with dewpoint 10', -0.5), '@end', N0 + '#td')], cam=[ck(0, dolly=100), ck('@end', dolly=300)]),
           [m4], sfx=WIND)

    m5 = v.line('m5', 'And mistake five: expecting more wind to clear advection fog. Above about 15 knots it is lifted into low stratus: a low ceiling, not a clear sky.', 'awh-18-4')
    v.shot('SCENE', 'Wind and fog', '3D from the seat and the side: a low overcast deck just above the field, the hill hidden',
           'wx', wx(scene=apt(L1, views=('seat', 'side'), mk=[]), dock=False, num=[],
                    chip=[(c('m5', 'Above about 15 knots it is lifted into low stratus', -1.0), '@end', 'Stronger wind: low stratus, not a clear sky')],
                    cam=[ck(0, yaw=-5), ck('@end', yaw=5)]), [m5], sfx=WIND)

    m6 = v.line('m6', 'To recap. The ceiling is the lowest broken or overcast layer, or a vertical visibility. Visibility is in statute miles, over at least half the horizon. The worse of the two sets the category, and the categories are not the rules.', 'awh-24-16', 'awh-24-11', 'awh-3-28')
    m7 = v.line('m7', 'Inside the controlled airspace around an airport, down to the surface, VFR needs a 1,000-foot ceiling and 3 miles. And watch the spread: small spread, clear night, light wind, be ready for fog.', 'cfr-91-155', 'awh-18-3')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', wxboard('Recap', 'Ceiling, visibility and fog', [
               item(c('m6', 'The ceiling is', -0.3), 'Ceiling', 'Lowest broken or overcast, or vertical visibility'),
               item(c('m6', 'Visibility is in statute miles', -0.3), 'Visibility', 'Statute miles, through half the horizon'),
               item(c('m6', 'The worse of the two', -0.3), 'Category', 'The worse of the two; awareness only', tone='amber'),
               item(c('m7', 'Inside the controlled airspace', -0.3), 'The rule', 'Surface area: ceiling and ground visibility', num='1,000 ft and 3 miles', tn=c('m7', 'a 1,000-foot ceiling and 3 miles', -1.0), tone='amber'),
               item(c('m7', 'And watch the spread', -0.3), 'Fog clues', 'Small spread, clear night, light wind', tone='no')], cols=3),
           [m6, m7])

    m8 = v.line('m8', 'Next, in module three: clouds, fronts and thunderstorms.')
    v.shot('SCENE', 'Next', '3D: a cold front from the side, with a thunderstorm on its leading edge',
           'wx', wx(study=('fronts', 3), dock=False, cam=[ck(0, zoom=1.0), ck('@end', zoom=0.92, fx=0.5, fy=0.4)]), [m8])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
