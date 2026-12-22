"""Section 7 (Airports and Radio Communication) videos, part 1: how an airplane radio works (5 videos). Writes 01-radio/v1..v5/video.json.
For someone who has never heard an airplane radio. Facts: AIM 4-1-2, 4-1-9, 4-2-1 to 4-2-3, 4-3-14; Pilot/Controller Glossary; PHAK ch. 14."""
import sys
from rx import *
F = '01-radio'
K = 1.75   # the airplanes on the ramp are drawn larger than life
YOU = at(*SPOT6, k=K)
FUEL = at(-172, 470, 0, k=K)
PANEL = 'Radio panels differ from airplane to airplane. The panel in this video is a drawing of a common layout: learn the real one with your instructor and the airplane\'s manual.'
NEAR = cam((-160, 291, 5.6), (-236, 352, 6.5), 60)             # beside your airplane: the tower behind it
DESK = cam((-338, 452, 30), (-190, 300, 1), 40)            # the controller's view of the ramp
NEAR2 = cam((-158, 296, 5), (-222, 338, 5), 52)               # the same, with your airplane on the left and room beside it
GNDCALL = [('to', 'Aviationary Ground,'), ('you', ME + ','), ('pos', 'at the main ramp,'), ('want', 'ready to taxi.')]


def v1():
    v = RX(F + '/v1', 1, 1, 'Start here', 'What the radio is for', music=0, poster=21); S, E = v.S, v.E
    a1 = v.n('a1', 'You are in a Cessna. The engine is running, and you want to go to the runway. But other airplanes are moving here too, and nobody knows what you are about to do. So you press a button, and you talk.')
    y1 = v.call('y1', 'you', GNDCALL, 'aim-4-2-3', hear=['twr'])
    a2 = v.n('a2', 'That is a radio call. It sounds like a code. Soon, you will know every word of it.')
    v.sh('SCENE', 'Your first call', '3D: your Cessna on the ramp with its engine running, another airplane behind it, the tower in the distance. You call; rings go out from the airplane and reach the tower',
         scene(NEAR, {'you': YOU, 'oth': go((0, (-146, 366), 262), (15, (-262, 350), 262), k=K), 'p2': go((0, (-120, 640, 74), 262), (30, (-900, 540, 82), 262), k=2.4)},
               words=[word([S('a1', 'The engine'), S('a1', 'But other')], 'You', 'you', dy=-150, kind='big hot'), word([S('a1', 'But other'), S('y1')], 'Where is this one going?', 'oth', dy=-120, kind='big')]), [a1, y1, a2], sfx=RAMPS)
    b1 = v.n('b1', 'Who is listening? Here, it is a controller, up in the tower. Their job is to keep the airplanes moving safely, and in order.', 'aim-4-1-2')
    g1 = v.call('g1', 'gnd', [('cs', ME + ','), ('fr', 'Aviationary Ground,'), ('rwy', 'runway one eight,'), ('via', 'taxi via Alpha,'), ('hold', 'hold short of runway two seven.')], 'aim-4-3-18', hear=['you'], reach=1500, hl=['cs:hl', 'rwy:hb', 'via:hb', 'hold:hg'])
    b2 = v.n('b2', 'The controller says your airplane\'s name, where to go, and where to stop.', 'aim-4-3-18')
    v.sh('SCENE', 'The person on the other end', '3D: from the controller\'s windows, looking down at the ramp; the controller answers and the words light up',
         scene(DESK, {'you': at(*SPOT6, k=2.3), 'oth': at(-203, 255, 90, k=2.3)}, words=[word([S('b1', 'it is a controller'), S('g1')], 'You', 'you', dy=-120)], push=None), [b1, g1, b2], sfx=QUIET)
    c1 = v.n('c1', 'The other pilots hear you too. And you hear them.')
    o1 = v.call('o1', 'oth', [('to', 'Aviationary Ground,'), ('you', OTH + ','), ('pos', 'at the fuel island,'), ('want', 'ready to taxi.')], 'aim-4-2-3', hear=['you', 'twr'])
    c2 = v.n('c2', 'You did not see that airplane. You heard it. Listen for a minute, and you know where everyone is.', 'aim-4-2-2')
    v.sh('TEACH', 'You hear everyone', '3D: the ramp from above; another airplane at the fuel pumps calls, and both you and the tower hear it',
         scene(cam((-70, 205, 62), (-232, 420, 0), 55), {'you': at(*SPOT6, k=2.6), 'oth': at(-172, 500, 0, k=2.6)},
               words=[word([S('c1', 'The other'), S('o1')], 'You', 'you', dy=-120), word([S('c2'), '@end'], 'You heard it', 'oth', dy=-130, kind='big')], marks=[mk('ring', [S('c2', 'You heard it'), '@end'], p='oth', r=88)]), [c1, o1, c2], sfx=RAMPS)
    d1 = v.n('d1', 'Many airports have no tower. There, pilots just tell each other where they are.', 'aim-4-1-9')
    p1 = v.call('p1', 'p2', [('to', 'Cedar Flats traffic,'), ('you', LANE + ','), ('pos', 'left downwind, runway one five,'), ('n', 'Cedar Flats.')], 'aim-4-1-9', hear=['you'], at='p2')
    v.sh('TEACH', 'No tower? Pilots tell each other', '3D: Cedar Flats, a small airport with no tower; a pilot flying beside the runway says where they are, and you hear it on the ramp',
         scene(cam((-420, -560, 210), (120, 80, 70), 54), {'you': at(-120, -78, 60, k=4.5), 'p2': go((0, (470, 60, 215), 330), (16, (270, 407, 215), 330), k=7)}, ap='KXYW'), [d1, p1], sfx=CRUISE)
    e1 = v.n('e1', 'The FAA says the most important thing on the radio is understanding. You know what they want. They know what you want. If plain words work better, use plain words.', 'aim-4-2-1')
    f1 = v.n('f1', 'And always, fly the airplane first. Then know where you are. Then talk.', 'fly-first')
    v.sh('TEACH', 'What matters most', '3D: your Cessna in flight over farmland; two cards: understanding comes first on the radio, and flying comes before talking',
         scene(PROFILE, {'you': fly()}, cards=[card('terms', [150, 90, 1620], S('e1', 'understanding'), fs=50, items=[item(S('e1', 'understanding'), 'Understand each other', 'You know what they want. They know what you want.', num='', bt=S('e1', 'You know')), ])],
               words=[word([S('f1', 'fly the'), '@end'], '1  Fly', xy=[430, 940], kind='big hot'), word([S('f1', 'Then know'), '@end'], '2  Know where you are', xy=[960, 940], kind='big'), word([S('f1', 'Then talk'), '@end'], '3  Talk', xy=[1490, 940], kind='big')]), [e1, f1], sfx=CABIN)
    g = v.n('g', 'We will go in order: the radio, the language, building a call, and who you talk to. Then taxiing, flying, and what to do when something goes wrong.')
    v.sh('LIST', 'What is coming', 'A board of what the next videos teach, in order', board('In this section', [item(S('g', 'the radio'), 'The radio', big='1'), item(S('g', 'the language'), 'The language', big='2'), item(S('g', 'building'), 'Building a call', big='3'), item(S('g', 'who you'), 'Who you talk to', big='4'), item(S('g', 'taxiing'), 'Taxi and fly', big='5'), item(S('g', 'when something'), 'When something goes wrong', big='6')], cols=3), [g], demo='wboard')
    v.save()


def v2():
    v = RX(F + '/v2', 1, 2, 'Key idea', 'One person talks at a time', music=1, poster=41); S, E = v.S, v.E
    a1 = v.n('a1', 'On a phone, two people can talk at once. An airplane radio is different. You talk, or you listen. Never both.')
    a2 = v.n('a2', 'There is a button on the control wheel. Hold it down to talk. Let it go to listen.', 'aim-4-2-2')
    y0 = v.call('y0', 'you', [('to', 'Aviationary Ground,'), ('you', ME + '.')], 'aim-4-2-3', strip=False)
    a3 = v.n('a3', 'Now let go, and wait for the answer.', 'aim-4-2-2')
    v.sh('TEACH', 'Push to talk', 'The control wheel with its red button: pressed, it says talk and waves go out; let go, it says listen and waves come in',
         scene(seat(*SPOT6[:2], 0, 90, yaw=2, pitch=-14, hfov=78), {'oth': go((0, (-150, 420), 180), (18, (-150, 260), 180), k=1.2)}, dim=dim(.28), cards=[card('ptt', [150, 170, 1000], .2, press=[[S('a2', 'Hold it'), S('a2', 'Let it go')], [S('y0', None, -.15), E('y0')]])],
               words=[word([S('a1', 'You talk'), S('a2')], 'Talk', xy=[1430, 300], kind='big hot'), word([S('a1', 'or you listen'), S('a2')], 'or listen', xy=[1430, 440], kind='big blue'), word([S('a1', 'Never'), S('a2')], 'Never both', xy=[1430, 580], kind='big'),
                      word([S('a2', 'Hold it'), S('a2', 'Let it go')], 'Hold: talk', xy=[1430, 400], kind='big hot'), word([S('a2', 'Let it go'), S('y0')], 'Let go: listen', xy=[1430, 400], kind='big blue'), word([S('y0'), S('a3')], 'You are sending', xy=[1430, 400], kind='big hot'), word([S('a3'), '@end'], 'Listening', xy=[1430, 400], kind='big blue')]), [a1, a2, y0, a3], sfx=QUIET)
    b1 = v.n('b1', 'Now watch what happens when two pilots press at the same moment.', gap=.5)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, ' + ME + ', ready to taxi.')], wait=-4.9, gap=0)
    o1 = v.call('o1', 'oth', [('x', 'Aviationary Ground, ' + OTH + ', at the fuel island.')])
    b2 = v.n('b2', 'Nobody understood either one. Pilots call that blocked. Now both have to say it again.', 'pcg', 'aim-4-2-2')
    v.sh('TEACH', 'Two at once: blocked', 'Two rows of sound, one for each pilot; where they overlap, everything turns red and both calls are lost',
         flat('sky', cards=[card('turns', [110, 260, 1700], .2, w=1700, lh=280, l0=380, rows=[{'who': 'you'}, {'who': 'oth'}], **{'from': S('y1', None, -1.0), 'to': E('o1', '$', .4)}, bad=[[S('o1'), E('o1')]], badText='Blocked')], words=[big([S('b1'), S('b2')], 'Two pilots press together', y=150), big([S('b2'), '@end'], 'Both calls are lost', y=150, color='no')]), [b1, y1, o1, b2],
         sfx=[*QUIET, {'name': 'blocked', 'at': S('o1'), 'to': E('o1'), 'gain_db': -13, 'duck_db': 0}])
    c1 = v.n('c1', 'So listen before you press. And if you hear a question, wait for the answer too.', 'aim-4-2-2')
    g1 = v.call('g1', 'gnd', [('x', OTH + ', say your position.')], strip=False, hear=['you', 'oth'], gap=1.3, reach=1500)
    o2 = v.call('o2', 'oth', [('x', 'At the fuel island, ' + OTH + '.')], strip=False, hear=['you', 'twr'])
    c2 = v.n('c2', 'Now it is quiet. Now it is your turn.')
    v.sh('TEACH', 'Listen first', '3D: the ramp; the controller asks another pilot a question, there is a gap, the pilot answers; only then a green light for you',
         scene(cam((-118, 262, 34), (-215, 400, 2), 60), {'you': at(*SPOT6, k=2.2), 'oth': at(-172, 440, 0, k=2.6)},
               words=[big([S('g1', None, -.2), E('g1')], 'A question', y=930, color='green'), big([E('g1', '$', .15), S('o2', None, -.1)], 'Wait...', y=930, color='no'), big([S('o2'), E('o2')], 'The answer', y=930, color='teal'), big([S('c2'), '@end'], 'Your turn', y=930, color='ok')], marks=[mk('badge', [S('c2', 'your turn'), '@end'], p='you', dy=-110, ok=True)]), [c1, g1, o2, c2], sfx=RAMPS)
    d1 = v.n('d1', 'When you press, wait a moment before you speak. Speak too soon, and the first word is cut off.', 'aim-4-2-2')
    y2 = v.call('y2', 'you', [('x', '...Ground, ' + ME + ', ready to taxi.')], strip=False)
    d2 = v.n('d2', 'Which ground? Whose call? Press, take a small breath, then speak.', 'aim-4-2-2')
    y3 = v.call('y3', 'you', [('to', 'Aviationary Ground,'), ('x', ME + ', ready to taxi.')], 'aim-4-2-3', strip=False)
    v.sh('TEACH', 'Press, breathe, speak', '3D: your Cessna on the ramp, with the calls as bubbles beside it: the first try is missing its first word; the second is complete',
         scene(NEAR2, {'you': YOU}, cards=[card('chat', [840, 170, 1010], .2, fs=50, h=640)], words=[big([S('d1', 'wait a moment'), S('y2')], 'Press, wait a moment, then speak', y=960), big([S('y2'), S('d2')], 'Too soon: the first word is gone', y=960, color='no'), big([S('d2', 'Press'), '@end'], 'Press, breathe, speak', y=960, color='ok')]), [d1, y2, d2, y3], sfx=QUIET)
    e1 = v.n('e1', 'One more danger: the button can stick down. Then your radio sends all the time, and nobody else can talk. It is called a stuck mike. If the radio goes strangely quiet, check your button.', 'aim-4-2-2')
    v.sh('TEACH', 'A stuck button', '3D: your airplane on the ramp sends out red rings without stopping; the tower and the other airplane cannot use the frequency',
         scene(NEAR, {'you': YOU, 'oth': at(-172, 368, 180, k=K)}, marks=[mk('badge', [S('e1', 'nobody else'), '@end'], p='twr', dy=-60, ok=False, r=44), mk('badge', [S('e1', 'nobody else'), '@end'], p='oth', dy=-90, ok=False, r=44)],
               words=[big([S('e1', 'It is called'), S('e1', 'If the radio')], 'Stuck mike', y=930, kind='big'), big([S('e1', 'If the radio'), '@end'], 'Strangely quiet? Check your button', y=930, kind='big')], talk=[{'id': 'stuck', 'who': 'you', 't0': S('e1', 'Then your'), 't1': '@end', 'parts': [], 'strip': False, 'color': '#C62A1F'}]), [e1], sfx=RAMPS)
    f1 = v.n('f1', 'So, every time: listen. Press. Breathe. Speak. Let go.', 'aim-4-2-2')
    v.sh('LIST', 'Every time', 'A board of the five steps of a call', board('Every call, every time', [item(S('f1', q), n, big=str(i + 1)) for i, (q, n) in enumerate([('listen', 'Listen'), ('Press', 'Press'), ('Breathe', 'Breathe'), ('Speak', 'Speak'), ('Let go', 'Let go')])], cols=5), [f1], demo='wboard')
    v.save()


GL, TL = lane('Ground', '121.7', 'green'), lane('Tower', '118.3', 'blue')


def v3():
    v = RX(F + '/v3', 1, 3, 'How it works', 'Frequencies: who hears you', music=2, poster=33); S, E = v.S, v.E
    r0 = [{'t': 0, 'com1': {'act': '121.70', 'sby': ''}, 'com2': {'act': '', 'sby': ''}}]
    z1 = v.n('z1', 'These are the radios in the Cessna. Each one is set to a number. The number is called a frequency. Think of it as a channel. Change the number, and you change the channel.', 'pcg')
    v.sh('SCENE', 'The number on the radio', '3D from the seat: the radios in the panel, close up, with their orange numbers; the first radio is circled',
         scene(seat(*SPOT6[:2], 0, 90, yaw=27, pitch=-29, hfov=30), radioAt=r0, cabin=4.5, words=[big([S('z1', 'frequency'), '@end'], 'Frequency', y=130, x=560)], marks=[mk('ring', [S('z1', 'set to a number'), '@end'], p={'xy': [930, 600]}, r=310, ry=92)]), [z1], sfx=CABIN)
    a1 = v.n('a1', 'Everyone on the same number hears everyone else. Here are two: one for Ground, and one for Tower. You are on Ground right now. So is this pilot.', 'pcg')
    o1 = v.call('o1', 'oth', [('x', 'Aviationary Ground, ' + OTH + ', at the fuel island, ready to taxi.')], lane=0)
    b1 = v.n('b1', 'You heard that. The people on Tower heard nothing. Now, change your number to Tower.')
    p1 = v.call('p1', 'p2', [('x', 'Aviationary Tower, ' + LANE + ', left downwind, runway one eight.')], lane=1)
    b2 = v.n('b2', 'New number, new conversation. And you no longer hear Ground, even though they are still talking.')
    v.sh('TEACH', 'Same number, same conversation', 'Two bands, one for each frequency, with everyone on them as name tags; a call fills only its own band. You move from the Ground band to the Tower band and hear different people',
         flat('sky', cards=[lanes([80, 150, 1760], [{**GL, 'ft': 99}, {**TL, 'ft': 99}], [tok('gnd', 0, .06, 'Controller'), tok('you', 0, .44), tok('oth', 0, .84), tok('twr', 1, .06, 'Controller'), tok('p2', 1, .84, 'Skylane 93KE')], h=700, lh=318, moves=[{'t': S('b1', 'change'), 'id': 'you', 'lane': 1}])],
              words=[big([S('a1', 'Everyone on'), S('o1')], 'Same number: everyone hears everyone', y=950), big([S('b1', 'The people'), S('b1', 'Now, change')], 'Tower heard nothing', y=950), big([S('b2'), '@end'], 'New number, new conversation', y=950)]), [a1, o1, b1, p1, b2], sfx=QUIET)
    c1 = v.n('c1', 'Why split them up? Because only one person can talk at a time. So Ground takes the airplanes that are taxiing. Tower takes the runways, and the airplanes flying nearby.', 'aim-4-3-14')
    v.sh('TEACH', 'Why there are two', '3D: the airport from above; the ramp and taxiways light up green for Ground, then the runways and the air around light up blue for Tower',
         scene(cam((-800, -330, 430), (-60, 640, 0), 54), {'you': go((0, (-120, 330), 0), (18, (-120, 560), 0), k=5.5), 'p2': go((0, (330, 120, 150), 0), (18, (330, 900, 150), 0), k=5.5)},
               marks=[mk('path', [S('c1', 'Ground takes'), '@end'], path=[[-150, 380, 0], [-120, 380, 0], [-120, 1540, 0]], straight=True, color='green', w=14, dur=1.2), mk('path', [S('c1', 'Ground takes'), '@end'], path=[[-120, 380, 0], [-120, 0, 0]], straight=True, color='green', w=14, dur=.8), mk('path', [S('c1', 'Tower takes'), '@end'], path=[[0, 0, 0], [0, 1524, 0]], straight=True, color='blue', w=20, dur=.8), mk('path', [S('c1', 'Tower takes'), '@end'], path=[[-560, 1000, 0], [400, 1000, 0]], straight=True, color='blue', w=18, dur=.8)],
               words=[word([S('c1', 'Ground takes'), '@end'], 'Ground', [-250, 300, 0], dy=-130, color='green', kind='big'), word([S('c1', 'Tower takes'), '@end'], 'Tower', 'p2', dy=-110, color='blue', kind='big')]), [c1], sfx=CRUISE)
    d1 = v.n('d1', 'You say a frequency one digit at a time, with the word point. This is Ground.', 'aim-4-2-8', gap=.3)
    d2 = v.call('d2', 'gnd', [('x', 'One two one point seven.')], 'aim-4-2-8', strip=False)
    d3 = v.n('d3', 'And this is Tower.', gap=.3)
    d4 = v.call('d4', 'twr', [('x', 'One one eight point three.')], 'aim-4-2-8', strip=False)
    v.sh('TEACH', 'How to say the number', 'The Ground and Tower frequencies in big digits, each one lighting up as it is said',
         flat('warm', words=[big([S('d1', 'one digit'), '@end'], 'One digit at a time', y=170)],
               cards=[digits([100, 330, 1720], [{'t': S('d1', 'This is'), 'items': digits_of(v, 'd2', '121.7', ['One', 'two', 'one', 'point', 'seven']), 'label': 'Ground'}, {'t': S('d3'), 'items': digits_of(v, 'd4', '118.3', ['One', 'one', 'eight', 'point', 'three']), 'label': 'Tower'}], fs=140)]), [d1, d2, d3, d4], sfx=QUIET)
    e1 = v.n('e1', 'These radio waves travel in a straight line. A hill can block them. So can the curve of the earth. Down low and far away, you may hear nobody.', 'aim-4-2-2')
    e2 = v.n('e2', 'Climb, and the line is clear. The higher you are, the farther away you can talk and hear.', 'aim-4-2-2')
    v.sh('TEACH', 'A straight line', 'A drawing from the side: the tower\'s antenna, a hill, and your airplane behind it. Down low the radio line hits the hill; as you climb, it clears',
         flat('sky', cards=[sight(alt=[[0, 0], [S('e2'), 1, 2.4]], on=[S('e1', 'travel'), '@end'])], words=[big([S('e1', 'A hill'), S('e2')], 'Blocked', y=140, x=700, color='no'), big([S('e2', 'The higher'), '@end'], 'Higher reaches farther', y=140, x=700, color='ok')]), [e1, e2], sfx=CRUISE)
    f1 = v.n('f1', 'So if you call and hear nobody, ask: is the number right? Is the volume up? Am I too low, or too far away?', 'aim-4-2-2')
    v.sh('TEACH', 'You hear nobody?', '3D: your Cessna on the ramp; three checks appear beside it',
         scene(NEAR2, {'you': YOU}, cards=[card('terms', [980, 330, 840], S('f1', 'is the number'), fs=56, items=[item(S('f1', 'is the number'), 'Right number?'), item(S('f1', 'Is the volume'), 'Volume up?'), item(S('f1', 'Am I too'), 'Too low, too far?')])], talk=[{'id': 'q', 'who': 'you', 't0': S('f1', 'if you call'), 't1': S('f1', 'ask'), 'parts': [], 'strip': False}]), [f1], sfx=RAMPS)
    v.save()


def v4():
    v = RX(F + '/v4', 1, 4, 'Watch it done', 'The radio, knob by knob', music=3, poster=55, verify=[PANEL]); S, E = v.S, v.E
    st = {'com1': {'act': '121.70', 'sby': ''}, 'com2': {'act': '', 'sby': ''}, 'mic': 1, 'rx': [1]}
    a1 = v.n('a1', 'Here are the radios, in the middle of the Cessna\'s panel. Yours may look different, but almost all of them work the same way.')
    v.sh('SCENE', 'In the cockpit', '3D from the seat: the view moves from the runway ahead down to the radios in the panel',
         scene(seat(-120, 700, 0, 0, yaw=0, pitch=-5, hfov=74), cams=[{'t0': 1.4, 't1': 4.4, **RADIOS}], radioAt=[{'t': 0, 'com1': {'act': '', 'sby': ''}, 'com2': {'act': '', 'sby': ''}}], ss=1, cabin=4.5, marks=[mk('ring', [S('a1', 'in the middle', 1.2), '@end'], p={'xy': [960, 640]}, r=330, ry=430)]), [a1], sfx=CABIN)
    b1 = v.n('b1', 'Look at one radio. It shows two numbers. The big one is active: that is the frequency you are using now. This is Ground. The other one is standby. It waits, and does nothing yet.', 'acs-iii-a')
    c1 = v.n('c1', 'You are on Ground, and you want Tower. Turn this knob until standby shows one one eight point three. You are still on Ground.', 'acs-iii-a')
    c2 = v.n('c2', 'Then press swap. The two numbers trade places. Now you are on Tower. Ground waits in standby, in case you need it again.', 'acs-iii-a')
    p1 = v.call('p1', 'twr', [('x', LANE + ', runway one eight, cleared to land.')], strip=False)
    v.sh('TEACH', 'Active and standby', 'One radio, drawn large: the active and standby windows, the tuning knob turning, the swap button pressed and the numbers trading places',
         flat('sky', cards=[com([90, 220, 1740], radios=1, audio=False, st=st, keys=[{'t': S('b1', 'This is Ground'), 'set': {'com1': {'act': '121.70'}}}, {'t': E('c1', 'three'), 'set': {'com1': {'sby': '118.30'}}, 'press': 'tune1'}, {'t': S('c2', 'swap'), 'flip': 1}],
                                    hot=[{'t': [S('b1', 'The big'), S('b1', 'The other')], 'k': 'act1'}, {'t': [S('b1', 'The other'), S('c1')], 'k': 'sby1'}, {'t': [S('c1', 'Turn this'), S('c1', 'You are still')], 'k': 'tune1'}, {'t': [S('c1', 'You are still'), S('c2')], 'k': 'act1'}, {'t': [S('c2', 'swap'), S('c2', 'The two')], 'k': 'flip1'}, {'t': [S('c2', 'Now you'), S('c2', 'Ground waits')], 'k': 'act1'}, {'t': [S('c2', 'Ground waits'), S('p1')], 'k': 'sby1'}])],
              words=[big([S('b1', 'The big'), S('b1', 'The other')], 'Active: in use now', y=880), big([S('b1', 'The other'), S('c1')], 'Standby: waiting', y=880), big([S('c1', 'Turn this'), S('c1', 'You are still')], 'Dial it into standby', y=880), big([S('c1', 'You are still'), S('c2')], 'Still on Ground', y=880, color='green'), big([S('c2', 'swap'), S('c2', 'Now you')], 'Swap', y=880), big([S('c2', 'Now you'), S('c2', 'Ground waits')], 'You are on Tower', y=880, color='blue'), big([S('c2', 'Ground waits'), S('p1')], 'Ground waits', y=880, color='green'), big([S('p1'), '@end'], 'You hear Tower', y=880, color='blue')]), [b1, c1, c2, p1], sfx=[*QUIET, {'name': 'click', 'at': S('c2', 'swap'), 'gain_db': -14}])
    d1 = v.n('d1', 'Most trainers have two radios. The buttons marked microphone choose which one you talk on. The listen buttons choose which ones you hear. You can hear both at once.')
    d2 = v.n('d2', 'Here is the classic mistake: Tower is in the second radio, but the microphone is on the first. You are talking to the wrong people.')
    v.sh('TEACH', 'Two radios', 'Both radios and the audio panel under them: the microphone buttons, then the listen buttons, then the mistake, marked in red',
         flat('sky', cards=[com([280, 60, 1360], st={'com1': {'act': '121.70', 'sby': ''}, 'com2': {'act': '118.30', 'sby': ''}, 'mic': 1, 'rx': [1]}, keys=[{'t': S('d1', 'You can hear both'), 'set': {'rx': [1, 2]}}], tx=[[S('d2', 'You are talking'), '@end']],
                                    hot=[{'t': [S('d1', 'two radios'), S('d1', 'The buttons')], 'k': 'com1'}, {'t': [S('d1', 'two radios'), S('d1', 'The buttons')], 'k': 'com2'}, {'t': [S('d1', 'The buttons'), S('d1', 'The listen')], 'k': 'mic'}, {'t': [S('d1', 'The listen'), S('d2')], 'k': 'rx'}, {'t': [S('d2', 'Tower is'), '@end'], 'k': 'act2'}, {'t': [S('d2', 'but the'), '@end'], 'k': 'mic1'}])],
              words=[big([S('d1', 'The buttons'), S('d1', 'The listen')], 'MIC: which radio you talk on', y=980), big([S('d1', 'The listen'), S('d2')], 'LISTEN: which ones you hear', y=980), big([S('d2', 'You are talking'), '@end'], 'Wrong radio, wrong people', y=980, color='no')]), [d1, d2], sfx=QUIET)
    e1 = v.n('e1', 'Your turn. You are on Tower. You want the airport\'s weather recording, on one two five point six five. What do you do?', wait=4.2)
    e2 = v.n('e2', 'Dial it into standby. Then swap.', 'acs-iii-a')
    r1 = v.call('r1', 'atis', [('x', 'Aviationary Field information Kilo. One six five three Zulu.')], 'aim-4-1-13', strip=False)
    v.sh('TEACH', 'Your turn', 'One radio on the Tower frequency and a ring that runs down while you think; then the answer: standby, swap, and the recording is heard',
         flat('warm', cards=[com([230, 150, 1460], radios=1, audio=False, st={'com1': {'act': '118.30', 'sby': ''}}, keys=[{'t': S('e2', 'standby'), 'set': {'com1': {'sby': '125.65'}}, 'press': 'tune1'}, {'t': S('e2', 'swap'), 'flip': 1}], hot=[{'t': [S('e2', 'Dial'), S('e2', 'Then')], 'k': 'tune1'}, {'t': [S('e2', 'swap'), S('r1')], 'k': 'flip1'}, {'t': [S('r1'), '@end'], 'k': 'act1'}]),
                             turn([480, 640, 960], E('e1', '$', .1), S('e2'), text='What do you do?')], words=[big([S('r1'), '@end'], 'The weather recording', y=760)]), [e1, e2, r1], sfx=[*QUIET, beep(E('e1', '$', .1)), {'name': 'click', 'at': S('e2', 'swap'), 'gain_db': -14}])
    f1 = v.n('f1', 'Last, the volume. Turn it up until voices are clear, before you need them.', 'aim-4-2-2')
    f2 = v.n('f2', 'So: active is where you are. Standby is where you go next. Swap takes you there.')
    v.sh('TEACH', 'Volume, and the short version', 'One radio, drawn large: the volume knob turns up; then active, standby and swap light up one more time',
         flat('sky', cards=[com([90, 220, 1740], radios=1, audio=False, st={'com1': {'act': '118.30', 'sby': '121.70'}, 'vol1': .25}, keys=[{'t': S('f1', 'Turn it up'), 'set': {'vol1': .55}}, {'t': S('f1', 'until'), 'set': {'vol1': .8}}, {'t': S('f2', 'Swap', .5), 'flip': 1}], hot=[{'t': [S('f1', 'volume'), S('f2')], 'k': 'vol1'}, {'t': [S('f2', 'active'), S('f2', 'Standby')], 'k': 'act1'}, {'t': [S('f2', 'Standby'), S('f2', 'Swap')], 'k': 'sby1'}, {'t': [S('f2', 'Swap'), '@end'], 'k': 'flip1'}])],
              words=[big([S('f1', 'volume'), S('f2')], 'Volume up, before you need it', y=880), big([S('f2', 'active'), S('f2', 'Standby')], 'Active: where you are', y=880), big([S('f2', 'Standby'), S('f2', 'Swap')], 'Standby: where you go next', y=880), big([S('f2', 'Swap'), '@end'], 'Swap: takes you there', y=880)]), [f1, f2], sfx=[*QUIET, {'name': 'click', 'at': S('f2', 'Swap', .5), 'gain_db': -14}])
    v.save()


def v5():
    v = RX(F + '/v5', 1, 5, 'Habits and mistakes', 'How to sound clear', music=4, poster=105, verify=['"Loud and clear" is common wording. It is not in the FAA Pilot/Controller Glossary, which has the question "How do you hear me?".']); S, E = v.S, v.E
    a1 = v.n('a1', 'You know how the radio works. Now, five habits from the FAA\'s manual that make you easy to understand.')
    b1 = v.n('b1', 'One: listen first. Someone else may be talking, or may be about to answer.', 'aim-4-2-2')
    b2 = v.n('b2', 'Two: think before you press. Know the whole sentence. If it is long, write it down first, and read it out.', 'aim-4-2-2')
    v.sh('TEACH', 'Listen, then think', '3D from the seat on the ramp; a kneeboard note with the call written on it appears before you talk',
         scene(seat(*SPOT6[:2], 0, 90, yaw=0, pitch=-5, hfov=74), {'oth': go((0, (-150, 420), 180), (22, (-150, 260), 180), k=1.2)}, words=[big([S('b1', 'listen'), S('b2')], '1  Listen first', y=140), big([S('b2', 'think'), '@end'], '2  Think first', y=140)],
               cards=[card('sheet', [430, 260, 1060], S('b2', 'Know the'), fs=56, title='Written down', rows=[{'s': 'Aviationary Ground'}, {'s': 'Cessna 172AV'}, {'s': 'main ramp'}, {'s': 'ready to taxi'}])]), [a1, b1, b2], sfx=CABIN)
    c1 = v.n('c1', 'Three: keep the microphone very close to your lips. Too far away sounds like this.', 'aim-4-2-2', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Aviationary Ground, ' + ME + '.')], sound='far', strip=False, gap=.4)
    c2 = v.n('c2', 'Close to your lips sounds like this.', gap=.3)
    y2 = v.call('y2', 'you', [('x', 'Aviationary Ground, ' + ME + '.')], strip=False)
    v.sh('TEACH', 'The microphone', 'The same call twice, with its sound drawn as bars: small and lost in noise with the microphone too far away, tall and clean with it close',
         flat('sky', cards=[card('turns', [110, 270, 1700], .2, w=1700, lh=280, l0=340, rows=[{'who': 'you', 'name': 'Too far', 'ids': ['y1']}, {'who': 'you', 'name': 'Close', 'ids': ['y2']}], **{'from': S('y1', None, -1), 'to': E('y2', '$', .6)})], words=[big([S('c1', 'Three'), '@end'], '3  Microphone close to your lips', y=150)]), [c1, y1, c2, y2], sfx=QUIET)
    d1 = v.n('d1', 'Four: use a normal voice, the way you talk to a friend. New pilots often rush, like this.', 'aim-4-2-2', gap=.3)
    y3 = v.call('y3', 'you', [('x', 'Aviationary Ground, ' + ME + ', at the main ramp, ready to taxi.')], speed=1.55, gap=.5)
    d2 = v.n('d2', 'Nobody can write that down. Now, the same words at a normal speed.', gap=.3)
    y4 = v.call('y4', 'you', [('x', 'Aviationary Ground, ' + ME + ', at the main ramp, ready to taxi.')], speed=.88, hear=['twr'])
    v.sh('TEACH', 'A normal voice', '3D: your Cessna on the ramp calls twice, first much too fast, then at a normal speed; the tower hears the second one',
         scene(NEAR, {'you': YOU, 'oth': go((0, (-176, 420), 180), (24, (-176, 352), 180), k=K)}, words=[big([S('d1', 'Four'), S('y3')], '4  A normal voice', y=140), big([S('y3'), S('d2')], 'Too fast', y=140, color='no'), big([S('y4'), '@end'], 'Normal', y=140, color='ok')]), [d1, y3, d2, y4], sfx=RAMPS)
    e1 = v.n('e1', 'Five: after you call, wait a few seconds. The controller may be writing, or talking on another frequency. Calling again right away only blocks the answer. So give them time, and listen.', 'aim-4-2-2')
    v.sh('TEACH', 'Then wait', '3D: inside the controller\'s view from the tower; the controller is busy with another airplane, then turns to you',
         scene(DESK, {'you': at(*SPOT6, k=2.3), 'oth': go((0, (-172, 205), 0), (15, (-172, 290), 0), k=2.3)}, words=[big([S('e1', 'wait'), '@end'], '5  Wait a few seconds', y=140), word([S('e1', 'The controller'), '@end'], 'The controller may be busy', 'oth', dy=-110)]), [e1], sfx=QUIET)
    f1 = v.n('f1', 'Not sure that your radio works? Then ask the controller how well they hear you.', gap=.3)
    y5 = v.call('y5', 'you', [('x', 'Aviationary Ground, ' + ME + ', how do you hear me?')], 'pcg')
    g1 = v.call('g1', 'gnd', [('x', ME + ', loud and clear.')])
    v.sh('TEACH', 'Asking if it works', '3D: your Cessna on the ramp with the conversation as bubbles beside it: you ask how they hear you, and Ground answers', scene(NEAR2, {'you': YOU}, cards=[card('chat', [840, 150, 1010], .2, fs=50, h=740)], words=[big([.3, S('y5')], 'Is my radio working?', y=960)]), [f1, y5, g1], sfx=QUIET)
    h1 = v.n('h1', 'Listen. Think. Microphone close. Normal voice. Then wait. Next: the language pilots speak, starting with the alphabet.', 'aim-4-2-2')
    v.sh('LIST', 'Five habits', 'A board of the five habits', board('Five habits', [item(S('h1', q), n, big=str(i + 1)) for i, (q, n) in enumerate([('Listen', 'Listen'), ('Think', 'Think'), ('Microphone', 'Microphone close'), ('Normal', 'Normal voice'), ('Then wait', 'Wait')])], cols=3), [h1], demo='wboard')
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
