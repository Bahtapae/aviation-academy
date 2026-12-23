"""Section 7 (Airports and Radio Communication) videos, part 6: Tower, from the takeoff to parking (5 videos). Writes 06-tower/v1..v5/video.json.
Facts: AIM 3-2-5, 4-3-2, 4-3-3, 4-3-11, 4-3-14, 4-3-18, 4-3-21, 4-3-23; the Pilot/Controller Glossary; 14 CFR 91.123, 91.129."""
import sys
from rx import *
F = '06-tower'
TW = 'Aviationary Tower, '
R = 1535
def side(t, text, y, **kw): return word(t, text, xy=[R, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 56), **kw)
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind='big', fs=60, **kw)
P18 = Pattern(); P18C = Pattern(cx=920, box=(420, 50, 1080, 980))
def talk(y=60, h=900, **kw): return chat([1190, y, 690], h, fs=kw.pop('fs', 42), **kw)   # the words beside the pattern
LAND = cam((34, 2024, 76), (-14, 1700, 30), 56)               # behind an airplane on final for runway 18
def onfinal(b=16, k=1.7, y=1972, d=42): return go((0, (0, y, 64), 180), (b, (0, y - d, 60), 180), k=k)
LIFT = cam((-38, 652, 8), (2, 540, 21), 60)                   # beside runway 18, the airplane has just left the ground
OFF = cam((-54, 592, 7), (-32, 646, 1.5), 62)                 # where Alpha Three leaves the runway


def v1():
    v = RX(F + '/v1', 6, 1, 'Watch it done', 'Up and away', music=0, poster=30.0); S, E = v.S, v.E
    a1 = v.n('a1', 'The wheels leave the ground. Now what do you say? Nothing. You fly. You stay on Tower, and you listen. If they want something, they will call you.', 'aim-4-3-2', 'fly-first')
    v.sh('SCENE', 'Fly first', '3D: your Cessna leaves runway 18 and climbs',
         scene(LIFT, {'you': go((0, (0, 606, 6), 180, {'pitch': 7}), (12, (0, 530, 22), 180, {'pitch': 7}), k=1.7)}, words=[top([S('a1', 'You fly'), '@end'], 'Fly first. Stay on Tower.')]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'What you do next, you told them before the takeoff. There are two common plans. Leave: you say in which direction. Or stay, and practice landings: that is called remaining in the pattern.', 'aim-4-3-2', 'pcg')
    v.sh('TEACH', 'Leave, or stay', 'The runway from above: one arrow leaves to the south, another path goes around in a rectangle and back to the runway',
         flat('sky', marks=[html([.05, '@end'], P18.base(ghost=False)), mk('arrow', [S('b1', 'Leave'), S('b1', 'Or stay')], a={'xy': [560, 700]}, b={'xy': [560, 1000]}, w=22), *[html([S('b1', 'Or stay', i * .35), '@end'], P18.leg(k, name=False)) for i, k in enumerate(('dep', 'xw', 'dw', 'base', 'fin'))], sprite([mv(.1, P18.at('fin', 1), 180), mv(S('b1', 'Leave', -.2), P18.at('dep', .2), 180), mv(S('b1', 'Or stay', -.6), (560, 960), 180)], topplane(), t=(.05, S('b1', 'Or stay', -.1))), sprite([mv(S('b1', 'Or stay'), P18.at('dep', .1), 180), mv(S('b1', 'Or stay', 2), P18.at('dep', .97), 180), mv(S('b1', 'Or stay', 3), P18.at('xw', .95), 90), mv('@end', P18.at('dw', .8), 0)], topplane(), t=(S('b1', 'Or stay'), '@end'))],
              words=[side([S('b1', 'Leave'), '@end'], '1  Leave: which way?', 380), side([S('b1', 'Or stay'), '@end'], '2  Stay in the pattern', 530, color='blue')]), [b1], sfx=CRUISE)
    c1 = v.n('c1', 'So your call to Tower gets one more part.', gap=.3)
    y1 = v.call('y1', 'you', [('x', TW + ME + ', holding short of runway one eight, ready for takeoff,'), ('w', 'departing to the south.')], 'aim-4-3-2', hl=['w:hl'])
    c2 = v.n('c2', 'Or this.', gap=.25)
    y2 = v.call('y2', 'you', [('x', '...ready for takeoff,'), ('w', 'remaining in the pattern.')], 'aim-4-3-2', hl=['w:hb'])
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('m', 'make left closed traffic,'), ('c', 'runway one eight, cleared for takeoff.')], 'pcg', hl=['m:hb'])
    c3 = v.n('c3', 'Closed traffic is Tower\'s name for the same thing: you stay, and go around. Left tells you which way to turn.', 'pcg')
    v.sh('TEACH', 'Say your plan', '3D: your Cessna at the hold line of runway 18; the call with the plan at its end, and Tower\'s answer: make left closed traffic',
         scene(cam((-86, 1484, 7), (-4, 1524, 1.4), 62), {'you': at(-49, 1516.5, 90, k=1.2)}, cards=[chat([960, 60, 920], 860, fs=44)]), [c1, y1, c2, y2, t1, c3], sfx=TAXI)
    d1 = v.n('d1', 'You are leaving. When may you change the frequency? Tower\'s airspace is only a few miles wide. Once you are out of it, you may simply go. You do not have to ask.', 'aim-4-3-2', 'aim-3-2-5')
    d2 = v.n('d2', 'Sometimes, Tower lets you go early.', gap=.25)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('f', 'frequency change approved.')], 'aim-4-3-2', hl=['f:hg'])
    y3 = v.call('y3', 'you', [('f', 'Frequency change approved,'), ('n', ME + '.')], 'aim-4-2-3', hl=['f:hg'])
    v.sh('TEACH', 'When may you leave?', '3D: from high above, Tower\'s block of air as a see-through cylinder around the airport; your airplane flies out of it to the south',
         scene(cam((-9000, -17500, 6000), (1500, -3500, 0), 56), {'you': go((0, (0, -3600, 600), 180), (S('d1', 'Once', -.3), (0, -6400, 900), 180), (S('d1', 'you may simply'), (0, -9200, 950), 180), ('@end', (0, -11600, 1000), 180), k=170)}, zones=[{'c': [0, 762], 'r': 7400, 'h': [0, 762], 'color': 'blue', 't': S('d1', 'Tower\'s'), 'o': .8}], words=[word([S('d1', 'Tower\'s'), S('d1', 'Once')], 'Tower\'s airspace', [0, 762, 762], dy=-110, kind='big', color='blue'), word([S('d1', 'you may simply'), S('d2')], 'Outside: you may go', 'you', dy=-120, kind='big')]), [d1, d2, t2, y3], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. You are at the hold line of runway one eight. You are ready, and you want to leave to the north. Call Tower.', wait=7.5)
    y4 = v.call('y4', 'you', [('x', TW + ME + ', holding short of runway one eight, ready for takeoff, departing to the north.')], 'aim-4-3-2')
    v.sh('LIST', 'Your turn', '3D: your Cessna at the hold line; three facts, a ring that runs down, and then the call',
         scene(cam((-86, 1484, 7), (-4, 1524, 1.4), 62), {'you': at(-49, 1516.5, 90, k=1.2)}, cards=[terms([1000, 90, 860], t=S('e1', 'You are at', -.2), fs=46, items=[term(S('e1', 'You are at'), 'Holding short of 18'), term(S('e1', 'You are ready'), 'Ready'), term(S('e1', 'and you want'), 'Leaving to the north')]), turn([1000, 540, 860], E('e1', '$', .1), S('y4', None, -.1), text='Your turn: call Tower')]), [e1, y4], sfx=[*TAXI, beep(E('e1', '$', .1))])
    v.save()


FAR = Map(620, 540, 27, name_at=(0, 176))


def v2():
    v = RX(F + '/v2', 6, 2, 'Key idea', 'Coming in: did they say your name?', music=1, poster=50.0, verify=['Aviationary Field has Class D airspace in this course (fictional).']); S, E = v.S, v.E
    a1 = v.n('a1', 'Coming back. First, the recording: get the letter. Then call Tower about fifteen miles out. That leaves time to talk before you are close.', 'aim-4-3-2', 'aim-4-1-13', gap=.3)
    y1 = v.call('y1', 'you', [('a', TW + ME + ', student pilot,'), ('p', 'one five miles north, three thousand five hundred,'), ('w', 'landing,'), ('k', 'with information Kilo.')], 'aim-4-3-2', 'aim-4-2-3', hl=['p:hb', 'w:hv', 'k:hl'])
    v.sh('SCENE', 'Fifteen miles out', 'A map: the airport, its block of airspace in blue, and your airplane fifteen miles to the north; you call Tower',
         flat('sky', marks=[html([.05, '@end'], FAR.base() + f'<circle cx="{FAR.cx}" cy="{FAR.cy}" r="{4.3 * FAR.px:.0f}" fill="#1D5FA8" fill-opacity=".20" stroke="#1D5FA8" stroke-width="7" stroke-dasharray="22 14"/>'), html([S('a1', 'about fifteen'), '@end'], FAR.line(0, 15, '15 miles', k=.62, a=.3)), sprite([mv(.1, FAR.at(0, 15.8), 180), mv('@end', FAR.at(0, 14.6), 180)], topplane(s=1.1))],
              words=[side([S('a1', 'get the letter'), S('a1', 'Then call')], '1  Get the letter', 200), side([S('a1', 'Then call'), '@end'], '2  Call Tower', 330)], cards=[chat([1240, 440, 640], 560, fs=42)]), [a1, y1], sfx=CRUISE)
    b1 = v.n('b1', 'Why so early? Around the airport there is a block of air that belongs to Tower. It is called Class D. You may not fly into it before you and Tower have talked, both ways.', 'aim-3-2-5', 'cfr-91-129')
    v.sh('TEACH', 'Tower\'s block of air', '3D: from high above, a see-through blue cylinder around the airport; your airplane flies toward it from the north',
         scene(cam((-9000, 19500, 6000), (-300, 5500, 0), 56), {'you': go((0, (0, 13600, 900), 180), (16, (0, 10200, 900), 180), k=145)}, zones=[{'c': [0, 762], 'r': 7400, 'h': [0, 762], 'color': 'blue', 't': S('b1', 'Around'), 'o': .8}], words=[word([S('b1', 'It is called'), '@end'], 'Class D: talk first', [0, 762, 762], dy=-110, kind='big', color='blue')]), [b1], sfx=CRUISE)
    c1 = v.n('c1', 'And here is the trick question that every student gets. Did Tower say your name? Listen to three answers.', 'aim-3-2-5', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('s', 'stand by.')], 'aim-3-2-5', hl=['n:hg'])
    c2 = v.n('c2', 'They said your name. You have talked, both ways. You may go in. Stand by only means: wait for the rest.', 'aim-3-2-5')
    v.sh('TEACH', 'Answer one: your name', '3D: your Cessna in the air; Tower answers with its name; a green check: you may go in',
         scene(PROFILE, {'you': hover(22)}, words=[top([S('c2'), '@end'], 'Your name: you may go in', color='ok')], marks=[mk('badge', [S('c2'), '@end'], p='you', dy=-150, ok=True)]), [c1, t1, c2], sfx=CABIN)
    d1 = v.n('d1', 'The second answer.', gap=.25)
    t2 = v.call('t2', 'twr', [('n', 'Aircraft calling Aviationary Tower,'), ('s', 'stand by.')], 'aim-3-2-5', hl=['n:hl'])
    d2 = v.n('d2', 'No name. That does not count. Stay out, and wait. If nothing comes, call again.', 'aim-3-2-5')
    v.sh('TEACH', 'Answer two: no name', '3D: your Cessna in the air; Tower answers without its name; a red cross: stay outside',
         scene(PROFILE, {'you': hover(14)}, words=[top([S('d2'), '@end'], 'No name: stay outside', color='no')], marks=[mk('badge', [S('d2'), '@end'], p='you', dy=-150, ok=False)]), [d1, t2, d2], sfx=CABIN)
    e1 = v.n('e1', 'And the third.', gap=.25)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('r', 'remain outside the Class Delta airspace,'), ('s', 'and stand by.')], 'aim-3-2-5', hl=['r:hl'])
    e2 = v.n('e2', 'Your name, but also a clear order: remain outside. So you turn, and stay out until they call you.', 'aim-3-2-5', 'cfr-91-123')
    v.sh('TEACH', 'Answer three: remain outside', '3D: your Cessna in the air; Tower says its name and remain outside; a red cross',
         scene(PROFILE, {'you': hover(18)}, words=[top([S('e2', 'remain outside'), '@end'], 'Remain outside', color='no')], marks=[mk('badge', [S('e2', 'remain outside'), '@end'], p='you', dy=-150, ok=False)]), [e1, t3, e2], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. You call, and you hear: Cessna one seven two Alpha Victor, Aviationary Tower, stand by. May you go in?', wait=2.6)
    f2 = v.n('f2', 'Yes. Your name was in it. So you may fly in, and keep listening.', 'aim-3-2-5')
    f3 = v.n('f3', 'And if you had heard: aircraft calling Aviationary Tower, stand by? Then no. You stay outside.', 'aim-3-2-5')
    v.sh('LIST', 'Your turn', 'The map with the blue block of airspace and your airplane at its edge; after a pause: yes; then the other answer: no',
         flat('warm', marks=[html([.05, '@end'], FAR.base() + f'<circle cx="{FAR.cx}" cy="{FAR.cy}" r="{4.3 * FAR.px:.0f}" fill="#1D5FA8" fill-opacity=".20" stroke="#1D5FA8" stroke-width="7" stroke-dasharray="22 14"/>'), sprite([mv(.1, FAR.at(0, 9), 180), mv(S('f2'), FAR.at(0, 6.4), 180), mv(S('f3'), FAR.at(0, 4.9), 180), mv('@end', FAR.at(0, 4.8), 180)], topplane(s=1.1))],
              words=[side([S('f2'), '@end'], 'Your name: yes', 460, color='ok', fs=66), side([S('f3', 'Then no'), '@end'], 'No name: no', 620, color='no', fs=66)], cards=[turn([1240, 380, 620], E('f1', '$', .1), S('f2', None, -.1), text='May you go in?')]), [f1, f2, f3], sfx=[*CRUISE, beep(E('f1', '$', .1))])
    v.save()


def v3():
    v = RX(F + '/v3', 6, 3, 'How it works', 'Where Tower wants you', music=2, poster=30.0); S, E = v.S, v.E
    a1 = v.n('a1', 'To land, airplanes fly around the runway in a rectangle. It is called the traffic pattern, and every side has a name. Learn them, because Tower {uses|yoozes} them all the time. And airplanes like yours all fly it at the same height.', 'aim-4-3-2', 'aim-4-3-3')
    a2 = v.n('a2', 'Beside the runway, the other way: downwind. Then base. Then final, straight to the runway. After a takeoff: departure, and crosswind.', 'aim-4-3-2')
    v.sh('SCENE', 'The five sides', 'The runway from above with a dashed rectangle around it; an airplane flies along it and each side lights up with its name',
         flat('sky', marks=[html([.05, '@end'], P18C.base()), *[html([S('a2', w_, .2), '@end'], P18C.leg(k)) for k, w_ in (('dw', 'downwind'), ('base', 'Then base'), ('fin', 'Then final'), ('dep', 'departure'), ('xw', 'and crosswind'))],
              sprite([mv(.1, P18C.at('xw', .3), 90), mv(S('a2'), P18C.at('dw', .1), 0), mv(S('a2', 'Then base', -.3), P18C.at('dw', .95), 0), mv(S('a2', 'Then final', -.2), P18C.at('base', .9), 270), mv(S('a2', 'After'), P18C.at('fin', .9), 180), mv(S('a2', 'and crosswind'), P18C.at('dep', .97), 180), mv('@end', P18C.at('xw', .8), 90)], topplane())]), [a1, a2], sfx=CRUISE)
    b1 = v.n('b1', 'So when Tower says this, you know where to go.', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ', Aviationary Tower,'), ('e', 'enter left downwind, runway one eight.')], 'aim-4-3-2', hl=['e:hb'])
    y1 = v.call('y1', 'you', [('e', 'Left downwind, runway one eight,'), ('n', ME + '.')], 'aim-4-4-7', hl=['e:hb'])
    b2 = v.n('b2', 'Left means that all your turns will be to the left.', 'aim-4-3-3')
    v.sh('TEACH', 'Enter left downwind', 'The pattern from above: your airplane comes from the side and joins the downwind leg, which lights up blue',
         flat('sky', marks=[html([.05, '@end'], P18.base()), html([S('t1', 'enter left'), '@end'], P18.leg('dw')), html([S('b2', 'all your turns'), '@end'], P18.leg('base', name=False)), html([S('b2', 'all your turns', .4), '@end'], P18.leg('fin', name=False)), sprite([mv(.1, (1100, 900), 315), mv(S('b2'), P18.at('dw', .42), 315), mv('@end', P18.at('dw', .72), 0)], topplane())], cards=[talk(120)], words=[side([S('b2'), '@end'], 'Left = left turns', 850, color='blue')]), [b1, t1, y1, b2], sfx=CRUISE)
    c1 = v.n('c1', 'Often you must report. That means: call me when you are there.', 'aim-4-3-2', gap=.3)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('r', 'report midfield left downwind, runway one eight.')], 'aim-4-3-2', hl=['r:hl'])
    c2 = v.n('c2', 'You say it back. You fly there. And when you are beside the middle of the runway:', gap=.3)
    y2 = v.call('y2', 'you', [('x', TW + ME + ', midfield left downwind, runway one eight.')], 'aim-4-3-2')
    v.sh('TEACH', 'Report midfield', '3D: beside your Cessna on the downwind leg, with the airport below it',
         scene(cam((612, 560, 285), (440, 735, 212), 56), {'you': go((0, (548, 590, 266), 0), (26, (548, 625, 266), 0), k=1.7)}, words=[top([S('c1', 'call me'), S('t2')], 'Report = call me there'), top([S('y2'), '@end'], 'Midfield downwind')]), [c1, t2, c2, y2], sfx=CABIN)
    d1 = v.n('d1', 'And when it is busy, you get a number.', gap=.25)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('s', 'number two, follow the Skylane on final.')], 'aim-4-3-2', hl=['s:hl'])
    d2 = v.n('d2', 'Find that airplane first. Do you see it?', gap=.25)
    y3 = v.call('y3', 'you', [('s', 'Number two, traffic in sight,'), ('n', ME + '.')], 'pcg', hl=['s:hl'])
    d3 = v.n('d3', 'If you do not see it, say: negative contact. Then Tower knows, and can help you.', 'pcg')
    v.sh('TEACH', 'Number two', 'The pattern from above: another airplane is on final, yours is on downwind behind it',
         flat('sky', marks=[html([.05, '@end'], P18.base()), sprite([mv(.1, P18.at('base', .75), 270), mv(S('t3', 'number two'), P18.at('fin', .1), 180), mv('@end', P18.at('fin', .8), 180)], topplane('#B8860B')), sprite([mv(.1, P18.at('dw', .3), 0), mv('@end', P18.at('dw', .9), 0)], topplane())],
              words=[side([S('t3', 'number two'), '@end'], 'Number 1: the Skylane', 130, fs=50), side([S('t3', 'number two', .4), '@end'], 'Number 2: you', 245, kind='big hot', fs=50), side([S('y3'), '@end'], 'See it: in sight', 860, color='ok', fs=50), side([S('d3'), '@end'], 'Not: negative contact', 975, color='no', fs=50)], cards=[talk(330, 470)]), [d1, t3, d2, y3, d3], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. Tower says: enter left base, runway one eight. Which side is it?', wait=2.8)
    e2 = v.n('e2', 'This one. The short side, just before final.', 'aim-4-3-2')
    v.sh('LIST', 'Your turn', 'The empty pattern; after a pause the base leg lights up', flat('warm', marks=[html([.05, '@end'], P18.base()), html([S('e2'), '@end'], P18.leg('base'))], cards=[turn([1230, 400, 640], E('e1', '$', .1), S('e2', None, -.1), text='Which side?')]), [e1, e2], sfx=[*CRUISE, beep(E('e1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 6, 4, 'The rule that saves lives', 'Cleared to land', music=3, poster=20.0, verify=['Student pilots should not take part in land and hold short operations (AIM 4-3-11).']); S, E = v.S, v.E
    a1 = v.n('a1', 'You are on final. The runway is right there. Can you land?', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('c', 'runway one eight, cleared to land.')], 'aim-4-3-2', 'pcg', hl=['c:hg'])
    y1 = v.call('y1', 'you', [('c', 'Runway one eight, cleared to land,'), ('n', ME + '.')], 'aim-4-4-7', hl=['c:hg'])
    a2 = v.n('a2', 'Now you can. At an airport with a tower, nobody lands without these words. And when you say them back, say the runway too.', 'aim-4-3-2', 'cfr-91-129')
    v.sh('SCENE', 'The words you need', '3D: behind your Cessna on final, runway 18 ahead; Tower clears you to land and you say it back', scene(LAND, {'you': onfinal(22)}, words=[top([S('a2', 'nobody'), '@end'], 'No clearance, no landing')]), [a1, t1, y1, a2], sfx=CABIN)
    b1 = v.n('b1', 'What if you are close, and nobody has said it? Then ask. Do not just hope.', 'aim-4-3-2', gap=.3)
    y2 = v.call('y2', 'you', [('x', TW + ME + ', on final, runway one eight.')], 'aim-4-3-2')
    b2 = v.n('b2', 'Still nothing? You do not land. You go around.', 'aim-4-3-2', 'pcg')
    v.sh('TEACH', 'Nobody said it?', '3D: beside your Cessna on final', scene(FINALV, {'you': go((0, (0, 1995, 64), 180), (16, (0, 1958, 61.5), 180), k=1.6)}, words=[top([S('b1', 'Then ask'), S('b2')], 'Ask'), top([S('b2', 'You do not'), '@end'], 'Go around', color='no')]), [b1, y2, b2], sfx=CABIN)
    c1 = v.n('c1', 'Sometimes Tower tells you to.', gap=.25)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('g', 'go around.')], 'pcg', hl=['g:hl'])
    c2 = v.n('c2', 'Full power. Climb. Fly the airplane first. Then answer.', 'fly-first', 'pcg', gap=.3)
    y3 = v.call('y3', 'you', [('g', 'Going around,'), ('n', ME + '.')], 'pcg', hl=['g:hl'])
    v.sh('TEACH', 'Go around', '3D: your Cessna over the runway climbs away instead of landing',
         scene(cam((-62, 1330, 9), (0, 1220, 21), 60), {'you': go((0, (0, 1300, 13), 180, {'pitch': 0}), (S('t2', 'go around', .8), (0, 1262, 11), 180, {'pitch': 0}), ('@end', (0, 1130, 42), 180, {'pitch': 9}), k=1.5)}, words=[top([S('c2'), S('y3')], '1  Fly.   2  Then talk.')]), [c1, t2, c2, y3], sfx=CRUISE)
    d1 = v.n('d1', 'If you practice, you can ask for more. A touch and go: you land, and you take off again. Or the option: you choose at the last moment. Land, touch and go, or just fly over.', 'pcg', 'aim-4-3-23')
    v.sh('TEACH', 'Touch and go, the option', '3D: your Cessna touches the runway and lifts off again; two rows explain touch and go and the option',
         scene(cam((-62, 1330, 9), (0, 1186, 6), 62), {'you': go((0, (0, 1318, 14), 180), (7, (0, 1262, 1), 180), (12, (0, 1232, 0), 180), ('@end', (0, 1213, 11), 180, {'pitch': 7}), k=1.5)}, cards=[words([920, 70, 940], [w(S('d1', 'A touch'), 'Touch and go', 'Land, and take off again', st=S('d1', 'you land')), w(S('d1', 'Or the option'), 'The option', 'You choose at the last moment', st=S('d1', 'you choose'))], S('d1', 'A touch', -.2), fs=46)]), [d1], sfx=CRUISE)
    d2 = v.n('d2', 'You ask for it on the way in.', gap=.25)
    y5 = v.call('y5', 'you', [('x', TW + ME + ', left downwind, runway one eight,'), ('q', 'request touch and go.')], 'pcg', 'aim-4-3-2', hl=['q:hv'])
    t4 = v.call('t4', 'twr', [('n', ME + ','), ('c', 'runway one eight, cleared touch and go.')], 'pcg', hl=['c:hg'])
    v.sh('TEACH', 'Ask on the way in', '3D: your Cessna on the downwind leg with the airport below; you ask for a touch and go, and Tower clears you for it',
         scene(DOWNW, {'you': downwind(18)}), [d2, y5, t4], sfx=CABIN)
    e1 = v.n('e1', 'And one that you should refuse.', gap=.25)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('c', 'cleared to land runway one eight,'), ('h', 'hold short of runway two seven for crossing traffic.')], 'aim-4-3-11', hl=['h:hl'])
    e2 = v.n('e2', 'You would have to stop before the other runway. The FAA says: student pilots, do not do this. So you answer:', 'aim-4-3-11', gap=.3)
    y4 = v.call('y4', 'you', [('u', 'Unable,'), ('x', 'student pilot, ' + ME + '.')], 'aim-4-3-11', 'pcg', hl=['u:hl'])
    v.sh('LIST', 'Land and hold short: say unable', 'The airport diagram: landing on runway 18 with a red bar before runway 27; you answer unable',
         flat('sky', cards=[chat([880, 60, 980], 680, fs=46), dgm([60, 40, 760], 1000, {'x': -60, 'y': 1190, 'w': 620}, .1, you={'keys': [{'t': 0, 'x': 0, 'y': 1560, 'hdg': 180}]}, route=[{'t': S('t3', 'cleared'), 'pts': [[0, 1500], [0, 1080]], 'd': 1.6}], holds=[{'t': [S('t3', 'hold short'), '@end'], 'x': 0, 'y': 1052}])], words=[word([S('e2', 'You would'), S('e2', 'The FAA')], 'Stop before runway 27', xy=[1370, 860], kind='big', fs=60), word([S('e2', 'student pilots'), '@end'], 'Students: say unable', xy=[1370, 860], kind='big hot', fs=60)]), [e1, t3, e2, y4], sfx=CRUISE)
    v.save()


def v5():
    v = RX(F + '/v5', 6, 5, 'Put it together', 'After you land', music=4, poster=30.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You are down. Slow down, stay on the center line, and leave at the first taxiway you can, or the one Tower names. Do not stop on the runway, and do not turn around on it.', 'aim-4-3-21', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('r', 'turn right at Alpha Three,'), ('g', 'contact Ground, point seven.')], 'aim-4-3-14', 'aim-4-3-21', hl=['r:hb', 'g:hl'])
    y1 = v.call('y1', 'you', [('r', 'Right at Alpha Three,'), ('g', 'Ground, point seven,'), ('n', ME + '.')], 'aim-4-2-3', hl=['r:hb', 'g:hl'])
    v.sh('SCENE', 'Leave the runway', '3D: your Cessna rolls on runway 18 and turns off to the right onto Alpha Three',
         scene(cam((-62, 594, 8), (-4, 676, 1), 60), {'you': go((0, (0, 752, 0), 180), (E('t1', '$'), (0, 676, 0), 180), (E('y1', '$', -.5), (-3, 645, 0), 215), ('@end', (-14, 640, 0), 270), k=1.3)}), [a1, t1, y1], sfx=TAXI)
    b1 = v.n('b1', 'Do not stop yet. Roll until your whole airplane is past the four yellow lines. The tail too. Then stop, and change to Ground. Why so far? The next airplane may already be landing behind you.', 'aim-4-3-21', 'aim-2-3-5')
    v.sh('TEACH', 'Past the lines, tail too', '3D: your Cessna crosses the hold line on Alpha Three and stops behind it',
         scene(OFF, {'you': go((0, (-24, 640, 0), 270), (S('b1', 'The tail', .8), (-50, 640, 0), 270), ('@end', (-51, 640, 0), 270), k=1.25)}, words=[top([S('b1', 'The tail'), '@end'], 'The whole airplane, tail too')]), [b1], sfx=TAXI)
    c1 = v.n('c1', 'And do not change early. As long as you are on the runway, you stay on Tower, until they send you away.', 'aim-4-3-14')
    c2 = v.n('c2', 'Now Ground. Say where you left the runway, and where you want to park.', 'aim-4-3-18', gap=.3)
    y2 = v.call('y2', 'you', [('a', 'Aviationary Ground, ' + ME + ','), ('p', 'clear of runway one eight at Alpha Three,'), ('w', 'taxi to the main ramp.')], 'aim-4-3-18', hl=['p:hb', 'w:hv'])
    g1 = v.call('g1', 'gnd', [('x', ME + ', Aviationary Ground, taxi to the main ramp via Alpha.')], 'aim-4-3-18')
    y3 = v.call('y3', 'you', [('x', 'Main ramp via Alpha, ' + ME + '.')], 'aim-4-3-18')
    v.sh('TEACH', 'Call Ground', '3D: your Cessna stands behind the hold line on Alpha Three; the conversation with Ground as bubbles',
         scene(cam((-82, 607, 8), (-19, 643, 1.5), 60), {'you': at(-52, 640, 270, k=1.35)}, cards=[chat([940, 60, 940], 860, fs=44)]), [c1, c2, y2, g1, y3], sfx=TAXI)
    d1 = v.n('d1', 'Here is the whole way home. The recording. Tower, fifteen miles out. The pattern. Cleared to land. Off the runway. Ground. And the ramp. Seven steps, and now you know the words for each one.', 'aim-4-3-2', 'aim-4-3-14')
    v.sh('TEACH', 'The whole way home', 'A map: your airplane flies from the north into the pattern and to the runway, while the steps are listed one by one',
         flat('sky', marks=[html([.05, '@end'], P18.base()), sprite([mv(.1, (1080, 90), 200), mv(S('d1', 'The pattern'), P18.at('dw', .55), 0), mv(S('d1', 'Cleared', -.2), P18.at('base', .6), 270), mv(S('d1', 'Off the', -.2), (P18.cx, 480), 180), mv(S('d1', 'Ground'), (P18.cx - 80, 560), 270), mv('@end', (P18.cx - 200, 640), 270)], topplane())],
              cards=[card('sheet', [1210, 60, 650], S('d1', 'The recording', -.2), fs=54, rows=[{'s': '1  Recording', 't': S('d1', 'The recording')}, {'s': '2  Tower, 15 miles', 't': S('d1', 'Tower')}, {'s': '3  Pattern', 't': S('d1', 'The pattern')}, {'s': '4  Cleared to land', 't': S('d1', 'Cleared')}, {'s': '5  Off the runway', 't': S('d1', 'Off the')}, {'s': '6  Ground', 't': S('d1', 'Ground')}, {'s': '7  Ramp', 't': S('d1', 'And the ramp')}])]), [d1], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. You landed on runway one eight, and you are clear at Alpha Two. You want the T-hangars. Call Ground.', wait=7.0)
    y4 = v.call('y4', 'you', [('x', 'Aviationary Ground, ' + ME + ', clear of runway one eight at Alpha Two, taxi to the T-hangars.')], 'aim-4-3-18')
    v.sh('LIST', 'Your turn', '3D: your Cessna just off the runway; the facts, a ring that runs down, and then the call',
         scene(cam((-86, 298, 9), (-17, 333, 1.5), 60), {'you': at(-52, 330, 270, k=1.35)}, cards=[terms([960, 110, 900], t=S('e1', 'and you are', -.2), fs=46, items=[term(S('e1', 'and you are'), 'Clear of 18 at Alpha Two'), term(S('e1', 'You want'), 'To the T-hangars')]), turn([960, 470, 900], E('e1', '$', .1), S('y4', None, -.1), text='Your turn: call Ground')]), [e1, y4], sfx=[*TAXI, beep(E('e1', '$', .1))])
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
