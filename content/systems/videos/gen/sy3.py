"""Section 4 (Aircraft Systems and Manuals) videos, module 3: the electrical system (5 videos).
Writes content/systems/videos/03-electrical/v1..v5/video.json. Facts: PHAK FAA-H-8083-25C p. 7-30 to 7-32 and 8-16;
ACS 6C Tasks I.G (K1f, K2) and IX.C (K2a, R1); 172S Information Manual p. 3-11, 3-22 to 3-23, 4-7 and 4-15/4-23 and
Section 7 for the airplane-specific facts (VERIFY). Pictures: the Section 4 page's own 172S model and simulation
(lesson elec), recorded in its recording mode."""
import sys
from sy import *

F = '03-electrical'
MAG = '#A8236E'
HLC = '#00A6D6'
AMM = 'Vacuum_Ammeter_Gauge'
NEEDLE = 'Vacuum_Ammeter_Gauge_Needle_Amps'
VOLTS = 'Annunciator_Lamp_3_Label'
CB = ['Switch_Bezels_and_Circuit_Breakers', 'Label_Circuit_Breakers']


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = SYVideo(F + '/v1', 'sy-3-v1', 3, 1, 'Why it matters', 'What runs on electricity, and what does not', music=0, poster=40.0, verify=[VERIFY_POH])
    c = v.cue
    a1 = v.line('a1', 'Switch on the master switch, and much of this airplane comes alive. The fuel gauges read, and warning lights come on. The radios, the lights, the pitot heat, the fuel pump, the flaps and the starter all run on electricity too.', 'phak-7-30', 's7-sys')
    v.shot('TEACH', 'The master switch', '3D from the seat: the master switch goes on; the warning lights and the fuel gauges come alive',
           'sys', sy(setup='cold', view='panel',
                     acts=[hl(0.5, 'm', ['Master_Switch_BAT', 'Master_Switch_ALT']), label(0.5, 'm', 'Master switch', 'Master_Switch_BAT', color=MAG, side='down'),
                           sw(c('a1', 'Switch on the master switch', -0.2), bat=1, alt=1),
                           hl(c('a1', 'The fuel gauges read', -0.4), 'f', ['Fuel_Quantity_Gauge']), hl(c('a1', 'warning lights come on', -0.5), 'w', ['Annunciator_Panel'])],
                     chip=[(0.6, '@end', 'The electrical system')], cam=[ck(0, yaw=-2), ck('@end', yaw=2)]),
           [a1], sfx=WIND)

    a2 = v.line('a2', 'But not everything. The engine\'s spark comes from the magnetos, so the master switch does not stop the engine. The airspeed indicator, altimeter and vertical speed indicator work on air pressure. And in this 172S, vacuum pumps on the engine spin the attitude and heading indicators.', 'phak-7-30', 'phak-7-15', 'phak-8-2', 'phak-8-16', 's7-sys')
    a3 = v.line('a3', 'The turn coordinator is the electric one. Most airplanes have two power sources like this, so one failure still leaves you a way to see your bank. Know which is which: it decides what you lose.', 'phak-8-16')
    v.shot('TEACH', 'What does not need it', '3D from the seat: the six flight instruments; the air-pressure ones lit, then the vacuum gyros, then the electric turn coordinator',
           'sys', sy(setup='idle', view='sixpack',
                     acts=[hl(c('a2', 'The airspeed indicator', -0.4), 'ps', ['Airspeed_Indicator', 'Altimeter', 'Vertical_Speed_Indicator'], color='#2E8B57'),
                           label(c('a2', 'work on air pressure', -0.6), 'ps', 'Air pressure: no electricity', 'Altimeter', color='#2E8B57'),
                           unhl(c('a2', 'And in this 172S', -0.3), 'ps'), unlabel(c('a2', 'And in this 172S', -0.3), 'ps'),
                           hl(c('a2', 'vacuum pumps on the engine', -0.4), 'vg', ['Attitude_Indicator', 'Heading_Indicator'], color=HLC),
                           label(c('a2', 'vacuum pumps on the engine', -0.4), 'vg', 'Vacuum gyros', 'Attitude_Indicator', color=HLC),
                           unhl(c('a3', 'The turn coordinator', -0.3), 'vg'), unlabel(c('a3', 'The turn coordinator', -0.3), 'vg'),
                           hl(c('a3', 'The turn coordinator', -0.2), 'tc', ['Turn_Coordinator'], color=MAG), label(c('a3', 'The turn coordinator', -0.2), 'tc', 'Electric', 'Turn_Coordinator', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Three power sources on the panel')]),
           [a2, a3], sfx=CABIN)

    a4 = v.line('a4', 'Why does this matter? Because electrical trouble is quiet. If the alternator fails, nothing stops at first: the battery takes over the whole load, and it holds only a limited supply. Only the gauges tell you, so you have to look.', 'phak-7-30', 'phak-7-31')
    a5 = v.line('a5', 'Notice it early, and you can save that supply. This handbook says save it for the flaps and, at night, the landing light. Everything else can wait.', 'im-3-22')
    v.shot('TEACH', 'A quiet failure', '3D: the battery in its box on the engine side of the firewall; then the ammeter from the seat',
           'sys', sy(setup='cold', set={'cowl': 1}, view='battery',
                     acts=[hl(c('a4', 'the battery takes over', -0.5), 'b', ['Battery', 'Battery_Box']), label(c('a4', 'the battery takes over', -0.5), 'b', 'Battery', 'Battery', color=MAG),
                           pip(c('a4', 'Only the gauges', -0.3), 'switchPip', 'The panel: the gauges tell you')],
                     chip=[(0.5, '@end', 'The battery: a limited supply')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [a4, a5], sfx=WIND)

    a6 = v.line('a6', 'On the checkride, the ACS asks you to explain the electrical system of the airplane you fly, to recognize an abnormal indication, and to handle an electrical malfunction with the right checklist.', 'acs-ig', 'acs-ixc')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about the electrical system',
           'board', syboard('Private Pilot ACS', 'Electrical on the checkride', [
               item(c('a6', 'to explain the electrical', -0.3), 'The electrical system', 'Explain it in your airplane (PA.I.G.K1f)'),
               item(c('a6', 'to recognize an abnormal', -0.3), 'Abnormal indications', 'Recognize them (PA.I.G.K2)', tone='amber'),
               item(c('a6', 'to handle an electrical', -0.3), 'Electrical malfunction', 'With the checklist (PA.IX.C.K2a, R1)', tone='no')], cols=3),
           [a6])

    a7 = v.line('a7', 'In this module: the words, how current flows from the battery and the alternator, the checks on the ground, what to do when the alternator quits in flight, and the mistakes pilots make with it.')
    v.shot('SCENE', 'This module', '3D: the 172S idling on the ramp, the beacon flashing',
           'sys', sy(setup='idle', set={'beacon': 1}, view='hero', cam=[ck(0, yaw=10, pitch=0), ck('@end', yaw=-2, pitch=3)]), [a7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = SYVideo(F + '/v2', 'sy-3-v2', 3, 2, 'Key terms', 'The words for the electrical system', music=1, poster=30.0, verify=[VERIFY_POH])
    c = v.cue
    b1 = v.line('b1', 'The alternator is driven by the engine. It supplies the electrical system, and keeps the battery charged.', 'phak-7-30')
    b2 = v.line('b2', 'The battery stores power for starting the engine, and gives a limited supply if the alternator fails. With the engine stopped, it is the only source.', 'phak-7-30')
    v.shot('TEACH', 'Alternator and battery', '3D: the alternator and its belt at the front of the engine; then the battery behind the engine',
           'sys', sy(setup='idle', set={'cowl': 1}, view='engine',
                     acts=[hl(c('b1', 'The alternator', -0.3), 'a', ['Alternator', 'Alternator_Belt']), label(c('b1', 'The alternator', -0.3), 'a', 'Alternator', 'Alternator', color=MAG, sub='driven by the engine'),
                           view(c('b2', 'The battery', -0.5), 'battery'), unlabel(c('b2', 'The battery', -0.5), 'a'),
                           hl(c('b2', 'The battery', -0.2), 'b', ['Battery', 'Battery_Box']), label(c('b2', 'The battery', -0.2), 'b', 'Battery', 'Battery', color=MAG)],
                     chip=[(0.5, '@end', 'Alternator and battery')]),
           [b1, b2], sfx=CRUISE)

    b3 = v.line('b3', 'The master switch has two halves. The right half, BAT, connects the battery. The left half, ALT, brings the alternator in, and lets you take it out if it fails.', 'phak-7-31')
    v.shot('TEACH', 'The master switch', '3D close-up: the split master switch; the BAT half goes on, then the ALT half',
           'sys', sy(setup='cold', view='switches',
                     acts=[hl(c('b3', 'The right half, BAT', -0.3), 'b', ['Master_Switch_BAT']), label(c('b3', 'The right half, BAT', -0.3), 'b', 'BAT: the battery', 'Master_Switch_BAT', color=MAG, side='right'),
                           sw(c('b3', 'connects the battery', -0.2), bat=1),
                           hl(c('b3', 'The left half, ALT', -0.3), 'a', ['Master_Switch_ALT']), label(c('b3', 'The left half, ALT', -0.3), 'a', 'ALT: the alternator', 'Master_Switch_ALT', color=HLC, side='left'),
                           sw(c('b3', 'brings the alternator in', -0.2), alt=1)],
                     chip=[(0.5, '@end', 'Master switch: BAT and ALT')]),
           [b3], sfx=WIND)

    b4 = v.line('b4', 'Behind the panel, the bus bar is the common point that feeds all the equipment, like a power strip. Each circuit is protected by a fuse or a circuit breaker, which stops an overload. A fuse must be replaced; a breaker pops out and can be reset. Placards name each one.', 'phak-7-31')
    v.shot('TEACH', 'Bus and breakers', '3D from the seat: the circuit breaker row, with the electrical card showing the bus',
           'sys', sy(setup='cold', set={'bat': 1}, view='switches', diagram='elec',
                     acts=[hl(c('b4', 'the bus bar', -0.3), 'bus', ['Panel_Wiring_Branches'], opacity=0.5), label(c('b4', 'the bus bar', -0.3), 'bus', 'Bus (behind the panel)', 'Panel_Wiring_Branches', color=HLC),
                           unlabel(c('b4', 'Each circuit', -0.3), 'bus'), unhl(c('b4', 'Each circuit', -0.3), 'bus'),
                           hl(c('b4', 'a circuit breaker', -0.4), 'cb', CB), label(c('b4', 'a circuit breaker', -0.4), 'cb', 'Circuit breakers', 'Switch_Bezels_and_Circuit_Breakers', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Bus, fuses and breakers')]),
           [b4], sfx=WIND)

    b5 = v.line('b5', 'The ammeter shows current into or out of the battery, with zero in the middle. On the plus side, the battery is charging. On the minus side, a discharge: more is being drawn from the battery than is being put back. Full scale on the minus side means the alternator has failed; full scale on the plus side, the regulator.', 'phak-7-31')
    v.shot('TEACH', 'The ammeter', '3D from the seat: the ammeter, the right-hand needle of the lower left gauge; the master goes on and the needle moves to the minus side',
           'sys', sy(setup='cold', view='ammvolts',
                     acts=[hl(c('b5', 'The ammeter', -0.3), 'g', [AMM]), label(c('b5', 'The ammeter', -0.3), 'g', 'Ammeter', AMM, color=MAG, side='right'),
                           label(c('b5', 'On the plus side', -0.3), 'g', 'Plus: charging', AMM, color=MAG, side='right'),
                           sw(c('b5', 'On the minus side', -0.4), bat=1), label(c('b5', 'On the minus side', -0.3), 'g', 'Minus: a discharge', AMM, color=MAG, side='right'),
                           label(c('b5', 'Full scale on the minus', -0.3), 'g', 'Full minus: the alternator has failed', AMM, color=MAG, side='right'),
                           label(c('b5', 'on the plus side, the regulator', -0.5), 'g', 'Full plus: the regulator has failed', AMM, color=MAG, side='right')],
                     chip=[(0.5, '@end', 'Ammeter: charge or discharge')]),
           [b5], sfx=WIND)

    b6 = v.line('b6', 'Some airplanes have a loadmeter instead: it starts at zero, and shows the load on the alternator. And a voltage regulator holds the alternator\'s output steady, a little above the battery\'s voltage, so the battery stays charged.', 'phak-7-31')
    v.shot('TEACH', 'Loadmeter and regulator', 'Board: the loadmeter and the voltage regulator',
           'board', syboard('Two more parts', 'Loadmeter and voltage regulator', [
               item(c('b6', 'a loadmeter instead', -0.3), 'Loadmeter', 'Some airplanes: starts at zero, shows the load on the alternator'),
               item(c('b6', 'a voltage regulator', -0.3), 'Voltage regulator', 'Holds the alternator\'s output steady'),
               item(c('b6', 'a little above the battery', -0.3), 'A little above the battery', 'That difference keeps it charged', tone='amber')], cols=3),
           [b6])

    b7 = v.line('b7', 'And on this panel: the VOLTS warning light, which comes on when the voltage is low, and the avionics master switch, which powers the radios. Next: how the current flows, from the battery to the bus and back.', 'im-3-11', 'im-4-7')
    v.shot('TEACH', 'VOLTS and avionics', '3D from the seat: the VOLTS light in the annunciator row lit; then the avionics master switch',
           'sys', sy(setup='cold', set={'bat': 1}, view='annunc',
                     acts=[hl(c('b7', 'the VOLTS warning light', -0.4), 'v', [VOLTS]), label(c('b7', 'the VOLTS warning light', -0.4), 'v', 'VOLTS: low voltage', VOLTS, color=MAG, side='down'),
                           view(c('b7', 'and the avionics master', -0.5), 'switches'), unlabel(c('b7', 'and the avionics master', -0.5), 'v'),
                           hl(c('b7', 'and the avionics master', -0.2), 'av', ['Avionics_Master_BUS1', 'Avionics_Master_BUS2']), label(c('b7', 'and the avionics master', -0.2), 'av', 'Avionics master: the radios', 'Avionics_Master_BUS1', color=HLC, side='down')],
                     chip=[(0.5, '@end', 'VOLTS light and avionics master')]),
           [b7], sfx=WIND)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = SYVideo(F + '/v3', 'sy-3-v3', 3, 3, 'How it works', 'Follow the current', music=2, poster=60.0,
                verify=[VERIFY_POH, 'The 172S has more buses and circuit breakers than the simplified picture shown; the battery contactor is from its Section 7 description.'])
    c = v.cue
    c1 = v.line('c1', 'Follow the current. With the engine stopped, switch on BAT. Current flows from the battery, through a heavy relay called the contactor, to the bus, and from the bus to each device that is switched on, like the fuel gauges. The switch itself carries very little; it just closes the contactor.', 's7-sys', 'phak-7-31')
    v.shot('TEACH', 'Battery to bus', '3D: the battery behind the engine; the current\'s path lights up to the bus and on to the fuel gauges, shown in the small picture; the electrical card beside it',
           'sys', sy(lesson=('elec', 2), acts=[path(c('c1', 'Current flows', -0.3), 'p1', 'batToBus', 'elec', flow=0.5),
                                               hl(c('c1', 'the contactor', -0.4), 'k', ['Master_Contactor']), label(c('c1', 'the contactor', -0.4), 'k', 'Battery contactor', 'Master_Contactor', color=MAG),
                                               path(c('c1', 'like the fuel gauges', -0.6), 'p2', 'busToFuelG', 'elec', flow=0.5)],
                     chip=[(0.5, '@end', 'Battery, contactor, bus, device')], cam=[ck(0, yaw=-3), ck('@end', yaw=4)]),
           [c1], sfx=WIND)

    c2 = v.line('c2', 'The battery is supplying everything, so the ammeter shows a discharge. Before a start, that is normal, but a long wait with the master on runs the battery down, and can leave you unable to start.', 'phak-7-31')
    c3 = v.line('c3', 'With the engine running, the ALT half brings the alternator online. Its voltage is a little higher than the battery\'s, so it supplies the bus and pushes current back into the battery: the needle moves to the charge side. The faint needle shows where it was.', 'phak-7-30', 'phak-7-31')
    v.shot('TEACH', 'The alternator takes over', '3D from the seat: the ammeter on the discharge side with the engine running and ALT off; ALT goes on and the needle swings to charge',
           'sys', sy(setup='idle', set={'thr': 0.35, 'alt': 0}, view='ammvolts',
                     acts=[ghost(0.3, NEEDLE), hl(c('c2', 'so the ammeter', -0.4), 'g', [AMM]), label(c('c2', 'so the ammeter', -0.4), 'g', 'Discharge', AMM, color=MAG, side='right'),
                           sw(c('c3', 'brings the alternator online', -0.4), alt=1),
                           label(c('c3', 'the needle moves to the charge side', -0.8), 'g', 'Charge', AMM, color=HLC, side='right')],
                     chip=[(0.5, c('c3', 'With the engine running', -0.2), 'Battery only: discharge'), (c('c3', 'With the engine running', -0.2), '@end', 'Alternator online: charge')]),
           [c2, c3], sfx=CABIN)

    c4 = v.line('c4', 'Now, in cruise, switch the ALT half off. The needle swings from its faint copy over to discharge, and the VOLTS light comes on. Everything still works, for now, because the whole load has moved to the battery.', 'phak-7-31', 'im-3-11')
    c5 = v.line('c5', 'That is exactly what an alternator failure looks like. So the moment you see it, turn off everything you do not need, to make the battery last. And even if the battery goes flat, the engine keeps running: its spark comes from the magnetos.', 'phak-7-31', 'phak-7-15')
    v.shot('TEACH', 'ALT off in cruise', '3D from the seat in cruise: the master switch in the small picture; the ALT half goes off; the ammeter swings to discharge and VOLTS comes on',
           'sys', sy(lesson=('elec', 3), acts=[ghost(0.2, NEEDLE), pip(0.2, 'switchPip', 'Master switch'), hl(c('c4', 'switch the ALT half off', -0.5), 'a', ['Master_Switch_ALT']),
                                               sw(c('c4', 'switch the ALT half off', -0.1), alt=0),
                                               hl(c('c4', 'the VOLTS light comes on', -0.6), 'v', [VOLTS])],
                     chip=[(0.5, c('c4', 'switch the ALT half off', -0.1), 'Cruise: ALT on'), (c('c4', 'switch the ALT half off', -0.1), c('c5', 'That is exactly', -0.2), 'ALT off: discharge, VOLTS'),
                           (c('c5', 'That is exactly', -0.2), '@end', 'Looks like an alternator failure')]),
           [c4, c5], sfx=CABIN)

    c6 = v.line('c6', 'One more piece. If a single circuit draws too much current, its breaker pops out and cuts that circuit, while the rest of the bus keeps working. Next: the checks you make on the ground, and a VOLTS light in flight.', 'phak-7-31')
    v.shot('TEACH', 'A popped breaker', '3D from the seat: the circuit breaker row lit, with the electrical card',
           'sys', sy(setup='idle', view='switches', diagram='elec',
                     acts=[hl(c('c6', 'its breaker pops out', -0.4), 'cb', CB), label(c('c6', 'its breaker pops out', -0.4), 'cb', 'One breaker per circuit', 'Switch_Bezels_and_Circuit_Breakers', color=MAG, side='down')],
                     chip=[(0.5, '@end', 'Circuit breakers')]),
           [c6], sfx=CABIN)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = SYVideo(F + '/v4', 'sy-3-v4', 3, 4, 'Watch it done', 'Electrical checks, and a VOLTS light in flight', music=3, poster=60.0,
                verify=[VERIFY_POH, 'Cabin preflight, run-up and checklists from the 172S Information Manual p. 4-7, 4-15 and 4-23, and 3-11 (simplified); use the checklists in your airplane\'s POH/AFM.'])
    c = v.cue
    d1 = v.line('d1', 'On the preflight, in the cabin: master switch on. The fuel gauges should read. Three warning lights come on, because the engine is not yet making oil pressure, suction or charge. Hold the annunciator test, and every light should come on. Then the master goes off again, so the battery is not drained.', 'im-4-7')
    v.shot('TEACH', 'Cabin preflight', '3D from the seat: the master on; OIL PRESS, L VAC R and VOLTS light up; the test lights all four; the master off',
           'sys', sy(setup='cold', view='annunc',
                     acts=[sw(c('d1', 'master switch on', -0.2), bat=1, alt=1), pip(c('d1', 'The fuel gauges should read', -0.6), 'fuelPip', 'Fuel quantity gauges'),
                           nopip(c('d1', 'Three warning lights', -0.4)), hl(c('d1', 'Three warning lights', -0.3), 'w', ['Annunciator_Lamp_1_Label', 'Annunciator_Lamp_2_Label', VOLTS], pulse=False),
                           unhl(c('d1', 'Hold the annunciator test', -0.3), 'w'), sw(c('d1', 'Hold the annunciator test', 0.1), annTest=1), sw(c('d1', 'Then the master goes off', -0.6), annTest=0),
                           sw(c('d1', 'Then the master goes off', 0.0), bat=0, alt=0)],
                     chip=[(0.5, c('d1', 'Hold the annunciator', -0.2), 'Master on: three lights'), (c('d1', 'Hold the annunciator', -0.2), c('d1', 'Then the master', -0.2), 'Annunciator test: all on'),
                           (c('d1', 'Then the master', -0.2), '@end', 'Master off')]),
           [d1], sfx=WIND)

    d2 = v.line('d2', 'At the run-up, this handbook checks the alternator. Turn on an electrical load, such as the landing light, for {3|three} to {5|five} seconds. The ammeter should stay within about a needle width of where it was. That shows the alternator can carry the extra load.', 'im-4-15')
    v.shot('TEACH', 'Alternator check', '3D from the seat at the run-up: the ammeter with a faint copy of its needle; the landing light goes on and the needle hardly moves',
           'sys', sy(setup='runup', view='ammvolts',
                     acts=[ghost(0.3, NEEDLE), hl(c('d2', 'Turn on an electrical load', -0.4), 'l', ['Landing_Light_Switch']),
                           sw(c('d2', 'such as the landing light', -0.3), land=1), sw(c('d2', 'seconds', 1.0), land=0),
                           hl(c('d2', 'The ammeter should stay', -0.4), 'g', [AMM]), label(c('d2', 'The ammeter should stay', -0.4), 'g', 'Within about a needle width', AMM, color=MAG, side='right')],
                     chip=[(0.5, '@end', 'Run-up: the alternator check')]),
           [d2], sfx=CABIN)

    d3 = v.line('d3', 'Now, in cruise, VOLTS comes on and the ammeter shows a discharge. This handbook\'s checklist, in short: avionics master off. Check that the alternator field breaker is in. Master switch off, then on. If VOLTS stays out, avionics back on. Run it in order.', 'im-3-11')
    d4 = v.line('d4', 'If it comes on again: alternator off, everything you do not need off, and end the flight as soon as practical. The battery is now all you have.', 'im-3-11', 'phak-7-31')
    v.shot('TEACH', 'VOLTS in flight', 'Board: the 172S checklist for VOLTS with a discharge, simplified',
           'board', syboard('VOLTS on, ammeter discharge', 'The handbook checklist, simplified', [
               item(c('d3', 'avionics master off', -0.3), 'Avionics master', 'OFF'),
               item(c('d3', 'Check that the alternator', -0.3), 'Alternator field breaker', 'Check IN'),
               item(c('d3', 'Master switch off, then on', -0.3), 'Master switch', 'OFF, then ON'),
               item(c('d3', 'If VOLTS stays out', -0.3), 'VOLTS out?', 'Avionics master ON', tone='amber'),
               item(c('d4', 'If it comes on again', -0.3), 'VOLTS again?', 'Alternator OFF; nonessential equipment OFF', tone='no'),
               item(c('d4', 'and end the flight', -0.3), 'Then', 'End the flight as soon as practical', tone='no')], cols=3),
           [d3, d4])

    d5 = v.line('d5', 'One case is normal. On a slow taxi with lights on, VOLTS can come on at low RPM, because the alternator cannot quite keep up with the load, and go out when you add power. This handbook says no checklist is needed then.', 'im-3-11')
    v.shot('TEACH', 'VOLTS on a slow taxi', '3D from the seat while taxiing with the lights on: VOLTS is lit at low RPM, then goes out as power is added',
           'sys', sy(lesson=('elec', 5), acts=[nopip(0.1), hl(0.4, 'v', [VOLTS], pulse=False)],
                     slide=[move(c('d5', 'and go out when you add power', -1.2), 'thr', 0.5, 1.6)],
                     chip=[(0.5, c('d5', 'and go out', -0.8), 'Slow taxi, lights on: VOLTS'), (c('d5', 'and go out', -0.8), '@end', 'More power: VOLTS out')]),
           [d5], sfx=CABIN)

    d6 = v.line('d6', 'And the opposite warning: an ammeter at full scale on the charge side. Alternator off, nonessential equipment off, and end the flight as soon as practical. With the alternator off, this handbook warns, the compass can be off by as much as {25|twenty-five} degrees.', 'phak-7-31', 'im-3-11')
    v.shot('TEACH', 'Too much charge', '3D from the seat in cruise: the ammeter needle pinned on the charge side; then the compass',
           'sys', sy(setup='cruise', view='ammvolts', defs=COMPIP, cond={'overcharge': True},
                     acts=[hl(c('d6', 'an ammeter at full scale', -0.5), 'g', [AMM]), label(c('d6', 'an ammeter at full scale', -0.5), 'g', 'Full scale: charge', AMM, color=MAG, side='right'),
                           sw(c('d6', 'Alternator off', -0.2), alt=0), unlabel(c('d6', 'Alternator off', -0.2), 'g'),
                           view(c('d6', 'With the alternator off', -0.4), 'panel'), hl(c('d6', 'the compass', -0.3), 'cp', ['Magnetic_Compass']), pip(c('d6', 'the compass', -0.3), 'compassPip', 'Magnetic compass'),
                           pip(c('d6', 'as much as {25|twenty-five}', -0.1), 'compassPip', 'Compass: up to 25° off')],
                     num=[(c('d6', 'as much as {25|twenty-five}', -0.1), '@end', '25°')],
                     chip=[(0.5, c('d6', 'With the alternator off', -0.4), 'Ammeter: full charge'), (c('d6', 'With the alternator off', -0.4), '@end', 'Alternator off: the compass errs')]),
           [d6], sfx=CABIN)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = SYVideo(F + '/v5', 'sy-3-v5', 3, 5, 'Mistakes and recap', 'Five electrical mistakes', music=4, poster=12.0, verify=[VERIFY_POH])
    c = v.cue
    e1 = v.line('e1', 'Mistake one: thinking the master switch makes the propeller safe. It does not touch the ignition: the magnetos still fire. Turn the key off after every flight.', 'phak-7-30', 'phak-7-16')
    v.shot('TEACH', 'Master off, propeller live', '3D from the seat: the master switch off; the propeller in the small picture',
           'sys', sy(setup='cold', view='switches', acts=[hl(c('e1', 'the master switch', -0.4), 'm', ['Master_Switch_BAT', 'Master_Switch_ALT']), pip(c('e1', 'makes the propeller safe', -0.6), 'propPip', 'Propeller: still live'),
                                                     hl(c('e1', 'Turn the key off', -0.3), 'k', ['Ignition_Switch', 'Ignition_Key'])],
                     chip=[(0.4, '@end', 'Mistake 1: master off is not safe')], num=[(0.4, '@end', 'Mistake 1')]),
           [e1], sfx=WIND)

    e2 = v.line('e2', 'Mistake two: missing the discharge. An alternator failure is silent: everything keeps working on the battery. Scan the ammeter and the warning lights, so you catch it while the battery is still strong. A glance at them belongs in every scan.', 'phak-7-31')
    v.shot('TEACH', 'A silent failure', '3D from the seat in cruise: the ammeter needle on the discharge side, VOLTS lit',
           'sys', sy(setup='cruise', set={'alt': 0}, view='ammvolts', acts=[hl(c('e2', 'missing the discharge', -0.4), 'g', [AMM]), hl(c('e2', 'Scan the ammeter', -0.3), 'v', [VOLTS])],
                     chip=[(0.4, '@end', 'Mistake 2: missing the discharge')], num=[(0.4, '@end', 'Mistake 2')]),
           [e2], sfx=CABIN)

    e3 = v.line('e3', 'Mistake three: leaving everything on after it fails. Turn off what you do not need, and save the battery for what matters. This handbook names the flaps and, at night, the landing light. Every light, radio and heater you switch off buys time.', 'phak-7-31', 'im-3-22')
    v.shot('TEACH', 'Shed the load', '3D from the seat: the light and avionics switches lit',
           'sys', sy(setup='cruise', set={'alt': 0}, view='switches', acts=[hl(c('e3', 'Turn off what you do not need', -0.4), 's', ['Avionics_Master_BUS1', 'Avionics_Master_BUS2', 'Beacon_Switch', 'Pitot_Heat_Switch'])],
                     chip=[(0.4, '@end', 'Mistake 3: not shedding the load')], num=[(0.4, '@end', 'Mistake 3')]),
           [e3], sfx=CABIN)

    e4 = v.line('e4', 'Mistake four: thinking every instrument dies with the electricity. The airspeed indicator, altimeter and vertical speed indicator need no power, and the vacuum-driven attitude and heading indicators keep working. Once the battery is flat, you lose the electric ones: the turn coordinator, the radios, the fuel gauges and the flaps. Fly with what you have, and land.', 'phak-8-2', 'phak-8-16', 'phak-7-30')
    v.shot('TEACH', 'What still works', '3D from the seat: the six flight instruments; the ones that need no electricity lit',
           'sys', sy(setup='cruise', view='sixpack', acts=[hl(c('e4', 'The airspeed indicator', -0.4), 'ok', ['Airspeed_Indicator', 'Altimeter', 'Vertical_Speed_Indicator'], color='#2E8B57'),
                                                     hl(c('e4', 'and the vacuum-driven', -0.4), 'vg', ['Attitude_Indicator', 'Heading_Indicator'], color=HLC),
                                                     hl(c('e4', 'the turn coordinator', -0.4), 'tc', ['Turn_Coordinator'], color=MAG)],
                     chip=[(0.4, '@end', 'Mistake 4: "everything is dead"')], num=[(0.4, '@end', 'Mistake 4')]),
           [e4], sfx=CABIN)

    e5 = v.line('e5', 'Mistake five: mixing up the two VOLTS cases. If it goes out when you add power on a slow taxi, that can be normal. If it stays on with a discharge in flight, run the checklist, every time.', 'im-3-11')
    v.shot('TEACH', 'Two VOLTS cases', 'Board: VOLTS on a slow taxi and VOLTS in flight',
           'board', syboard('Mistake 5', 'Two VOLTS cases', [
               item(c('e5', 'If it goes out', -0.3), 'Slow taxi, lights on', 'Goes out with more power: can be normal'),
               item(c('e5', 'If it stays on', -0.3), 'In flight, with a discharge', 'Run the checklist', tone='no')], cols=2),
           [e5])

    e6 = v.line('e6', 'To recap. The alternator supplies the bus and charges the battery; the battery starts the engine and is the backup. The ammeter shows charge or discharge, and VOLTS warns of low voltage. If the alternator fails, shed the load, run the checklist, and land as soon as practical.', 'phak-7-30', 'phak-7-31', 'im-3-11')
    e7 = v.line('e7', 'Next, in module four: the flight instruments.')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', syboard('Recap', 'The electrical system', [
               item(c('e6', 'The alternator supplies', -0.3), 'Alternator', 'Supplies the bus, charges the battery'),
               item(c('e6', 'the battery starts', -0.3), 'Battery', 'Starts the engine; a limited backup'),
               item(c('e6', 'The ammeter shows', -0.3), 'Ammeter', 'Plus: charge. Minus: discharge'),
               item(c('e6', 'and VOLTS warns', -0.3), 'VOLTS', 'Low voltage', tone='amber'),
               item(c('e6', 'If the alternator fails', -0.3), 'Alternator failed', 'Shed the load, checklist, land', tone='no'),
               item(c('e7', 'Next, in module four', -0.2), 'Next', 'Module 4: flight instruments')], cols=3),
           [e6, e7])
    return v


ALL = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or ALL: ALL[n]().save()
