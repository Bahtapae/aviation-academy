"""Section 7 (Airports and Radio Communication) videos, part 7: the transponder, Approach and flight following (5 videos). Writes 07-approach/v1..v5/video.json.
Facts: AIM 3-2-3, 3-2-4, 4-1-15, 4-1-16, 4-1-17, 4-1-18, 4-1-20, 4-2-3, 6-2-2, 6-4-2; the Pilot/Controller Glossary; 14 CFR 61.95, 91.130, 91.131;
FAA Order JO 7110.65 7-9-2 for the controller's words in Class B."""
import sys
from rx import *
F = '07-approach'
AP = 'Aviationary Approach, '
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind='big', fs=60, **kw)
def at_(x, y): return lambda t, text, **kw: word(t, text, xy=[x, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 58), **kw)
def scope(tg, box=(60, 60, 900), h=960, t=.1, **kw): return card('scope', list(box), t, w=box[2], h=h, tg=tg, **kw)
def dot(id, x, y, x2=None, y2=None, end='@end', **kw): return {'id': id, 'keys': [{'t': 0, 'x': x, 'y': y}, {'t': end, 'x': x2 if x2 is not None else x, 'y': y2 if y2 is not None else y}], **kw}
OTHERS = [dot('o1', .20, .30, .27, .34, tone='#8FD3C4'), dot('o2', .84, .20, .80, .25, tone='#8FD3C4'), dot('o3', .30, .78, .33, .70, tone='#8FD3C4'), dot('o4', .80, .74, .74, .70, tone='#8FD3C4')]
def me(tag, ident=None): return dot('me', .52, .40, .55, .34, tag=tag, **({'ident': ident} if ident else {}))
def xp(box, t=.1, **kw): return card('xpdr', list(box), t, **kw)
NOTE = 'The code 4211 and the frequencies of Approach and Center are made up for these videos.'


def v1():
    v = RX(F + '/v1', 7, 1, 'Key idea', 'Which dot is you? The transponder', music=0, poster=60.0, verify=[NOTE, 'Every transponder looks a little different. Buttons here follow a common type: check your airplane\'s manual.']); S, E = v.S, v.E
    a1 = v.n('a1', 'This is what a radar controller looks at. Every dot is an airplane. But which one is you?', 'aim-4-1-15')
    v.sh('SCENE', 'Which dot is you?', 'A radar screen with five dots, none of them named; a question mark beside each',
         flat('sky', cards=[scope([*OTHERS, me([])], t=.05)], words=[at_(1430, 420)([S('a1', 'Every dot'), '@end'], '1 dot = 1 airplane', fs=66), at_(1430, 580)([S('a1', 'But which'), '@end'], 'Which one is you?', kind='big hot', fs=66)]), [a1], sfx=QUIET)
    b1 = v.n('b1', 'Your airplane carries a small box for this. It is called a transponder. The radar asks: who is there? And the box answers by itself, with a number. That number is your code. You only set it. The rest happens alone.', 'pcg', 'aim-4-1-20')
    v.sh('TEACH', 'The box that answers', 'Drawn: a radar antenna on the ground sends a question up to your Cessna, and the transponder sends a number back',
         flat('sky', marks=[html([.05, '@end'], DISH()), sprite([{'t': 0, 'x': 1380}, {'t': 24, 'x': 1420}], along=[[1200, 330], [1700, 330]], side=430, up=0), mk('arrow', [S('b1', 'The radar'), S('b1', 'And the box')], a={'xy': [480, 640]}, b={'xy': [1150, 390]}, w=20, color='blue'), mk('arrow', [S('b1', 'And the box'), '@end'], a={'xy': [1150, 440]}, b={'xy': [500, 690]}, w=20)],
              words=[at_(1400, 620)([S('b1', 'It is called'), '@end'], 'Transponder', fs=72), at_(640, 420)([S('b1', 'The radar'), S('b1', 'And the box')], 'Who is there?', color='blue'), at_(900, 700)([S('b1', 'That number'), '@end'], 'Your code', kind='big hot')]), [b1], sfx=CRUISE)
    c1 = v.n('c1', 'Nobody gave you a code? Then set one two zero zero. That is the code for every pilot who flies by looking outside, on their own. And turn it to {ALT|altitude}. Now it also sends how high you are.', 'aim-4-1-20')
    v.sh('TEACH', 'On your own: 1200', 'The front of a transponder, large: 1, 2, 0, 0 is entered, then the button ALT lights up',
         flat('sky', cards=[xp([330, 90, 1260], st={'code': '', 'mode': 'STBY'}, keys=[{'t': S('c1', 'one two zero'), 'code': '1200', 'dt': .42}, {'t': S('c1', '{ALT'), 'mode': 'ALT'}], hot=[{'t': [S('c1', 'one two zero'), S('c1', 'And turn')], 'k': 'code'}, {'t': [S('c1', 'And turn'), '@end'], 'k': 'mode'}])],
              words=[at_(960, 690)([S('c1', 'That is the code'), '@end'], '1200 = on my own', fs=72), at_(960, 850)([S('c1', 'Now it'), '@end'], 'ALT = it sends your height', fs=72, color='blue')]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'But when a controller works with you, you get your own code.', gap=.3)
    g1 = v.call('g1', 'app', [('n', ME + ','), ('s', 'squawk four two one one.')], 'pcg', 'aim-4-1-20', hl=['s:hl'])
    y1 = v.call('y1', 'you', [('s', 'Squawk four two one one,'), ('n', ME + '.')], 'aim-4-4-7', hl=['s:hl'])
    d2 = v.n('d2', 'Squawk means: set this code. Say it back, and set it, one number after the other. Now the controller\'s screen knows your dot, and writes your name on it.', 'pcg', 'aim-4-1-20')
    v.sh('TEACH', 'Squawk 4211', 'The radar screen beside the transponder: the code 4211 is entered, and one dot gets the name 172AV and its height',
         flat('sky', cards=[scope([*OTHERS, me([{'t': S('d2', 'Now the'), 'l1': '172AV', 'l2': '3,500'}])]), xp([1000, 60, 860], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': E('y1', '$', -.6), 'code': '4211', 'dt': .4}], hot=[{'t': [E('y1', '$', -.8), S('d2', 'Now the')], 'k': 'code'}]), chat([1000, 390, 860], 620, fs=44)]), [d1, g1, y1, d2], sfx=QUIET)
    e1 = v.n('e1', 'Sometimes there is one more word.', gap=.25)
    g2 = v.call('g2', 'app', [('n', ME + ','), ('i', 'ident.')], 'pcg', 'aim-4-1-20', hl=['i:hl'])
    e2 = v.n('e2', 'Press this button, once. Your dot lights up on the screen. Only do it when they ask.', 'aim-4-1-20', 'pcg')
    v.sh('TEACH', 'Ident', 'The same screen: the IDENT button is pressed once, and your dot flashes yellow', flat('sky', cards=[scope([*OTHERS, me([{'t': 0, 'l1': '172AV', 'l2': '3,500'}], ident=[[S('e2', 'Press', .8), '@end']])]), xp([1000, 60, 860], st={'code': '4211', 'mode': 'ALT'}, keys=[{'t': S('e2', 'Press', .5), 'ident': 1}], hot=[{'t': [S('e2'), S('e2', 'Only')], 'k': 'ident'}]), chat([1000, 390, 860], 300, fs=44)],
              words=[at_(1430, 800)([S('e2', 'Only'), '@end'], 'Only when they ask', color='no')]), [e1, g2, e2], sfx=QUIET)
    f1 = v.n('f1', 'Three codes set off an alarm on the ground. Seven five zero zero: hijack. Seven six zero zero: my radio is broken. Seven seven zero zero: emergency. Never set one by accident.', 'aim-4-1-20', 'aim-6-4-2', 'aim-6-2-2')
    v.sh('TEACH', 'Three alarm codes', 'A list: 7500 hijack, 7600 radio broken, 7700 emergency',
         flat('sky', words=[intro(S('f1', 'Seven five', -.35), 'Three alarm codes')], cards=[words([260, 130, 1400], [w(S('f1', 'Seven five'), '7500', 'Hijack', 'no', st=S('f1', 'hijack')), w(S('f1', 'Seven six'), '7600', 'My radio is broken', 'no', st=S('f1', 'my radio')), w(S('f1', 'Seven seven'), '7700', 'Emergency', 'no', st=S('f1', 'emergency'))], S('f1', 'Seven five', -.3), fs=84)]), [f1], sfx=QUIET)
    h1 = v.n('h1', 'Your turn. Approach says: squawk zero three four two, and ident. Which two things do you do?', wait=3.4)
    h2 = v.n('h2', 'Set zero three four two. Then press ident, once.', 'pcg', 'aim-4-1-20')
    v.sh('LIST', 'Your turn', 'The transponder; after a pause 0342 is entered and IDENT is pressed',
         flat('warm', cards=[xp([330, 90, 1260], st={'code': '1200', 'mode': 'ALT'}, keys=[{'t': S('h2', 'zero three'), 'code': '0342', 'dt': .4}, {'t': S('h2', 'press ident', .4), 'ident': 1}], hot=[{'t': [S('h2'), S('h2', 'Then press')], 'k': 'code'}, {'t': [S('h2', 'Then press'), '@end'], 'k': 'ident'}]), turn([560, 660, 800], E('h1', '$', .1), S('h2', None, -.1), text='Which two things?')],
              words=[at_(700, 780)([S('h2'), '@end'], '1  The code', fs=66), at_(1240, 780)([S('h2', 'Then press'), '@end'], '2  Ident', fs=66)]), [h1, h2], sfx=[*QUIET, beep(E('h1', '$', .1))])
    v.save()


def DISH(x=330, y=880):
    """a radar antenna on green ground"""
    return (f'<rect y="{y}" width="1920" height="{1080 - y}" fill="#6FA657"/><rect y="{y}" width="1920" height="12" fill="#A5D17B"/><path d="M0 {y}V{y - 60}C300 {y - 130} 560 {y - 90} 800 {y - 60}S1500 {y - 150} 1920 {y - 70}V{y}Z" fill="#8FC08A"/>'
            f'<g stroke="#14181B" stroke-width="7" stroke-linejoin="round"><path d="M{x - 70} {y}L{x - 26} {y - 190}H{x + 26}L{x + 70} {y}Z" fill="#F4F1EA"/><path d="M{x - 52} {y - 78}H{x + 52}M{x - 40} {y - 130}H{x + 40}" fill="none"/><path d="M{x - 150} {y - 330}C{x - 60} {y - 170} {x + 60} {y - 170} {x + 150} {y - 330}C{x + 60} {y - 270} {x - 60} {y - 270} {x - 150} {y - 330}Z" fill="#2E5E86"/><rect x="{x - 14}" y="{y - 232}" width="28" height="46" fill="#39434A"/></g>')


ROWS = [row(1, 'Your airplane', 'type', 'hot'), row(2, 'Where you are', 'pos', 'blue'), row(3, 'How high', 'alt', 'teal'), row(4, 'Where you go', 'to', 'green'), row(5, 'What you want', 'want', 'violet')]


def v2():
    v = RX(F + '/v2', 7, 2, 'Watch it done', 'Flight following: someone watches with you', music=1, poster=40.0, verify=[NOTE]); S, E = v.S, v.E
    a1 = v.n('a1', 'You are flying to another town, far away from any tower. Would it not be nice if someone watched you on radar, and warned you about other airplanes?', 'aim-4-1-15')
    a2 = v.n('a2', 'You can ask for that. Pilots call it flight following.', 'pcg', 'aim-4-1-15')
    v.sh('SCENE', 'Someone watches with you', '3D: your Cessna over farmland, far from any airport; the words flight following appear', scene(PROFILE, {'you': fly(0, 18, k=2.0)}, words=[top([S('a2', 'Pilots call'), '@end'], 'Flight following')]), [a1, a2], sfx=CRUISE)
    b1 = v.n('b1', 'The controller is busy, and does not expect you. So the first call is short: who you are, and that you want something.', 'aim-4-2-3', gap=.3)
    y1 = v.call('y1', 'you', [('a', AP + ME + ','), ('r', '{VFR|V F R} request.')], 'aim-4-2-3', hl=['r:hl'])
    g1 = v.call('g1', 'app', [('n', ME + ', Aviationary Approach,'), ('g', 'go ahead.')], 'aim-4-2-3', hl=['g:hg'])
    b2 = v.n('b2', '{VFR|V F R} means that you fly by looking outside.', 'pcg')
    v.sh('TEACH', 'First, a short call', '3D: your Cessna in the air; a short call to Approach, and the answer: go ahead', scene(PROFILE, {'you': hover(26, k=1.9)}, cards=[chat([960, 80, 900], 560, fs=48)], words=[word([S('b2'), '@end'], 'VFR = I look outside', xy=[1410, 760], kind='big', fs=56)]), [b1, y1, g1, b2], sfx=CABIN)
    c1 = v.n('c1', 'Now the details.', gap=.25)
    y2 = v.call('y2', 'you', [('n', ME + ','), ('type', 'Cessna one seventy-two,'), ('pos', 'five miles north of Aviationary,'), ('alt', 'three thousand five hundred,'), ('to', 'to Cedar Flats,'), ('want', 'request flight following.')], 'aim-4-1-18', 'aim-4-2-3')
    v.sh('TEACH', 'Then the details', 'Five colored rows fill in as the call is heard: your airplane, where you are, how high, where you go, what you want', flat('sky', cards=[build([110, 120, 1700], ROWS, t=S('y2', None, -.6), fs=60, id='y2')], words=[word([S('c1'), S('y2', None, -.6)], 'The details', xy=[960, 520], kind='big', fs=110)]), [c1, y2], sfx=CABIN)
    d1 = v.n('d1', 'Then you get your code.', gap=.25)
    g2 = v.call('g2', 'app', [('n', ME + ','), ('s', 'squawk four two one one.')], 'pcg', hl=['s:hl'])
    y3 = v.call('y3', 'you', [('s', 'Four two one one,'), ('n', ME + '.')], 'aim-4-4-7', hl=['s:hl'])
    g3 = v.call('g3', 'app', [('n', ME + ','), ('r', 'radar contact.')], 'pcg', hl=['r:hg'])
    d2 = v.n('d2', 'Radar contact means: I see you, and I know that it is you. From now on, stay on this frequency, and listen.', 'pcg', 'aim-4-1-15')
    v.sh('TEACH', 'Radar contact', 'The radar screen: your dot gets its name; beside it the words of the controller, and radar contact lights up green',
         flat('sky', cards=[scope([*OTHERS, me([{'t': S('g3', 'radar'), 'l1': '172AV', 'l2': '3,500'}], ident=[[S('g3', 'radar'), S('d2', 'From')]])]), chat([1000, 60, 860], 720, fs=44)], words=[at_(1430, 880)([S('d2'), '@end'], 'Radar contact = I see you', color='ok', fs=52)]), [d1, g2, y3, g3, d2], sfx=CABIN)
    e1 = v.n('e1', 'What do you get? Warnings about other airplanes, when the controller has time. And someone who already knows where you are, if you ever need help.', 'aim-4-1-15', 'aim-4-1-18')
    e2 = v.n('e2', 'What do you not get? A promise. They may be too busy, and say no. You still look outside, and you still fly the airplane.', 'aim-4-1-15', 'aim-4-1-18')
    v.sh('TEACH', 'What you get, and what you do not', '3D: your Cessna in the air; a list with checks and a cross: warnings, someone who knows where you are, not a promise, you still look outside',
         scene(PROFILE, {'you': hover(26, k=1.9)}, cards=[checks([990, 90, 870], [ck(S('e1', 'Warnings'), 'Warnings, if there is time'), ck(S('e1', 'And someone'), 'Someone knows where you are'), ck(S('e2', 'A promise'), 'A promise', ok=False), ck(S('e2', 'You still'), 'You still look outside')], S('e1', 'Warnings', -.3), fs=52)]), [e1, e2], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. You want flight following from Aviationary Approach. Say only the first, short call.', wait=5.0)
    y4 = v.call('y4', 'you', [('x', AP + ME + ', {VFR|V F R} request.')], 'aim-4-2-3')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; a ring runs down, then the short call is heard', scene(PROFILE, {'you': hover(20, k=1.9)}, cards=[turn([990, 170, 870], E('f1', '$', .1), S('y4', None, -.1), text='Your turn: the first call')], strips=True), [f1, y4], sfx=[*CABIN, beep(E('f1', '$', .1))])
    v.save()


SEATV = seat(-319, -2545, 434, 116, yaw=38, pitch=1, hfov=76, eye=[.28, 0, .02])     # out of the right side of the windshield


def clock(box, t=.1, tr=None, nums=None, **kw): return card('clock', list(box), t, tr=tr or [], nums=nums or [], **kw)


def v3():
    v = RX(F + '/v3', 7, 3, 'How it works', 'Traffic, two o\'clock: where to look', music=2, poster=40.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You are flying, and you hear this. Where do you look?', gap=.3)
    g1 = v.call('g1', 'app', [('n', ME + ','), ('c', 'traffic, two o\'clock,'), ('d', 'three miles,'), ('w', 'westbound,'), ('t', 'a Skylane, four thousand five hundred.')], 'aim-4-1-15', hl=['c:hl', 'd:hb', 'w:hg', 't:hv'])
    v.sh('SCENE', 'Where do you look?', '3D: from your seat, looking out over the farmland; the controller warns you about another airplane',
         scene(SEATV, {}, cabin=4.5), [a1, g1], sfx=CABIN)
    b1 = v.n('b1', 'Imagine that you sit in the middle of a clock. Twelve is your nose. Three is your right wing. Six is your tail. Nine is your left wing. And the clock turns with you: twelve is always your nose.', 'aim-4-1-15')
    b2 = v.n('b2', 'So two o\'clock is in front of you, to the right. Then comes how far. Then which way it flies. And then what it is, and how high.', 'aim-4-1-15')
    v.sh('TEACH', 'You sit in a clock', 'Your airplane from above in the middle of a clock; 12, 3, 6 and 9 light up, then an airplane appears at 2 o\'clock, flying west; the parts of the message are listed',
         flat('sky', cards=[clock([90, 60, 960], tr=[{'t': [S('b2', 'two o'), '@end'], 'oc': 2, 'r': .72, 'dir': 270}], nums=[{'t': S('b1', 'Twelve'), 'h': 12, 'd': 1.6}, {'t': S('b1', 'Three'), 'h': 3, 'd': 1.6}, {'t': S('b1', 'Six'), 'h': 6, 'd': 1.5}, {'t': S('b1', 'Nine'), 'h': 9, 'd': 1.6}])],
              words=[at_(1480, 230)([S('b2', 'two o'), '@end'], '1  Where: 2 o\'clock', fs=56), at_(1480, 380)([S('b2', 'Then comes'), '@end'], '2  How far: 3 miles', fs=56, color='blue'), at_(1480, 530)([S('b2', 'Then which'), '@end'], '3  Which way: west', fs=56, color='green'), at_(1480, 680)([S('b2', 'And then'), '@end'], '4  What, how high', fs=56)]), [b1, b2], sfx=QUIET)
    c1 = v.n('c1', 'You look, and you see it? Say so.', gap=.25)
    y1 = v.call('y1', 'you', [('s', 'Traffic in sight,'), ('n', ME + '.')], 'pcg', hl=['s:hg'])
    c2 = v.n('c2', 'You do not see it? Say this, and keep looking.', gap=.25)
    y2 = v.call('y2', 'you', [('s', 'Negative contact,'), ('n', ME + '.')], 'pcg', hl=['s:hl'])
    c3 = v.n('c3', 'Then you can also ask for a direction to fly, around it.', 'aim-4-1-15', 'pcg')
    v.sh('TEACH', 'In sight, or negative contact', '3D: from your seat, another airplane ahead to the right with a ring around it; you answer: traffic in sight; then: negative contact',
         scene(SEATV, {'p2': go((0, (-296, -2925, 470), 270), (30, (-330, -2925, 470), 270), k=5)}, cabin=4.5, marks=[mk('ring', [S('c1', 'and you see'), S('c2')], p='p2', r=95, ry=62)], words=[top([S('y1'), S('c2')], 'See it: in sight', color='ok'), top([S('y2'), S('c3')], 'Not: negative contact', color='no'), top([S('c3', 'ask for'), '@end'], 'Ask for a way around it')]), [c1, y1, c2, y2, c3], sfx=CABIN)
    d1 = v.n('d1', 'One catch. The radar sees which way you move, not where your nose points. In a side wind, that is not the same. So always look a little to the left and to the right of that number, too.', 'aim-4-1-15')
    v.sh('TEACH', 'Look to both sides of it', 'The clock again: an airplane at 2 o\'clock, then the numbers 1 and 3 light up as well', flat('sky', cards=[clock([90, 60, 960], tr=[{'t': [.2, '@end'], 'oc': 2, 'r': .72, 'dir': 270}], nums=[{'t': S('d1', 'to the left'), 'h': 1, 'd': 20}, {'t': S('d1', 'and to the right'), 'h': 3, 'd': 20}])],
              words=[at_(1480, 420)([S('d1', 'So always'), '@end'], '2 o\'clock?', fs=66), at_(1480, 580)([S('d1', 'a little'), '@end'], 'Look around it, too', kind='big hot', fs=60)]), [d1], sfx=QUIET)
    e1 = v.n('e1', 'And if it gets dangerous, you hear other words.', gap=.25)
    g2 = v.call('g2', 'app', [('n', ME + ','), ('a', 'traffic alert, one o\'clock, one mile,'), ('t', 'advise you turn left immediately.')], 'aim-4-1-16', hl=['a:hl', 't:hl'])
    e2 = v.n('e2', 'That is a safety alert. Do not talk. Look, and act. You decide what to do, but do it now. Answer later.', 'aim-4-1-16', 'fly-first')
    v.sh('TEACH', 'Traffic alert: act first', '3D: your Cessna turns away to the left while another airplane comes closer', scene(cam((-352, -2582, 440), (-240, -2500, 432), 60), {'you': go((0, (-319, -2545, 434), 90), (S('e2', 'Look, and'), (-309, -2545, 434), 90), ('@end', (-292, -2532, 436), 40, {'bank': -28}), k=1.8), 'p2': go((0, (-130, -2500, 440), 250), ('@end', (-200, -2545, 440), 250), k=1.6)}, words=[top([S('e2', 'Look, and'), '@end'], 'Act first. Talk later.', color='no')]), [e1, g2, e2], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. Traffic, ten o\'clock, two miles. Where is it? Point your finger.', wait=3.2)
    f2 = v.n('f2', 'In front of you, to the left. And if you see it? You say: traffic in sight.', 'aim-4-1-15')
    v.sh('LIST', 'Your turn', 'The empty clock; after a pause an airplane appears at 10 o\'clock', flat('warm', cards=[clock([90, 60, 960], tr=[{'t': [S('f2'), '@end'], 'oc': 10, 'r': .72, 'dir': 120}]), turn([1180, 420, 660], E('f1', '$', .1), S('f2', None, -.1), text='Point at it')], words=[at_(1480, 480)([S('f2'), '@end'], 'Ahead, to the left', kind='big hot', fs=62)]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


def cake(layers, col, name, top_, cx=960):
    """airspace cut open, seen from the side: layers = [(half width, floor y)], all up to top_; ground at 880"""
    g = '<rect y="880" width="1920" height="200" fill="#6FA657"/><rect y="880" width="1920" height="12" fill="#A5D17B"/>'
    pts = []; prev = None
    for hw, fl in layers:   # from the inside out: a stepped outline
        if prev is not None: pts += [(cx + prev, fl)]
        pts += [(cx + hw, fl)]; prev = hw
    right = [(cx + layers[0][0], 880)] + pts[1:] if layers else pts; right = [(cx + layers[0][0], 880)]; prev = layers[0][0]
    for hw, fl in layers[1:]: right += [(cx + prev, fl), (cx + hw, fl)]; prev = hw
    right += [(cx + prev, top_)]; left = [(2 * cx - x, y) for x, y in reversed(right)]; d = 'M' + 'L'.join(f'{x} {y}' for x, y in right + left) + 'Z'
    g += f'<path d="{d}" fill="{col}" fill-opacity=".22" stroke="{col}" stroke-width="9" stroke-linejoin="round"/>'
    g += f'<g transform="translate({cx} 880) scale(1.25)"><path d="M-17 0L-12 -104H12L17 0Z" fill="#F4F1EA" stroke="#14181B" stroke-width="4"/><path d="M-34 -104H34L26 -144H-26Z" fill="#2E5E86" stroke="#14181B" stroke-width="4"/></g><rect x="{cx + 60}" y="872" width="190" height="16" rx="6" fill="#39424A"/>'
    return g + Trip.pill(cx, top_ + 92, name, col, 60)
CLC = cake([(250, 880), (500, 720)], '#B0247A', 'Class C', 400)
CLB = cake([(230, 880), (420, 740), (620, 610)], '#1D5FA8', 'Class B', 330)
CLC2, CLB2 = cake([(200, 880), (390, 720)], '#B0247A', 'Class C', 400, 680), cake([(180, 880), (320, 740), (460, 610)], '#1D5FA8', 'Class B', 330, 730)   # smaller, with room for the words at the right


def v4():
    v = RX(F + '/v4', 7, 4, 'The rule that keeps you legal', 'Class C and Class B: which words let you in?', music=3, poster=60.0, verify=['Mesa City is a fictional busy airport.', 'Solo in Class B: the endorsement of 14 CFR 61.95 must name that airspace and be at most 90 days old. The airports closed to student pilots are listed in 14 CFR part 91, appendix D, section 4.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Around the busiest airports, a radar controller runs a big block of air. It has steps, like a cake that is upside down. On your chart it is Class C, or Class B. And each one has its own magic words.', 'aim-3-2-3', 'aim-3-2-4')
    v.sh('SCENE', 'Blocks of air with steps', 'Drawn from the side: the airspace of a busy airport with one step, Class C; then the bigger one with two steps, Class B',
         flat('sky', marks=[html([.05, S('a1', 'or Class B', .35)], CLC), html([S('a1', 'or Class B'), '@end'], CLB)]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'Class C. Call Approach before you get there.', 'aim-3-2-4', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Mesa Approach, ' + ME + ', two zero miles south, three thousand five hundred, landing Mesa City.')], 'aim-3-2-4', 'aim-4-1-18')
    g1 = v.call('g1', 'app', [('n', ME + ','), ('s', 'stand by.')], 'aim-3-2-4', 'jo-7-8-4', hl=['n:hg'])
    b2 = v.n('b2', 'You know this rule from Tower. They said your name, so you are talking, both ways. You may go in. Only if they say, remain outside, then you stay outside.', 'aim-3-2-4', 'cfr-91-130')
    v.sh('TEACH', 'Class C: your name', 'Drawn from the side: your Cessna waits outside Class C, calls, hears its name and flies in',
         flat('sky', marks=[html([.05, '@end'], CLC2), sprite([{'t': 0, 'x': 120}, {'t': S('b2', 'You may go'), 'x': 160}, {'t': '@end', 'x': 470}], along=[[100, 610], [900, 610]], side=230, up=0)], words=[at_(1500, 230)([S('b2', 'They said'), '@end'], 'Your name = go in', color='ok', fs=60)], cards=[chat([1180, 330, 690], 520, fs=40)]), [b1, y1, g1, b2], sfx=CABIN)
    c1 = v.n('c1', 'Class B is different. Here your name is not enough. You must hear these words.', 'aim-3-2-3', 'cfr-91-131', gap=.3)
    g2 = v.call('g2', 'app', [('n', ME + ','), ('c', 'cleared to enter Bravo airspace.')], 'jo-7-9-2', 'cfr-91-131', hl=['c:hg'])
    y2 = v.call('y2', 'you', [('c', 'Cleared to enter Bravo airspace,'), ('n', ME + '.')], 'aim-4-4-7', hl=['c:hg'])
    c2 = v.n('c2', 'Not: stand by. Not: radar contact. Not a code to squawk. Only: cleared. Without it, you stay outside, or you fly around it.', 'cfr-91-131', 'aim-3-2-3')
    v.sh('TEACH', 'Class B: cleared', 'Drawn from the side: your Cessna waits outside Class B until it hears cleared to enter Bravo airspace; three other answers get a cross',
         flat('sky', marks=[html([.05, '@end'], CLB2), sprite([{'t': 0, 'x': 110}, {'t': S('g2', 'cleared'), 'x': 145}, {'t': '@end', 'x': 420}], along=[[60, 480], [900, 480]], side=220, up=0)], cards=[chat([1240, 60, 640], 440, fs=40), checks([1330, 540, 540], [ck(S('c2', 'stand by'), 'Stand by', ok=False), ck(S('c2', 'radar contact'), 'Radar contact', ok=False), ck(S('c2', 'Not a code'), 'Squawk...', ok=False), ck(S('c2', 'Only: cleared'), 'Cleared')], S('c2', 'stand by', -.3), fs=46)]), [c1, g2, y2, c2], sfx=CABIN)
    d1 = v.n('d1', 'And one more thing for students. Before you go into Class B alone, your instructor must train you there, and sign your logbook for exactly that airspace. And some of the biggest airports are closed to you until you have your license.', 'cfr-61-95', 'cfr-91-131')
    v.sh('TEACH', 'Students need a signature', '3D: your Cessna on the ramp; a list: trained there, signed in your logbook, some airports are closed to students',
         scene(NEAR2, {'you': at(*SPOT6, k=K)}, cards=[checks([850, 130, 1000], [ck(S('d1', 'your instructor must'), 'Trained in that airspace'), ck(S('d1', 'and sign'), 'Signed in your logbook'), ck(S('d1', 'And some'), 'The biggest airports: not yet', ok=False)], S('d1', 'your instructor must', -.3), fs=54)]), [d1], sfx=RAMPS)
    e1 = v.n('e1', 'Your turn. You are outside Class B, and you hear: Cessna one seven two Alpha Victor, radar contact. May you go in?', wait=2.8)
    e2 = v.n('e2', 'No. Nobody said cleared. And if it were Class C? Then yes. They said your name.', 'cfr-91-131', 'aim-3-2-4')
    v.sh('LIST', 'Your turn', 'Class B from the side with your Cessna outside; after a pause: B, no; then the picture changes to Class C: yes',
         flat('sky', marks=[html([.05, S('e2', 'And if', .35)], CLB), html([S('e2', 'And if'), '@end'], CLC), sprite([{'t': 0, 'x': 110}, {'t': '@end', 'x': 230}], along=[[60, 480], [900, 480]], side=220, up=0)], words=[at_(1600, 300)([S('e2'), S('e2', 'And if')], 'B: no', color='no', fs=90), at_(1600, 300)([S('e2', 'Then yes'), '@end'], 'C: yes', color='ok', fs=90)], cards=[turn([1270, 60, 610], E('e1', '$', .1), S('e2', None, -.1), text='May you go in?')]), [e1, e2], sfx=[*QUIET, beep(E('e1', '$', .1))])
    v.save()


def sectors():
    """two controllers' areas side by side, from above"""
    g = '<clipPath id="sx"><rect x="60" y="50" width="1080" height="980" rx="22"/></clipPath><g clip-path="url(#sx)"><rect x="60" y="50" width="1080" height="980" fill="#CFE3B4"/>' + ''.join(f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" fill="{c}"/>' for x, y, w_, h, c in ((90, 90, 260, 200, '#BFD9A0'), (330, 700, 240, 260, '#DCE9BE'), (720, 120, 330, 220, '#DCE9BE'), (820, 690, 260, 270, '#BFD9A0'), (120, 480, 170, 180, '#E9E3BD')))
    return g + '<path d="M60 50H640C560 330 700 640 600 1030H60Z" fill="#7A4DB3" fill-opacity=".20"/><path d="M640 50C560 330 700 640 600 1030H1140V50Z" fill="#B86E00" fill-opacity=".18"/><path d="M640 50C560 330 700 640 600 1030" fill="none" stroke="#fff" stroke-width="16"/><path d="M640 50C560 330 700 640 600 1030" fill="none" stroke="#14181B" stroke-width="7" stroke-dasharray="26 18"/></g>' + Trip.pill(330, 180, 'Approach', '#7A4DB3', 52) + Trip.pill(890, 180, 'Center', '#B86E00', 52)


def v5():
    v = RX(F + '/v5', 7, 5, 'Put it together', 'Passed on, and how to say goodbye', music=4, poster=30.0, verify=[NOTE, 'Prairie Center is fictional. The real one for your area is printed on the chart and in the Chart Supplement.']); S, E = v.S, v.E
    a1 = v.n('a1', 'You fly on. And at some point, you leave the area of this controller. So you are passed on to the next one, like a ball.', 'pcg', gap=.3)
    g1 = v.call('g1', 'app', [('n', ME + ','), ('c', 'contact Prairie Center, one two eight point five.')], 'aim-4-2-3', hl=['c:hl'])
    y1 = v.call('y1', 'you', [('c', 'Prairie Center, one two eight point five,'), ('n', ME + '.')], 'aim-4-2-3', hl=['c:hl'])
    a2 = v.n('a2', 'Say the number back. Then change to it.', 'aim-4-2-3')
    v.sh('SCENE', 'Passed on', 'A map with two areas, Approach and Center; your airplane comes to the border, and Approach passes you on', flat('sky', marks=[html([.05, '@end'], sectors()), sprite([mv(.1, (230, 620), 90), mv('@end', (600, 600), 90)], topplane())], cards=[chat([1190, 60, 690], 700, fs=42)], words=[at_(1535, 880)([S('a2'), '@end'], 'Say it back, then change', fs=48)]), [a1, g1, y1, a2], sfx=CABIN)
    b1 = v.n('b1', 'The new controller already knows about you. So this call is very short: your name, and how high you are.', 'aim-4-2-3', 'aim-4-1-20', 'pcg', gap=.3)
    y2 = v.call('y2', 'you', [('a', 'Prairie Center, ' + ME + ','), ('h', 'level three thousand five hundred.')], 'aim-4-2-3', 'aim-4-1-20', hl=['h:hb'])
    g2 = v.call('g2', 'ctr', [('x', ME + ', Prairie Center, roger.')], 'pcg')
    v.sh('TEACH', 'The check-in: short', 'The map: your airplane is now in the area of Center; you check in with your name and height', flat('sky', marks=[html([.05, '@end'], sectors()), sprite([mv(.1, (660, 600), 90), mv('@end', (860, 590), 90)], topplane())], cards=[chat([1190, 60, 690], 640, fs=42)], words=[at_(1535, 820)([S('b1', 'your name'), '@end'], 'Name + height', fs=60)]), [b1, y2, g2], sfx=CABIN)
    c1 = v.n('c1', 'Nobody answers on the new frequency? Check the number, and try once more. Then go back to the old one. They still know you.', 'aim-4-2-3', 'aim-6-4-3', gap=.3)
    y3 = v.call('y3', 'you', [('x', AP + ME + ', no answer from Center on one two eight point five.')], 'aim-4-2-1', 'aim-6-4-3')
    v.sh('TEACH', 'No answer? Go back', 'A radio: the new number is in use, then the old one is put back with the swap button',
         flat('sky', cards=[com([300, 80, 1320], radios=1, audio=False, st={'com1': {'act': '128.50', 'sby': '124.10'}}, keys=[{'t': S('c1', 'Then go back', .4), 'flip': 1}], hot=[{'t': [S('c1', 'Check the'), S('c1', 'Then go')], 'k': 'act1'}, {'t': [S('c1', 'Then go'), S('y3')], 'k': 'act1'}])], words=[at_(960, 520)([S('c1', 'Check the'), S('c1', 'Then go')], '1  Check, and try again', fs=66), at_(960, 520)([S('c1', 'Then go'), S('y3')], '2  Back to the old one', fs=66)], strips=True), [c1, y3], sfx=CABIN)
    d1 = v.n('d1', 'And how do you stop? You see your airport, and you want to talk to the people there. Do not just leave. Say it.', 'aim-4-1-15', gap=.3)
    y4 = v.call('y4', 'you', [('x', 'Prairie Center, ' + ME + ', Cedar Flats in sight,'), ('c', 'cancel flight following.')], 'aim-4-1-15', hl=['c:hl'])
    g3 = v.call('g3', 'ctr', [('n', ME + ','), ('t', 'radar service terminated,'), ('s', 'squawk {VFR|V F R},'), ('f', 'frequency change approved.')], 'pcg', 'aim-4-1-20', hl=['t:hl', 's:hb', 'f:hg'])
    d2 = v.n('d2', 'That means: I stop watching you. Set one two zero zero again. And go to your next frequency.', 'pcg', 'aim-4-1-15', 'aim-4-1-20')
    v.sh('TEACH', 'Say goodbye', '3D: your Cessna near Cedar Flats; you cancel flight following; Center ends the service; three meanings are listed',
         scene(DOWNW2, {'you': go((0, (-505, -262, 166), 40), (34, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', cards=[chat([880, 60, 980], 560, fs=44)], words=[at_(1370, 720)([S('d2'), '@end'], 'Nobody watches you now', fs=50), at_(1370, 835)([S('d2', 'Set one'), '@end'], 'Set 1200', fs=50, color='blue'), at_(1370, 950)([S('d2', 'And go'), '@end'], 'Change the frequency', fs=50, color='green')]), [d1, y4, g3, d2], sfx=CABIN)
    e1 = v.n('e1', 'Your turn. Approach says: contact Tower, one one eight point three. What do you say?', wait=4.6)
    y5 = v.call('y5', 'you', [('x', 'Tower, one one eight point three, ' + ME + '.')], 'aim-4-2-3')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; a ring runs down, then the answer is heard', scene(PROFILE, {'you': hover(20, k=1.9)}, cards=[turn([990, 170, 870], E('e1', '$', .1), S('y5', None, -.1), text='What do you say?')], strips=True), [e1, y5], sfx=[*CABIN, beep(E('e1', '$', .1))])
    v.save()


DOWNW2 = cam((-560, -330, 190), (-254, -108, 78), 56)          # beside you in the air at Cedar Flats, the field below
if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
