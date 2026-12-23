"""Section 7 (Airports and Radio Communication) videos, part 9: when something goes wrong (5 videos). Writes 09-trouble/v1..v5/video.json.
Facts: AIM 4-2-1, 4-2-13, 4-3-13 (the light signals), 4-4-1, 4-4-7, 6-1-2, 6-2-2, 6-3-1, 6-3-2, 6-4-1, 6-4-2, 6-4-3; the Pilot/Controller Glossary; 14 CFR 91.3,
91.123, 91.125, 91.126, 91.129."""
import sys
from rx import *
from rx7 import scope, dot, OTHERS, me, xp
F = '09-trouble'
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind=kw.pop('kind', 'big'), fs=60, **kw)
def at_(x, y): return lambda t, text, **kw: word(t, text, xy=[x, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 58), **kw)
GN, TW, AP = 'Aviationary Ground, ', 'Aviationary Tower, ', 'Aviationary Approach, '
def lamp(box, items, t=.1, **kw): return card('lamp', list(box), t, items=items, **kw)
TWG = cam((-262, 356, 20), (-352, 470, 27), 46)               # the tower from the ramp side, its cab in the middle: the light gun


def v1():
    v = RX(F + '/v1', 9, 1, 'Start here', 'You did not understand: what now?', music=0, poster=50.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Sooner or later, this happens to every pilot.', gap=.3)
    g1 = v.call('g1', 'gnd', [('x', ME + ', runway one eight, taxi via Alpha, hold short of runway two seven, traffic is a Skyhawk holding short at Charlie.')], 'aim-4-3-18', speed=1.32)
    a2 = v.n('a2', 'Did you get all of that? No? Good. Now you will learn what to say. Because the danger is not the question. The danger is to guess.', 'cfr-91-123')
    v.sh('SCENE', 'Too fast', '3D: your Cessna on the ramp; a long instruction is spoken very fast; then: do not guess, ask',
         scene(NEAR2, {'you': at(*SPOT6, k=K)}, words=[word([S('a2', 'The danger is to'), '@end'], 'Do not guess. Ask.', xy=[1330, 200], kind='big hot', fs=66)]), [a1, g1, a2], sfx=RAMPS)
    b1 = v.n('b1', 'You missed everything? Then say this.', gap=.25)
    y1 = v.call('y1', 'you', [('q', 'Say again,'), ('n', ME + '.')], 'pcg', hl=['q:hl'])
    b2 = v.n('b2', 'You missed only one part? Then ask for that part.', gap=.25)
    y2 = v.call('y2', 'you', [('q', 'Say again all after Alpha,'), ('n', ME + '.')], 'pcg', hl=['q:hl'])
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['h:hb'])
    b3 = v.n('b3', 'It was too fast? There are words for that, too.', gap=.25)
    y3 = v.call('y3', 'you', [('q', 'Speak slower,'), ('n', ME + ', student pilot.')], 'pcg', 'aim-4-2-4', hl=['q:hl'])
    v.sh('TEACH', 'Three ways to ask', 'The conversation: say again; say again all after Alpha, and Ground repeats only that part; speak slower',
         flat('sky', cards=[chat([60, 60, 1020], 940, fs=46)], words=[intro(S('y1', None, -.2), 'You missed everything?'), at_(1500, 240)([S('y1'), '@end'], '1  Say again', fs=62), at_(1500, 420)([S('y2'), '@end'], '2  Say again all after...', fs=62), at_(1500, 600)([S('y3'), '@end'], '3  Speak slower', fs=62)]), [b1, y1, b2, y2, g2, b3, y3], sfx=TAXI)
    c1 = v.n('c1', 'And sometimes you think that you heard it, but you are not sure. Then use this word.', gap=.25)
    y4 = v.call('y4', 'you', [('q', 'Verify'), ('x', 'hold short of runway two seven, ' + ME + '.')], 'pcg', hl=['q:hl'])
    g3 = v.call('g3', 'gnd', [('n', ME + ','), ('a', 'affirmative.')], 'pcg', hl=['a:hg'])
    v.sh('TEACH', 'Verify: am I right?', '3D: your Cessna at the hold line of runway 27; you ask Ground to confirm, and hear: affirmative',
         scene(HOLD, {'you': at(-120, 948, 0, k=1.2)}, words=[top([S('y4'), '@end'], 'Verify = am I right?')]), [c1, y4, g3], sfx=TAXI)
    d1 = v.n('d1', 'Now something else. You understood every word. But you cannot do it. The wind on that runway is too strong for you.', 'cfr-91-3', gap=.25)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('x', 'make straight-in, runway two seven.')], 'pcg')
    y5 = v.call('y5', 'you', [('u', 'Unable,'), ('r', 'too much crosswind,'), ('w', 'request runway one eight,'), ('n', ME + '.')], 'pcg', 'aim-4-4-1', hl=['u:hl', 'r:hb', 'w:hv'])
    d2 = v.n('d2', 'Unable. Then why. Then what you want instead. You fly the airplane, so the last word is yours.', 'cfr-91-3', 'pcg')
    v.sh('TEACH', 'Unable: I cannot do that', '3D: your Cessna in the air; Tower gives you a runway, you answer unable, the reason and what you want', scene(PROFILE, {'you': hover(32, k=1.9)}, cards=[chat([960, 60, 900], 720, fs=44)], words=[at_(1410, 880)([S('d2'), '@end'], 'Unable + why + what instead', fs=54)]), [d1, t1, y5, d2], sfx=CABIN)
    e1 = v.n('e1', 'Your turn. You are on the ramp. You heard: runway one eight, taxi via... and then only noise. Ask for the rest.', wait=5.5)
    y6 = v.call('y6', 'you', [('x', 'Say again all after taxi via, ' + ME + '.')], 'pcg')
    v.sh('LIST', 'Your turn', '3D: your Cessna on the ramp; a ring runs down, then the question is heard', scene(NEAR2, {'you': at(*SPOT6, k=K)}, cards=[turn([980, 110, 880], E('e1', '$', .1), S('y6', None, -.1), text='Your turn: ask for the rest')], strips=True), [e1, y6], sfx=[*RAMPS, beep(E('e1', '$', .1))])
    v.save()


def v2():
    v = RX(F + '/v2', 9, 2, 'Watch it done', 'Nobody answers: five quick checks', music=1, poster=50.0, verify=['The radio is drawn in a common form. Yours may look different: learn its switches on the ground.']); S, E = v.S, v.E
    a1 = v.n('a1', 'You call. And you wait.', gap=.3)
    y1 = v.call('y1', 'you', TW + ME + ', one zero miles north, landing, with information Kilo.', 'aim-4-3-2', gap=1.6)
    a2 = v.n('a2', 'Nothing. No answer. Do not get nervous. Keep flying the airplane. It is almost always something small, and you can find it in one minute.', 'fly-first', 'aim-4-2-2')
    v.sh('SCENE', 'Silence', '3D: your Cessna in the air; you call Tower, the rings run out, and nobody answers', scene(PROFILE, {'you': fly(0, 26, k=1.9)}, words=[top([S('a2'), S('a2', 'Keep')], 'No answer'), top([S('a2', 'Keep'), '@end'], 'First: fly the airplane', kind='big hot')]), [a1, y1, a2], sfx=CABIN)
    b1 = v.n('b1', 'Check one: the number. Tower is one one eight point three. Look closely. This is wrong.', 'aim-4-2-2', gap=.4)
    b2 = v.n('b2', 'Check two: the volume. Is it turned all the way down? Check three: the right radio. This airplane has two. Is the light on the one that you want to talk on?', 'aim-4-2-2')
    b3 = v.n('b3', 'Check four: your headset. Are both plugs all the way in?', 'aim-4-2-2')
    st = {'com1': {'act': '118.80', 'sby': '121.70'}, 'com2': {'act': '119.02', 'sby': ''}, 'mic': 2, 'rx': [1], 'vol1': 0}
    v.sh('TEACH', 'Number, volume, radio, plugs', 'A panel with two radios: 118.80 is wrong and becomes 118.30; the volume is turned up; the microphone button moves from radio 2 to radio 1',
         flat('sky', cards=[com([70, 60, 1180], st=st, keys=[{'t': E('b1', 'This is wrong', .1), 'set': {'com1': {'act': '118.30'}}, 'press': 'tune1'}, {'t': S('b2', 'Check three', -.7), 'set': {'vol1': .7}}, {'t': E('b2', '$', -.5), 'set': {'mic': 1}}], hot=[{'t': [S('b1', 'the number'), S('b2')], 'k': 'act1'}, {'t': [S('b2', 'the volume'), S('b2', 'Check three')], 'k': 'vol1'}, {'t': [S('b2', 'the right'), S('b3')], 'k': 'mic'}])],
              words=[at_(1585, 170)([S('b1', 'the number'), '@end'], '1  Number', fs=60), at_(1585, 330)([S('b2', 'the volume'), '@end'], '2  Volume', fs=60), at_(1585, 490)([S('b2', 'the right'), '@end'], '3  Right radio', fs=60), at_(1585, 650)([S('b3', 'your headset'), '@end'], '4  Plugs', fs=60)]), [b1, b2, b3], sfx=CABIN)
    c1 = v.n('c1', 'Check five: are you too low, or too far away? Radio waves go straight. A hill or the curve of the earth can be in the way. If you can, climb a little, and call again.', 'aim-4-2-2', 'aim-6-3-2')
    v.sh('TEACH', 'Too low, too far?', 'Drawn from the side: the tower, a hill, and your Cessna behind it; the line is blocked; the airplane climbs and the line is clear', flat('sky', cards=[sight(alt=[[0, 0], [S('c1', 'If you can'), 1, 2.4]], on=[S('c1', 'Radio waves'), '@end'])], words=[at_(420, 200)([S('c1', 'are you too'), '@end'], '5  Climb, call again', fs=60)]), [c1], sfx=CRUISE)
    d1 = v.n('d1', 'Still nothing? Go back to the frequency where somebody last answered you. Tell them. They can call Tower for you, or give you another number.', 'aim-6-4-3', gap=.3)
    y2 = v.call('y2', 'you', [('x', AP + ME + ','), ('q', 'no answer from Aviationary Tower.')], 'aim-6-4-3', hl=['q:hl'])
    g1 = v.call('g1', 'app', [('n', ME + ','), ('x', 'Aviationary Approach, roger. Try Tower again now, one one eight point three.')], 'aim-6-4-3')
    v.sh('TEACH', 'Back to the last one who answered', '3D: your Cessna in the air; you call Approach again and tell them; they help', scene(PROFILE, {'you': hover(26, k=1.9)}, cards=[chat([960, 60, 900], 640, fs=46)], words=[at_(1410, 820)([S('d1', 'Go back'), '@end'], 'Back to who answered last', fs=54)]), [d1, y2, g1], sfx=CABIN)
    e1 = v.n('e1', 'And on the ground? Then it is easy. You do not move. No answer is never a yes.', 'aim-4-3-18')
    v.sh('TEACH', 'On the ground: stay', '3D: your Cessna waits at the hold line of runway 27', scene(HOLD, {'you': at(-120, 948, 0, k=1.2)}, words=[top([S('e1', 'You do not'), '@end'], 'No answer: do not move', color='no')]), [e1], sfx=TAXI)
    f1 = v.n('f1', 'Your turn. You want to talk to Ground, on one two one point seven. What is wrong here?', wait=4.0)
    f2 = v.n('f2', 'The number is right. But it is only on standby. Press the swap button.', 'aim-4-2-2')
    v.sh('LIST', 'Your turn', 'A radio with 118.30 active and 121.70 on standby; after a pause the swap button is pressed', flat('warm', cards=[com([300, 90, 1320], radios=1, audio=False, st={'com1': {'act': '118.30', 'sby': '121.70'}}, keys=[{'t': S('f2', 'Press', .5), 'flip': 1}], hot=[{'t': [S('f2', 'But it is'), S('f2', 'Press')], 'k': 'sby1'}, {'t': [S('f2', 'Press'), '@end'], 'k': 'flip1'}]), turn([560, 560, 800], E('f1', '$', .1), S('f2', None, -.1), text='What is wrong?')]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


def v3():
    v = RX(F + '/v3', 9, 3, 'The skill that keeps you safe', 'The radio is dead: how you still land', music=2, poster=28, verify=['Landing at a tower airport without a radio: 14 CFR 91.129(d) and AIM 4-2-13 (weather at least the basic VFR minimums, the tower in sight, and a clearance to land, here by light).']); S, E = v.S, v.E
    a1 = v.n('a1', 'You checked everything. The radio is dead. How bad is that? Less than you think. The wings do not need a radio. The engine does not need a radio. So first, you just fly.', 'fly-first', 'aim-6-4-1')
    v.sh('SCENE', 'Just fly', '3D: your Cessna in the air, no rings, no words from anyone', scene(PROFILE, {'you': fly(0, 22, k=2.0)}, words=[top([S('a1', 'The radio is dead'), S('a1', 'So first')], 'Radio dead', color='no'), top([S('a1', 'So first'), '@end'], 'First: just fly', kind='big hot')]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'Then tell the radar. Set the transponder to seven six zero zero. It says: my radio does not work. If a radar can see you, the controller knows now. But maybe no radar sees you at all. So keep looking outside.', 'aim-6-4-2', 'aim-4-1-20')
    v.sh('TEACH', '7600', 'The radar screen beside the transponder: the code 7600 is entered and your dot starts to flash',
         flat('sky', cards=[scope([*OTHERS, me([{'t': 0, 'l1': '172AV', 'l2': '3,500'}], ident=[[S('b1', 'It says', .6), '@end']])]), xp([1000, 60, 860], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': S('b1', 'seven six'), 'code': '7600', 'dt': .42}], hot=[{'t': [S('b1', 'Set the'), '@end'], 'k': 'code'}])], words=[at_(1430, 520)([S('b1', 'It says'), '@end'], '7600 = no radio', fs=72, color='no')]), [b1], sfx=CABIN)
    c1 = v.n('c1', 'And where do you land? The easy answer: at an airport without a tower. There, nobody needs a radio. You look, you join the pattern, and you land. Be extra careful: nobody can hear you.', 'cfr-91-126', 'aim-4-1-9', 'aim-6-4-1')
    v.sh('TEACH', 'The easy way: no tower', '3D: your Cessna in the air beside Cedar Flats, the small airport without a tower', scene(cam((-560, -330, 190), (-254, -108, 78), 56), {'you': go((0, (-505, -262, 166), 40), (24, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', wind=[320, 8], words=[at_(1370, 260)([S('c1', 'at an airport without'), '@end'], 'No tower: no radio needed', fs=56), at_(1370, 400)([S('c1', 'Be extra'), '@end'], 'Nobody hears you: look!', kind='big hot', fs=56)]), [c1], sfx=CRUISE)
    d1 = v.n('d1', 'Must it be the airport with the tower? That works, too. But do not fly straight into its air. Stay outside, or above it, and watch. Which way do the others fly? Then join them, and look at the tower. It will talk to you with a light, and without that light you do not land. That is the next video.', 'aim-4-2-13', 'cfr-91-129')
    v.sh('TEACH', 'With a tower: outside, or above', '3D: from high above, Tower\'s block of air in blue; your airplane stays above it, then goes down and joins the pattern',
         scene(cam((-9000, -17500, 6000), (1500, -3500, 0), 56), {'you': go((0, (-3500, -11600, 1350), 70), (S('d1', 'Then join', -.4), (900, -10100, 1350), 70), (S('d1', 'Then join', .8), (1500, -9600, 1350), 25), ('@end', (3600, -4800, 900), 25), k=160)}, zones=[{'c': [0, 762], 'r': 7400, 'h': [0, 762], 'color': 'blue', 't': S('d1', 'its air'), 'o': .8}], words=[word([S('d1', 'Stay outside'), S('d1', 'Then join')], 'Outside or above: watch', 'you', dy=-120, kind='big'), word([S('d1', 'Then join'), '@end'], 'Join, and watch the tower', 'you', dy=-120, kind='big hot')]), [d1], sfx=CRUISE)
    e1 = v.n('e1', 'Maybe only half of it is broken. They cannot hear you, but you hear them? Then answer with your wings.', 'aim-4-2-13', gap=.25)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('x', 'if you hear me, rock your wings.')], 'aim-4-2-13', hl=['x:hl'])
    e2 = v.n('e2', 'You cannot hear, but maybe they hear you? Then keep telling them where you are, and ask for the light.', 'aim-4-2-13')
    v.sh('TEACH', 'Half broken', '3D: your Cessna in the air; Tower asks, and it rocks its wings left and right', scene(PROFILE, {'you': {'k': 1.9, 'keys': [{'t': 0, 'p': [-319, -2545, 434], 'hdg': 116}, {'t': E('t1', '$', -.3), 'p': [-309, -2553, 434], 'hdg': 116, 'bank': 0}, *[{'t': E('t1', '$', .3 + i * .7), 'p': [-308 + i, -2553.6 - i * .8, 434], 'hdg': 116, 'bank': b} for i, b in enumerate((24, -24, 24, -24, 0))], {'t': '@end', 'p': [-296, -2562, 434], 'hdg': 116, 'bank': 0}]}}, words=[top([S('t1', 'rock'), S('e2')], 'Rock your wings = yes'), top([S('e2', 'Then keep'), '@end'], 'Keep telling them')]), [e1, t1, e2], sfx=CABIN)
    h1 = v.n('h1', 'And if it breaks on the ramp, before you leave? Then stay, and have it repaired. If that does not work, call the tower by telephone, and ask.', 'aim-4-2-13')
    v.sh('TEACH', 'Broken before you leave', '3D: your Cessna on the ramp with the tower behind it; the words: repair it, or telephone the tower', scene(NEAR2, {'you': at(*SPOT6, k=K)}, words=[at_(1500, 130)([S('h1', 'Then stay'), '@end'], '1  Repair it', fs=62), at_(1500, 262)([S('h1', 'call the tower'), '@end'], '2  Telephone the tower', fs=62)]), [h1], sfx=RAMPS)
    f1 = v.n('f1', 'Your turn. The radio is dead. Which number goes into the transponder?', wait=3.0)
    f2 = v.n('f2', 'Seven six zero zero.', 'aim-6-4-2')
    v.sh('LIST', 'Your turn', 'The transponder; after a pause 7600 is entered', flat('warm', cards=[xp([330, 90, 1260], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': S('f2'), 'code': '7600', 'dt': .4}], hot=[{'t': [S('f2'), '@end'], 'k': 'code'}]), turn([560, 660, 800], E('f1', '$', .1), S('f2', None, -.1), text='Which number?')], words=[at_(960, 780)([S('f2'), '@end'], '7600 = no radio', fs=72)]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 9, 4, 'How it works', 'Tower talks with light', music=3, poster=60.0); S, E = v.S, v.E
    a1 = v.n('a1', 'In every tower there is a special lamp. It makes one narrow beam, in green, red, or white. The controller points it straight at you. And every signal has one meaning, for every pilot.', 'aim-4-3-13', 'cfr-91-125')
    v.sh('SCENE', 'A lamp in the tower', '3D: the tower, and in its window a bright green light pointed at you', scene(TWG, {}, gun=[{'t': [S('a1', 'It makes'), S('a1', 'red')], 'colour': 'green'}, {'t': [S('a1', 'red'), S('a1', 'or white')], 'colour': 'red'}, {'t': [S('a1', 'or white'), S('a1', 'The controller')], 'colour': 'white'}, {'t': [S('a1', 'The controller'), '@end'], 'colour': 'green'}], words=[word([S('a1', 'The controller'), '@end'], 'Only for you', xy=[1420, 260], kind='big', fs=66)]), [a1], sfx=RAMPS)
    L = lambda t0, t1, col, fl=False: {'t': [t0, t1], 'colour': col, 'flash': fl}
    b0 = v.n('b0', 'First, when you are in the air.', gap=.3)
    b1 = v.n('b1', 'Steady green: you are cleared to land. Flashing green: come back for landing, and wait for the steady green. Steady red: give way, and keep circling. Flashing red: the airport is not safe, do not land.', 'aim-4-3-13', 'cfr-91-125')
    c = [S('b1'), S('b1', 'Flashing green'), S('b1', 'Steady red'), S('b1', 'Flashing red')]
    v.sh('TEACH', 'In the air', 'A big lamp at the left shows each signal; at the right the four meanings in the air appear',
         flat('sky', cards=[lamp([110, 190, 640], [L(c[0], c[1], 'green'), L(c[1], c[2], 'green', True), L(c[2], c[3], 'red'), L(c[3], '@end', 'red', True)]), checks([830, 90, 1030], [ck(c[0], 'Steady green', body='Cleared to land', vt=S('b1', 'you are cleared')), ck(c[1], 'Flashing green', body='Come back for landing', vt=S('b1', 'come back')), ck(c[2], 'Steady red', ok=False, body='Give way, keep circling', vt=S('b1', 'give way')), ck(c[3], 'Flashing red', ok=False, body='Not safe: do not land', vt=S('b1', 'the airport'))], S('b1', None, -.3), fs=58)], words=[at_(430, 130)([S('b0', 'in the air'), '@end'], 'In the air', fs=66)]), [b0, b1], sfx=CRUISE)
    d0 = v.n('d0', 'Now on the ground.', gap=.3)
    d1 = v.n('d1', 'Steady green: cleared for takeoff. Flashing green: you may taxi. Steady red: stop. Flashing red: get off the runway. And flashing white, only on the ground: go back to where you started.', 'aim-4-3-13', 'cfr-91-125')
    c = [S('d1'), S('d1', 'Flashing green'), S('d1', 'Steady red'), S('d1', 'Flashing red'), S('d1', 'flashing white')]
    v.sh('TEACH', 'On the ground', 'The lamp again, and the five meanings on the ground',
         flat('sky', cards=[lamp([110, 190, 640], [L(c[0], c[1], 'green'), L(c[1], c[2], 'green', True), L(c[2], c[3], 'red'), L(c[3], c[4], 'red', True), L(c[4], '@end', 'white', True)]), checks([830, 60, 1030], [ck(c[0], 'Steady green', body='Cleared for takeoff', vt=S('d1', 'cleared for')), ck(c[1], 'Flashing green', body='You may taxi', vt=S('d1', 'you may')), ck(c[2], 'Steady red', ok=False, body='Stop', vt=S('d1', 'stop')), ck(c[3], 'Flashing red', ok=False, body='Get off the runway', vt=S('d1', 'get off')), ck(c[4], 'Flashing white', ok=False, body='Back to where you started', vt=S('d1', 'go back'))], S('d1', None, -.3), fs=52)], words=[at_(430, 130)([S('d0', 'on the ground'), '@end'], 'On the ground', fs=66)]), [d0, d1], sfx=TAXI)
    m1 = v.n('m1', 'How do you remember that? Green is a yes. Red is a no. White sends you back.', 'aim-4-3-13')
    v.sh('TEACH', 'Remember three colors', 'Three lamps side by side: green yes, red no, white back', flat('sky', cards=[lamp([190, 250, 420], [L(S('m1', 'Green'), '@end', 'green')], t=.1), lamp([750, 250, 420], [L(S('m1', 'Red is'), '@end', 'red')], t=.15), lamp([1310, 250, 420], [L(S('m1', 'White'), '@end', 'white', True)], t=.2)], words=[at_(400, 790)([S('m1', 'a yes'), '@end'], 'Yes', color='ok', fs=84), at_(960, 790)([S('m1', 'a no'), '@end'], 'No', color='no', fs=84), at_(1520, 790)([S('m1', 'sends you'), '@end'], 'Go back', fs=84)]), [m1], sfx=QUIET)
    e1 = v.n('e1', 'One more, in the air and on the ground. Red and green, one after the other. That means: be extremely careful.', 'aim-4-3-13', 'cfr-91-125')
    v.sh('TEACH', 'Red, green, red, green', '3D: the light in the tower changes between red and green', scene(TWG, {}, gun=[{'t': [S('e1', 'Red and green', i * .6), S('e1', 'Red and green', i * .6 + .6) if i < 9 else '@end'], 'colour': 'red' if i % 2 == 0 else 'green'} for i in range(10)], words=[word([S('e1', 'be extremely'), '@end'], 'Be extremely careful', xy=[1420, 260], kind='big hot', fs=60)]), [e1], sfx=RAMPS)
    f1 = v.n('f1', 'Show them that you saw it. In the air, by day: rock your wings. On the ground, by day: move your ailerons or your rudder. At night: blink your landing light.', 'aim-4-2-13', 'aim-4-3-13')
    v.sh('TEACH', 'Answer: I saw it', '3D: your Cessna rocks its wings; then the words for the ground and for the night', scene(PROFILE, {'you': {'k': 1.9, 'keys': [{'t': 0, 'p': [-319, -2545, 434], 'hdg': 116}, {'t': S('f1', 'rock your', -.1), 'p': [-311, -2551, 434], 'hdg': 116, 'bank': 0}, *[{'t': S('f1', 'rock your', .4 + i * .65), 'p': [-310 + i, -2552 - i * .8, 434], 'hdg': 116, 'bank': b} for i, b in enumerate((24, -24, 24, -24, 0))], {'t': '@end', 'p': [-299, -2560, 434], 'hdg': 116, 'bank': 0}]}},
         words=[at_(1440, 200)([S('f1', 'rock your'), '@end'], 'Air: rock your wings', fs=54), at_(1440, 330)([S('f1', 'move your'), '@end'], 'Ground: move the controls', fs=54), at_(1440, 460)([S('f1', 'blink'), '@end'], 'Night: blink the light', fs=54)]), [f1], sfx=CABIN)
    s1 = v.n('s1', 'Now watch a whole landing without a radio. You are on downwind, and you look at the tower. Flashing green: come and land. You rock your wings. You turn base. You turn final. And there it is: steady green. Now you may land.', 'aim-4-2-13', 'aim-4-3-13')
    P = Pattern(cx=560)
    v.sh('TEACH', 'A whole landing by light', 'The traffic pattern from above, and the lamp at the right: flashing green on downwind, steady green on final',
         flat('sky', marks=[html([.05, '@end'], P.base()), sprite([mv(.1, P.at('dw', .3), 0), mv(S('s1', 'You turn base', -.4), P.at('dw', .97), 0), mv(S('s1', 'You turn base', .4), P.at('base', .1), 270), mv(S('s1', 'You turn final', -.3), P.at('base', .93), 270), mv(S('s1', 'You turn final', .5), P.at('fin', .02), 180), mv('@end', P.at('fin', .92), 180)], topplane())],
              cards=[lamp([1290, 170, 500], [L(S('s1', 'Flashing green'), S('s1', 'You turn base'), 'green', True), L(S('s1', 'steady green'), '@end', 'green')])], words=[at_(1540, 800)([S('s1', 'come and'), S('s1', 'You turn base')], 'Come and land', fs=62), at_(1540, 800)([S('s1', 'Now you may'), '@end'], 'Cleared to land', color='ok', fs=62)]), [s1], sfx=CRUISE)
    g1 = v.n('g1', 'Your turn. You are in the air, and you see this. May you land?', wait=3.4)
    g2 = v.n('g2', 'No. Flashing red: the airport is not safe.', 'aim-4-3-13')
    v.sh('LIST', 'Your turn', 'The lamp flashes red; after a pause: no', flat('warm', cards=[lamp([200, 160, 740], [L(S('g1', 'and you see'), '@end', 'red', True)]), turn([1060, 200, 760], E('g1', '$', .1), S('g2', None, -.1), text='May you land?')], words=[at_(1440, 330)([S('g2'), '@end'], 'No: not safe', color='no', fs=80)]), [g1, g2], sfx=[*QUIET, beep(E('g1', '$', .1))])
    v.save()


def v5():
    v = RX(F + '/v5', 9, 5, 'Put it together', 'Mayday, and pan-pan', music=4, poster=40, verify=['The answer of Approach is an example. The order of the message is from AIM 6-3-2: say as many parts as you have time for.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Two words on the radio make everyone else stop talking. You will probably never need them. But you must have them ready.', 'aim-6-3-1')
    a2 = v.n('a2', 'Mayday means: I am in great danger, right now. An engine that stopped. A fire. Pan-pan means: I am not in danger yet, but I need help soon.', 'pcg', 'aim-6-1-2')
    v.sh('SCENE', 'Two words', '3D: your Cessna over farmland; the words mayday and pan-pan with their meanings', scene(PROFILE, {'you': hover(26, k=1.9)}, cards=[terms([960, 110, 900], t=S('a2', None, -.2), fs=60, items=[term(S('a2'), 'Mayday', 'Great danger, right now'), term(S('a2', 'Pan-pan'), 'Pan-pan', 'Help needed soon')])]), [a1, a2], sfx=CABIN)
    b1 = v.n('b1', 'Say it three times. Then who you call, who you are, what is wrong, what you will do, and where you are.', 'aim-6-3-2', 'aim-6-3-1', gap=.3)
    y1 = v.call('y1', 'you', [('m', 'Mayday, mayday, mayday,'), ('to', AP.strip()), ('you', ME + ','), ('bad', 'engine failure,'), ('want', 'landing in a field,'), ('pos', 'five miles north of Aviationary, two thousand feet, two people on board.')], 'aim-6-3-2')
    v.sh('TEACH', 'The mayday call', 'Six colored rows fill in as the call is heard: mayday three times, who you call, who you are, what is wrong, what you will do, where and how high',
         flat('sky', cards=[build([110, 60, 1700], [row(1, 'Three times', 'm', 'no', lt=S('b1', 'three times', -.15)), row(2, 'Who you call', 'to', 'green', lt=S('b1', 'who you call', -.1)), row(3, 'Who you are', 'you', 'hot', lt=S('b1', 'who you are', -.1)), row(4, 'What is wrong', 'bad', 'no', lt=S('b1', 'what is wrong', -.1)), row(5, 'What you will do', 'want', 'violet', lt=S('b1', 'what you will do', -.1)), row(6, 'Where, how high', 'pos', 'blue', lt=S('b1', 'where you are', -.1))], t=S('b1', 'Say it', .2), fs=55, id='y1')]), [b1, y1], sfx=CABIN)
    c1 = v.n('c1', 'You do not have time for all of it? Then say what you can. And fly first. The airplane comes before the radio. Always.', 'aim-6-3-2', 'fly-first')
    v.sh('TEACH', 'Fly first', '3D: your Cessna goes down toward a field, its nose a little low', scene(cam((-352, -2582, 440), (-240, -2500, 424), 60), {'you': go((0, (-319, -2545, 434), 90, {'pitch': -3}), (16, (-300, -2543, 427), 90, {'pitch': -3}), k=1.8, prop=False)}, words=[top([S('c1', 'And fly'), '@end'], '1  Fly.   2  Then talk.', kind='big hot')]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'On which frequency? The one that you are on now. Somebody is already listening. You are not talking to anyone? Then one two one point five. That is the emergency frequency. And set seven seven zero zero. That rings an alarm at the radar.', 'aim-6-3-1', 'aim-6-2-2', 'aim-6-3-2')
    v.sh('TEACH', 'Where to call', 'The radio and the transponder: first the frequency in use, then 121.50 is dialed in, and the code 7700', flat('sky', cards=[com([110, 60, 1080], radios=1, audio=False, st={'com1': {'act': '124.10', 'sby': '121.50'}}, keys=[{'t': S('d1', 'one two one'), 'flip': 1}], hot=[{'t': [S('d1', 'The one that'), S('d1', 'That is the')], 'k': 'act1'}]), xp([110, 420, 1080], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': S('d1', 'seven seven'), 'code': '7700', 'dt': .4}], hot=[{'t': [S('d1', 'And set'), '@end'], 'k': 'code'}])],
              words=[at_(1560, 170)([S('d1', 'The one that'), '@end'], '1  This one', fs=58), at_(1560, 320)([S('d1', 'one two one'), '@end'], '2  Nobody? 121.5', fs=58), at_(1560, 560)([S('d1', 'seven seven'), '@end'], '7700 = alarm', color='no', fs=58)]), [d1], sfx=CABIN)
    e1 = v.n('e1', 'Now the quiet kind. You are lost. Nothing is broken, but you do not know where you are. The FAA says: that is the moment to ask. Not later.', 'aim-6-1-2', gap=.3)
    y2 = v.call('y2', 'you', [('p', 'Pan-pan, pan-pan, pan-pan,'), ('x', AP + ME + ', student pilot,'), ('l', 'I am lost,'), ('h', 'three thousand five hundred, one hour of fuel.')], 'aim-6-3-2', hl=['p:hl', 'l:hl', 'h:hb'])
    g1 = v.call('g1', 'app', [('x', ME + ', Aviationary Approach, roger, squawk four two one one, and ident. We will find you.')], 'pcg', 'aim-6-2-1')
    v.sh('TEACH', 'The pan-pan call', '3D: your Cessna over farmland that looks the same everywhere; the pan-pan call, and a calm answer', scene(PROFILE, {'you': hover(30, k=1.9)}, cards=[chat([960, 60, 900], 900, fs=44)]), [e1, y2, g1], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. There is smoke in your airplane. Mayday, or pan-pan?', wait=2.6)
    f2 = v.n('f2', 'Mayday. Three times.', 'pcg')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; a ring runs down, then the answer: mayday', scene(PROFILE, {'you': hover(14, k=1.9)}, cards=[turn([1010, 170, 840], E('f1', '$', .1), S('f2', None, -.1), text='Which word?')], words=[at_(1430, 270)([S('f2'), '@end'], 'Mayday', color='no', fs=110)]), [f1, f2], sfx=[*CABIN, beep(E('f1', '$', .1))])
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[k]()
