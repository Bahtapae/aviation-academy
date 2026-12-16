"""Section 3 (How Airplanes Fly) videos, module 4: turns, load factor and flaps (5 videos).
Writes content/flight/videos/04-turns/v1..v5/video.json. Facts: PHAK 25C ch. 5 (Forces in Turns, Load Factors) and
ch. 6 (Flaps); AFH 3C ch. 3 (turns), ch. 5 (angle of attack, accelerated and cross-control stalls), ch. 9 (Use of
Flaps, go-around) and ch. 10 (steep turns); ACS 6C Task V.A. The 172S POH only for its maneuvering speeds and flap
limits, as Section 3 cites them (flagged VERIFY)."""
import sys
from hf import *

F = '04-turns'
POH_VERIFY = ('172S numbers (VA 105 KIAS at 2,550 lb and 90 KIAS at 1,900 lb; flaps 10° below 110 KIAS, beyond 10° below '
              '85 KIAS; white arc 40 to 85 KIAS; single-slot flaps) are the POH values Section 3 already cites; not re-checked '
              'against a POH copy here.')
REAR = dict(orbit=[ok(0, 0.02, 0.01), ok('@end', 0.1, 0.03)])


def turn(step, acts, lf=None, bank=None, inset=True, **kw):
    """the rear view of a turns step; lf/bank: [t0, t1] windows when the voice says the load factor or the bank"""
    only, gn = [], []
    for w in (lf or []):
        gn.append([w[0], w[1], 'Load factor'])
    for w in (bank or []):
        gn.append([w[0], w[1], 'Bank'])
    if lf: only.append('Load factor')
    if bank: only.append('Bank')
    cards = {}
    if inset: cards['inset'] = [[0, '@end']]
    if only: cards['gauges'] = [gauges(0, '@end', *only)]
    o = dict(REAR); o.update(kw)
    return aero(step, 'rear', acts=acts, cards=cards, gaugenum=gn or None, **o)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = HFVideo(F + '/v1', 'hf-4-v1', 4, 1, 'Why it matters', 'More bank, more load', music=0, poster=30.0, verify=[POH_VERIFY])
    c = v.cue
    a1 = v.line('a1', 'Every turn you make changes the load on the wings. Bank the airplane, and its lift tilts with the wings. To hold your altitude, the wings must make more lift, and you feel it, pressed down into your seat.', 'phak-5-22', 'phak-5-23', 'phak-5-33')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in cruise, the camera drifting round from the front',
           'aero', aero(view='hero', orbit=[ok(0, -0.3, 0.02), ok('@end', 0.15, 0.05)]), [a1], sfx=CRUISE)

    a2 = v.line('a2', 'In a level, {60|sixty}-degree bank, the wings carry twice the airplane’s weight: a load factor of {2 G|two G}. Just ten degrees more adds about another G.', 'phak-5-34')
    v.shot('TEACH', 'Load factor', '3D from behind: the bank steepens to 60 degrees while the airplane holds altitude; the lift arrow grows',
           'aero', turn('turns-level', [slide(c('a2', 'In a level', -0.3), 60, 3.2), emph(c('a2', 'the wings carry twice', -0.2), 'lift', 2.2)],
                        lf=[[c('a2', '{2 G|two G}', -0.5), '@end']]),
           [a2], sfx=CRUISE)

    a3 = v.line('a3', 'And the more load the wing carries, the higher its stall speed. Steepen a turn, and the wing can stall at an airspeed that would be perfectly safe in straight flight. The FAA says that kind of sudden loss of control, in a steep turn near the ground, has caused many accidents.', 'phak-5-33', 'phak-5-35')
    v.shot('TEACH', 'Stall speed rises', '3D from behind: a steep turn; the lift the wing must make grows with the bank',
           'aero', turn('turns-stall', [slide(c('a3', 'Steepen a turn', -0.3), 58, 3.0)]),
           [a3], sfx=CRUISE)

    a4 = v.line('a4', 'That is why steep turns close to the ground are risky. The FAA says a skidding stall is most likely in the traffic pattern, in a poorly planned turn from base to final. The safest fix for an overshoot there is a go-around.', 'afh-5-20')
    v.shot('TEACH', 'Low and steep', '3D from behind and to the side: the Cessna in a medium turn',
           'aero', turn('turns-level', [slide(0, 30, 0.05)], inset=False, orbit=[ok(0, 0.35, 0.02), ok('@end', 0.6, 0.05)], zoom=[zk(0, 1.0), zk('@end', 0.92)]),
           [a4], sfx=CRUISE)

    a5 = v.line('a5', 'Flaps change the wing again. They let it make more lift, and more drag, so you can approach slower and steeper, see the runway over a lower nose, and land in a shorter distance.', 'phak-6-8', 'afh-9-1')
    v.shot('TEACH', 'Flaps', '3D at the right wing: the flaps run down to 30 degrees',
           'aero', aero('flaps-move', 'flap', acts=[seg(c('a5', 'Flaps change the wing', -0.2), 10), seg(c('a5', 'more lift', -0.2), 20), seg(c('a5', 'more drag', -0.2), 30)]),
           [a5], sfx=CRUISE)

    a6 = v.line('a6', 'On the checkride, the ACS asks you to explain the aerodynamics of steep turns: coordination, the overbanking tendency, maneuvering speed and weight, load factor and accelerated stalls, and the rate and radius of turn. Then you fly one, at about {45|forty-five} degrees of bank.', 'acs-steepturn')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about turns and load factor',
           'board', hfboard('Private Pilot ACS, Area V, Task A', 'Steep Turns', [
               item(c('a6', 'coordination', -0.2), 'Coordination', 'Maintaining coordinated flight (PA.V.A.K2a)'),
               item(c('a6', 'the overbanking tendency', -0.2), 'Overbanking', 'Overbanking tendencies (K2b)'),
               item(c('a6', 'maneuvering speed and weight', -0.2), 'Maneuvering speed', 'Including the impact of weight changes (K2c)'),
               item(c('a6', 'load factor and accelerated stalls', -0.2), 'Load factor', 'Load factor and accelerated stalls (K2d)'),
               item(c('a6', 'the rate and radius of turn', -0.2), 'Rate and radius', 'Rate and radius of turn (K2e)'),
               item(c('a6', '{45|forty-five}', -0.5), 'Skill', 'A full circle at about 45° of bank (PA.V.A.S3)', tone='amber')], cols=3),
           [a6])

    a7 = v.line('a7', 'In this module: the key terms, how turns and flaps work, a steep turn and a flap approach flown step by step, and the mistakes to avoid.')
    v.shot('SCENE', 'This module', '3D: the Cessna in cruise seen from behind and to the right',
           'aero', aero(view='hero', orbit=[ok(0, 0.9, 0.08), ok('@end', 1.15, 0.1)]), [a7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = HFVideo(F + '/v2', 'hf-4-v2', 4, 2, 'Key terms', 'Load factor, maneuvering speed and flaps', music=1, poster=20.0, verify=[POH_VERIFY])
    c = v.cue
    k1 = v.line('k1', 'Lift acts at right angles to the wings, so in a bank it tilts. Its vertical component holds the airplane up. Its horizontal component pulls the airplane around the turn.', 'phak-5-22')
    v.shot('TEACH', 'Two parts of lift', '3D from behind: the airplane banks; the lift arrow splits into a vertical and a horizontal part',
           'aero', turn('turns-tilt', [slide(c('k1', 'so in a bank it tilts', -0.4), 30, 2.5), emph(c('k1', 'Its vertical component', -0.2), 'vert', 1.8),
                                       emph(c('k1', 'Its horizontal component', -0.2), 'horiz', 1.8)]),
           [k1], sfx=CRUISE)

    k2 = v.line('k2', 'Load factor is the load the wings carry, compared with the airplane’s weight, in G. A load factor of three means a load three times the weight.', 'phak-5-33')
    k3 = v.line('k3', 'The limit load factor is the most the airplane is designed to take. For a normal category airplane, that is {3.8|three point eight} G. A level turn at {75|seventy-five} degrees of bank goes past it.', 'phak-5-34', 'afh-10-2')
    v.shot('TEACH', 'Load factor', 'Board: load factor and the limit load factor',
           'board', hfboard('Key terms', 'Load factor', [
               item(c('k2', 'Load factor is', -0.2), 'Load factor', 'Load on the wings ÷ weight, in G'),
               item(c('k2', 'A load factor of three', -0.2), 'Example', '3 G = a load three times the weight'),
               item(c('k3', 'The limit load factor', -0.2), 'Limit load factor', 'The most it is designed for'),
               item(c('k3', '{3.8|three point eight}', -0.5), 'Normal category', '3.8 G', tone='amber'),
               item(c('k3', '{75|seventy-five}', -0.5), 'Too steep', 'A level 75° bank goes past it')], cols=2),
           [k2, k3])

    k4 = v.line('k4', 'Maneuvering speed, {VA|V-A}, is the speed below which you can move one flight control, once, to full deflection, in smooth air, without risk of damage. It goes down as weight goes down. In the 172S it is {105|one hundred five} knots at {2,550|twenty-five fifty} pounds, but only {90|ninety} knots at {1,900|nineteen hundred}.', 'phak-5-35', 'afh-5-19', 'acs-steepturn', 'poh-va')
    v.shot('TEACH', 'Maneuvering speed', 'Board: maneuvering speed, and the 172S values',
           'board', hfboard('Key terms', 'Maneuvering speed (VA)', [
               item(c('k4', 'is the speed below which', -0.2), 'VA', 'One control, once, full deflection, smooth air, no damage'),
               item(c('k4', 'It goes down as weight goes down', -0.2), 'Weight', 'Lighter airplane, lower VA'),
               item(c('k4', '{105|one hundred five} knots', -0.3), '172S, 2,550 lb', '105 KIAS (POH, VERIFY)', tone='amber'),
               item(c('k4', '{90|ninety} knots', -0.3), '172S, 1,900 lb', '90 KIAS (POH, VERIFY)', tone='amber')], cols=2),
           [k4])

    k5 = v.line('k5', 'An accelerated stall is a stall at more than one G, as in a steep turn or an abrupt pull. It comes at a higher airspeed than the published stall speed.', 'afh-5-19', 'afh-5-9')
    k6 = v.line('k6', 'The overbanking tendency: in a steep turn, the outside wing travels faster and makes more lift, so the bank tends to keep steepening. You hold a little opposite aileron.', 'afh-3-14')
    v.shot('TEACH', 'Steep turns', '3D from behind: a steep, level turn; the lift the wing must make grows',
           'aero', turn('turns-stall', [slide(c('k5', 'as in a steep turn', -0.3), 55, 3.0)]),
           [k5, k6], sfx=CRUISE)

    k7 = v.line('k7', 'Flaps are high-lift devices on the trailing edge of the wing. They increase both lift and induced drag at any given angle of attack. The 172S has single-slot flaps that move back and down.', 'phak-6-8', 'poh-flaps')
    k8 = v.line('k8', 'Its limits: up to ten degrees below {110|one hundred ten} knots, and more than ten only below {85|eighty-five}.', 'poh-flaps')
    v.shot('TEACH', 'Flaps', '3D at the right wing: the flaps run down in steps; the flap speed limit shows as the voice says it',
           'aero', aero('flaps-move', 'flap', acts=[seg(c('k7', 'They increase both lift', -0.2), 10), seg(c('k8', 'and more than ten', -0.2), 20), seg(c('k8', '{85|eighty-five}', 0.4), 30)],
                        cards={'gauges': [gauges(0, '@end', 'Flap limit')]},
                        gaugenum=[[c('k8', '{110|one hundred ten}', -0.5), c('k8', 'and more than ten', -0.3), 'Flap limit'], [c('k8', '{85|eighty-five}', -0.4), '@end', 'Flap limit']]),
           [k7, k8], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = HFVideo(F + '/v3', 'hf-4-v3', 4, 3, 'How it works', 'Why a turn needs more lift, and what flaps change', music=2, poster=40.0)
    c = v.cue
    h1 = v.line('h1', 'Watch what happens if you bank and change nothing else. Lift tilts with the wings. Its vertical part is now smaller than the weight, so the airplane starts to sink.', 'phak-5-23')
    v.shot('TEACH', 'Bank, nothing else', '3D from behind: the airplane banks with the same total lift, and starts to descend',
           'aero', turn('turns-tilt', [slide(c('h1', 'Lift tilts', -0.3), 35, 2.5), emph(c('h1', 'Its vertical part', -0.2), 'vert', 2.0)]),
           [h1], sfx=CRUISE)

    h2 = v.line('h2', 'To hold altitude, add back pressure. A bigger angle of attack makes more lift, until its vertical part equals the weight again.', 'phak-5-23')
    h3 = v.line('h3', 'More lift means more induced drag, so the airspeed falls unless you add power. The steeper the bank, the more of both you need.', 'phak-5-23')
    h4 = v.line('h4', 'The load factor in a level turn depends only on the bank. At {30|thirty} degrees it is about {1.15|one point one five} G. At {45|forty-five}, {1.41|one point four one}. At {60|sixty}, {2|two}. Beyond that it climbs fast.', 'afh-10-2', 'phak-5-34')
    v.shot('TEACH', 'Load factor', '3D from behind: a level turn steepened to 30, 45 and 60 degrees; the lift arrow grows and the load factor shows as it is said',
           'aero', turn('turns-level', [slide(c('h2', 'add back pressure', -0.3), 20, 2.0), emph(c('h2', 'its vertical part', -0.2), 'vert', 1.8),
                                        slide(c('h4', '{30|thirty} degrees', -0.9), 30, 0.8), slide(c('h4', '{45|forty-five}', -0.9), 45, 0.8), slide(c('h4', '{60|sixty}', -0.9), 60, 0.8)],
                        lf=[[c('h4', '{1.15|one point one five}', -0.6), c('h4', '{45|forty-five}', -0.9)], [c('h4', '{1.41|one point four one}', -0.6), c('h4', '{60|sixty}', -0.9)],
                            [c('h4', '{2|two}', -0.4), '@end']],
                        bank=[[c('h4', '{30|thirty} degrees', -0.4), c('h4', '{45|forty-five}', -0.9)], [c('h4', '{45|forty-five}', -0.4), c('h4', '{60|sixty}', -0.9)], [c('h4', '{60|sixty}', -0.4), '@end']]),
           [h2, h3, h4], sfx=CRUISE)

    h5 = v.line('h5', 'Stall speed rises with the square root of the load factor. At {2 G|two G}, it is about {41|forty-one} percent higher. An airplane that stalls at {50|fifty} knots in level flight stalls at about {70|seventy} in a {60|sixty}-degree bank.', 'afh-5-9', 'afh-10-2')
    h6 = v.line('h6', 'The critical angle of attack has not changed. The wing just reaches it at a higher airspeed, because it has to make more lift.', 'phak-5-27', 'afh-5-9')
    v.shot('TEACH', 'Stall speed in a turn', 'Board: load factor and stall speed, with the FAA’s example',
           'board', hfboard('How it works', 'Stall speed in a level turn', [
               item(c('h5', 'Stall speed rises', -0.2), 'Rule', 'Stall speed rises with √(load factor)'),
               item(c('h5', '{41|forty-one} percent', -0.3), 'At 2 G', 'About 41% higher'),
               item(c('h5', '{50|fifty} knots', -0.3), 'Level flight', 'Stalls at 50 kt (FAA example)'),
               item(c('h5', 'about {70|seventy}', -0.3), '60° bank', 'Stalls at about 70 kt'),
               item(c('h6', off=-0.1), 'Same wing', 'Same critical angle, higher airspeed', tone='amber')], cols=2),
           [h5, h6])

    h7 = v.line('h7', 'Flaps change the wing’s shape. They add camber, and flaps that slide back on tracks add wing area too, so the wing makes more lift and more drag at the same angle of attack.', 'phak-6-8', 'phak-6-9')
    h8 = v.line('h8', 'The first part of their travel, up to about {15|fifteen} degrees, mostly adds lift. Beyond that, they add a lot of drag.', 'afh-9-2')
    v.shot('TEACH', 'Flaps', '3D at the right wing: the flaps run back and down in steps',
           'aero', aero('flaps-move', 'flap', acts=[seg(c('h7', 'They add camber', -0.2), 10), seg(c('h8', 'Beyond that', -0.2), 20), seg(c('h8', 'a lot of drag', -0.4), 30)]),
           [h7, h8], sfx=CRUISE)

    h9 = v.line('h9', 'On approach, that drag lets you come down a steeper path without gaining speed, and the extra lift lets the nose sit lower, so you see the runway better.', 'afh-9-1')
    v.shot('TEACH', 'On approach', '3D: two approaches side by side at the same speed and power, flaps up and full flaps; both paths drawn on the card',
           'aero', aero('flaps-approach', 'pair', phase='predict', acts=[trynow(0.3), run(c('h9', 'a steeper path', -0.3), 0)], cards={'inset': [[0, '@end']]},
                        tags=[{'t': [0, '@end'], 'a': 'A: flaps up', 'b': 'B: full flaps'}], ipos='right', zoom=[zk(0, 0.85)]),
           [h9], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = HFVideo(F + '/v4', 'hf-4-v4', 4, 4, 'Watch it done', 'A steep turn, then a flap approach', music=3, poster=45.0)
    c = v.cue
    w1 = v.line('w1', 'Let’s fly a steep turn the way the ACS asks for it. Clear the area first, with a good look around for traffic.', 'acs-steepturn')
    w2 = v.line('w2', 'Set the airspeed: the manufacturer’s recommended speed, or one no faster than maneuvering speed.', 'acs-steepturn')
    v.shot('TEACH', 'Set up', 'Board: clear the area and set the entry speed',
           'board', hfboard('Steep turn', 'Set up', [
               item(c('w1', 'Clear the area', -0.2), 'Clear the area', 'Look for traffic (PA.V.A.S1)'),
               item(c('w2', 'Set the airspeed', -0.2), 'Entry speed', 'Recommended speed, or no faster than VA (PA.V.A.S2)', tone='amber')], cols=2),
           [w1, w2])

    w3 = v.line('w3', 'Roll into a coordinated turn with about {45|forty-five} degrees of bank. As the bank steepens, add back pressure to hold altitude, and power to hold the airspeed.', 'acs-steepturn', 'afh-10-2')
    w4 = v.line('w4', 'Hold the bank with a little opposite aileron against the overbanking tendency, and keep the ball centered with rudder.', 'afh-3-14', 'afh-10-2')
    v.shot('TEACH', 'Roll in', '3D from behind: the bank steepens to 45 degrees; the lift arrow grows as back pressure holds altitude',
           'aero', turn('turns-level', [slide(c('w3', 'Roll into', -0.2), 45, 3.5), emph(c('w3', 'add back pressure', -0.2), 'lift', 2.0)],
                        bank=[[c('w3', '{45|forty-five} degrees', -0.4), c('w3', 'As the bank steepens', -0.2)]], orbit=[ok(0, 0.0, 0.01), ok('@end', 0.12, 0.03)]),
           [w3, w4], sfx=CRUISE)

    w5 = v.line('w5', 'Keep watching the nose against the horizon. If it drops and you start to lose altitude, first shallow the bank, then raise the nose. Pulling back alone only steepens the bank and stresses the airplane. The FAA says altitude errors are the main mistake in steep turns.', 'afh-3-16', 'afh-10-2')
    w6 = v.line('w6', 'Start the rollout about half your bank angle before the entry heading: in the FAA’s example, a {60|sixty}-degree bank means starting {30|thirty} degrees early. Ease off the back pressure and the power as the wings come level.', 'afh-10-3')
    v.shot('TEACH', 'Hold it, roll out', '3D from behind: the turn shallows, then the wings come level',
           'aero', turn('turns-level', [slide(0, 45, 0.05), slide(c('w5', 'first shallow the bank', -0.2), 30, 1.5),
                                        slide(c('w6', 'as the wings come level', -1.2), 0, 3.0)], inset=False, orbit=[ok(0, 0.12, 0.03), ok('@end', 0.2, 0.04)]),
           [w5, w6], sfx=CRUISE)

    w7 = v.line('w7', 'The standards: altitude within {100|one hundred} feet, airspeed within {10|ten} knots, bank within {5|five} degrees, and roll out within {10|ten} degrees of the entry heading.', 'acs-steepturn')
    v.shot('TEACH', 'The standards', 'Board: the ACS tolerances for the steep turn',
           'board', hfboard('Private Pilot ACS, PA.V.A.S5', 'Steep turn standards', [
               item(c('w7', 'altitude within', -0.2), 'Altitude', '±100 ft'),
               item(c('w7', 'airspeed within', -0.2), 'Airspeed', '±10 kt'),
               item(c('w7', 'bank within', -0.2), 'Bank', '±5°'),
               item(c('w7', 'and roll out', -0.2), 'Rollout', 'Entry heading ±10°', tone='amber')], cols=2),
           [w7])

    w8 = v.line('w8', 'Now the approach. Same airplane, same weight, same airspeed and power. A has the flaps up; B has full flaps. B comes down a steeper path, and its nose sits lower, because with the flaps out the wing makes the same lift at a smaller angle of attack.', 'afh-9-1', 'phak-6-8')
    w9 = v.line('w9', 'In the pattern, put the flaps out in steps, on downwind, base and final, and re-trim after each change.', 'afh-9-2')
    v.shot('TEACH', 'Flaps on approach', '3D: two approaches side by side, flaps up and full flaps; both paths drawn on the card',
           'aero', aero('flaps-approach', 'pair', phase='predict', acts=[trynow(c('w8', 'A has the flaps up', -0.3)), run(c('w8', 'B comes down', -0.3), 0)], cards={'inset': [[c('w8', 'B comes down', -0.3), '@end']]},
                        tags=[{'t': [0, '@end'], 'a': 'A: flaps up', 'b': 'B: full flaps'}], ipos='right', zoom=[zk(0, 0.85)]),
           [w8, w9], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = HFVideo(F + '/v5', 'hf-4-v5', 4, 5, 'Mistakes and recap', 'Four mistakes in turns and with flaps', music=4, poster=40.0)
    c = v.cue
    m1 = v.line('m1', 'Four mistakes in turns and with flaps, and how to avoid each one.')
    m2 = v.line('m2', 'First: pulling harder to fix a dropping nose in a steep turn. With the wings steeply banked, back pressure alone only steepens the bank and stresses the airplane. Shallow the bank first, then raise the nose.', 'afh-3-16', 'afh-10-2')
    v.shot('TEACH', 'Shallow first', '3D from behind: a steep turn eases to a shallower bank before the nose comes up',
           'aero', turn('turns-level', [slide(0, 55, 0.05), slide(c('m2', 'Shallow the bank first', -0.2), 30, 2.0)], inset=False),
           [m1, m2], sfx=CRUISE)

    m3 = v.line('m3', 'Second: fixing an overshoot on the turn to final with more bank, or with rudder. A skidding turn there can stall and spin the airplane, low to the ground. Be reluctant to bank past thirty degrees there, and if you overshoot, go around.', 'afh-5-20')
    v.shot('TEACH', 'Overshoot', 'Board: the base-to-final overshoot',
           'board', hfboard('Mistake 2', 'The turn to final', [
               item(c('m3', 'fixing an overshoot', -0.2), 'The trap', 'More bank or rudder to fix an overshoot'),
               item(c('m3', 'A skidding turn', -0.2), 'The risk', 'A skidding stall can become a spin, low'),
               item(c('m3', 'Be reluctant', -0.2), 'Instead', 'No more than about 30° of bank', tone='amber'),
               item(c('m3', 'go around', -0.2), 'Overshoot?', 'Go around', tone='amber')], cols=2),
           [m3])

    m4 = v.line('m4', 'Third: forgetting that maneuvering speed changes with weight. A lighter airplane has a lower one. And even below it, full inputs on more than one control at once can still overstress the airplane.', 'phak-5-35', 'acs-steepturn')
    m5 = v.line('m5', 'Fourth: raising the flaps all at once. On a go-around, a sudden, full retraction can cost lift and let the airplane settle toward the ground. Raise them in small steps, and never raise them to stretch an approach that is falling short.', 'afh-9-11', 'afh-9-6')
    v.shot('TEACH', 'Maneuvering speed', 'Board: maneuvering speed and weight',
           'board', hfboard('Mistake 3', 'Maneuvering speed', [
               item(c('m4', 'changes with weight', -0.2), 'Weight', 'Lighter airplane, lower VA', tone='amber'),
               item(c('m4', 'And even below it', -0.2), 'Not a shield', 'Full inputs on more than one control at once can still overstress it')], cols=2),
           [m4])
    v.shot('TEACH', 'Flaps up in steps', '3D at the right wing: the flaps come up one step at a time',
           'aero', aero('flaps-move', 'flap', acts=[seg(0, 30), seg(c('m5', 'Raise them in small steps', -0.2), 20), seg(c('m5', 'and never raise them', -0.2), 10)]),
           [m5], sfx=CRUISE)

    r1 = v.line('r1', 'To recap. In a bank, only the vertical part of lift holds the airplane up, so a level turn needs more lift, and more power.', 'phak-5-23')
    r2 = v.line('r2', 'Load factor rises with bank: {2 G|two G} at {60|sixty} degrees. Stall speed rises with it, about {41|forty-one} percent at {2 G|two G}.', 'phak-5-34', 'afh-5-9')
    r3 = v.line('r3', 'Fly steep turns no faster than maneuvering speed, which is lower when the airplane is light.', 'acs-steepturn', 'phak-5-35')
    r4 = v.line('r4', 'And flaps add lift and drag: a slower, steeper approach over a lower nose.', 'phak-6-8', 'afh-9-1')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', hfboard('Module 4 recap', 'Turns, load factor and flaps', [
               item(c('r1', off=-0.1), 'Turns', 'Only the vertical part of lift holds you up'),
               item(c('r2', off=-0.1), 'Load factor', '2 G at 60° of bank'),
               item(c('r2', 'Stall speed rises', -0.2), 'Stall speed', 'About 41% higher at 2 G'),
               item(c('r3', off=-0.1), 'Maneuvering speed', 'Lower when the airplane is light', tone='amber'),
               item(c('r4', off=-0.1), 'Flaps', 'More lift and drag: slower, steeper')], cols=2),
           [r1, r2, r3, r4])
    return v


VIDEOS = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in (sys.argv[1:] or VIDEOS):
        VIDEOS[int(n)]().save()
