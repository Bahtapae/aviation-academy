"""Section 3 (How Airplanes Fly) videos, module 2: controls, trim, stability and the left-turning tendencies (5 videos).
Writes content/flight/videos/02-controls/v1..v5/video.json. Facts: PHAK 25C ch. 5 and 6; AFH 3C ch. 3 and 5;
ACS 6C (Tasks I.G, IV.C, V.A, VII.A). No airplane-specific numbers in this module."""
import sys
from hf import *

F = '02-controls'
BALL = ['Ball']


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = HFVideo(F + '/v1', 'hf-2-v1', 2, 1, 'Why it matters', 'Three controls, used together', music=0, poster=30.0)
    c = v.cue
    a1 = v.line('a1', 'Every maneuver you fly comes down to a few controls: the elevator for pitch, the ailerons for bank, the rudder for yaw, and power and trim.', 'afh-3-5')
    a2 = v.line('a2', 'Used together, they put the airplane exactly where you want it. Used carelessly, they let it slip or skid, and low and slow, in the traffic pattern, that can lead to a spin.', 'afh-3-12', 'afh-3-13')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in cruise, the camera drifting round from behind',
           'aero', aero(view='hero', orbit=[ok(0, 0.7, 0.06), ok('@end', 0.2, 0.03)]), [a1, a2], sfx=CRUISE)

    a3 = v.line('a3', 'Roll into a turn with the ailerons alone, and the nose first swings the wrong way, away from the turn, and the ball slides. That is adverse yaw.', 'phak-6-3')
    a4 = v.line('a4', 'Add rudder with the aileron, in the same direction, and the nose leads into the turn while the ball stays centered. That is a coordinated turn.', 'afh-3-12', 'afh-5-8')
    v.shot('TEACH', 'Adverse yaw', '3D from behind and above: a roll with ailerons only (the nose swings out, the ball slides), then with rudder (the nose leads, the ball stays centred)',
           'aero', aero('controls-adverse', 'toprear', acts=[run(c('a3', 'Roll into a turn', -0.3), 0), run(c('a4', 'Add rudder', -0.3), 1)],
                        cards={'gauges': [gauges(0, '@end', 'Nose went', 'Ball')]}),
           [a3, a4], sfx=CRUISE)

    a5 = v.line('a5', 'At full power and low airspeed, like the climb after takeoff, the nose of most single-engine airplanes wants to go left. Right rudder holds it straight, with the ball centered.', 'afh-3-19')
    v.shot('TEACH', 'Left-turning tendencies', '3D from above: at full power and low speed the nose creeps left of the dashed line, then right rudder holds it straight',
           'aero', aero('controls-left', 'top', acts=[slide(c('a5', 'Right rudder', -0.3), 0.36, 2.0)],
                        cards={'gauges': [gauges(0, '@end', 'Nose drifting', 'Ball')]}),
           [a5], sfx=CRUISE)

    a6 = v.line('a6', 'Trim takes away the pressure you would otherwise hold on the controls, so you are not holding the airplane in place for the whole flight.', 'afh-3-5', 'phak-6-10')
    a7 = v.line('a7', 'And the airplane is designed to be stable: disturbed by a gust, it tends to return toward the attitude it was trimmed for. Knowing why each of these happens helps you stay ahead of the airplane.', 'phak-5-14', 'phak-5-15')
    v.shot('TEACH', 'Trim', '3D close to the tail: the trim tab moves and the pressure you hold goes away',
           'aero', aero('controls-trim', 'trim', acts=[slide(c('a6', 'Trim takes away', -0.2), 0.6, 3.0)],
                        cards={'gauges': [gauges(0, '@end', 'Pressure you hold', 'Trim')]}),
           [a6])
    v.shot('TEACH', 'Stability', '3D from the side: a gust pitches the nose up, and with hands off it swings back, each swing smaller',
           'aero', aero('controls-stability', 'side', acts=[run(c('a7', 'disturbed by a gust', -0.3), 0)], hide=['tail', 'cg', 'cl'],
                        orbit=[ok(0, 0.2, 0.03), ok('@end', 0.35, 0.05)]),
           [a7], sfx=CRUISE)

    a8 = v.line('a8', 'On the checkride, the ACS asks you to understand the primary flight controls, the left-turning tendencies, and coordinated flight in steep turns. It also lists uncoordinated flight as a risk to manage.',
                'acs-controls', 'acs-left', 'acs-steep', 'acs-slowrisk')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about controls and coordination',
           'board', hfboard('Private Pilot ACS', 'Controls on the checkride', [
               item(c('a8', 'the primary flight controls', -0.4), 'Primary flight controls', 'Operation of Systems (PA.I.G.K1a)'),
               item(c('a8', 'the left-turning tendencies', -0.4), 'Left turning tendencies', 'Soft-field takeoff and climb (PA.IV.C.K6)'),
               item(c('a8', 'coordinated flight in steep turns', -0.4), 'Coordinated flight', 'Steep turns (PA.V.A.K2a)'),
               item(c('a8', 'as a risk to manage', -0.6), 'Risk: uncoordinated flight', 'Steep turns, slow flight (PA.V.A.R5, PA.VII.A.R3)', tone='amber')], cols=2),
           [a8])

    a9 = v.line('a9', 'In this module: the key terms, how each control works, a climb and a coordinated turn flown step by step, and the mistakes pilots make with them.')
    v.shot('SCENE', 'This module', '3D: the Cessna in cruise seen from ahead and to the left',
           'aero', aero(view='hero', orbit=[ok(0, -0.4, 0.05), ok('@end', -0.65, 0.08)]), [a9], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = HFVideo(F + '/v2', 'hf-2-v2', 2, 2, 'Key terms', 'Axes, controls, trim and coordination', music=1, poster=14.0)
    c = v.cue
    k2 = v.line('k2', 'An airplane turns about three axes, imaginary lines that all pass through the center of gravity.', 'phak-5-12')
    k3 = v.line('k3', 'The longitudinal axis runs from nose to tail. Motion about it is roll, and the ailerons control it.', 'phak-5-12', 'phak-6-3')
    v.shot('TEACH', 'Roll', '3D from behind: the longitudinal axis, then the airplane rolls about it',
           'aero', aero('controls-roll', 'rear', acts=[slide(c('k3', 'Motion about it is roll', -0.3), -0.45, 1.6)], hide=['ailL', 'ailR'],
                        orbit=[ok(0, 0.0, 0.02), ok('@end', 0.12, 0.05)]),
           [k2, k3], sfx=CRUISE)

    k4 = v.line('k4', 'The lateral axis runs from wingtip to wingtip. Motion about it is pitch, controlled by the elevator.', 'phak-5-12', 'phak-6-5')
    v.shot('TEACH', 'Pitch', '3D from behind the tail: the lateral axis, then the nose pitches up about it',
           'aero', aero('controls-pitch', 'tail', acts=[slide(c('k4', 'Motion about it is pitch', -0.3), 0.6, 1.6)], hide=['elev'],
                        zoom=[zk(0, 1.2)]),
           [k4], sfx=CRUISE)

    k5 = v.line('k5', 'The vertical axis runs straight up and down through the airplane. Motion about it is yaw, controlled by the rudder.', 'phak-5-12', 'phak-6-8')
    v.shot('TEACH', 'Yaw', '3D from above: the vertical axis, then the nose yaws about it',
           'aero', aero('controls-yaw', 'top', acts=[slide(c('k5', 'Motion about it is yaw', -0.3), -0.6, 1.6)], hide=['rud']),
           [k5], sfx=CRUISE)

    k6 = v.line('k6', 'The primary flight controls are the ailerons, the elevator and the rudder. Flaps and trim are secondary controls.', 'phak-6-2', 'phak-6-8')
    v.shot('TEACH', 'Primary and secondary', 'Board: the primary and the secondary flight controls',
           'board', hfboard('Key terms', 'Flight controls', [
               item(c('k6', 'the ailerons', -0.2), 'Ailerons', 'Roll, about the longitudinal axis'),
               item(c('k6', 'the elevator', -0.2), 'Elevator', 'Pitch, about the lateral axis'),
               item(c('k6', 'the rudder.', -0.2), 'Rudder', 'Yaw, about the vertical axis'),
               item(c('k6', 'Flaps and trim', -0.2), 'Secondary controls', 'Flaps and the trim system', tone='amber')], cols=2),
           [k6])

    k7 = v.line('k7', 'A trim tab is a small hinged surface on the back of the elevator. Trim relieves the control pressure you would otherwise have to hold, so the airplane stays at the attitude you set.', 'phak-6-10', 'afh-3-5')
    v.shot('TEACH', 'Trim tab', '3D close to the tail with the side-view sketch: the trim tab and the elevator',
           'aero', aero('controls-trim', 'trim', acts=[emph(c('k7', 'A trim tab', -0.1), 'tab', 2.2), slide(c('k7', 'Trim relieves', -0.2), 0.6, 3.0)],
                        cards={'inset': [[0, '@end']], 'gauges': [gauges(c('k7', 'Trim relieves', -0.2), '@end', 'Pressure you hold')]}),
           [k7])

    k8 = v.line('k8', 'Adverse yaw is the nose swinging away from the turn as you roll in. The lowered aileron on the rising wing makes more lift, and also more drag, which holds that wing back.', 'phak-6-3')
    k9 = v.line('k9', 'Coordinated flight means the nose points straight into the relative wind and the ball in the slip-skid indicator is centered. In a slip or a skid, it is not.', 'afh-5-8', 'afh-3-13')
    v.shot('TEACH', 'Adverse yaw and coordination', '3D from behind and above: a roll with ailerons only, then a coordinated roll with the ball centred',
           'aero', aero('controls-adverse', 'toprear', acts=[run(c('k8', 'Adverse yaw', -0.3), 0), run(c('k9', 'Coordinated flight', -0.3), 1)],
                        cards={'gauges': [gauges(0, '@end', 'Ball')]}),
           [k8, k9], sfx=CRUISE)

    k10 = v.line('k10', 'The left-turning tendencies are four effects of the engine and propeller: torque reaction, the corkscrewing slipstream, gyroscopic action, and {P-factor|pee factor}, the uneven bite of the propeller blades at a high angle of attack.',
                 'phak-5-30', 'phak-5-31', 'phak-5-32')
    v.shot('TEACH', 'Left-turning tendencies', 'Board: the four left-turning tendencies',
           'board', hfboard('Key terms', 'The left-turning tendencies', [
               item(c('k10', 'torque reaction', -0.2), 'Torque reaction', 'The engine turns the propeller; the airplane is pushed the other way'),
               item(c('k10', 'the corkscrewing slipstream', -0.2), 'Corkscrewing slipstream', 'Spirals back and strikes the vertical tail'),
               item(c('k10', 'gyroscopic action', -0.2), 'Gyroscopic action', 'The spinning propeller, when the nose pitches or yaws'),
               item(c('k10', '{P-factor|pee factor}', -0.2), 'P-factor', 'The descending blade takes a bigger bite at a high angle of attack')], cols=2),
           [k10])

    k11 = v.line('k11', 'Stability is how the airplane responds when it is disturbed. Static stability is its first tendency; dynamic stability is what it does over time. A stable airplane heads back, each swing smaller.', 'phak-5-14', 'phak-5-15')
    v.shot('TEACH', 'Stability', '3D from the side: after a gust, the airplane swings back toward its trimmed attitude, each swing smaller',
           'aero', aero('controls-stability', 'side', acts=[run(c('k11', 'Static stability', -0.3), 0)], hide=['tail'],
                        orbit=[ok(0, 0.15, 0.03), ok('@end', 0.3, 0.05)]),
           [k11], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = HFVideo(F + '/v3', 'hf-2-v3', 2, 3, 'How it works', 'What each control does, and why', music=2, poster=50.0)
    c = v.cue
    h1 = v.line('h1', 'Pull the control wheel back, and the elevator’s trailing edge rises. The air pushes the tail down, and the nose pitches up about the center of gravity. Push forward, and the opposite happens.', 'phak-6-5')
    v.shot('TEACH', 'Elevator', '3D from behind the tail, with the control wheel inset: pull back, the elevator rises, the nose pitches up; then push',
           'aero', aero('controls-pitch', 'tail', acts=[slide(c('h1', 'Pull the control wheel back', -0.3), 0.7, 1.4), slide(c('h1', 'Push forward', -0.3), -0.5, 1.6)],
                        cards={'gauges': [gauges(0, '@end', 'Control wheel')]}, zoom=[zk(0, 1.2)]),
           [h1], sfx=CRUISE)

    h2 = v.line('h2', 'Turn the wheel left. The left aileron rises and the right one goes down. The right wing gets more lift, the left wing less, and the airplane rolls left.', 'phak-6-3')
    v.shot('TEACH', 'Ailerons', '3D from behind, with the control wheel inset: the wheel turns left, the ailerons move opposite ways, the airplane rolls left',
           'aero', aero('controls-roll', 'rear', acts=[emph(c('h2', 'The left aileron', -0.1), 'ailL', 1.6), slide(c('h2', 'Turn the wheel left', -0.3), -0.5, 1.6)],
                        cards={'gauges': [gauges(0, '@end', 'Control wheel')]}),
           [h2], sfx=CRUISE)

    h3 = v.line('h3', 'Press the left pedal. The rudder swings left, the air pushes the tail right, and the nose yaws left. The rudder works better the faster you go.', 'phak-6-8')
    v.shot('TEACH', 'Rudder', '3D from above: the left pedal, the rudder swings, the nose yaws left about the vertical axis',
           'aero', aero('controls-yaw', 'top', acts=[slide(c('h3', 'Press the left pedal', -0.3), -0.6, 1.4)],
                        cards={'gauges': [gauges(0, '@end', 'Pedals')]}),
           [h3], sfx=CRUISE)

    h4 = v.line('h4', 'But the rudder’s main job is coordination. Roll with the ailerons alone, and the lowered aileron’s extra drag pulls the rising wing back, so the nose swings away from the turn. It is worst at low airspeed, with large aileron movements.', 'afh-3-11', 'phak-6-3', 'phak-6-4')
    h5 = v.line('h5', 'Rudder pressure in the direction of the turn, at the same time as the aileron, cancels it, and the ball stays centered.', 'afh-3-12', 'afh-5-8')
    v.shot('TEACH', 'Coordination', '3D from behind and above: ailerons alone (the nose swings out), then with rudder (the ball stays centred)',
           'aero', aero('controls-adverse', 'toprear', acts=[run(c('h4', 'Roll with the ailerons alone', -0.3), 0), run(c('h5', 'Rudder pressure', -0.3), 1)],
                        cards={'gauges': [gauges(0, '@end', 'Nose went', 'Ball')]}),
           [h4, h5], sfx=CRUISE)

    h6 = v.line('h6', 'Trim works opposite to what you might expect. For nose-up trim, the tab moves down, and the air pushing on it holds the elevator’s trailing edge up for you. Set the attitude and power first, then trim.', 'phak-6-10')
    v.shot('TEACH', 'Trim', '3D close to the tail with the side-view sketch: nose-up trim moves the tab down; the pressure you hold goes away',
           'aero', aero('controls-trim', 'trim', acts=[slide(c('h6', 'For nose-up trim', -0.2), 0.6, 3.0)],
                        cards={'inset': [[0, '@end']], 'gauges': [gauges(0, '@end', 'Pressure you hold', 'Trim')]}),
           [h6])

    h7 = v.line('h7', 'Stability comes from the design. The center of gravity is ahead of the center of lift, so the airplane is nose-heavy, and the tail pushes down to balance it. Slow down, and the tail pushes down less, so the nose drops and speed builds again.', 'phak-5-16')
    v.shot('TEACH', 'Pitch stability', '3D from the side: center of gravity, center of lift and the tail-down force; a gust, and the airplane swings back',
           'aero', aero('controls-stability', 'side', acts=[emph(c('h7', 'the tail pushes down', -0.2), 'tail', 2.0), run(c('h7', 'Slow down', -0.4), 0)],
                        orbit=[ok(0, 0.12, 0.03), ok('@end', 0.25, 0.04)]),
           [h7], sfx=CRUISE)

    h8 = v.line('h8', 'Design helps in roll and yaw too. Dihedral, the wingtips sitting higher than the roots, steadies the roll, and the fin behind the center of gravity points the nose into the relative wind, like a weathervane.', 'phak-5-18', 'phak-5-19')
    v.shot('TEACH', 'Roll and yaw stability', '3D from behind and below the tail: the wings’ upward angle and the fin',
           'aero', aero(view='rear', orbit=[ok(0, 0.05, -0.02), ok('@end', 0.35, 0.02)]),
           [h8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = HFVideo(F + '/v4', 'hf-2-v4', 2, 4, 'Watch it done', 'A straight climb and a coordinated turn', music=3, poster=55.0)
    c = v.cue
    w1 = v.line('w1', 'Let’s fly two things the way you will in the airplane: a full-power climb, and a coordinated turn.')
    w2 = v.line('w2', 'Full power, low airspeed and the nose high, like the climb after takeoff. Feet flat. Watch the nose: it creeps left of the dashed line, and the ball slides off center.', 'afh-3-19')
    v.shot('TEACH', 'Feet flat', '3D from above: full power, low speed, no rudder; the nose drifts left of the dashed line and the ball slides',
           'aero', aero('controls-left', 'top', cards={'gauges': [gauges(c('w2', 'Watch the nose', -0.4), '@end', 'Nose drifting', 'Ball')]}),
           [w1, w2], sfx=CRUISE)

    w3 = v.line('w3', 'Four effects are pushing it. Torque reaction: the engine turns the propeller clockwise, as you see it from the seat, so the airplane is pushed the other way. The corkscrewing slipstream wraps around the airplane and strikes the vertical tail. Gyroscopic action of the spinning propeller, whenever the nose pitches or yaws. And {P-factor|pee factor}: at a high angle of attack, the descending blade on the right takes a bigger bite of air than the rising blade on the left.',
                'phak-5-31', 'phak-5-32')
    v.shot('TEACH', 'Why it goes left', 'Board: the four left-turning tendencies, one at a time',
           'board', hfboard('Full power, low airspeed', 'Why the nose goes left', [
               item(c('w3', 'Torque reaction', -0.2), 'Torque reaction', 'Propeller one way, airplane pushed the other'),
               item(c('w3', 'The corkscrewing slipstream', -0.2), 'Corkscrewing slipstream', 'Strikes the vertical tail'),
               item(c('w3', 'Gyroscopic action', -0.2), 'Gyroscopic action', 'When the nose pitches or yaws'),
               item(c('w3', 'And {P-factor|pee factor}', -0.2), 'P-factor', 'Descending blade, on the right, bites harder')], cols=2),
           [w3])

    w4 = v.line('w4', 'Now add right rudder, a little at a time, until the nose holds straight and the ball centers.', 'afh-3-19')
    w5 = v.line('w5', 'These effects are strongest at high power and low airspeed. In slow flight, the closer you get to the stall, the more right rudder it takes.', 'afh-5-11')
    v.shot('TEACH', 'Right rudder', '3D from above: right rudder goes in until the nose holds straight and the ball centres',
           'aero', aero('controls-left', 'top', acts=[slide(c('w4', 'Now add right rudder', -0.2), 0.36, 3.5)],
                        cards={'gauges': [gauges(0, '@end', 'Nose drifting', 'Ball')]}),
           [w4, w5], sfx=CRUISE)

    w6 = v.line('w6', 'Next, the turn. Roll left with the ailerons alone. The nose swings right before it follows, and the ball slides.', 'phak-6-3')
    w7 = v.line('w7', 'Again, with left rudder going in at the same moment as the aileron. Now the nose leads into the turn, and the ball stays in the middle.', 'afh-3-12', 'afh-5-8')
    v.shot('TEACH', 'Roll in', '3D from behind and above: ailerons alone, then aileron and rudder together',
           'aero', aero('controls-adverse', 'toprear', acts=[run(c('w6', 'Roll left with the ailerons alone', -0.3), 0), run(c('w7', 'Again', -0.3), 1)],
                        cards={'gauges': [gauges(0, '@end', 'Nose went', 'Ball')]}),
           [w6, w7], sfx=CRUISE)

    w8 = v.line('w8', 'Once the bank is set, relax the aileron and rudder pressure, and hold a little back pressure, because a turn needs more lift to hold altitude.', 'phak-6-4')
    v.shot('TEACH', 'Hold the turn', '3D from behind: the airplane in a level, coordinated turn; the lift arrow tilts and grows',
           'aero', aero('turns-level', 'rear', acts=[slide(0, 20, 0.05), emph(c('w8', 'a turn needs more lift', -0.2), 'lift', 2.2)],
                        orbit=[ok(0, 0.05, 0.02), ok('@end', 0.18, 0.04)]),
           [w8], sfx=CRUISE)

    w9 = v.line('w9', 'So: in the climb, right rudder. In the turn, rudder with the aileron. And in both, keep the ball centered.', 'afh-3-19', 'afh-3-12')
    v.shot('TEACH', 'Summary', 'Board: what the climb and the turn showed',
           'board', hfboard('Watch it done', 'Coordinated, every time', [
               item(c('w9', 'in the climb', -0.2), 'Climb', 'High power, low speed: right rudder'),
               item(c('w9', 'In the turn', -0.2), 'Turn', 'Rudder with the aileron, same direction'),
               item(c('w9', 'keep the ball centered', -0.4), 'Always', 'Ball centred', tone='amber')], cols=3),
           [w9])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = HFVideo(F + '/v5', 'hf-2-v5', 2, 5, 'Mistakes and recap', 'Four mistakes with the controls', music=4, poster=40.0)
    c = v.cue
    m1 = v.line('m1', 'Four mistakes pilots make with the controls, and how to avoid each one.')
    m2 = v.line('m2', 'First: trying to turn with the rudder. The rudder does not turn the airplane; the bank does. Holding rudder to tighten a turn just skids it, and you feel pressed toward the outside. Bank with the ailerons, and use the rudder to keep the ball centered.', 'afh-3-11', 'afh-3-13', 'afh-5-8')
    v.shot('TEACH', 'Turning with the rudder', '3D from above: rudder alone yaws the nose, but the wings stay level',
           'aero', aero('controls-yaw', 'top', acts=[slide(c('m2', 'trying to turn with the rudder', -0.2), -0.7, 2.0)], hide=['rud']),
           [m1, m2], sfx=CRUISE)

    m3 = v.line('m3', 'Second: rolling with the ailerons and forgetting your feet. The nose swings away from the turn and the ball slides. Low and slow, in the traffic pattern, uncoordinated controls can lead to a spin. Rudder goes in with the aileron, in the same direction.', 'phak-6-3', 'afh-3-12')
    v.shot('TEACH', 'Forgetting your feet', '3D from behind and above: ailerons alone; the nose swings out and the ball slides',
           'aero', aero('controls-adverse', 'toprear', acts=[run(c('m3', 'rolling with the ailerons', -0.3), 0), run(c('m3', 'Low and slow', -0.3), 0)],
                        cards={'gauges': [gauges(0, '@end', 'Nose went', 'Ball')]}),
           [m3], sfx=CRUISE)

    m4 = v.line('m4', 'Third: too little right rudder in the climb. The FAA lists letting the airplane yaw in climbs, usually from not enough right rudder, as a common error. Keep the nose straight and the ball centered, and expect to add more right rudder as the airspeed falls.', 'afh-3-20', 'afh-5-11')
    v.shot('TEACH', 'Not enough right rudder', '3D from above: in the climb the nose drifts left until right rudder goes in',
           'aero', aero('controls-left', 'top', acts=[slide(c('m4', 'Keep the nose straight', -0.2), 0.36, 2.5)],
                        cards={'gauges': [gauges(0, '@end', 'Nose drifting', 'Ball')]}),
           [m4], sfx=CRUISE)

    m5 = v.line('m5', 'Fourth: trimming instead of flying. Trim does not set the attitude; you do. Set the attitude and power first, then trim away the pressure. If you find yourself holding back pressure for long, it is time to trim nose-up.', 'phak-6-10', 'afh-3-5')
    v.shot('TEACH', 'Trim last', '3D close to the tail: the pressure is held, then trimmed away',
           'aero', aero('controls-trim', 'trim', acts=[slide(c('m5', 'then trim away the pressure', -0.2), 0.6, 3.0)],
                        cards={'inset': [[0, '@end']], 'gauges': [gauges(0, '@end', 'Pressure you hold', 'Trim')]}),
           [m5])

    r1 = v.line('r1', 'To recap. The elevator pitches the airplane about the lateral axis, the ailerons roll it about the longitudinal axis, and the rudder yaws it about the vertical axis.', 'phak-5-12', 'phak-6-3', 'phak-6-5', 'phak-6-8')
    r2 = v.line('r2', 'Use rudder with aileron to cancel adverse yaw, and keep the ball centered.', 'afh-3-12')
    r3 = v.line('r3', 'At high power and low airspeed, hold right rudder against the left-turning tendencies.', 'afh-3-19', 'afh-5-11')
    r4 = v.line('r4', 'Trim to relieve pressure. Trimmed, a stable airplane tends to return to that attitude by itself.', 'phak-6-10', 'phak-5-14')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', hfboard('Module 2 recap', 'Controls, trim and stability', [
               item(c('r1', 'The elevator', -0.2), 'Elevator', 'Pitch, lateral axis'),
               item(c('r1', 'the ailerons', -0.2), 'Ailerons', 'Roll, longitudinal axis'),
               item(c('r1', 'the rudder', -0.2), 'Rudder', 'Yaw, vertical axis'),
               item(c('r2', off=-0.1), 'Coordination', 'Rudder with aileron; ball centred'),
               item(c('r3', off=-0.1), 'Climbs', 'Right rudder at high power, low speed'),
               item(c('r4', off=-0.1), 'Trim', 'Attitude and power first, then trim', tone='amber')], cols=3),
           [r1, r2, r3, r4])
    return v


VIDEOS = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in (sys.argv[1:] or VIDEOS):
        VIDEOS[int(n)]().save()
