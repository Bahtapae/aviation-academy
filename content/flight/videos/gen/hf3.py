"""Section 3 (How Airplanes Fly) videos, module 3: angle of attack and stalls (5 videos).
Writes content/flight/videos/03-stalls/v1..v5/video.json. Facts: PHAK 25C ch. 5; AFH 3C ch. 5 and its glossary;
ACS 6C Tasks VII.A and VII.B; the 172S POH only for its stall warning horn, as Section 2 cites it (flagged VERIFY)."""
import sys
from hf import *

F = '03-stalls'
WARN = ['Stall warning']
# the wing view of the stall lessons, turned a little and pulled back so the whole airplane is in the picture
WING = dict(orbit=[ok(0, 0.08, 0.03), ok('@end', 0.15, 0.04)], zoom=[zk(0, 1.22), zk('@end', 1.14)])


def cues(acts, warn=True, inset=False, **kw):
    cards = {}
    if warn: cards['gauges'] = [gauges(0, '@end', *WARN)]
    if inset: cards['inset'] = [[0, '@end']]
    o = dict(WING); o.update(kw)
    return aero('stalls-cues', 'wing', acts=acts, cards=cards, hide=['hor'], **o)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = HFVideo(F + '/v1', 'hf-3-v1', 3, 1, 'Why it matters', 'The angle you cannot see', music=0, poster=40.0)
    c = v.cue
    a1 = v.line('a1', 'Loss of control in flight is the leading cause of fatal general aviation accidents in the United States, and a stall can lead to it if the angle of attack is not reduced. A wing can stall at any airspeed, in any attitude, at any power setting. The FAA calls stalls one of the most misunderstood areas of aerodynamics, because pilots often believe a stalled wing stops making lift.', 'afh-5-1', 'afh-5-9', 'afh-5-12', 'phak-5-25')
    a2 = v.line('a2', 'In fact, a stalled wing still makes some lift, just not enough. And it stalls when it exceeds its critical angle of attack, not when the airspeed drops below some number.', 'phak-5-25', 'phak-5-27')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in cruise, the camera drifting round from the front',
           'aero', aero(view='hero', orbit=[ok(0, -0.3, 0.02), ok('@end', 0.2, 0.05)]), [a1], sfx=CRUISE)

    a3 = v.line('a3', 'Raise the angle of attack, and lift grows, up to a point. Past the critical angle, the air can no longer follow the top of the wing. It separates, and lift drops sharply.', 'afh-5-9', 'phak-5-25')
    v.shot('TEACH', 'The critical angle', '3D at the wing: the angle of attack rises, the airflow follows the wing, then separates past the critical angle',
           'aero', cues([slide(c('a3', 'Raise the angle of attack', -0.3), 11, 3.0), slide(c('a3', 'Past the critical angle', -0.3), 18.5, 2.5)]),
           [a2, a3], sfx=CRUISE)

    a4 = v.line('a4', 'And the angle of attack is hard to see from the seat. Without an angle of attack indicator, the FAA calls it invisible. An airplane with its nose nearly level can be closer to a stall than one pointed steeply up.', 'afh-5-13', 'phak-5-27')
    v.shot('TEACH', 'You can’t see it', '3D: two airplanes frozen in time, one climbing steeply, one gliding; the angle of attack drawn on both',
           'aero', aero('stalls-frozen', 'pair', acts=[run(c('a4', 'An airplane with its nose nearly level', -0.3), 0)]),
           [a4], sfx=CRUISE)

    a5 = v.line('a5', 'The fix is simple, but pilots have lost control by reaching for power and altitude first. Lower the nose. The FAA calls reducing the angle of attack the most important action in any stall.', 'afh-5-15')
    v.shot('TEACH', 'Lower the nose', '3D at the wing: forward pressure lowers the angle of attack; the airflow reattaches and the warning stops',
           'aero', aero('stalls-recover', 'wing', acts=[slide(c('a5', 'Lower the nose', -0.3), 0.9, 2.5)], cards={'gauges': [gauges(0, '@end', *WARN)]}, hide=['hor'], **WING),
           [a5], sfx=CRUISE)

    a6 = v.line('a6', 'On the checkride, the ACS asks you to understand the aerodynamics of slow flight and stalls, to recognize a stall by sight, sound and feel, and to know the fundamentals of recovery.', 'acs-slow', 'acs-stall')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about angle of attack and stalls',
           'board', hfboard('Private Pilot ACS, Area VII', 'Slow flight and stalls', [
               item(c('a6', 'the aerodynamics of slow flight and stalls', -0.6), 'Aerodynamics', 'Angle of attack, airspeed, load factor, power, weight, attitude, yaw (PA.VII.A.K1, PA.VII.B.K1)'),
               item(c('a6', 'to recognize a stall', -0.3), 'Recognition', 'Impending and full stall, by sight, sound or feel (PA.VII.B.K2)'),
               item(c('a6', 'the fundamentals of recovery', -0.4), 'Recovery', 'Fundamentals of stall recovery (PA.VII.B.K4)', tone='amber')], cols=3),
           [a6])

    a7 = v.line('a7', 'In this module: the key terms, how a wing stalls, a stall and its recovery flown step by step, and the mistakes that catch pilots out.')
    v.shot('SCENE', 'This module', '3D: the Cessna in cruise seen from behind and to the right',
           'aero', aero(view='hero', orbit=[ok(0, 0.9, 0.08), ok('@end', 1.15, 0.1)]), [a7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = HFVideo(F + '/v2', 'hf-3-v2', 3, 2, 'Key terms', 'Chord, relative wind and the critical angle', music=1, poster=30.0,
                verify=['The 172S stall warning horn worked by air through an inlet in the left wing’s leading edge is the POH description Section 2 cites (POH pp. 4-10, 7-46); not re-checked against a POH copy here.'])
    c = v.cue
    k1 = v.line('k1', 'Four lines explain angle of attack. The chord line is a straight line through the wing, from the leading edge to the trailing edge.', 'afh-g-4', 'afh-5-9')
    k2 = v.line('k2', 'The flight path is the direction the airplane is actually moving.', 'afh-g-12')
    k3 = v.line('k3', 'The relative wind is the airflow the wing meets. It is parallel to the flight path, and opposite to it.', 'afh-g-12')
    k4 = v.line('k4', 'And the horizon is the reference for pitch attitude: how far the nose is above or below level.', 'afh-3-5')
    v.shot('TEACH', 'Four lines', '3D at the wing, with the wing-section card: the chord line, flight path, relative wind and horizon appear one at a time',
           'aero', aero('aoa-lines', 'wing', acts=[run(c('k1', 'The chord line', -0.2), 0), run(c('k2', off=-0.2), 1), run(c('k3', off=-0.2), 2), run(c('k4', off=-0.2), 3)],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', zoom=[zk(0, 1.1)]),
           [k1, k2, k3, k4], sfx=CRUISE)

    k5 = v.line('k5', 'Angle of attack is the acute angle between the chord line and the relative wind. Pitch attitude is a different angle, measured from the horizon, and the two are often not the same.', 'phak-5-2', 'afh-g-2')
    v.shot('TEACH', 'Angle of attack', '3D at the wing: the chord line and the relative wind picked, and the angle between them shaded',
           'aero', aero('aoa-pick', 'wing', acts=[pick(c('k5', 'the chord line', -0.3), ['chord', 'rw']), check(c('k5', 'the relative wind', -0.2))],
                        cards={'inset': [[0, '@end']]}, rect=[0.32, 0.02, 0.97, 1], iw='500px', zoom=[zk(0, 1.1)]),
           [k5], sfx=CRUISE)

    k6 = v.line('k6', 'The critical angle of attack is where the airflow separates and the wing stalls. It is about sixteen to twenty degrees, depending on the design, and it does not change with weight, load factor or density altitude.', 'phak-5-25', 'phak-5-27')
    k7 = v.line('k7', 'A stall is the sharp loss of lift that follows. The wing does not stop lifting entirely; it can no longer lift enough to hold the airplane up.', 'phak-5-25')
    v.shot('TEACH', 'Critical angle and stall', '3D at the wing: the angle of attack rises to the critical angle and past it',
           'aero', cues([slide(c('k6', 'The critical angle of attack', -0.3), 15.5, 3.5), slide(c('k7', 'A stall is', -0.3), 18.5, 2.0)], inset=True),
           [k6, k7], sfx=CRUISE)

    k8 = v.line('k8', 'Slow flight is flight at a low airspeed and a high angle of attack, where any more angle of attack, load factor or power reduction brings a stall warning.', 'afh-5-9')
    v.shot('TEACH', 'Slow flight', '3D at the wing: a high angle of attack, just short of the stall warning',
           'aero', cues([slide(0, 9, 0.05), slide(c('k8', 'a high angle of attack', -0.3), 12.5, 2.5)]),
           [k8], sfx=CRUISE)

    k9 = v.line('k9', 'The cues of an approaching stall: a stall warning, buffeting, softer controls that need bigger movements, a change in the sound of the air, and the seat-of-the-pants feel.', 'afh-5-13')
    k10 = v.line('k10', 'In the 172S, the stall warning is a horn worked by air drawn through a small opening in the left wing’s leading edge.', 'poh-horn')
    v.shot('TEACH', 'Stall cues', 'Board: the cues of an approaching stall, and the 172S stall warning',
           'board', hfboard('Key terms', 'Cues of an approaching stall', [
               item(c('k9', 'a stall warning', -0.2), 'Stall warning', 'A horn or light, or buffeting'),
               item(c('k9', 'buffeting', -0.2), 'Buffeting', 'The airflow starting to break away'),
               item(c('k9', 'softer controls', -0.2), 'Feel', 'Softer controls, bigger movements, slower response'),
               item(c('k9', 'a change in the sound', -0.2), 'Sound', 'The air sounds different'),
               item(c('k9', 'the seat-of-the-pants feel', -0.2), 'Kinesthesia', 'Seat-of-the-pants feel'),
               item(c('k10', off=-0.1), 'In the 172S', 'Air-operated horn, inlet in the left wing (POH, VERIFY)', tone='amber')], cols=3),
           [k9, k10])
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = HFVideo(F + '/v3', 'hf-3-v3', 3, 3, 'How it works', 'How a wing stalls, and unstalls', music=2, poster=30.0)
    c = v.cue
    h0 = v.line('h0', 'Here is what happens to the air over the wing as the angle of attack grows.')
    h1 = v.line('h1', 'At a small angle of attack, air flows smoothly over the top of the wing and follows it all the way back.', 'afh-5-9')
    h2 = v.line('h2', 'Raise the angle, and lift and drag both grow. To hold altitude as you slow down, you need a bigger angle, because lift depends on both airspeed and angle of attack.', 'afh-5-9', 'phak-5-3', 'phak-5-4')
    v.shot('TEACH', 'Attached flow', '3D at the wing: the airflow follows the top of the wing as the angle of attack rises',
           'aero', cues([slide(c('h2', 'Raise the angle', -0.3), 11, 4.0)], inset=True),
           [h0, h1, h2], sfx=CRUISE)

    h3 = v.line('h3', 'Near the critical angle, the flow begins to break away from the top of the wing. You feel buffeting, the controls get soft, and the stall warning sounds.', 'afh-5-13')
    h4 = v.line('h4', 'Past the critical angle, the flow separates over much of the wing. Lift drops sharply, and the airplane sinks even with the nose up.', 'phak-5-25')
    v.shot('TEACH', 'Separation', '3D at the wing, closer: the flow begins to break away, the airplane shakes, then the wing stalls',
           'aero', cues([slide(0, 11, 0.05), slide(c('h3', 'Near the critical angle', -0.3), 15.2, 2.5), slide(c('h4', 'Past the critical angle', -0.3), 18.5, 2.0)], inset=True,
                        orbit=[ok(0, 0.15, 0.04), ok('@end', 0.22, 0.05)], zoom=[zk(0, 1.12), zk('@end', 1.05)]),
           [h3, h4], sfx=CRUISE)

    h5 = v.line('h5', 'Recovery is the same idea in reverse. Push forward to bring the angle of attack below critical, until the warning stops. The flow reattaches, and the wing flies again.', 'afh-5-16')
    v.shot('TEACH', 'Unstall', '3D at the wing: forward pressure reduces the angle of attack and the airflow reattaches',
           'aero', aero('stalls-recover', 'wing', acts=[slide(c('h5', 'Push forward', -0.3), 0.9, 3.0)], cards={'inset': [[0, '@end']], 'gauges': [gauges(0, '@end', *WARN)]}, hide=['hor'], **WING),
           [h5], sfx=CRUISE)

    h6 = v.line('h6', 'Then roll the wings level, add power as needed, and return to the flight path you want, using rudder to stop any yaw, so a stall cannot develop into a spin.', 'afh-5-16')
    v.shot('TEACH', 'Recovery', 'Board: the stall recovery steps in order',
           'board', hfboard('Stall recovery', 'In this order', [
               item(c('h5', 'Push forward', -0.2), '1. Pitch nose-down', 'Reduce the angle of attack until the warning stops', tone='amber'),
               item(c('h6', 'roll the wings level', -0.2), '2. Roll wings level', 'Rudder stops any yaw'),
               item(c('h6', 'add power as needed', -0.2), '3. Power as needed', 'Promptly, but not before the nose is down'),
               item(c('h6', 'return to the flight path', -0.2), '4. Back to your flight path', 'Smoothly: avoid a second stall')], cols=2),
           [h6])

    h7 = v.line('h7', 'Because angle of attack depends on the flight path, not on where the nose points, a wing can stall at any attitude. A gliding airplane with a normal-looking nose can be close to the critical angle.', 'afh-5-12', 'afh-5-13')
    v.shot('TEACH', 'Any attitude', '3D: two airplanes frozen in time; the gliding one, nose nearly level, has the larger angle of attack',
           'aero', aero('stalls-frozen', 'pair', acts=[run(c('h7', 'a wing can stall at any attitude', -0.4), 0)]),
           [h7], sfx=CRUISE)

    h8 = v.line('h8', 'Most straight-wing airplanes are designed to stall at the wing root first, so the ailerons near the tips keep working. And most training airplanes drop the nose by themselves in a stall, which helps unstall the wing.', 'phak-5-25')
    v.shot('TEACH', 'Built to be gentle', '3D: the Cessna from behind and below, its wings and ailerons',
           'aero', aero(view='rear', orbit=[ok(0, 0.25, -0.02), ok('@end', 0.5, 0.03)]),
           [h8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = HFVideo(F + '/v4', 'hf-3-v4', 3, 4, 'Watch it done', 'A stall and its recovery, step by step', music=3, poster=50.0)
    c = v.cue
    w1 = v.line('w1', 'Let’s fly a stall the way you will practice it. First, clear the area with turns, looking for traffic. Pick an altitude that lets you finish no lower than {1,500|fifteen hundred} feet above the ground.', 'acs-stallskill')
    w2 = v.line('w2', 'Power to idle, and hold altitude as long as the wing can.')
    v.shot('TEACH', 'Set up', 'Board: clear the area, pick a safe altitude, power to idle',
           'board', hfboard('Before a practice stall', 'Set up', [
               item(c('w1', 'clear the area', -0.2), 'Clear the area', 'Clearing turns, look for traffic (PA.VII.B.S1)'),
               item(c('w1', '{1,500|fifteen hundred}', -0.3), 'Altitude', 'Finish no lower than 1,500 ft AGL (PA.VII.B.S2)', tone='amber'),
               item(c('w2', off=-0.1), 'Power', 'Idle; hold altitude')], cols=3),
           [w1, w2])

    w3 = v.line('w3', 'As the airspeed bleeds off, the wing needs a bigger angle of attack to hold altitude, so the nose comes up. Keep the wings level and the ball centered.', 'phak-5-3', 'acs-stallskill')
    w4 = v.line('w4', 'Watch for the cues. The controls feel softer and need bigger movements. The sound of the air changes. The stall warning comes on.', 'afh-5-13')
    w5 = v.line('w5', 'Buffeting starts as the airflow begins to break away.', 'afh-5-13')
    w6 = v.line('w6', 'Past the critical angle, the wing stalls and the airplane sinks with the nose still up. In a power-off stall the cues can be subtle: the wheel all the way back, and a high descent rate.', 'afh-5-15')
    v.shot('TEACH', 'Into the stall', '3D at the wing: the angle of attack rises step by step, the warning sounds, buffeting, then the stall',
           'aero', cues([slide(c('w3', 'the nose comes up', -0.4), 10, 4.0), slide(c('w4', 'The stall warning', -0.3), 13.5, 2.0),
                         slide(c('w5', off=-0.2), 15.2, 1.5), slide(c('w6', 'Past the critical angle', -0.3), 18.5, 2.0)], inset=True),
           [w3, w4, w5, w6], sfx=CRUISE)

    w7 = v.line('w7', 'Recover. Forward pressure first, to reduce the angle of attack, until the warning stops. Then wings level, power as needed, and back to the flight path you want, smoothly, so you don’t pull into a second stall.', 'afh-5-16', 'afh-5-18')
    v.shot('TEACH', 'Recover', '3D at the wing: forward pressure, the warning stops and the airflow reattaches',
           'aero', aero('stalls-recover', 'wing', acts=[slide(c('w7', 'Forward pressure first', -0.3), 0.9, 2.5)], cards={'inset': [[0, '@end']], 'gauges': [gauges(0, '@end', *WARN)]}, hide=['hor'], **WING),
           [w7], sfx=CRUISE)

    w8 = v.line('w8', 'One more look at why the nose can fool you. Two airplanes, with the same nose attitude. One flies level; the other is descending. The descending one meets the air from below, so its angle of attack is larger, even though the noses match.', 'phak-5-2', 'afh-g-12')
    v.shot('TEACH', 'Same nose, different angle', '3D: two airplanes with the same nose attitude, one level and one descending; the angles of attack drawn on both',
           'aero', aero('aoa-compare', 'pair', phase='predict', acts=[trynow(c('w8', 'The descending one', -0.3))]),
           [w8], sfx=CRUISE)

    w9 = v.line('w9', 'So: the cues come before the stall, the stall comes at the critical angle, and the recovery always starts by reducing the angle of attack.', 'afh-5-13', 'phak-5-25', 'afh-5-15')
    v.shot('TEACH', 'Summary', 'Board: what the stall showed',
           'board', hfboard('Watch it done', 'Cues, stall, recovery', [
               item(c('w9', 'the cues come before the stall', -0.4), 'Cues', 'Soft controls, sound, warning, buffet'),
               item(c('w9', 'the stall comes at the critical angle', -0.4), 'Stall', 'At the critical angle of attack'),
               item(c('w9', 'the recovery always starts', -0.4), 'Recovery', 'Reduce the angle of attack first', tone='amber')], cols=3),
           [w9])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = HFVideo(F + '/v5', 'hf-3-v5', 3, 5, 'Mistakes and recap', 'Four mistakes about stalls', music=4, poster=40.0)
    c = v.cue
    m1 = v.line('m1', 'Four mistakes about stalls that catch real pilots.')
    m2 = v.line('m2', 'First: thinking a stall happens only at low airspeed, or only with the nose high. The critical angle can be exceeded at any airspeed, in any attitude, at any power setting.', 'afh-5-12')
    v.shot('TEACH', 'Any speed, any attitude', '3D: two airplanes frozen in time; the one with the lower nose is closer to the stall',
           'aero', aero('stalls-frozen', 'pair', acts=[run(c('m2', 'The critical angle', -0.3), 0)]),
           [m1, m2], sfx=CRUISE)

    m3 = v.line('m3', 'Second: forgetting what a turn does. Bank steeply, and the load factor and the stall speed both go up. In a level, {60|sixty}-degree bank, the stall speed is about {41|forty-one} percent higher. The published stall speed only holds in unaccelerated, coordinated flight, at one weight.', 'afh-5-9', 'afh-5-13', 'phak-5-27')
    v.shot('TEACH', 'Steep turns', '3D from behind: as the bank steepens, the lift needed grows',
           'aero', aero('turns-stall', 'rear', acts=[slide(c('m3', 'Bank steeply', -0.3), 55, 3.5)], orbit=[ok(0, 0.05, 0.02), ok('@end', 0.15, 0.04)]),
           [m3], sfx=CRUISE)

    m4 = v.line('m4', 'Third: trying to save altitude first. The FAA lists recovering with power before reducing the angle of attack as a common error, and pilots who held the nose up have lost control. Lower the nose first.', 'afh-5-21', 'afh-5-15')
    v.shot('TEACH', 'Nose first', '3D at the wing: the wing stays stalled until forward pressure lowers the angle of attack',
           'aero', aero('stalls-recover', 'wing', acts=[slide(c('m4', 'Lower the nose first', -0.3), 0.9, 2.5)], cards={'gauges': [gauges(0, '@end', *WARN)]}, hide=['hor'], **WING),
           [m4], sfx=CRUISE)

    m5 = v.line('m5', 'Fourth: picking up a dropping wing with aileron while still stalled. Reduce the angle of attack before you roll level, and use rudder to stop any yaw, so the stall cannot become a spin.', 'afh-5-21', 'afh-5-15', 'afh-5-16')
    v.shot('TEACH', 'Wings level second', '3D at the wing: the stalled wing shakes; the nose comes down before anything else',
           'aero', cues([slide(0, 18.5, 0.05)]),
           [m5], sfx=CRUISE)

    r1 = v.line('r1', 'To recap. Angle of attack is the angle between the chord line and the relative wind, and the relative wind comes from the flight path, not from the nose.', 'phak-5-2', 'afh-g-12')
    r2 = v.line('r2', 'Every wing stalls at its critical angle of attack, whatever the speed, weight or attitude, and in a steep turn it gets there at a higher airspeed.', 'phak-5-27', 'afh-g-5', 'afh-5-9')
    r3 = v.line('r3', 'Know the cues: the warning, buffeting, soft controls, the sound and the feel.', 'afh-5-13')
    r4 = v.line('r4', 'And to recover, reduce the angle of attack first. Then level the wings, add power, and fly back to the path you want.', 'afh-5-16')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', hfboard('Module 3 recap', 'Angle of attack and stalls', [
               item(c('r1', 'Angle of attack', -0.2), 'Angle of attack', 'Chord line to relative wind'),
               item(c('r1', 'the relative wind comes from the flight path', -0.4), 'Relative wind', 'From the flight path, not the nose'),
               item(c('r2', off=-0.1), 'Critical angle', 'Same angle at any speed, weight or attitude'),
               item(c('r3', off=-0.1), 'Cues', 'Warning, buffet, soft controls, sound, feel'),
               item(c('r4', off=-0.1), 'Recovery', 'Reduce the angle of attack first', tone='amber')], cols=3),
           [r1, r2, r3, r4])
    return v


VIDEOS = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in (sys.argv[1:] or VIDEOS):
        VIDEOS[int(n)]().save()
