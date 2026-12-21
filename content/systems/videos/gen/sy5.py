"""Section 4 (Aircraft Systems and Manuals) videos, module 5: flaps, trim, landing gear and brakes, cabin heat and carbon
monoxide, and the airplane's handbook (5 videos). Writes content/systems/videos/05-controls-poh/v1..v5/video.json.
Facts: PHAK FAA-H-8083-25C ch. 6 (p. 6-1, 6-2, 6-8, 6-10), ch. 7 (p. 7-18, 7-33, 7-34), ch. 8 (p. 8-9), ch. 9 (p. 9-1 to
9-5); AFH FAA-H-8083-3C p. 2-19 and 2-21; AIM 8-1-4; 14 CFR 91.9; ACS 6C Tasks I.G (K1a, K1b, K1d, K1e, K1i), I.H (K1f) and
IX.C (K2e, K2f, K3); 172S Information Manual p. 2-6, 3-8, 4-7 and Section 7 (p. 7-7, 7-22, 7-46, 7-62) for the
airplane-specific facts (VERIFY). Pictures: the Section 4 page's own 172S model and simulation (lessons controls, heat and
manuals), recorded in its recording mode."""
import sys
from sy import *

F = '05-controls-poh'
MAG = '#A8236E'
HLC = '#00A6D6'
GRN = '#2E8B57'
FLAPS = ['Flap_L', 'Flap_R']
PEDALS = ['Rudder_Pedal_Pilot_Left', 'Rudder_Pedal_Pilot_Right', 'Brake_Master_Cylinder_L', 'Brake_Master_Cylinder_R']
HEAT = ['Muffler', 'Muffler_Heat_Shroud']
OILG = 'Oil_Temp_Pressure_Gauge'
TAXI = [{'name': 'taxi', 'at': 0, 'gain_db': -21, 'duck_db': -6}]   # engine at taxi power, heard from outside
WHEEL = ['Brake_Disc_L', 'Brake_Caliper_L']


def flaps_to(t, deg):
    """the flap lever moved to deg (0, 10, 20, 30 = FULL); the electric motor then drives the flaps at about 3 degrees a second"""
    return sw(t, flapLever=deg)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = SYVideo(F + '/v1', 'sy-5-v1', 5, 1, 'Why it matters', 'Flaps, brakes, heat and the handbook', music=0, poster=20.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'This last module covers the rest of the airplane: the flaps and trim that change how it flies, the gear and brakes that carry it on the ground, the heater that warms the cabin, and the handbook that explains all of it.', 'acs-ig')
    v.shot('SCENE', 'The rest of the airplane', '3D: the parked 172S, the camera circling slowly',
           'sys', sy(setup='cold', view='hero', cam=[ck(0, yaw=-8, pitch=0), ck('@end', yaw=8, pitch=2)],
                     chip=[(0.6, '@end', 'Controls, heat and the handbook')]), [a1], sfx=WIND)

    a2 = v.line('a2', 'The flaps, on the back of each wing, increase both lift and drag. That lets an airplane built to cruise fast still land slowly. In this 172S, an electric motor moves them, so they need electrical power.', 'phak-6-8', 's7-sys')
    v.shot('TEACH', 'Flaps', '3D: the left flap from behind the wing; the flap lever goes to 20 degrees and the flap follows',
           'sys', sy(lesson=('controls', 2),
                     acts=[hl(c('a2', 'The flaps, on the back', -0.3), 'f', FLAPS), label(c('a2', 'The flaps, on the back', -0.3), 'f', 'Flaps', 'Flap_L', color=MAG),
                           flaps_to(c('a2', 'increase both lift and drag', -0.6), 20),
                           label(c('a2', 'an electric motor', -0.3), 'f', 'Flaps: moved by an electric motor', 'Flap_L', color=MAG)],
                     chip=[(0.5, '@end', 'Flaps: more lift and more drag')]),
           [a2], sfx=WIND)

    a3 = v.line('a3', 'The trim tab, on the elevator, holds the nose where you set it, so you do not have to keep pushing or pulling on the yoke. Trim does not steer the airplane; it takes the pressure off.', 'phak-6-10')
    v.shot('TEACH', 'Trim', '3D: the tail; the trim tab on the elevator moves as the trim is set',
           'sys', sy(setup='cold', view='tail',
                     acts=[hl(c('a3', 'The trim tab', -0.3), 't', ['Elevator_Trim_Tab']), label(c('a3', 'The trim tab', -0.3), 't', 'Trim tab', 'Elevator_Trim_Tab', color=MAG)],
                     slide=[move(c('a3', 'holds the nose', -0.2), 'trim', -0.8, 2.5), move(c('a3', 'Trim does not steer', 0.0), 'trim', 0.0, 2.5)],
                     chip=[(0.5, '@end', 'Trim: takes the pressure off')], cam=[ck(0, yaw=-4), ck('@end', yaw=4)]),
           [a3], sfx=WIND)

    a4 = v.line('a4', 'On the ground, this 172S rolls on fixed tricycle gear: two main wheels and a nosewheel. The brakes are on the main wheels, and each pedal brakes its own side, so you can steer with them.', 'phak-7-33', 'phak-7-34', 's7-sys')
    v.shot('TEACH', 'Gear and brakes', '3D: the left main wheel and its brake; the left toe brake is pressed and the brake line fills',
           'sys', sy(lesson=('controls', 5),
                     acts=[hl(c('a4', 'fixed tricycle gear', -0.3), 'g', ['Main_Wheel_L', 'Main_Tire_L', 'Main_Gear_Leg_L'], color=HLC, pulse=False, opacity=0.3),
                           label(c('a4', 'fixed tricycle gear', -0.3), 'g', 'Fixed gear: left main wheel', 'Main_Tire_L', color=HLC),
                           hl(c('a4', 'The brakes are on the main wheels', -0.3), 'd', WHEEL, color=MAG), label(c('a4', 'The brakes are on the main wheels', -0.3), 'd', 'Disc brake', 'Brake_Disc_L', color=MAG, side='down'),
                           sw(c('a4', 'each pedal brakes', -0.3), brakeL=1)],
                     chip=[(0.5, '@end', 'Gear and brakes')]),
           [a4], sfx=WIND)

    a5 = v.line('a5', 'The cabin heat is outside air warmed around the exhaust muffler. If the muffler cracks, carbon monoxide can ride in with it, and you cannot see or smell it. A headache or drowsiness with the heater on is your warning.', 'phak-7-18', 'aim-8-1-4')
    v.shot('TEACH', 'Cabin heat', '3D: under the engine, cabin heat on: outside air warms round the muffler; then the muffler cracks and grey exhaust joins the warm air',
           'sys', sy(lesson=('heat', 3),
                     acts=[sw(c('a5', 'The cabin heat', -0.3), cabinHt=1), hl(c('a5', 'around the exhaust muffler', -0.4), 'm', HEAT, pulse=False),
                           label(c('a5', 'around the exhaust muffler', -0.4), 'm', 'Muffler and heater shroud', 'Muffler_Heat_Shroud', color=MAG, side='down'),
                           run(c('a5', 'If the muffler cracks', -0.2), 'crack'),
                           label(c('a5', 'carbon monoxide', -0.3), 'm', 'Crack: exhaust in the cabin air', 'Muffler_Heat_Shroud', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Cabin heat, and carbon monoxide')]),
           [a5], sfx=CRUISE)

    a6 = v.line('a6', 'And the handbook, the POH or AFM, holds this airplane\'s limits, checklists and systems. The rules require it on board, and you must follow its limitations, markings and placards.', 'phak-9-2', 'cfr-91-9')
    v.shot('TEACH', 'The handbook', '3D from the seat: the operating limitations placard on the panel',
           'sys', sy(setup='cold', view='rightpanel',
                     acts=[view(c('a6', 'The rules require it', -0.8), 'placard'),
                           hl(c('a6', 'The rules require it', -0.3), 'p', ['Placard_Operating_Limitations']),
                           label(c('a6', 'markings and placards', -0.6), 'p', 'A placard: limits in the cockpit', 'Placard_Operating_Limitations', color=MAG)],
                     chip=[(0.5, '@end', 'The POH/AFM: limits you must follow')]),
           [a6], sfx=WIND)

    a7 = v.line('a7', 'The ACS lists every one of these: secondary flight controls, landing gear, hydraulics, the cabin environment and carbon monoxide. In this module: the words, how each works, the checks, and the mistakes to avoid.', 'acs-ig', 'acs-ih')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about these systems',
           'board', syboard('Private Pilot ACS', 'Controls, heat and the handbook on the checkride', [
               item(c('a7', 'secondary flight controls', -0.3), 'Flaps and trim', 'Secondary flight controls (PA.I.G.K1b)'),
               item(c('a7', 'landing gear', -0.3), 'Gear and brakes', 'Landing gear, hydraulic (PA.I.G.K1d, K1e)'),
               item(c('a7', 'the cabin environment', -0.3), 'Cabin heat', 'Environmental (PA.I.G.K1i)'),
               item(c('a7', 'and carbon monoxide', -0.3), 'Carbon monoxide', 'Human factors (PA.I.H.K1f)', tone='amber'),
               item(c('a7', 'In this module', -0.2), 'This module', 'Words, how it works, checks, mistakes', tone='no')], cols=3),
           [a7])
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = SYVideo(F + '/v2', 'sy-5-v2', 5, 2, 'Key terms', 'The words for controls, heat and the handbook', music=1, poster=40.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'Primary flight controls, the ailerons, elevator and rudder, move the airplane about its three axes. Secondary flight controls include the flaps and the trim. In small airplanes, cables, rods and pulleys connect them.', 'phak-6-2', 'phak-6-8')
    v.shot('TEACH', 'Primary and secondary', 'Board: the primary and secondary flight controls',
           'board', syboard('Flight controls', 'Primary and secondary', [
               item(c('b1', 'the ailerons', -0.2), 'Ailerons', 'Primary: roll'),
               item(c('b1', 'elevator', -0.2), 'Elevator', 'Primary: pitch'),
               item(c('b1', 'and rudder', -0.2), 'Rudder', 'Primary: yaw'),
               item(c('b1', 'Secondary flight controls', -0.3), 'Flaps', 'Secondary', tone='amber'),
               item(c('b1', 'and the trim', -0.3), 'Trim', 'Secondary', tone='amber')], cols=3),
           [b1])

    b2 = v.line('b2', 'Flaps are hinged surfaces on the trailing edge of the wing. Their lever has stops at {10|ten}, {20|twenty} degrees and FULL, and a pointer beside it shows where the flaps really are.', 'phak-6-8', 's7-sys')
    v.shot('TEACH', 'Flap lever and pointer', '3D: the flap from behind the wing; then, from the seat, the flap lever and its position pointer',
           'sys', sy(lesson=('controls', 2),
                     acts=[hl(c('b2', 'Flaps are hinged', -0.3), 'f', FLAPS), flaps_to(c('b2', 'Flaps are hinged', 0.2), 10),
                           view(c('b2', 'Their lever', -0.6), 'flapClose', instant=True), nopip(c('b2', 'Their lever', -0.6)),
                           hl(c('b2', 'Their lever', -0.3), 'l', ['Flap_Selector_Lever']),
                           label(c('b2', '{20|twenty} degrees and FULL', -0.3), 'l', 'Flap lever: stops at 10°, 20°, FULL', 'Flap_Selector_Lever', color=MAG),
                           hl(c('b2', 'and a pointer', -0.3), 'p', ['Flap_Position_Pointer'], color=HLC),
                           label(c('b2', 'and a pointer', -0.3), 'p', 'Pointer: where the flaps are', 'Flap_Position_Pointer', color=HLC, side='left')],
                     num=[(c('b2', '{20|twenty} degrees and FULL', -0.3), '@end', '10°, 20°')],
                     chip=[(0.5, '@end', 'Flaps: lever and pointer')]),
           [b2], sfx=WIND)

    b3 = v.line('b3', 'On the airspeed indicator, the white arc is the flap operating range. Its top is the maximum speed with the flaps extended. Approaches and landings are usually flown at speeds within it.', 'phak-8-9')
    v.shot('TEACH', 'White arc', '3D from the seat: the airspeed indicator, its white arc marked',
           'sys', sy(setup='cold', view='asiPip',
                     acts=[hl(c('b3', 'the white arc', -0.4), 'a', ['Airspeed_Indicator'], pulse=False, opacity=0.25)],
                     chip=[(0.5, c('b3', 'Its top', -0.3), 'White arc: the flap range'), (c('b3', 'Its top', -0.3), '@end', 'Top of the white arc: maximum flap speed')]),
           [b3], sfx=WIND)

    b4 = v.line('b4', 'A trim tab is a small hinged surface on the trailing edge of the elevator. In this 172S, a wheel between the seats moves it through cables.', 'phak-6-10', 's7-sys')
    v.shot('TEACH', 'Trim tab and wheel', '3D: the trim tab on the elevator; then, from the seat, the trim wheel between the seats',
           'sys', sy(setup='cold', view='tail',
                     acts=[hl(c('b4', 'A trim tab', -0.3), 't', ['Elevator_Trim_Tab']), label(c('b4', 'A trim tab', -0.3), 't', 'Trim tab', 'Elevator_Trim_Tab', color=MAG),
                           view(c('b4', 'a wheel between the seats', -0.7), 'floor', instant=True), unlabel(c('b4', 'a wheel between the seats', -0.7), 't'),
                           hl(c('b4', 'a wheel between the seats', -0.3), 'w', ['Elevator_Trim_Wheel']), label(c('b4', 'a wheel between the seats', -0.3), 'w', 'Elevator trim wheel', 'Elevator_Trim_Wheel', color=MAG)],
                     slide=[move(c('b4', 'small hinged surface', 0.0), 'trim', -0.7, 2.5), move(c('b4', 'moves it through cables', -0.5), 'trim', 0.3, 2.5)],
                     chip=[(0.5, '@end', 'Trim tab and trim wheel')]),
           [b4], sfx=WIND)

    b5 = v.line('b5', 'Landing gear is fixed or retractable; this 172S\'s is fixed, and the nosewheel steers with the rudder pedals. The toe brakes, on top of the rudder pedals, are hydraulic: pressing one harder than the other is differential braking. The parking brake holds them on.', 'phak-7-33', 'phak-7-34', 's7-sys')
    v.shot('TEACH', 'Gear and toe brakes', '3D from the seat: the rudder pedals and their brake master cylinders',
           'sys', sy(setup='cold', view='pedals',
                     acts=[hl(c('b5', 'The toe brakes', -0.3), 'b', PEDALS), label(c('b5', 'The toe brakes', -0.3), 'b', 'Toe brakes and master cylinders', 'Brake_Master_Cylinder_L', color=MAG),
                           label(c('b5', 'differential braking', -0.5), 'b', 'One side harder: differential braking', 'Brake_Master_Cylinder_L', color=MAG)],
                     chip=[(0.5, c('b5', 'The toe brakes', -0.3), 'Fixed landing gear'), (c('b5', 'The toe brakes', -0.3), '@end', 'Toe brakes: hydraulic')]),
           [b5], sfx=WIND)

    b6 = v.line('b6', 'The muffler quiets the exhaust. The heater shroud, a jacket around it, warms outside air for the cabin. And carbon monoxide is a gas in the exhaust with no color, smell or taste.', 'phak-7-18', 'aim-8-1-4')
    v.shot('TEACH', 'Muffler and shroud', '3D: under the engine, the muffler and its heater shroud',
           'sys', sy(lesson=('heat', 1),
                     acts=[hl(c('b6', 'The muffler', -0.3), 'm', ['Muffler'], color=MAG), label(c('b6', 'The muffler', -0.3), 'm', 'Muffler (exhaust)', 'Muffler', color=MAG, side='down'),
                           hl(c('b6', 'The heater shroud', -0.3), 's', ['Muffler_Heat_Shroud'], color=HLC), label(c('b6', 'The heater shroud', -0.3), 's', 'Heater shroud', 'Muffler_Heat_Shroud', color=HLC),
                           label(c('b6', 'And carbon monoxide', -0.3), 'm', 'Exhaust: carbon monoxide', 'Muffler', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Muffler, shroud, carbon monoxide')]),
           [b6], sfx=CRUISE)

    b7 = v.line('b7', 'The AFM is the FAA-approved Airplane Flight Manual. The POH, the Pilot\'s Operating Handbook, holds that approved material for most light airplanes. Each belongs to one airplane, named on its title page by serial number and registration. Placards are signs in the cockpit that state limitations.', 'phak-9-2', 'phak-9-4')
    v.shot('TEACH', 'The documents', 'Board: AFM, POH, title page and placards',
           'board', syboard('The handbook', 'AFM, POH and placards', [
               item(c('b7', 'The AFM', -0.2), 'AFM', 'Airplane Flight Manual: FAA approved'),
               item(c('b7', 'The POH', -0.2), 'POH', 'Pilot\'s Operating Handbook: holds the approved AFM material'),
               item(c('b7', 'Each belongs to one airplane', -0.3), 'Title page', 'Serial number and registration of one airplane', tone='amber'),
               item(c('b7', 'Placards', -0.2), 'Placards', 'Limitations, posted in the cockpit')], cols=2),
           [b7])

    b8 = v.line('b8', 'Next: how the flaps, trim, brakes and heat work.')
    v.shot('SCENE', 'Next', '3D: the 172S from behind the left wing, flaps going down',
           'sys', sy(setup='cold', set={'bat': 1}, view='flaps', acts=[flaps_to(0.2, 10)],
                     cam=[ck(0, yaw=4, pitch=0), ck('@end', yaw=-3, pitch=2)]),
           [b8], sfx=WIND)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = SYVideo(F + '/v3', 'sy-5-v3', 5, 3, 'How it works', 'How the flaps, trim, brakes and heat work', music=2, poster=60.0, verify=[VERIFY_POH])
    c = v.cue
    c1 = v.line('c1', 'Move the flap lever, and it tells an electric motor where to drive the flaps. The motor runs until the flaps match the lever, then stops, and the pointer beside the lever follows the flaps themselves.', 's7-sys')
    v.shot('TEACH', 'Lever, motor, flaps', '3D: the left flap from behind; the lever goes to 10 degrees, the wire to the motor lights, the flap follows; inset: the lever and pointer',
           'sys', sy(lesson=('controls', 2),
                     acts=[flaps_to(c('c1', 'Move the flap lever', 0.0), 10), hl(c('c1', 'an electric motor', -0.3), 'mo', ['Flap_Motor'], color=HLC, xray=True),
                           label(c('c1', 'an electric motor', -0.3), 'mo', 'Flap motor', 'Flap_Motor', color=HLC),
                           hl(c('c1', 'The motor runs', -0.3), 'f', FLAPS)],
                     chip=[(0.5, '@end', 'Lever, then motor, then flaps')]),
           [c1], sfx=WIND)

    c2 = v.line('c2', 'Now switch the master off, and move the lever again. Nothing moves: the lever only asks. With no electrical power, a popped FLAP circuit breaker, or a failed motor, the flaps stay where they are.', 's7-sys', 'acs-ixc')
    v.shot('TEACH', 'No power, no flaps', '3D: the flaps at 10 degrees; the master goes off and the lever goes to 20, the flaps stay',
           'sys', sy(lesson=('controls', 3),
                     acts=[sw(c('c2', 'Now switch the master off', 0.0), bat=0), flaps_to(c('c2', 'and move the lever again', 0.0), 20),
                           hl(c('c2', 'Nothing moves', -0.3), 'f', FLAPS, color=MAG), label(c('c2', 'Nothing moves', -0.3), 'f', 'Flaps stay put', 'Flap_L', color=MAG),
                           label(c('c2', 'a popped FLAP', -0.3), 'f', 'No power, FLAP breaker, or motor', 'Flap_L', color=MAG)],
                     chip=[(0.5, '@end', 'No electrical power: no flaps')]),
           [c2], sfx=WIND)

    c3 = v.line('c3', 'The trim needs no electricity: its wheel moves the tab through cables. Roll it nose down, and the tab goes up. The air pushes the elevator\'s trailing edge down, the tail rises, and the nose goes down.', 'phak-6-10', 's7-sys')
    v.shot('TEACH', 'How trim works', '3D: the tail; the trim is rolled nose down and the tab rises',
           'sys', sy(setup='cold', view='tail',
                     acts=[hl(c('c3', 'moves the tab', -0.3), 't', ['Elevator_Trim_Tab']), label(c('c3', 'moves the tab', -0.3), 't', 'Trim tab', 'Elevator_Trim_Tab', color=MAG),
                           label(c('c3', 'Roll it nose down', -0.2), 't', 'Nose-down trim: tab up', 'Elevator_Trim_Tab', color=MAG),
                           label(c('c3', 'The air pushes', -0.3), 't', 'Air pushes the elevator down', 'Elevator_Trim_Tab', color=MAG)],
                     slide=[move(c('c3', 'Roll it nose down', -0.2), 'trim', -1.0, 2.5)],
                     chip=[(0.5, '@end', 'Trim: cables, no electricity')], cam=[ck(0, yaw=-3, zoom=1.0), ck('@end', yaw=3, zoom=0.8)]),
           [c3], sfx=WIND)

    c4 = v.line('c4', 'The brakes need no electricity either. Press the left toe brake, and its master cylinder pushes fluid down a line to the left main wheel\'s disc brake. Only that wheel slows, so the airplane turns left. The parking brake handle holds the brakes on when you park.', 'phak-7-34', 's7-sys')
    v.shot('TEACH', 'Hydraulic brakes', '3D: the left main wheel; the left toe brake is pressed and its line fills to the disc',
           'sys', sy(lesson=('controls', 5),
                     acts=[sw(c('c4', 'Press the left toe brake', 0.2), brakeL=1),
                           hl(c('c4', 'disc brake', -0.3), 'd', WHEEL, color=MAG), label(c('c4', 'its master cylinder', -0.3), 'b', 'Fluid from the left pedal', 'Brake_Disc_L', color=MAG, side='down'),
                           label(c('c4', 'Only that wheel slows', -0.3), 'b', 'Left wheel only: turns left', 'Brake_Disc_L', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Brakes: hydraulic, one side each')]),
           [c4], sfx=WIND)

    c5 = v.line('c5', 'Pull the CABIN HT knob, and a valve on the firewall opens. Outside air passes through the shroud around the hot muffler, never touching the exhaust, and flows into the cabin. The exhaust goes out the tailpipe. The CABIN AIR knob lets in fresh air.', 'phak-7-18', 's7-sys')
    v.shot('TEACH', 'Cabin heat', '3D: inset the CABIN HT knob; under the engine, the exhaust (grey), outside air (blue) through the shroud and, once the knob is out, warm air (orange) to the cabin',
           'sys', sy(lesson=('heat', 2),
                     acts=[sw(c('c5', 'Pull the CABIN HT knob', 0.3), cabinHt=1),
                           hl(c('c5', 'a valve on the firewall', -0.3), 'v', ['Cabin_Heat_Valve'], color=HLC), label(c('c5', 'a valve on the firewall', -0.3), 'v', 'Cabin heat valve', 'Cabin_Heat_Valve', color=HLC),
                           hl(c('c5', 'through the shroud', -0.3), 's', ['Muffler_Heat_Shroud'], color=MAG, pulse=False),
                           label(c('c5', 'through the shroud', -0.3), 's', 'Heater shroud', 'Muffler_Heat_Shroud', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Heat: air warmed round the muffler')]),
           [c5], sfx=CRUISE)

    c6 = v.line('c6', 'If the muffler cracks inside the shroud, exhaust leaks into that warm air and carries carbon monoxide into the cabin. That is why the exhaust system must be free of cracks.', 'phak-7-18')
    v.shot('TEACH', 'A cracked muffler', '3D: the muffler cracks; grey exhaust joins the warm air to the cabin',
           'sys', sy(lesson=('heat', 3),
                     acts=[run(c('c6', 'If the muffler cracks', 0.0), 'crack'),
                           label(c('c6', 'exhaust leaks', -0.3), 'c', 'Exhaust in the cabin air', 'Muffler_Heat_Shroud', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'A crack lets in carbon monoxide')]),
           [c6], sfx=CRUISE)

    c7 = v.line('c7', 'So: the flaps need electricity; the trim and brakes do not. Next: the checks, from the cabin to the run-up.')
    v.shot('TEACH', 'Three ways to move', 'Board: what moves each system',
           'board', syboard('How it works', 'What moves each one', [
               item(c('c7', 'the flaps need electricity', -0.4), 'Flaps', 'Electric motor: needs power', tone='amber'),
               item(c('c7', 'the trim', -0.2), 'Trim', 'Cables: no electricity'),
               item(c('c7', 'and brakes do not', -0.3), 'Brakes', 'Hydraulic: no electricity'),
               item(c('c7', 'Next', -0.2), 'Next', 'The checks')], cols=2),
           [c7])
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = SYVideo(F + '/v4', 'sy-5-v4', 5, 4, 'Watch it done', 'Checking flaps, brakes, heat and the book', music=0, poster=50.0, verify=[VERIFY_POH])
    c = v.cue
    d1 = v.line('d1', 'Before you fly, make sure the airplane\'s own POH or AFM is on board; the rules require it. Its title page should carry this airplane\'s serial number and registration. Check the placards are in place too. And use its checklists every time: they keep you from missing a step.', 'cfr-91-9', 'phak-9-2')
    v.shot('TEACH', 'The book on board', '3D from the seat: the panel; then the operating limitations placard',
           'sys', sy(setup='cold', view='panel',
                     acts=[view(c('d1', 'Check the placards', -0.8), 'placard'),
                           hl(c('d1', 'Check the placards', -0.2), 'p', ['Placard_Operating_Limitations']),
                           label(c('d1', 'Check the placards', -0.2), 'p', 'Operating limitations placard', 'Placard_Operating_Limitations', color=MAG)],
                     chip=[(0.5, c('d1', 'Check the placards', -0.8), 'The airplane\'s own POH or AFM, on board'), (c('d1', 'Check the placards', -0.8), '@end', 'Placards in place')],
                     cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'In the cabin, with the master on, this 172S\'s checklist has you extend the flaps. They are electric, so the master must be on. Watch them go down, both sides together, and check the pointer agrees.', 'im-4-7')
    v.shot('TEACH', 'Extend the flaps', '3D: the flaps from behind the wing go down; inset: the lever and pointer',
           'sys', sy(lesson=('controls', 2),
                     acts=[flaps_to(c('d2', 'extend the flaps', -0.2), 30), hl(c('d2', 'Watch them go down', -0.3), 'f', FLAPS),
                           label(c('d2', 'both sides together', -0.3), 'f', 'Both flaps, together', 'Flap_L', color=MAG)],
                     chip=[(0.5, '@end', 'Cabin preflight: flaps extend')]),
           [d2], sfx=WIND)

    d3 = v.line('d3', 'As soon as the airplane starts to move, test the brakes. Reduce power, and press one side, then the other. If braking is not right, shut the engine down. Steer with the rudder pedals, and use differential braking to help.', 'afh-2-19')
    v.shot('TEACH', 'Test the brakes', '3D: the left main wheel; the left toe brake is pressed, then released',
           'sys', sy(lesson=('controls', 5),
                     acts=[sw(c('d3', 'press one side', -0.2), brakeL=1), sw(c('d3', 'then the other', -0.2), brakeL=0),
                           label(c('d3', 'press one side', -0.2), 'b', 'One side...', 'Brake_Disc_L', color=MAG, side='down'),
                           label(c('d3', 'then the other', -0.2), 'b', '...then the other', 'Brake_Disc_L', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Taxi: test the brakes at once')]),
           [d3], sfx=TAXI)

    d4 = v.line('d4', 'At the run-up, set the parking brake, but look outside too: it can slip. Split your attention: one item inside, then a look outside. Check the flight controls through their full range, and set the trim for takeoff.', 'afh-2-21')
    v.shot('TEACH', 'Run-up', '3D from the seat: the parking brake handle; then the trim wheel set for takeoff',
           'sys', sy(setup='runup', view='lowcenter',
                     acts=[hl(c('d4', 'set the parking brake', -0.3), 'pb', ['Parking_Brake_Handle']), label(c('d4', 'set the parking brake', -0.3), 'pb', 'Parking brake', 'Parking_Brake_Handle', color=MAG, side='down'),
                           view(c('d4', 'set the trim for takeoff', -0.9), 'floor', instant=True), unlabel(c('d4', 'set the trim for takeoff', -0.9), 'pb'),
                           hl(c('d4', 'set the trim for takeoff', -0.4), 'w', ['Elevator_Trim_Wheel']), label(c('d4', 'set the trim for takeoff', -0.4), 'w', 'Trim: set for takeoff', 'Elevator_Trim_Wheel', color=MAG)],
                     chip=[(0.5, '@end', 'Run-up: brake, controls, trim')]),
           [d4], sfx=CABIN)

    d5 = v.line('d5', 'In flight with the heat on, a headache, drowsiness, dizziness or an exhaust smell means suspect carbon monoxide. Shut off the heater and open the air vents at once, and get medical help if the symptoms are severe or last after landing.', 'aim-8-1-4', 'acs-ih')
    v.shot('TEACH', 'Suspect carbon monoxide', '3D from the seat in cruise: the CABIN HT knob goes in, the CABIN AIR knob comes out',
           'sys', sy(setup='cruise', set={'cabinHt': 1}, view='knobs',
                     acts=[hl(c('d5', 'Shut off the heater', -0.3), 'h', ['Added_Cabin_Heat_Knob'], color=MAG), sw(c('d5', 'Shut off the heater', 0.2), cabinHt=0),
                           label(c('d5', 'Shut off the heater', -0.3), 'h', 'CABIN HT: in (off)', 'Added_Cabin_Heat_Knob', color=MAG),
                           hl(c('d5', 'and open the air vents', -0.3), 'a', ['Added_Cabin_Air_Knob'], color=HLC), sw(c('d5', 'and open the air vents', 0.2), cabinAir=1),
                           label(c('d5', 'and open the air vents', -0.3), 'a', 'CABIN AIR: out (open)', 'Added_Cabin_Air_Knob', color=HLC, side='down')],
                     chip=[(0.5, c('d5', 'Shut off the heater', -0.3), 'Headache with the heat on? Suspect CO'), (c('d5', 'Shut off the heater', -0.3), '@end', 'Heater off, vents open')]),
           [d5], sfx=CABIN)

    d6 = v.line('d6', 'In this 172S\'s engine fire checklist, cabin heat and air go off too, except the overhead vents.', 'im-3-8', 'acs-ixc')
    d7 = v.line('d7', 'Limitations show up three ways: in Section {2|two} of the handbook, as markings on the instruments, and on placards. The oil pressure green arc, for example, is {50|fifty} to {90|ninety} PSI, in the book and on the gauge.', 'phak-9-4', 'im-2-6')
    v.shot('TEACH', 'Fire, and a lookup', '3D from the seat: both knobs in; then the oil pressure gauge and its green arc',
           'sys', sy(setup='cruise', view='knobs',
                     acts=[hl(c('d6', 'cabin heat and air go off', -0.3), 'k', ['Added_Cabin_Heat_Knob', 'Added_Cabin_Air_Knob'], color=MAG),
                           label(c('d6', 'cabin heat and air go off', -0.3), 'k', 'Engine fire: heat and air OFF', 'Added_Cabin_Heat_Knob', color=MAG),
                           view(c('d7', 'The oil pressure green arc', -0.8), 'engcol', instant=True), unlabel(c('d7', 'The oil pressure green arc', -0.8), 'k'), unhl(c('d7', 'The oil pressure green arc', -0.8), 'k'),
                           hl(c('d7', 'The oil pressure green arc', -0.3), 'g', [OILG], color=GRN, pulse=False, opacity=0.25),
                           label(c('d7', '{90|ninety} PSI', -0.3), 'g', 'Green arc: 50 to 90 PSI', OILG, color=GRN, side='right')],
                     num=[(c('d7', '{90|ninety} PSI', -0.3), '@end', '50 to 90')],
                     chip=[(0.5, c('d7', 'Limitations show up', -0.3), 'Engine fire: cabin heat and air off'), (c('d7', 'Limitations show up', -0.3), '@end', 'Limits: Section 2 of the handbook')]),
           [d6, d7], sfx=CABIN)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = SYVideo(F + '/v5', 'sy-5-v5', 5, 5, 'Mistakes and recap', 'Five mistakes, and the section in review', music=1, poster=15.0, verify=[VERIFY_POH])
    c = v.cue
    e1 = v.line('e1', 'Mistake one: trusting the flap lever. It shows what you asked for, not what the flaps did. Check the pointer, or look at the flap. If they did not move, check the master and the FLAP breaker.', 's7-sys', 'acs-ixc')
    v.shot('TEACH', 'Lever, not flaps', '3D from the seat: the lever at 20 degrees, the pointer still at 10',
           'sys', sy(lesson=('controls', 4),
                     acts=[hl(c('e1', 'trusting the flap lever', -0.3), 'l', ['Flap_Selector_Lever'], color=MAG), label(c('e1', 'trusting the flap lever', -0.3), 'l', 'The lever: what you asked for', 'Flap_Selector_Lever', color=MAG),
                           hl(c('e1', 'Check the pointer', -0.3), 'p', ['Flap_Position_Pointer'], color=HLC), label(c('e1', 'Check the pointer', -0.3), 'p', 'The pointer: what the flaps did', 'Flap_Position_Pointer', color=HLC, side='left')],
                     chip=[(0.5, '@end', 'Mistake 1: trusting the lever')]),
           [e1], sfx=WIND)

    e2 = v.line('e2', 'Mistake two: lowering the flaps too fast. The top of the white arc is the maximum flap speed, a limitation you must follow. Check the airspeed before you move the lever.', 'phak-8-9', 'cfr-91-9')
    e3 = v.line('e3', 'Mistake three: holding pressure on the yoke instead of trimming. If you keep pulling back, you need nose-up trim. Trim it off, and the airplane holds its pitch for you.', 'phak-6-10')
    v.shot('TEACH', 'Flap speed, and trim', '3D from the seat: the airspeed indicator; then the tail, the trim tab moving to nose-up',
           'sys', sy(setup='cold', view='asiPip',
                     acts=[hl(c('e2', 'The top of the white arc', -0.4), 'a', ['Airspeed_Indicator'], pulse=False, opacity=0.25),
                           view(c('e3', 'Mistake three', -0.6), 'tail', instant=True), unhl(c('e3', 'Mistake three', -0.6), 'a'),
                           hl(c('e3', 'you need nose-up trim', -0.3), 't', ['Elevator_Trim_Tab']), label(c('e3', 'you need nose-up trim', -0.3), 't', 'Nose-up trim: tab down', 'Elevator_Trim_Tab', color=MAG)],
                     slide=[move(c('e3', 'Trim it off', -0.3), 'trim', 1.0, 2.5)],
                     chip=[(0.5, c('e3', 'Mistake three', -0.6), 'Mistake 2: flaps above the white arc'), (c('e3', 'Mistake three', -0.6), '@end', 'Mistake 3: holding pressure, not trimming')]),
           [e2, e3], sfx=WIND)

    e4 = v.line('e4', 'Mistake four: shrugging off a headache with the heater on. Carbon monoxide has no color or smell; an exhaust odor, a headache, drowsiness or dizziness are your clues. Heater off, vents open, at once.', 'aim-8-1-4')
    v.shot('TEACH', 'Carbon monoxide', '3D: under the engine, the cracked muffler sending exhaust into the warm air',
           'sys', sy(lesson=('heat', 3), cond={'crack': True},
                     acts=[label(c('e4', 'Carbon monoxide has no color', -0.3), 'c', 'Exhaust in the cabin air', 'Muffler_Heat_Shroud', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Mistake 4: ignoring the symptoms')]),
           [e4], sfx=CRUISE)

    e5 = v.line('e5', 'Mistake five: flying by the wrong book. An information manual, like the one this site uses, is for study only. Use the POH or AFM for the airplane you fly, with its own supplements, in Section {9|nine}.', 'phak-9-2', 'phak-9-5')
    v.shot('TEACH', 'The right book', 'Board: an information manual against the airplane\'s own POH/AFM',
           'board', syboard('The handbook', 'Which book?', [
               item(c('e5', 'An information manual', -0.3), 'Information manual', 'General study only: not for one airplane', tone='no'),
               item(c('e5', 'Use the POH or AFM', -0.3), 'This airplane\'s POH/AFM', 'Its serial number and registration'),
               item(c('e5', 'in Section {9|nine}', -0.3), 'Section 9', 'Supplements: the equipment installed', tone='amber')], cols=3),
           [e5])

    e6 = v.line('e6', 'That completes the section. The engine needs fuel, air and spark; two magnetos fire it, with no help from the battery. Check fuel by sight, sample every drain, and keep the oil above its minimum. Electricity runs the flaps, lights, radios and turn coordinator, but not the engine. Pitot and static pressure feed three instruments; vacuum spins two gyros. And the handbook for your airplane has the final word.')
    e7 = v.line('e7', 'Now open the lessons, and work each system yourself: the page lets you break things safely.')
    v.shot('TEACH', 'Section recap', 'Board: the whole section in five cards',
           'board', syboard('Recap', 'Aircraft systems and manuals', [
               item(c('e6', 'The engine needs fuel', -0.3), 'Engine', 'Fuel, air, spark; magnetos fire it'),
               item(c('e6', 'Check fuel by sight', -0.3), 'Fuel and oil', 'Look in the tanks, sample every drain, oil above minimum'),
               item(c('e6', 'Electricity runs the flaps', -0.3), 'Electrical', 'Flaps, lights, radios, turn coordinator; not the engine'),
               item(c('e6', 'Pitot and static pressure', -0.3), 'Instruments', 'Pitot-static: three. Vacuum: two gyros'),
               item(c('e6', 'And the handbook', -0.3), 'Handbook', 'Your airplane\'s POH/AFM: the final word', tone='amber'),
               item(c('e7', 'Now open the lessons', -0.2), 'Next', 'Work each system in the lessons', tone='no')], cols=3),
           [e6, e7])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
