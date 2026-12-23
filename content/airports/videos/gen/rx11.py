"""Section 7 (Airports and Radio Communication) videos, part 11: whole flights by radio (5 videos). Writes 11-flights/v1..v5/video.json.
Nothing new is taught here: every call is one of parts 2 to 10, in the order of a real flight. Facts and phrases as there."""
import sys
from rx import *
from rx5 import D, HOLD27, A5, tag as dtag
from rx6 import LAND, onfinal, LIFT, OFF, FAR
from rx7 import scope, dot, OTHERS, me, xp, clock
from rx8 import Cedar, C15, TEN, tag as mtag, LANEC, SKYC
F = '11-flights'
GN, TW, AP, CF, CFE = 'Aviationary Ground, ', 'Aviationary Tower, ', 'Aviationary Approach, ', 'Cedar Flats traffic, ', 'Cedar Flats.'
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind=kw.pop('kind', 'big'), fs=60, **kw)
def at_(x, y): return lambda t, text, **kw: word(t, text, xy=[x, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 58), **kw)
def dtalk(h, y=60, **kw): return chat([880, y, 980], h, fs=kw.pop('fs', 46), **kw)     # beside the airport diagram
def mtalk(y=60, h=900, **kw): return chat([1190, y, 690], h, fs=kw.pop('fs', 42), **kw)  # beside a map
AIRC = cam((-560, -330, 190), (-254, -108, 78), 56)           # beside you in the air at Cedar Flats, the field below
INSIGHT = cam((-650, -4255, 494), (-594, -3257, 363), 50)       # behind you, coming from the south: the airport is small and far ahead
def aircedar(b=30): return go((0, (-505, -262, 166), 40), (b, (-497, -254, 166), 40), k=1.7)
TENUP = Map(620, 560, 36, rwy=((150, 1.0),), name='Cedar Flats', name_at=(0, -76), box=(60, 50, 1080, 980))   # the name above, clear of an airplane to the south
NOTE = 'The code 4211 and the frequency of Approach are made up for these videos.'


def v1():
    v = RX(F + '/v1', 11, 1, 'Put it together', 'Flight one: away from the tower', music=0, poster=60.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Now you put it all together. One real flight, from the first word to the last. From Aviationary Field, with a tower, to Cedar Flats, without one. Say your part out loud with me.')
    v.sh('SCENE', 'One flight, every word', '3D: the ramp from above, your Cessna and the tower', scene(RAMP, {'you': at(*SPOT6, k=K)}, words=[top([S('a1', 'From Aviationary'), '@end'], 'Aviationary Field to Cedar Flats')]), [a1], sfx=RAMPS)
    b1 = v.n('b1', 'First, the recording.', gap=.25)
    r1 = v.call('r1', 'atis', [('x', 'Aviationary Field information Kilo.'), ('w', 'Wind one niner zero at eight.'), ('a', 'Altimeter three zero one two.'), ('r', 'Runway one eight in use.')], 'aim-4-1-13', hl=['w:hb', 'a:hg', 'r:hl'])
    b2 = v.n('b2', 'Kilo. And runway one eight. You write both down. Now change to Ground, listen for a moment, and talk.', 'aim-4-1-13')
    v.sh('TEACH', 'The recording', '3D: your Cessna on the ramp; the recording is heard; you write down the letter Kilo and runway 18', scene(NEAR2, {'you': at(*SPOT6, k=K)}, words=[at_(1330, 170)([S('b2'), '@end'], 'Kilo', kind='big hot', fs=84), at_(1330, 340)([S('b2', 'And runway'), '@end'], 'Runway 18', fs=66)]), [b1, r1, b2], sfx=RAMPS)
    y1 = v.call('y1', 'you', GN + ME + ', student pilot, at the main ramp, ready to taxi, with information Kilo.', 'aim-4-3-18', 'aim-4-2-4')
    g1 = v.call('g1', 'gnd', [('x', ME + ', Aviationary Ground,'), ('r', 'runway one eight, taxi via Alpha, hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl'])
    y2 = v.call('y2', 'you', [('r', 'Runway one eight, taxi via Alpha, hold short of runway two seven,'), ('x', ME + '.')], 'aim-4-3-18', hl=['r:hl'])
    v.sh('TEACH', 'Ground: the way to the runway', 'The airport diagram: your airplane on the ramp; the route along Alpha up to the hold line of runway 27 is drawn, and you taxi',
         flat('sky', cards=[D(route=[{'t': S('g1', 'taxi via'), 'd': 1.6, 'pts': [[-203, 315], [-175, 345], [-120, 380], [-120, 950]]}], holds=[{'t': [S('g1', 'hold short'), '@end'], 'x': -120, 'y': 962}], you={'keys': [{'t': 0, 'x': -203, 'y': 315, 'hdg': 90}, {'t': E('y2', '$', -.8), 'x': -203, 'y': 315, 'hdg': 90}, {'t': '@end', 'x': -170, 'y': 350, 'hdg': 45}]}), dtalk(940)]), [y1, g1, y2], sfx=TAXI)
    y3 = v.call('y3', 'you', ME + ', holding short of runway two seven at Alpha.', 'aim-4-3-18')
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('c', 'cross runway two seven at Alpha.')], 'aim-4-3-18', hl=['c:hg'])
    y4 = v.call('y4', 'you', [('c', 'Cross runway two seven at Alpha,'), ('n', ME + '.')], 'aim-4-3-18', hl=['c:hg'])
    c1 = v.n('c1', 'Look both ways. And over. Then on to the end of Alpha. You do your checks, and you change to Tower.', 'aim-4-3-18')
    v.sh('TEACH', 'Ground: across the runway', '3D: your Cessna at the hold line of runway 27; it gets its crossing clearance and starts to cross', scene(HOLD27, {'you': go((0, (-120, 948, 0), 0), (S('c1', 'And over', -.4), (-120, 948, 0), 0), ('@end', (-120, 976, 0), 0, {'ease': 'in'}), k=1.2)}), [y3, g2, y4, c1], sfx=TAXI)
    y5 = v.call('y5', 'you', TW + ME + ', holding short of runway one eight, ready for takeoff, departing to the north.', 'aim-4-3-2', 'aim-4-3-14')
    t1 = v.call('t1', 'twr', [('n', ME + ', Aviationary Tower, wind one niner zero at eight,'), ('c', 'runway one eight, cleared for takeoff.')], 'aim-5-2-5', hl=['c:hg'])
    y6 = v.call('y6', 'you', [('c', 'Runway one eight, cleared for takeoff,'), ('n', ME + '.')], 'aim-4-3-18', hl=['c:hg'])
    v.sh('TEACH', 'Tower: cleared for takeoff', '3D: your Cessna at the hold line of runway 18 calls Tower and is cleared for takeoff', scene(A5, {'you': go((0, (-49.5, 1516.5, 0), 90), (E('y6', '$', -.3), (-49.5, 1516.5, 0), 90), ('@end', (-44, 1516.5, 0), 90), k=1.35)}), [y5, t1, y6], sfx=TAXI)
    d1 = v.n('d1', 'And you fly. The recording, Ground, and Tower: three voices, and you knew every word.')
    v.sh('LIST', 'Three voices', '3D: your Cessna leaves runway 18 and climbs', scene(LIFT, {'you': go((0, (0, 606, 6), 180, {'pitch': 7}), (10, (0, 542, 19), 180, {'pitch': 7}), k=1.7)}, words=[top([S('d1', 'you knew'), '@end'], 'You knew every word')]), [d1], sfx=CRUISE)
    v.save()


def v2():
    v = RX(F + '/v2', 11, 2, 'Put it together', 'Flight one: across the country, and down', music=1, poster=60.0, verify=[NOTE]); S, E = v.S, v.E
    a1 = v.n('a1', 'You left Tower\'s airspace. Now you want someone who watches with you.', gap=.3)
    y1 = v.call('y1', 'you', AP + ME + ', {VFR|V F R} request.', 'aim-4-2-3')
    g1 = v.call('g1', 'app', ME + ', Aviationary Approach, go ahead.', 'aim-4-2-3')
    y2 = v.call('y2', 'you', ME + ', Cessna one seventy-two, five miles north of Aviationary, three thousand five hundred, to Cedar Flats, request flight following.', 'aim-4-1-18')
    v.sh('SCENE', 'Ask for flight following', '3D: your Cessna in the air; the short call to Approach, the answer, and the details', scene(PROFILE, {'you': hover(30, k=1.9)}, cards=[chat([960, 60, 900], 940, fs=46)]), [a1, y1, g1, y2], sfx=CABIN)
    g2 = v.call('g2', 'app', [('n', ME + ','), ('s', 'squawk four two one one.')], 'pcg', hl=['s:hl'])
    y3 = v.call('y3', 'you', [('s', 'Four two one one,'), ('n', ME + '.')], 'aim-4-4-7', hl=['s:hl'])
    g3 = v.call('g3', 'app', [('n', ME + ','), ('r', 'radar contact.')], 'pcg', hl=['r:hg'])
    v.sh('TEACH', 'Now they see you', 'The radar screen and the transponder: 4211 is set, and your dot gets its name', flat('sky', cards=[scope([*OTHERS, me([{'t': S('g3', 'radar'), 'l1': '172AV', 'l2': '3,500'}])]), xp([1000, 60, 860], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': S('y3', None, .3), 'code': '4211', 'dt': .4}]), chat([1000, 390, 860], 640, fs=44)]), [g2, y3, g3], sfx=CABIN)
    g4 = v.call('g4', 'app', [('n', ME + ','), ('c', 'traffic, ten o\'clock, two miles, southbound, a Skyhawk.')], 'aim-4-1-15', hl=['c:hl'])
    y4 = v.call('y4', 'you', [('s', 'Traffic in sight,'), ('n', ME + '.')], 'pcg', hl=['s:hg'])
    v.sh('TEACH', 'Traffic, ten o\'clock', 'The clock around your airplane: another airplane appears ahead to the left', flat('sky', cards=[clock([90, 60, 960], tr=[{'t': [S('g4', 'ten o'), '@end'], 'oc': 10, 'r': .72, 'dir': 180}]), chat([1130, 200, 740], 620, fs=44)]), [g4, y4], sfx=CABIN)
    b1 = v.n('b1', 'You see the airport. So you say goodbye.', gap=.25)
    y5 = v.call('y5', 'you', AP + ME + ', Cedar Flats in sight, cancel flight following.', 'aim-4-1-15')
    g5 = v.call('g5', 'app', ME + ', radar service terminated, squawk {VFR|V F R}, frequency change approved.', 'pcg')
    v.sh('TEACH', 'Goodbye, Approach', '3D: your Cessna in the air; Cedar Flats is small and far ahead, with a ring around it; flight following ends', scene(INSIGHT, {'you': go((0, (-664, -4202, 481), 8), (30, (-661.5, -4188, 481), 8), k=1.6)}, ap='KXYW', wind=[160, 10], marks=[mk('ring', [S('b1', 'the airport', .1), '@end'], p={'xy': [1135, 512]}, r=250, ry=62)], words=[at_(1135, 402)([S('b1', 'the airport', .1), '@end'], 'Cedar Flats', fs=46)]), [b1, y5, g5], sfx=CABIN)
    c1 = v.n('c1', 'Now the {CTAF|see taff}. You listen first. The wind is from the south, so they use runway one five. Then you tell everyone.', 'aim-4-1-9', 'ac-90-66c', gap=.25)
    y6 = v.call('y6', 'you', CF + ME + ', one zero miles south, three thousand five hundred, inbound for landing runway one five, ' + CFE, 'aim-4-1-9')
    y7 = v.call('y7', 'you', CF + ME + ', on the forty-five, entering left downwind runway one five, ' + CFE, 'aim-4-1-9')
    y8 = v.call('y8', 'you', CF + ME + ', final runway one five, full stop, ' + CFE, 'aim-4-1-9', wait=2.8)
    y9 = v.call('y9', 'you', CF + ME + ', clear of runway one five, ' + CFE, 'aim-4-1-9')
    v.sh('LIST', 'Cedar Flats: tell everyone', 'First a map with your airplane ten miles south; then the pattern of runway 15 from above, and your airplane flies it with its calls',
         flat('sky', marks=[html([.05, S('y7', None, -.3)], TEN.base(rings=(10,))), sprite([mv(.1, TEN.at(180, 11.4), 0), mv(S('y7', None, -.3), TEN.at(180, 9.4), 0)], topplane(), t=(.05, S('y7', None, -.3))),
                            html([S('y7', None, -.3), '@end'], C15.base()), sprite([C15.mv(S('y7', None, -.3), 'in', .1), C15.mv(E('y7', '$', -1.2), 'in', .95), C15.mv(E('y7', '$', -.8), 'dw', .5), C15.mv(E('y7', '$'), 'dw', .95), C15.mv(E('y7', '$', .25), 'base', .1), C15.mv(S('y8', None, -.1), 'base', .95), C15.mv(S('y8', None, .4), 'fin', .05), C15.mv(E('y8', '$', -.2), 'fin', .75), mv(E('y8', '$', .8), C15.xy(-150, 260), 150), mv(E('y8', '$', 1.7), C15.xy(-5, 6), 150), mv(E('y8', '$', 1.85), C15.xy(-5, 6), 240), mv(E('y8', '$', 2.6), C15.xy(-72, -42), 240), mv('@end', C15.xy(-72, -42), 240)], topplane(s=.8), t=(S('y7', None, -.3), '@end'))],
              cards=[mtalk(60, 940)]), [c1, y6, y7, y8, y9], sfx=CABIN)
    v.save()


HOLD15 = cam((-290, 385, 6.5), (-308, 486, 3), 64)            # behind your right wing at the hold line of runway 15: the final approach ahead to the left
G15 = Cedar('15', cx=600, cy=545, half=430)


def v3():
    v = RX(F + '/v3', 11, 3, 'Put it together', 'Flight two: leaving without a tower', music=2, poster=60.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Later that day, you fly home. No tower here, so you begin with your ears. First, the weather.', 'aim-4-1-9', gap=.25)
    r1 = v.call('r1', 'awos', [('x', 'Cedar Flats automated weather observation, two zero five five Zulu.'), ('w', 'Wind one six zero at one zero.'), ('a', 'Altimeter two niner niner eight.')], 'aim-7-1-2', hl=['w:hb', 'a:hg'])
    a2 = v.n('a2', 'Wind from the south. So, runway one five.', 'ac-90-66c')
    v.sh('SCENE', 'Weather first', '3D: your Cessna on the small ramp of Cedar Flats; the weather is heard; then: runway 15', scene(CEDARR, {'you': at(-122, -60, 60, k=2.2)}, ap='KXYW', wind=[160, 10], words=[top([S('a2', 'So, runway'), '@end'], 'Runway 15', kind='big hot')]), [a1, r1, a2], sfx=RAMPS)
    y1 = v.call('y1', 'you', CF + ME + ', at the ramp, taxiing to runway one five, ' + CFE, 'aim-4-1-9')
    b1 = v.n('b1', 'Nobody says no. You look, and you roll.', 'ac-90-66c')
    RT = [(-120, -70), (-72, -76), (-346, 399), (-300, 425)]
    v.sh('TEACH', 'Tell them that you taxi', 'Cedar Flats from above: the route from the ramp along the taxiway to the start of runway 15', flat('sky', marks=[html([.05, '@end'], G15.base(ghost=False)), html([S('y1', 'taxiing'), '@end'], G15.poly(RT, 40, '#fff') + G15.poly(RT, 22, '#FF5E1A')), sprite([mv(.05, G15.xy(-130, -75), 60), mv(S('b1', 'and you roll', -.4), G15.xy(-130, -75), 60), mv(S('b1', 'and you roll', .3), G15.xy(-72, -76), 60), mv(S('b1', 'and you roll', .5), G15.xy(-72, -76), 330), mv('@end', G15.xy(-130, 25), 330)], topplane(s=.95))], cards=[mtalk(60, 560)]), [y1, b1], sfx=TAXI)
    p1 = v.call('p1', 'p1', [('x', CF + SKY + ','), ('p', 'final runway one five, full stop,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hl'])
    c1 = v.n('c1', 'Stop. You hear it, and now you see it. Someone is on final. So you wait at the line.', 'ac-90-66c', 'cfr-91-113')
    v.sh('TEACH', 'Someone is on final: wait', '3D: your Cessna at the hold line of runway 15; the Skyhawk that just called comes down the final approach', scene(HOLD15, {'you': at(-300, 425.4, 60, k=1.2), 'p1': go((0, (-560, 970, 62), 150), (22, (-395, 684, 24), 150), k=2.2)}, ap='KXYW', wind=[160, 10], marks=[mk('ring', [S('c1', 'and now'), '@end'], p='p1', r=110, ry=80)], words=[top([S('c1', 'So you wait'), '@end'], 'On final: you wait', color='no')]), [p1, c1], sfx=TAXI)
    p2 = v.call('p2', 'p1', CF + SKY + ', clear of runway one five, ' + CFE, 'aim-4-1-9')
    y2 = v.call('y2', 'you', CF + ME + ', departing runway one five, departing the pattern to the south, climbing to three thousand five hundred, ' + CFE, 'aim-4-1-9')
    c2 = v.n('c2', 'One more look. And go.', 'ac-90-66c')
    v.sh('TEACH', 'Your turn to go', '3D: the runway is free; you say what you do, and roll onto it', scene(HOLD15, {'you': go((0, (-300, 425.4, 0), 60), (S('c2', 'And go', -.2), (-300, 425.4, 0), 60), ('@end', (-291, 430.6, 0), 60), k=1.2)}, ap='KXYW', wind=[160, 10]), [p2, y2, c2], sfx=TAXI)
    p3 = v.call('p3', 'p2', [('x', CF + LANE + ','), ('p', 'one zero miles south, three thousand five hundred, inbound for landing,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hl'])
    d1 = v.n('d1', 'It comes from where you are going, at your height. So talk to it.', 'ac-90-66c', gap=.25)
    y3 = v.call('y3', 'you', [('x', 'Skylane Three Kilo Echo, ' + ME + ','), ('p', 'five miles south, southbound, three thousand five hundred,'), ('e', CFE)], 'ac-90-66c', hl=['p:hb'])
    p4 = v.call('p4', 'p2', [('n', ME + ', Skylane Three Kilo Echo,'), ('s', 'traffic in sight,'), ('e', CFE)], 'pcg', hl=['s:hg'])
    v.sh('TEACH', 'Two pilots, one frequency', 'A map with a circle ten miles around Cedar Flats: you fly south, the Skylane comes toward you; you talk, and it passes beside you',
         flat('sky', marks=[html([.05, '@end'], TENUP.base(rings=(10,))), sprite([mv(.1, TEN.at(180, 3.2), 180), mv('@end', TEN.at(180, 5.9), 180)], topplane()), sprite([mv(S('p3', 'one zero'), TEN.at(165, 10.5), 0), mv(S('p4', 'traffic in'), TEN.at(146, 9.6), 0), mv('@end', TEN.at(141, 9.0), 0)], topplane(LANEC), t=(S('p3', 'one zero'), '@end'))], cards=[mtalk(60, 940)]), [p3, d1, y3, p4], sfx=CABIN)
    f1 = v.n('f1', 'Ten miles away, you may leave this frequency. You fly to the airport with the tower. What do you listen to first?', wait=3.4)
    f2 = v.n('f2', 'The recording. It has a new letter now: Lima.', 'aim-4-1-13')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; a ring runs down, then the answer: the recording, letter Lima', scene(PROFILE, {'you': hover(22, k=1.9)}, cards=[turn([990, 170, 870], E('f1', '$', .1), S('f2', None, -.1), text='What comes first?')], words=[at_(1420, 250)([S('f2'), '@end'], 'The recording', fs=72), at_(1420, 420)([S('f2', 'Lima'), '@end'], 'Lima', kind='big hot', fs=84)]), [f1, f2], sfx=[*CABIN, beep(E('f1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 11, 4, 'Put it together', 'Flight two: back to the tower', music=3, poster=71); S, E = v.S, v.E
    P = Pattern()
    a1 = v.n('a1', 'Fifteen miles north of home. You have information Lima. Now Tower.', gap=.25)
    y1 = v.call('y1', 'you', TW + ME + ', student pilot, one five miles north, three thousand five hundred, landing, with information Lima.', 'aim-4-3-2', 'aim-4-2-3')
    t1 = v.call('t1', 'twr', [('n', ME + ', Aviationary Tower,'), ('e', 'enter left downwind, runway one eight, report midfield.')], 'aim-4-3-2', hl=['n:hg', 'e:hb'])
    y2 = v.call('y2', 'you', [('e', 'Left downwind, runway one eight, report midfield,'), ('n', ME + '.')], 'aim-4-4-7', hl=['e:hb'])
    a2 = v.n('a2', 'They said your name. So you may fly in.', 'aim-3-2-5')
    v.sh('SCENE', 'Tower, fifteen miles out', 'A map: your airplane comes from the north toward the blue block of air around Aviationary Field; Tower says your name',
         flat('sky', marks=[html([.05, '@end'], FAR.base() + f'<circle cx="{FAR.cx}" cy="{FAR.cy}" r="{4.3 * FAR.px:.0f}" fill="#1D5FA8" fill-opacity=".20" stroke="#1D5FA8" stroke-width="7" stroke-dasharray="22 14"/>'), html([S('a1'), '@end'], FAR.line(0, 15, '15 miles', k=.62, a=.3)), sprite([mv(.1, FAR.at(0, 15.8), 180), mv('@end', FAR.at(0, 12.6), 180)], topplane(s=1.1))], cards=[mtalk(60, 940)]), [a1, y1, t1, y2, a2], sfx=CABIN)
    y3 = v.call('y3', 'you', TW + ME + ', midfield left downwind, runway one eight.', 'aim-4-3-2')
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('f', 'number two, follow the Skylane on final.')], 'aim-4-3-2', hl=['f:hl'])
    y4 = v.call('y4', 'you', [('f', 'Number two, traffic in sight,'), ('n', ME + '.')], 'pcg', hl=['f:hl'])
    b1 = v.n('b1', 'You let it land first. Then you turn. Base, and final.', 'cfr-91-113')
    v.sh('TEACH', 'In the pattern: number two', 'The pattern from above: you are on downwind, the Skylane is on final in front of you',
         flat('sky', marks=[html([.05, '@end'], P.base()), sprite([mv(.1, P.at('dw', .45), 0), mv('@end', P.at('dw', .93), 0)], topplane()), sprite([mv(.1, P.at('fin', -.2), 180), mv(S('b1'), P.at('fin', 1), 180), mv('@end', (560, 620), 180)], topplane(LANEC))], cards=[mtalk(60, 900)]), [y3, t2, y4, b1], sfx=CABIN)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('c', 'runway one eight, cleared to land.')], 'aim-4-3-2', 'cfr-91-129', hl=['c:hg'])
    y5 = v.call('y5', 'you', [('c', 'Runway one eight, cleared to land,'), ('n', ME + '.')], 'aim-4-4-7', hl=['c:hg'])
    b2 = v.n('b2', 'Cleared to land. Now, and not before, you land.', 'cfr-91-129')
    v.sh('TEACH', 'Cleared to land', '3D: from behind, your Cessna on final approach to runway 18', scene(LAND, {'you': onfinal(18)}), [t3, y5, b2], sfx=CRUISE)
    t4 = v.call('t4', 'twr', [('n', ME + ','), ('x', 'turn right at Alpha Three, contact Ground, point seven.')], 'aim-4-3-14', 'aim-4-3-21', hl=['x:hl'])
    y6 = v.call('y6', 'you', [('x', 'Right at Alpha Three, Ground, point seven,'), ('n', ME + '.')], 'aim-4-3-21', hl=['x:hl'])
    b3 = v.n('b3', 'Over the four lines, tail too. Then Ground.', 'aim-4-3-21')
    v.sh('TEACH', 'Off the runway', '3D: your Cessna rolls slowly on runway 18 and turns off at Alpha Three', scene(OFF, {'you': go((0, (0, 668, 0), 180), (E('y6', '$', -.8), (0, 646, 0), 180), (E('y6', '$', .5), (-9, 640, 0), 265), ('@end', (-30, 640, 0), 270), k=1.2)}), [t4, y6, b3], sfx=TAXI)
    y7 = v.call('y7', 'you', GN + ME + ', clear of runway one eight at Alpha Three, taxi to the main ramp.', 'aim-4-3-21')
    g1 = v.call('g1', 'gnd', [('n', ME + ', Aviationary Ground,'), ('x', 'taxi to the main ramp via Alpha.')], 'aim-4-3-18', hl=['x:hl'])
    y8 = v.call('y8', 'you', [('x', 'Main ramp via Alpha,'), ('n', ME + '.')], 'aim-4-3-18', hl=['x:hl'])
    v.sh('TEACH', 'Ground: the way home', 'The airport diagram: from Alpha Three along Alpha back to the ramp', flat('sky', cards=[D(view={'x': -130, 'y': 520, 'w': 900}, route=[{'t': S('g1', 'taxi to'), 'd': 1.6, 'pts': [[-62, 640], [-120, 640], [-120, 380], [-175, 345], [-203, 315]]}], you={'keys': [{'t': 0, 'x': -62, 'y': 640, 'hdg': 270}, {'t': E('y8', '$', -.6), 'x': -62, 'y': 640, 'hdg': 270}, {'t': '@end', 'x': -95, 'y': 640, 'hdg': 270}]}), dtalk(940)]), [y7, g1, y8], sfx=TAXI)
    c1 = v.n('c1', 'And you are home. Two flights, and not one call was new to you.')
    v.sh('LIST', 'Home', '3D: your Cessna back on the ramp in front of the tower', scene(NEAR, {'you': at(*SPOT6, k=K)}, words=[top([S('c1', 'not one'), '@end'], 'Two flights, nothing new')]), [c1], sfx=RAMPS)
    v.save()


def v5():
    v = RX(F + '/v5', 11, 5, 'Your turn', 'Your turn: you talk, all the way', music=4, poster=30.0); S, E = v.S, v.E
    T = lambda box, a, b, text: turn(box, E(a, '$', .1), S(b, None, -.1), text=text)
    a1 = v.n('a1', 'Now you are the pilot. I tell you where you are. You talk. Then you hear how it could sound. One. You are at the main ramp, ready, with information Kilo. Call Ground.', wait=7.5)
    y1 = v.call('y1', 'you', GN + ME + ', student pilot, at the main ramp, ready to taxi, with information Kilo.', 'aim-4-3-18', 'aim-4-2-4')
    v.sh('SCENE', '1  Call Ground', '3D: your Cessna on the ramp; a ring runs down, then the call is heard', scene(NEAR2, {'you': at(*SPOT6, k=K)}, cards=[T([980, 110, 880], 'a1', 'y1', '1  Call Ground')], strips=True), [a1, y1], sfx=[*RAMPS, beep(E('a1', '$', .1))])
    g1 = v.call('g1', 'gnd', [('x', ME + ', Aviationary Ground, runway one eight, taxi via Alpha, hold short of runway two seven.')], 'aim-4-3-18', wait=7.0)
    y2 = v.call('y2', 'you', 'Runway one eight, taxi via Alpha, hold short of runway two seven, ' + ME + '.', 'aim-4-3-18')
    b1 = v.n('b1', 'Two. Ground answers. Say it back.', gap=.25)
    v.sh('LIST', '2  Read it back', 'The airport diagram with your airplane on the ramp; Ground gives the route; a ring runs down, then the read-back is heard and the route is drawn',
         flat('sky', cards=[D(route=[{'t': S('y2', 'taxi via'), 'd': 1.6, 'pts': [[-203, 315], [-175, 345], [-120, 380], [-120, 950]]}], holds=[{'t': [S('y2', 'hold short'), '@end'], 'x': -120, 'y': 962}], you={'keys': [{'t': 0, 'x': -203, 'y': 315, 'hdg': 90}]}), dtalk(640), T([880, 740, 980], 'g1', 'y2', '2  Say it back')]), [b1, g1, y2], sfx=[*TAXI, beep(E('g1', '$', .1))])
    c1 = v.n('c1', 'Three. You are flying.', gap=.25)
    g2 = v.call('g2', 'app', ME + ', traffic, two o\'clock, three miles, a Skylane.', 'aim-4-1-15')
    c2 = v.n('c2', 'You look, and you do not see it.', wait=4.0)
    y3 = v.call('y3', 'you', 'Negative contact, ' + ME + '.', 'pcg')
    v.sh('LIST', '3  You do not see it', '3D: your Cessna in the air; Approach warns you; a ring runs down, then: negative contact', scene(PROFILE, {'you': hover(24, k=1.9)}, cards=[T([1010, 140, 850], 'c2', 'y3', '3  Answer')], strips=True), [c1, g2, c2, y3], sfx=[*CABIN, beep(E('c2', '$', .1))])
    d1 = v.n('d1', 'Four. Cedar Flats, no tower. You are ten miles south, at three thousand five hundred. You want runway one five.', wait=8.0)
    y4 = v.call('y4', 'you', CF + ME + ', one zero miles south, three thousand five hundred, inbound for landing runway one five, ' + CFE, 'aim-4-1-9')
    till = S('y4', None, -.2)
    v.sh('LIST', '4  Tell everyone', 'A map with a circle ten miles around Cedar Flats: you come from the south; your distance, height and runway stand beside it; a ring runs down, then the call',
         flat('sky', marks=[html([.05, '@end'], TENUP.base(rings=(10,))), html([S('d1', 'ten miles'), '@end'], mtag(TEN.cx + 262, TEN.cy - 330, '10 miles', '#1D5FA8', 46)), sprite([mv(.1, TEN.at(180, 11.0), 0), mv('@end', TEN.at(180, 9.4), 0)], topplane())],
              words=[at_(1535, 240)([S('d1', 'ten miles'), till], '10 miles south'), at_(1535, 370)([S('d1', 'three thousand'), till], '3,500 feet'), at_(1535, 500)([S('d1', 'runway one'), till], 'Runway 15')],
              cards=[mtalk(60, 900), T([1190, 720, 690], 'd1', 'y4', '4  Tell everyone')]), [d1, y4], sfx=[*CABIN, beep(E('d1', '$', .1))])
    e1 = v.n('e1', 'You can do this. In the first video, it was only noise. Now it is a language, and you speak it. Next, open Study. The same airports are waiting for you.')
    v.sh('LIST', 'Now open Study', '3D: your Cessna on the ramp in front of the tower; the words: you speak it now; next: Study', scene(RAMP, {'you': at(*SPOT6, k=K)}, words=[top([S('e1', 'Now it is'), S('e1', 'Next')], 'You speak it now'), top([S('e1', 'Next'), '@end'], 'Next: Study', kind='big hot')]), [e1], sfx=RAMPS)
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[k]()
