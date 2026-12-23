"""Section 7 (Airports and Radio Communication) videos, part 5: taxi with Ground, up to the takeoff clearance (5 videos). Writes 05-ground/v1..v5/video.json.
Facts: AIM 2-3-5, 2-3-9, 2-3-10, 4-2-3, 4-2-4, 4-3-10, 4-3-14, 4-3-18, 4-3-21, 5-2-5; the Pilot/Controller Glossary; 14 CFR 91.123."""
import sys
from rx import *
F = '05-ground'
YOU = at(*SPOT6, k=K)
HOLD27 = cam((-152, 912, 8), (-66, 985, 1.5), 62)             # beside you at the hold line of runway 9-27 on Alpha
HOLD18B = cam((-152, 1462, 8), (-60, 1530, 1.5), 62)          # beside you on Alpha, just before the turn to runway 18
A5 = cam((-79, 1485, 6.5), (-22, 1528, 1.4), 62)                # at the hold line of runway 18 on Alpha Five
RAMP_A = [[-203, 315], [-175, 345], [-120, 380]]              # out of parking onto Alpha
DV = {'x': -80, 'y': 772, 'w': 1300}                          # the whole airport
D27 = {'x': -235, 'y': 1075, 'w': 830}                        # both places where a taxiway crosses runway 27, up to runway 18
def D(t=.1, box=(60, 40, 760), h=1000, view=None, **kw): return dgm(list(box), h, view or DV, t, **kw)
def tag(t, x, y, text, **kw): return {'t': list(t) if isinstance(t, (list, tuple)) else [t, '@end'], 'x': x, 'y': y, 'text': text, **kw}
R = 1370                                                      # the middle of the free part at the right of the diagram
def talk(h, y=60, **kw): return chat([880, y, 980], h, fs=kw.pop('fs', 46), **kw)   # the words beside the diagram
LETTER = '<rect x="230" y="250" width="420" height="420" rx="40" fill="#fff" stroke="#0B6B78" stroke-width="12"/><text x="440" y="560" text-anchor="middle" style="font:850 330px Archivo;fill:#0B6B78">K</text>'
PENCIL = '<g transform="translate(440 460) rotate(-42)"><path d="M-250 -46H150L270 0L150 46H-250Z" fill="#FFC72C" stroke="#14181B" stroke-width="12" stroke-linejoin="round"/><path d="M150 -46L270 0L150 46Z" fill="#F1D6AE" stroke="#14181B" stroke-width="12" stroke-linejoin="round"/><path d="M226 -17L270 0L226 17Z" fill="#14181B"/><rect x="-250" y="-46" width="66" height="92" fill="#E58A8A" stroke="#14181B" stroke-width="12"/><path d="M-184 0H150" stroke="#C98F00" stroke-width="9"/></g><path d="M250 730C330 690 380 770 470 728S600 712 640 742" fill="none" stroke="#14181B" stroke-width="12" stroke-linecap="round"/>'
def side(t, text, y, **kw): return word(t, text, xy=[R, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 56), **kw)


def v1():
    v = RX(F + '/v1', 5, 1, 'Watch it done', 'Call Ground', music=0, poster=60.0, verify=['Where the ramp ends and the controlled part begins is different at every airport: ask your instructor to show you the line at yours.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Your engine is running. On the ramp, you may move on your own, slowly. But the taxiways belong to Ground. So you call before you roll onto one.', 'aim-4-3-18', 'pcg')
    v.sh('SCENE', 'Where Ground begins', '3D: the ramp from above with your Cessna; the taxiway beyond it lights up in green: ask Ground first',
         scene(cam((15, 150, 150), (-190, 400, 0), 58), {'you': at(*SPOT6, k=2.6), 'oth': at(-203, 255, 90, k=2.6)}, marks=[mk('path', [S('a1', 'But the taxiways'), '@end'], path=[[-120, 200, 0], [-120, 800, 0]], straight=True, color='green', w=22, dur=1.0)],
               words=[word([S('a1', 'On the ramp'), '@end'], 'Ramp: on your own', [-215, 330, 0], dy=-190, dx=-140, kind='big'), word([S('a1', 'belong'), '@end'], 'Taxiway: ask Ground', [-120, 560, 0], dy=-130, dx=90, kind='big', color='green')]), [a1], sfx=RAMPS)
    b1 = v.n('b1', 'Before the call, get three things ready. The letter from the recording. A pencil. And a map of the airport. It is called an airport diagram. Find yourself on it before you talk.', 'aim-4-1-13', 'aim-4-2-2')
    v.sh('TEACH', 'Three things ready', 'A big letter K, then a pencil, then the airport diagram with your airplane on the ramp; the three are listed at the right',
         flat('sky', marks=[html([S('b1', 'The letter'), S('b1', 'A pencil')], LETTER), html([S('b1', 'A pencil'), S('b1', 'And a map', .3)], PENCIL)], cards=[D(S('b1', 'And a map'), you={'keys': [{'t': 0, 'x': -203, 'y': 315, 'hdg': 90}]})], words=[intro(S('b1', 'The letter', -.1), 'Get three things ready'), side([S('b1', 'The letter'), '@end'], '1  The letter: Kilo', 300), side([S('b1', 'A pencil'), '@end'], '2  A pencil', 450), side([S('b1', 'airport diagram'), '@end'], '3  Airport diagram', 600)]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'Now the call. The same four parts, and then the letter.', 'aim-4-2-3', gap=.3)
    y1 = v.call('y1', 'you', [('to', 'Aviationary Ground,'), ('you', ME + ', student pilot,'), ('pos', 'at the main ramp,'), ('want', 'ready to taxi,'), ('let', 'with information Kilo.')], 'aim-4-2-3', 'aim-4-2-4', 'aim-4-3-18')
    v.sh('TEACH', 'The call', 'The call as five colored rows, each lit as it is said: who, who you are, where, what you want, and the letter',
         flat('sky', cards=[build([110, 120, 1700], [*WHO4, row('+', 'The letter', 'let', 'teal')], t=S('y1', None, -.5), fs=56, id='y1')], words=[intro(S('c1', 'The same', -.1), 'Now the call'), word([S('c1', 'The same'), S('y1', None, -.5)], 'Four parts', xy=[960, 430], kind='big', fs=96), word([S('c1', 'and then'), S('y1', None, -.5)], '+ the letter', xy=[960, 610], kind='big hot', fs=96)]), [c1, y1], sfx=QUIET)
    d1 = v.n('d1', 'And Ground answers. Pencil ready.', gap=.3)
    g1 = v.call('g1', 'gnd', [('x', ME + ', Aviationary Ground,'), ('r', 'runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    y2 = v.call('y2', 'you', [('r', 'Runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven,'), ('x', ME + '.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    d2 = v.n('d2', 'Now, and only now, you may move. Slowly, with your eyes outside.', 'aim-4-3-18')
    v.sh('TEACH', 'The answer, and you go', '3D: your Cessna on the ramp; Ground answers, you read it back, and then the airplane starts to roll',
         scene(NEAR2, {'you': go((0, (-203, 315, 0), 90), (S('d2', 'you may'), (-203, 315, 0), 90), ('@end', (-198, 315, 0), 90), k=K)}, cards=[chat([830, 90, 1010], 860, fs=46)]), [d1, g1, y2, d2], sfx=[*RAMPS])
    e1 = v.n('e1', 'What if Ground says this?', gap=.3)
    g2 = v.call('g2', 'gnd', [('x', ME + ', Aviationary Ground,'), ('s', 'stand by.')], 'pcg', hl=['s:hl'])
    e2 = v.n('e2', 'That is not a yes. You stay where you are, and you wait until they call you. Do not call again right away. They have not forgotten you.', 'pcg')
    v.sh('TEACH', 'Stand by is not a yes', '3D: your Cessna waits on the ramp; the words stand by light up', scene(DESK, {'you': at(*SPOT6, k=2.3), 'oth': go((0, (-120, 195, 0), 0), (14, (-120, 300, 0), 0), k=2.3)}, words=[word([S('e2'), '@end'], 'Wait', 'you', dy=-130, kind='big hot')]), [e1, g2, e2], sfx=TAXI)
    f1 = v.n('f1', 'Your turn. You are at the fuel island, and you have information Lima. You are ready to taxi. Say the whole call.', wait=8.5)
    y3 = v.call('y3', 'you', [('x', 'Aviationary Ground, ' + ME + ', student pilot, at the fuel island, ready to taxi, with information Lima.')], 'aim-4-2-3', 'aim-4-3-18')
    v.sh('LIST', 'Your turn', '3D: your Cessna at the fuel island; three facts, a ring that runs down, then the whole call is heard',
         scene(cam((-120, 505, 9), (-182, 556, 4), 56), {'you': at(-166, 536, 120, k=1.75)}, cards=[terms([1010, 110, 850], t=S('f1', 'You are at', -.2), fs=46, items=[term(S('f1', 'You are at'), 'At the fuel island'), term(S('f1', 'you have'), 'Information Lima'), term(S('f1', 'You are ready'), 'Ready to taxi')]), turn([1010, 560, 850], E('f1', '$', .1), S('y3', None, -.1), text='Your turn: call Ground')]), [f1, y3], sfx=[*RAMPS, beep(E('f1', '$', .1))])
    v.save()


def v2():
    v = RX(F + '/v2', 5, 2, 'How it works', 'Follow the words on the map', music=1, poster=40.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Ground answers with a route made of words. Put your finger on the map, and follow it.', gap=.3)
    g1 = v.call('g1', 'gnd', [('r', 'Runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    a2 = v.n('a2', 'It always comes in this order. First, where you are going: runway one eight. Then the road: Alpha. Then the place to stop: before runway two seven. Write it down while you listen: it goes fast.', 'aim-4-3-18')
    v.sh('SCENE', 'A route made of words', 'The airport diagram: a ring around the start of runway 18, an orange line along Taxiway Alpha, a red bar before runway 27, each as it is said',
         flat('sky', cards=[D(.1, you={'keys': [{'t': 0, 'x': -203, 'y': 315, 'hdg': 90}]}, route=[{'t': S('g1', 'taxi via'), 'pts': [*RAMP_A, [-120, 950]], 'd': 1.8}], rings=[{'t': [S('g1'), '@end'], 'x': 0, 'y': 1492, 'r': 62}], holds=[{'t': [S('g1', 'hold short'), '@end'], 'x': -120, 'y': 955}]), talk(300)],
              words=[side([S('a2', 'where you'), '@end'], '1  Where to: runway 18', 470), side([S('a2', 'Then the road'), '@end'], '2  Which way: Alpha', 610, color='blue'), side([S('a2', 'Then the place'), '@end'], '3  Stop before 27', 750, color='green')]), [a1, g1, a2], sfx=TAXI)
    b1 = v.n('b1', 'Careful with the first part. Runway one eight does not mean that you may drive onto it. It only tells you where you are going. You stop before it. The red sign with the white numbers says: here begins the runway.', 'aim-4-3-18', 'aim-2-3-8')
    v.sh('TEACH', 'Not onto the runway', '3D: your Cessna at the hold line in front of runway 18; the red bar: you stop here',
         scene(A5, {'you': go((0, (-66, 1516.5, 0), 90), (4.5, (-49.5, 1516.5, 0), 90), k=1.35)}, words=[NAMEB([S('b1', 'It only'), '@end'], 'You stop before the runway')]), [b1], sfx=TAXI)
    c1 = v.n('c1', 'And how do you find Alpha? Look at the signs. Black, with a yellow letter: you are on it. Yellow, with a black letter and an arrow: it is over there.', 'aim-2-3-9', 'aim-2-3-10')
    v.sh('TEACH', 'Signs help you', 'Two taxiway signs, drawn large: a black one with a yellow A, and a yellow one with a black C and an arrow',
         flat('sky', marks=[html([S('c1', 'Black, with'), '@end'], SIGN(470, 420, 'A', True)), html([S('c1', 'Yellow, with'), '@end'], SIGN(1450, 420, '\u2190 C', False))], words=[intro(S('c1', 'Black, with', -.1), 'How do you find Alpha?'), word([S('c1', 'you are on it'), '@end'], 'You are on Alpha', xy=[470, 720], kind='big', fs=60), word([S('c1', 'it is over'), '@end'], 'Charlie is to the left', xy=[1450, 720], kind='big', fs=60)]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'Another one. Now you are at the hangars. Follow the words.', gap=.3)
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('r', 'runway three six,'), ('v', 'taxi via Charlie, Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    d2 = v.n('d2', 'Charlie first, then Alpha: the order is the route. And look: the runway is right in the way. So say all of it back.', 'aim-4-3-18')
    v.sh('TEACH', 'Two taxiways', 'The diagram: from the hangars down Charlie, then along Alpha to runway 36; a red bar where Charlie meets runway 27',
         flat('sky', cards=[D(.1, you={'keys': [{'t': 0, 'x': -470, 'y': 1180, 'hdg': 180}]}, route=[{'t': S('g2', 'taxi via'), 'pts': [[-470, 1180], [-470, 1050]], 'd': .6}, {'t': S('d2'), 'pts': [[-470, 950], [-470, 640], [-120, 640], [-120, 8], [-52, 8]], 'd': 3.2, 'dash': True}], rings=[{'t': [S('g2', 'runway three'), '@end'], 'x': 0, 'y': 32, 'r': 62}], holds=[{'t': [S('g2', 'hold short'), '@end'], 'x': -470, 'y': 1046}]), talk(430)], words=[side([S('d2'), '@end'], '1  Charlie', 570, color='blue'), side([S('d2', 'then Alpha'), '@end'], '2  Alpha', 700, color='blue'), side([S('d2', 'And look'), '@end'], 'Runway 27 is in the way', 850, color='no')]), [d1, g2, d2], sfx=TAXI)
    e1 = v.n('e1', 'Your turn. You just landed, and you are on Alpha, at Alpha Three. Trace it with your finger.', gap=.4)
    g3 = v.call('g3', 'gnd', [('x', ME + ', taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven.')], 'aim-4-3-18', wait=5.0)
    e2 = v.n('e2', 'A little way on Alpha, left on Charlie, and stop before the runway. Not sure? Then do not move. Ask.', 'aim-4-3-18')
    v.sh('LIST', 'Your turn: trace it', 'The diagram with your airplane at Alpha Three; after a pause the route is drawn: Alpha, Charlie, and a red bar before runway 27',
         flat('warm', cards=[D(.1, view={'x': -250, 'y': 880, 'w': 680}, you={'keys': [{'t': 0, 'x': -112, 'y': 640, 'hdg': 270}]}, route=[{'t': S('e2'), 'pts': [[-112, 640], [-120, 640], [-470, 640], [-470, 940]], 'd': 2.6}], holds=[{'t': [S('e2', 'and stop'), '@end'], 'x': -470, 'y': 955}], rings=[{'t': [S('e1', 'and you are'), S('g3')], 'x': -112, 'y': 640, 'r': 78}]), talk(430), turn([1030, 560, 680], E('g3', '$', .1), S('e2', None, -.1), text='Trace the route')], words=[side([S('e2'), '@end'], '1  A little way on Alpha', 560), side([S('e2', 'left on'), '@end'], '2  Left on Charlie', 690), side([S('e2', 'and stop'), '@end'], '3  Stop before 27', 820, color='green'), side([S('e2', 'Not sure'), '@end'], 'Not sure? Ask.', 950, kind='big hot')]), [e1, g3, e2], sfx=[*TAXI, beep(E('g3', '$', .1))])
    v.save()


def NAMEB(t, text, **kw): return word(t, text, xy=[960, 130], kind='big', fs=60, **kw)
def SIGN(x, y, text, loc):
    bg, fg = ('#14181B', '#FFC72C') if loc else ('#FFC72C', '#14181B'); w_ = max(300, len(text) * 150 + 120); h = 330
    return f'<g transform="translate({x} {y})"><rect x="{-w_ / 2 + 40}" y="{h / 2}" width="26" height="90" fill="#5D6A73"/><rect x="{w_ / 2 - 66}" y="{h / 2}" width="26" height="90" fill="#5D6A73"/><rect x="{-w_ / 2}" y="{-h / 2}" width="{w_}" height="{h}" rx="14" fill="{bg}" stroke="#14181B" stroke-width="10"/>' + (f'<rect x="{-w_ / 2 + 22}" y="{-h / 2 + 22}" width="{w_ - 44}" height="{h - 44}" rx="6" fill="none" stroke="{fg}" stroke-width="10"/>' if loc else '') + f'<text y="82" text-anchor="middle" style="font:850 230px Archivo;fill:{fg}">{text}</text></g>'


def v3():
    v = RX(F + '/v3', 5, 3, 'The rule that saves lives', 'Hold short', music=2, poster=20.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Hold short. These may be the two most important words on the radio. They mean: stop before the runway, and do not touch it.', 'aim-4-3-18', 'aim-2-3-5')
    a2 = v.n('a2', 'Look at the ground. Four yellow lines: two solid, then two dashed. Behind them is the runway. Without a yes from the controller, no part of your airplane goes over them.', 'aim-2-3-5')
    v.sh('SCENE', 'Stop at the four lines', '3D: your Cessna stops at the hold line of runway 27; another airplane rolls past on the runway',
         scene(cam((-138, 936, 5), (-108, 978, .6), 66), {'you': go((0, (-120, 938, 0), 0), (3.5, (-120, 952, 0), 0), k=1.1), 'p2': go((8, (330, 1000, 5), 270), (15.5, (-330, 1000, 0), 270), k=1.5)}, marks=[mk('ring', [S('a2', 'Four yellow'), S('a2', 'Without')], p=[-114, 962, 0], r=330, ry=74)], words=[NAMEB([S('a1', 'stop before'), S('a2')], 'Hold short = stop before it'), NAMEB([S('a2', 'Without'), '@end'], 'No part of you over the line')]), [a1, a2], sfx=TAXI)
    b1 = v.n('b1', 'To cross, you need a clear yes, with the name of the runway in it. So you tell them where you are.', 'aim-4-3-18', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, ' + ME + ', holding short of runway two seven at Alpha.')], 'aim-4-3-18')
    g1 = v.call('g1', 'gnd', [('n', ME + ','), ('c', 'cross runway two seven at Alpha.')], 'aim-4-3-18', hl=['c:hg'])
    y2 = v.call('y2', 'you', [('c', 'Cross runway two seven at Alpha,'), ('n', ME + '.')], 'aim-4-3-18', hl=['c:hg'])
    b2 = v.n('b2', 'Look left. Look right. Then cross without stopping.', 'aim-4-3-18')
    v.sh('TEACH', 'Cross only when you hear cross', '3D: your Cessna at the hold line; you report, Ground says cross runway 27 at Alpha, you say it back, and the airplane rolls across',
         scene(HOLD27, {'you': go((0, (-120, 948, 0), 0), (S('b2', 'Then cross'), (-120, 948, 0), 0), (E('b2', '$', 1.5), (-120, 966, 0), 0), k=1.3)}, cards=[chat([1000, 70, 880], 800, fs=44)]), [b1, y1, g1, y2, b2], sfx=TAXI)
    c1 = v.n('c1', 'One yes is for one runway. If there are two on your way, each one needs its own. And the number that you hear must be the number on the red sign.', 'aim-4-3-18')
    v.sh('TEACH', 'One yes, one runway', 'The diagram: Charlie and Alpha both cross runway 27; a red bar at each crossing',
         flat('sky', cards=[D(.1, view=D27, route=[{'t': .4, 'pts': [[-470, 1180], [-470, 640], [-120, 640], [-120, 1510]], 'd': 2.4}], holds=[{'t': [S('c1', 'If there'), '@end'], 'x': -470, 'y': 1046}, {'t': [S('c1', 'If there', .5), '@end'], 'x': -120, 'y': 955}])], words=[side([S('c1'), '@end'], 'One yes = one runway', 400, fs=66), side([S('c1', 'If there'), '@end'], 'Two crossings here', 560, fs=66, color='no'), side([S('c1', 'each one'), '@end'], 'So you need two', 720, fs=66, kind='big hot')]), [c1], sfx=TAXI)
    d1 = v.n('d1', 'And always say hold short back, with the number of the runway. If you forget, they will ask.', 'aim-4-3-18', gap=.3)
    y3 = v.call('y3', 'you', [('x', 'Runway one eight, taxi via Alpha, ' + ME + '.')])
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('q', 'read back hold short instructions.')], 'aim-4-3-18', 'pcg', hl=['q:hl'])
    y4 = v.call('y4', 'you', [('h', 'Hold short of runway two seven,'), ('n', ME + '.')], 'aim-4-3-18', hl=['h:hg'])
    v.sh('TEACH', 'Say hold short back', '3D: your Cessna on the ramp; a readback without hold short, the controller asks for it, and you say it',
         scene(NEAR2, {'you': YOU}, cards=[chat([830, 130, 1010], 760, fs=48)]), [d1, y3, g2, y4], sfx=RAMPS)
    e1 = v.n('e1', 'Now a hard one. You are at the hangars.', gap=.3)
    g3 = v.call('g3', 'gnd', [('x', ME + ', runway one eight, taxi via Charlie, Alpha.')])
    e2 = v.n('e2', 'The runway is in the way. But nobody said cross, and nobody said hold short. May you cross?', 'aim-4-3-18', wait=2.8)
    e3 = v.n('e3', 'No. You stop at the line, and you ask.', 'aim-4-3-18')
    v.sh('LIST', 'Your turn', 'The diagram: from the hangars the route crosses runway 27, with a question mark there; after a pause a red bar: no, stop and ask',
         flat('warm', cards=[D(.1, view=D27, you={'keys': [{'t': 0, 'x': -470, 'y': 1180, 'hdg': 180}]}, route=[{'t': S('g3', 'taxi via'), 'pts': [[-470, 1180], [-470, 640], [-120, 640], [-120, 1510]], 'd': 2.4, 'dash': True}], rings=[{'t': [S('e2'), S('e3')], 'x': -470, 'y': 1000, 'r': 80}], holds=[{'t': [S('e3'), '@end'], 'x': -470, 'y': 1046}]), talk(430), turn([1030, 560, 680], E('e2', '$', .1), S('e3', None, -.1), text='May you cross?')], words=[side([S('e3'), '@end'], 'No: stop, and ask', 640, kind='big hot', fs=76)]), [e1, g3, e2, e3], sfx=[*TAXI, beep(E('e2', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 5, 4, 'Watch it done', 'Ready for takeoff', music=3, poster=60.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You are at the end of the taxiway. Your checks are done. Now you leave Ground, and you call Tower.', 'aim-4-3-14', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Tower, ' + ME + ','), ('p', 'holding short of runway one eight at Alpha Five,'), ('w', 'ready for takeoff.')], 'aim-4-3-10', 'aim-4-3-14', hl=['p:hb', 'w:hv'])
    a2 = v.n('a2', 'Say which runway, and where you are. Then one of three answers comes back.', 'aim-4-3-10')
    v.sh('SCENE', 'Call Tower', '3D: your Cessna at the hold line of runway 18 calls Tower', scene(A5, {'you': at(-49.5, 1516.5, 90, k=1.35)}), [a1, y1, a2], sfx=TAXI)
    b1 = v.n('b1', 'Answer one: wait.', gap=.25)
    t1 = v.call('t1', 'twr', [('n', ME + ', Aviationary Tower,'), ('h', 'hold short of runway one eight, traffic on final.')], 'aim-4-3-18', hl=['h:hl'])
    y2 = v.call('y2', 'you', [('h', 'Hold short of runway one eight,'), ('n', ME + '.')], 'aim-4-3-18', hl=['h:hl'])
    v.sh('TEACH', 'Answer one: hold short', '3D: another airplane comes in to land while your Cessna waits at the line',
         scene(cam((-83, 1482, 6.5), (-6, 1556, 10), 66), {'you': at(-49.5, 1516.5, 90, k=1.35), 'p2': go((0, (0, 1960, 62), 180), (15, (0, 1500, 14), 180), k=1.7)}, words=[NAMEB([S('b1'), '@end'], '1  Hold short: wait')]), [b1, t1, y2], sfx=TAXI)
    c1 = v.n('c1', 'Answer two: go onto the runway, and stop there.', gap=.25)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('l', 'runway one eight, line up and wait.')], 'aim-5-2-5', hl=['l:hb'])
    y3 = v.call('y3', 'you', [('l', 'Runway one eight, line up and wait,'), ('n', ME + '.')], 'aim-5-2-5', hl=['l:hb'])
    c2 = v.n('c2', 'Line up on the center line. And wait. This is not a takeoff clearance. Pilots have said it back correctly, and then taken off anyway.', 'aim-5-2-5')
    v.sh('TEACH', 'Answer two: line up and wait', '3D: your Cessna turns onto runway 18, lines up on the center line and stops',
         scene(cam((-46, 1552, 11), (6, 1470, 1), 62), {'you': go((0, (-49, 1516.5, 0), 90), (E('y3', '$', -.4), (-46, 1516.5, 0), 90), (S('c2', 'And wait', -.6), (-6, 1515, 0), 90), (S('c2', 'And wait', 1.2), (0, 1500, 0), 180), k=1.25)}, words=[NAMEB([S('c1'), S('c2', 'This is not')], '2  Line up, and stop'), NAMEB([S('c2', 'This is not'), '@end'], 'Not a takeoff clearance', color='no')]), [c1, t2, y3, c2], sfx=TAXI)
    d1 = v.n('d1', 'Answer three. The one you want.', gap=.25)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('c', 'runway one eight, cleared for takeoff.')], 'aim-5-2-5', 'cfr-91-129', hl=['c:hg'])
    y4 = v.call('y4', 'you', [('c', 'Runway one eight, cleared for takeoff,'), ('n', ME + '.')], 'aim-4-3-18', hl=['c:hg'])
    d2 = v.n('d2', 'Only these three words let you go: cleared for takeoff. Look at the sky one more time, and go.', 'aim-4-3-18', 'aim-5-2-5')
    v.sh('TEACH', 'Answer three: cleared for takeoff', '3D: from behind, your Cessna on runway 18 starts to roll and gathers speed down the runway',
         scene(cam((-13, 1534, 6.5), (3, 1440, 1.5), 60), {'you': go((0, (0, 1500, 0), 180), (S('d2', 'Look at', .6), (0, 1500, 0), 180), ('@end', (0, 1410, 0), 180), k=1.25)}, words=[NAMEB([S('t3', 'runway one'), '@end'], '3  Cleared for takeoff', color='green')]), [d1, t3, y4, d2], sfx=TAXI)
    e1 = v.n('e1', 'Your turn. You are on the runway, waiting. You hear this. Do you go?', gap=.3)
    t4 = v.call('t4', 'twr', [('x', OTH + ', runway two seven, cleared for takeoff.')], 'aim-5-2-5', wait=3.0)
    e2 = v.n('e2', 'No. That was another airplane, with a name like yours, on another runway. Hear your own name, and your own runway. If you are not sure, ask.', 'aim-5-2-5', 'aim-4-2-4')
    v.sh('LIST', 'Your turn', '3D: your Cessna waits on runway 18; a takeoff clearance is heard for another airplane; after a pause: not yours',
         scene(cam((-13, 1534, 6.5), (3, 1440, 1.5), 60), {'you': at(0, 1500, 180, k=1.25)}, words=[word([S('e2'), '@end'], 'Not your name, not your runway', xy=[960, 130], kind='big', fs=56, color='no')], cards=[turn([580, 100, 760], E('t4', '$', .1), S('e2', None, -.1), text='Do you go?')], strips=True), [e1, t4, e2], sfx=[*TAXI, beep(E('t4', '$', .1))])
    v.save()


def v5():
    v = RX(F + '/v5', 5, 5, 'Mistakes to avoid', 'Never move on a guess', music=4, poster=40.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You are waiting at the runway. And you hear this.', gap=.3)
    g1 = v.call('g1', 'gnd', [('n', OTH + ','), ('x', 'cross runway two seven at Charlie.')], 'aim-4-2-4', hl=['n:hl'])
    a2 = v.n('a2', 'It sounds like you. But you are one seven two, and that was one two seven. Two airplanes with almost the same name. This is how accidents start.', 'aim-4-2-4')
    v.sh('SCENE', 'Almost your name', '3D: two Cessnas wait at the same runway, one on Alpha and one on Charlie, with their names above them',
         scene(cam((-295, 612, 126), (-295, 985, 0), 68), {'you': at(-120, 930, 0, k=4), 'oth': at(-470, 930, 0, k=4)}, words=[word([S('a2', 'But you are'), '@end'], '172AV: you', 'you', dy=-120, kind='big hot'), word([S('a2', 'and that'), '@end'], '127AV', 'oth', dy=-120, kind='big')]), [a1, g1, a2], sfx=TAXI)
    b1 = v.n('b1', 'If you have any doubt, ask.', gap=.25)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, verify clearance for ' + ME + '.')], 'aim-4-2-4')
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('no', 'negative.'), ('h', 'Continue holding short of runway two seven.')], 'aim-4-2-4', 'pcg', hl=['no:hl', 'h:hg'])
    v.sh('TEACH', 'Ask: was that for me?', '3D: your Cessna at the hold line of runway 27; you ask, and the controller says no, keep waiting',
         scene(HOLD27, {'you': at(-120, 948, 0, k=1.3)}, cards=[chat([1000, 110, 880], 620, fs=46)]), [b1, y1, g2], sfx=TAXI)
    c1 = v.n('c1', 'And what if you only hear half of it?', gap=.25)
    g3 = v.call('g3', 'gnd', [('x', '...Alpha Victor, cross runway two seven...')])
    c2 = v.n('c2', 'Whose Alpha Victor? Half a message is no message.', 'aim-4-2-4', gap=.25)
    y2 = v.call('y2', 'you', [('x', 'Aviationary Ground, say again for ' + ME + '.')], 'pcg')
    v.sh('TEACH', 'Half a message is no message', '3D: the same place; a cut-off call, and you ask for it again', scene(HOLD27, {'you': at(-120, 948, 0, k=1.3)}, cards=[chat([1000, 110, 880], 620, fs=46)]), [c1, g3, c2, y2], sfx=TAXI)
    d1 = v.n('d1', 'Big airports are confusing, even for airline pilots. If you are lost, stop, and say so. Then ask for a progressive taxi. That means: one step at a time.', 'aim-4-3-18', gap=.3)
    y3 = v.call('y3', 'you', [('x', 'Aviationary Ground, ' + ME + ', on Charlie, I am not sure where I am, request progressive taxi.')], 'aim-4-3-18', 'aim-4-2-1')
    g4 = v.call('g4', 'gnd', [('x', ME + ', no problem. Continue on Charlie, follow it left, then turn right on Alpha.')], 'aim-4-3-18')
    v.sh('TEACH', 'Lost? One step at a time', 'The diagram: your airplane stops on Charlie; the controller leads it step by step, and the route is drawn as it is said',
         flat('sky', cards=[D(.1, view={'x': -290, 'y': 650, 'w': 660}, you={'keys': [{'t': 0, 'x': -470, 'y': 900, 'hdg': 180}, {'t': S('d1', 'stop'), 'x': -470, 'y': 850, 'hdg': 180}]}, route=[{'t': S('g4', 'Continue'), 'pts': [[-470, 850], [-470, 640]], 'd': 1.0}, {'t': S('g4', 'follow it'), 'pts': [[-470, 640], [-120, 640]], 'd': 1.0}, {'t': S('g4', 'then turn'), 'pts': [[-120, 640], [-120, 380]], 'd': 1.0}], tags=[tag([S('d1', 'If you are lost'), S('g4')], -470, 850, '?', dx=90, dy=-40, tone='no', fs=60)]), talk(960)],
              words=[side([S('d1', 'stop, and say'), S('y3', None, -.3)], '1  Stop', 330, fs=66), side([S('d1', 'and say so'), S('y3', None, -.3)], '2  Say so', 480, fs=66), side([S('d1', 'progressive'), S('y3', None, -.3)], '3  Progressive taxi', 630, fs=66), side([S('d1', 'one step'), S('y3', None, -.3)], '= one step at a time', 780, fs=66, color='blue')]), [d1, y3, g4], sfx=TAXI)
    r1 = v.n('r1', 'One more trap. You ask to cross.', gap=.25)
    y4 = v.call('y4', 'you', [('x', 'Aviationary Ground, ' + ME + ', holding short of runway two seven at Alpha, request to cross.')], 'aim-4-3-18')
    g5 = v.call('g5', 'gnd', [('n', ME + ','), ('r', 'roger.')], 'pcg', hl=['r:hl'])
    r2 = v.n('r2', 'Is that a yes? No. Roger only means: I heard you. Wait for the word cross.', 'pcg', 'aim-4-3-18')
    v.sh('TEACH', 'Roger is not a yes', '3D: your Cessna at the hold line of runway 27; you ask to cross, Ground says roger, and you wait for the word cross',
         scene(HOLD27, {'you': at(-120, 948, 0, k=1.3)}, cards=[chat([1000, 60, 880], 660, fs=46)], words=[word([S('r2', 'Roger'), '@end'], 'Roger = I heard you', xy=[1440, 790], kind='big', fs=54), word([S('r2', 'Wait'), '@end'], 'Wait for: cross', xy=[1440, 915], kind='big hot', fs=54)]), [r1, y4, g5, r2], sfx=TAXI)
    e1 = v.n('e1', 'So, on the ground: do not move without a yes. Stop before every runway. Hear your own name. And when you are not sure, ask. A question is always better than a guess.', 'aim-4-3-18', 'cfr-91-123')
    v.sh('LIST', 'Remember', 'A board: no yes, no move; stop before every runway; your own name; not sure, ask', board('On the ground', [item(S('e1', 'do not'), 'No yes, no move', big='1'), item(S('e1', 'Stop before'), 'Stop before every runway', big='2'), item(S('e1', 'Hear'), 'Your own name', big='3'), item(S('e1', 'And when'), 'Not sure? Ask', big='4')], cols=2), [e1], demo='wboard')
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
