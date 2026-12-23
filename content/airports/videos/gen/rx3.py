"""Section 7 (Airports and Radio Communication) videos, part 3: building a call (5 videos). Writes 03-call/v1..v5/video.json.
Facts: AIM 4-2-1 to 4-2-4, 4-2-6, 4-3-18, 4-4-7; the Pilot/Controller Glossary."""
import sys
from rx import *
F = '03-call'
YOU = at(*SPOT6, k=K)
R4 = lambda ts, xs, **kw: [{'n': i + 1, 'label': q[0], 'k': '', 'tone': q[1], 'text': x, 'lt': a, 't': b, **({'hot': h} if h else {})} for i, (q, x, a, b, h) in enumerate(zip([('Who you are calling', 'green'), ('Who you are', 'hot'), ('Where you are', 'blue'), ('What you want', 'violet')], xs, [t[0] for t in ts], [t[1] for t in ts], [t[2] if len(t) > 2 else None for t in ts]))]


def v1():
    v = RX(F + '/v1', 3, 1, 'Key idea', 'The four parts of a call', music=0, poster=40.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Here is the secret of almost every radio call. It answers four questions, always in the same order. Who are you calling? Who are you? Where are you? And what do you want?', 'aim-4-2-3')
    v.sh('SCENE', 'Four questions', '3D: your Cessna on the ramp; the four questions appear one by one beside it',
         scene(NEAR2, {'you': YOU}, cards=[terms([930, 170, 900], t=S('a1', 'Who are you calling', -.2), fs=54, items=[term(S('a1', 'Who are you calling'), 'Who are you calling?'), term(S('a1', 'Who are you?'), 'Who are you?'), term(S('a1', 'Where'), 'Where are you?'), term(S('a1', 'And what'), 'What do you want?')])]), [a1], sfx=RAMPS)
    b1 = v.n('b1', 'Let us build one. Who are you calling? Aviationary Ground. Say the airport\'s name first, then the job.', 'aim-4-2-6')
    b2 = v.n('b2', 'Who are you? Cessna one seven two Alpha Victor. This is the first call, so say your whole name.', 'aim-4-2-4')
    b3 = v.n('b3', 'Where are you? At the main ramp. The controller has to find you.', 'aim-4-3-18')
    b4 = v.n('b4', 'And what do you want? You are ready to taxi.', 'aim-4-2-3')
    y1 = v.call('y1', 'you', [('to', 'Aviationary Ground,'), ('you', ME + ','), ('pos', 'at the main ramp,'), ('want', 'ready to taxi.')], 'aim-4-2-3')
    H = lambda p, q: [[S('y1', p) if p else S('y1'), S('y1', q) if q else E('y1')]]
    v.sh('TEACH', 'Build it, piece by piece', 'The four questions as four colored rows; each answer is filled in as it is said, then the whole call is heard while its rows light up',
         flat('sky', words=[intro(S('b1', 'Who are', -.2), 'Let us build one')], cards=[build([110, 150, 1700], R4([(S('b1', 'Who are'), S('b1', 'Aviationary'), H(None, 'Cessna')), (S('b2'), S('b2', 'Cessna'), H('Cessna', 'at the main')), (S('b3'), S('b3', 'At the main'), H('at the main', 'ready')), (S('b4', 'And what'), S('b4', 'ready to'), H('ready', None))],
              ['Aviationary Ground', ME, 'at the main ramp', 'ready to taxi']), S('b1', 'Who are', -.2), fs=58)]), [b1, b2, b3, b4, y1], sfx=QUIET)
    c1 = v.n('c1', 'The same four questions work in the air. Only the answers change. Now you are calling Tower, and you want to land.', 'aim-4-2-3')
    y2 = v.call('y2', 'you', [('to', 'Aviationary Tower,'), ('you', ME + ','), ('pos', 'one zero miles north, three thousand five hundred,'), ('want', 'landing.')], 'aim-4-2-3', hl=['to:hg', 'you:hl', 'pos:hb', 'want:hv'])
    v.sh('TEACH', 'The same in the air', '3D: your Cessna in the air over farmland calls the tower; the four parts of the call light up in their colors',
         scene(PROFILE, {'you': fly(b=22)}, words=[word([S('y2'), S('y2', 'Cessna')], 'Who you are calling', xy=[960, 130], kind='big', color='green'), word([S('y2', 'Cessna'), S('y2', 'one zero')], 'Who you are', xy=[960, 130], kind='big', color='hot'), word([S('y2', 'one zero'), S('y2', 'landing')], 'Where you are', xy=[960, 130], kind='big', color='blue'), word([S('y2', 'landing'), '@end'], 'What you want', xy=[960, 130], kind='big', color='violet')]), [c1, y2], sfx=CABIN)
    c2 = v.n('c2', 'What if you want something long? Then do not say it all at once. Say who you are, and that you have a request. Then wait.', 'aim-4-2-3', gap=.3)
    y4 = v.call('y4', 'you', [('to', 'Aviationary Approach,'), ('you', ME + ','), ('want', '{VFR|V F R} request.')], 'aim-4-2-3')
    g1 = v.call('g1', 'app', [('x', ME + ', Aviationary Approach, go ahead.')], 'pcg')
    v.sh('TEACH', 'A long request', '3D: your Cessna in the air; you call Approach with only your name and the word request, and the controller says go ahead',
         scene(DOWNW, {'you': downwind(24)}, cards=[chat([930, 150, 930], 640, fs=48)], words=[word([S('g1', 'go ahead'), '@end'], 'Now say the rest', xy=[1395, 880], kind='big')]), [c2, y4, g1], sfx=CRUISE)
    d1 = v.n('d1', 'Your turn. You are at the fuel island. You want to taxi to the T-hangars. Call Ground. Say it out loud.', wait=8.5)
    y3 = v.call('y3', 'you', [('to', 'Aviationary Ground,'), ('you', ME + ','), ('pos', 'at the fuel island,'), ('want', 'taxi to the T-hangars.')], 'aim-4-2-3')
    v.sh('TEACH', 'Your turn', '3D: your Cessna at the fuel island; a ring runs down while you say the call out loud, then the call is heard',
         scene(cam((-120, 505, 9), (-182, 556, 4), 56), {'you': at(-166, 536, 120, k=1.75)}, cards=[terms([980, 130, 880], t=S('d1', 'You are at', -.2), fs=44, items=[term(S('d1', 'You are at'), 'You are at the fuel island'), term(S('d1', 'You want'), 'You want the T-hangars')]), turn([480, 850, 960], E('d1', '$', .1), S('y3', None, -.1), text='Your turn: call Ground')]), [d1, y3], sfx=[*RAMPS, beep(E('d1', '$', .1))])
    e1 = v.n('e1', 'Who, who, where, what. No hello, no how are you, no story. Four short answers, and then let go of the button.', 'aim-4-2-1')
    v.sh('LIST', 'Remember', 'A board: who you are calling, who you are, where you are, what you want', board('Every first call', [item(S('e1', 'Who,'), 'Who you are calling', big='1'), item(S('e1', 'who, where'), 'Who you are', big='2'), item(S('e1', 'where'), 'Where you are', big='3'), item(S('e1', 'what.'), 'What you want', big='4')], cols=2), [e1], demo='wboard')
    v.save()


M = Map(640, 520, 38)
MSW = Map(640, 520, 38, name_at=(0, -92))


def v2():
    v = RX(F + '/v2', 3, 2, 'How it works', 'Say where you are', music=1, poster=60.0, verify=['The trick with the tail (nose at the airport, tail on your side) is common teaching, not from the AIM.']); S, E = v.S, v.E
    a1 = v.n('a1', 'This is the part of a call that new pilots forget. And the controller cannot guess. Listen.')
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, ' + ME + ', ready to taxi.')])
    g1 = v.call('g1', 'gnd', [('n', ME + ', Aviationary Ground,'), ('q', 'say your position.')], 'aim-4-3-18', hl=['q:hl'])
    a2 = v.n('a2', 'One missing piece, and now you both have to talk again.')
    v.sh('SCENE', 'Say your position', '3D: from the controller\'s windows over the ramp; you call without saying where you are, and the controller has to ask',
         scene(DESK, {'you': at(*SPOT6, k=2.3), 'oth': at(-203, 255, 90, k=2.3), 'p2': at(-172, 338, 180, k=2.3)}, words=[word([E('y1', '$', .2), S('g1', 'say your')], 'You?', 'you', dy=-120, kind='big'), word([E('y1', '$', .2), S('g1', 'say your')], 'You?', 'oth', dy=-120, kind='big'), word([E('y1', '$', .2), S('g1', 'say your')], 'You?', 'p2', dy=-120, kind='big')]), [a1, y1, g1, a2], sfx=QUIET)
    b1 = v.n('b1', 'On the ground, say the name of the place. The main ramp. The fuel island. The hangars. Or the taxiway you are standing on.', 'aim-4-3-18')
    v.sh('TEACH', 'On the ground: the place', '3D: the airport from above; the ramp, the fuel island, the hangars and a taxiway are named as they are said',
         scene(cam((140, 90, 380), (-275, 575, 0), 60), {'you': at(*SPOT6, k=4)}, words=[word([S('b1', 'The main'), '@end'], 'Main ramp', [-215, 290, 0], dy=-120, kind='big'), word([S('b1', 'The fuel'), '@end'], 'Fuel island', [-190, 548, 0], dy=-120, kind='big'), word([S('b1', 'The hangars'), '@end'], 'T-hangars', [-470, 1215, 0], dx=-290, dy=10, kind='big'), word([S('b1', 'Or the'), '@end'], 'Taxiway Alpha', [-120, 820, 0], dy=-120, dx=60, kind='big')]), [b1], sfx=RAMPS)
    b2 = v.n('b2', 'After you land, say which taxiway you turned onto.', 'aim-4-3-18', gap=.3)
    y4 = v.call('y4', 'you', [('n', 'Aviationary Ground, ' + ME + ','), ('p', 'clear of runway one eight at Alpha Three,'), ('w', 'taxi to the main ramp.')], 'aim-4-3-18', hl=['p:hb'])
    v.sh('TEACH', 'After landing: the taxiway', '3D: your Cessna has just turned off the runway onto a taxiway; the part of the call that says where it is lights up in blue',
         scene(cam((-92, 597, 11), (-48, 645, 1), 58), {'you': go((0, (-52, 640), 270), (14, (-58, 640), 270), k=1.4)}), [b2, y4], sfx=TAXI)
    c1 = v.n('c1', 'In the air, say three things. How far away. In which direction. And how high.', 'aim-4-2-3')
    y2 = v.call('y2', 'you', [('d', 'One zero miles'), ('b', 'north,'), ('a', 'three thousand five hundred.')], 'aim-4-2-3', strip=False)
    v.sh('TEACH', 'In the air: how far, which way, how high', 'A map with the airport in the middle and your airplane above it; the distance, the direction and the altitude appear as they are said',
         flat('sky', marks=[html([.05, '@end'], M.base(rings=(10,))), html([S('c1', 'How far'), '@end'], M.line(0, 10)), html([S('y2'), '@end'], M.line(0, 10, '10 miles', k=.55)), html([.05, '@end'], M.plane(0, 10, 180))],
              words=[word([S('c1', 'How far'), '@end'], '1  How far', xy=[1550, 250], kind='big', fs=62), word([S('c1', 'In which'), '@end'], '2  Which way', xy=[1550, 470], kind='big', fs=62), word([S('c1', 'And how'), '@end'], '3  How high', xy=[1550, 690], kind='big', fs=62), word([S('y2'), '@end'], '10 miles', xy=[1550, 364], kind='big hot', fs=62), word([S('y2', 'north'), '@end'], 'north', xy=[1550, 584], kind='big hot', fs=62), word([S('y2', 'three'), '@end'], '3,500 feet', xy=[1550, 804], kind='big hot', fs=62)]), [c1, y2], sfx=CRUISE)
    d1 = v.n('d1', 'Careful. North does not mean that you are flying north. It means you are north of the airport. This airplane is flying south. But it is north of the field.', 'aim-4-2-3')
    v.sh('TEACH', 'North of the airport', 'The same map: your airplane points south, toward the airport, but it is on the north side of it',
         flat('sky', marks=[html([.05, '@end'], M.base(rings=(10,))), html([S('d1', 'It means'), '@end'], M.line(0, 10)), html([.05, '@end'], M.plane(0, 10, 180, s=1.25)), mk('arrow', [S('d1', 'flying south'), '@end'], a={'xy': [760, 130]}, b={'xy': [760, 330]}, w=20)],
              words=[word([S('d1', 'flying south'), '@end'], 'Flying south', xy=[1550, 300], kind='big', fs=62), word([S('d1', 'But it is'), '@end'], 'North of the airport', xy=[1550, 440], kind='big hot', fs=62)]), [d1], sfx=CRUISE)
    d2 = v.n('d2', 'Here is a trick. When your nose points at the airport, your tail points to the answer. Nose south, tail north: you are north.')
    v.sh('TEACH', 'A trick: look at the tail', 'The same map: a line from the airport through your airplane shows that the tail points to the side that you are on',
         flat('sky', marks=[html([.05, '@end'], M.base(rings=(10,))), html([.05, '@end'], M.plane(0, 6.6, 180, s=1.5)), mk('arrow', [S('d2', 'When your'), S('d2', 'your tail')], a={'xy': [820, 250]}, b={'xy': [820, 440]}, w=20), mk('arrow', [S('d2', 'your tail'), '@end'], a={'xy': [820, 330]}, b={'xy': [820, 120]}, w=20)],
              words=[word([S('d2', 'When your'), S('d2', 'your tail')], 'Nose: to the airport', xy=[1550, 400], kind='big', fs=58), word([S('d2', 'your tail'), '@end'], 'Tail north: you are north', xy=[1535, 400], kind='big hot', fs=48)]), [d2], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. Here you are, eight miles out, at three thousand feet. Where are you? Say it.', wait=5.0)
    y3 = v.call('y3', 'you', [('x', 'Eight miles southwest, three thousand.')], strip=False)
    v.sh('TEACH', 'Your turn', 'The map with your airplane southwest of the airport, a ring that runs down while you answer, then the answer',
         flat('warm', marks=[html([.05, '@end'], MSW.base(rings=(10,))), html([S('e1', 'eight'), '@end'], M.line(225, 8, '8 miles', k=.66, dx=-120, dy=-20)), html([S('e1', 'Here'), '@end'], M.plane(225, 8, 45))],
              words=[word([S('e1', 'at three'), '@end'], '3,000 feet', xy=[1550, 330], kind='big', fs=62), word([S('y3'), '@end'], '8 miles southwest', xy=[1550, 480], kind='big hot', fs=62)], cards=[turn([1250, 620, 600], E('e1', '$', .1), S('y3', None, -.1), text='Where are you?')]), [e1, y3], sfx=[*CRUISE, beep(E('e1', '$', .1))])
    f1 = v.n('f1', 'You can also name a place that everyone knows. Over the lake, two thousand five hundred. And if you are not sure where you are, say that. In plain words. A controller would much rather know.', 'aim-4-2-1')
    v.sh('TEACH', 'A place everyone knows', 'The map with a lake and a highway; your airplane is over the lake; then a question mark: not sure? say so',
         flat('sky', marks=[html([.05, '@end'], M.base(lake=(118, 8), road=True)), html([S('f1', 'Over the'), S('f1', 'And if')], M.plane(118, 8, 290)), html([S('f1', 'And if'), '@end'], M.plane(292, 7, 20, fill='#B9C0C5'))],
              words=[word([S('f1', 'Over the'), S('f1', 'And if')], 'Over the lake, 2,500', xy=[1550, 420], kind='big hot', fs=62), word([S('f1', 'And if'), '@end'], 'Not sure? Say so.', xy=[1550, 420], kind='big', fs=62)]), [f1], sfx=CRUISE)
    v.save()


def note(rows, t, box=(1060, 150, 780), title='What you write', fs=72): return card('sheet', list(box), t, fs=fs, title=title, rows=rows)


def v3():
    v = RX(F + '/v3', 3, 3, 'Watch it done', 'Listen for your name', music=2, poster=49, verify=['The short way of writing a clearance (18, A, HS 27) is common practice, not an FAA rule. Every pilot has their own.']); S, E = v.S, v.E
    a1 = v.n('a1', 'The radio talks all day, and most of it is not for you. So listen for one thing: your name.', 'aim-4-2-4')
    g1 = v.call('g1', 'gnd', [('x', OTH + ', taxi to the T-hangars via Alpha, Charlie.')], color='#8A949B')
    g2 = v.call('g2', 'gnd', [('x', SKY + ', hold position.')], color='#8A949B')
    g3 = v.call('g3', 'gnd', [('cs', ME + ','), ('x', 'say your position.')], hl=['cs:hl'])
    a2 = v.n('a2', 'That one was yours. The controller says your name first, so that you know to listen.', 'aim-4-2-4')
    v.sh('SCENE', 'Which one is yours?', '3D: your Cessna on the ramp; three calls in a row, two for other airplanes and the third for you: your name lights up',
         scene(NEAR2, {'you': YOU}, cards=[chat([830, 90, 1010], 800, fs=46)], marks=[mk('badge', [S('g3', 'say your'), '@end'], p='you', dy=-130, ok=True)]), [a1, g1, g2, g3, a2], sfx=RAMPS)
    b1 = v.n('b1', 'When you hear it, catch three things. Which runway. Which way to go. And where to stop. Write them down, short.', 'aim-4-3-18', 'aim-4-2-2')
    g4 = v.call('g4', 'gnd', [('n', ME + ','), ('r', 'runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    v.sh('TEACH', 'Three things to catch', '3D: your Cessna; the controller gives a taxi instruction, and a note sheet fills in: the runway, the taxiway, where to stop',
         scene(NEAR2, {'you': YOU}, cards=[note([{'s': '18', 't': E('g4', 'runway one eight,')}, {'s': 'A', 't': E('g4', 'taxi via Alpha,')}, {'s': 'HS 27', 't': E('g4')}], S('b1', 'Write'), fs=66, box=(1060, 70, 780))],
               words=[word([S('b1', 'Which runway'), S('b1', 'Write')], '1  Which runway', xy=[1400, 260], kind='big'), word([S('b1', 'Which way'), S('b1', 'Write')], '2  Which way', xy=[1400, 420], kind='big'), word([S('b1', 'And where'), S('b1', 'Write')], '3  Where to stop', xy=[1400, 580], kind='big')], strips=True), [b1, g4], sfx=RAMPS)
    c1 = v.n('c1', 'H S means hold short. Now you have everything, on paper. Nothing to remember.')
    d1 = v.n('d1', 'Your turn. You are at the T-hangars. Get a pencil. Write down what you hear.', gap=.8)
    g5 = v.call('g5', 'gnd', [('n', ME + ','), ('r', 'runway three six,'), ('v', 'taxi via Charlie, Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', wait=5.0, strip=False)
    d2 = v.n('d2', 'Runway three six. Charlie, then Alpha. Hold short of two seven. Did you get all three?')
    v.sh('TEACH', 'Your turn: write it down', 'An empty note sheet; you hear an instruction and have time to write; then the sheet fills in with the answer',
         flat('warm', cards=[card('sheet', [180, 170, 760], .1, fs=92, title='HS = hold short', rows=[{'s': '18', 't': -1}, {'s': 'A', 't': -1}, {'s': 'HS 27', 't': -1}], ) | {'t': [.1, S('d1')]},
                             card('sheet', [180, 170, 760], S('d1', 'Get a'), fs=92, title='Your note', rows=[{'s': '36', 't': S('d2')}, {'s': 'C  A', 't': S('d2', 'Charlie')}, {'s': 'HS 27', 't': S('d2', 'Hold')}]), turn([1060, 420, 760], E('g5', '$', .1), S('d2', None, -.1), text='Write it down')], words=[word([S('g5', None, -.6), E('g5')], 'Listen', xy=[1440, 500], kind='big', fs=84)]), [c1, d1, g5, d2], sfx=[*QUIET, beep(E('g5', '$', .1))])
    e1 = v.n('e1', 'Missed it? Never guess. Ask for it again. Everyone does.', 'aim-4-4-1', 'cfr-91-123')
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, say again, ' + ME + '.')], 'pcg')
    e2 = v.n('e2', 'And if you only missed one part, ask for that part.', 'pcg')
    y2 = v.call('y2', 'you', [('x', 'Say again the taxi route, ' + ME + '.')], 'pcg')
    v.sh('TEACH', 'Missed it? Say again', '3D: your Cessna on the ramp asks the controller to repeat the message, then asks for one part only',
         scene(NEAR2, {'you': YOU}, cards=[chat([830, 150, 1010], 700, fs=50)]), [e1, y1, e2, y2], sfx=RAMPS)
    f1 = v.n('f1', 'Hear your name. Catch the runway, the route, and the stop. Write it down. Then comes the most important part: saying it back.')
    v.sh('LIST', 'Remember', 'A board: hear your name, catch three things, write it down, say it back', board('When Ground calls you', [item(S('f1', 'Hear'), 'Hear your name', big='1'), item(S('f1', 'Catch'), 'Runway, route, stop', big='2'), item(S('f1', 'Write'), 'Write it down', big='3'), item(S('f1', 'saying'), 'Say it back', big='4')], cols=2), [f1], demo='wboard')
    v.save()


def v4():
    v = RX(F + '/v4', 3, 4, 'The rule that saves lives', 'Read it back', music=3, poster=30.0, verify=['The FAA requires controllers to get a readback of hold short instructions, and asks pilots to read back the runway assignment, any clearance to enter a runway, hold short and line up and wait (AIM 4-3-18), and altitudes, headings and runways in the air (AIM 4-4-7). That a wind or an altimeter setting needs no readback follows from those lists: a flight instructor should check it.']); S, E = v.S, v.E
    a1 = v.n('a1', 'The controller told you where to go. But how do they know that you heard it right? Simple. You say it back.', 'aim-4-4-7')
    g1 = v.call('g1', 'gnd', [('n', ME + ','), ('r', 'runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    y1 = v.call('y1', 'you', [('r', 'Runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven,'), ('n', ME + '.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    a2 = v.n('a2', 'The same words, and then your name. That is a readback.', 'aim-4-4-7')
    v.sh('SCENE', 'Say it back', '3D: your Cessna on the ramp; the controller\'s instruction and your readback, with the matching parts in the same colors',
         scene(NEAR2, {'you': YOU}, cards=[chat([830, 90, 1010], 860, fs=46)]), [a1, g1, y1, a2], sfx=RAMPS)
    b1 = v.n('b1', 'What do you read back? Anything that could put two airplanes in the same place. Your runway. Hold short. Permission to cross, or to line up on, a runway. And in the air, altitudes and headings.', 'aim-4-3-18', 'aim-4-4-7')
    b2 = v.n('b2', 'The wind, or the weather? Those you do not need to repeat. Roger is enough.', 'pcg')
    v.sh('TEACH', 'What to read back', '3D: an airplane waiting at a runway while another one lands; the list of what to read back fills in',
         scene(cam((-152, 912, 8), (-66, 985, 1.5), 62), {'you': at(-120, 948, 0, k=1.3), 'p2': go((0, (420, 1000, 34), 270), (15, (60, 1000, 2), 270), (26, (-160, 1000, 0), 270), k=1.8)}, cards=[checks([1010, 110, 830], [ck(S('b1', 'Your runway'), 'Your runway'), ck(S('b1', 'Hold short'), 'Hold short'), ck(S('b1', 'Permission'), 'Cross, or line up'), ck(S('b1', 'altitudes'), 'Altitudes, headings'), ck(S('b2'), 'Wind, weather', ok=False, body='Roger is enough', vt=S('b2', 'Those'))], S('b1', 'Your runway', -.25), fs=50)], words=[word([S('b1', None, -.6), S('b1', 'Your runway', -.3)], 'What do you read back?', xy=[1420, 230], kind='big', fs=62)]), [b1, b2], sfx=TAXI)
    c1 = v.n('c1', 'Now, watch why this matters. This pilot heard something wrong.', gap=.3)
    g2 = v.call('g2', 'gnd', [('n', OTH + ','), ('v', 'taxi via Charlie,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18')
    o1 = v.call('o1', 'oth', [('v', 'Taxi via Charlie,'), ('h', 'cross runway two seven,'), ('n', OTH + '.')], hl=['h:hl'])
    g3 = v.call('g3', 'gnd', [('n', OTH + ','), ('no', 'negative.'), ('h', 'Hold short of runway two seven.')], 'pcg', hl=['no:hl', 'h:hg'])
    c2 = v.n('c2', 'The readback caught it. If that pilot had only said roger, they would have crossed in front of a landing airplane.', 'aim-4-3-18')
    v.sh('TEACH', 'The mistake that a readback catches', '3D: another Cessna on Charlie taxis toward runway 27 while an airplane is about to land on it; the wrong readback is corrected in time',
         scene(cam((-610, 850, 62), (-440, 1000, 2), 58), {'oth': go((0, (-470, 860, 0), 0), (22, (-470, 945, 0), 0, {}), k=2.2), 'p2': go((0, (900, 1000, 75), 270), (30, (-150, 1000, 8), 270), k=2.6)}, words=[word([S('o1', 'cross'), S('g3')], 'Wrong', 'oth', dy=-130, kind='big', color='no'), word([S('g3', 'negative'), S('c2')], 'Caught', 'oth', dy=-130, kind='big', color='ok')]), [c1, g2, o1, g3, c2], sfx=TAXI)
    d1 = v.n('d1', 'Your turn. Read this back.', gap=.3)
    g4 = v.call('g4', 'gnd', [('n', ME + ','), ('r', 'runway three six,'), ('v', 'taxi via Alpha.')], 'aim-4-3-18', wait=6.5)
    y2 = v.call('y2', 'you', [('r', 'Runway three six,'), ('v', 'taxi via Alpha,'), ('n', ME + '.')], 'aim-4-3-18')
    v.sh('TEACH', 'Your turn', '3D: your Cessna on the ramp; you hear an instruction, a ring runs down while you read it back out loud, then the right readback is heard',
         scene(NEAR2, {'you': YOU}, cards=[chat([830, 130, 1010], 640, fs=50), turn([480, 850, 960], E('g4', '$', .1), S('y2', None, -.1), text='Your turn: read it back')]), [d1, g4, y2], sfx=[*RAMPS, beep(E('g4', '$', .1))])
    e1 = v.n('e1', 'Always end with your name, so the controller knows who answered. Then keep listening: if you got it wrong, they will correct you. And if you are not sure, ask.', 'aim-4-4-7', 'cfr-91-123')
    v.sh('LIST', 'Remember', 'A board: say it back, add your name, listen for a correction', board('A good readback', [item(.4, 'The important parts', big='1'), item(S('e1', 'end with'), 'Your name, every time', big='2'), item(S('e1', 'Then keep'), 'Then listen: any correction?', big='3')], cols=3), [e1], demo='wboard')
    v.save()


def v5():
    v = RX(F + '/v5', 3, 5, 'Put it together', 'A whole conversation', music=4, poster=30.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You have all the pieces. Here is a whole conversation. Listen. Call. Listen. Read back.', gap=.6)
    o1 = v.call('o1', 'p1', [('x', 'Hold short of runway two seven, ' + SKY + '.')], 'aim-4-3-18')
    y1 = v.call('y1', 'you', [('to', 'Aviationary Ground,'), ('you', ME + ','), ('st', 'student pilot,'), ('pos', 'at the main ramp,'), ('want', 'ready to taxi.')], 'aim-4-2-3', 'aim-4-2-4', gap=1.0, hl=['st:hl'])
    g1 = v.call('g1', 'gnd', [('n', ME + ', Aviationary Ground,'), ('r', 'runway one eight, taxi via Alpha, hold short of runway two seven.')], 'aim-4-3-18')
    y2 = v.call('y2', 'you', [('r', 'Runway one eight, taxi via Alpha, hold short of runway two seven,'), ('n', ME + '.')], 'aim-4-3-18')
    ST = lambda n, s, a, b: word([a, b], f'{n}  {s}', xy=[420, 940], kind='big')
    v.sh('SCENE', 'Listen, call, listen, read back', '3D: your Cessna on the ramp and a whole conversation as bubbles: another pilot finishes, you call, the controller answers, you read it back; the step you are on is named',
         scene(NEAR2, {'you': YOU}, cards=[chat([860, 70, 1000], 920, fs=42)], words=[ST(1, 'Listen', S('o1'), S('y1')), ST(2, 'Call', S('y1'), S('g1')), ST(3, 'Listen', S('g1'), S('y2')), ST(4, 'Read back', S('y2'), '@end')]), [a1, o1, y1, g1, y2], sfx=RAMPS)
    b1 = v.n('b1', 'Did you hear two extra words? Student pilot. Say them the first time you call each controller. The FAA recommends it, and controllers give you extra help. There is nothing to be shy about.', 'aim-4-2-4')
    v.sh('TEACH', 'Say "student pilot"', '3D: from the controller\'s windows over the ramp; your airplane is named with the words student pilot',
         scene(DESK, {'you': at(*SPOT6, k=2.3), 'oth': at(-203, 255, 90, k=2.3)}, words=[word([S('b1', 'Student'), '@end'], 'Student pilot', 'you', dy=-120, kind='big hot'), big([S('b1', 'and controllers'), '@end'], 'You get extra help', y=130)]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'After that first call, everything gets shorter. They know who you are. You can leave out their name.', 'aim-4-2-3', gap=.4)
    y3 = v.call('y3', 'you', [('n', ME + ','), ('w', 'holding short of runway two seven.')], 'aim-4-2-3')
    g2 = v.call('g2', 'gnd', [('n', ME + ','), ('w', 'cross runway two seven at Alpha.')], 'aim-4-3-18')
    y4 = v.call('y4', 'you', [('w', 'Cross runway two seven at Alpha,'), ('n', ME + '.')], 'aim-4-3-18')
    v.sh('TEACH', 'Then it gets shorter', '3D: your Cessna waits at the hold line of runway 27; three short calls, and it is cleared to cross',
         scene(cam((-152, 912, 8), (-66, 985, 1.5), 62), {'you': go((0, (-120, 948, 0), 0), (E('y4', '$', -.6), (-120, 948.6, 0), 0), (E('y4', '$', 3), (-120, 953, 0), 0), k=1.3)}, cards=[chat([1000, 90, 880], 700, fs=46)]), [c1, y3, g2, y4], sfx=TAXI)
    d1 = v.n('d1', 'Three mistakes. One: holding the button while you think. Um, uh. Think first, then press.', 'aim-4-2-2')
    d2 = v.n('d2', 'Two: telling a story. Four short answers are enough.', 'aim-4-2-1')
    d3 = v.n('d3', 'Three: saying nothing. If somebody calls you, always answer. Even stand by is an answer.', 'aim-4-2-3', 'pcg')
    d4 = v.n('d4', 'And when a wrong word comes out, say correction, and then the right one. It happens to everybody.', 'pcg')
    v.sh('TEACH', 'Three mistakes', '3D: your Cessna on the ramp with three mistakes listed one by one', scene(NEAR2, {'you': YOU}, cards=[checks([860, 200, 980], [ck(S('d1', 'holding'), 'Thinking with the button down', ok=False), ck(S('d2', 'telling'), 'Telling a story', ok=False), ck(S('d3', 'saying'), 'Saying nothing', ok=False), ck(S('d4', 'say correction'), 'Wrong word? "Correction"', ok=True)], S('d1', 'holding', -.25), fs=54)], words=[word([S('d1', None, -.6), S('d1', 'holding', -.3)], 'Three mistakes', xy=[1350, 280], kind='big', fs=72)]), [d1, d2, d3, d4], sfx=RAMPS)
    e1 = v.n('e1', 'You can build any call now. Next: who are all these people, and which one do you call?')
    v.sh('LIST', 'Remember', 'A board: listen, call, listen, read back', board('Every conversation', [item(.3, 'Listen', big='1'), item(.9, 'Call', big='2'), item(1.5, 'Listen', big='3'), item(2.1, 'Read back', big='4')], cols=4), [e1], demo='wboard')
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
