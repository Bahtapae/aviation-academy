"""Section 4 (Aircraft Systems and Manuals) videos, module 4: the flight instruments, pitot-static and gyroscopic (5 videos).
Writes content/systems/videos/04-instruments/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C chapter 8 (p. 8-2 to 8-22);
ACS 6C Tasks I.G (K1h, K2) and IX.C (K2b, K2c); 172S Information Manual p. 3-9, 3-10, 3-12, 3-16, 4-7 and Section 7
for the airplane-specific facts (VERIFY). Pictures: the Section 4 page's own 172S model and simulation (lessons pitot
and inst), recorded in its recording mode."""
import sys
from sy import *

F = '04-instruments'
MAG = '#A8236E'
HLC = '#00A6D6'
GRN = '#2E8B57'
PS3 = ['Airspeed_Indicator', 'Altimeter', 'Vertical_Speed_Indicator']
GYR = ['Attitude_Indicator', 'Heading_Indicator']
FAST = {'climbScale': 3}   # a climb shown three times faster, as the page's own lessons do


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = SYVideo(F + '/v1', 'sy-4-v1', 4, 1, 'Why it matters', 'Six instruments, three sources', music=0, poster=30.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'These six instruments tell you your airspeed, attitude, altitude, turn, heading and vertical speed. In cloud or haze, they may be all you have to go on. And each one is only as good as what feeds it.', 'phak-8-2')
    v.shot('SCENE', 'Six instruments', '3D from the seat in cruise: the six flight instruments',
           'sys', sy(setup='cruise', view='sixpack', cam=[ck(0, yaw=-2, pitch=0), ck('@end', yaw=2, pitch=1)],
                     chip=[(0.6, '@end', 'The flight instruments')]), [a1], sfx=CABIN)

    a2 = v.line('a2', 'Three work on air pressure: the airspeed indicator, the altimeter and the vertical speed indicator. Air reaches them through two openings outside. The pitot tube faces into the wind; the static port is a flush hole in the side. Neither needs any power.', 'phak-8-2')
    v.shot('TEACH', 'Air pressure', '3D: the three air-pressure instruments lit; then outside, the pitot tube under the left wing and the static port on the fuselage',
           'sys', sy(setup='cruise', view='sixpack',
                     acts=[hl(c('a2', 'Three work on air pressure', -0.3), 'ps', PS3, color=GRN),
                           view(c('a2', 'through two openings', -0.6), 'pitotstatic'), setup(c('a2', 'through two openings', -0.6), 'cold'), unhl(c('a2', 'through two openings', -0.6), 'ps'),
                           hl(c('a2', 'The pitot tube', -0.3), 'pt', ['Pitot_Tube']), label(c('a2', 'The pitot tube', -0.3), 'pt', 'Pitot tube', 'Pitot_Tube', color=MAG),
                           hl(c('a2', 'the static port', -0.3), 'sp', ['Static_Port']), label(c('a2', 'the static port', -0.3), 'sp', 'Static port', 'Static_Port', color=HLC)],
                     chip=[(0.5, '@end', 'Pitot-static: air pressure')]),
           [a2], sfx=WIND)

    a3 = v.line('a3', 'The other three are gyros. In this 172S, suction from engine-driven vacuum pumps spins the attitude and heading indicators, and electricity spins the turn coordinator. Two power sources mean one failure still leaves you a gyro for bank.', 'phak-8-15', 'phak-8-16', 's7-sys')
    v.shot('TEACH', 'Gyros', '3D from the seat: the attitude and heading indicators lit, then the turn coordinator',
           'sys', sy(setup='cruise', view='sixpack',
                     acts=[hl(c('a3', 'The other three are gyros', -0.4), 'g', GYR + ['Turn_Coordinator'], pulse=False, opacity=0.3),
                           unhl(c('a3', 'In this 172S', -0.2), 'g'),
                           hl(c('a3', 'the attitude and heading', -0.6), 'vg', GYR, color=HLC), label(c('a3', 'the attitude and heading', -0.6), 'vg', 'Vacuum', 'Attitude_Indicator', color=HLC),
                           hl(c('a3', 'and electricity', -0.3), 'tc', ['Turn_Coordinator'], color=MAG), label(c('a3', 'and electricity', -0.3), 'tc', 'Electric', 'Turn_Coordinator', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Gyros: vacuum and electric')]),
           [a3], sfx=CABIN)

    a4 = v.line('a4', 'Why it matters: a blocked tube or a failed pump does not switch an instrument off. It keeps showing something, and the wrong reading looks just as convincing. Sometimes it moves the wrong way, like an airspeed that climbs with the altitude. Blockages come from water, ice, dirt, even insects.', 'phak-8-10')
    a5 = v.line('a5', 'Know what feeds each instrument, and when one disagrees with the others, you can work out which ones to believe. That is what this module is for.')
    v.shot('TEACH', 'Wrong, not off', '3D: the pitot tube close up, its inlet and its drain hole',
           'sys', sy(setup='cold', view='pitotClose',
                     acts=[hl(c('a4', 'a blocked tube', -0.4), 'pt', ['Pitot_Tube']), label(c('a4', 'Blockages come from', -0.3), 'pt', 'Water, ice, dirt, insects', 'Pitot_Tube', color=MAG)],
                     chip=[(0.5, '@end', 'A blocked instrument still shows something')], cam=[ck(0, yaw=-6), ck('@end', yaw=6)]),
           [a4, a5], sfx=WIND)

    a6 = v.line('a6', 'The ACS asks you to explain your airplane\'s pitot-static and vacuum systems and their instruments, and to handle a vacuum or pitot-static malfunction, using the checklist and the instruments that still work.', 'acs-ig', 'acs-ixc')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about the flight instruments',
           'board', syboard('Private Pilot ACS', 'Flight instruments on the checkride', [
               item(c('a6', 'to explain your airplane', -0.3), 'Pitot-static and vacuum', 'Explain the systems and instruments (PA.I.G.K1h)'),
               item(c('a6', 'and to handle a vacuum', -0.3), 'Vacuum malfunction', 'And its instruments (PA.IX.C.K2b)', tone='amber'),
               item(c('a6', 'or pitot-static malfunction', -0.4), 'Pitot-static malfunction', '(PA.IX.C.K2c)', tone='no')], cols=3),
           [a6])

    a7 = v.line('a7', 'In this module: the words, how each instrument reads its source, the checks from walkaround to run-up, and the mistakes that fool pilots.')
    v.shot('SCENE', 'This module', '3D: the 172S in cruise over the valley',
           'sys', sy(setup='cruise', view='cruiseOut', cam=[ck(0, yaw=-6, pitch=0), ck('@end', yaw=6, pitch=2)]), [a7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = SYVideo(F + '/v2', 'sy-4-v2', 4, 2, 'Key terms', 'The words for the flight instruments', music=1, poster=40.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'The pitot tube, under the left wing, faces into the wind and takes in ram air pressure. A small drain hole lets water out.', 'phak-8-2', 'phak-8-10', 's7-sys')
    b2 = v.line('b2', 'The static port, a flush hole in the left side of this 172S\'s fuselage, senses the still air pressure around the airplane, without the push of the wind.', 'phak-8-2', 's7-sys')
    v.shot('TEACH', 'Pitot and static', '3D: the pitot tube close up; then the static port on the fuselage',
           'sys', sy(setup='cold', view='pitotClose',
                     acts=[hl(c('b1', 'The pitot tube', -0.3), 'pt', ['Pitot_Tube']), label(c('b1', 'The pitot tube', -0.3), 'pt', 'Pitot tube: ram air', 'Pitot_Tube', color=MAG),
                           label(c('b1', 'A small drain hole', -0.3), 'pt', 'Drain hole underneath', 'Pitot_Tube', color=MAG),
                           view(c('b2', 'The static port', -0.6), 'static'), unlabel(c('b2', 'The static port', -0.6), 'pt'),
                           hl(c('b2', 'The static port', -0.2), 'sp', ['Static_Port']), label(c('b2', 'The static port', -0.2), 'sp', 'Static port: still air', 'Static_Port', color=HLC)],
                     chip=[(0.5, c('b2', 'The static port', -0.6), 'Pitot tube'), (c('b2', 'The static port', -0.6), '@end', 'Static port')]),
           [b1, b2], sfx=WIND)

    b3 = v.line('b3', 'The airspeed indicator compares the two pressures. The altimeter and the vertical speed indicator use static pressure alone.', 'phak-8-2')
    b4 = v.line('b4', 'The airspeed indicator has color markings. The white arc is the flap operating range. The green arc is normal operation. The yellow arc is the caution range: smooth air only. And the red line is the never-exceed speed.', 'phak-8-9')
    v.shot('TEACH', 'Three instruments', '3D from the seat: the three air-pressure instruments; then the airspeed indicator close up, its arcs named in turn',
           'sys', sy(setup='cruise', view='sixpack',
                     acts=[hl(c('b3', 'The airspeed indicator', -0.3), 'a', ['Airspeed_Indicator'], color=MAG), label(c('b3', 'compares the two', -0.3), 'a', 'Pitot and static', 'Airspeed_Indicator', color=MAG),
                           hl(c('b3', 'The altimeter', -0.3), 's', ['Altimeter', 'Vertical_Speed_Indicator'], color=HLC), label(c('b3', 'use static pressure alone', -0.6), 's', 'Static only', 'Altimeter', color=HLC),
                           view(c('b4', 'The airspeed indicator has', -0.6), 'asiPip'), unhl(c('b4', 'The airspeed indicator has', -0.6), 'a'), unhl(c('b4', 'The airspeed indicator has', -0.6), 's'),
                           unlabel(c('b4', 'The airspeed indicator has', -0.6), 'a'), unlabel(c('b4', 'The airspeed indicator has', -0.6), 's')],
                     chip=[(0.5, c('b4', 'The white arc', -0.3), 'Which pressure each one uses'), (c('b4', 'The white arc', -0.3), c('b4', 'The green arc', -0.3), 'White arc: flap operating range'),
                           (c('b4', 'The green arc', -0.3), c('b4', 'The yellow arc', -0.3), 'Green arc: normal operation'), (c('b4', 'The yellow arc', -0.3), c('b4', 'And the red line', -0.3), 'Yellow arc: caution, smooth air only'),
                           (c('b4', 'And the red line', -0.3), '@end', 'Red line: never exceed')]),
           [b3, b4], sfx=CABIN)

    b5 = v.line('b5', 'The vertical speed indicator shows the trend at once, but takes {6|six} to {9|nine} seconds to settle on the new rate. That delay is called lag.', 'phak-8-7')
    b6 = v.line('b6', 'A gyroscope is a fast-spinning wheel. Rigidity in space: it holds its position while the airplane moves around it. Precession: pushed, it tilts, and friction makes it drift.', 'phak-8-15', 'phak-8-20')
    v.shot('TEACH', 'Lag and gyros', 'Board: lag, rigidity in space and precession',
           'board', syboard('Three words', 'Lag, rigidity, precession', [
               item(c('b5', 'The vertical speed indicator', -0.3), 'Lag', 'The vertical speed indicator settles late', num='6 to 9 seconds', tn=c('b5', 'seconds to settle', -0.9)),
               item(c('b6', 'Rigidity in space', -0.3), 'Rigidity in space', 'A spinning gyro holds its position'),
               item(c('b6', 'Precession', -0.3), 'Precession', 'Pushed, it tilts: gyros drift', tone='amber')], cols=3),
           [b5, b6])

    b7 = v.line('b7', 'The attitude indicator shows pitch and bank against a horizon bar. The heading indicator shows heading, and must be set to the magnetic compass. The turn coordinator shows the rate of turn, and its ball, the inclinometer, shows whether the turn is coordinated: step on the ball to center it.', 'phak-8-18', 'phak-8-20', 'phak-8-17')
    v.shot('TEACH', 'The gyro instruments', '3D from the seat: the attitude indicator, the heading indicator with the compass above, then the turn coordinator, each lit in turn',
           'sys', sy(setup='cruise', view='sixpack',
                     acts=[hl(c('b7', 'The attitude indicator', -0.3), 'ai', ['Attitude_Indicator']), label(c('b7', 'The attitude indicator', -0.3), 'ai', 'Attitude: pitch and bank', 'Attitude_Indicator', color=MAG),
                           unhl(c('b7', 'The heading indicator', -0.3), 'ai'), unlabel(c('b7', 'The heading indicator', -0.3), 'ai'),
                           hl(c('b7', 'The heading indicator', -0.3), 'hi', ['Heading_Indicator']), label(c('b7', 'The heading indicator', -0.3), 'hi', 'Heading: set to the compass', 'Heading_Indicator', color=MAG, side='down'),
                           unhl(c('b7', 'The turn coordinator', -0.3), 'hi'), unlabel(c('b7', 'The turn coordinator', -0.3), 'hi'),
                           hl(c('b7', 'The turn coordinator', -0.3), 'tc', ['Turn_Coordinator']), label(c('b7', 'The turn coordinator', -0.3), 'tc', 'Turn coordinator: rate of turn', 'Turn_Coordinator', color=MAG, side='down'),
                           label(c('b7', 'and its ball', -0.3), 'tc', 'The ball: coordination', 'Turn_Coordinator', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'The gyro instruments')]),
           [b7], sfx=CABIN)

    b8 = v.line('b8', 'In this 172S, two engine-driven vacuum pumps spin the attitude and heading gyros, and the suction gauge shows they are working. And the alternate static source, a valve in the cabin, takes over if the static port is blocked.', 's7-sys', 'phak-8-16', 'phak-8-11', 'im-3-10')
    v.shot('TEACH', 'Vacuum and alternate static', '3D: the vacuum pump on the back of the engine; then, from the seat, the suction gauge and the alternate static knob',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engine',
                     acts=[hl(c('b8', 'two engine-driven vacuum pumps', -0.4), 'vp', ['Vacuum_Pump'], xray=True), label(c('b8', 'two engine-driven vacuum pumps', -0.4), 'vp', 'Vacuum pump (the 172S has two)', 'Vacuum_Pump', color=MAG),
                           view(c('b8', 'and the suction gauge', -0.6), 'engcol', instant=True), unlabel(c('b8', 'and the suction gauge', -0.6), 'vp'),
                           hl(c('b8', 'and the suction gauge', -0.2), 'g', ['Vacuum_Ammeter_Gauge']), label(c('b8', 'and the suction gauge', -0.2), 'g', 'Suction gauge (left needle)', 'Vacuum_Ammeter_Gauge', color=HLC, side='right'),
                           view(c('b8', 'And the alternate static', -0.5), 'lowcenter'), unlabel(c('b8', 'And the alternate static', -0.5), 'g'),
                           hl(c('b8', 'And the alternate static', -0.2), 'as', ['Added_Alt_Static_Knob']), label(c('b8', 'And the alternate static', -0.2), 'as', 'Alternate static air', 'Added_Alt_Static_Knob', color=MAG)],
                     chip=[(0.5, c('b8', 'And the alternate static', -0.5), 'Vacuum system'), (c('b8', 'And the alternate static', -0.5), '@end', 'Alternate static source')]),
           [b8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = SYVideo(F + '/v3', 'sy-4-v3', 4, 3, 'How it works', 'How each instrument reads its source', music=2, poster=30.0,
                verify=[VERIFY_POH, 'Climbs are shown three times faster than real time, and the gyros run down faster than real ones, as on the Section 4 page.'])
    c = v.cue
    c1 = v.line('c1', 'Watch the pressures in a climb. The lines are shaded by pressure: lighter is lower. As the airplane climbs, static pressure falls. The altimeter winds up, and the vertical speed indicator shows the climb, a moment late. The airspeed holds, because the difference between the two pressures has not changed.', 'phak-8-2', 'phak-8-7')
    v.shot('TEACH', 'A normal climb', '3D: the 172S in cruise with its pitot and static lines shaded by pressure; the three instruments in the small picture; a climb, shown three times faster',
           'sys', sy(lesson=('pitot', 2), acts=[at(0.1, air=FAST), run(c('c1', 'As the airplane climbs', -0.8), 'climb')],
                     chip=[(0.5, c('c1', 'As the airplane climbs', -0.8), 'Pitot line solid, static lines dashed'), (c('c1', 'As the airplane climbs', -0.8), '@end', 'A climb, time sped up')]),
           [c1], sfx=CRUISE)

    c2 = v.line('c2', 'Now ice closes the pitot tube, inlet and drain hole together. The pressure in the pitot line is trapped. Climb again: the static pressure falls, the trapped pressure does not, so the airspeed rises, though the airplane has not sped up. It is acting like an altimeter. In a descent, it would read low.', 'phak-8-10')
    v.shot('TEACH', 'Pitot tube blocked', '3D in cruise with the airspeed indicator in the small picture: ice blocks the pitot inlet and drain; a faint copy keeps the old reading; in the climb the needle creeps above it',
           'sys', sy(lesson=('pitot', 3), acts=[run(c('c2', 'Now ice closes', 0.2), 'icePitot'), ghost(c('c2', 'The pressure in the pitot line', -0.3), 'Airspeed_Indicator_Needle'),
                                               at(c('c2', 'Climb again', -0.8), air=FAST), run(c('c2', 'Climb again', -0.6), 'climb')],
                     chip=[(0.5, c('c2', 'Now ice closes', 0.2), 'Level flight'), (c('c2', 'Now ice closes', 0.2), c('c2', 'Climb again', -0.6), 'Pitot inlet and drain blocked'),
                           (c('c2', 'Climb again', -0.6), '@end', 'Climbing: the airspeed rises')]),
           [c2], sfx=CRUISE)

    c3 = v.line('c3', 'If only the inlet blocks and the drain stays open, the pressure bleeds away, and the airspeed drops to zero: quickly, though not instantly.', 'phak-8-10')
    v.shot('TEACH', 'Drain open', '3D from the seat: the airspeed indicator close up; with only the inlet blocked, the needle falls to zero',
           'sys', sy(setup='cruise', view='asiPip', acts=[ghost(0.2, 'Airspeed_Indicator_Needle'), cond(c('c3', 'If only the inlet blocks', 0.0), pitotIn=True, pitotDrain=False)],
                     chip=[(0.5, '@end', 'Inlet blocked, drain open: zero')]),
           [c3], sfx=CABIN)

    c4 = v.line('c4', 'Block the static port instead. The static pressure is trapped, so the altimeter freezes, the vertical speed indicator stays at zero, and the airspeed goes wrong: in a climb, it reads too low.', 'phak-8-11')
    c5 = v.line('c5', 'The fix is the alternate static source. It takes pressure from inside the cabin, which is a little lower, so the altimeter and the airspeed read a little high.', 'phak-8-3', 'phak-8-11', 'im-3-10')
    v.shot('TEACH', 'Static port blocked', '3D from the seat: the static port in the small picture; it blocks, then a climb shown three times faster: altimeter frozen, vertical speed at zero; then the alternate static source',
           'sys', sy(lesson=('pitot', 5), acts=[cond(c('c4', 'Block the static port', 0.0), staticPort=True), at(c('c4', 'The static pressure is trapped', -0.2), air=FAST), run(c('c4', 'The static pressure is trapped', 0.0), 'climb'),
                                               hl(c('c4', 'the altimeter freezes', -0.5), 'al', ['Altimeter']), hl(c('c4', 'the vertical speed indicator', -0.4), 'vs', ['Vertical_Speed_Indicator']),
                                               hl(c('c4', 'and the airspeed goes wrong', -0.4), 'as', ['Airspeed_Indicator']),
                                               unhl(c('c5', 'The fix', -0.3), 'al'), unhl(c('c5', 'The fix', -0.3), 'vs'), unhl(c('c5', 'The fix', -0.3), 'as'),
                                               pip(c('c5', 'The fix', -0.3), 'knobPip', 'Alternate static air'), sw(c('c5', 'It takes pressure', 0.0), altStatic=1)],
                     chip=[(0.5, c('c4', 'Block the static port', 0.0), 'Level flight'), (c('c4', 'Block the static port', 0.0), c('c5', 'The fix', -0.3), 'Static port blocked'),
                           (c('c5', 'The fix', -0.3), '@end', 'Alternate static: ON')]),
           [c4, c5], sfx=CABIN)

    c6 = v.line('c6', 'And the gyros. Fail both vacuum pumps: suction falls, the L VAC R light comes on, and the attitude and heading indicators slowly wander. The turn coordinator, on electricity, keeps working. Real gyros take minutes to run down; here it is sped up.', 's7-sys', 'im-3-12', 'phak-8-16')
    c7 = v.line('c7', 'So read the instruments as a team. When one disagrees, ask what feeds it, and check the ones fed by something else.')
    v.shot('TEACH', 'Vacuum failure', '3D from the seat: both vacuum pumps fail; the suction gauge in the small picture drops; the attitude indicator tilts while the turn coordinator stays right',
           'sys', sy(lesson=('inst', 3), acts=[run(c('c6', 'Fail both vacuum pumps', -0.2), 'failVac'),
                                              hl(c('c6', 'the attitude and heading', -0.4), 'vg', GYR, pulse=False, opacity=0.3),
                                              hl(c('c6', 'The turn coordinator', -0.3), 'tc', ['Turn_Coordinator'], color=GRN, pulse=False, opacity=0.3)],
                     chip=[(0.5, c('c6', 'Fail both', -0.2), 'Vacuum normal'), (c('c6', 'Fail both', -0.2), c('c7', 'So read', -0.3), 'Both vacuum pumps failed'),
                           (c('c7', 'So read', -0.3), '@end', 'Read them as a team')]),
           [c6, c7], sfx=CABIN)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = SYVideo(F + '/v4', 'sy-4-v4', 4, 4, 'Watch it done', 'Instrument checks, walkaround to run-up', music=3, poster=20.0,
                verify=[VERIFY_POH, 'Pitot heat check: 172S Information Manual p. 4-7; suction range: 172S Section 7 p. 7-43 (4.5 to 5.5 in. Hg).'])
    c = v.cue
    d1 = v.line('d1', 'On the walkaround, the pitot tube cover comes off. Check the pitot tube and the static port for anything blocking them: water, ice, dirt or insects. A blocked opening makes the instruments read wrong.', 'phak-8-10c', 'phak-8-10')
    v.shot('TEACH', 'The openings', '3D: the pitot tube close up, then the static port',
           'sys', sy(setup='cold', view='pitotClose',
                     acts=[hl(c('d1', 'the pitot tube cover', -0.4), 'pt', ['Pitot_Tube']), label(c('d1', 'the pitot tube cover', -0.4), 'pt', 'Cover off', 'Pitot_Tube', color=MAG),
                           label(c('d1', 'Check the pitot tube', -0.2), 'pt', 'Inlet and drain clear', 'Pitot_Tube', color=MAG),
                           view(c('d1', 'and the static port', -0.6), 'static'), unlabel(c('d1', 'and the static port', -0.6), 'pt'),
                           hl(c('d1', 'and the static port', -0.2), 'sp', ['Static_Port']), label(c('d1', 'and the static port', -0.2), 'sp', 'Static port clear', 'Static_Port', color=HLC)],
                     chip=[(0.5, '@end', 'Walkaround: the openings')]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'This handbook also checks the pitot heat: switch it on, and the tube should be warm to the touch within {30|thirty} seconds. Then off.', 'im-4-7')
    v.shot('TEACH', 'Pitot heat', '3D from the seat: the pitot heat switch goes on; the pitot tube in the small picture',
           'sys', sy(setup='cold', set={'bat': 1}, view='switches', defs={'pitotPip': {'at': [2.445, 1.985, -2.25], 'from': [0.62, -0.32, -0.72], 'r': 0.36, 'd': 3}},
                     acts=[hl(c('d2', 'checks the pitot heat', -0.4), 'ph', ['Pitot_Heat_Switch']), label(c('d2', 'checks the pitot heat', -0.4), 'ph', 'Pitot heat', 'Pitot_Heat_Switch', color=MAG, side='down'),
                           sw(c('d2', 'switch it on', -0.2), pitotHeat=1), pip(c('d2', 'within {30|thirty} seconds', -0.2), 'pitotPip', 'Pitot tube: warm within 30 seconds'),
                           sw(c('d2', 'Then off', -0.2), pitotHeat=0)],
                     num=[(c('d2', 'within {30|thirty}', -0.4), '@end', '30')],
                     chip=[(0.5, '@end', 'Preflight: pitot heat')]),
           [d2], sfx=WIND)

    d3 = v.line('d3', 'In the cabin, set the altimeter to the current altimeter setting, from the tower, ATIS, AWOS or ASOS. It should read the field elevation, within {75|seventy-five} feet. If not, it goes to a repair station. Set it, and read it, before every flight.', 'phak-8-7a')
    d4 = v.line('d4', 'The vertical speed indicator should read near zero, and the airspeed zero, though a strong wind into the pitot tube can lift it. On the takeoff roll, make sure the airspeed comes alive and rises at a normal rate.', 'phak-8-8c', 'phak-8-10c')
    v.shot('TEACH', 'Altimeter, VSI, airspeed', '3D from the seat on the ground: the altimeter lit with its setting knob, then the vertical speed indicator and the airspeed indicator',
           'sys', sy(setup='cold', view='sixpack',
                     acts=[hl(c('d3', 'set the altimeter', -0.4), 'al', ['Altimeter']), label(c('d3', 'set the altimeter', -0.4), 'al', 'Altimeter', 'Altimeter', color=MAG),
                           hl(c('d3', 'to the current altimeter setting', -0.5), 'kn', ['Altimeter_Setting_Knob']),
                           label(c('d3', 'within {75|seventy-five} feet', -0.5), 'al', 'Field elevation, within 75 feet', 'Altimeter', color=MAG),
                           unhl(c('d4', 'The vertical speed', -0.3), 'al'), unhl(c('d4', 'The vertical speed', -0.3), 'kn'), unlabel(c('d4', 'The vertical speed', -0.3), 'al'),
                           hl(c('d4', 'The vertical speed', -0.3), 'vs', ['Vertical_Speed_Indicator']), label(c('d4', 'The vertical speed', -0.3), 'vs', 'Near zero', 'Vertical_Speed_Indicator', color=HLC, side='down'),
                           hl(c('d4', 'and the airspeed zero', -0.4), 'as', ['Airspeed_Indicator']), label(c('d4', 'and the airspeed zero', -0.4), 'as', 'Airspeed: zero', 'Airspeed_Indicator', color=HLC)],
                     num=[(c('d3', 'within {75|seventy-five} feet', -0.5), c('d4', 'The vertical speed', -0.3), '75')],
                     chip=[(0.5, c('d4', 'The vertical speed', -0.3), 'Altimeter check'), (c('d4', 'The vertical speed', -0.3), '@end', 'Before takeoff')]),
           [d3, d4], sfx=WIND)

    d5 = v.line('d5', 'Check that the ball\'s tube is full of fluid, with no bubbles. Then, while taxiing, turn left and right: the turn coordinator shows each turn the right way while the ball moves the opposite way, and the heading indicator turns the right way too.', 'phak-8-18c', 'phak-8-22')
    v.shot('TEACH', 'Taxi checks', 'Board: the instrument checks while taxiing',
           'board', syboard('While taxiing', 'Turn left, then right', [
               item(c('d5', 'Check that the ball', -0.3), 'The ball\'s tube', 'Full of fluid, no bubbles'),
               item(c('d5', 'the turn coordinator shows', -0.3), 'Turn coordinator', 'Shows each turn the right way'),
               item(c('d5', 'while the ball moves', -0.3), 'The ball', 'Moves the opposite way', tone='amber'),
               item(c('d5', 'and the heading indicator', -0.3), 'Heading indicator', 'Turns the right way')], cols=2),
           [d5])

    d6 = v.line('d6', 'At the run-up, check the suction gauge: this handbook wants {4.5|four point five} to {5.5|five point five} inches of mercury, and the L VAC R light should be out.', 's7-sys', 'phak-8-16', 'im-4-15')
    d7 = v.line('d7', 'And set the heading indicator to the magnetic compass. Even a good one drifts: the Earth\'s rotation alone can add up to {15|fifteen} degrees an hour. In flight, check it about every {15|fifteen} minutes, and reset it while straight and level at a steady speed.', 'phak-8-20', 'phak-8-22')
    v.shot('TEACH', 'Suction and heading', '3D from the seat at the run-up: the suction gauge lit; then the heading indicator and the compass above the panel',
           'sys', sy(setup='runup', view='engcol', defs=COMPIP,
                     acts=[hl(c('d6', 'check the suction gauge', -0.4), 'g', ['Vacuum_Ammeter_Gauge']), label(c('d6', 'check the suction gauge', -0.4), 'g', 'Suction gauge', 'Vacuum_Ammeter_Gauge', color=MAG, side='right'),
                           label(c('d6', 'to {5.5|five point five}', -0.1), 'g', 'Suction: 4.5 to 5.5 in. Hg', 'Vacuum_Ammeter_Gauge', color=MAG, side='right'),
                           view(c('d7', 'And set the heading', -0.5), 'panel'), unlabel(c('d7', 'And set the heading', -0.5), 'g'), unhl(c('d7', 'And set the heading', -0.5), 'g'),
                           hl(c('d7', 'the heading indicator', -0.3), 'hi', ['Heading_Indicator']), hl(c('d7', 'to the magnetic compass', -0.4), 'cp', ['Magnetic_Compass']),
                           pip(c('d7', 'to the magnetic compass', -0.4), 'compassPip', 'Magnetic compass'),
                           label(c('d7', 'every {15|fifteen} minutes', -0.5), 'hi', 'Check every 15 minutes', 'Heading_Indicator', color=MAG, side='down')],
                     num=[(c('d6', 'to {5.5|five point five}', -0.1), c('d7', 'And set', -0.5), '4.5'), (c('d7', 'every {15|fifteen} minutes', -0.5), '@end', '15 minutes')],
                     chip=[(0.5, c('d7', 'And set', -0.5), 'Run-up: suction'), (c('d7', 'And set', -0.5), '@end', 'Heading indicator: set to the compass')]),
           [d6, d7], sfx=CABIN)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = SYVideo(F + '/v5', 'sy-4-v5', 4, 5, 'Mistakes and recap', 'Five instrument mistakes', music=4, poster=12.0, verify=[VERIFY_POH])
    c = v.cue
    e1 = v.line('e1', 'Mistake one: leaving the pitot cover on, or never looking at the openings. Water, ice, dirt and even insects can block them, and then the instruments read wrong. Check both on every walkaround.', 'phak-8-10')
    v.shot('TEACH', 'The openings', '3D: the pitot tube close up',
           'sys', sy(setup='cold', view='pitotClose', acts=[hl(c('e1', 'leaving the pitot cover on', -0.4), 'pt', ['Pitot_Tube'])],
                     chip=[(0.4, '@end', 'Mistake 1: the cover and the openings')], num=[(0.4, '@end', 'Mistake 1')], cam=[ck(0, yaw=4), ck('@end', yaw=-4)]),
           [e1], sfx=WIND)

    e2 = v.line('e2', 'Mistake two: believing an airspeed that rises in a climb. With the pitot tube and its drain both blocked, the airspeed reading rises with altitude, not with speed. If the altimeter is climbing too, suspect the pitot tube.', 'phak-8-10')
    v.shot('TEACH', 'A rising airspeed', '3D in a climb shown three times faster, the pitot tube blocked: the airspeed needle in the small picture creeps above its faint copy',
           'sys', sy(lesson=('pitot', 3), cond={'pitotIn': True, 'pitotDrain': True}, acts=[ghost(0.3, 'Airspeed_Indicator_Needle'), at(0.4, air=FAST), run(0.6, 'climb')],
                     chip=[(0.4, '@end', 'Mistake 2: a rising airspeed')], num=[(0.4, '@end', 'Mistake 2')]),
           [e2], sfx=CRUISE)

    e3 = v.line('e3', 'Mistake three: flying in visible moisture without pitot heat. Ice can block the pitot tube. This handbook\'s icing procedure starts with pitot heat on. Turn it on before you fly into visible moisture, not after.', 'phak-8-11', 'im-3-9')
    v.shot('TEACH', 'Pitot heat', '3D from the seat: the pitot heat switch',
           'sys', sy(setup='cruise', view='switches', acts=[hl(c('e3', 'without pitot heat', -0.4), 'ph', ['Pitot_Heat_Switch']), label(c('e3', 'without pitot heat', -0.4), 'ph', 'Pitot heat', 'Pitot_Heat_Switch', color=MAG, side='down'),
                                                      sw(c('e3', 'starts with pitot heat on', -0.3), pitotHeat=1)],
                     chip=[(0.4, '@end', 'Mistake 3: no pitot heat')], num=[(0.4, '@end', 'Mistake 3')]),
           [e3], sfx=CABIN)

    e4 = v.line('e4', 'Mistake four: trusting a wandering attitude indicator. A tilted one alone does not tell you why. Check the suction gauge and the L VAC R light, and cross-check the turn coordinator, airspeed and altimeter, which need no vacuum.', 'im-3-12', 'phak-8-16')
    v.shot('TEACH', 'A wandering gyro', '3D from the seat: the vacuum pumps have failed and the gyros are running down (the run-down shortened); the attitude indicator tilts; the turn coordinator stays right',
           'sys', sy(lesson=('inst', 3), acts=[run(0.3, 'failVac'), at(0.35, vac={'gyro': 0.5}), at(0.4, ind={'driftB': 8, 'driftP': -2}), hl(c('e4', 'Check the suction gauge', -0.4), 'w', ['Annunciator_Lamp_2_Label']),
                                              hl(c('e4', 'and cross-check', -0.3), 'ok', ['Turn_Coordinator', 'Airspeed_Indicator', 'Altimeter'], color=GRN, pulse=False, opacity=0.3)],
                     chip=[(0.4, '@end', 'Mistake 4: a wandering gyro')], num=[(0.4, '@end', 'Mistake 4')]),
           [e4], sfx=CABIN)

    e5 = v.line('e5', 'Mistake five: never resetting the heading indicator. Friction makes it drift, and the Earth\'s rotation adds up to {15|fifteen} degrees an hour. Set it to the compass about every {15|fifteen} minutes. A heading indicator that is off sends you off course.', 'phak-8-20', 'phak-8-22')
    v.shot('TEACH', 'Heading drift', '3D from the seat: the heading indicator and the compass',
           'sys', sy(setup='cruise', view='panel', defs=COMPIP, acts=[at(0.2, ind={'driftH': 12}), hl(c('e5', 'never resetting the heading indicator', -0.6), 'hi', ['Heading_Indicator']),
                                                    hl(c('e5', 'Set it to the compass', -0.3), 'cp', ['Magnetic_Compass']), pip(c('e5', 'Set it to the compass', -0.3), 'compassPip', 'Magnetic compass')],
                     chip=[(0.4, '@end', 'Mistake 5: a drifting heading')], num=[(0.4, '@end', 'Mistake 5')]),
           [e5], sfx=CABIN)

    e6 = v.line('e6', 'To recap. Pitot pressure feeds only the airspeed indicator; static pressure feeds all three. A blocked pitot tube affects the airspeed; a blocked static port affects all three, and the alternate static source is the fix. Vacuum spins the attitude and heading indicators; electricity, the turn coordinator.', 'phak-8-2', 'phak-8-10', 'phak-8-11', 'phak-8-16')
    e7 = v.line('e7', 'Next, in module five: flaps, brakes, cabin heat, and the airplane\'s own handbook.')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', syboard('Recap', 'The flight instruments', [
               item(c('e6', 'Pitot pressure feeds', -0.3), 'Pitot', 'Airspeed indicator only'),
               item(c('e6', 'static pressure feeds all three', -0.4), 'Static', 'Airspeed, altimeter, vertical speed'),
               item(c('e6', 'A blocked pitot tube', -0.3), 'Pitot blocked', 'Airspeed wrong', tone='amber'),
               item(c('e6', 'a blocked static port', -0.3), 'Static blocked', 'All three wrong: alternate static', tone='no'),
               item(c('e6', 'Vacuum spins', -0.3), 'Gyros', 'Vacuum: attitude, heading. Electric: turn coordinator'),
               item(c('e7', 'Next, in module five', -0.2), 'Next', 'Module 5: flaps, brakes, heat, the handbook')], cols=3),
           [e6, e7])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
