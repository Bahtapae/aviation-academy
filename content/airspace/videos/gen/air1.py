"""Section 8 (Airspace) videos, part 1: start here, from zero (5 videos). Writes 01-start/v1..v5/video.json.
Facts: AIM 3-1-1, 3-1-4, 3-2-1 to 3-2-6, 3-3-1, 3-3-2; PHAK chapters 8, 15, 16; 14 CFR 91.129, 91.155."""
import sys
from air import *
F = '01-start'
OPEN = cam((-13.5, -9.5, 4300), (-4, -1, 1700), 56)              # farmland toward Aviationary: an open sky
def open_plane(b=30): return pl((0, (-10.4, -6.2, 3050), 62), (b, (-8.2, -5.0, 3050), 62), k=1.0)


def v1():
    v = AIR(F + '/v1', 1, 1, 'Start here', 'The sky has rooms you cannot see', music=0, poster=22); S, E = v.S, v.E
    a1 = v.n('a1', 'You are flying a small airplane on a beautiful day. Look around. No walls, no signs, no lines. It looks like you can go anywhere you want.')
    a2 = v.n('a2', 'But this sky is divided into rooms. You just cannot see them. Here is one. And over there, two more.', 'aim-3-1-1')
    v.sh('SCENE', 'It looks empty', '3D: your Cessna over farmland under a clear sky; then see-through blocks of airspace grow out of the ground around three airports',
         reg(cam((-15, -24, 9500), (13, -6, 1500), 62), [classD(S('a2', 'Here is'))] + classC(S('a2', 'And over'), S('a2', 'two more')) + classB(S('a2', 'two more'), S('a2', 'two more', .4), S('a2', 'two more', .8)), {'you': pl((0, (-9.4, -15.5, 6600), 60), (22, (-7.2, -14.3, 6600), 60), k=1.5, drop=False)},
             words=[word([S('a1', 'It looks'), S('a2', 'Here is')], 'Go anywhere?', xy=[960, 150], kind='big', fs=70)]), [a1, a2], sfx=CRUISE)
    b1 = v.n('b1', 'Pilots call these rooms airspace. Every room has edges, a floor and a ceiling. And every room has its own rules: who you must talk to, what your airplane needs, and how good the weather must be.', 'aim-3-1-1', 'aim-3-1-2', 'phak-15')
    v.sh('TEACH', 'A room has a floor, a ceiling and rules', '3D: the airspace round Aviationary Field, a see-through can standing on the ground; its edge, floor and ceiling are named, then a list of three kinds of rules',
         reg(cam((-7, -9.5, 4300), (2.2, 1, 2300), 52), [classD(-1)], {}, words=[word([S('b1', 'airspace'), S('b1', 'Every room')], 'Airspace', (0, 0, 4000), dy=-60, kind='big hot', fs=66), word([S('b1', 'edges'), S('b1', 'And every')], 'Edge', (-3.9, -.9, 2800), dx=-190, dy=-20), word([S('b1', 'a floor'), S('b1', 'And every')], 'Floor', (0, -3.9, 1450), dy=80), word([S('b1', 'ceiling'), S('b1', 'And every')], 'Ceiling', (0, -3.9, 4000), dy=-90)],
             cards=[checks([1080, 250, 780], [ck(S('b1', 'who you'), 'Who you must talk to'), ck(S('b1', 'what your'), 'What your airplane needs'), ck(S('b1', 'how good'), 'How good the weather must be')], S('b1', 'who you', -.3), fs=44)]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'Why so many rules? Think of roads. On a quiet country road there is no traffic light. You look, and you drive.')
    c2 = v.n('c2', 'In the middle of a city, that would end in a crash. So somebody, or something, tells you when to go.')
    c3 = v.n('c3', 'The sky works the same way. The busier it is, the more rules it has.', 'phak-15')
    A, Bb = road()
    v.sh('TEACH', 'A quiet road and a busy crossing', 'Drawn: a country road with one car, then a city crossing with many cars and a traffic light',
         flat('sky', marks=[html([.05, '@end'], A), html([S('c2'), '@end'], Bb)], words=[word([S('c1', 'On a quiet'), '@end'], 'Quiet: you look', xy=[490, 110], kind='big', fs=60), word([S('c2', 'So somebody'), '@end'], 'Busy: you are told', xy=[1430, 110], kind='big hot', fs=60), word([S('c3', 'The busier'), '@end'], 'Busier sky = more rules', xy=[960, 965], kind='big', fs=70)]), [c1, c2, c3], sfx=QUIET)
    d1 = v.n('d1', 'Here is what that looks like. This airport has a control tower. In this room, the controller must know about everybody. So before you fly in, you call.', 'cfr-91-129', 'aim-3-2-5')
    d2 = v.n('d2', 'Fly in without calling, and nobody expects you. And another airplane may be right there, where you did not look.', 'aim-3-2-5')
    v.sh('TEACH', 'One room, one rule', '3D: your Cessna flies toward the block of airspace around Aviationary Field; before the edge it turns away; another airplane is inside, close to the edge',
         reg(cam((-10.5, -11.2, 4800), (-1.6, 0, 2300), 50), [dict(classD(-1), hot=[[S('d1', 'In this room'), S('d1', 'So before')]])], {'you': pl((0, (-9.2, -5.4, 3000), 62), (S('d1', 'So before', 1.2), (-5.9, -3.7, 3000), 62), (E('d2'), (-5.0, -6.4, 3000), 170, {'bank': 24}), k=1.0), 'oth': pl((0, (.2, -3.2, 2900), 300), (24, (-3.6, -.9, 2900), 300), k=1.0, tint='#2F8C9C')},
             words=[word([S('d1', 'So before'), S('d2')], 'Call first', xy=[960, 140], kind='big hot', fs=70), word([S('d2', 'And another'), '@end'], 'Did you see this one?', 'oth', dy=-150, kind='big')], marks=[mk('ring', [S('d2', 'And another'), '@end'], p='oth', r=105)]), [d1, d2], sfx=CRUISE)
    e1 = v.n('e1', 'You will not find these lines in the sky. You find them here, on the chart. At first it looks like a mess. But you will learn to read it, one line at a time.', 'cug')
    v.sh('TEACH', 'The lines are on the chart', 'The chart, full screen: circles in blue and magenta around the airports; the camera moves closer to one of them',
         flat('sky', cards=[chart(V_ALL, s=2.0, views=[{'t': S('e1', 'But you will'), 'v': V_XYZ, 'd': 2.6}], hl=[hl([S('e1', 'one line'), '@end'], 'd-xyz')])], words=[word([S('e1', 'here, on'), S('e1', 'At first')], 'The chart', xy=[960, 130], kind='big', fs=70)]), [e1], sfx=QUIET)
    g = v.n('g', 'We go in order. First the rooms, from the easiest to the strictest. Then how to read them on the chart. Then how far to stay from clouds. Then special areas. And then we fly.')
    v.sh('LIST', 'What is coming', 'A board of what the next videos teach, in order', board('In this section', [item(S('g', 'the rooms'), 'The rooms, easiest first', big='1'), item(S('g', 'how to read'), 'Reading the chart', big='2'), item(S('g', 'how far'), 'Weather and clouds', big='3'), item(S('g', 'special areas'), 'Special areas', big='4'), item(S('g', 'And then'), 'Whole flights', big='5')], cols=3), [g], demo='wboard')
    v.save()


def v2():
    v = AIR(F + '/v2', 1, 2, 'Key words', 'How high is high? Sea level and ground', music=1, poster=40); S, E = v.S, v.E
    G0 = 1450
    a1 = v.n('a1', 'To know which room you are in, you need two things: where you are, and how high you are. How high sounds easy. But there are two ways to say it, and mixing them up gets pilots in trouble.')
    CUTC = cam((-1.2, -14.5, 2350), (-1.2, 2, 2120), 46)
    v.sh('SCENE', 'Where, and how high', '3D: your Cessna over farmland that is cut open like a cake; the words where and how high',
         reg(CUTC, [], {'you': pl((0, (-4.5, 1.2, 3000), 90), (20, (-2.0, 1.2, 3000), 90), k=1.3, drop=False)}, cut=-.4, cutBase=0, words=[word([S('a1', 'where you'), S('a1', 'How high sounds')], '1  Where', xy=[600, 150], kind='big', fs=72), word([S('a1', 'and how high'), S('a1', 'How high sounds')], '2  How high', xy=[1300, 150], kind='big hot', fs=72), word([S('a1', 'two ways'), '@end'], 'Two ways to say it', xy=[960, 150], kind='big', fs=72)]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'Way one: how high above the sea. Your altimeter shows this one. Here it says 3,000 feet. Pilots write MSL, for mean sea level.', 'phak-8')
    b2 = v.n('b2', 'Way two: how high above the ground right under you. That is AGL: above ground level. The ground here is not at sea level. It is at 1,450 feet.', 'phak-8')
    b3 = v.n('b3', 'So the same airplane is 3,000 feet above the sea, but only 1,550 feet above the ground.', 'phak-8')
    v.sh('TEACH', 'Above the sea, above the ground', '3D: the land cut open down to sea level; a long blue arrow from the sea up to the airplane, then a short orange arrow from the ground up to it; the ground is at 1,450 feet',
         reg(CUTC, [], {'you': still(-1.2, 1.2, 3000, 90, k=1.3, drop=False)}, cut=-.4, cutBase=0, marks=[mk('dim', [S('b1', 'how high'), '@end'], a=[-3.4, -.4, 0], b=[-3.4, -.4, 3000], color='blue'), mk('dim', [S('b2', 'how high'), '@end'], a=[1.2, -.4, G0], b=[1.2, -.4, 3000], color='hot')],
             words=[word([S('b1', '3,000'), S('b1', 'Pilots')], '3,000 ft', (-3.4, -.4, 1500), dx=-210, dy=0, line=False, fs=60, color='blue', kind='big'), word([S('b1', 'Pilots'), '@end'], '3,000 ft MSL', (-3.4, -.4, 1500), dx=-260, dy=0, line=False, fs=60, color='blue', kind='big'), word([S('b1', 'above the sea'), '@end'], 'Sea level', (-3.4, -.4, 0), dx=0, dy=60, line=False), word([S('b2', 'AGL'), S('b3', '1,550')], 'AGL', (1.2, -.4, 2250), dx=150, dy=0, line=False, fs=60, kind='big hot'), word([S('b3', '1,550'), '@end'], '1,550 ft AGL', (1.2, -.4, 2250), dx=270, dy=0, line=False, fs=60, kind='big hot'), word([S('b2', '1,450'), '@end'], 'The ground: 1,450 ft', (3.6, -.4, 1450), dx=0, dy=110, line=False)]), [b1, b2, b3], sfx=QUIET)
    c1 = v.n('c1', 'Now fly toward the mountains, and keep the altimeter at the same number. Above the sea, nothing changes. But look at the ground. It comes up to meet you.', 'phak-8')
    v.sh('TEACH', 'The ground comes up', '3D: the land cut open; your Cessna flies level toward the Ridge, and the gap between it and the rising ground gets smaller and smaller',
         reg(cam((-12.5, -19, 3600), (-12.5, 4, 3150), 54), [], {'you': pl((0, (-5.6, 2.6, 5700), 270), (S('c1', 'Now fly', .6), (-6.0, 2.6, 5700), 270), (E('c1', '$', .6), (-13.2, 2.6, 5700), 270), k=1.2, drop=True)}, cut=2.0, cutBase=0, words=[word([S('c1', 'Above the sea'), '@end'], 'MSL: the same', xy=[430, 170], kind='big', fs=64, color='blue'), word([S('c1', 'It comes'), '@end'], 'AGL: less and less', xy=[430, 310], kind='big hot', fs=64)]), [c1], sfx=CRUISE)
    d1 = v.n('d1', 'Which one do we {use|yooz} for airspace? Mostly MSL, because that is what your altimeter shows. This ceiling, for example, is at 4,000 feet MSL. A few floors are given in AGL. When we get there, I will tell you.', 'aim-3-1-2', 'aim-3-2-5', 'aim-3-2-6')
    v.sh('TEACH', 'Airspace is mostly in MSL', '3D: the can around Aviationary Field, with its ceiling named: 4,000 feet MSL', reg(cam((-7, -9.5, 4300), (1.2, 1, 2400), 52), [classD(-1)], {'you': pl((0, (-5.4, -3.2, 3000), 75), (22, (-3.9, -2.8, 3000), 75))}, words=[word([S('d1', 'Mostly'), S('d1', 'A few')], 'Mostly MSL', xy=[1430, 420], kind='big', fs=70, color='blue'), word([S('d1', '4,000'), '@end'], 'Ceiling: 4,000 ft MSL', (0, -3.9, 4000), dy=-100, kind='big'), word([S('d1', 'A few'), '@end'], 'A few floors: AGL', xy=[1430, 560], kind='big hot', fs=60)]), [d1], sfx=QUIET)
    e1 = v.n('e1', 'And how wide? Pilots measure in nautical miles. One is a little longer than a mile on the road. So this room, 4 nautical miles in every direction, is about 8 across.', 'phak-16', 'aim-3-1-2')
    v.sh('TEACH', 'Nautical miles', 'The chart: a line from Aviationary Field to the edge of its dashed blue circle, 4 nautical miles; then the same on the other side',
         flat('sky', cards=[chart(V_XYZ, hl=[hl([S('e1', 'So this'), '@end'], 'd-xyz')], lines=[{'t': S('e1', '4 nautical'), 'pts': [[0, 0], [4, 0]], 'd': .8}, {'t': S('e1', 'about 8'), 'pts': [[0, 0], [-4, 0]], 'd': .6}], tags=[tag(S('e1', '4 nautical', .3), 2, 0, '4 NM', dy=-90, tone='hot', fs=54)])], words=[word([S('e1', 'nautical miles'), S('e1', 'So this')], 'Nautical mile = NM', xy=[960, 130], kind='big', fs=64)]), [e1], sfx=QUIET)
    f1 = v.n('f1', 'Your turn. The ground is at 1,500 feet. You want to fly 1,000 feet above it. What must your altimeter show?', wait=3.6)
    f2 = v.n('f2', '2,500 feet. The ground, plus how high above it you want to be.', 'phak-8')
    up = lambda x, y0, y1, col: f'<path d="M{x} {y0 - 22}V{y1 + 22}" stroke="#fff" stroke-width="24"/><path d="M{x} {y0 - 30}V{y1 + 30}" stroke="{col}" stroke-width="12"/><path d="M{x - 24} {y0 - 40}L{x} {y0}L{x + 24} {y0 - 40}ZM{x - 24} {y1 + 40}L{x} {y1}L{x + 24} {y1 + 40}Z" fill="{col}" stroke="#fff" stroke-width="4"/>'
    LAND = '<rect y="900" width="760" height="180" fill="#3F92D0"/><rect y="896" width="760" height="10" fill="#fff" fill-opacity=".9"/><path d="M600 1080V900C680 760 690 600 860 570H1920V1080Z" fill="#8B7355"/><path d="M600 900C680 760 690 600 860 570H1920V604H872C730 630 722 780 640 900Z" fill="#6FA657"/>'
    v.sh('LIST', 'Your turn', 'A drawing: the sea at the left, land 1,500 feet high at the right, your airplane 1,000 feet above the land; a ring runs down; then a long arrow from the sea up to the airplane and the answer: 2,500 feet MSL',
         flat('sky', marks=[html([.02, '@end'], LAND), html([.02, '@end'], f'<g transform="translate(1290 306)">{sideplane(.85)}</g>'), html([S('f1', '1,500'), '@end'], '<path d="M330 570H860" stroke="#14181B" stroke-width="5" stroke-dasharray="18 14"/>' + up(400, 896, 570, '#1D5FA8')), html([S('f1', '1,000'), '@end'], up(1290, 570, 360, '#FF5E1A')), html([S('f2'), '@end'], '<path d="M130 356H1120" stroke="#14181B" stroke-width="5" stroke-dasharray="18 14"/>' + up(190, 896, 356, '#1D5FA8'))],
              words=[word([S('f1', '1,500'), '@end'], 'The ground: 1,500 ft', xy=[1290, 720], kind='big', fs=68), word([S('f1', '1,000'), '@end'], '1,000 ft above it', xy=[1610, 466], kind='big hot', fs=60), word([S('f2'), '@end'], '2,500 ft MSL', xy=[560, 230], kind='big', color='blue', fs=100)], cards=[turn([200, 150, 760], E('f1', '$', .1), S('f2', None, -.1), text='What does it show?')]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


def v3():
    v = AIR(F + '/v3', 1, 3, 'Key idea', 'Six kinds of airspace in one picture', music=2, poster=60); S, E = v.S, v.E
    a1 = v.n('a1', 'There are only six kinds of room. Each one has a letter. Here is the whole sky, seen from the side. We build it from the ground up.', 'aim-3-2-1', 'aim-3-3-1', gap=.4)
    b1 = v.n('b1', 'At the bottom: G. Think G, for ground. It is a thin layer. Nobody controls the airplanes in it. That is the quiet country road.', 'aim-3-3-1', gap=.4)
    b2 = v.n('b2', 'Above it: E. Think E, for everywhere else. It fills most of the sky.', 'aim-3-2-6', gap=.4)
    c1 = v.n('c1', 'Some airports have a control tower. Around them stands a can: D. One tower, and you talk to it.', 'aim-3-2-5', gap=.4)
    c2 = v.n('c2', 'A busier airport gets two layers: a small one, and a wide one on top. That is C.', 'aim-3-2-4', gap=.4)
    c3 = v.n('c3', 'And the busiest airports of all, with jets coming from every side, get a whole cake, upside down. B. Think B, for busiest.', 'aim-3-2-3', gap=.4)
    d1 = v.n('d1', 'High above all of them, from 18,000 feet, is A. That is where the airliners fly. A small training airplane does not go there.', 'aim-3-2-2', 'cfr-91-135', gap=.5)
    H = {'G': [S('b1', 'G. Think'), S('b2')], 'E': [S('b2', 'E. Think'), S('c1')], 'D': [S('c1', 'D. One'), S('c2')], 'C': [S('c2', 'That is C'), S('c3')], 'B': [S('c3', 'B. Think'), S('d1')], 'A': [S('d1', 'is A'), E('d1', '$', .3)]}
    ts = {'G': S('b1', 'G. Think', -.4), 'E': S('b2', 'E. Think', -.4), 'D': S('c1', 'stands a can'), 'C': S('c2', 'gets two'), 'B': S('c3', 'get a whole'), 'A': S('d1', 'from')}
    v.sh('TEACH', 'Built from the ground up', 'Drawn from the side: G on the ground, E above it, then D, C and B around three airports, and A at the top',
         flat('sky', marks=Six.marks(ts, hot=H), words=[word([S('a1', 'six kinds'), S('b1')], '6 rooms, 6 letters', xy=[960, 420], kind='big', fs=84), word([S('b1', 'for ground'), S('b2')], 'G = ground', xy=[1430, 400], kind='big', fs=72, color='green'), word([S('b2', 'for everywhere'), S('c1')], 'E = everywhere else', xy=[1430, 400], kind='big', fs=66), word([S('c1', 'One tower'), S('c2')], 'D = one tower', xy=[1430, 400], kind='big', fs=66, color='blue'), word([S('c2', 'That is C'), S('c3')], 'C = busier', xy=[1430, 400], kind='big', fs=66), word([S('c3', 'for busiest'), S('d1')], 'B = busiest', xy=[1430, 400], kind='big', fs=66, color='blue'), word([S('d1', '18,000'), '@end'], 'from 18,000 ft', xy=[1270, 84], kind='big', fs=56)]), [a1, b1, b2, c1, c2, c3, d1], sfx=QUIET)
    e1 = v.n('e1', 'Now look at the letters. A is the strictest. Then B, then C, then D. E asks very little of you. And G, almost nothing. So the closer to A, the more you must do before you go in.', 'aim-3-1-3', 'phak-15')
    X = {'A': 250, 'B': 534, 'C': 818, 'D': 1102, 'E': 1386, 'G': 1670}; H2 = {'A': 560, 'B': 470, 'C': 380, 'D': 290, 'E': 170, 'G': 90}; T2 = {'A': S('e1', 'A is'), 'B': S('e1', 'Then B'), 'C': S('e1', 'then C'), 'D': S('e1', 'then D'), 'E': S('e1', 'E asks'), 'G': S('e1', 'And G')}
    v.sh('TEACH', 'A is strictest, G is easiest', 'Six bars from tall to short: A, B, C, D, E, G; the taller the bar, the more rules',
         flat('sky', marks=[html([.05, '@end'], '<rect x="90" y="880" width="1740" height="14" rx="7" fill="#14181B"/>')] + [html([T2[k], '@end'], f'<rect x="{X[k] - 100}" y="{880 - H2[k]}" width="200" height="{H2[k]}" rx="14" fill="{INKC[k]}" fill-opacity=".85" stroke="#fff" stroke-width="6"/>' + tile(k, X[k], 970, s=110)) for k in X],
              words=[word([.1, S('e1', 'A is')], 'Which one is the strictest?', xy=[960, 480], kind='big', fs=84), word([S('e1', 'A is'), S('e1', 'So the')], 'Most rules', xy=[560, 190], kind='big hot', fs=60), word([S('e1', 'And G'), S('e1', 'So the')], 'Fewest rules', xy=[1560, 660], kind='big', fs=60, color='green'), word([S('e1', 'So the'), '@end'], 'Closer to A = do more first', xy=[1130, 190], kind='big', fs=68)]), [e1], sfx=QUIET)
    f1 = v.n('f1', 'And in the real world? Here is a big city with its cake. A smaller city with two layers. And a small town with its can. Between them, almost all of this is E, with a little G underneath.', 'aim-3-2-1', 'aim-3-2-6', gap=.5)
    v.sh('TEACH', 'The same picture from above', '3D: the region from above; the Class B around Riverbend, the Class C around Harlow and the Class D around Aviationary grow one after another',
         reg(OVER, classB(S('f1', 'a big'), S('f1', 'city', .2), S('f1', 'with its')) + classC(S('f1', 'A smaller'), S('f1', 'with two')) + [classD(S('f1', 'And a small'))], {}, words=[word([S('f1', 'with its cake'), '@end'], 'B', (37, -14, 10000), dy=0, line=False, kind='big', fs=64, color='blue'), word([S('f1', 'two layers'), '@end'], 'C', (6, -26, 5200), dy=0, line=False, kind='big', fs=64), word([S('f1', 'with its can'), '@end'], 'D', (0, 3, 4000), dy=-80, kind='big', fs=64, color='blue'), word([S('f1', 'all of this'), '@end'], 'E, with G underneath', (27, -37, 1500), dy=0, line=False, kind='big', fs=56)]), [f1], sfx=QUIET)
    h1 = v.n('h1', 'Your turn. An airport has a tower, and one can of airspace around it. Which letter?', wait=2.4)
    h2 = v.n('h2', 'D. And if it had two layers, a small one and a wide one on top? Then it would be C.', 'aim-3-2-5', 'aim-3-2-4')
    v.sh('LIST', 'Your turn', 'A can with one layer: which letter? After a pause: D; then two layers: C', flat('warm', marks=[html([.05, '@end'], CANS(1)), html([S('h2'), '@end'], tile('D', 560, 500, s=130)), html([S('h2', 'And if'), '@end'], CANS(2)), html([S('h2', 'Then it'), '@end'], tile('C', 1360, 440, s=130))], cards=[turn([1000, 470, 760], E('h1', '$', .1), S('h2', None, -.1), text='Which letter?')]), [h1, h2], sfx=[*QUIET, beep(E('h1', '$', .1))])
    v.save()


def CANS(n):
    """one can (left), or the two-layer one (right), with a tower on the ground"""
    x = 560 if n == 1 else 1360; tw = f'<g transform="translate({x} 860) scale(1.5)"><path d="M-15 0L-11 -84H11L15 0Z" fill="#F4F1EA" stroke="#14181B" stroke-width="4"/><path d="M-30 -84H30L23 -120H-23Z" fill="#2E5E86" stroke="#14181B" stroke-width="4"/></g>'
    g = '<rect y="860" width="1920" height="220" fill="#6FA657"/><rect y="860" width="1920" height="12" fill="#A5D17B"/>' if n == 1 else ''
    shape = f'<rect x="{x - 170}" y="400" width="340" height="460" fill="#1257C4" fill-opacity=".25" stroke="#1257C4" stroke-width="9" stroke-dasharray="26 16"/>' if n == 1 else f'<path d="M{x - 130} 860V600H{x - 290}V330H{x + 290}V600H{x + 130}V860Z" fill="#C01C78" fill-opacity=".22" stroke="#C01C78" stroke-width="9" stroke-linejoin="round"/>'
    return g + shape + tw


def v4():
    v = AIR(F + '/v4', 1, 4, 'Key words', 'Controlled or not? {VFR|V F R} or {IFR|I F R}?', music=3, poster=36); v.V['title'] = 'Controlled or not? VFR or IFR?'; S, E = v.S, v.E
    a1 = v.n('a1', 'You will hear two words all the time: controlled airspace, and uncontrolled airspace. And most students get them wrong.')
    a2 = v.n('a2', 'A, B, C, D and E are controlled. Only G is not.', 'aim-3-2-1', 'aim-3-3-1')
    ts = {k: -1 for k in 'GEDCBA'}
    v.sh('TEACH', 'Five are controlled, one is not', 'The six classes from the side; A to E light up as controlled, then G as uncontrolled', flat('sky', marks=Six.marks({k: .02 for k in 'GEDCBA'}, hot={**{k: [S('a2'), S('a2', 'Only')] for k in 'EDCBA'}, 'G': [S('a2', 'Only'), '@end']}),
         words=[word([S('a1', 'controlled airspace'), S('a2')], 'Controlled?', xy=[1430, 300], kind='big', fs=70), word([S('a1', 'and uncontrolled'), S('a2')], 'Uncontrolled?', xy=[1430, 440], kind='big', fs=70), word([S('a2'), S('a2', 'Only')], 'Controlled', xy=[1430, 300], kind='big hot', fs=74), word([S('a2', 'Only'), '@end'], 'Uncontrolled: only G', xy=[1430, 440], kind='big', fs=66, color='green')]), [a1, a2], sfx=QUIET)
    b1 = v.n('b1', 'Controlled does not mean that somebody flies your airplane, or tells you where to go all day. It means: here, controllers give their service.', 'aim-3-2-1')
    b2 = v.n('b2', 'It is like a beach with a lifeguard. The lifeguard is on duty. You can still swim on your own, and you still have to look where you swim.')
    v.sh('TEACH', 'What controlled means', '3D: your Cessna alone over farmland in Class E; the words: a service is there; then the comparison with a lifeguard', reg(cam((-10.5, -11, 4500), (-6.8, -1, 2900), 52), [], {'you': pl((0, (-9.6, -4.0, 3500), 80), (26, (-6.2, -3.4, 3500), 80), k=1.5)}, words=[word([S('b1', 'Controlled'), S('b1', 'It means')], 'Not: you are steered', xy=[960, 150], kind='big', fs=70, color='no'), word([S('b1', 'controllers give'), S('b2')], 'Controllers give their service here', xy=[960, 150], kind='big', fs=66, color='ok'), word([S('b2', 'The lifeguard'), '@end'], 'A lifeguard on duty', xy=[960, 150], kind='big', fs=70)]), [b1, b2], sfx=CRUISE)
    c1 = v.n('c1', 'Now, how do you fly? There are two ways. One: you look outside. You see the ground, the horizon, and other airplanes. That is VFR: visual flight rules.', 'pcg')
    c2 = v.n('c2', 'That is you, for all of your training. You keep away from clouds, and you find other airplanes with your own eyes.', 'pcg', 'cfr-91-155', 'cfr-91-113')
    v.sh('TEACH', 'VFR: you look outside', '3D: a clear view from beside your Cessna over the farmland, the horizon and the Ridge in sight', reg(cam((-7.4, -9.8, 3500), (-8.5, 6, 3150), 58), [], {'you': pl((0, (-9.6, -4.6, 3600), 20), (24, (-8.9, -2.6, 3600), 20), k=1.7, drop=False)}, words=[word([S('c1', 'you look outside'), S('c1', 'That is VFR')], 'You look outside', xy=[960, 150], kind='big', fs=70), word([S('c1', 'That is VFR'), S('c2')], 'VFR = visual flight rules', xy=[960, 150], kind='big hot', fs=68), word([S('c2', 'That is you'), '@end'], 'VFR = you', xy=[960, 150], kind='big hot', fs=72)]), [c1, c2], sfx=CRUISE)
    d1 = v.n('d1', 'Two: you look at the instruments. Then you can fly inside a cloud. A controller keeps you away from other airplanes, because you cannot see them. That is IFR: instrument flight rules. Airliners fly like this, even in good weather.', 'pcg', 'aim-3-2-1')
    v.sh('TEACH', 'IFR: you look at the instruments', '3D from Section 6\'s weather pictures: an airplane goes into a cloud and comes out of it', *cloudpass(v, S, E, d1), [d1], demo='wxf', sfx=CRUISE)
    e1 = v.n('e1', 'Here is why you should care. In E, you do not have to talk to anybody. But another airplane may come out of a cloud right next to you. Its pilot could not see you. So you have to stay far enough from the cloud to see each other in time.', 'aim-3-2-6', 'aim-3-1-4', 'cfr-91-155')
    v.sh('TEACH', 'Why clouds matter in E', '3D: your Cessna flies beside a cloud; another airplane comes out of the cloud toward it; an arrow shows the space you keep', *cloudwhy(v, S, E, e1), [e1], demo='wxf', sfx=CRUISE)
    f1 = v.n('f1', 'Your turn. True or false: in controlled airspace, you must always talk to a controller.', wait=2.6)
    f2 = v.n('f2', 'False. In E, a VFR pilot may stay quiet.', 'aim-3-2-6')
    v.sh('LIST', 'Your turn', 'The six classes from the side and a question; a ring runs down; the answer: false, in E a VFR pilot does not have to talk; E lights up', flat('sky', marks=[html([.02, '@end'], Six.base() + ''.join(Six.piece(k) for k in 'GEDCBA')), html([S('f2', 'In E'), '@end'], Six.shape('E', on_=True, w_=11) + tile('E', *Six.AT['E'], s=112))], words=[word([S('f1', 'in controlled'), '@end'], 'Controlled = always talk?', xy=[1370, 240], kind='big', fs=66), word([S('f2'), '@end'], 'False', xy=[1370, 400], kind='big', fs=100, color='no'), word([S('f2', 'In E'), '@end'], 'In E, you may stay quiet', xy=[1370, 540], kind='big', fs=62)], cards=[turn([1010, 320, 720], E('f1', '$', .1), S('f2', None, -.1), text='True or false?')]), [f1, f2], sfx=[*QUIET, beep(E('f1', '$', .1))])
    v.save()


# ---- two cloud pictures (demo wxf): 1 unit = 1,000 ft, x to the right, y up
CLOUDC = {'pos': [0, 3.4, 14.5], 'at': [0, 3.95, 0], 'fov': 27}
def cloudpass(v, S, E, d1):
    return (W.scene(land=W.OPEN, cam=CLOUDC, clouds=[{'id': 'cu2', 'x': .8, 'y': 2.9, 'z': -.9, 'w': 7.6, 'sh': True}, {'id': 'cu4', 'x': .5, 'y': 2.95, 'z': 1.6, 'w': 5.6}], planes=[W.plane((0, (-7.2, 4.25, .6)), (E('d1', '$', 1.2), (5.6, 4.25, .6)), k=2.4)],
             words=[word([S('d1', 'you look at'), S('d1', 'A controller')], 'You look at the instruments', xy=[960, 130], kind='big', fs=70), word([S('d1', 'A controller'), S('d1', 'That is IFR')], 'A controller keeps you apart', xy=[960, 130], kind='big', fs=66), word([S('d1', 'That is IFR'), '@end'], 'IFR = instrument flight rules', xy=[960, 130], kind='big hot', fs=66)]),)
def cloudwhy(v, S, E, e1):
    return (W.scene(land=W.OPEN, cam=CLOUDC, clouds=[{'id': 'cu4', 'x': 4.2, 'y': 2.9, 'z': -.9, 'w': 7.4, 'sh': True}, {'id': 'cu2', 'x': 4.9, 'y': 2.95, 'z': 1.6, 'w': 5.4}],
                    planes=[W.plane((0, (-7.4, 4.1, .8)), (E('e1', '$', 1.0), (-2.2, 4.1, .8)), k=2.4), W.plane((0, (6.4, 4.9, .4), {'yaw': 180}), (S('e1', 'But another', .5), (5.0, 4.9, .4), {'yaw': 180}), (E('e1', '$', 1.0), (.2, 4.45, .4), {'yaw': 180}), k=2.4)],
             marks=[W.mk('dim', [S('e1', 'So you have'), '@end'], a=[-2.0, 3.4, .8], b=[1.9, 3.4, .8], color='hot')], words=[word([S('e1', 'you do not'), S('e1', 'But another')], 'E: you may stay quiet', xy=[960, 130], kind='big', fs=70), word([S('e1', 'But another'), S('e1', 'So you have')], 'It could not see you', xy=[960, 130], kind='big', fs=70, color='no'), word([S('e1', 'So you have'), '@end'], 'Keep away from the cloud', xy=[960, 130], kind='big hot', fs=70)]),)


def v5():
    v = AIR(F + '/v5', 1, 5, 'Method and recap', 'Five questions at every line', music=4, poster=64); S, E = v.S, v.E
    a1 = v.n('a1', 'You do not have to remember a hundred rules. Every time you come to a line on the chart, ask the same five questions. Do it every time, even at a line you have crossed a hundred times.')
    b1 = v.n('b1', 'One: which room is it? Two: must I talk to somebody, or ask for permission? Three: does my airplane have what it needs? Four: is the weather good enough? Five: is anything special going on today?', 'acs', 'phak-15')
    v.sh('SCENE', 'The same five questions', '3D: your Cessna comes toward the can around Aviationary Field; the words: every line, the same 5 questions',
         reg(cam((-13.5, -10.5, 5600), (-.6, .2, 2500), 50), [classD(-1)], {'you': pl((0, (-9.3, -5.9, 3000), 62), (E('a1', '$', .8), (-6.2, -4.3, 3000), 62), k=1.2)}, words=[word([S('a1', 'Every time you come'), S('a1', 'ask the same')], 'At every line on the chart', xy=[960, 140], kind='big', fs=74), word([S('a1', 'ask the same'), '@end'], 'The same 5 questions', xy=[960, 140], kind='big hot', fs=80)]), [a1], sfx=CRUISE)
    v.sh('LIST', 'The five questions', 'A list: which room, talk or permission, equipment, weather, anything special today',
         flat('sky', cards=[words([250, 130, 1420], [w(S('b1', 'One'), '1', 'Which room is it?', st=S('b1', 'which room')), w(S('b1', 'Two'), '2', 'Talk, or ask for permission?', st=S('b1', 'must I')), w(S('b1', 'Three'), '3', 'Does my airplane have what it needs?', st=S('b1', 'does my')), w(S('b1', 'Four'), '4', 'Is the weather good enough?', st=S('b1', 'is the weather')), w(S('b1', 'Five'), '5', 'Anything special today?', st=S('b1', 'is anything'))], .1, fs=64, cls='num')]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'Let us try it. You fly at 3,000 feet, and this dashed blue circle is ahead. Which room? D: the can around an airport with a tower.', 'aim-3-2-5', 'cug')
    c2 = v.n('c2', 'Talk? Yes, to the tower, before the line. Equipment? A radio. Weather? Clear, and you can see for miles. Special today? You checked before you took off: nothing.', 'cfr-91-129', 'aim-3-2-5', 'cfr-91-103')
    c3 = v.n('c3', 'Then call, get your answer, and fly in.', 'cfr-91-129')
    v.sh('TEACH', 'Try it on one line', 'The chart: your airplane flies toward the dashed blue circle; the five answers appear at the right; then it flies in',
         flat('sky', cards=[chart((-13, -8, 14, 8), hl=[hl([S('c1', 'this dashed'), S('c2', 'Talk?')], 'd-xyz')], you=cp((0, -9.2, -4.6, 62), (S('c1', 'Which room'), -6.6, -3.2, 62), (S('c3'), -5.4, -2.6, 62), (E('c3', '$', 1.2), -2.2, -.9, 62), s=1.05)), checks([1210, 100, 650], [ck(S('c1', 'D: the can'), 'Room: D'), ck(S('c2', 'Yes'), 'Talk: to the tower'), ck(S('c2', 'A radio'), 'Equipment: a radio'), ck(S('c2', 'Clear'), 'Weather: clear'), ck(S('c2', 'nothing'), 'Special: nothing')], S('c1', 'D: the can', -.3), fs=50)]), [c1, c2, c3], sfx=CRUISE)
    d1 = v.n('d1', 'And if one answer is no, or, I do not know? Then you do not cross the line. You go around it, over it, or under it, and you find out. Staying out is never wrong. And if you are not sure, you can always ask a controller.', 'aim-3-1-1', 'cfr-91-3')
    v.sh('TEACH', 'If one answer is no', '3D: the can around Aviationary Field; your Cessna turns and flies around it; the words: around, over or under',
         reg(cam((-11.5, -13.5, 7200), (.2, -.6, 2000), 50), [classD(-1)], {'you': pl((0, (-8.6, -4.6, 3000), 62), (S('d1', 'Then you'), (-6.2, -3.4, 3000), 62), (S('d1', 'You go around', .6), (-5.0, -4.6, 3000), 128, {'bank': 24}), (E('d1', '$', .8), (.8, -6.4, 3000), 98), k=1.2)}, words=[word([S('d1', 'Then you'), S('d1', 'You go around')], 'Do not cross', xy=[1400, 170], kind='big', fs=70, color='no'), word([S('d1', 'You go around'), '@end'], 'Around, over or under', xy=[1330, 170], kind='big', fs=66, color='ok')]), [d1], sfx=CRUISE)
    q = v.n('q', 'Three questions before we go on.', gap=.2)
    q1 = v.n('q1', 'Which letter is the thin layer on the ground?', wait=1.8); r1 = v.n('r1', 'G.', 'aim-3-3-1')
    q2 = v.n('q2', 'Which one is the upside-down cake around the busiest airports?', wait=1.8); r2 = v.n('r2', 'B.', 'aim-3-2-3')
    q3 = v.n('q3', 'Your altimeter says 3,000 feet. Is that above the ground, or above the sea?', wait=1.8); r3 = v.n('r3', 'Above the sea. MSL.', 'phak-8')
    sky = Six.base() + ''.join(Six.piece(k, name=False) for k in 'GEDCB'); lit = lambda k: Six.shape(k, on_=True, w_=14)
    sea = '<rect y="800" width="1920" height="280" fill="#3F93CE"/><path d="M0 800H1920" stroke="#fff" stroke-width="8"/><path d="M620 1080V800C700 700 760 640 900 640H1920V1080Z" fill="#6FA657"/><path d="M620 800C700 700 760 640 900 640H1920" fill="none" stroke="#A5D17B" stroke-width="12"/>'
    down = lambda x, y, col: f'<path d="M{x} 400V{y - 26}" stroke="{col}" stroke-width="12"/><path d="M{x - 24} {y - 40}L{x} {y - 6}L{x + 24} {y - 40}" fill="none" stroke="{col}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>'
    v.sh('LIST', 'Quick quiz', 'Three questions in front of drawings: the thin layer on the ground lights up: G; the upside-down cake lights up: B; an airplane over land and sea: the altimeter counts from the sea', flat('sky', marks=[html([.02, S('q3', None, -.05)], sky), html([S('q1', 'the thin'), S('q2')], lit('G')), html([S('r1'), S('q2')], tile('G', 1370, 420, s=230)), html([S('q2', 'the upside'), S('q3', None, -.05)], lit('B')), html([S('r2'), S('q3', None, -.05)], tile('B', 400, 452, s=190)),
             html([S('q3', None, .05), '@end'], sea + f'<g transform="translate(1000 330)">{sideplane(1.2)}</g>'), html([S('q3', 'above the ground'), S('r3')], down(1100, 632, '#14181B')), html([S('q3', 'or above'), '@end'], down(420, 794, '#14181B') + '<path d="M420 400H860" stroke="#14181B" stroke-width="8" stroke-dasharray="26 18"/>'), html([S('r3'), '@end'], down(420, 794, '#FF5E1A') + '<path d="M420 400H860" stroke="#FF5E1A" stroke-width="12" stroke-dasharray="26 18"/>')],
         words=[word([.1, S('q1')], '3 questions', xy=[1370, 300], kind='big', fs=84), word([S('q1'), S('q2')], 'The thin layer on the ground?', xy=[1370, 200], kind='big', fs=62), word([S('q2'), S('q3')], 'The upside-down cake?', xy=[1370, 200], kind='big', fs=66), word([S('q3'), '@end'], '3,000 ft above what?', xy=[960, 130], kind='big', fs=72), word([S('r3'), '@end'], 'The sea: MSL', xy=[420, 900], kind='big hot', fs=84)],
         cards=[turn([1040, 270, 680], E('q1', '$', .1), S('r1', None, -.1), text='Say the letter'), turn([1040, 270, 680], E('q2', '$', .1), S('r2', None, -.1), text='Say the letter'), turn([1180, 780, 680], E('q3', '$', .1), S('r3', None, -.1), text='Which one?')]), [q, q1, r1, q2, r2, q3, r3], sfx=QUIET)
    g = v.n('g', 'You have the big picture. Next, we walk through the rooms one by one, and we start at the bottom, with G.')
    v.sh('SCENE', 'Next: the first room', '3D: your Cessna over the farmland near Cedar Flats, low over the ground', reg(cam((-31, -5.4, 2700), (-27.6, 1.8, 2050), 56), [], {'you': pl((0, (-30.4, -1.2, 2450), 48), (12, (-29.2, -.1, 2450), 48), k=1.0)}, words=[word([S('g', 'with G'), '@end'], 'Next: G', xy=[960, 150], kind='big', fs=76, color='green')]), [g], sfx=CRUISE)
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or '12345'): globals()[f'v{k}']()
