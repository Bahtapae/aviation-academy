"""Section 7 (Airports and Radio Communication) videos, part 2: the language (5 videos). Writes 02-language/v1..v5/video.json.
Facts: AIM 4-2-1, 4-2-4, 4-2-7 to 4-2-12; the Pilot/Controller Glossary."""
import sys
from rx import *
F = '02-language'
K = 1.75
YOU = at(*SPOT6, k=K)
NEAR2 = cam((-158, 296, 5), (-222, 338, 5), 52)               # your airplane on the left, room beside it on the right
TAIL = cam((-211.5, 306.5, 2.6), (-206.4, 315, 2.0), 50)        # close to the tail with its number
PROFILE = cam((-330, -2600, 440), (-170, -2380, 425), 58)      # an airplane crossing in front of you over farmland, seen from the side
ABC = [('A', 'Alfa', 'also written Alpha'), ('B', 'Bravo'), ('C', 'Charlie'), ('D', 'Delta'), ('E', 'Echo'), ('F', 'Foxtrot'), ('G', 'Golf'), ('H', 'Hotel'), ('I', 'India'), ('J', 'Juliett'), ('K', 'Kilo'), ('L', 'Lima', 'LEE-mah'), ('M', 'Mike'),
       ('N', 'November'), ('O', 'Oscar'), ('P', 'Papa', 'pah-PAH'), ('Q', 'Quebec', 'keh-BECK'), ('R', 'Romeo'), ('S', 'Sierra'), ('T', 'Tango'), ('U', 'Uniform'), ('V', 'Victor'), ('W', 'Whiskey'), ('X', 'Xray'), ('Y', 'Yankee'), ('Z', 'Zulu')]
SAY = {'Papa': '{Papa|pah-pah}', 'Quebec': '{Quebec|kebb-eck}', 'Xray': '{Xray|X-ray}', 'Juliett': '{Juliett|Juliet}', 'Alfa': '{Alfa|Alpha}'}


def spoken_list(L): return ' '.join(f'{SAY.get(q[1], q[1])}.' for q in L)


def tiles(v, id, L): return [{'l': q[0], 'w': q[1], 't': v.S(id, SAY.get(q[1], q[1])), **({'s': q[2]} if len(q) > 2 else {})} for q in L]


PLATE = lambda q: '<rect x="380" y="180" width="1160" height="480" rx="46" fill="#fff" stroke="#14181B" stroke-width="14"/><path d="M394 226Q394 194 426 194H1494Q1526 194 1526 226V262H394Z" fill="#7EC3EA"/><path d="M394 600C560 520 640 610 800 548S1080 600 1240 540S1440 590 1526 560V614Q1526 646 1494 646H426Q394 646 394 614Z" fill="#8FC08A"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="15" fill="#5D6A73"/>' for x in (560, 1360) for y in (228, 616)) + ''.join(f'<text x="{x}" y="520" text-anchor="middle" style="font:850 290px Archivo;fill:#14181B">{c}</text>' for c, x in zip(q, (560, 960, 1360)))   # a license plate, letters only


def v1():
    v = RX(F + '/v1', 2, 1, 'Key terms', 'The alphabet pilots use', music=0, poster=45); S, E = v.S, v.E
    a1 = v.n('a1', 'Letters are hard to hear on a radio. Listen to this.', gap=.3)
    g1 = v.call('g1', 'gnd', [('x', 'Taxi via {B|bee}.')], strip=False)
    a2 = v.n('a2', 'Was that B? Or D? Or P? They all sound alike. So pilots say a word for each letter, and pilots all over the world {use|yooz} the same list.', 'aim-4-2-7', gap=.3)
    g2 = v.call('g2', 'gnd', [('x', 'Taxi via Bravo.')], 'aim-4-2-7', strip=False)
    a3 = v.n('a3', 'Now there is no doubt.')
    v.sh('SCENE', 'Why letters need words', '3D: your Cessna on the ramp; the controller names a taxiway with one letter, which could be B, D or P; then with a word, which could not be anything else',
         scene(NEAR2, {'you': YOU}, cards=[card('chat', [900, 150, 930], .2, fs=58, h=560)],
               words=[word([S('a2', 'B?'), S('g2')], 'B?', xy=[1120, 900], kind='big'), word([S('a2', 'D?'), S('g2')], 'D?', xy=[1330, 900], kind='big'), word([S('a2', 'P?'), S('g2')], 'P?', xy=[1540, 900], kind='big'), word([S('a3'), '@end'], 'Bravo is B', xy=[1330, 900], kind='big', color='ok')]), [a1, g1, a2, g2, a3], sfx=RAMPS)
    A, B, C = ABC[:9], ABC[9:18], ABC[18:]
    b0 = v.n('b0', 'Here is the whole list. Say each word out loud after me.', 'aim-4-2-7')
    b1 = v.n('b1', spoken_list(A), 'aim-4-2-7', gap=.8); b2 = v.n('b2', spoken_list(B), 'aim-4-2-7', gap=.8); b3 = v.n('b3', spoken_list(C), 'aim-4-2-7')
    T = tiles(v, 'b1', A) + tiles(v, 'b2', B) + tiles(v, 'b3', C)
    v.sh('TEACH', 'A to Z', 'All 26 letters as tiles; each one appears, with its word, as it is said',
         flat('sky', words=[intro(S('b1', None, -.2), 'The alphabet of pilots')], cards=[card('alpha', [70, 90, 1780], .1, fs=39, cols=7, items=T)]), [b0, b1, b2, b3], sfx=QUIET)
    c1 = v.n('c1', 'Two of them surprise people. The P word is said {pah-PAH|pah-pah}. The Q word is said {keh-BECK|kebb-eck}.', 'aim-4-2-7')
    c2 = v.n('c2', 'Your turn. What is this letter?', wait=2.0); c3 = v.n('c3', 'Kilo. And this one?', wait=2.0); c4 = v.n('c4', 'Victor. One more.', wait=2.2); c5 = v.n('c5', 'Whiskey. Now the other way. Which letter is Sierra?', wait=2.0); c6 = v.n('c6', 'S. And which letter is Yankee?', wait=2.0); c7 = v.n('c7', 'Y. Very good.')
    Q = lambda l, w, a, b, t: card('alpha', [660, 250, 600], a, b, fs=150, cols=1, all=1, cover=1, still=True, items=[{'l': l, 'w': w, 't': t}])
    R = lambda l, w, a, b: card('alpha', [660, 250, 600], a, b, fs=150, cols=1, all=1, still=True, items=[{'l': l, 'w': w, 't': a}])
    v.sh('TEACH', 'Your turn', 'Letters to say and words to turn back into letters, one at a time, each with a pause to answer out loud before the answer appears',
         flat('warm', words=[intro(S('c1', 'The P', -.1), 'Two surprises'), word([S('c5', 'Now', .15), S('c5', 'Which', .05)], 'Now the other way', xy=[960, 540], kind='big', fs=92)], cards=[card('alpha', [420, 280, 1080], S('c1', 'The P'), S('c2'), fs=100, cols=2, items=[{'l': 'P', 'w': 'Papa', 's': 'pah-PAH', 't': S('c1', 'The P')}, {'l': 'Q', 'w': 'Quebec', 's': 'keh-BECK', 't': S('c1', 'The Q')}]),
                             Q('K', 'Kilo', S('c2'), S('c3', 'And', .1), S('c3')), Q('V', 'Victor', S('c3', 'And', .1), S('c4', 'One', .1), S('c4')), Q('W', 'Whiskey', S('c4', 'One', .1), S('c5', 'Now', .1), S('c5')),
                             R('?', 'Sierra', S('c5', 'Which', .1), S('c6')), R('S', 'Sierra', S('c6'), S('c6', 'And', .1)), R('?', 'Yankee', S('c6', 'And', .3), S('c7')), R('Y', 'Yankee', S('c7'), '@end')]), [c1, c2, c3, c4, c5, c6, c7],
         sfx=[*QUIET, beep(E('c2', '$', .05)), beep(E('c3', '$', .05)), beep(E('c4', '$', .05)), beep(E('c5', '$', .05)), beep(E('c6', '$', .05))])
    d1 = v.n('d1', 'You will use it every time you fly, because your airplane\'s name ends in letters. This one is A V. On the radio: Alpha Victor.', 'aim-4-2-4', 'aim-4-2-7')
    d2 = v.n('d2', 'Taxiways have letters too. This one is A. So it is called Alpha.', 'aim-4-2-7')
    v.sh('TEACH', 'Where you will use it', '3D: the tail of your Cessna with its number, close up; then the view turns to a taxiway sign with the letter A',
         scene(TAIL, {'you': at(*SPOT6, k=1)}, words=[word([S('d1', 'On the radio'), '@end'], 'Alpha Victor', xy=[1330, 880], kind='big hot')], marks=[mk('ring', [S('d1', 'A V'), '@end'], p={'xy': [752, 585]}, r=54, ry=42)]), [d1], sfx=RAMPS)
    v.sh('TEACH', 'Taxiway letters', '3D: a taxiway sign with a yellow A on black, beside the taxiway',
         scene(cam((-128.6, 601.5, 1.9), (-134.6, 612, 1.0), 34), {}, words=[word([S('d2', 'So it is'), '@end'], 'Taxiway Alpha', xy=[960, 900], kind='big')]), [d2], sfx=TAXI)
    e1 = v.n('e1', 'How do you learn them all? Read the license plates of cars out loud. This one: Papa, Golf, Sierra.', gap=.5); e2 = v.n('e2', 'And this one?', wait=3.4); e3 = v.n('e3', 'Juliett, Kilo, Tango. A few every day, and soon you will not even think about it.', 'aim-4-2-7')
    v.sh('LIST', 'Practice on the road', 'A license plate with P G S, read as Papa, Golf, Sierra; then one with J K T to read out loud, and after a pause Juliett, Kilo, Tango',
         flat('warm', marks=[html([S('e1', 'Read the'), S('e2')], PLATE('PGS')), html([S('e2'), '@end'], PLATE('JKT'))], words=[intro(S('e1', 'Read the', -.1), 'How do you learn them?')] + [word([S('e1', w_), S('e2')], w_, xy=[x, 800], kind='big', fs=72) for w_, x in (('Papa', 560), ('Golf', 960), ('Sierra', 1360))] + [word([S('e3', w_), '@end'], w_, xy=[x, 800], kind='big hot', fs=72) for w_, x in (('Juliett', 560), ('Kilo', 960), ('Tango', 1360))],
              cards=[turn([600, 740, 720], E('e2', '$', .1), S('e3', None, -.1), text='Read it out loud')]), [e1, e2, e3], sfx=[*QUIET, beep(E('e2', '$', .1))])
    v.save()


def dg(v, id, seq, words_, label=None, t=None, **kw): return {'t': t or v.S(id), 'items': digits_of(v, id, seq, words_), **({'label': label} if label else {}), **kw}


def v2():
    v = RX(F + '/v2', 2, 2, 'Key terms', 'Numbers, one digit at a time', music=1, poster=101, verify=['The AIM table gives the sounds TREE, FOW-ER, FIFE and NIN-ER. The remark that many pilots in the United States say three, four and five the normal way is common practice, not from the AIM: a flight instructor should check it.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Is this fifteen, or fifty?', gap=.3)
    g1 = v.call('g1', 'gnd', [('x', 'Fifty.')], strip=False)
    a2 = v.n('a2', 'On a noisy radio, you cannot be sure. So pilots say every digit by itself.', 'aim-4-2-8', gap=.3)
    g2 = v.call('g2', 'gnd', [('x', 'Five zero.')], 'aim-4-2-8', strip=False)
    a3 = v.n('a3', 'Five zero can only be one thing.')
    v.sh('SCENE', 'Why one digit at a time', '3D: your Cessna on the ramp; a number is heard as one word, which could be two different numbers, then digit by digit',
         scene(NEAR2, {'you': YOU}, cards=[card('chat', [900, 150, 930], .2, fs=66, h=560)], words=[word([S('a2'), S('g2')], '15?', xy=[1200, 900], kind='big'), word([S('a2'), S('g2')], '50?', xy=[1460, 900], kind='big'), word([S('a3'), '@end'], '50', xy=[1330, 900], kind='big', color='ok')]), [a1, g1, a2, g2, a3], sfx=RAMPS)
    b1 = v.n('b1', 'Zero. One. Two. {Three.|tree.} {Four.|foe-er.} {Five.|fife.} Six. Seven. Eight. {Nine.|niner.}', 'aim-4-2-7')
    b2 = v.n('b2', 'Four of them sound different. The FAA\'s list says {tree|tree}, {fow-er|foe-er}, {fife|fife}, and {niner|niner}. Many pilots here still say three, four and five the normal way. But almost everyone says niner.', 'aim-4-2-7')
    N = [('0', 'zero', None, 'Zero'), ('1', 'one', None, 'One'), ('2', 'two', None, 'Two'), ('3', 'tree', None, '{Three.|tree.}'), ('4', 'fow-er', None, '{Four.|foe-er.}'), ('5', 'fife', None, '{Five.|fife.}'), ('6', 'six', None, 'Six'), ('7', 'seven', None, 'Seven'), ('8', 'eight', None, 'Eight'), ('9', 'niner', None, '{Nine.|niner.}')]
    v.sh('TEACH', 'Zero to nine', 'The ten digits as tiles, each with its radio sound; then the four that sound different light up one by one',
         flat('sky', cards=[card('alpha', [110, 170, 1700], .1, fs=66, cols=5, items=[{'l': n[0], 'w': n[1], 't': S('b1', n[3])} for n in N], hi=[{'l': '3', 't': [S('b2', '{tree|'), '@end']}, {'l': '4', 't': [S('b2', '{fow-er|'), '@end']}, {'l': '5', 't': [S('b2', '{fife|'), '@end']}, {'l': '9', 't': [S('b2', '{niner|'), '@end']}])]), [b1, b2], sfx=QUIET)
    c1 = v.n('c1', 'So this runway is not thirty-six. It is runway three six.', 'aim-4-2-8')
    v.sh('TEACH', 'A runway number', '3D: from just above the south end of the runway, with 36 painted on it; the digits appear as they are said',
         scene(cam((0, -4, 15), (0, 60, 0), 50), {}, cards=[digits([360, 70, 1200], [dg(v, 'c1', ['3', '6'], ['three', 'six.'], t=S('c1', 'It is runway'))], fs=96)]), [c1], sfx=QUIET)
    c2 = v.n('c2', 'And in a frequency, the dot is called point. This one is one two one point seven. If there is a zero, say zero. Never say oh, like the letter.', 'aim-4-2-8')
    v.sh('TEACH', 'Point, and zero', 'One radio, drawn large, with the Ground frequency in its active window; the same number in big digits as it is said',
         flat('sky', cards=[com([330, 90, 1260], radios=1, audio=False, st={'com1': {'act': '', 'sby': ''}}, keys=[{'t': S('c2', 'This one is'), 'set': {'com1': {'act': '121.70'}}}], hot=[{'t': [S('c2', 'This one is'), '@end'], 'k': 'act1'}]),
                            digits([160, 590, 1600], [dg(v, 'c2', ['1', '2', '1', '.', '7'], ['one', 'two', 'one', 'point', 'seven.'], t=S('c2', 'This one is'))], fs=140)]), [c2], sfx=QUIET)
    d1 = v.n('d1', 'Hundreds and thousands are the exception. This is four thousand five hundred.', 'aim-4-2-8', 'aim-4-2-9')
    d2 = v.n('d2', 'From ten thousand up, split the thousands into digits: one zero thousand, five hundred.', 'aim-4-2-8', 'aim-4-2-9')
    v.sh('TEACH', 'Hundreds and thousands', '3D: your Cessna climbing over farmland; two altitudes in big digits with the words under them',
         scene(PROFILE, {'you': go((0, (-321, -2544, 428), 116, {'pitch': 6}), (24, (-285, -2570, 438), 116, {'pitch': 6}), k=1.7)}, cards=[digits([160, 80, 1600], [dg(v, 'd1', ['4,', '500'], ['four thousand', 'five hundred.'], t=S('d1', 'This is')), dg(v, 'd2', ['1', '0,', '500'], ['one', 'zero thousand,', 'five hundred.'], t=S('d2', 'one zero'))], fs=100)]), [d1, d2], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. Say this runway out loud.', wait=2.6); e2 = v.n('e2', 'Runway two seven. Now this altitude.', wait=3.0); e3 = v.n('e3', 'Three thousand five hundred. Now a high one.', wait=3.2); e4 = v.n('e4', 'One one thousand five hundred. Last, this frequency.', wait=3.4); e5 = v.n('e5', 'One two two point eight. If you said that, you can talk numbers with any pilot in the country.')
    P = lambda s: [{'d': c, 't': -1, 'pre': True, **({'sep': True} if c == '.' else {})} for c in s]
    v.sh('TEACH', 'Your turn', 'Four numbers, one at a time: the digits are shown, there is a pause to say them out loud, then the voice says them',
         flat('warm', cards=[digits([100, 330, 1720], [{'t': S('e1', 'Say'), 'items': P('27'), 'label': 'A runway'}, {'t': S('e2', 'Now this', .2), 'items': P(['3,', '500']), 'label': 'An altitude, in feet'}, {'t': S('e3', 'Now a high', .2), 'items': P(['11,', '500']), 'label': 'An altitude, in feet'}, {'t': S('e4', 'Last', .2), 'items': P('122.8'), 'label': 'A frequency'}], fs=140)],
              words=[word([S('e2', 'Runway two'), S('e2', 'Now this')], 'two seven', xy=[960, 900], kind='big'), word([S('e3', 'Three'), S('e3', 'Now a high')], 'three thousand five hundred', xy=[960, 900], kind='big'), word([S('e4', 'One one'), S('e4', 'Last')], 'one one thousand five hundred', xy=[960, 900], kind='big'), word([S('e5'), '@end'], 'one two two point eight', xy=[960, 900], kind='big')]), [e1, e2, e3, e4, e5],
         sfx=[*QUIET, *[beep(E(q, '$', .05)) for q in ('e1', 'e2', 'e3', 'e4')]])
    f1 = v.n('f1', 'One digit at a time, point for the dot, and hundreds and thousands as words. That covers almost every number you will ever say.', 'aim-4-2-8')
    v.sh('LIST', 'The rules', 'A board of the three rules', board('Numbers on the radio', [item(S('f1', 'One digit'), 'One digit at a time', big='1'), item(S('f1', 'point'), '"Point" for the dot', big='2'), item(S('f1', 'hundreds'), 'Hundreds and thousands as words', big='3')], cols=3), [f1], demo='wboard')
    v.save()


def v3():
    v = RX(F + '/v3', 2, 3, 'How it works', 'Altitude, heading, wind and time', music=2, poster=30.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You can say any number now. But which number is it? The word in front tells you. Let us take them one at a time.')
    a2 = v.n('a2', 'Altitude: how high you are, in feet above the sea. Three thousand five hundred.', 'aim-4-2-9')
    v.sh('TEACH', 'Altitude', '3D: your Cessna flying over farmland; the altitude appears as it is said',
         scene(PROFILE, {'you': go((0, (-319, -2545, 434), 116), (26, (-287, -2569, 435), 116), k=1.7)}, cards=[digits([160, 80, 1600], [dg(v, 'a2', ['3,', '500'], ['Three thousand', 'five hundred.'], t=S('a2'), label='Altitude, in feet')], fs=100)]), [a1, a2], sfx=CRUISE)
    b1 = v.n('b1', 'Heading: the direction your nose points, always three digits. This airplane is flying east: heading zero {niner|niner} zero.', 'aim-4-2-10')
    v.sh('TEACH', 'Heading', '3D from above: your Cessna flying east, with a compass drawn around it; the heading appears digit by digit',
         scene(cam((0, -2400.1, 900), (0, -2400, 0), 26), {'you': go((0, (-34, -2400, 430), 90), (16, (-20, -2400, 430), 90), k=5)}, marks=[mk('html', [.1, '@end'], svg=compass(90, 'heading'))], cards=[digits([1190, 330, 700], [dg(v, 'b1', ['0', '9', '0'], ['zero', '{niner|niner}', 'zero.'], t=S('b1', 'heading zero'), label='Heading')], fs=92)]), [b1], sfx=CRUISE)
    c1 = v.n('c1', 'Wind: first where it comes from, then how fast. Wind one {niner|niner} zero, at eight. It comes from almost due south, at eight knots.', 'aim-4-2-10', 'aim-4-1-13')
    v.sh('TEACH', 'Wind', '3D: the wind sock at the airport, with streaks of wind blowing past; the wind appears as it is said',
         scene(cam((57.5, 757, 5.2), (44, 762.5, 6.2), 50), {}, wind=[190, 14], marks=[mk('arrow', [S('c1', 'first where'), '@end'], a={'xy': [180, 860]}, b={'xy': [860, 860]}, w=26)], words=[word([S('c1', 'first where'), '@end'], 'The wind comes from here', xy=[420, 760], kind='big')], cards=[digits([110, 90, 1700], [dg(v, 'c1', ['1', '9', '0', 'at', '8'], ['one', '{niner|niner}', 'zero,', 'at', 'eight.'], t=S('c1', 'Wind one'), label='From 190 degrees, at 8 knots', lt=S('c1', 'It comes'))], fs=100)]), [c1], sfx=[snd('wind', -20)])
    c2 = v.n('c2', 'Quick check. Wind two seven zero at one five. Where is it coming from?', wait=3.2)
    c3 = v.n('c3', 'From the west, at fifteen knots.', 'aim-4-2-10')
    v.sh('TEACH', 'Your turn: the wind', '3D from above the airport with a compass around it; a pause to answer, then an arrow shows the wind blowing in from the west',
         scene(cam((0, -2400.1, 900), (0, -2400, 0), 26), marks=[mk('html', [.1, S('c3')], svg=compass(-1, '')), mk('html', [S('c3'), '@end'], svg=compass(270, '')), mk('arrow', [S('c3', 'west'), '@end'], a={'xy': [330, 540]}, b={'xy': [780, 540]}, w=22)], cards=[digits([1150, 330, 740], [dg(v, 'c2', ['2', '7', '0', 'at', '15'], ['two', 'seven', 'zero', 'at', 'one five.'], t=S('c2', 'Wind two'))], fs=66), turn([1180, 640, 680], E('c2', '$', .1), S('c3'), text='From where?')]), [c2, c3], sfx=[snd('wind', -22), beep(E('c2', '$', .1))])
    d1 = v.n('d1', 'Altimeter: the number you set in this little window, so your altitude is right. Altimeter three zero one two. Four digits, and nobody says point.', 'aim-4-1-13')
    v.sh('TEACH', 'Altimeter', 'An altimeter, drawn large: its little setting window is circled, and the setting turns into view as it is said',
         flat('sky', marks=[mk('html', [.05, S('d1', 'Altimeter three')], svg=dial('')), mk('html', [S('d1', 'Altimeter three'), '@end'], svg=dial('30.12')), mk('ring', [S('d1', 'in this little'), '@end'], p={'xy': [714, 540]}, r=132, ry=74)],
              words=[word([S('d1', 'nobody says'), '@end'], 'Nobody says "point"', xy=[1420, 760], kind='big')], cards=[digits([1020, 330, 800], [dg(v, 'd1', ['3', '0', '1', '2'], ['three', 'zero', 'one', 'two.'], t=S('d1', 'Altimeter three'))], fs=104)]), [d1], sfx=QUIET)
    r0 = v.n('r0', 'Runway: its number is its direction, without the last zero. Runway one eight points to one eight zero, south. If there are two side by side, add left or right: runway two seven left.', 'aim-2-3-3')
    v.sh('TEACH', 'Runway', '3D: from behind the start of runway 18, looking south along it; the digits appear as they are said',
         scene(cam((0, 1314, 15), (0, 1250, 0), 50), {'oth': go((0, (0, 1130, 0), 180), (20, (0, 1080, 0), 180), k=1.6)}, cards=[digits([160, 70, 1600], [dg(v, 'r0', ['1', '8'], ['one', 'eight'], t=S('r0', 'Runway one'), label='Pointing to 180 degrees: south', lt=S('r0', 'points to')), dg(v, 'r0', ['2', '7', 'L'], ['two', 'seven', 'left.'], t=S('r0', 'runway two'))], fs=92)]), [r0], sfx=RAMPS)
    e1 = v.n('e1', 'Time: all of aviation {uses|yoozes} one clock, called Zulu time. One six five three Zulu. In Denver, in winter, that is seven hours ahead of your watch.', 'aim-4-2-12')
    v.sh('TEACH', 'Time', 'Two clocks: Zulu time on top, digit by digit, and local time below',
         flat('sky', cards=[digits([100, 200, 1720], [dg(v, 'e1', ['1', '6', '5', '3', 'Z'], ['One', 'six', 'five', 'three', 'Zulu.'], t=S('e1', 'One six'))], fs=140)], words=[intro(S('e1', 'called Zulu', -.1), 'What time is it?'), word([S('e1', 'called Zulu'), '@end'], 'Zulu time: one clock for everyone', xy=[960, 130], kind='big'), word([S('e1', 'seven hours'), '@end'], 'Denver in winter: 7 hours behind Zulu', xy=[960, 800], kind='big')]), [e1], sfx=QUIET)
    f1 = v.n('f1', 'Now listen to all of it, the way you will hear it on the radio.', gap=.4)
    r1 = v.call('r1', 'atis', [('t', 'One six five three Zulu.'), ('w', 'Wind one niner zero at eight.'), ('v', 'Visibility one zero.'), ('a', 'Altimeter three zero one two.'), ('r', 'Runway one eight in use.')], 'aim-4-1-13', hl=['t:hb', 'w:hg', 'a:hl', 'r:hv'])
    f2 = v.n('f2', 'Time. Wind. Altimeter. Runway. You understood that.')
    v.sh('TEACH', 'All together', '3D: the airport from the tower while the recorded information plays; each part is colored as it is said',
         scene(cam((-300, 395, 12), (-352, 470, 22), 50), {}, words=[]), [f1, r1, f2], sfx=QUIET)
    v.save()


def dial(setting):
    """an altimeter face on the left half of the picture; the setting shows in its window (empty until it is said)"""
    import math
    cx, cy, r = 520, 540, 400; pt = lambda a, q: (cx + math.sin(math.radians(a)) * q, cy - math.cos(math.radians(a)) * q)
    g = f'<circle cx="{cx}" cy="{cy}" r="{r + 26}" fill="#C9CED2"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="#14181B"/>'
    for i in range(50):
        (x1, y1), (x2, y2) = pt(i * 7.2, r - 14), pt(i * 7.2, r - (60 if i % 5 == 0 else 38)); g += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#fff" stroke-width="{9 if i % 5 == 0 else 4}"/>'
    for i in range(10): x, y = pt(i * 36, r - 108); g += f'<text x="{x:.1f}" y="{y + 26:.1f}" text-anchor="middle" style="font:800 72px Archivo;fill:#fff">{i}</text>'
    g += f'<rect x="622" y="500" width="184" height="80" rx="10" fill="#fff"/><text x="714" y="558" text-anchor="middle" style="font:700 52px IBM Plex Mono;fill:#14181B">{setting}</text>'
    for a, L, w_ in ((52, 190, 26), (162, 330, 14)): x, y = pt(a, L); bx, by = pt(a + 180, 50); g += f'<line x1="{bx:.1f}" y1="{by:.1f}" x2="{x:.1f}" y2="{y:.1f}" stroke="#fff" stroke-width="{w_}" stroke-linecap="round"/>'
    return g + f'<circle cx="{cx}" cy="{cy}" r="26" fill="#C9CED2"/>'


def compass(hdg, name):
    import math
    cx, cy, r = 640, 540, 400; g = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#fff" stroke-width="16" opacity=".9"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#14181B" stroke-width="7"/>'
    for i in range(36):
        a = math.radians(i * 10); L = 34 if i % 9 == 0 else 18; g += f'<line x1="{cx + math.sin(a) * r:.1f}" y1="{cy - math.cos(a) * r:.1f}" x2="{cx + math.sin(a) * (r - L):.1f}" y2="{cy - math.cos(a) * (r - L):.1f}" stroke="#14181B" stroke-width="{9 if i % 9 == 0 else 5}"/>'
    for t, a in (('N', 0), ('E', 90), ('S', 180), ('W', 270)):
        q = math.radians(a); x, y = cx + math.sin(q) * (r - 84), cy - math.cos(q) * (r - 84); g += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="38" fill="{"#FF5E1A" if a == hdg else "#fff"}" stroke="#14181B" stroke-width="5"/><text x="{x:.1f}" y="{y + 18:.1f}" text-anchor="middle" style="font:850 50px Archivo;fill:#14181B">{t}</text>'
    return g


CROSS = cam((-295, 540, 150), (-295, 970, 0), 64)              # both places where a taxiway crosses runway 9-27, with a Cessna waiting at each


def v4():
    v = RX(F + '/v4', 2, 4, 'Watch it done', 'Your airplane\'s name', music=3, poster=9.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Every airplane has its own number, painted on the side. In the United States it starts with N. This is November one seven two Alpha Victor.', 'aim-4-2-4')
    a2 = v.n('a2', 'On the radio, you drop the N, and say what kind of airplane it is instead. This is a Cessna.', 'aim-4-2-4', gap=.3)
    y1 = v.call('y1', 'you', [('k', 'Cessna'), ('n', 'One Seven Two'), ('l', 'Alpha Victor.')], 'aim-4-2-4', hl=['k:hb', 'n:hl', 'l:hg'])
    a3 = v.n('a3', 'That is your call sign. It is your name in the air.')
    v.sh('SCENE', 'The number on the tail', '3D: the tail of your Cessna, close up, with its number; then the call sign as it is said on the radio',
         scene(TAIL, {'you': at(*SPOT6, k=1)}, marks=[mk('ring', [S('a1', 'This is November'), S('a2')], p={'xy': [726, 585]}, r=88, ry=46)]), [a1, a2, y1, a3], sfx=RAMPS)
    b1 = v.n('b1', 'The first time you talk to someone, say all of it. Later, the controller may make it shorter: Cessna, and the last three.', 'aim-4-2-4', gap=.3)
    g1 = v.call('g1', 'twr', [('x', 'Cessna Two Alpha Victor, runway one eight, cleared to land.')], 'aim-4-2-4', strip=False)
    b2 = v.n('b2', 'After that, you may use the short one too. But never shorten it first.', 'aim-4-2-4')
    v.sh('TEACH', 'Full, then short', 'The call sign as a row of tiles; the first tiles fade and the short form stays, but only after the controller has used it',
         scene(FINALV, {'you': go((0, (0, 1985, 68), 180), (24, (0, 1952, 63), 180), k=1.6)}, words=[word([S('b1', 'say all'), S('b1', 'Later')], 'Cessna 172AV', xy=[960, 160], kind='big'), word([S('b1', 'Later'), S('b2', 'But never')], 'Cessna 2AV', xy=[960, 160], kind='big hot'), word([S('b2', 'But never'), '@end'], 'The controller shortens it first. Never you.', xy=[960, 160], kind='big')],
               cards=[card('chat', [840, 600, 1000], S('g1', None, -.4), fs=46, h=330)]), [b1, g1, b2], sfx=CRUISE)
    c1 = v.n('c1', 'Now look at this other Cessna. Its number is one two seven Alpha Victor. Yours is one seven two Alpha Victor. The same digits, in another order.', 'aim-4-2-4')
    c2 = v.n('c2', 'When two names sound alike, nobody shortens them. And you listen very carefully.', 'aim-4-2-4')
    v.sh('TEACH', 'Two names that sound alike', '3D: two Cessnas on the ramp, side by side, each with its call sign above it; the two digits that trade places are the difference',
         scene(cam((-158, 284, 8), (-214, 285, 3.4), 60), {'you': at(-203, 304, 90, k=1.7), 'oth': at(-203, 268, 90, k=1.7)}, words=[word([S('c1', 'Yours is'), '@end'], 'You: 1 7 2 A V', 'you', dy=-190, kind='big hot'), word([S('c1', 'Its number'), '@end'], 'Other one: 1 2 7 A V', 'oth', dy=-190, kind='big')]), [c1, c2], sfx=RAMPS)
    d1 = v.n('d1', 'Try it. Is this call for you?', gap=.3)
    g2 = v.call('g2', 'gnd', [('cs', OTH + ','), ('x', 'cross runway two seven at Charlie.')], wait=3.0, strip=False, hear=['you', 'oth'])
    d2 = v.n('d2', 'No. That was one two seven. If you had moved, you would have crossed a runway without permission.', 'aim-4-2-4', 'cfr-91-123')
    v.sh('TEACH', 'Is it for you?', '3D: two Cessnas waiting at the same runway on different taxiways; a call is heard, there is a pause to decide, then the answer',
         scene(CROSS, {'you': at(-120, 925, 0, k=6), 'oth': at(-470, 925, 0, k=6)}, words=[word([.4, '@end'], 'You', 'you', dy=-110, kind='big hot'), word([.4, '@end'], 'The other Cessna', 'oth', dy=-110, kind='big'), big([S('g2'), S('d2')], 'Is it for you?', y=930)],
               cards=[turn([600, 880, 720], E('g2', '$', .1), S('d2'), text='Is it for you?')], marks=[mk('ring', [S('d2', 'That was'), '@end'], p='oth', r=90, ry=60, color='teal')]), [d1, g2, d2], sfx=[*TAXI, beep(E('g2', '$', .1))])
    d3 = v.n('d3', 'And this one?', gap=.3)
    g3 = v.call('g3', 'gnd', [('cs', ME + ','), ('x', 'cross runway two seven at Alpha.')], wait=2.6, strip=False, hear=['you', 'oth'])
    d4 = v.n('d4', 'Yes. Every digit is yours, and so is the taxiway. Now you may answer, with your whole name.', 'aim-4-2-4')
    v.sh('TEACH', 'And this one?', '3D: the same two Cessnas; the second call is for you, and a green mark appears on your airplane',
         scene(CROSS, {'you': at(-120, 925, 0, k=6), 'oth': at(-470, 925, 0, k=6)}, words=[word([.1, '@end'], 'You', 'you', dy=-110, kind='big hot'), word([.1, '@end'], 'The other Cessna', 'oth', dy=-110, kind='big')], cards=[turn([600, 880, 720], E('g3', '$', .1), S('d4'), text='Is it for you?')], marks=[mk('badge', [S('d4'), '@end'], p='you', dx=150, dy=-40, ok=True)]), [d3, g3, d4], sfx=[*TAXI, beep(E('g3', '$', .1))])
    e1 = v.n('e1', 'Other airplanes have other names. A Piper says Piper. And an airline says its own name and its flight number, like United twenty-five.', 'aim-4-2-4')
    e2 = v.n('e2', 'So: say all of your name first. Let the controller make it shorter. And listen for every digit.', 'aim-4-2-4')
    v.sh('TEACH', 'Other names', 'Three kinds of call sign one under another: a Cessna, a Piper, an airline flight',
         flat('sky', cards=[words([110, 170, 1700], [w(.3, 'Cessna', 'One Seven Two Alpha Victor', note='The kind of airplane, then its number'), w(S('e1', 'A Piper'), 'Piper', 'and then its own number'), w(S('e1', 'And an'), 'United', 'Twenty-Five', note='The company, then the flight number', nt=S('e1', 'and its flight'))], fs=64)]), [e1], sfx=QUIET)
    v.sh('LIST', 'Remember', 'A board: say all of it first, the controller shortens it, listen for every digit',
         board('Your call sign', [item(S('e2', 'say all'), 'Say all of it first', big='1'), item(S('e2', 'Let the'), 'The controller makes it shorter', big='2'), item(S('e2', 'And listen'), 'Listen for every digit', big='3')], cols=3), [e2], demo='wboard')
    v.save()


FINALV = cam((-34, 1925, 60), (14, 1990, 63), 56)             # beside the final approach to runway 18, an airplane coming in


def v5():
    v = RX(F + '/v5', 2, 5, 'Words that matter', 'Roger is not yes', music=4, poster=24.0); S, E = v.S, v.E
    a1 = v.n('a1', 'A few short words have one exact meaning on the radio. This is the one that people get wrong.', 'pcg', gap=.3)
    r1 = v.call('r1', 'you', [('x', 'Roger.')], strip=False)
    a2 = v.n('a2', 'Roger does not mean yes. It means: I have received all of your last message. That is all.', 'pcg')
    a3 = v.n('a3', 'So if somebody asks a yes or no question, never answer roger. They still would not know.', 'pcg')
    v.sh('TEACH', 'Roger', '3D: your Cessna on the ramp; the word Roger in large letters, crossed out as a yes, then its real meaning',
         scene(NEAR2, {'you': YOU}, cards=[words([860, 190, 980], [w(S('r1'), 'Roger', 'I have received all of your last message.', st=S('a2', 'It means'), note='It is never yes or no.', nt=S('a3'))], S('r1', None, -.2), fs=66, solo=True)]), [a1, r1, a2, a3], sfx=RAMPS)
    b1 = v.n('b1', 'For yes, say affirmative. For no, say negative.', 'pcg')
    b2 = v.n('b2', 'Wilco means: I understand, and I will do it. It is short for will comply.', 'pcg')
    b3 = v.n('b3', 'Unable means: I cannot do that. If it is not safe, say unable.', 'pcg', 'cfr-91-3')
    b4 = v.n('b4', 'Stand by means: wait a moment. It is not a yes, and it is not a no.', 'pcg')
    b5 = v.n('b5', 'And careful with go ahead. It only means: go ahead and talk. It never means that you may move.', 'pcg')
    v.sh('TEACH', 'Yes, no, I will, I cannot, wait', 'The words one under another, each with its meaning as it is said',
         flat('sky', words=[intro(S('b1', 'affirmative', -.2), 'Yes, or no?')], cards=[words([110, 80, 1700], [w(S('b1', 'affirmative'), 'Affirmative', 'Yes.', 'ok'), w(S('b1', 'negative'), 'Negative', 'No.', 'no'), w(S('b2'), 'Wilco', 'I understand, and I will do it.', 'ok', st=S('b2', 'I understand')), w(S('b3'), 'Unable', 'I cannot do that.', 'no', st=S('b3', 'I cannot')), w(S('b4'), 'Stand by', 'Wait a moment. Not a yes, not a no.', st=S('b4', 'wait')), w(S('b5', 'go ahead.'), 'Go ahead', 'Talk now. It never means move.', st=S('b5', 'It only'))], S('b1', 'affirmative', -.2), fs=50)]), [b1, b2, b3, b4, b5], sfx=QUIET)
    c1 = v.n('c1', 'And when something is not clear: say again asks them to repeat it. Verify asks them to confirm it. Correction means: I made a mistake, here is the right version.', 'pcg')
    v.sh('TEACH', 'Fixing mistakes', 'Three more words, each with its meaning', flat('sky', words=[intro(S('c1', 'say again', -.2), 'Something is not clear?')], cards=[words([110, 170, 1700], [w(S('c1', 'say again'), 'Say again', 'Please repeat that.', st=S('c1', 'asks them to repeat')), w(S('c1', 'Verify'), 'Verify', 'Please confirm that.', st=S('c1', 'asks them to confirm')), w(S('c1', 'Correction'), 'Correction', 'I made a mistake. Here is the right version.', st=S('c1', 'I made'))], S('c1', 'say again', -.2), fs=60)]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'Your turn. What do you answer?', gap=.3)
    t1 = v.call('t1', 'twr', [('x', ME + ', do you have information Kilo?')], wait=3.4)
    y2 = v.call('y2', 'you', [('x', 'Affirmative, ' + ME + '.')], 'pcg')
    d2 = v.n('d2', 'It was a yes or no question. Now this one.', gap=.3)
    t2 = v.call('t2', 'twr', [('x', ME + ', report midfield left downwind.')], 'pcg', wait=3.4)
    y3 = v.call('y3', 'you', [('x', 'Wilco, ' + ME + '.')], 'pcg')
    v.sh('TEACH', 'Your turn', '3D: your Cessna in the air beside the airport; Tower asks a question, then gives an instruction; each time a ring runs down while you answer out loud',
         scene(cam((600, 20, 285), (430, 180, 215), 56), {'you': go((0, (541, 44, 266), 0), (36, (541, 60, 266), 0), k=1.7)}, cards=[card('chat', [930, 90, 930], .2, fs=42, h=740), turn([110, 860, 1100], E('t1', '$', .1), S('y2', None, -.1), text='Your turn: answer out loud'), turn([110, 860, 1100], E('t2', '$', .1), S('y3', None, -.1), text='Your turn: answer out loud')]), [d1, t1, y2, d2, t2, y3], sfx=[*CRUISE, beep(E('t1', '$', .1)), beep(E('t2', '$', .1))])
    e1 = v.n('e1', 'One word, and your name. That is a perfect answer. Roger: I heard you. Affirmative: yes. Wilco: I will do it. Next: how to build a whole call.', 'aim-4-2-3', 'pcg')
    v.sh('LIST', 'Remember', 'A board: roger is received, affirmative is yes, wilco is I will', board('The three to know cold', [item(S('e1', 'Roger'), 'Roger: I heard you', big='1'), item(S('e1', 'Affirmative'), 'Affirmative: yes', big='2'), item(S('e1', 'Wilco'), 'Wilco: I will do it', big='3')], cols=3), [e1], demo='wboard')
    v.save()


if __name__ == '__main__':
    for f in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[f]()
