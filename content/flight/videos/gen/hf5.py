"""Section 3 (How Airplanes Fly) videos, module 5: ground effect and wake turbulence (5 videos).
Writes content/flight/videos/05-ground-wake/v1..v5/video.json. Facts: PHAK 25C ch. 5 (Ground Effect, wingtip vortices);
AFH 3C ch. 6 (Ground Effect on Takeoff, soft-field takeoff) and ch. 9 (ground effect in go-arounds); AIM 7-4 (Wake
Turbulence, effective July 9, 2026, Change 3); ACS 6C Area IV. The 172S POH only for VX, as Section 3 cites it (VERIFY)."""
import sys
from hf import *

F = '05-ground-wake'
VX_VERIFY = '172S VX 62 KIAS at sea level is the POH value Section 3 already cites; not re-checked against a POH copy here.'


def ground(acts, nums=None, **kw):
    """ground-height at the runway; nums: [t0, t1, '23.5%'] windows when the card may show the FAA figure being said"""
    return aero('ground-height', 'runway', acts=acts, cards={'inset': [[0, '@end']]}, insetnum=nums, iw='460px', **kw)


def takeoff(i, at, speed=None):
    """ground-takeoff: run i (0 early climb, 1 stay low to VX) at time at; speed: a window when the voice says VX"""
    cards = {'inset': [[0, '@end']]}
    gn = None
    if speed:
        cards['gauges'] = [gauges(0, '@end', 'Airspeed')]
        gn = [[speed[0], speed[1], 'Airspeed']]
    return aero('ground-takeoff', 'runway', acts=[run(at, i)], cards=cards, gaugenum=gn, iw='460px')


def wake(view, acts=(), **kw):
    return aero('wake-sink', view, acts=acts, **kw)


# ---------------------------------------------------------------- v1 Why it matters
def v1():
    v = HFVideo(F + '/v1', 'hf-5-v1', 5, 1, 'Why it matters', 'Near the runway, and behind bigger airplanes', music=0, poster=50.0)
    c = v.cue
    a1 = v.line('a1', 'Near the runway, two things you cannot see can catch a pilot out. One is the wing’s own airflow, changed by the ground beneath it. The other is the wake left by the airplanes ahead of you.', 'afh-9-12', 'aim-7-4-1')
    v.shot('SCENE', 'Why it matters', '3D: the Cessna in cruise, the camera drifting round from the front',
           'aero', aero(view='hero', orbit=[ok(0, -0.3, 0.02), ok('@end', 0.15, 0.05)]), [a1], sfx=CRUISE)

    a2 = v.line('a2', 'Within about one wingspan of the runway, the ground gets in the way of the wingtip vortices and the downwash, and induced drag falls. It matters most in the last few feet, at lift-off and in the flare, and the airplane can feel as if it rides on a cushion of air.', 'afh-6-10', 'phak-5-11', 'afh-9-12')
    v.shot('TEACH', 'Ground effect', '3D at the runway: the Cessna flies lower and lower; its wingtip vortices shrink',
           'aero', ground([slide(c('a2', 'Within about one wingspan', -0.5), 3, 5.0)]), [a2], sfx=LOW)

    a3 = v.line('a3', 'That cushion is imaginary. It is borrowed performance, repaid when you climb out of ground effect. Lift off too slow, climb too soon, and the airplane can settle back toward the runway, even at full power.', 'afh-9-12', 'afh-6-13')
    v.shot('TEACH', 'Borrowed performance', '3D at the runway: an early lift-off and climb; the airplane sinks back toward the runway',
           'aero', takeoff(0, c('a3', 'Lift off too slow', -0.6)), [a3], sfx=LOW)

    a4 = v.line('a4', 'And every wing that makes lift leaves a wake: two vortices spinning behind its tips. Behind a large airplane, they can roll a small one harder than its ailerons can stop. The strongest come from airplanes that are heavy, clean and slow.', 'aim-7-4-1', 'aim-7-4-3')
    a5 = v.line('a5', 'The AIM is blunt about it: avoid the area below and behind a large airplane, especially at low altitude, where even a brief encounter could be catastrophic.', 'aim-7-4-5')
    v.shot('TEACH', 'Wake turbulence', '3D: an airliner climbing out ahead; its wake trails behind and below it, seen from behind and then from the side',
           'aero', wake('wakeRear', [seg(c('a5', 'avoid the area below', -0.4), 'wakeSide')]), [a4, a5], sfx=LOW)

    a6 = v.line('a6', 'On the checkride, the ACS asks you to understand ground effect, to lift off and stay in it while you accelerate on a soft field, and to manage wake turbulence on every takeoff and landing.', 'acs-ground', 'acs-wake')
    v.shot('TEACH', 'On the checkride', 'Board: where the ACS asks about ground effect and wake turbulence',
           'board', hfboard('Private Pilot ACS, Area IV', 'Takeoffs and landings', [
               item(c('a6', 'to understand ground effect', -0.3), 'Ground effect', 'Knowledge (PA.IV.C.K4)'),
               item(c('a6', 'stay in it while you accelerate', -0.4), 'Soft-field takeoff', 'Lift off at the lowest airspeed, stay in ground effect to VX or VY (PA.IV.C.S9)'),
               item(c('a6', 'to manage wake turbulence', -0.3), 'Wake turbulence', 'A risk in every takeoff and landing task (R2d)', tone='amber')], cols=3),
           [a6])

    a7 = v.line('a7', 'In this module: the key terms, how both effects work, a takeoff and a landing flown step by step, and the mistakes to avoid.')
    v.shot('SCENE', 'This module', '3D: the Cessna in cruise seen from behind and to the right',
           'aero', aero(view='hero', orbit=[ok(0, 0.9, 0.08), ok('@end', 1.15, 0.1)]), [a7], sfx=CRUISE)
    return v


# ---------------------------------------------------------------- v2 Key terms
def v2():
    v = HFVideo(F + '/v2', 'hf-5-v2', 5, 2, 'Key terms', 'Ground effect, vortices and wake', music=1, poster=20.0)
    c = v.cue
    k1 = v.line('k1', 'Ground effect is the change in the airflow around the wing when it flies within about one wingspan of the surface. The ground restricts the upwash, the downwash and the wingtip vortices.', 'afh-6-10', 'phak-5-11')
    k2 = v.line('k2', 'The result is less induced drag for the same lift, so in ground effect the wing needs a smaller angle of attack to make the same lift.', 'phak-5-11')
    v.shot('TEACH', 'Ground effect', '3D at the runway: the Cessna flies lower; its wingtip vortices shrink',
           'aero', ground([slide(c('k1', 'within about one wingspan', -0.5), 3, 6.0)]), [k1, k2], sfx=LOW)

    k3 = v.line('k3', 'Floating is what extra speed does in ground effect. With little drag to slow it, the airplane keeps flying along just above the runway instead of settling onto it.', 'phak-5-12')
    v.shot('TEACH', 'Floating', '3D at the runway: the Cessna held just above the surface',
           'aero', ground([slide(0, 2, 0.05)], orbit=[ok(0, 0.0, 0.0), ok('@end', 0.12, 0.02)]), [k3], sfx=LOW)

    k4 = v.line('k4', 'Wingtip vortices form because the air under the wing is at higher pressure than the air on top. It curls around each tip, and behind the wing it rolls up into two counter-rotating vortices.', 'aim-7-4-2', 'phak-5-7')
    k5 = v.line('k5', 'Wake turbulence is those vortices behind another aircraft. Every aircraft makes it, from the moment it rotates on takeoff until it touches down, so before your own takeoff or landing, note where the one ahead rotated or touched down.', 'aim-7-4-1', 'aim-7-4-4')
    v.shot('TEACH', 'Vortices and wake', '3D: an airliner climbing out ahead; its two vortices trail behind it',
           'aero', wake('wakeRear', orbit=[ok(0, 0.0, 0.0), ok('@end', 0.06, 0.01)]), [k4, k5], sfx=LOW)

    k6 = v.line('k6', 'Vortex strength depends on the airplane’s weight, speed and wing. The strongest come from an airplane that is heavy, clean and slow.', 'aim-7-4-3')
    k7 = v.line('k7', 'Induced roll is the usual hazard: a rolling motion stronger than the roll control of the airplane that flies into the wake. Counter-control works best when the wingspan and ailerons reach beyond the vortex’s swirling flow, so airplanes with short wingspans have the hardest time.', 'aim-7-4-3')
    k8 = v.line('k8', 'And the light quartering tailwind is the wind the AIM says needs maximum caution, because it can push the vortices forward into the touchdown zone.', 'aim-7-4-4')
    v.shot('TEACH', 'Strength and hazard', 'Board: what makes a strong wake, and what it does',
           'board', hfboard('Key terms', 'Wake turbulence', [
               item(c('k6', 'Vortex strength', -0.2), 'Strength', 'Weight, speed, wingspan and wing shape'),
               item(c('k6', 'heavy, clean and slow', -0.6), 'Strongest', 'Heavy, clean and slow', tone='amber'),
               item(c('k7', 'Induced roll', -0.2), 'Induced roll', 'Can exceed your roll control'),
               item(c('k7', 'so airplanes with short wingspans', -0.2), 'Short wingspan', 'Hardest to counter the roll'),
               item(c('k8', 'the light quartering tailwind', -0.2), 'Light quartering tailwind', 'Maximum caution', tone='amber')], cols=2),
           [k6, k7, k8])
    return v


# ---------------------------------------------------------------- v3 How it works
def v3():
    v = HFVideo(F + '/v3', 'hf-5-v3', 5, 3, 'How it works', 'What the ground and the wake do to the air', music=2, poster=30.0)
    c = v.cue
    h1 = v.line('h1', 'A wing makes lift by pushing air down behind it, and the high-pressure air under it curls around the tips into vortices. Together they are the source of induced drag.', 'phak-5-11', 'phak-5-7')
    h2 = v.line('h2', 'Bring the wing down near the ground, and the surface gets in the way. At a height of one wingspan, induced drag is only about {1.4|one point four} percent lower. At a quarter of the span, {23.5|twenty-three point five} percent. At a tenth, {47.6|forty-seven point six}, nearly half.', 'phak-5-11')
    h3 = v.line('h3', 'So ground effect matters most in the last few feet: the lift-off, and the flare just before touchdown. The static pressure near the ground rises a little too, so the airspeed indicator and altimeter can read slightly low.', 'phak-5-11', 'afh-6-10')
    v.shot('TEACH', 'Closer to the ground', '3D at the runway: the Cessna flies lower; the card shows the FAA’s three figures as the voice says them',
           'aero', ground([slide(c('h2', 'Bring the wing down', -0.6), 26, 3.0), slide(c('h2', 'At a quarter of the span', -0.8), 2, 3.0)],
                          nums=[[c('h2', '{1.4|one point four}', -0.5), '@end', '1.4%'], [c('h2', '{23.5|twenty-three point five}', -0.6), '@end', '23.5%'],
                                [c('h2', '{47.6|forty-seven point six}', -0.6), '@end', '47.6%']]),
           [h1, h2, h3], sfx=LOW)

    h4 = v.line('h4', 'Climb out of it, and the reverse happens. The wing needs more angle of attack for the same lift, the induced drag comes back, and the nose tends to pitch up. Heavy, hot and high, an airplane may lift off and then be unable to climb out of ground effect at all.', 'phak-5-12', 'afh-6-10', 'afh-6-11')
    v.shot('TEACH', 'Leaving ground effect', '3D at the runway: the Cessna accelerates low, then climbs out of ground effect',
           'aero', takeoff(1, c('h4', 'Climb out of it', -0.8)), [h4], sfx=LOW)

    h5 = v.line('h5', 'Now the wake. Behind a large airplane, the two vortices sink at several hundred feet per minute, slowing their descent and weakening with time and distance.', 'aim-7-4-4')
    v.shot('TEACH', 'The wake sinks', '3D from the side: the airliner’s wake trails down below its flight path',
           'aero', wake('wakeSide'), [h5], sfx=LOW)

    h6 = v.line('h6', 'Higher up, they stay a little less than a wingspan apart and drift with the wind. Close to the ground, within about {100|one hundred} to {200|two hundred} feet, they spread sideways, each at about two or three knots.', 'aim-7-4-4')
    h7 = v.line('h7', 'A light crosswind, one to five knots, slows the upwind vortex and can hold it over the touchdown zone, while it hurries the other one away. A light quartering tailwind can carry them forward onto the runway.', 'aim-7-4-4')
    v.shot('TEACH', 'Wind moves the wake', '3D from behind after the airliner landed, with the runway card seen from above: a light crosswind holds one vortex over the runway',
           'aero', aero('wake-wind', 'wakeRear', acts=[slide(c('h7', 'A light crosswind', -0.3), 3, 2.0)], cards={'inset': [[0, '@end']]}, iw='460px'),
           [h6, h7], sfx=LOW)
    return v


# ---------------------------------------------------------------- v4 Watch it done
def v4():
    v = HFVideo(F + '/v4', 'hf-5-v4', 5, 4, 'Watch it done', 'A takeoff and a landing, with ground effect and wake', music=3, poster=40.0, verify=[VX_VERIFY])
    c = v.cue
    w1 = v.line('w1', 'First, a takeoff, two ways. In the first, the airplane lifts off early, below its climb speed, and the pilot climbs right away. A few feet up, the induced drag comes back, and it sinks toward the runway, even at full power.', 'afh-6-11', 'afh-6-13')
    v.shot('TEACH', 'Climb too soon', '3D at the runway: an early lift-off and climb; the airplane sinks back toward the runway',
           'aero', takeoff(0, c('w1', 'the airplane lifts off early', -0.6)), [w1], sfx=LOW)

    w2 = v.line('w2', 'In the second, it lifts off, then the pilot lowers the nose a little to hold it just above the runway while it accelerates in ground effect. At {VX|V-X}, {62|sixty-two} knots in the 172S, it climbs away cleanly. When an airplane wants to fly before {VX|V-X}, the FAA prefers this to holding it on the runway with forward pressure.', 'afh-6-13', 'afh-6-12', 'poh-vx')
    w3 = v.line('w3', 'That is the soft-field technique, and the ACS asks for it: lift off at the lowest possible airspeed, and stay in ground effect while you accelerate.', 'acs-ground')
    v.shot('TEACH', 'Stay low, then climb', '3D at the runway: the airplane held just above the surface accelerates, then climbs away',
           'aero', takeoff(1, c('w2', 'In the second, it lifts off', -0.6), speed=[c('w2', '{62|sixty-two} knots', -0.5), c('w3', off=-0.2)]), [w2, w3], sfx=LOW)

    w4 = v.line('w4', 'Now a landing behind a larger airplane, on the same runway. Fly below its approach path, and you fly into the air its vortices are sinking through. And if you accept a clearance to follow it visually, you accept responsibility for avoiding its wake.', 'aim-7-4-6', 'aim-7-4-4')
    w5 = v.line('w5', 'Instead, stay at or above its final approach path, note where it touched down, and land beyond that point. If it was taking off instead, land well before the point where it rotated.', 'aim-7-4-6')
    v.shot('TEACH', 'Landing behind', '3D from the side: an airliner on approach ahead; one path below its wake, then one at or above it',
           'aero', aero('wake-avoid', 'wakeSide', phase='predict', acts=[trynow(0.2), seg(c('w4', 'Fly below its approach path', -0.4), 'below'), seg(c('w5', 'Instead, stay at or above', -0.3), 'above')],
                        cards={'gauges': [gauges(c('w4', 'Fly below its approach path', -0.1), '@end')]}),
           [w4, w5], sfx=LOW)

    w6 = v.line('w6', 'Taking off behind one, note its rotation point, rotate before it, and keep climbing above its path until you can turn clear of its wake. Avoid headings that cross below and behind it.', 'aim-7-4-6')
    w7 = v.line('w7', 'And after a larger airplane’s low approach, missed approach or touch-and-go, wait at least two minutes before your own takeoff or landing.', 'aim-7-4-6')
    v.shot('TEACH', 'Departing behind', 'Board: the AIM’s procedures for departing behind a larger airplane',
           'board', hfboard('AIM 7-4-6', 'Vortex avoidance', [
               item(c('w5', off=-0.1), 'Landing behind', 'At or above its path; land beyond its touchdown point'),
               item(c('w6', 'Taking off behind one', -0.2), 'Departing behind', 'Rotate before its rotation point; climb above its path'),
               item(c('w7', 'low approach', -0.2), 'After its low approach or touch-and-go', 'Wait before your takeoff or landing'),
               item(c('w7', 'wait at least two minutes', -0.5), 'How long', 'At least 2 minutes', tone='amber')], cols=3),
           [w6, w7])
    return v


# ---------------------------------------------------------------- v5 Mistakes and recap
def v5():
    v = HFVideo(F + '/v5', 'hf-5-v5', 5, 5, 'Mistakes and recap', 'Four mistakes near the runway', music=4, poster=40.0)
    c = v.cue
    m1 = v.line('m1', 'Four mistakes with ground effect and wake turbulence, and how to avoid each one.')
    m2 = v.line('m2', 'First: climbing out of ground effect too slow. The FAA lists trying to climb out before reaching enough climb speed as a common error, on takeoff and in a go-around close to the ground. Another is letting the airplane settle back onto the runway after lift-off. Accelerate first, then climb.', 'afh-6-14', 'afh-9-12')
    v.shot('TEACH', 'Too slow', '3D at the runway: an early climb sinks back toward the runway',
           'aero', takeoff(0, c('m2', 'climbing out of ground effect', -0.6)), [m1, m2], sfx=LOW)

    m3 = v.line('m3', 'Second: arriving too fast. In ground effect there is little drag to slow you, so extra speed at the flare can mean a long float down the runway. The FAA warns you may touch down well past your landing point, with too little runway left. If you cannot land in the first third of the runway, go around.', 'phak-5-12', 'afh-9-32')
    v.shot('TEACH', 'Too fast', '3D at the runway: the Cessna floats just above the surface',
           'aero', ground([slide(0, 4, 0.05), slide(c('m3', 'a long float', -0.4), 2, 2.5)], orbit=[ok(0, 0.1, 0.0), ok('@end', -0.05, 0.02)]), [m3], sfx=LOW)

    m4 = v.line('m4', 'Third: flying below a larger airplane’s path, or landing short of its touchdown point. That is exactly where its wake is sinking.', 'aim-7-4-6', 'aim-7-4-4')
    m5 = v.line('m5', 'Fourth: relaxing because the wind is calm or light. That is when vortices can sit in the touchdown zone. And whether or not the tower warns you, avoiding the wake is your job.', 'aim-7-4-5', 'aim-7-4-6')
    v.shot('TEACH', 'Below the path', '3D from the side: a path below the airliner’s, into its sinking wake',
           'aero', aero('wake-avoid', 'wakeSide', phase='predict', acts=[trynow(0.2), seg(c('m4', 'flying below', -0.3), 'below')],
                        cards={'gauges': [gauges(c('m4', 'flying below', 0.4), '@end')]}),
           [m4, m5], sfx=LOW)

    r1 = v.line('r1', 'To recap. Within about a wingspan of the ground, induced drag falls. Climb out and it comes back, so stay in ground effect until you reach climb speed.', 'afh-6-10', 'afh-6-13')
    r2 = v.line('r2', 'Extra speed in the flare means a float.', 'phak-5-12')
    r3 = v.line('r3', 'The wake is strongest behind airplanes that are heavy, clean and slow. It sinks, and near the ground it spreads and drifts with the wind.', 'aim-7-4-3', 'aim-7-4-4')
    r4 = v.line('r4', 'So stay at or above a larger airplane’s path, land beyond its touchdown point, and lift off before its rotation point.', 'aim-7-4-6')
    v.shot('TEACH', 'Recap', 'Board: the module recap',
           'board', hfboard('Module 5 recap', 'Ground effect and wake turbulence', [
               item(c('r1', off=-0.1), 'Ground effect', 'Within about a wingspan: less induced drag'),
               item(c('r1', 'so stay in ground effect', -0.2), 'Takeoff', 'Stay low until climb speed'),
               item(c('r2', off=-0.1), 'Landing', 'Extra speed means a float'),
               item(c('r3', off=-0.1), 'Wake', 'Heavy, clean, slow; it sinks and drifts', tone='amber'),
               item(c('r4', off=-0.1), 'Avoid it', 'At or above its path; beyond its touchdown; before its rotation')], cols=2),
           [r1, r2, r3, r4])
    return v


VIDEOS = {1: v1, 2: v2, 3: v3, 4: v4, 5: v5}
if __name__ == '__main__':
    for n in (sys.argv[1:] or VIDEOS):
        VIDEOS[int(n)]().save()
