"""Section 6 (Weather and Weather Reports) videos, module 4: mountains, icing and pilot reports (5 videos).
Writes content/weather/videos/04-hazards/v1..v5/video.json. Facts: Aviation Weather Handbook FAA-H-8083-28B (2026
revision) 16.2 (mountain waves, rotors), 18.2.2 (mountain obscuration), 19.1 and 19.2.5.3 (turbulence), 20.1 to
20.3.10 (icing), 24.4.3.9 (cloud heights above the airport), 24.5.1 (pilot reports), 24.7.2 (satellite); the Cessna
172S manual for its icing limit (VERIFY); ACS PA.I.C. Reports and scenes are the course's own (cases S8 ridge, S9
icing, S7 storm) at the fictional KXYZ and Cedar Flats (KXYW)."""
import sys
from wx import *

F = '04-hazards'
M8, W8, U8, U8b = 'S8.m1753', 'S8.w1755', 'S8.ua', 'S8.ua2'
M9, U9, U9b = 'S9.m1753', 'S9.ua', 'S9.ua2'
WAVE = [setp(0, {'cap': 0.6, 'wave': True}), fx(0, {'mk': [['mtn', {'flow': True, 'seat': True}]]})]


def hdr(*ids): return [(0, i + '#type') for i in ids] + [(0, i + '#station') for i in ids]


def waveat(t): return [setp(t, {'cap': 0.6, 'wave': True}), fx(t, {'mk': [['mtn', {'flow': True, 'seat': True}]]})]
def dryat(t): return [setp(t, {'cap': 0, 'dry': True})]   # the same wave in dry air: no cap cloud, no lenticulars, no rotor cloud


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = WXVideo(F + '/v1', 'wx-4-v1', 4, 1, 'Why it matters', 'The weather between the airports', music=0, poster=8.0)
    c = v.cue
    g1 = v.line('g1', 'An airport report tells you about the airport. Some of the weather that matters most to a small airplane is between the airports: over a ridge, inside a cloud, or in the air itself.')
    v.shot('SCENE', 'Why it matters', '3D from the seat and from the side: the ridge west of the field, its tops in a cap cloud',
           'wx', wx(study=('mountain', 1), dock=False, acts=WAVE, cam=[ck(0, yaw=-4), ck('@end', yaw=4)]), [g1], sfx=WIND)

    g2 = v.line('g2', 'Today the field reports 10 miles and a few clouds at 10,000 feet. But the wind at 6,000 feet is from the west at 32 knots, straight across the ridge.')
    g3 = v.line('g3', 'With 20 knots or more at ridge level, the handbook says to expect moderate or greater turbulence, strong updrafts and downdrafts, and rotors on the downwind side.', 'awh-19-10', 'awh-16-10')
    v.shot('TEACH', 'Wind across a ridge', '3D from the seat and the side: the airflow appears over the ridge, with the lee-side downdraft and the rotor',
           'wx', wx(study=('mountain', 1), dock=False, acts=waveat(c('g3', 'With 20 knots or more', -0.4)),
                    chip=[(c('g2', 'from the west at 32 knots', -1.0), c('g3', 'With 20 knots', -0.4), 'Wind at 6,000 ft: from the west at 32 kt')],
                    cam=[ck(0, yaw=2, zoom=0.55, fy=-0.1), ck(c('g3', 'With 20 knots or more', -0.5), yaw=0.5, zoom=0.55, fy=-0.1), ck(c('g3', 'to expect moderate', 0), yaw=-0.5, zoom=1, fy=0.5), ck('@end', yaw=-2)]),
           [g2, g3], sfx=WIND)

    g4 = v.line('g4', 'Inside a cloud below freezing, tiny droplets that are still liquid freeze the moment they hit the airplane. Ice spoils the airflow: less lift, more drag. And the Cessna 172 is not approved to fly into known icing.', 'awh-20-2', 'awh-20-6', 'poh-ice')
    v.shot('TEACH', 'Ice on the wing', '3D: the wing in cloud below freezing; rime builds along the leading edge',
           'wx', wx(study=('icing', 1), dock=False, acts=[slide(c('g4', 'freeze the moment', -0.4), 'm', 10, 12.0)], cam=[ck(0, yaw=4, pitch=-3), ck('@end', yaw=8, pitch=-6)]),
           [g4], sfx=CRUISE)

    g5 = v.line('g5', 'And a pilot report is weather seen from the air: where it was met, when, how high, in what airplane, and what that pilot actually found.', 'awh-24-26')
    g5b = v.line('g5b', 'This one came from a Piper PA-28 near the ridge: light to moderate turbulence, and lenticular clouds east of the ridge, the mark of a mountain wave.', 'awh-24-28', 'awh-16-16')
    v.shot('TEACH', 'A pilot report', '3D side view of the ridge, the pilot report and its place on the map',
           'wx', wx(study=('pirep', 0), dh=230, acts=[tap(c('g5', 'where it was met', -0.3), U8b + '#ov')],
                    reveal=[(0, U8b + '#type'), (c('g5b', 'This one came from a Piper', -0.3), U8b + '#tp'), (c('g5b', 'light to moderate turbulence', -0.6), U8b + '#tb'), (c('g5b', 'and lenticular clouds', -0.5), U8b + '#rm')],
                    ring=[(c('g5b', 'light to moderate turbulence', -0.6), c('g5b', 'and lenticular clouds', -0.5), U8b + '#tb'), (c('g5b', 'and lenticular clouds', -0.5), '@end', U8b + '#rm')],
                    cam=[ck(0, zoom=0.9, fy=0.45), ck('@end', zoom=0.85, fy=0.45)]),
           [g5, g5b], sfx=WIND)

    g6 = v.line('g6', 'The private pilot test lists all of it: wind and mountain waves, turbulence, icing and the freezing level, frost, obstructions to visibility, and pilot reports.', 'acs-wx')
    v.shot('TEACH', 'On the test', 'Board: the ACS weather elements this module covers',
           'board', wxboard('Private Pilot ACS, PA.I.C Weather Information', 'What the test expects you to know', [
               item(c('g6', 'wind and mountain waves', -0.3), 'Mountain waves', 'Wind across a ridge'),
               item(c('g6', 'turbulence', -0.2), 'Turbulence', 'Where it is worst, and why'),
               item(c('g6', 'icing and the freezing level', -0.3), 'Icing and frost', 'Supercooled water, rime and clear ice', tone='amber'),
               item(c('g6', 'obstructions to visibility', -0.3), 'Mountain obscuration', 'Ridges hidden in cloud'),
               item(c('g6', 'and pilot reports', -0.3), 'Pilot reports', 'What someone actually met')], cols=3),
           [g6])

    g7 = v.line('g7', 'In this module: the key terms, why the downwind side of a ridge is rough, how ice builds on a wing, how to read a pilot report and place it on your route, and the mistakes to avoid.')
    v.shot('SCENE', 'This module', '3D from the seat and from the side: the ridge and the wave clouds over it',
           'wx', wx(study=('mountain', 2), dock=False, acts=WAVE, cam=[ck(0, yaw=5, dolly=0), ck('@end', yaw=-3, dolly=200)]), [g7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = WXVideo(F + '/v2', 'wx-4-v2', 4, 2, 'Key terms', 'Waves, rotors, ice and pilot reports', music=1, poster=40.0)
    c = v.cue
    h1 = v.line('h1', 'A mountain wave forms when strong wind blows across a ridge in stable air. The air bounces up and down for miles downwind, like water flowing over a rock.', 'awh-16-2')
    h2 = v.line('h2', 'The lee side is the downwind side. Under the wave crests, near or below the height of the ridge, a rotor can form: rolling air with severe or even extreme turbulence.', 'awh-16-10')
    h3 = v.line('h3', 'Lenticular clouds are the smooth, lens-shaped clouds that mark a wave. But if the air is too dry, there may be no cloud at all to warn you.', 'awh-16-16')
    v.shot('TEACH', 'Wave, lee side, rotor', '3D side view of the ridge: the airflow, the lee-side downdraft, the rotor and the lenticular clouds; then the clouds go and the wave stays (dry air)',
           'wx', wx(study=('mountain', 1), dock=False, views=['side'], acts=waveat(0.3) + dryat(c('h3', 'there may be no cloud', -0.4)),
                    chip=[(c('h2', 'The lee side', -0.3), c('h2', 'a rotor can form', -0.4), 'Lee side: downwind'), (c('h2', 'a rotor can form', -0.4), c('h3', 'Lenticular', -0.3), 'Rotor'), (c('h3', 'Lenticular clouds', -0.3), c('h3', 'there may be no cloud', -0.4), 'Lenticular clouds'), (c('h3', 'there may be no cloud', -0.4), '@end', 'Dry air: the same wave, no cloud')],
                    cam=[ck(0, zoom=0.75, fx=0.56, fy=-0.2), ck(c('h2', 'a rotor', -0.5), zoom=0.6, fx=0.6, fy=-0.08), ck(c('h3', 'there may be no cloud', -0.6), zoom=0.6, fx=0.6, fy=-0.08), ck('@end', zoom=0.75, fx=0.56, fy=-0.2)]),
           [h1, h2, h3], sfx=WIND)

    h4 = v.line('h4', 'Mountain obscuration means the ridges are hidden by cloud, rain or haze. A station in the valley can report VFR while a hiker up on the ridge is standing in fog.', 'awh-18-12')
    v.shot('TEACH', 'Mountain obscuration', '3D from the seat: the ridge tops hidden in the cap cloud',
           'wx', wx(study=('mountain', 2), dock=False, views=['seat'], acts=WAVE, cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [h4], sfx=WIND)

    h5 = v.line('h5', 'Supercooled water is water that is still liquid below freezing. It freezes when it strikes the airframe. Rime is rough, milky ice from small droplets. Clear ice is glossy, from larger drops, and the more hazardous of the two.', 'awh-20-2')
    v.shot('TEACH', 'Supercooled water', '3D: the wing in cloud; rime builds along the leading edge',
           'wx', wx(study=('icing', 1), dock=False, acts=[slide(c('h5', 'It freezes when it strikes', -0.4), 'm', 10, 14.0)], cam=[ck(0, yaw=4, pitch=-3), ck('@end', yaw=8, pitch=-6)]),
           [h5], sfx=CRUISE)

    h6 = v.line('h6', 'Frost counts too. Frost or ice on a wing, no rougher than coarse sandpaper, can cut lift by 30 percent and raise drag by up to 40 percent.', 'awh-20-7')
    v.shot('TEACH', 'Frost', 'Board: what a thin, rough layer does to the wing',
           'board', wxboard('Aviation Weather Handbook, icing hazards', 'Rough as coarse sandpaper', [
               item(c('h6', 'can cut lift', -0.2), 'Lift', 'Reduced by', num='30%', tn=c('h6', 'by 30 percent', -0.8), tone='no'),
               item(c('h6', 'and raise drag', -0.2), 'Drag', 'Increased by up to', num='40%', tn=c('h6', 'up to 40 percent', -0.8), tone='no')], cols=2),
           [h6])

    h7 = v.line('h7', 'A pilot report is coded UA, or UUA when it is urgent, such as severe turbulence or severe icing. This one was met 8 nautical miles out on the {270|two seven zero} degree bearing from XYZ, at 5,500 feet. Pilot report altitudes are always above sea level.', 'awh-24-27', 'awh-24-26', 'awh-24-28')
    v.shot('TEACH', 'Pilot report', '3D side view of the ridge and a pilot report; its type, place and altitude are read',
           'wx', wx(study=('pirep', 0), dh=230,
                    acts=[tap(c('h7', 'from XYZ', -0.3), U8b + '#ov')],
                    reveal=[(c('h7', 'is coded UA', -0.3), U8b + '#type'), (c('h7', 'degree bearing from XYZ', -0.5), U8b + '#ov'), (c('h7', 'at 5,500 feet', -0.8), U8b + '#fl')],
                    ring=[(c('h7', 'is coded UA', -0.3), c('h7', 'This one was met', -0.3), U8b + '#type'), (c('h7', 'degree bearing from XYZ', -0.5), c('h7', 'at 5,500 feet', -0.8), U8b + '#ov'), (c('h7', 'at 5,500 feet', -0.8), '@end', U8b + '#fl')],
                    cam=[ck(0, zoom=0.9, fy=0.45), ck('@end', zoom=0.85, fy=0.45)]),
           [h7], sfx=WIND)

    h8 = v.line('h8', 'Last, satellite pictures. A visible image shows cloud, but by daylight only. An infrared image shows temperature, so high, cold cloud tops stand out, day or night.', 'awh-24-45', 'awh-24-47')
    v.shot('TEACH', 'Satellite', 'The thunderstorm afternoon from above: the visible satellite image, then the infrared',
           'wx', wx(study=('pirep', 2), dh=330, acts=[tab(c('h8', 'A visible image', -0.3), 1), tab(c('h8', 'An infrared image', -0.3), 2)]),
           [h8], sfx=WIND)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = WXVideo(F + '/v3', 'wx-4-v3', 4, 3, 'How it works', 'Wind over a ridge, ice on a wing', music=2, poster=30.0)
    c = v.cue
    k1 = v.line('k1', 'Start with the ridge west of the field. Ridge Pass is 4,100 feet above sea level, and the tops on either side reach 5,800.')
    k2 = v.line('k2', 'The wind at 6,000 feet is from the west at 32 knots: straight across the ridge, and well over 20.', 'awh-19-10')
    v.shot('TEACH', 'The ridge', '3D from the seat and the side, with the route map: the ridge, the pass and its height',
           'wx', wx(study=('mountain', 0), dh=230, reveal=hdr(M8), num=[(c('k1', 'Ridge Pass is 4,100 feet', -1.2), '@end', '4,100')],
                    chip=[(c('k2', 'from the west at 32 knots', -1.0), '@end', 'Wind at 6,000 ft: from the west at 32 kt')], cam=[ck(0, yaw=-2, zoom=0.55, fy=-0.1), ck('@end', yaw=2, zoom=0.5, fy=-0.1)]),
           [k1, k2], sfx=WIND)

    k3 = v.line('k3', 'The air rises up the windward side, then pours down the lee side, the downwind side, and breaks into waves. Under the wave crests, at and below the height of the ridge, rotors form. That is where the turbulence and the strong downdrafts are worst.', 'awh-16-2', 'awh-16-10', 'awh-19-10')
    k4 = v.line('k4', 'KXYZ, and the eastern half of the route, are on the lee side today. And there may be no cloud at all to show you any of this.', 'awh-16-2')
    v.shot('TEACH', 'The lee side', '3D side view: the airflow over the ridge, the downdraft, the rotor and the wave clouds; then the clouds go and the wave stays (dry air)',
           'wx', wx(study=('mountain', 1), dock=False, views=['side'], acts=waveat(c('k3', 'The air rises up', -0.3)) + dryat(c('k4', 'And there may be no cloud', -0.3)),
                    cam=[ck(0, zoom=0.75, fx=0.56, fy=-0.2), ck(c('k3', 'rotors form', -0.5), zoom=0.6, fx=0.6, fy=-0.08), ck('@end', zoom=0.7, fx=0.56, fy=-0.15)]),
           [k3, k4], sfx=WIND)

    k5 = v.line('k5', 'Now ice. Between 0 and minus 10 degrees Celsius, cloud is made mostly of supercooled droplets. Fly into it, and they freeze on the forward edges first: the wing, the struts, the pitot tube.', 'awh-20-2')
    k6 = v.line('k6', 'Icing is cumulative: the longer you stay in it, the worse it gets. Lift drops and drag rises. Add power and raise the nose to hold altitude, and the higher angle of attack lets ice collect underneath as well.', 'awh-20-1', 'awh-20-6')
    v.shot('TEACH', 'Ice builds', '3D: the wing in cloud at minus 4 degrees; rime grows minute by minute',
           'wx', wx(study=('icing', 1), dock=False, acts=[slide(c('k5', 'Fly into it', -0.3), 'm', 10, 22.0)], cam=[ck(0, yaw=4, pitch=-3), ck('@end', yaw=8, pitch=-6)]),
           [k5, k6], sfx=CRUISE)

    k7 = v.line('k7', 'The way out is to leave the cloud: descend below the base, climb above the tops, or turn around. Or get to air above freezing. Over mountains, the terrain may stop you descending into warmer air.', 'awh-20-7', 'awh-20-6')
    k8 = v.line('k8', 'That is why, before you go, you want the cloud base, the tops and the freezing level along the route, and a plan that keeps you out of the cloud.')
    v.shot('TEACH', 'The way out', '3D cockpit view in cloud with the temperature profile: the cloud layer and the freezing level',
           'wx', wx(study=('icing', 0), dh=300, views=['seat'], reveal=hdr(M9) + [(0, U9 + '#type')]),
           [k7, k8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = WXVideo(F + '/v4', 'wx-4-v4', 4, 4, 'Watch it done', 'Is the pass open? Is there ice?', music=3, poster=40.0)
    c = v.cue
    l1 = v.line('l1', 'You plan to fly west from KXYZ through Ridge Pass to Cedar Flats, which reports 10 miles and broken cloud at 3,500 feet.', 'awh-24-16')
    l2 = v.line('l2', 'But that 3,500 is above Cedar Flats, which sits at 1,480 feet. Add them: the cloud base is near 4,980 feet above sea level. The pass is 4,100 and the tops reach 5,800. So the tops are probably in cloud.', 'awh-24-15')
    v.shot('TEACH', 'Convert to sea level', 'The Cedar Flats report and the terrain figure along the route: the cloud base drawn against the ridge',
           'wx', wx(study=('mountain', 2), dh=330, views=['side'], acts=[tap(c('l2', 'Add them', -0.3), W8 + '#sky0')],
                    reveal=hdr(M8, W8) + [(c('l1', 'reports 10 miles', -0.6), W8 + '#vis'), (c('l1', 'broken cloud at 3,500 feet', -1.0), W8 + '#sky0')],
                    num=[(c('l2', 'near 4,980 feet', -1.0), '@end', '4,980'), (c('l2', 'The pass is 4,100', -0.6), '@end', '4,100'), (c('l2', 'the tops reach 5,800', -0.6), '@end', '5,800')],
                    ring=[(c('l1', 'broken cloud at 3,500 feet', -1.0), c('l2', 'Add them', -0.3), W8 + '#sky0')]),
           [l1, l2], sfx=WIND)

    l3 = v.line('l3', 'The only report from the ridge is a pilot report. Where: 13 miles on the {275|two seven five} degree bearing from XYZ. When: 17 35 Zulu. How high: {FL045|F L zero four five}, 4,500 feet above sea level. A Cessna 172, in moderate turbulence. And the remarks: ridge tops obscured, cloud base near the pass, turned back.', 'awh-24-27', 'awh-24-28')
    l4 = v.line('l4', 'Both airport reports are VFR, and both are true, for their airports. Only the pilot report describes the pass.', 'awh-18-12')
    v.shot('TEACH', 'The pilot report', 'The pilot report placed on the terrain figure and the map, part by part',
           'wx', wx(study=('mountain', 2), dh=330, views=['side'], acts=[tap(c('l3', 'How high', -0.3), U8 + '#fl'), tap(c('l3', 'And the remarks', -0.3), U8 + '#rm')],
                    reveal=hdr(M8, W8) + [(0, W8 + '#vis'), (0, W8 + '#sky0'), (c('l3', 'is a pilot report', -0.4), U8 + '#type'), (c('l3', 'degree bearing from XYZ', -0.6), U8 + '#ov'), (c('l3', '17 35 Zulu', -0.6), U8 + '#tm'),
                                              (c('l3', '4,500 feet above sea level', -1.4), U8 + '#fl'), (c('l3', 'A Cessna 172', -0.5), U8 + '#tp'), (c('l3', 'in moderate turbulence', -0.6), U8 + '#tb'), (c('l3', 'And the remarks', -0.3), U8 + '#rm')],
                    num=[(c('l3', '4,500 feet above sea level', -1.4), '@end', '4,500')],
                    ring=[(c('l3', 'degree bearing from XYZ', -0.6), c('l3', 'When', -0.3), U8 + '#ov'), (c('l3', 'How high', -0.3), c('l3', 'A Cessna', -0.3), U8 + '#fl'), (c('l3', 'And the remarks', -0.3), c('l4', 'Both airport', -0.3), U8 + '#rm')]),
           [l3, l4], sfx=WIND)

    l5 = v.line('l5', 'Another day: ice. KXYZ reports overcast at 2,800 feet, temperature 1, dewpoint minus 2. So the cloud above the field is below freezing.', 'awh-20-2')
    l6 = v.line('l6', 'A pilot report: 15 nautical miles south of the field, at 17 25 Zulu, 5,000 feet, a Piper PA-28. Outside air minus 4, light rime ice. In cloud, bases 4,200, tops 6,800.', 'awh-24-26', 'awh-24-28')
    l7 = v.line('l7', 'That is ice actually met, in an airplane like yours, 35 minutes ago. A plan at 5,500 feet sits inside that same cloud.')
    v.shot('TEACH', 'Ice, observed', 'The icing morning: the KXYZ report, the temperature profile and the pilot report, and the wing collecting rime',
           'wx', wx(study=('icing', 0), dh=330, acts=[tap(c('l5', 'temperature 1', -0.3), M9 + '#td'), tap(c('l6', 'light rime ice', -0.4), U9 + '#ic')],
                    reveal=hdr(M9) + [(c('l5', 'overcast at 2,800 feet', -1.0), M9 + '#sky0'), (c('l5', 'dewpoint minus 2', -0.5), M9 + '#td'), (c('l6', 'A pilot report', -0.3), U9 + '#type'),
                                      (c('l6', 'at 17 25 Zulu', -0.6), U9 + '#tm'), (c('l6', '5,000 feet', -0.6), U9 + '#fl'), (c('l6', 'a Piper PA-28', -0.6), U9 + '#tp'),
                                      (c('l6', 'Outside air minus 4', -0.5), U9 + '#ta'), (c('l6', 'light rime ice', -0.4), U9 + '#ic'), (c('l6', 'tops 6,800', -0.6), U9 + '#rm')],
                    ring=[(c('l6', 'light rime ice', -0.4), '@end', U9 + '#ic')]),
           [l5, l6, l7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = WXVideo(F + '/v5', 'wx-4-v5', 4, 5, 'Mistakes and recap', 'Five ways to misread the weather in between', music=4, poster=40.0)
    c = v.cue
    n1 = v.line('n1', 'Mistake one: judging a mountain pass by a nearby airport report. Its cloud heights are above that airport, and its sensor looks straight up. It cannot see the ridge.', 'awh-24-15', 'awh-18-12')
    v.shot('TEACH', 'An airport is not a pass', '3D from the seat toward the ridge, with no weather drawn, and the terrain figure',
           'wx', wx(study=('mountain', 4), dh=300, reveal=hdr(W8), chip=[(0.3, '@end', 'Mistake: an airport report for a pass')], cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [n1], sfx=WIND)

    n2 = v.line('n2', 'Mistake two: reading a pilot report\'s altitude as height above the ground. It is above sea level. {FL050|F L zero five zero} over ground at 1,450 feet is only about 3,550 feet up.', 'awh-24-28')
    v.shot('TEACH', 'Sea level, not ground', '3D from the seat in cloud and the temperature profile with the pilot report\'s altitude',
           'wx', wx(study=('pirep', 1), dh=300, reveal=[(c('n2', 'It is above sea level', 0), U9 + '#fl')], chip=[(0.3, '@end', 'Mistake: /FL above the ground')],
                    ring=[(c('n2', 'It is above sea level', 0), '@end', U9 + '#fl')]),
           [n2], sfx=CRUISE)

    n3 = v.line('n3', 'Mistake three: taking a clear sky as calm air. With 20 knots or more across a ridge, expect turbulence downwind, cloud or no cloud.', 'awh-19-10', 'awh-16-16')
    v.shot('TEACH', 'Clear is not calm', '3D side view in dry air: no cloud at all, but the airflow and the rotor on the lee side of the ridge',
           'wx', wx(study=('mountain', 1), dock=False, views=['side'], acts=[setp(0.3, {'cap': 0, 'wave': True, 'dry': True}), fx(0.3, {'mk': [['mtn', {'flow': True, 'seat': True}]]})], chip=[(0.3, '@end', 'Mistake: clear sky, calm air')],
                    cam=[ck(0, zoom=0.75, fx=0.56, fy=-0.2), ck('@end', zoom=0.62, fx=0.6, fy=-0.1)]),
           [n3], sfx=WIND)

    n4 = v.line('n4', 'Mistake four: reading "no icing" as an all clear. This one came from a Boeing 737 on top of the cloud, three hours earlier. It says nothing about the inside of the cloud now.', 'awh-24-26')
    v.shot('TEACH', 'No icing, but where?', '3D from the seat and the profile: the "no icing" report sits above the cloud layer',
           'wx', wx(study=('icing', 3), dh=300, reveal=[(0, U9b + '#type'), (c('n4', 'reading "no icing"', -0.3), U9b + '#ic'), (c('n4', 'from a Boeing 737', -0.6), U9b + '#tp'), (c('n4', 'on top of the cloud', -0.5), U9b + '#rm')],
                    chip=[(0.3, '@end', 'Mistake: no icing, so no ice')], ring=[(c('n4', 'on top of the cloud', -0.5), '@end', U9b + '#rm')]),
           [n4], sfx=CRUISE)

    n5 = v.line('n5', 'Mistake five: borrowing someone else\'s "light". The effect of turbulence depends on the size of the aircraft. This light to moderate came from a Piper PA-28, close to a Cessna in size, so always check what was flying.', 'awh-19-1', 'awh-24-28')
    v.shot('TEACH', 'Whose turbulence?', 'The pilot report from the ridge: its aircraft type and turbulence',
           'wx', wx(study=('pirep', 0), dh=230, reveal=[(0, U8b + '#type'), (c('n5', 'This light to moderate', -0.3), U8b + '#tb'), (c('n5', 'a Piper PA-28', -0.6), U8b + '#tp')],
                    chip=[(0.3, '@end', 'Mistake: someone else\'s "light"')], ring=[(c('n5', 'a Piper PA-28', -0.6), '@end', U8b + '#tp')], cam=[ck(0, zoom=0.9, fy=0.45), ck('@end', zoom=0.85, fy=0.45)]),
           [n5], sfx=WIND)

    n6 = v.line('n6', 'So: strong wind across a ridge means rough air downwind. Cloud below freezing means ice, so stay out. Convert every height to sea level before you compare. And a pilot report is only as useful as its place, time, height and aircraft.', 'awh-19-10', 'awh-20-7', 'awh-24-26')
    v.shot('TEACH', 'Recap', 'Board: the module in four lines',
           'board', wxboard('Recap', 'The weather between the airports', [
               item(c('n6', 'strong wind across a ridge', -0.3), 'Ridges', 'Strong wind across: rough air downwind', tone='amber'),
               item(c('n6', 'Cloud below freezing', -0.3), 'Icing', 'Cloud below freezing: stay out', tone='no'),
               item(c('n6', 'Convert every height', -0.3), 'Heights', 'Convert to sea level before you compare'),
               item(c('n6', 'And a pilot report', -0.3), 'Pilot reports', 'Place, time, height, aircraft')], cols=2),
           [n6])

    n7 = v.line('n7', 'Next: the forecasts. TAFs, winds aloft, AIRMETs and SIGMETs, and putting a briefing together.')
    v.shot('SCENE', 'Next', '3D from the seat: the field under scattered cloud',
           'wx', wx(study=('taf', 0), dock=False, cam=[ck(0, yaw=-5), ck('@end', yaw=5)]), [n7], sfx=WIND)
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
