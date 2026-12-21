"""Section 4 (Aircraft Systems and Manuals) videos, module 2: fuel and oil (5 videos).
Writes content/systems/videos/02-fuel-oil/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C chapter 7 (p. 7-11 to 7-12 and
7-16 to 7-29); ACS 6C Tasks I.G (K1e), II.A (K3) and IX.C (K1); 172S Information Manual and Section 7 pages for the
airplane-specific facts (VERIFY). Pictures: the Section 4 page's own 172S model and simulation (lessons fuel and oil),
recorded in its recording mode."""
import sys
from sy import *

F = '02-fuel-oil'
MAG = '#A8236E'    # the lessons' label colour for the part a step is about
HLC = '#00A6D6'
DRAINS_L = ['Fuel_Quick_Drain_L_1', 'Fuel_Quick_Drain_L_2', 'Fuel_Quick_Drain_L_3']
OILG = 'Oil_Temp_Pressure_Gauge'


def fuelpaths(t, upto=4, flow=0.4):
    """the fuel routes of the page's fuel lesson, from the tanks (1) to the cylinders (4)"""
    out = [path(t, 'fl', 'fuelL', 'fuel', flow=flow), path(t, 'fr', 'fuelR', 'fuel', flow=flow)]
    for i, r in enumerate(['fuelFwd', 'fuelEng', 'fuelTop'][:max(0, upto - 1)]):
        out.append(path(t, 'f%d' % (i + 1), r, 'fuel', flow=flow))
    return out


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = SYVideo(F + '/v1', 'sy-2-v1', 2, 1, 'Why it matters', 'Two fluids the engine lives on', music=0, poster=30.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'An engine lives on two fluids. Fuel, to burn. And oil, to stop its moving parts wearing each other away, and to carry heat out. Run short of either one, or let the wrong thing into it, and the engine can stop.', 'phak-7-25', 'phak-7-16o')
    v.shot('SCENE', 'Two fluids', '3D: the 172S idling on the ramp; the camera drifts along the wing that holds the fuel',
           'sys', sy(setup='idle', view='hero', cam=[ck(0, yaw=-8, pitch=0), ck('@end', yaw=8, pitch=3)],
                     chip=[(0.6, '@end', 'Fuel and oil')]), [a1], sfx=CRUISE)

    a2 = v.line('a2', 'The fuel system has one job: an uninterrupted flow of clean fuel from the tanks to the engine, at every power setting and in every attitude you fly.', 'phak-7-25')
    v.shot('TEACH', 'The fuel system', '3D: the fuel lines lit from both wing tanks down to the engine, the fuel flowing; the fuel card beside it',
           'sys', sy(lesson=('fuel', 2), acts=fuelpaths(c('a2', 'an uninterrupted flow', -0.6)) + [nopip(0.1)],
                     cam=[ck(0, yaw=-4), ck('@end', yaw=5)]),
           [a2], sfx=CRUISE)

    a3 = v.line('a3', 'The oil works inside the engine. It lubricates the moving parts, cools them, seals the pistons against the cylinder walls, and carries dirt away to the filter.', 'phak-7-16o')
    v.shot('TEACH', 'The oil system', '3D: the running engine with its cowling off; the oil loop lights up, then the filter',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engine', diagram='oil',
                     acts=[hide(0.1, 'Cowl_Lower'), path(c('a3', 'The oil works', -0.2), 'o', 'oil', 'oil', flow=0.35),
                           hl(c('a3', 'away to the filter', -0.4), 'fi', ['Oil_Filter']), label(c('a3', 'away to the filter', -0.4), 'fi', 'Oil filter', 'Oil_Filter', color=MAG)],
                     cam=[ck(0, yaw=-4), ck('@end', yaw=5, pitch=2)]),
           [a3], sfx=CRUISE)

    a4 = v.line('a4', 'Why does a pilot care? The FAA\'s handbook lists what engine failures from contaminated fuel have often been traced to. First on the list: an inadequate preflight inspection by the pilot. Then badly filtered fuel, tanks left partly full, and poor maintenance.', 'phak-7-27f')
    a5 = v.line('a5', 'So the fuel check on your preflight is not a formality. It is where you find water before the engine does.', 'phak-7-28')
    v.shot('TEACH', 'Contaminated fuel', 'Board: what engine failures from contaminated fuel have often been traced to (PHAK)',
           'board', syboard('Pilot\'s Handbook of Aeronautical Knowledge', 'Engine failures from contaminated fuel, traced to', [
               item(c('a4', 'an inadequate preflight', -0.3), 'Inadequate preflight', 'By the pilot', tone='no'),
               item(c('a4', 'Then badly filtered fuel', -0.3), 'Badly filtered fuel', 'From small tanks or drums'),
               item(c('a4', 'tanks left partly full', -0.4), 'Tanks left partly full', 'Water condenses inside'),
               item(c('a4', 'and poor maintenance', -0.3), 'Poor maintenance'),
               item(c('a5', 'It is where you find water', -0.3), 'Your fuel check', 'Find the water before the engine does', tone='amber')], cols=2),
           [a4, a5])

    a6 = v.line('a6', 'On the checkride, the ACS asks you to explain the fuel and oil systems of the airplane you fly, to know what to inspect on the preflight and why, and to know the causes of a partial or complete power loss.', 'acs-ig', 'acs-iia', 'acs-ixc1')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about fuel and oil',
           'board', syboard('Private Pilot ACS', 'Fuel and oil on the checkride', [
               item(c('a6', 'to explain the fuel and oil', -0.3), 'Fuel and oil systems', 'Explain them in your airplane (PA.I.G.K1e)'),
               item(c('a6', 'what to inspect', -0.3), 'The preflight', 'What to inspect, why, how to find defects (PA.II.A.K3)', tone='amber'),
               item(c('a6', 'the causes of a partial', -0.3), 'Power loss', 'Its causes in your engine (PA.IX.C.K1)', tone='no')], cols=3),
           [a6])

    a7 = v.line('a7', 'In the air, gauges watch the fluids for you: fuel quantity, and oil pressure and temperature. But, as you will see, a fuel gauge alone is not proof that the fuel is there.', 'phak-7-26', 'phak-7-16o')
    v.shot('TEACH', 'The gauges', '3D from the seat: the fuel quantity gauge, then the oil temperature and pressure gauge, lit in turn',
           'sys', sy(setup='idle', view='engcol',
                     acts=[hl(c('a7', 'fuel quantity', -0.4), 'f', ['Fuel_Quantity_Gauge']), label(c('a7', 'fuel quantity', -0.4), 'f', 'Fuel quantity', 'Fuel_Quantity_Gauge', color=HLC, side='right'),
                           hl(c('a7', 'and oil pressure', -0.4), 'o', [OILG]), label(c('a7', 'and oil pressure', -0.4), 'o', 'Oil temperature and pressure', OILG, color=HLC, side='right'),
                           unhl(c('a7', 'But, as you', -0.2), 'o'), unlabel(c('a7', 'But, as you', -0.2), 'o'), label(c('a7', 'not proof', -0.6), 'f', 'Fuel quantity: not proof on its own', 'Fuel_Quantity_Gauge', color=MAG, side='right')]),
           [a7], sfx=CABIN)

    a8 = v.line('a8', 'In this module: the words, the paths fuel and oil take through this 172S, a fuel and oil preflight, and the mistakes that stop engines.')
    v.shot('SCENE', 'This module', '3D: the left wing and its fuel cap from above, the engine idling',
           'sys', sy(setup='idle', view='leftwing', cam=[ck(0, yaw=-6, pitch=0), ck('@end', yaw=6, pitch=2)]), [a8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = SYVideo(F + '/v2', 'sy-2-v2', 2, 2, 'Key terms', 'The words for fuel and oil', music=1, poster=60.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'Fuel reaches the engine one of two ways. With gravity feed, tanks above the engine let gravity do the work. A fuel-pump system has two pumps: one driven by the engine, and an electric auxiliary pump for starting, or if the first fails.', 'phak-7-25')
    b2 = v.line('b2', 'Fuel-injected engines usually have both pumps, and this 172S does.', 'phak-7-11', 's7-sys')
    v.shot('TEACH', 'Gravity or pumps', 'Board: gravity feed and fuel-pump systems, and what this 172S has',
           'board', syboard('Fuel systems', 'How fuel reaches the engine', [
               item(c('b1', 'With gravity feed', -0.3), 'Gravity feed', 'Tanks above the engine, in a high wing'),
               item(c('b1', 'A fuel-pump system', -0.3), 'Fuel-pump system', 'Engine-driven pump, plus an electric auxiliary pump'),
               item(c('b1', 'for starting', -0.3), 'Auxiliary pump', 'For starting, and if the engine pump fails', tone='amber'),
               item(c('b2', 'and this 172S does', -0.5), 'This 172S', 'Fuel injected: both pumps', tone='amber')], cols=2),
           [b1, b2])

    b3 = v.line('b3', 'The fuel selector chooses the tank: LEFT, RIGHT or BOTH, and many have OFF. On this 172S, a separate red shutoff valve stops the fuel.', 'phak-7-26', 'im-2-13', 's7-sys')
    v.shot('TEACH', 'Selector and shutoff', '3D from the seat: the fuel selector on the floor, then the red shutoff knob just ahead of it',
           'sys', sy(setup='idle', view='floor',
                     acts=[hl(c('b3', 'The fuel selector', -0.3), 's', ['Fuel_Selector_Handle']), label(c('b3', 'The fuel selector', -0.3), 's', 'Fuel selector', 'Fuel_Selector_Handle', color=MAG, sub='LEFT, RIGHT, BOTH'),
                           hl(c('b3', 'a separate red shutoff', -0.3), 'o', ['Fuel_Shutoff_Valve_Knob']), label(c('b3', 'a separate red shutoff', -0.3), 'o', 'Fuel shutoff valve', 'Fuel_Shutoff_Valve_Knob', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Fuel selector and shutoff')], cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [b3], sfx=CABIN)

    b4 = v.line('b4', 'A sump is a low point in the fuel system. Water and dirt are heavier than fuel, so they settle there, and a quick drain takes a sample.', 'phak-7-26')
    b5 = v.line('b5', 'Each wing tank has sump drains, and the fuel strainer, which cleans the fuel on its way to the engine, has one too.', 'phak-7-26', 'im-4-8')
    v.shot('TEACH', 'Sumps and drains', '3D: under the left wing, the tank\'s quick drains marked; then the fuel strainer at the front of the fuselage',
           'sys', sy(setup='cold', view='underwing',
                     acts=[hl(c('b4', 'a quick drain', -0.4), 'd', DRAINS_L), label(c('b4', 'a quick drain', -0.4), 'd', 'Fuel tank quick drains', 'Fuel_Quick_Drain_L_1', color=MAG),
                           view(c('b5', 'and the fuel strainer', -0.6), 'fuelside'), hide(c('b5', 'and the fuel strainer', -0.6), 'Cowl_Lower'), unlabel(c('b5', 'and the fuel strainer', -0.6), 'd'),
                           hl(c('b5', 'and the fuel strainer', -0.2), 'st', ['Fuel_Strainer']), label(c('b5', 'and the fuel strainer', -0.2), 'st', 'Fuel strainer, with its own drain', 'Fuel_Strainer', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Sumps, drains and the strainer')]),
           [b4, b5], sfx=WIND)

    b6 = v.line('b6', 'Fuel comes in grades, each dyed its own color. {Avgas|Av gas} {80|eighty} is red, {100|one hundred} is green, and {100LL|one hundred L L}, the low-lead grade, is blue. Jet fuel is clear or straw colored. This 172S is approved for {100LL|one hundred L L} and {100|one hundred}.', 'phak-7-27', 'im-2-13')
    v.shot('TEACH', 'Grades and colors', 'Board: the fuel grades and their dye colors (PHAK Figure 7-32), and the two this 172S may use',
           'board', syboard('Fuel grades', 'Know it by its color', [
               item(c('b6', '{80|eighty}', -0.2), 'Avgas 80', 'Red'),
               item(c('b6', '{100|one hundred} is green', -0.5), 'Avgas 100', 'Green'),
               item(c('b6', '{100LL|one hundred L L}, the low-lead', -0.6), 'Avgas 100LL', 'Blue: low lead'),
               item(c('b6', 'Jet fuel', -0.2), 'Jet fuel', 'Clear or straw colored', tone='no'),
               item(c('b6', 'This 172S', -0.2), 'This 172S', 'Blue or green only', tone='amber')], cols=3),
           [b6])

    b7 = v.line('b7', 'Two words for burning gone wrong. Detonation is explosive, uncontrolled burning of the mixture. Preignition is the mixture lighting before the spark, from a hot spot. Both bring high temperatures and lost power.', 'phak-7-19')
    v.shot('TEACH', 'Detonation and preignition', '3D: one cylinder of the stopped engine lit, with the four-stroke card',
           'sys', sy(lesson=('engine', 2), acts=[crank(0.1, 330)],
                     chip=[(0.5, c('b7', 'Preignition', -0.3), 'Detonation: explosive burning'), (c('b7', 'Preignition', -0.3), c('b7', 'Both bring', -0.3), 'Preignition: lit before the spark'),
                           (c('b7', 'Both bring', -0.3), '@end', 'Both: high temperature, lost power')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [b7], sfx=WIND)

    b8 = v.line('b8', 'Now oil. This engine has a wet sump: the oil sits in the bottom of the engine, and a pump sends it round. The pressure gauge shows it is moving; the temperature gauge, how hot it is. Green is normal; red lines are limits.', 'phak-7-16o', 'phak-7-17')
    v.shot('TEACH', 'Sump and gauges', '3D: the oil sump under the engine; then, from the seat, the oil temperature and pressure gauge',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engineLow',
                     acts=[hide(0.1, 'Cowl_Lower'), hl(c('b8', 'a wet sump', -0.3), 'su', ['Oil_Sump']), label(c('b8', 'a wet sump', -0.3), 'su', 'Oil sump', 'Oil_Sump', color=MAG),
                           view(c('b8', 'The pressure gauge', -0.6), 'engcol', instant=True), unlabel(c('b8', 'The pressure gauge', -0.6), 'su'),
                           hl(c('b8', 'The pressure gauge', -0.3), 'g', [OILG]), label(c('b8', 'The pressure gauge', -0.3), 'g', 'Oil pressure (right needle)', OILG, color=HLC, side='right'),
                           label(c('b8', 'the temperature gauge', -0.3), 'g', 'Oil temperature (left needle)', OILG, color=HLC, side='right'),
                           label(c('b8', 'Green is normal', -0.5), 'g', 'Green: normal. Red: limit', OILG, color=MAG, side='right')],
                     chip=[(0.5, '@end', 'Oil: wet sump and two gauges')]),
           [b8], sfx=CRUISE)

    b9 = v.line('b9', 'Next: follow the fuel and the oil.')
    v.shot('SCENE', 'Next', '3D: the engine with its cowling off, its fuel and oil lines flowing',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engine',
                     acts=[path(0.2, 'o', 'oil', 'oil', flow=0.35)] + fuelpaths(0.2),
                     cam=[ck(0, yaw=5, pitch=0), ck('@end', yaw=-4, pitch=3)]),
           [b9], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = SYVideo(F + '/v3', 'sy-2-v3', 2, 3, 'How it works', 'Follow the fuel, then the oil', music=2, poster=24.0,
                verify=[VERIFY_POH, 'The fuel path is the 172S Section 7 description (p. 7-38 to 7-46), simplified; check the systems section of your airplane\'s POH/AFM.'])
    c = v.cue
    c1 = v.line('c1', 'Follow the fuel. It starts in the two wing tanks, and runs down to the selector on the floor between the front seats.', 's7-sys')
    c2 = v.line('c2', 'From the selector, it passes a small reservoir tank, the electric auxiliary pump and the shutoff valve, then the fuel strainer.', 's7-sys')
    c3 = v.line('c3', 'On the engine, the engine-driven pump pushes it to the fuel control unit, which meters it to match the throttle and the mixture. A flow divider then sends it to one nozzle in each cylinder.', 's7-sys', 'phak-7-11')
    v.shot('TEACH', 'Follow the fuel', '3D: the 172S from the side, the lower cowling hidden; the fuel path lights up a stretch at a time as the voice follows it, the fuel card beside it',
           'sys', sy(lesson=('fuel', 2), acts=[path(c('c2', 'From the selector', -0.3), 'f1', 'fuelFwd', 'fuel', flow=0.4),
                                               hl(c('c2', 'then the fuel strainer', -0.3), 'st', ['Fuel_Strainer']),
                                               path(c('c3', 'On the engine', -0.3), 'f2', 'fuelEng', 'fuel', flow=0.4),
                                               hl(c('c3', 'the engine-driven pump', -0.3), 'p', ['Engine_Driven_Fuel_Pump']),
                                               hl(c('c3', 'the fuel control unit', -0.3), 'u', ['Fuel_Injector_Servo']),
                                               path(c('c3', 'A flow divider', -0.3), 'f3', 'fuelTop', 'fuel', flow=0.4),
                                               hl(c('c3', 'one nozzle in each', -0.4), 'n', ['Fuel_Injector_Nozzle_%d' % i for i in range(1, 5)])],
                     chip=[(0.5, c('c2', 'From the selector', -0.3), 'Tanks to selector'), (c('c2', 'From the selector', -0.3), c('c3', 'On the engine', -0.3), 'Selector to strainer'),
                           (c('c3', 'On the engine', -0.3), '@end', 'Pump, control unit, nozzles')],
                     cam=[ck(0, yaw=-3), ck('@end', yaw=5)]),
           [c1, c2, c3], sfx=CRUISE)

    c4 = v.line('c4', 'The selector decides which tank feeds. On BOTH, both do. Turn it to LEFT, and only the left tank feeds; the engine runs on as before. This handbook allows one tank only in level flight, and wants BOTH for takeoff and landing.', 'im-2-11', 'phak-7-26')
    v.shot('TEACH', 'Selecting a tank', '3D: the fuel lines from both tanks; the selector in the small picture turns to LEFT and the right tank\'s line goes still',
           'sys', sy(lesson=('fuel', 3), acts=[sw(c('c4', 'Turn it to LEFT', -0.2), sel=1), sw(c('c4', 'This handbook allows', 0.2), sel=0)],
                     chip=[(0.5, c('c4', 'Turn it to LEFT', -0.2), 'Selector: BOTH'), (c('c4', 'Turn it to LEFT', -0.2), c('c4', 'This handbook allows', 0.2), 'Selector: LEFT'),
                           (c('c4', 'This handbook allows', 0.2), '@end', 'Takeoff and landing: BOTH')],
                     cam=[ck(0, yaw=-2), ck('@end', yaw=3)]),
           [c4], sfx=CRUISE)

    c5 = v.line('c5', 'Each tank is vented to the outside air, so air can take the place of the fuel you burn.', 'phak-7-26')
    v.shot('TEACH', 'The vent', '3D: the fuel vent tube under the left wing',
           'sys', sy(setup='idle', view='underwing', acts=[hl(c('c5', 'vented', -0.3), 'v', ['Fuel_Vent']), label(c('c5', 'vented', -0.3), 'v', 'Fuel tank vent', 'Fuel_Vent', color=MAG)],
                     chip=[(0.5, '@end', 'Tank vent')], cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [c5], sfx=CRUISE)

    c6 = v.line('c6', 'Now the oil. The pump draws it from the sump, through the filter and the oil cooler, to the bearings and cylinders, and it drains back to the sump, round and round.', 'phak-7-16o', 's7-sys')
    c7 = v.line('c7', 'Cooling air comes in at the front of the cowling, baffles steer it over the cylinder fins, and it leaves at the bottom. That works least well on the ground, and at high power and low airspeed, such as a takeoff or a go-around.', 'phak-7-17')
    v.shot('TEACH', 'Oil and cooling', '3D: the running engine with its cowling off; the oil loop lights up; the oil gauge in the small picture; then the baffles',
           'sys', sy(lesson=('oil', 2), acts=[path(c('c6', 'The pump draws', -0.3), 'o', 'oil', 'oil', flow=0.35),
                                              hl(c('c6', 'from the sump', -0.4), 'su', ['Oil_Sump']), hl(c('c6', 'through the filter', -0.4), 'fi', ['Oil_Filter']),
                                              hl(c('c6', 'and the oil cooler', -0.4), 'co', ['Oil_Cooler']),
                                              unhl(c('c7', 'Cooling air', -0.3), 'su'), unhl(c('c7', 'Cooling air', -0.3), 'fi'), unhl(c('c7', 'Cooling air', -0.3), 'co'),
                                              hl(c('c7', 'baffles steer it', -0.4), 'b', ['Engine_Baffles', 'Baffle_Seals'])],
                     chip=[(0.5, c('c7', 'Cooling air', -0.3), 'The oil loop'), (c('c7', 'Cooling air', -0.3), '@end', 'Cooling air and baffles')],
                     cam=[ck(0, yaw=-4), ck('@end', yaw=5, pitch=2)]),
           [c6, c7], sfx=CRUISE)

    c8 = v.line('c8', 'If the engine runs hot, the FAA\'s handbook gives three remedies: more airspeed, a richer mixture, or less power. Pressure and temperature tell you how the oil is doing, and the next video shows what to check before you fly.', 'phak-7-18')
    v.shot('TEACH', 'Running hot', 'Board: the three ways to cool a hot engine',
           'board', syboard('Engine running hot', 'Three remedies', [
               item(c('c8', 'more airspeed', -0.3), 'More airspeed', 'More cooling air'),
               item(c('c8', 'a richer mixture', -0.3), 'Richer mixture', 'Fuel cools the cylinders'),
               item(c('c8', 'or less power', -0.3), 'Less power', 'Less heat made'),
               item(c('c8', 'Pressure and temperature', -0.3), 'Watch the oil gauges', 'Pressure and temperature, together', tone='amber')], cols=2),
           [c8])
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = SYVideo(F + '/v4', 'sy-2-v4', 2, 4, 'Watch it done', 'A fuel and oil preflight', music=3, poster=50.0,
                verify=[VERIFY_POH, 'Preflight items from the 172S Information Manual p. 4-8 to 4-10 (fuel samples, oil quantity); use the checklist in your airplane\'s POH/AFM.',
                        'Low oil pressure: 172S Information Manual p. 3-21.'])
    c = v.cue
    d1 = v.line('d1', 'First, how much fuel? Certification rules only require a fuel gauge to be accurate when it reads empty. So on the preflight, look into each tank, and compare what you see with the gauge.', 'phak-7-26')
    v.shot('TEACH', 'Look in the tank', '3D: the left wing from above, its fuel cap marked; then the fuel gauge from the seat in the small picture',
           'sys', sy(setup='cold', view='leftwing',
                     acts=[hl(c('d1', 'look into each tank', -0.4), 'cap', ['Fuel_Cap_L']), label(c('d1', 'look into each tank', -0.4), 'cap', 'Fuel cap: look in', 'Fuel_Cap_L', color=MAG),
                           pip(c('d1', 'compare what you see', -0.4), 'fuelPip', 'Fuel quantity gauge')],
                     chip=[(0.5, '@end', 'Fuel: check it with your eyes')], cam=[ck(0, yaw=-4), ck('@end', yaw=4)]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'Then sample it. This handbook says to drain at least a cupful from every tank sump drain and from the strainer drain, into a clear container.', 'im-4-8', 'phak-7-27f')
    v.shot('TEACH', 'Sample every drain', '3D: under the left wing, its three quick drains lit; then the fuel strainer under the engine',
           'sys', sy(setup='cold', view='underwing',
                     acts=[hl(c('d2', 'every tank sump drain', -0.4), 'd', DRAINS_L), label(c('d2', 'every tank sump drain', -0.4), 'd', 'Tank sump drains (each wing)', 'Fuel_Quick_Drain_L_1', color=MAG),
                           view(c('d2', 'and from the strainer', -0.5), 'fuelside'), hide(c('d2', 'and from the strainer', -0.5), 'Cowl_Lower'), unlabel(c('d2', 'and from the strainer', -0.5), 'd'),
                           hl(c('d2', 'and from the strainer', -0.2), 'st', ['Fuel_Strainer']), label(c('d2', 'and from the strainer', -0.2), 'st', 'Fuel strainer drain', 'Fuel_Strainer', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Sample every drain')]),
           [d2], sfx=WIND)

    d3 = v.line('d3', 'Check each sample for three things. Water: it sinks and sits apart from the colored fuel, or makes the fuel look cloudy. Dirt. And the color, for the right grade. If you find water, keep draining until no trace appears. Never take off with water in the system.', 'phak-7-28', 'phak-7-27f', 'phak-7-26')
    v.shot('TEACH', 'Read the sample', 'Board: what to look for in a fuel sample, and what to do about water',
           'board', syboard('Fuel sample', 'Three things to check', [
               item(c('d3', 'Water:', -0.2), 'Water', 'Sinks and sits apart, or turns the fuel cloudy', tone='no'),
               item(c('d3', 'Dirt.', -0.2), 'Dirt', 'Sediment in the bottom'),
               item(c('d3', 'And the color', -0.2), 'Color', 'The right grade, by its dye'),
               item(c('d3', 'If you find water', -0.3), 'Water found', 'Keep draining until no trace appears', tone='amber'),
               item(c('d3', 'Never take off', -0.3), 'Never take off', 'With water in the system', tone='no')], cols=3),
           [d3])

    d4 = v.line('d4', 'Then the oil. Open the oil door and pull the dipstick. This handbook says never operate with less than {5|five} quarts, and fill to {8|eight} for a long flight.', 'im-4-8', 'im-2-13', 'phak-7-17')
    v.shot('TEACH', 'The dipstick', '3D: the oil door on top of the cowling opens; the dipstick comes out and is marked',
           'sys', sy(setup='cold', view='nose', cond={'oilQt': 5},
                     slide=[move(c('d4', 'Open the oil door', -0.4), 'oilDoor', 1, 1.2)],
                     acts=[view(c('d4', 'Open the oil door', 0.6), 'dipstick'), sw(c('d4', 'and pull the dipstick', -0.2), dipstick=1),
                           label(c('d4', 'and pull the dipstick', 0.2), 'd', 'Dipstick', 'Oil_Filler_Dipstick', color=MAG),
                           label(c('d4', 'less than {5|five} quarts', -0.4), 'd', 'Minimum: 5 quarts', 'Oil_Filler_Dipstick', color=MAG),
                           label(c('d4', 'fill to {8|eight}', -0.3), 'd', 'Long flight: fill to 8 quarts', 'Oil_Filler_Dipstick', color=MAG)],
                     num=[(c('d4', 'less than {5|five} quarts', -0.4), '@end', '5 quarts'), (c('d4', 'fill to {8|eight}', -0.3), '@end', '8 quarts')],
                     chip=[(0.5, '@end', 'Oil: check the quantity')]),
           [d4], sfx=WIND)

    d5 = v.line('d5', 'In flight, read the two oil needles together. Here the time is sped up. Oil is leaking away. The pressure needle drops first, below its faint copy. The temperature climbs later.', 'phak-7-17')
    d6 = v.line('d6', 'Losing oil pressure while the temperature rises means the oil really is going. This handbook calls that good reason to suspect an engine failure is coming: reduce power at once, and pick a field for a forced landing.', 'im-3-21')
    v.shot('TEACH', 'An oil leak', '3D from the seat, time sped up six times: the oil leaks away; the pressure needle falls below its faint copy first, then the temperature needle rises',
           'sys', sy(lesson=('oil', 3), acts=[cond(c('d5', 'Oil is leaking away', -1.0), oilQt=5.0), run(c('d5', 'Oil is leaking away', -1.0), 'leak'), hl(c('d5', 'The pressure needle', -0.3), 'p', ['Oil_Temp_Pressure_Gauge_Needle_Pressure'], pulse=False),
                                              hl(c('d5', 'The temperature climbs', -0.3), 't', ['Oil_Temp_Pressure_Gauge_Needle_Temp'], pulse=False)],
                     chip=[(0.5, c('d5', 'Oil is leaking', -0.6), 'In flight: two needles'), (c('d5', 'Oil is leaking', -0.6), c('d6', 'Losing oil pressure', -0.3), 'Oil leak, time sped up'),
                           (c('d6', 'Losing oil pressure', -0.3), '@end', 'Expect an engine failure')]),
           [d5, d6], sfx=CABIN)

    d7 = v.line('d7', 'After the last flight of the day, fill the tanks, so moisture cannot condense inside them. And whoever fuels, the airplane is grounded before a cap comes off, and the nozzle stays bonded to it, so static cannot spark the fumes.', 'phak-7-28', 'phak-7-29')
    v.shot('TEACH', 'After the flight', '3D: the parked 172S, its left fuel cap marked',
           'sys', sy(setup='cold', view='leftwing', acts=[hl(c('d7', 'fill the tanks', -0.3), 'cap', ['Fuel_Cap_L']), label(c('d7', 'And whoever fuels', -0.3), 'cap', 'Ground it before the cap comes off', 'Fuel_Cap_L', color=MAG)],
                     cam=[ck(0, yaw=6, pitch=0), ck('@end', yaw=-4, pitch=2)], chip=[(0.5, c('d7', 'And whoever fuels', -0.3), 'After the last flight: fill up'), (c('d7', 'And whoever fuels', -0.3), '@end', 'Refueling: ground and bond')]),
           [d7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = SYVideo(F + '/v5', 'sy-2-v5', 2, 5, 'Mistakes and recap', 'Five fuel and oil mistakes', music=4, poster=12.0, verify=[VERIFY_POH])
    c = v.cue
    e1 = v.line('e1', 'Mistake one: trusting the fuel gauges. They only have to be accurate at empty. Look in the tanks before the flight, and in the air, keep track of the time and the fuel you are burning.', 'phak-7-26')
    v.shot('TEACH', 'The gauges', '3D from the seat: the fuel quantity gauge',
           'sys', sy(setup='idle', view='engcol', acts=[hl(c('e1', 'trusting the fuel gauges', -0.4), 'f', ['Fuel_Quantity_Gauge']), label(c('e1', 'trusting the fuel gauges', -0.4), 'f', 'Fuel quantity', 'Fuel_Quantity_Gauge', color=MAG, side='right')],
                     chip=[(0.4, '@end', 'Mistake 1: trusting the gauges')], num=[(0.4, '@end', 'Mistake 1')]),
           [e1], sfx=CABIN)

    e2 = v.line('e2', 'Mistake two: skipping the sumps, or taking one quick look. Water in the fuel can freeze and block the lines, or reach the engine and stop it. If a sample shows water, keep draining until none appears: water can stay in the tanks after the strainer runs clear.', 'phak-7-26', 'phak-7-28')
    v.shot('TEACH', 'Water', '3D: under the left wing, the quick drains lit',
           'sys', sy(setup='cold', view='underwing', acts=[hl(c('e2', 'skipping the sumps', -0.4), 'd', DRAINS_L), label(c('e2', 'skipping the sumps', -0.4), 'd', 'Quick drains', 'Fuel_Quick_Drain_L_1', color=MAG)],
                     chip=[(0.4, '@end', 'Mistake 2: skipping the sumps')], num=[(0.4, '@end', 'Mistake 2')], cam=[ck(0, yaw=3), ck('@end', yaw=-3)]),
           [e2], sfx=WIND)

    e3 = v.line('e3', 'Mistake three: the wrong fuel. Never use a lower grade than the handbook says: it can overheat the engine and cause detonation. If the right grade is not available, use the next higher one. And no car gas, unless the airplane has an {STC|S T C} that allows it.', 'phak-7-27')
    v.shot('TEACH', 'The wrong fuel', 'Board: the fuel grade rules',
           'board', syboard('Mistake 3', 'The wrong fuel', [
               item(c('e3', 'Never use a lower grade', -0.3), 'Lower grade', 'Never: overheating and detonation', tone='no'),
               item(c('e3', 'use the next higher', -0.3), 'Right grade not there?', 'Use the next higher grade'),
               item(c('e3', 'And no car gas', -0.3), 'Car gas', 'Only with an STC that allows it', tone='amber')], cols=3),
           [e3])

    e4 = v.line('e4', 'Mistake four: running a tank dry. The engine stops, and air drawn into the lines can cause vapor lock, which makes a restart difficult. Watch the fuel you burn, and remember this handbook allows one tank only in level flight.', 'phak-7-26', 'im-2-11')
    v.shot('TEACH', 'A dry tank', '3D from the seat: the fuel selector on the floor',
           'sys', sy(setup='idle', view='floor', acts=[hl(c('e4', 'running a tank dry', -0.4), 's', ['Fuel_Selector_Handle']), label(c('e4', 'one tank only', -0.4), 's', 'One tank: level flight only', 'Fuel_Selector_Handle', color=MAG)],
                     chip=[(0.4, '@end', 'Mistake 4: a dry tank')], num=[(0.4, '@end', 'Mistake 4')], cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [e4], sfx=CABIN)

    e5 = v.line('e5', 'Mistake five: overheating the engine. Long ground runs and long, steep climbs at high power cool it poorly. A lean mixture at high power adds to the risk of detonation. Climb shallower, keep the mixture rich, and watch the oil temperature.', 'phak-7-17', 'phak-7-19')
    v.shot('TEACH', 'Running hot', '3D: the engine with its cowling off, the baffles lit, the oil gauge in the small picture',
           'sys', sy(setup='idle', set={'cowl': 1, 'thr': 0.7}, view='engine',
                     acts=[hl(c('e5', 'cool it poorly', -0.4), 'b', ['Engine_Baffles', 'Baffle_Seals']), pip(c('e5', 'and watch the oil temperature', -0.6), 'oilPip', 'Oil temperature')],
                     chip=[(0.4, '@end', 'Mistake 5: overheating the engine')], num=[(0.4, '@end', 'Mistake 5')], cam=[ck(0, yaw=4), ck('@end', yaw=-4)]),
           [e5], sfx=CRUISE)

    e6 = v.line('e6', 'To recap. Look in the tanks, and sample every drain before every flight. Never take off with water. Use the right grade, by its color. Keep the minimum oil, and read pressure and temperature together: pressure moves first. Fill the tanks after the last flight.', 'phak-7-26', 'phak-7-27', 'phak-7-28', 'phak-7-17', 'im-4-8')
    e7 = v.line('e7', 'Next, in module three: the electrical system.')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', syboard('Recap', 'Fuel and oil', [
               item(c('e6', 'Look in the tanks', -0.3), 'Quantity', 'Look in the tanks; gauges are not enough'),
               item(c('e6', 'and sample every drain', -0.3), 'Every drain', 'Every flight: water, dirt, color', tone='amber'),
               item(c('e6', 'Use the right grade', -0.3), 'Right grade', 'Never lower; next higher if needed'),
               item(c('e6', 'Keep the minimum oil', -0.3), 'Oil', 'Pressure moves first, temperature later'),
               item(c('e6', 'Fill the tanks', -0.3), 'Last flight', 'Fill the tanks: no condensation'),
               item(c('e7', 'Next, in module three', -0.2), 'Next', 'Module 3: electrical')], cols=3),
           [e6, e7])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
