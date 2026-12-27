"""Section 7, part 15: runway mistakes (5 videos, Dec 26 2026). python3 ap15.py [1..5]   writes 15-runway/v1..v5/video.json
The airport is Section 7's own (walkaround/src/ap/airports.json), so the pictures are the ones of Study: runway 18-36 at x 0 (36 at y 0, 18 at
y 1524), runway 9-27 at y 1000, Taxiway Alpha at x -120, the holding lines of 9-27 at y 962 and 1038, the land and hold short line on
runway 18-36 at y 962. Facts: PHAK chapter 14 (pp. 14-31 to 14-33), AIM 4-3-8, 4-3-11, 4-3-18, 2-3-5, 5-5-2; AFH chapter 9, p. 9-37; the Chart
Users' Guide (hot spots); Cessna 172S handbook (tire pressures, landing distance)."""
from pf import *  # noqa: F401,F403
from rx import scene, cam, go, at, HOLD, HOLD18, RWY18, FINAL, FIELD, dgm  # noqa: E402
from rx import seat as eye  # noqa: E402
F = '15-runway'
TWR, GND = 'Aviationary Tower, ', 'Aviationary Ground, '
LANE = 'Skylane Niner Three Kilo Echo'
STILL = lambda x, y, h, k=1.0, **kw: at(x, y, h, k=k, **kw)
SOUTH = cam((-170, 872, 26), (-104, 1000, 0), 62)              # behind you on Alpha, before runway 9-27
CROSSW = cam((-250, 830, 60), (-40, 1010, 0), 60)              # the crossing from the southwest
LEFTB = [830, 1060]


def brown(x, y, rx=120, ry=110): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="none" stroke="#fff" stroke-width="20" opacity=".9"/><ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="none" stroke="#8A5A2B" stroke-width="10"/>'
def plan(k=1.0):
    """the airport as a drawing, the way an airport diagram shows it: black runways, gray taxiways. Returns the svg and a function for places"""
    X = lambda x: round(700 + x * .58 * k); Y = lambda y: round(985 - y * .60 * k)
    r = lambda x0, y0, x1, y1, c: f'<rect x="{min(X(x0), X(x1))}" y="{min(Y(y0), Y(y1))}" width="{abs(X(x1) - X(x0))}" height="{abs(Y(y1) - Y(y0))}" fill="{c}"/>'
    t = lambda x, y, s, fs=44, c='#14181B', a='middle': f'<text x="{X(x)}" y="{Y(y)}" text-anchor="{a}" style="font:800 {fs}px Archivo;fill:{c}">{s}</text>'
    g = r(-132, -20, -108, 1540, '#9AA3A8') + ''.join(r(-120, y - 12, -15, y + 12, '#9AA3A8') for y in (8, 330, 640, 1180, 1516)) + r(-482, 628, -458, 1215, '#9AA3A8') + r(-470, 628, -120, 652, '#9AA3A8') + r(-560, 985, 400, 1015, '#14181B') + r(-18, 0, 18, 1524, '#14181B')
    g += t(0, 1550, '18') + t(0, -62, '36') + t(-625, 985, '9') + t(462, 985, '27') + t(-155, 480, 'A', 36, '#4A5358') + '<g transform="translate(1010 130)"><path d="M0 60V-40M-16 -14L0 -44L16 -14" stroke="#14181B" stroke-width="7" fill="none"/><text x="0" y="98" text-anchor="middle" style="font:800 34px Archivo;fill:#14181B">N</text></g>'
    return '<rect x="330" y="20" width="760" height="1040" rx="14" fill="#fff" stroke="#B9C6CE" stroke-width="3"/>' + g, X, Y


def tire(cx, cy, lift, s=3.1):
    """a tire on a wet runway, from the side: the drawing of Study (act-wet.js). lift 0: on the ground, 1: on top of the water"""
    y, w_ = 118 - 9 * lift, 10 + 6 * lift; import math
    bolts = ''.join(f'<circle cx="{16 * math.cos(math.radians(a)):.1f}" cy="{16 * math.sin(math.radians(a)):.1f}" r="3" fill="#8d959b"/>' for a in range(0, 360, 60))
    return (f'<g transform="translate({cx - 160 * s:.0f} {cy - 86 * s:.0f}) scale({s})"><rect x="0" y="150" width="320" height="22" fill="#6d7276"/><rect x="0" y="{150 - w_}" width="320" height="{w_}" fill="#7db6d6" opacity=".85"/>'
            f'<path d="M{206 + 6 * lift} 150 L{168 - 18 * lift} 150 Q190 {148 - 5 * lift} 222 {150 - w_ - 16 * lift - 4} Q236 {150 - w_ - 10 * lift} 258 {150 - w_} L258 150 Z" fill="#4f97bf" opacity="{.35 + .65 * lift:.2f}"/>'
            f'<g transform="translate(160 {y - 22})"><circle r="52" fill="#2b2f33"/><circle r="52" fill="none" stroke="#454b50" stroke-width="5" stroke-dasharray="9 7"/><circle r="25" fill="#d9dde0"/><circle r="7" fill="#6d7276"/>{bolts}</g></g>')


def v1():
    v = PF(F + '/v1', 15, 1, 'Why it matters', 'Hot spots: where airplanes meet by mistake', poster=40); S, E = v.S, v.E
    a1 = v.n('a1', 'At airports with a tower, it happens about 3 times every day: an airplane, a car or a person is on a runway where it should not be. This is called a runway incursion. Most of them are made by pilots.', 'phak-14-31')
    v.sh('SCENE', 'It happens every day', '3D: the Cessna on Alpha rolls over the holding line toward runway 9-27, while another airplane is about to land on it',
         scene(CROSSW, {'you': go((0, (-120, 930, 0), 0), ('@end', (-120, 985, 0), 0), k=1.5), 'oth': go((0, (330, 1000, 26), 270), ('@end', (60, 1000, 5), 270, {'pitch': 3}), k=2.6)}, words=[hot([S('a1', 'a runway incursion', -.1), '@end'], 'Runway incursion', y=130, fs=88)]), [a1], sfx=ROLL)
    svg, X, Y = plan()
    b1 = v.n('b1', 'It often happens at the same places. So the FAA marks these places on the airport diagram, with a brown circle and the letters H S. That means hot spot. A list tells you what goes wrong there.', 'cug-hs', 'phak-14')
    v.sh('TEACH', 'A hot spot on the diagram', 'An airport diagram; a brown circle with HS 1 appears where Taxiway Alpha crosses runway 9-27',
         flat('sky', marks=[html([.05, '@end'], svg), html([S('b1', 'with a brown', -.1), '@end'], brown(X(-120), Y(1000), 74, 66) + f'<path d="M{X(-120) - 66} {Y(1000) + 40}L{X(-120) - 96} {Y(1000) + 84}" stroke="#8A5A2B" stroke-width="7"/><text x="{X(-120) - 112}" y="{Y(1000) + 128}" text-anchor="middle" style="font:800 52px Archivo;fill:#8A5A2B">HS 1</text>')],
              words=[hot([S('b1', 'That means hot spot', -.1), S('b1', 'A list')], 'HS: hot spot', x=1500, y=400, fs=76), big([S('b1', 'A list', -.1), '@end'], 'Crossed without a clearance', x=1500, y=400, fs=50)]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'At our airport, it is here. You taxi north on Alpha to runway ~18. Everything is easy. And then runway 9, ~27 lies across your way.', 'aim-4-3-18')
    v.sh('TEACH', 'Our hot spot', '3D from behind the Cessna on Alpha: the runway lies across the taxiway, with its red sign and the holding line',
         scene(SOUTH, {'you': go((0, (-120, 886, 0), 0), ('@end', (-120, 938, 0), 0), k=1.3)}, words=[hot([S('c1', 'And then', -.1), '@end'], 'A runway across your way', y=130, fs=76)]), [c1], sfx=ROLL)
    d1 = v.n('d1', 'What do you do about it? 3 things. One: look at the diagram before you taxi, and find the hot spots on your way. Two: do your checklist later, when the airplane stands still. While you roll, your eyes are outside.', 'phak-14-31', 'phak-14-32')
    e1 = v.n('e1', 'Three: when you hear hold short, say it back. And before you cross any runway, look at both ends, also when you are cleared.', 'phak-14-31', 'phak-14-33', 'aim-4-3-18')
    v.sh('LIST', 'Three things', 'A list of three things to do at a hot spot', flat('warm', cards=[], words=[big([.1, '@end'], 'At a hot spot', y=190, fs=84), *rows([(S('d1', 'look at the diagram', -.1), '1. Find it on the diagram first'), (S('d1', 'do your checklist', -.1), '2. Checklists only when you stand still'), (S('e1', 'when you hear', -.1), '3. Say “hold short” back'), (S('e1', 'look at both', -.1), 'And look at both ends, always')], y=390, dy=150, fs=62)]), [d1, e1], sfx=QUIET)
    g1 = v.call('g1', 'gnd', [('n', ME + ','), ('c', 'cross runway two seven at Alpha.')], 'aim-4-3-18')
    f1 = v.n('f1', 'You are cleared to cross. But look to the right! An airplane is coming in to land.', 'phak-14-33', wait=.6)
    v.sh('WATCH', 'Cleared, but look', '3D from beside the holding line: the Cessna waits; from the right an airplane comes in to land on runway 27',
         scene(cam((-168, 938, 8), (60, 1003, 9), 60), {'you': STILL(-120, 951, 0, k=1.3), 'oth': go((0, (640, 1000, 36), 270), ('@end', (270, 1000, 15), 270), k=2.8)}, words=[hot([S('f1', 'But look', -.1), '@end'], 'Look!', y=130, fs=110)]), [g1, f1], sfx=ROLL)
    y1 = v.call('y1', 'you', [('n', GND + ME + ','), ('h', 'holding short of runway two seven, traffic on final.')], 'phak-14-33', 'aim-4-3-18')
    h1 = v.n('h1', 'You see something that the controller has missed. So you stay behind the line, and you tell them. That is not rude. That is your job.', 'phak-14-33')
    v.sh('WATCH', 'Stay, and say it', '3D: the other airplane lands and rolls by, while the Cessna stays behind the line',
         scene(cam((-168, 938, 8), (60, 1003, 9), 60), {'you': STILL(-120, 951, 0, k=1.3), 'oth': go((0, (270, 1000, 15), 270), (S('h1', 'You see', -.2), (60, 1000, 1.2), 270, {'pitch': 4}), ('@end', (-260, 1000, 0), 270), k=2.8)}, words=[hot([S('h1', 'So you stay', -.1), '@end'], 'Stay, and say it', y=130, fs=84)]), [y1, h1], sfx=ROLL)
    v.save()


def v2():
    v = PF(F + '/v2', 15, 2, 'How to', 'Are you on the right runway?', poster=46); S, E = v.S, v.E
    a1 = v.n('a1', 'In 2006, an airliner was cleared for takeoff on runway ~22. But the pilots lined up on runway ~26 without knowing it. That runway was much too short. The airplane crashed at its end.', 'phak-14-32')
    v.sh('SCENE', 'The wrong runway', 'A drawing: two runways begin close together, north is up, a long one named 22 and a short one named 26; an arrow goes to the short one',
         flat('sky', marks=[html([.05, '@end'], '<rect width="1920" height="1080" fill="#A9C686"/><path d="M0 760L620 1080H0ZM1500 0H1920V420ZM0 0H520L0 330Z" fill="#9BBB77"/><path d="M1240 1080L1920 700V1080Z" fill="#C9C489"/><g transform="translate(250 190)"><path d="M0 90V-60M-26 -30L0 -66L26 -30" stroke="#1d2427" stroke-width="10" fill="none" stroke-linejoin="round"/><text y="140" text-anchor="middle" style="font:800 44px Archivo;fill:#1d2427">N</text></g><g transform="rotate(180 960 590)"><g transform="rotate(38 700 880)"><rect x="664" y="140" width="72" height="760" fill="#3A4247"/><text x="700" y="880" text-anchor="middle" style="font:800 54px Archivo;fill:#fff">22</text></g><g transform="rotate(78 830 850)"><rect x="800" y="420" width="60" height="450" fill="#3A4247"/><text x="830" y="852" text-anchor="middle" style="font:800 46px Archivo;fill:#fff">26</text></g></g>'),
                            html([S('a1', 'the pilots lined', -.1), '@end'], '<path d="M1060 342L740 410" stroke="#FF5E1A" stroke-width="22" stroke-linecap="round"/><path d="M675 424L752 454L732 368Z" fill="#FF5E1A"/>')],
              words=[big([S('a1', 'runway ~22', -.1), S('a1', 'But the pilots')], 'Cleared: runway 22', x=1400, y=720, fs=60), hot([S('a1', 'runway ~26', -.1), '@end'], 'Lined up: runway 26', x=1400, y=720, fs=60)]), [a1], sfx=QUIET)
    b1 = v.n('b1', 'These were professionals. So it can happen to you, too. But 3 short looks stop it. You do them every time, before you push the throttle.', 'phak-14-32')
    v.sh('TEACH', 'Three looks', '3D: the Cessna waits at the holding line of runway 18', scene(HOLD18, {'you': STILL(-52, 1516, 90, k=1.4)}, words=[hot([S('b1', '3 short looks', -.1), '@end'], '3 looks before power', y=130, fs=84)]), [b1], sfx=ENGP)
    c1 = v.n('c1', 'Look one, at the holding line: the red sign. It says ~18. That is what the tower said. Good.', 'aim-2-3-8', 'acs-takeoff')
    v.sh('TEACH', 'One: the red sign', '3D: the red sign with 18 beside the holding line', scene(cam((-60, 1519, 2.1), (-40, 1525.5, 1.0), 44), {'you': STILL(-90, 1516, 90)}, words=[hot([S('c1', 'It says', -.1), '@end'], '1. The sign: 18', y=130, fs=84)]), [c1], sfx=ENGP)
    d1 = v.n('d1', 'Look two, on the runway: the big number ahead of you. ~18 again. And white lines, not yellow ones. Yellow would be a taxiway.', 'aim-2-3-2', 'phak-14-32')
    v.sh('TEACH', 'Two: the number', '3D: the white number 18 and the white stripes on the runway ahead', scene(cam((-4, 1376, 21), (0, 1292, 0), 50), {}, cams=[mvc(0, '@end', (-2, 1352, 15), (0, 1284, 0), 50, lin=True)], words=[hot([S('d1', '~18 again', -.1), '@end'], '2. The number: 18, in white', y=130, fs=76)]), [d1], sfx=ENGP)
    e1 = v.n('e1', 'Look three, inside: your heading. Runway ~18 means about 180 degrees. If your compass says 180, then all 3 agree. If one of them does not fit, you stop, and you ask the tower. Now, and only now: full power.', 'phak-14-32')
    v.sh('TEACH', 'Three: the heading', '3D from the seat: runway 18 ahead, and the heading indicator shows 180', scene(eye(0, 1504, 0, 180, yaw=6, pitch=-13, hfov=72, eye=[.12, -.13, 0]), {}, cams=[{'t0': S('e1', 'your heading', -.6), 't1': S('e1', 'your heading', .8), 'yaw': 3, 'pitch': -31, 'hfov': 27}], marks=[html([S('e1', 'If your', -.1), '@end'], '<circle cx="592" cy="738" r="292" fill="none" stroke="#fff" stroke-width="22" opacity=".85"/><circle cx="592" cy="738" r="292" fill="none" stroke="#FF5E1A" stroke-width="12"/>')], words=[hot([S('e1', 'your heading', -.1), S('e1', 'If your')], '3. The heading: about 180', y=130, fs=76), hot([S('e1', 'all 3 agree', -.1), '@end'], 'All 3 agree: go', y=130, fs=84)]), [e1], sfx=ENGP)
    f1 = v.n('f1', 'Do the same when you land. From far away, taxiway Alpha looks like a runway: long, gray, and it points the same way. So look for the number and the white stripes. You do not see them? Then it is not your runway.', 'phak-14-32', 'aim-2-3-2')
    v.sh('WATCH', 'The same when you land', '3D from the air, north of the airport: the runway and, beside it, Taxiway Alpha; arrows show which is which',
         scene(cam((-60, 2560, 165), (-60, 1300, 0), 24), {}, words=[at3([S('f1', 'taxiway Alpha', -.1), '@end'], 'Taxiway Alpha', [-120, 1500, 0], fs=54, dy=-120, dx=230), at3([S('f1', 'So look for', -.1), '@end'], 'Runway 18', [0, 1540, 0], fs=54, dy=-120, dx=-230)]), [f1], sfx=ENGP)
    v.ask('Your turn. The tower cleared you for runway ~18. You are lined up, and your compass shows 360. What do you do?', 'Stay where you are and tell the tower. 360 means that you look north, along runway ~36.', [('What do', 'Take off: I am cleared'), ('you do?', 'Stay, and tell the tower')], 1, head='Cleared: 18. Compass: 360', cites=['phak-14-32', 'phak-14-33'], pid='maya')
    v.save()


def v3():
    v = PF(F + '/v3', 15, 3, 'How it works', 'Land and hold short', poster=36); S, E = v.S, v.E
    LSH = cam((-120, 830, 58), (4, 1000, 0), 60)
    a1 = v.n('a1', '2 runways cross each other. The tower wants to use both at the same time. So it asks you: land on this one, but stop before the other one. That way, more airplanes can land in the same time. This is called land and hold short.', 'aim-4-3-11')
    v.sh('SCENE', 'Two runways at once', '3D from the southwest: the Cessna lands on runway 36, another airplane lands on the crossing runway',
         scene(cam((-420, -240, 260), (20, 760, 0), 56), {'you': go((0, (0, 60, 22), 0), ('@end', (0, 430, 0), 0), k=4), 'oth': go((0, (900, 1000, 48), 270), ('@end', (300, 1000, 8), 270), k=4)}, words=[hot([S('a1', 'This is called', -.1), '@end'], 'Land and hold short', y=130, fs=84)]), [a1], sfx=ENGP)
    g1 = v.call('g1', 'twr', [('n', ME + ','), ('r', 'runway three six, cleared to land,'), ('h', 'hold short of runway two seven,'), ('w', 'for crossing traffic, a Skylane.')], 'aim-4-3-11')
    b1 = v.n('b1', 'Where do you have to stop? On the runway, there are yellow lines, the same as on a taxiway. And beside it, there are red signs.', 'aim-2-3-5', 'aim-4-3-11')
    v.sh('TEACH', 'The line on the runway', '3D: yellow holding lines across runway 36 and red signs 9-27 beside it, before the crossing runway', scene(LSH, {}, cams=[mvc(S('b1'), S('b1', 'And beside', -.2), (-34, 918, 9), (6, 972, 0), 58)], words=[hot([S('b1', 'yellow lines', -.1), '@end'], 'Stop here', y=130, fs=84)]), [g1, b1], sfx=ENGP)
    c1 = v.n('c1', 'You may say yes or no. To say yes, you need one number: how much runway you have from the beginning to this line. It is called the available landing distance. Here, it is 3,100 feet. You find it in the Chart Supplement, or you ask the tower.', 'aim-4-3-11')
    svg, X, Y = plan(); yy = lambda y: Y(y)
    v.sh('TEACH', 'How much runway you have', 'The airport as a drawing: an orange arrow from the beginning of runway 36 to the line before runway 9-27', flat('sky', marks=[html([.05, '@end'], svg), html([S('c1', 'how much runway', -.1), '@end'], f'<path d="M{X(0) + 62} {Y(0)}V{Y(962) + 26}" stroke="#FF5E1A" stroke-width="16"/><path d="M{X(0) + 62} {Y(962)}l-22 40h44Z" fill="#FF5E1A"/><path d="M{X(0) - 30} {Y(962)}h110" stroke="#F5C21A" stroke-width="12"/>')],
         words=[big([S('c1', 'how much runway', -.1), S('c1', 'Here, it is')], 'Available landing distance', x=1500, y=470, fs=56), hot([S('c1', '3,100 feet', -.1), '@end'], '3,100 feet', x=1500, y=470, fs=96)]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'Now ask yourself 4 questions. Is it long enough for you, today, with some room? Can you see the runway well? Is the runway dry, and the wind good? And do you know exactly where to stop? One no is enough. Then you say unable.', 'aim-4-3-11')
    v.sh('LIST', 'Four questions', 'A list of four questions', flat('warm', words=[big([.1, '@end'], 'Can I say yes?', y=170, fs=84), *rows([(S('d1', 'Is it long', -.1), '1. Is it long enough for me, today?'), (S('d1', 'Can you see', -.1), '2. Can I see well?'), (S('d1', 'Is the runway', -.1), '3. Dry runway, good wind?'), (S('d1', 'And do you', -.1), '4. Do I know where to stop?'), (S('d1', 'One no', -.1), 'One no: “unable”')], y=350, dy=136, fs=62, hots=(4,))]), [d1], sfx=QUIET)
    e0 = v.n('e0', 'You say yes? Then it counts like every other clearance: only an emergency changes it. So you say the whole thing back.', 'aim-4-3-11')
    y1 = v.call('y1', 'you', [('r', 'Runway three six, cleared to land,'), ('h', 'hold short of runway two seven,'), ('n', ME + '.')], 'aim-4-3-11')
    f1 = v.n('f1', 'And you do it: land early, slow down, and leave the runway at the first taxiway that works, before the line. Can you not turn off in time? Then you stop at the line, and wait.', 'aim-4-3-11')
    v.sh('WATCH', 'Say it back, and do it', '3D: the Cessna slows down on runway 36 and turns off to the left on Alpha Three, before the yellow line', scene(cam((-96, 330, 24), (0, 190, 8), 60), cams=[mvc(S('f1', None, -1.2), S('f1', 'slow down', -.2), (-96, 560, 24), (-8, 690, 0), 66)], planes={'you': go((0, (0, 20, 14), 0, {'pitch': 2}), (S('y1', None, 1.5), (0, 140, 1), 0, {'pitch': 4}), (S('f1', None, -.6), (0, 250, 0), 0), (S('f1', 'slow down', -.1), (0, 500, 0), 0), (S('f1', 'at the first', -.1), (-2, 626, 0), 340), (S('f1', 'before the', .3), (-22, 640, 0), 275), ('@end', (-60, 640, 0), 270), k=1.5)}, words=[hot([S('f1', 'leave the runway', -.1), S('f1', 'Can you')], 'Off before the line', y=130, fs=84), big([S('f1', 'Then you stop', -.1), '@end'], 'Or stop at the line', y=130, fs=76)]), [e0, y1, f1], sfx=ROLL)
    v.save()


def v4():
    v = PF(F + '/v4', 15, 4, 'Practice', 'The word unable', poster=22); S, E = v.S, v.E
    a1 = v.n('a1', 'A controller is on your side. But a controller does not sit in your airplane. They do not know how fast you are, how tired you are, or how much you have learned. So the FAA gives you a strong word: unable.', 'phak-14-33', 'cfr-91-3')
    v.sh('SCENE', 'A strong word', 'In the Cessna: Maya listens to the radio and thinks', parked([M_('yoke', 'think')], PILOTC, words=[hot([S('a1', 'unable', -.1), '@end'], 'Unable', y=150, fs=120)]), [a1], sfx=CAB)
    g1 = v.call('g1', 'twr', [('n', ME + ','), ('r', 'runway three six, cleared to land,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-11')
    b1 = v.n('b1', 'You are a student, and you fly alone. The FAA says: student pilots should not take part in this. So what do you answer?', 'aim-4-3-11', wait=2.2)
    y1 = v.call('y1', 'you', [('u', 'Unable to hold short, student pilot,'), ('n', ME + '.')], 'aim-4-3-11', 'phak-14-33')
    g2 = v.call('g2', 'twr', [('n', ME + ','), ('r', 'roger, runway three six, cleared to land.')], 'aim-4-3-11')
    c1 = v.n('c1', 'You see? No argument. Now the words hold short are gone, so the whole runway is yours. You may roll over the yellow lines.', 'aim-4-3-11', 'aim-2-3-5')
    v.sh('WATCH', 'A student says no', '3D: the Cessna on final for runway 36; the words of the radio appear', scene(cam((-46, -590, 52), (6, -250, 14), 56), {'you': go((0, (0, -470, 36), 0), ('@end', (0, -300, 24), 0), k=2.0)}, cards=[v.reply([1130, 150, 640], 'b1', 'y1', 'Your turn: say it out loud')], words=[hot([S('c1', 'the whole runway', -.1), '@end'], 'The whole runway', y=130, fs=84)]), [g1, b1, y1, g2, c1], sfx=ENGP)
    d1 = v.n('d1', 'And if you said yes, and then it does not work? You come in too fast, you float, and the line comes closer. Do not brake like mad. Do not hope. Go around: full power, and climb.', 'aim-4-3-11', 'acs-lahso')
    y2 = v.call('y2', 'you', [('n', TWR + ME + ','), ('g', 'going around.')], 'aim-4-3-11')
    e1 = v.n('e1', 'You are always allowed to do this, also after you said yes. First you fly, and you stay away from the other airplane. Then you tell the tower, at once.', 'aim-4-3-11', 'acs-lahso')
    v.sh('WATCH', 'You can always go around', '3D from beside the runway: the Cessna floats over runway 36 and then climbs away', scene({'follow': 'you', 'p': [-13, -24, 5.5], 't': [2, 10, .5], 'hfov': 58}, {'you': go((0, (0, 420, 2.2), 0, {'pitch': 3}), (S('d1', 'Go around', -.1), (0, 600, 2.0), 0, {'pitch': 3}), (S('y2', None, .5), (0, 690, 9), 0, {'pitch': 9}), ('@end', (-6, 1050, 58), 0, {'pitch': 8}), k=1.0)}, words=[hot([S('d1', 'Go around', -.1), S('e1')], 'Go around', y=130, fs=96), big([S('e1', 'First you fly', -.1), '@end'], 'Fly first, then talk', y=130, fs=76)]), [d1, y2, e1], sfx=ENGP)
    f1 = v.n('f1', 'Unable also works on the ground, and for everything else: a turn that is too steep, a cloud in your way, a taxi route that you did not understand. Say unable, and say why in a few words. The controller will find another way.', 'phak-14-33', 'aim-4-4-1')
    v.sh('RECAP', 'It always works', 'A list of examples', flat('warm', words=[big([.1, '@end'], '“Unable”, and why', y=170, fs=84), *rows([(S('f1', 'a turn that', -.1), 'Unable, too steep for me'), (S('f1', 'a cloud', -.1), 'Unable, cloud ahead'), (S('f1', 'a taxi route', -.1), 'Unable, say the route again'), (S('f1', 'The controller', -.1), 'Then you get another way')], y=370, dy=150, fs=62)]), [f1], sfx=QUIET)
    v.save()


def v5():
    v = PF(F + '/v5', 15, 5, 'Common mistake', 'When the runway is wet', poster=26); S, E = v.S, v.E
    WET = dict(wet=True); RIDE = {'follow': 'you', 'p': [-11, -15, 3.4], 't': [1.5, 2, .9], 'hfov': 58}   # beside and ahead of you: the puddles come toward you
    a1 = v.n('a1', 'It has rained hard, and now you want to land. There is water on the runway. You touch down, you press the brakes, and nothing happens. Your airplane rolls on, just as fast. Why?', 'afh-9-37')
    v.sh('SCENE', 'The brakes do nothing', '3D from beside the wet runway with puddles: the Cessna touches down and rolls through the water', scene(RIDE, {'you': go((0, (0, 1410, 2.4), 180, {'pitch': 4}), (S('a1', 'You touch down', -.1), (0, 1300, .05), 180, {'pitch': 3}), (S('a1', 'you press', -.1), (0, 1275, 0), 180), ('@end', (0, 1150, 0), 180), k=1.0)}, **WET, words=[hot([S('a1', 'nothing happens', -.1), '@end'], 'The brakes do nothing', y=130, fs=84)]), [a1], sfx=ROLL)
    b1 = v.n('b1', 'Look at the tire. When it rolls slowly, it pushes the water to the side, and it touches the ground. Faster, the water cannot get away. It builds up in front of the tire. And then the tire climbs on top of it, and floats. No steering, no brakes. This is called hydroplaning.', 'afh-9-37')
    T1, T2, T3 = S('b1', 'Look at'), S('b1', 'Faster', -.1), S('b1', 'And then', -.1)
    v.sh('TEACH', 'The tire floats', 'A drawing of a tire from the side, three times: on the ground, with a wedge of water in front of it, and on top of the water', flat('white', marks=[html([.05, T2], tire(960, 560, 0)), html([T2, T3], tire(960, 560, .55)), html([T3, '@end'], tire(960, 560, 1)), html([.05, '@end'], '<path d="M1260 330h120m0 0l-30 -20m30 20l-30 20" stroke="#1d4e6e" stroke-width="9" fill="none"/>')],
         words=[big([S('b1', 'it touches', -.1), T2], 'It touches the ground', y=130, fs=72), big([T2, T3], 'The water builds up', y=130, fs=72), hot([S('b1', 'climbs on top', -.1), S('b1', 'This is called')], 'It floats', y=130, fs=88), hot([S('b1', 'hydroplaning', -.1), '@end'], 'Hydroplaning', y=130, fs=96)]), [b1], sfx=ROLL)
    c1 = v.n('c1', 'From which speed? There is a rule. Take the pressure in your main tires. For our Cessna it is 38 P S I. The square root of it is about 6.2. Times 8.6: about 53 knots. That is close to the speed at which you touch down!', 'afh-9-37', 'poh-tires')
    v.sh('TEACH', 'From which speed?', 'The rule in big numbers: 8.6 times the square root of 38 PSI is about 53 knots', flat('white', marks=[html([.05, '@end'], tire(560, 560, 1, 2.6))], words=[big([S('c1', '38 P S I', -.1), '@end'], '38 PSI', x=1420, y=300, fs=110), big([S('c1', 'The square root', -.1), '@end'], 'Square root: about 6.2', x=1420, y=480, fs=66), big([S('c1', 'Times 8.6', -.1), '@end'], '× 8.6', x=1420, y=640, fs=84), hot([S('c1', 'about 53', -.1), '@end'], 'About 53 knots', x=1420, y=840, fs=96)]), [c1], sfx=QUIET)
    d1 = v.n('d1', 'So what do you do? Take a long runway, into the wind. The best one has grooves, so the water runs off. Touch down as slowly as is safe. Then let the nosewheel down, and brake gently. The slower you are, the better the brakes work.', 'afh-9-37')
    e1 = v.n('e1', 'You do not get slower? Off the brakes, and raise the nose. Now the air brakes you. When you are slower, the tires touch again, and you brake again. And if the wheels slide, let go, so that they turn.', 'afh-9-37')
    v.sh('WATCH', 'What you do', '3D from beside the wet runway: the Cessna rolls with its nose high, the air slows it down, then the nose comes down', scene(RIDE, {'you': go((0, (0, 1420, 1.6), 180, {'pitch': 5}), (S('d1', 'Touch down', .8), (0, 1300, .03), 180, {'pitch': 5}), (S('d1', 'and brake', -.1), (0, 1220, 0), 180, {'pitch': 0}), (S('e1', 'Off the brakes', -.1), (0, 1120, 0), 180, {'pitch': 0}), (S('e1', 'Now the air', -.2), (0, 1095, 0), 180, {'pitch': 8}), (S('e1', 'When you are', .4), (0, 1055, 0), 180, {'pitch': 6}), ('@end', (0, 1010, 0), 180, {'pitch': 0}), k=1.0)}, **WET,
         words=[big([S('d1', 'Touch down', -.1), S('e1')], 'Slow, then brake gently', y=130, fs=76), hot([S('e1', 'Off the brakes', -.1), S('e1', 'When you are')], 'Off the brakes, nose up', y=130, fs=80), big([S('e1', 'you brake again', -.1), '@end'], 'Slower: brake again', y=130, fs=76)]), [d1, e1], sfx=ROLL)
    f1 = v.n('f1', 'And help the others. The tower may ask how the brakes were. Tell them, because the next pilot needs it. There are 4 main words: good, medium, poor, and nil. Nil means nothing. If you hear nil, you do not land there. You go somewhere else.', 'aim-4-3-8')
    v.sh('LIST', 'Tell the tower', 'Four words from good to nil', flat('warm', words=[big([.1, '@end'], 'Braking action', y=170, fs=84), *rows([(S('f1', 'good', -.1), 'Good'), (S('f1', 'medium', -.1), 'Medium'), (S('f1', 'poor', -.1), 'Poor'), (S('f1', 'and nil', -.1), 'Nil: do not land there')], y=360, dy=150, fs=76, hots=(3,))]), [f1], sfx=QUIET)
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or '12345'): globals()[f'v{k}']()
