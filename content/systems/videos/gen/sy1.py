"""Section 4 (Aircraft Systems and Manuals) videos, module 1: the engine, the propeller and the ignition (5 videos).
Writes content/systems/videos/01-engine/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C chapter 7 (p. 7-2 to 7-20); ACS 6C
Tasks I.G, II.C and II.F; 172S Information Manual pages for the airplane-specific numbers (VERIFY). Pictures: the Section 4
page's own 172S model and simulation (lessons engine and start), recorded in its recording mode."""
import sys
from sy import *

F = '01-engine'
CYL = ['Cylinder_1', 'Cylinder_2', 'Cylinder_3', 'Cylinder_4']
PLUGS = ['Spark_Plug_1_Top', 'Spark_Plug_2_Top', 'Spark_Plug_3_Top', 'Spark_Plug_4_Top', 'Spark_Plug_1_Bottom', 'Spark_Plug_2_Bottom', 'Spark_Plug_3_Bottom', 'Spark_Plug_4_Bottom']
LEADS = ['Ignition_Lead_%d_%s' % (i, s) for i in range(1, 5) for s in ('Top', 'Bottom')]
MAG = '#A8236E'    # the lessons' label colour for the part a step is about
HLC = '#00A6D6'


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = SYVideo(F + '/v1', 'sy-1-v1', 1, 1, 'Why it matters', 'One engine, and you need to know it', music=0, poster=24.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'This is the engine of a Cessna 172S, and the whole flight depends on it. It turns the propeller, and it also drives the alternator that makes the airplane\'s electricity.', 'phak-7-2', 'phak-7-30')
    v.shot('SCENE', 'One engine', '3D: the 172S idling on the ramp, the propeller turning; the camera drifts round the nose',
           'sys', sy(setup='idle', view='hero', cam=[ck(0, yaw=-6, pitch=0), ck('@end', yaw=10, pitch=2)],
                     chip=[(0.6, '@end', 'The engine, propeller and ignition')]), [a1], sfx=CRUISE)

    a2 = v.line('a2', 'Under the top cowling are four cylinders, two on each side, lying flat. It is a horizontally opposed, air-cooled engine, the most common kind in small airplanes. This one is also fuel injected.', 'phak-7-2', 'im-1-4')
    a3 = v.line('a3', 'In each cylinder, burning fuel and air pushes a piston. The pistons turn the crankshaft, and the propeller is bolted to it.', 'phak-7-3')
    v.shot('TEACH', 'Under the cowling', '3D: the top cowling lifts off the running engine; the four cylinders light up, then the crankcase and the propeller',
           'sys', sy(setup='idle', view='engine', acts=[sw(0.4, cowl=1),
                                                       hl(c('a2', 'four cylinders', -0.4), 'c', CYL), label(c('a2', 'four cylinders', -0.4), 'c', 'Cylinders', 'Cylinder_1', color=HLC, sub='two on each side'),
                                                       unhl(c('a3', 'The pistons turn', -0.2), 'c'), unlabel(c('a3', 'The pistons turn', -0.2), 'c'),
                                                       hl(c('a3', 'the crankshaft', -0.4), 'k', ['Crankcase']), label(c('a3', 'the crankshaft', -0.4), 'k', 'Crankshaft, inside the crankcase', 'Crankcase', color=HLC),
                                                       hl(c('a3', 'the propeller is bolted', -0.2), 'p', ['Propeller', 'Spinner']), label(c('a3', 'the propeller is bolted', -0.2), 'p', 'Propeller', 'Spinner', color=MAG)],
                     cam=[ck(0, yaw=-4), ck('@end', yaw=6, pitch=2)]),
           [a2, a3], sfx=CRUISE)

    a4 = v.line('a4', 'Pilots do not repair engines, so why learn how one works? Because the gauges only make sense when you know what they measure. A falling RPM, a rough-running engine, an oil pressure needle sliding down: each one points to a system, and to a checklist. On every flight, you are the one watching them.', 'acs-ig')
    v.shot('TEACH', 'Why a pilot needs it', '3D from the seat: the engine gauges, the tachometer and the oil gauge lit in turn',
           'sys', sy(setup='idle', set={'thr': 0.35}, view='panel',
                     acts=[hl(c('a4', 'A falling RPM', -0.3), 't', ['Tachometer']), label(c('a4', 'A falling RPM', -0.3), 't', 'Tachometer', 'Tachometer', color=HLC),
                           hl(c('a4', 'an oil pressure needle', -0.3), 'o', ['Oil_Temp_Pressure_Gauge']), label(c('a4', 'an oil pressure needle', -0.3), 'o', 'Oil temperature and pressure', 'Oil_Temp_Pressure_Gauge', color=HLC, side='right')],
                     cam=[ck(0, yaw=0), ck('@end', yaw=-3)]),
           [a4], sfx=CABIN)

    a5 = v.line('a5', 'On the practical test, the ACS asks you to explain the powerplant and propeller of the airplane you fly, to recognize abnormal indications and handle them, and, when you start the engine, to manage propeller safety.', 'acs-ig', 'acs-iic')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about the engine',
           'board', syboard('Private Pilot ACS', 'The engine on the checkride', [
               item(c('a5', 'explain the powerplant', -0.3), 'Powerplant and propeller', 'Explain how they work in your airplane (PA.I.G.K1c)'),
               item(c('a5', 'to recognize abnormal', -0.3), 'Abnormal indications', 'Recognize them and manage the failure (PA.I.G.K2, R1, R2)', tone='amber'),
               item(c('a5', 'to manage propeller safety', -0.4), 'Propeller safety', 'A risk you manage at every start (PA.II.C.R1)', tone='no')], cols=3),
           [a5])

    a6 = v.line('a6', 'And one fact surprises most students. The spark does not come from the battery. Two magnetos, turned by the engine, make their own electricity. So with the ignition on, a propeller can fire even when every other switch is off.', 'phak-7-15', 'phak-7-16')
    a7 = v.line('a7', 'That is why you treat every propeller as live.', 'phak-7-16')
    v.shot('TEACH', 'The spark', '3D: the stopped engine with its cowling off; the two magnetos at the back light up, then the propeller',
           'sys', sy(setup='cold', set={'cowl': 1}, view='mags',
                     acts=[hl(c('a6', 'Two magnetos', -0.3), 'm', ['Magneto_Left', 'Magneto_Right'], xray=True),
                           label(c('a6', 'Two magnetos', -0.3), 'ml', 'Left magneto', 'Magneto_Left', color=MAG, side='left'),
                           label(c('a6', 'Two magnetos', -0.1), 'mr', 'Right magneto', 'Magneto_Right', color=MAG, side='right'),
                           pip(c('a6', 'So with the ignition on', -0.3), 'propPip', 'Propeller: treat it as live')],
                     cam=[ck(0, yaw=-5), ck('@end', yaw=5)]),
           [a6, a7], sfx=WIND)

    a8 = v.line('a8', 'In this module: the key terms, how the engine works stroke by stroke, a real start and magneto check seen from the seat, and the mistakes that catch pilots out.')
    v.shot('SCENE', 'This module', '3D: the nose of the idling 172S, the propeller a blur',
           'sys', sy(setup='idle', view='nose', cam=[ck(0, yaw=8, pitch=0), ck('@end', yaw=-6, pitch=3)]), [a8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = SYVideo(F + '/v2', 'sy-1-v2', 1, 2, 'Key terms', 'The words for the engine and its spark', music=1, poster=40.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'A reciprocating engine works with pistons moving up and down inside cylinders, and a crankshaft that turns that motion into rotation.', 'phak-7-2', 'phak-7-3')
    b2 = v.line('b2', 'Each cylinder works in four strokes: intake, compression, power and exhaust. That is the four-stroke cycle.', 'phak-7-3')
    v.shot('TEACH', 'Cylinder and strokes', '3D: one cylinder lit on the stopped engine; the crankshaft turns two full turns while the card shows the four strokes',
           'sys', sy(lesson=('engine', 2), slide=[move(c('b1', 'and a crankshaft', -0.2), 'crank', 170, 3.0), move(c('b2', 'intake', -0.3), 'crank', 200, 0.8),
                                                   move(c('b2', 'compression', -0.3), 'crank', 380, 1.2), move(c('b2', 'power', -0.3), 'crank', 560, 1.0), move(c('b2', 'and exhaust', -0.3), 'crank', 715, 1.2)],
                     chip=[(0.5, '@end', 'Reciprocating engine')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [b1, b2], sfx=WIND)

    b3 = v.line('b3', 'The propeller is a rotating airfoil: each blade is a small wing that makes thrust. This one is fixed pitch: the blade angle is set by the maker and cannot be changed in flight.', 'phak-7-4', 'phak-7-5', 'im-1-4')
    v.shot('TEACH', 'Propeller', '3D: the stopped propeller from the side, the twist of the blade visible as the camera moves round',
           'sys', sy(setup='cold', view='nose', acts=[hl(c('b3', 'each blade', -0.3), 'p', ['Propeller'], pulse=False, opacity=0.35),
                                                    label(c('b3', 'This one is fixed pitch', -0.3), 'p', 'Fixed-pitch propeller', 'Propeller', color=MAG)],
                     chip=[(0.5, '@end', 'Propeller')], cam=[ck(0, yaw=-14, pitch=-2, zoom=0.8), ck('@end', yaw=12, pitch=4, zoom=0.75)]),
           [b3], sfx=WIND)

    b4 = v.line('b4', 'The throttle sets the engine speed, in {RPM|R P M}: revolutions per minute. With a fixed-pitch propeller, the tachometer is the power gauge. At a given altitude, more RPM means more power.', 'phak-7-5')
    v.shot('TEACH', 'Throttle and tachometer', '3D from the seat: the throttle goes in and the tachometer in the small picture rises',
           'sys', sy(lesson=('engine', 3), slide=[move(c('b4', 'the tachometer', -0.6), 'thr', 0.52, 3.0)],
                     acts=[hl(0.3, 't', ['Throttle']), label(0.3, 'th', 'Throttle', 'Throttle', color=MAG)],
                     chip=[(0.5, '@end', 'Throttle and tachometer')]),
           [b4], sfx=CABIN)

    b5 = v.line('b5', 'The mixture control sets how much fuel goes with that air. Full rich is all the way in. Pulling it out leans the mixture. All the way out is idle cutoff: the fuel stops, and so does the engine.', 'phak-7-9', 'phak-7-16')
    v.shot('TEACH', 'Mixture', '3D: under the engine, the mixture arm on the fuel control unit; the red knob in the small picture comes out',
           'sys', sy(lesson=('engine', 5), slide=[move(c('b5', 'Pulling it out', -0.2), 'mix', 0.7, 1.6), move(c('b5', 'All the way out', -0.2), 'mix', 0.0, 1.8)],
                     chip=[(0.5, '@end', 'Mixture')], cam=[ck(0, yaw=-3), ck('@end', yaw=3)]),
           [b5], sfx=CRUISE)

    b6 = v.line('b6', 'Engines get their fuel one of two ways. A carburetor mixes fuel and air before they reach the cylinders. Fuel injection meters the fuel into each cylinder\'s intake. This 172S is fuel injected, but many trainers have carburetors, so you need to know both.', 'phak-7-8', 'im-1-4')
    v.shot('TEACH', 'Carburetor or injection', 'Board: the two ways an engine gets its fuel',
           'board', syboard('Induction systems', 'Where fuel meets air', [
               item(c('b6', 'A carburetor', -0.3), 'Carburetor', 'Mixes fuel and air before they reach the cylinders'),
               item(c('b6', 'Fuel injection', -0.3), 'Fuel injection', 'Meters fuel in at each cylinder'),
               item(c('b6', 'This 172S is fuel injected', -0.3), 'This 172S', 'Fuel injected: no carburetor', tone='amber'),
               item(c('b6', 'but many trainers', -0.3), 'Many trainers', 'Carburetor: learn both', tone='amber')], cols=2),
           [b6])

    b7 = v.line('b7', 'A magneto is a generator turned by the engine that makes the spark on its own, with no help from the battery. Dual ignition means two magnetos, each firing one of the two spark plugs in every cylinder.', 'phak-7-15')
    v.shot('TEACH', 'Magnetos', '3D: the two magnetos at the back of the engine, then the spark plugs on every cylinder',
           'sys', sy(setup='cold', set={'cowl': 1}, view='mags',
                     acts=[hl(c('b7', 'A magneto', -0.3), 'm', ['Magneto_Left', 'Magneto_Right'], xray=True), label(c('b7', 'A magneto', -0.3), 'ml', 'Left magneto', 'Magneto_Left', color=MAG, side='left'),
                           label(c('b7', 'A magneto', -0.1), 'mr', 'Right magneto', 'Magneto_Right', color=MAG, side='right'),
                           view(c('b7', 'Dual ignition', -0.4), 'engine'), unlabel(c('b7', 'Dual ignition', -0.4), 'ml'), unlabel(c('b7', 'Dual ignition', -0.4), 'mr'),
                           hl(c('b7', 'two spark plugs', -0.3), 's', PLUGS), label(c('b7', 'two spark plugs', -0.3), 's', 'Spark plugs: two per cylinder', 'Spark_Plug_1_Top', color=HLC)],
                     chip=[(0.5, '@end', 'Magnetos and spark plugs')]),
           [b7], sfx=WIND)

    b8 = v.line('b8', 'The ignition switch has five positions: OFF, right, left, BOTH and START. START turns the starter. You fly on BOTH.', 'phak-7-15', 'phak-7-18s')
    v.shot('TEACH', 'Ignition switch', '3D close-up: the key turns through R, L and BOTH; the label names each position',
           'sys', sy(setup='cold', view='keyClose',
                     acts=[label(c('b8', 'OFF', -0.2), 'k', 'OFF', 'Ignition_Switch', color=MAG, side='right'),
                           sw(c('b8', 'right', -0.2), key=1), label(c('b8', 'right', -0.2), 'k', 'R: right magneto', 'Ignition_Switch', color=MAG, side='right'),
                           sw(c('b8', 'left', -0.2), key=2), label(c('b8', 'left', -0.2), 'k', 'L: left magneto', 'Ignition_Switch', color=MAG, side='right'),
                           sw(c('b8', 'BOTH', -0.2), key=3), label(c('b8', 'BOTH', -0.2), 'k', 'BOTH', 'Ignition_Switch', color=MAG, side='right'),
                           label(c('b8', 'START', -0.2), 'k', 'START: the starter (spring-loaded)', 'Ignition_Switch', color=MAG, side='right'),
                           label(c('b8', 'You fly on BOTH', -0.2), 'k', 'Fly on BOTH', 'Ignition_Switch', color=HLC, side='right')],
                     chip=[(0.5, '@end', 'Ignition switch')]),
           [b8])

    b9 = v.line('b9', 'Next: how these parts work together.')
    v.shot('SCENE', 'Next', '3D: the engine running with its cowling off, from above the nose',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engine', cam=[ck(0, yaw=6, pitch=0), ck('@end', yaw=-4, pitch=3)]), [b9], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = SYVideo(F + '/v3', 'sy-1-v3', 1, 3, 'How it works', 'From a spark to a turning propeller', music=2, poster=20.0, verify=[VERIFY_POH])
    c = v.cue
    c1 = v.line('c1', 'Follow one cylinder through its cycle. Intake: the piston moves down, the intake valve opens, and fuel and air are drawn in.', 'phak-7-3')
    c2 = v.line('c2', 'Compression: both valves close, and the piston moves up and squeezes the mixture.', 'phak-7-3')
    c3 = v.line('c3', 'Power: the spark plugs fire, and the burning mixture drives the piston down. It is the only stroke that does work.', 'phak-7-3')
    c4 = v.line('c4', 'Exhaust: the exhaust valve opens, and the piston pushes the burned gases out. Four strokes, two turns of the crankshaft, over and over in every cylinder.', 'phak-7-3')
    v.shot('TEACH', 'Four strokes', '3D: cylinder 1 lit on the stopped engine; the crankshaft is turned in step with the voice, the card showing each stroke',
           'sys', sy(lesson=('engine', 2), slide=[move(c('c1', 'Intake', -0.2), 'crank', 175, 4.0), move(c('c2', 'Compression', -0.2), 'crank', 355, 3.4),
                                                   move(c('c3', 'Power', -0.2), 'crank', 535, 3.4), move(c('c4', 'Exhaust', -0.2), 'crank', 715, 3.4)],
                     chip=[(c('c1', 'Intake', -0.2), c('c2', 'Compression', -0.2), 'Intake'), (c('c2', 'Compression', -0.2), c('c3', 'Power', -0.2), 'Compression'),
                           (c('c3', 'Power', -0.2), c('c4', 'Exhaust', -0.2), 'Power'), (c('c4', 'Exhaust', -0.2), '@end', 'Exhaust')],
                     cam=[ck(0, yaw=-4), ck('@end', yaw=4)]),
           [c1, c2, c3, c4], sfx=WIND)

    c5 = v.line('c5', 'The crankshaft turns the propeller. Its blades are twisted, steepest near the hub and flattest at the tip, so every part of the blade pulls about evenly.', 'phak-7-4')
    v.shot('TEACH', 'The propeller', '3D: the stopped propeller seen along its blade; the camera moves to show the twist',
           'sys', sy(setup='cold', view='nose', acts=[hl(c('c5', 'Its blades are twisted', -0.3), 'p', ['Propeller'], pulse=False, opacity=0.35),
                                                    label(c('c5', 'steepest near the hub', -0.3), 'h', 'Steepest pitch at the hub', 'Spinner', color=MAG, side='right')],
                     cam=[ck(0, yaw=-22, pitch=6, zoom=0.8), ck('@end', yaw=-8, pitch=-4, zoom=0.75)], chip=[(0.5, '@end', 'Propeller: a twisted airfoil')]),
           [c5], sfx=WIND)

    c6 = v.line('c6', 'Push the throttle in. More fuel and air reach the cylinders, each power stroke pushes harder, and the RPM rises. With this fixed-pitch propeller, the tachometer is your power gauge.', 'phak-7-5')
    v.shot('TEACH', 'Throttle and RPM', '3D from the seat: the throttle goes in; the tachometer in the small picture climbs from its faint idle copy',
           'sys', sy(lesson=('engine', 3), slide=[move(c('c6', 'Push the throttle in', 0.2), 'thr', 0.55, 3.2)],
                     acts=[ghost(0.2, 'Tachometer_Needle'), hl(0.3, 't', ['Throttle']), label(0.3, 'th', 'Throttle', 'Throttle', color=MAG)],
                     chip=[(0.5, '@end', 'Throttle: RPM is power')]),
           [c6], sfx=CABIN)

    c7 = v.line('c7', 'As you climb, the air thins but the fuel does not, so the mixture gets richer. Too rich, and the engine runs rough and fouls its plugs, so you lean it. In a descent, enrich it again, or it can get too lean and cause detonation.', 'phak-7-9')
    v.shot('TEACH', 'Mixture', '3D: the mixture arm on the fuel control unit; the red knob in the small picture comes out a little, then goes back in',
           'sys', sy(lesson=('engine', 5), slide=[move(c('c7', 'so you lean it', -0.2), 'mix', 0.72, 2.0), move(c('c7', 'In a descent, enrich', -0.2), 'mix', 1.0, 2.0)],
                     chip=[(0.5, '@end', 'Mixture: match the fuel to the air')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [c7], sfx=CRUISE)

    c8 = v.line('c8', 'The spark comes from the magnetos. Each one turns with the engine and makes a high voltage for the spark plugs. The left and right magnetos each fire one of the two plugs in every cylinder. If one fails, the other keeps the engine running, with a small loss of power.', 'phak-7-15')
    v.shot('TEACH', 'The spark', '3D: the magnetos at the back of the engine, their leads running to a top and a bottom plug on each cylinder',
           'sys', sy(setup='cold', set={'cowl': 1}, view='mags',
                     acts=[hl(c('c8', 'The spark comes', -0.2), 'm', ['Magneto_Left', 'Magneto_Right'], xray=True), label(c('c8', 'The spark comes', -0.2), 'ml', 'Left magneto', 'Magneto_Left', color=MAG, side='left'),
                           label(c('c8', 'The spark comes', 0.0), 'mr', 'Right magneto', 'Magneto_Right', color=MAG, side='right'),
                           hl(c('c8', 'The left and right magnetos', -0.3), 'l', LEADS, pulse=False, opacity=0.4),
                           view(c('c8', 'The left and right magnetos', -0.3), 'engine'), unlabel(c('c8', 'The left and right magnetos', -0.3), 'ml'), unlabel(c('c8', 'The left and right magnetos', -0.3), 'mr'),
                           hl(c('c8', 'one of the two plugs', -0.3), 's', PLUGS), label(c('c8', 'one of the two plugs', -0.3), 's', 'A top and a bottom plug', 'Spark_Plug_1_Top', color=HLC)],
                     chip=[(0.5, '@end', 'Ignition: two magnetos')]),
           [c8], sfx=WIND)

    c9 = v.line('c9', 'So what does the battery do for the engine? It turns the starter. With the key at START, battery power runs the starter motor, which cranks the engine until it fires on the magnetos and runs on its own.', 'phak-7-18s', 'phak-7-15')
    v.shot('TEACH', 'The starter', '3D: the battery, the starter and the magnetos on the engine, with the starting schematic card',
           'sys', sy(lesson=('start', 1), acts=[hl(c('c9', 'It turns the starter', -0.3), 'st', ['Starter']), label(c('c9', 'It turns the starter', -0.3), 'st', 'Starter', 'Starter', color=MAG),
                                                hl(c('c9', 'battery power', -0.3), 'b', ['Battery']), label(c('c9', 'battery power', -0.3), 'b', 'Battery', 'Battery', color=HLC),
                                                hl(c('c9', 'fires on the magnetos', -0.3), 'm', ['Magneto_Left', 'Magneto_Right'], xray=True)],
                     chip=[(0.5, '@end', 'The battery turns the starter')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [c9], sfx=WIND)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = SYVideo(F + '/v4', 'sy-1-v4', 1, 4, 'Watch it done', 'A start and a magneto check', music=3, poster=40.0,
                verify=[VERIFY_POH, 'The start sequence is the 172S Information Manual\'s cold-engine start, simplified (p. 4-12 and 4-19 to 4-20); use the checklist in your airplane\'s POH/AFM.',
                        'Magneto check limits: 150 RPM drop on either magneto, 50 RPM difference (172S Information Manual p. 4-15 and 4-23).'])
    c = v.cue
    d1 = v.line('d1', 'Before any start, look outside. Nobody near the propeller, the brakes set, and nothing behind you that the propeller blast could blow around. On the checkride, propeller safety is one of the risks you must manage.', 'phak-7-18s', 'acs-iic')
    v.shot('TEACH', 'Clear the propeller', '3D: the parked 172S from the front quarter; the propeller and the area round it are marked',
           'sys', sy(setup='cold', view='hero', acts=[hl(c('d1', 'Nobody near the propeller', -0.3), 'p', ['Propeller', 'Spinner']),
                                                    label(c('d1', 'Nobody near the propeller', -0.3), 'p', 'Propeller area: clear', 'Spinner', color=MAG)],
                     chip=[(0.5, '@end', 'Before the start')], cam=[ck(0, yaw=-4), ck('@end', yaw=5)]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'Now the handbook\'s start for this fuel-injected engine, simplified. Master switch on. Beacon on. The auxiliary fuel pump on, with the mixture full rich for a few seconds to prime the engine. Then mixture to idle cutoff, and the pump off.', 'im-4-12')
    d3 = v.line('d3', 'Key to START. The starter cranks the engine on battery power. It fires: let go of the key, and it springs back to BOTH. From here on, the magnetos keep it firing. Then bring the mixture smoothly in to rich.', 'im-4-12', 'phak-7-18s', 'phak-7-15')
    d4 = v.line('d4', 'Now check the oil pressure. There should be an indication as the engine starts, and this handbook allows {30|thirty} seconds. Oil temperature is much slower: it can take several minutes to rise.', 'phak-7-16o', 'phak-7-17', 'im-4-12')
    v.shot('TEACH', 'The start', '3D from the seat with the propeller in the small picture: each switch as the voice names it; the propeller starts; then the oil gauge',
           'sys', sy(lesson=('start', 2), tasks=True, set={'thr': 0.12},
                     acts=[sw(c('d2', 'Master switch on', -0.1), bat=1, alt=1), sw(c('d2', 'Beacon on', -0.1), beacon=1), sw(c('d2', 'The auxiliary fuel pump on', -0.1), pump=1),
                           sw(c('d2', 'with the mixture full rich', -0.1), mix=1), sw(c('d2', 'Then mixture to idle cutoff', -0.1), mix=0), sw(c('d2', 'and the pump off', -0.1), pump=0),
                           sw(c('d3', 'Key to START', -0.1), key=4), cond(c('d3', 'Key to START', -0.1), primed=0), cond(c('d3', 'It fires', -0.5), primed=3), sw(c('d3', 'let go of the key', 0.0), key=3),
                           view(c('d4', 'Now check the oil pressure', -0.3), 'engcol'),
                           hl(c('d4', 'Now check the oil pressure', 0.4), 'o', ['Oil_Temp_Pressure_Gauge']), label(c('d4', 'Now check the oil pressure', 0.4), 'o', 'Oil pressure', 'Oil_Temp_Pressure_Gauge', color=MAG, side='right')],
                     slide=[move(c('d3', 'Then bring the mixture', 0.1), 'mix', 1.0, 2.5)],
                     chip=[(0.5, c('d3', 'Key to START', -0.1), 'Engine start, simplified'), (c('d3', 'Key to START', -0.1), c('d4', 'Now check', -0.3), 'START'), (c('d4', 'Now check', -0.3), '@end', 'Oil pressure: rising')]),
           [d2, d3, d4], sfx=[{'name': 'engine', 'at': c('d3', 'It fires', -0.6), 'gain_db': -22}, {'name': 'cabin', 'at': c('d3', 'It fires', 0.4), 'gain_db': -22, 'duck_db': -6}])

    d5 = v.line('d5', 'Before takeoff, the run-up checks each magneto alone. At the run-up RPM, turn the key from BOTH to R. The RPM drops a little, because each cylinder now has only one spark. Back to BOTH. Then L: a small drop, and back to BOTH.', 'phak-7-15', 'im-4-15', 'acs-iif')
    v.shot('TEACH', 'The magneto check', '3D from the seat with the tachometer in the small picture: the key goes to R, BOTH, L, BOTH; the needle dips and recovers',
           'sys', sy(lesson=('start', 3), acts=[ghost(0.2, 'Tachometer_Needle'),
                                                sw(c('d5', 'turn the key from BOTH to R', 0.2), key=1), sw(c('d5', 'Back to BOTH', -0.1), key=3),
                                                sw(c('d5', 'Then L', -0.1), key=2), sw(c('d5', 'and back to BOTH', -0.1), key=3)],
                     chip=[(0.5, c('d5', 'turn the key', 0.0), 'Run-up: the magneto check'), (c('d5', 'turn the key from BOTH to R', 0.2), c('d5', 'Back to BOTH', -0.1), 'R: right magneto alone'),
                           (c('d5', 'Back to BOTH', -0.1), c('d5', 'Then L', -0.1), 'BOTH'), (c('d5', 'Then L', -0.1), c('d5', 'and back to BOTH', -0.1), 'L: left magneto alone'), (c('d5', 'and back to BOTH', -0.1), '@end', 'BOTH')]),
           [d5], sfx=CABIN)

    d6 = v.line('d6', 'How much drop is too much? The POH sets the limit. For this 172S it is {150|one hundred fifty} RPM on either magneto, and no more than {50|fifty} RPM between the two. A bigger drop or a rough engine: do not fly. And no drop at all is not normal either.', 'phak-7-15', 'phak-7-16', 'im-4-15')
    v.shot('TEACH', 'Judging the drop', 'Board: the magneto check limits and what fails it',
           'board', syboard('Magneto check', 'Judging the drop', [
               item(c('d6', 'The POH sets the limit', -0.3), 'The limit', 'In the POH/AFM of your airplane'),
               item(c('d6', 'For this 172S', -0.2), 'This 172S', 'On either magneto', num='150 RPM max', tn=c('d6', 'RPM on either', -1.2)),
               item(c('d6', 'and no more than', -0.2), 'Between them', 'Difference', num='50 RPM max', tn=c('d6', 'RPM between', -1.0)),
               item(c('d6', 'A bigger drop', -0.3), 'Too big, or rough', 'Do not fly', tone='no'),
               item(c('d6', 'And no drop at all', -0.3), 'No drop at all', 'Not normal either', tone='no')], cols=3),
           [d6])

    d7 = v.line('d7', 'Engine running, both magnetos checked. Next, the mistakes that catch pilots out with engines and ignition.')
    v.shot('SCENE', 'Next', '3D: the idling 172S from the side, the beacon flashing',
           'sys', sy(setup='idle', view='hero', cam=[ck(0, yaw=14, pitch=1), ck('@end', yaw=4, pitch=3)]), [d7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = SYVideo(F + '/v5', 'sy-1-v5', 1, 5, 'Mistakes and recap', 'Five engine and ignition mistakes', music=4, poster=12.0)
    c = v.cue
    e1 = v.line('e1', 'Mistake one: treating a stopped propeller as safe. If a magneto\'s ground wire is broken, the engine can fire when the propeller is moved, even with the key off. Treat every propeller as live, and turn the key off after every shutdown.', 'phak-7-16')
    v.shot('TEACH', 'A live propeller', '3D: the stopped propeller close up; the magnetos behind it marked',
           'sys', sy(setup='cold', set={'cowl': 1}, view='engine', acts=[hl(c('e1', 'If a magneto', -0.3), 'm', ['Magneto_Left', 'Magneto_Right'], xray=True),
                                                                    hl(c('e1', 'when the propeller is moved', -0.3), 'p', ['Propeller']), pip(c('e1', 'Treat every propeller', -0.4), 'propPip', 'Treat it as live')],
                     chip=[(0.4, '@end', 'Mistake 1: a "safe" propeller')], num=[(0.4, '@end', 'Mistake 1')], cam=[ck(0, yaw=4), ck('@end', yaw=-4)]),
           [e1], sfx=WIND)

    e2 = v.line('e2', 'Mistake two: calling no drop on the magneto check good news. No drop is not normal, and the airplane should not be flown until it has been checked.', 'phak-7-16')
    v.shot('TEACH', 'No drop', '3D from the seat: the key goes to R and the tachometer in the small picture does not move',
           'sys', sy(lesson=('start', 3), cond={'magNoDrop': True}, acts=[ghost(0.2, 'Tachometer_Needle'), sw(c('e2', 'calling no drop', -0.2), key=1), sw(c('e2', 'No drop is not normal', 0.4), key=3)],
                     chip=[(0.4, '@end', 'Mistake 2: no drop')], num=[(0.4, '@end', 'Mistake 2')]),
           [e2], sfx=CABIN)

    e3 = v.line('e3', 'Mistake three: forgetting the mixture. Too rich at altitude runs rough and fouls the plugs. Too lean, especially after a descent without enriching it, can cause detonation.', 'phak-7-9')
    v.shot('TEACH', 'The mixture', '3D: the mixture knob from the seat',
           'sys', sy(setup='idle', view='lowcenter', acts=[hl(0.3, 'mx', ['Mixture']), label(0.3, 'mx', 'Mixture', 'Mixture', color=MAG)],
                     slide=[move(c('e3', 'Too lean', -0.2), 'mix', 0.55, 2.0)],
                     chip=[(0.4, '@end', 'Mistake 3: the mixture')], num=[(0.4, '@end', 'Mistake 3')], cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [e3], sfx=CABIN)

    e4 = v.line('e4', 'Mistake four, in a carbureted trainer: thinking carburetor ice needs cold weather. It is most likely below {70|seventy} degrees Fahrenheit with humid air, but it can form at up to {100|one hundred} degrees. With a fixed-pitch propeller, the first sign is a drop in RPM, then roughness. Apply full carburetor heat, and leave it on until the ice is gone.', 'phak-7-9c', 'phak-7-10')
    e4b = v.line('e4b', 'Fuel injection removes most of that risk, but ice on the outside can still block the air intake.', 'phak-7-12')
    v.shot('TEACH', 'Carburetor ice', 'Board: when carburetor ice forms, its first sign and the cure; and the injected engine\'s own risk',
           'board', syboard('Mistake 4', 'Carburetor ice is not only a winter problem', [
               item(c('e4', 'It is most likely', -0.3), 'Most likely', 'Humid air', num='below 70 °F', tn=c('e4', 'degrees Fahrenheit', -1.0)),
               item(c('e4', 'but it can form', -0.3), 'Still possible', 'Even on a warm day', num='up to 100 °F', tn=c('e4', 'up to {100|one hundred}', -0.1), tone='amber'),
               item(c('e4', 'the first sign', -0.3), 'First sign', 'Fixed pitch: RPM drops, then roughness', tone='no'),
               item(c('e4', 'Apply full carburetor heat', -0.3), 'The cure', 'Full carburetor heat, until the ice is gone'),
               item(c('e4b', 'Fuel injection', -0.3), 'Fuel injected', 'Ice outside can still block the air intake', tone='amber')], cols=3),
           [e4, e4b])

    e5 = v.line('e5', 'Mistake five: expecting the same power from the same RPM everywhere. Higher up, the air is thinner, so the same RPM at {5,000|five thousand} feet makes less power than at sea level.', 'phak-7-5')
    v.shot('TEACH', 'RPM and altitude', '3D: the 172S in cruise over the valley; the tachometer in the small picture',
           'sys', sy(setup='cruise', view='cruiseOut', acts=[pip(0.3, 'tachPip', 'Tachometer')], cam=[ck(0, yaw=-6), ck('@end', yaw=6)],
                     chip=[(0.4, '@end', 'Mistake 5: RPM is not power everywhere')], num=[(0.4, '@end', 'Mistake 5')]),
           [e5], sfx=CRUISE)

    e6 = v.line('e6', 'To recap. Four strokes turn the crankshaft and the fixed-pitch propeller, and the tachometer shows the power. The mixture matches the fuel to the air. Two magnetos make the spark without the battery, so the engine runs with the master switch off, and a propeller can always fire.', 'phak-7-3', 'phak-7-5', 'phak-7-9', 'phak-7-15', 'phak-7-16')
    e7 = v.line('e7', 'Next, in module two: fuel and oil.')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', syboard('Recap', 'Engine, propeller and ignition', [
               item(c('e6', 'Four strokes', -0.3), 'Four strokes', 'Intake, compression, power, exhaust'),
               item(c('e6', 'and the tachometer', -0.3), 'Tachometer', 'The power gauge with a fixed-pitch propeller'),
               item(c('e6', 'The mixture', -0.3), 'Mixture', 'Match the fuel to the air; idle cutoff stops it'),
               item(c('e6', 'Two magnetos', -0.3), 'Magnetos', 'Their own spark: no battery needed', tone='amber'),
               item(c('e6', 'and a propeller', -0.3), 'Every propeller', 'Treat it as live', tone='no'),
               item(c('e7', 'Next, in module two', -0.2), 'Next', 'Module 2: fuel and oil')], cols=3),
           [e6, e7])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
