"""Section 3 (How Airplanes Fly) videos, module 1: the four forces and drag (5 videos).
Writes content/flight/videos/01-forces/v1..v5/video.json. Facts: PHAK 25C ch. 4 and 5; AFH 3C ch. 3; ACS 6C Task I.F;
the 172S POH only where Section 3 already uses it (flagged VERIFY)."""
import sys
from hf import *

F = '01-forces'


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = HFVideo(F + '/v1', 'hf-1-v1', 1, 1, 'Why it matters', 'Four forces, every second of every flight', music=0, poster=24.0,
                verify=['68 knots as the 172S best-glide speed is the POH figure Section 3 cites (Section 3, engine failure); not re-checked against a POH copy here.'])
    c = v.cue
    a1 = v.line('a1', 'Every airplane in flight has four forces acting on it: lift, weight, thrust and drag.', 'phak-5-1')
    a2 = v.line('a2', 'Understanding those forces, and controlling them with power and the flight controls, is what the FAA calls essential to flight.', 'phak-5-1')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in cruise over farmland, the camera drifting slowly round from the front',
           'aero', aero(view='hero', orbit=[ok(0, -0.35, 0.02), ok('@end', 0.25, 0.06)]), [a1, a2], sfx=CRUISE)

    a3 = v.line('a3', 'Lift, made by the wing, holds the airplane up.', 'phak-5-1')
    a4 = v.line('a4', 'Weight, from gravity, pulls it down.', 'phak-5-2')
    a5 = v.line('a5', 'Thrust, from the propeller, pulls it forward.', 'phak-5-1')
    a6 = v.line('a6', 'And drag, the air resisting its motion, holds it back.', 'phak-5-1')
    v.shot('TEACH', 'The four forces', '3D from the side: lift, weight, thrust and drag arrows appear on the airplane as each is named',
           'aero', aero('forces-see', 'side', acts=[run(c('a3', 'Lift', -0.2), 0), run(c('a4', 'Weight', -0.2), 1), run(c('a5', 'Thrust', -0.2), 2), run(c('a6', 'drag', -0.2), 3)],
                        orbit=[ok(0, 0.42, 0.06), ok('@end', 0.18, 0.03)]),
           [a3, a4, a5, a6], sfx=CRUISE)

    a7 = v.line('a7', 'In steady, level flight they balance, so nothing changes: the airplane holds its speed and its altitude.', 'phak-5-2')
    a8 = v.line('a8', 'Push the throttle in, and thrust is now greater than drag. The airplane speeds up until drag grows to match it.', 'phak-5-3')
    a9 = v.line('a9', 'Bring the power back, and drag wins. The airplane slows until drag has fallen to match the smaller thrust.', 'phak-5-3')
    v.shot('TEACH', 'Balanced and unbalanced', '3D from the side: the throttle goes in, the thrust arrow grows and the card reads thrust greater than drag',
           'aero', aero('forces-power', 'side', acts=[slide(c('a8', 'Push the throttle in', -0.3), 1, 2.4)],
                        cards={'gauges': [gauges(0, '@end', 'Thrust vs drag')]}, orbit=[ok(0, 0.15, 0.04), ok('@end', 0.32, 0.05)]),
           [a7, a8])
    v.shot('TEACH', 'Balanced and unbalanced', '3D from the side: power comes back, the thrust arrow shrinks and drag is the bigger force',
           'aero', aero('forces-less', 'side', acts=[slide(c('a9', 'Bring the power back', -0.3), 0.42, 2.0)],
                        cards={'gauges': [gauges(0, '@end', 'Thrust vs drag')]}, orbit=[ok(0, -0.2, 0.04), ok('@end', -0.05, 0.03)]),
           [a9])

    a10 = v.line('a10', 'As it slows, the wing needs a bigger angle of attack to keep holding the airplane up. That is why the FAA asks for extra care at low power and low speed: keep going, and the wing reaches the angle where it stalls.', 'phak-5-3')
    v.shot('TEACH', 'Why it matters', '3D close on the wingtip: the angle between the wing and the oncoming air grows as the airplane slows',
           'aero', aero('stalls-cues', 'wing', acts=[slide(c('a10', 'the wing needs a bigger angle', -0.4), 11, 3.5), slide(c('a10', 'keep going', -0.2), 15, 2.5)],
                        orbit=[ok(0, 0.08, 0.03), ok('@end', 0.15, 0.04)], zoom=[zk(0, 1.22), zk('@end', 1.14)], hide=['hor']),
           [a10], sfx=CRUISE)

    a11 = v.line('a11', 'Drag changes with speed, too. Slow down, and induced drag climbs steeply. Speed up, and parasite drag takes over.', 'phak-5-8')
    a12 = v.line('a12', 'In between is the speed where total drag is least. It is also about the speed that glides farthest if the engine quits: {68|sixty-eight} knots in the 172S.', 'phak-5-5', 'afh-3-22', 'poh-glide')
    v.shot('TEACH', 'Drag and speed', '3D from the side with the drag-versus-airspeed card: slower grows the induced drag arrow, faster the parasite drag arrow, then the lowest point',
           'aero', aero('drag-slow', 'side', acts=[slide(c('a11', 'Slow down', -0.3), 54, 3.0), slide(c('a11', 'Speed up', -0.3), 126, 3.2), slide(c('a12', 'In between', -0.2), 68, 3.0)],
                        cards={'inset': [[0, '@end']]}, insetnum=[[c('a12', '{68|sixty-eight}', -0.6), '@end', 'kt']], rect=[0.32, 0.02, 0.97, 1], iw='500px'),
           [a11, a12])

    a13 = v.line('a13', 'This is checkride knowledge. The Private Pilot ACS lists aerodynamics as something you must understand, in the task on performance and limitations.', 'acs-aero')
    v.shot('TEACH', 'On the checkride', 'Board: the ACS task and its aerodynamics element',
           'board', hfboard('Private Pilot ACS, Task F', 'Performance and Limitations', [
               item(c('a13', 'lists aerodynamics', -0.6), 'Aerodynamics', 'Knowledge you must explain (PA.I.F.K3)', tone='amber'),
               item(c('a13', 'performance and limitations.', -0.2), 'Also in this task', 'Performance charts, factors affecting performance, weight and balance')], cols=2),
           [a13])

    a14 = v.line('a14', 'In this module: the key terms, how the forces balance and change, drag at different speeds, and the mistakes pilots make about all of it.')
    v.shot('SCENE', 'This module', '3D: the Cessna in cruise seen from behind and to the right',
           'aero', aero(view='hero', orbit=[ok(0, 0.9, 0.08), ok('@end', 1.1, 0.1)]), [a14], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = HFVideo(F + '/v2', 'hf-1-v2', 1, 2, 'Key terms', 'The words for the four forces and drag', music=1, poster=8.0)
    c = v.cue
    k1 = v.line('k1', 'Four forces, four definitions.')
    k2 = v.line('k2', 'Lift acts upward, at right angles to the flight path, through the center of lift.', 'phak-5-1')
    k3 = v.line('k3', 'Weight pulls straight down through the center of gravity, whatever the airplane’s attitude.', 'phak-5-2', 'phak-5-8')
    k4 = v.line('k4', 'Thrust is the forward force from the propeller, usually along the line from nose to tail.', 'phak-5-1')
    k5 = v.line('k5', 'And drag is the rearward force, along the line of the oncoming air, resisting the airplane’s motion.', 'phak-5-1')
    v.shot('TEACH', 'The four forces', '3D from the front quarter: each force arrow appears and pulses as it is defined',
           'aero', aero('forces-see', 'side', acts=[run(c('k2', 'Lift', -0.2), 0), run(c('k3', 'Weight', -0.2), 1), run(c('k4', 'Thrust', -0.2), 2), run(c('k5', 'drag', -0.2), 3)],
                        orbit=[ok(0, -0.5, 0.1), ok('@end', -0.3, 0.06)]),
           [k1, k2, k3, k4, k5], sfx=CRUISE)

    k6 = v.line('k6', 'The center of gravity is the point where all of the airplane’s weight can be thought of as concentrated. Lift acts through the center of lift.', 'phak-5-8')
    v.shot('TEACH', 'Center of gravity', '3D from the side: the center of gravity and center of lift marked on the airplane',
           'aero', aero('controls-stability', 'side', hide=['tail'], orbit=[ok(0, 0.2, 0.03), ok('@end', 0.32, 0.05)], zoom=[zk(0, 0.8)]),
           [k6], sfx=CRUISE)

    k7 = v.line('k7', 'Steady flight means the opposing forces cancel, so nothing speeds up or slows down. That holds in level cruise, and in a steady climb or glide too.', 'phak-5-2')
    v.shot('TEACH', 'Steady flight', '3D from the side: all four arrows on the airplane in level flight, then in a steady climb',
           'aero', aero('forces-see', 'side', acts=[run(0, 0), run(0, 1), run(0, 2), run(0, 3), put(c('k7', 'in a steady climb', -0.6), pitch=9, path=6)],
                        orbit=[ok(0, 0.1, 0.03), ok('@end', 0.25, 0.04)]),
           [k7], sfx=CRUISE)

    k8 = v.line('k8', 'Drag comes in two kinds. Parasite drag is all the drag that does nothing to help the airplane fly.', 'phak-5-6')
    k9 = v.line('k9', 'It has three parts: form drag, from the airplane’s shape; interference drag, where airflows meet, like at the wing root; and skin friction, from air rubbing along the surface.', 'phak-5-6')
    v.shot('TEACH', 'Parasite drag', 'Board: parasite drag and its three parts',
           'board', hfboard('Key terms', 'Parasite drag', [
               item(c('k9', 'form drag', -0.2), 'Form drag', 'From the shape: cowling, antennas, wheels'),
               item(c('k9', 'interference drag', -0.2), 'Interference drag', 'Where airflows meet, like the wing root'),
               item(c('k9', 'skin friction', -0.2), 'Skin friction', 'Air rubbing along the surface')], cols=3),
           [k8, k9])

    k10 = v.line('k10', 'Induced drag is the price of making lift. Air spills around each wingtip into a spinning vortex, and the harder the wing works, at low speed, the stronger they get.', 'phak-5-7', 'phak-5-9')
    v.shot('TEACH', 'Induced drag', '3D from behind and above: the wingtip vortex markers stream back, growing as the airplane slows',
           'aero', aero('drag-slow', 'toprear', acts=[slide(c('k10', 'the harder the wing works', -0.3), 52, 3.0)], hide=['lift', 'weight', 'thrust', 'par'],
                        orbit=[ok(0, 0.35, 0.0), ok('@end', 0.55, 0.05)], zoom=[zk(0, 1.05)]),
           [k10], sfx=CRUISE)

    k11 = v.line('k11', 'Add the two kinds together and you get total drag. It is lowest at one speed, where lift divided by drag is greatest. That point is called {L/D max|L over D max}.', 'phak-5-5')
    k12 = v.line('k12', 'Fly faster or slower than that, and total drag goes up.', 'phak-5-5', 'phak-5-8')
    v.shot('TEACH', 'Total drag', '3D from the side with the drag card: the airspeed moves to the bottom of the total-drag curve, then away on both sides',
           'aero', aero('drag-min', 'side', acts=[slide(0.6, 68, 4.0), slide(c('k12', 'Fly faster', -0.2), 92, 1.6), slide(c('k12', 'or slower', -0.2), 54, 2.2)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px'),
           [k11, k12])

    k13 = v.line('k13', 'Lift, weight, thrust and drag. Parasite and induced drag. And {L/D max|L over D max}. You will hear them in every video that follows.')
    v.shot('TEACH', 'Key terms', 'Board: the module’s key terms',
           'board', hfboard('Key terms', 'Forces and drag', [
               item(c('k13', 'Lift, weight, thrust and drag.', -0.6), 'The four forces', 'Lift, weight, thrust, drag'),
               item(c('k13', 'Parasite and induced drag.', -0.6), 'Two kinds of drag', 'Parasite (form, interference, skin friction) and induced'),
               item(c('k13', '{L/D max|L over D max}.', -0.6), 'L/D max', 'Least total drag, the best lift-to-drag ratio', tone='amber')], cols=3),
           [k13])
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = HFVideo(F + '/v3', 'hf-1-v3', 1, 3, 'How it works', 'Balanced, then unbalanced, then balanced again', music=2, poster=20.0)
    c = v.cue
    h1 = v.line('h1', 'Start in level cruise. Lift balances weight, thrust balances drag, and the airspeed and altitude stay where they are.', 'phak-5-2', 'phak-5-3')
    v.shot('TEACH', 'In balance', '3D from the front quarter: all four force arrows on the airplane in level cruise',
           'aero', aero('forces-see', 'side', acts=[run(0, 0), run(0, 1), run(0, 2), run(0, 3)], orbit=[ok(0, -0.45, 0.08), ok('@end', -0.25, 0.05)]),
           [h1], sfx=CRUISE)

    h2 = v.line('h2', 'Now add power. The thrust arrow grows at once. Thrust is greater than drag, so the airplane accelerates.', 'phak-5-3')
    h3 = v.line('h3', 'As long as thrust stays greater than drag, the airplane keeps accelerating. But as the speed builds, drag builds with it. When drag has grown to equal thrust again, the airspeed stops changing, at a new, higher value.', 'phak-5-3')
    v.shot('TEACH', 'More power', '3D from the side: the throttle goes in, thrust grows first, then the drag arrow grows with the speed until the card reads equal',
           'aero', aero('forces-power', 'side', acts=[slide(c('h2', 'Now add power.', -0.2), 1, 1.6)],
                        cards={'gauges': [gauges(0, '@end', 'Thrust vs drag')]}, orbit=[ok(0, 0.12, 0.04), ok('@end', 0.3, 0.05)]),
           [h2, h3], sfx=CRUISE)

    h4 = v.line('h4', 'Speed changes lift, too. At the same angle of attack, lift grows with the square of the airspeed: twice the speed, four times the lift.', 'phak-5-4')
    h5 = v.line('h5', 'So to stay level as you speed up, you lower the nose a little and reduce the angle of attack. Lower it too fast and you descend; too slowly and you climb.', 'phak-5-3', 'phak-5-4')
    v.shot('TEACH', 'More power', '3D at the wingtip: the shaded angle of attack shrinks as the airplane speeds up and the nose comes down',
           'aero', aero('stalls-cues', 'wing', acts=[slide(0, 8, 0.05), slide(c('h5', 'you lower the nose', -0.2), 3, 3.0)], hide=['hor'],
                        orbit=[ok(0, 0.08, 0.03), ok('@end', 0.15, 0.04)], zoom=[zk(0, 1.22), zk('@end', 1.14)]),
           [h4, h5], sfx=CRUISE)

    h6 = v.line('h6', 'Take power away, and it runs in reverse. Drag is now greater than thrust, so the airplane slows, and drag shrinks with the speed until it matches the smaller thrust.', 'phak-5-3')
    h7 = v.line('h7', 'To hold altitude while slowing, you raise the nose: a slower wing needs a bigger angle of attack to make the same lift. Slow down far enough, and that angle reaches the critical angle, where the wing stalls.', 'phak-5-3', 'phak-5-4')
    v.shot('TEACH', 'Less power', '3D from the side: power comes back, the thrust arrow shrinks, the airplane slows and its nose rises',
           'aero', aero('forces-less', 'side', acts=[slide(c('h6', 'Take power away', -0.2), 0.42, 1.6)],
                        cards={'gauges': [gauges(0, '@end', 'Thrust vs drag')]}, orbit=[ok(0, -0.15, 0.03), ok('@end', 0.05, 0.04)]),
           [h6, h7], sfx=CRUISE)

    h8 = v.line('h8', 'One refinement. In a climb, part of the weight acts backward, like extra drag; in a glide, part of it acts forward, like thrust. The forces still balance. They just tilt with the path.', 'phak-5-2')
    v.shot('TEACH', 'Climbs and glides', '3D from the side: the force arrows on the airplane in a steady climb, then in a glide',
           'aero', aero('forces-see', 'side', acts=[run(0, 0), run(0, 1), run(0, 2), run(0, 3), put(0, pitch=9, path=6), put(c('h8', 'in a glide', -0.4), pitch=-1, path=-5, thr=0.15)],
                        orbit=[ok(0, 0.05, 0.03), ok('@end', 0.18, 0.04)]),
           [h8], sfx=CRUISE)

    h9 = v.line('h9', 'So remember the pattern. Power decides whether you speed up or slow down. The angle of attack, set with the control wheel, keeps lift equal to weight at each new speed.', 'phak-5-3')
    v.shot('TEACH', 'The pattern', 'Board: what power does and what the angle of attack does',
           'board', hfboard('How it works', 'Power and angle of attack', [
               item(c('h9', 'Power decides', -0.2), 'Thrust more than drag', 'The airplane speeds up'),
               item(c('h9', 'or slow down.', -0.4), 'Drag more than thrust', 'The airplane slows down'),
               item(c('h9', 'The angle of attack', -0.2), 'Faster', 'Less angle of attack to stay level'),
               item(c('h9', 'at each new speed.', -0.8), 'Slower', 'More angle of attack to stay level', tone='amber')], cols=2),
           [h9])
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = HFVideo(F + '/v4', 'hf-1-v4', 1, 4, 'Watch it done', 'Slow down, speed up, find the least drag', music=3, poster=62.0,
                verify=['68 knots as the 172S best-glide speed is the POH figure Section 3 cites (Section 3, engine failure); not re-checked against a POH copy here.'])
    c = v.cue
    w1 = v.line('w1', 'Let\u2019s fly it, step by step. We start in level flight at {100|one hundred} knots, and we hold altitude the whole time, setting pitch and power as the speed changes.')
    v.shot('TEACH', 'Level at cruise', '3D from the side with the drag-versus-airspeed card: level flight at 100 knots, both drag arrows on the airplane',
           'aero', aero('drag-slow', 'side', cards={'inset': [[0, '@end']]}, insetnum=[[c('w1', '{100|one hundred} knots', -0.4), '@end', 'kt']],
                        rect=[0.32, 0.02, 0.97, 1], iw='500px', orbit=[ok(0, 0.1, 0.02), ok('@end', 0.2, 0.03)]),
           [w1], sfx=CRUISE)

    w2 = v.line('w2', 'Slow down toward {55|fifty-five} knots. To keep holding the airplane up, the wing needs a bigger angle of attack.', 'phak-5-3')
    w3 = v.line('w3', 'Watch the wingtips. The vortices grow stronger, and on the card, induced drag climbs with them. It takes energy to spin up that air, and that energy is drag. Parasite drag shrinks, because the airplane is pushing through the air more slowly.', 'phak-5-9', 'phak-5-7', 'phak-5-8')
    v.shot('TEACH', 'Slow', '3D from behind and above with the drag card: as the airplane slows, the wingtip vortices strengthen and the induced drag curve climbs',
           'aero', aero('drag-slow', 'toprear', acts=[slide(c('w2', 'Slow down', -0.3), 55, 4.0)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', hide=['lift', 'weight', 'thrust', 'par', 'ind'],
                        orbit=[ok(0, 0.4, 0.0), ok('@end', 0.6, 0.06)]),
           [w2, w3], sfx=CRUISE)

    w4 = v.line('w4', 'Now speed up toward {120|one hundred twenty} knots.')
    w5 = v.line('w5', 'Parasite drag grows with the square of the airspeed. Double the speed, and it is about four times as big.', 'phak-5-8')
    w6 = v.line('w6', 'Induced drag falls away, because the faster wing needs only a small angle of attack. Near the top of the speed range, total drag rises rapidly.', 'phak-5-8')
    v.shot('TEACH', 'Fast', '3D from the side with the drag card: as the airplane speeds up, the parasite drag arrow and curve climb and induced drag falls away',
           'aero', aero('drag-fast', 'side', acts=[slide(c('w4', 'speed up', -0.3), 120, 4.0), emph(c('w5', 'Parasite drag', -0.2), 'par', 2.4), emph(c('w6', 'Induced drag', -0.2), 'ind', 2.0)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', orbit=[ok(0, -0.1, 0.03), ok('@end', 0.05, 0.03)], zoom=[zk(0, 1.15)]),
           [w4, w5, w6], sfx=CRUISE)

    w7 = v.line('w7', 'Somewhere in between, the two curves cross, and total drag is at its lowest. That is {L/D max|L over D max}.', 'phak-5-5', 'phak-5-8')
    w8 = v.line('w8', 'For the 172S in this course, it sits at {68|sixty-eight} knots, the best-glide speed in its handbook. With the engine out, that speed carries you farthest. Glide faster or slower, and drag increases, so you cover less ground.', 'afh-3-22', 'poh-glide')
    v.shot('TEACH', 'Least drag', '3D from the side with the drag card: the airspeed settles at the bottom of the total-drag curve, 68 knots',
           'aero', aero('drag-min', 'side', acts=[slide(c('w7', 'Somewhere in between', -0.2), 68, 4.0)],
                        cards={'inset': [[0, '@end']]}, insetnum=[[c('w8', '{68|sixty-eight} knots', -0.4), '@end', 'kt']],
                        rect=[0.32, 0.02, 0.97, 1], iw='500px', orbit=[ok(0, 0.2, 0.03), ok('@end', 0.32, 0.05)]),
           [w7, w8], sfx=CRUISE)

    w9 = v.line('w9', 'Now notice the shape. Below that speed, slowing down makes total drag go up, not down, mostly because induced drag rises so steeply as you approach the stall.', 'phak-5-8')
    v.shot('TEACH', 'Least drag', '3D from the side with the drag card: below the bottom of the curve, total drag climbs again as the airplane slows',
           'aero', aero('drag-min', 'side', acts=[slide(0, 68, 0.05), slide(c('w9', 'Below that speed', -0.2), 52, 4.5), emph(c('w9', 'induced drag rises', -0.2), 'ind', 2.4)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', orbit=[ok(0, 0.32, 0.05), ok('@end', 0.42, 0.06)]),
           [w9], sfx=CRUISE)

    w10 = v.line('w10', 'So two kinds of drag pull against each other. Slow means induced drag. Fast means parasite drag. And in between is the one speed of least drag.', 'phak-5-8')
    v.shot('TEACH', 'What you saw', 'Board: slow, fast and the speed of least drag',
           'board', hfboard('Watch it done', 'Drag and airspeed', [
               item(c('w10', 'Slow means induced drag.', -0.8), 'Slow', 'Induced drag dominates'),
               item(c('w10', 'Fast means parasite drag.', -0.8), 'Fast', 'Parasite drag dominates'),
               item(c('w10', 'And in between', -0.2), 'In between', 'Least total drag: L/D max', tone='amber')], cols=3),
           [w10])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = HFVideo(F + '/v5', 'hf-1-v5', 1, 5, 'Mistakes and recap', 'Four mistakes about forces and drag', music=4, poster=40.0)
    c = v.cue
    m1 = v.line('m1', 'Four mistakes pilots make about forces and drag.')
    m2 = v.line('m2', 'First: thinking that balanced means all four forces are the same size. They are not. In level flight, lift and weight are larger than thrust and drag. Balanced means each opposing pair cancels.', 'phak-5-2')
    m2b = v.line('m2b', 'The arrows here only show which forces balance, not their real sizes.')
    v.shot('TEACH', 'Same size?', '3D from the front quarter: the four force arrows, drawn the same length, on the airplane in cruise',
           'aero', aero('forces-see', 'side', acts=[run(0, 0), run(0, 1), run(0, 2), run(0, 3), emph(c('m2', 'lift and weight', -0.2), 'lift', 1.6), emph(c('m2', 'lift and weight', 0.4), 'weight', 1.6),
                                                     emph(c('m2', 'thrust and drag', -0.2), 'thrust', 1.6), emph(c('m2', 'thrust and drag', 0.4), 'drag', 1.6)],
                        orbit=[ok(0, -0.4, 0.07), ok('@end', -0.18, 0.04)]),
           [m1, m2, m2b], sfx=CRUISE)

    m3 = v.line('m3', 'Second: believing a wing lifts only because the air over its curved top has farther to go. The FAA handbook points out that symmetrical wings, and even a flat paper airplane, make lift.', 'phak-4-8', 'phak-4-9')
    m4 = v.line('m4', 'Lift comes from the whole flow: lower pressure above the wing, and air turned downward behind it, which pushes the wing up in reaction.', 'phak-4-8')
    v.shot('TEACH', 'How a wing lifts', '3D at the wingtip: air markers flow over and under the wing section and leave it turned downward',
           'aero', aero('stalls-cues', 'wing', acts=[slide(0, 7, 0.05)], hide=['hor', 'aoa', 'rw', 'chord'],
                        orbit=[ok(0, 0.06, 0.02), ok('@end', 0.13, 0.03)], zoom=[zk(0, 1.2), zk('@end', 1.12)]),
           [m3, m4], sfx=CRUISE)

    m5 = v.line('m5', 'Third: assuming slower always means less drag. Near the stall, total drag climbs again, because induced drag rises so sharply.', 'phak-5-8')
    v.shot('TEACH', 'Slower, less drag?', '3D from the side with the drag card: below the bottom of the curve, total drag rises as the airplane slows',
           'aero', aero('drag-min', 'side', acts=[slide(0, 75, 0.05), slide(c('m5', 'Near the stall', -0.4), 51, 3.5)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', orbit=[ok(0, 0.25, 0.04), ok('@end', 0.35, 0.05)]),
           [m5], sfx=CRUISE)

    m6 = v.line('m6', 'Fourth, and the most dangerous: stretching a glide. With the engine out and the field looking far away, it is tempting to pull the nose up. The FAA calls not doing that a cardinal rule.', 'afh-3-23')
    m7 = v.line('m7', 'Pulling back below best-glide speed adds drag, so you land shorter, and you may stall.', 'afh-3-22', 'afh-3-23')
    v.shot('TEACH', 'Stretching a glide', '3D at the wingtip: the nose comes up, the angle of attack grows toward the stall and the airplane shakes',
           'aero', aero('stalls-cues', 'wing', acts=[slide(0, 5, 0.05), slide(c('m6', 'pull the nose up', -0.4), 12, 3.0), slide(c('m7', 'and you may stall', -0.6), 15.5, 2.0)],
                        hide=['hor'], orbit=[ok(0, 0.1, 0.03), ok('@end', 0.16, 0.04)], zoom=[zk(0, 1.22), zk('@end', 1.14)]),
           [m6, m7], sfx=CRUISE)

    r1 = v.line('r1', 'To recap. Lift, weight, thrust and drag act on every flight, and in steady flight the opposing pairs cancel.', 'phak-5-2')
    r2 = v.line('r2', 'Thrust greater than drag speeds you up; drag greater than thrust slows you down. The angle of attack keeps lift equal to weight.', 'phak-5-3')
    r3 = v.line('r3', 'Induced drag rules at low speed, parasite drag at high speed, and total drag is least at {L/D max|L over D max}, the best-glide speed.', 'phak-5-8', 'afh-3-22')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', hfboard('Module 1 recap', 'The four forces and drag', [
               item(c('r1', 'Lift, weight, thrust and drag', -0.2), 'Four forces', 'In steady flight, opposing pairs cancel'),
               item(c('r2', off=-0.1), 'Power', 'Thrust more than drag: faster. Less: slower'),
               item(c('r2', 'The angle of attack', -0.2), 'Angle of attack', 'Keeps lift equal to weight at each speed'),
               item(c('r3', off=-0.1), 'Two kinds of drag', 'Induced when slow, parasite when fast'),
               item(c('r3', 'total drag is least', -0.2), 'L/D max', 'Least drag, best glide', tone='amber'),
               item(c('r3', 'the best-glide speed.', -0.6), 'Never stretch a glide', 'Hold best-glide speed', tone='amber')], cols=2),
           [r1, r2, r3])
    return v


VIDEOS = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in (sys.argv[1:] or VIDEOS):
        VIDEOS[int(n)]().save()
