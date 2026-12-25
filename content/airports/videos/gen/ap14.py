"""Section 7, part 14: the lights of an airport. python3 ap14.py [1..4]   Facts: AIM 2-1-2 to 2-1-10, 14 CFR 91.129(e)(3)."""
from pf import *  # noqa: F401,F403
F = '14-lights'
NLI = {'edge': 1, 'end': 1, 'taxi': 1}
SEATF = lambda **k: FOL([0, 0, 0], [0, 40, -2.6], 40, **k)
def nfld(cam_, plane=None, f=None, **kw): f = f or {}; return fld(cam_, plane, {**f, 'lights': {**NLI, **f.get('lights', {})}}, mood='night', **kw)
def lamps(x, y, reds, t, r=54):
    """the four lights beside the runway, large, as the pilot sees them"""
    g = f'<rect x="{x - 300}" y="{y - 92}" width="600" height="184" rx="30" fill="#22282D"/>'
    for i in range(4): c = '#E0332B' if i >= 4 - reds else '#FFFFFF'; g += f'<circle cx="{x - 204 + 136 * i}" cy="{y}" r="{r + 12}" fill="{c}" opacity=".25"/><circle cx="{x - 204 + 136 * i}" cy="{y}" r="{r}" fill="{c}"/>'
    return html(list(t), g)
def bars(x, y, up, down, t):
    """the two bars of a VASI: the far one looks higher"""
    g = f'<rect x="{x - 230}" y="{y - 190}" width="460" height="380" rx="30" fill="#22282D"/>'
    for k, c in ((-90, up), (90, down)):
        c = '#E0332B' if c == 'r' else '#FFFFFF'
        for i in (-1, 1): g += f'<circle cx="{x + i * 80}" cy="{y + k}" r="66" fill="{c}" opacity=".25"/><circle cx="{x + i * 80}" cy="{y + k}" r="54" fill="{c}"/>'
    return html(list(t), g)
def flash(x, y, c, t, r=90): return html(t, f'<circle cx="{x}" cy="{y}" r="{r * 1.35:.0f}" fill="{c}" opacity=".3"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>')


def v1():
    v = PF(F + '/v1', 14, 1, 'How it works', 'The colors at night', poster=74); S, E = v.S, v.E
    a1 = v.n('a1', 'It is night. The paint has disappeared. But look: the airport is full of lights. And every color has one meaning, always the same. There are 5 colors: white, yellow, green, red, and blue. Learn them, and the dark airport is easy.', 'aim-2-1-4', 'aim-2-1-10')
    v.sh('SCENE', 'An airport at night', '3D: the airport from above at night with all its lights', nfld(C_((-330, -420, 190), (-30, 480, 0), 52), None, {'cross': False}, cams=[mvc(0, '@end', (-240, -330, 150), (-30, 480, 0))], words=[hot([S('a1', 'every color', -.1), S('a1', 'There are 5')], 'Every color has one meaning', y=130, fs=76), *[big([S('a1', q, -.1), '@end'], n, x=x, y=130, fs=64) for q, n, x in (('white, yellow', 'White', 290), ('yellow, green', 'Yellow', 640), ('green, red', 'Green', 985), ('red, and', 'Red', 1290), ('and blue', 'Blue', 1590))]]), [a1], sfx=WINDP)
    b1 = v.n('b1', 'White: the edges of the runway. The white lights stand left and right, all the way down. You land between them. Near the end, they often turn yellow. Yellow says: careful, the runway ends soon. Only 2,000 feet are left. On a short runway, it is the last half.', 'aim-2-1-4')
    v.sh('TEACH', 'White, then yellow', '3D: along the runway at night: white lights left and right, farther on yellow lights', nfld(C_((0, 260, 12), (0, 420, 0), 58), None, {'cross': False, 'rw': {'aim': False}}, cams=[mvc(S('b1', 'Near the end', -.6), S('b1', 'Yellow says', .4), (0, 780, 12), (0, 940, 0))], words=[big([S('b1', 'the edges', -.1), S('b1', 'Near the end')], 'White: the edges', y=130, fs=84), hot([S('b1', 'they often turn', -.1), '@end'], 'Yellow: the end is near', y=130, fs=84)]), [b1], sfx=WINDP)
    c1 = v.n('c1', 'Green and red stand across the runway. You come in to land, and you see green: here, it begins. At the other end, you see red: here, it ends. It is the same row of lights. From outside, it is green. From the runway, it is red.', 'aim-2-1-4')
    v.sh('TEACH', 'Green begins, red ends', '3D: a row of green lights at the beginning of the runway; then the row of red lights at the end', nfld(C_((0, -120, 20), (0, 60, 0), 50), None, {'cross': False}, cams=[mvc(S('c1', 'At the other', -.2), S('c1', 'At the other', -.15), (0, 1392, 9), (0, 1500, 0), lin=True), mvc(S('c1', 'From outside', -.2), S('c1', 'From outside', -.15), (0, -120, 20), (0, 60, 0), lin=True), mvc(S('c1', 'From the runway', -.2), S('c1', 'From the runway', -.15), (0, 1392, 9), (0, 1500, 0), lin=True)],
        words=[big([S('c1', 'here, it begins', -.1), S('c1', 'At the other')], 'Green: here it begins', y=130, fs=84), hot([S('c1', 'here, it ends', -.1), S('c1', 'It is the same')], 'Red: here it ends', y=130, fs=84)]), [c1], sfx=WINDP)
    d1 = v.n('d1', 'Blue: the edges of the taxiway. And at some airports, there is a line of green lights in the middle of the taxiway. Easy: you follow the green. So where you see blue and green, you roll slowly.', 'aim-2-1-10')
    v.sh('TEACH', 'Blue: the taxiway', '3D: the Cessna on the taxiway between blue lights; then green lights in the middle', nfld(FOL([-8, -22, 9], [1, 22, -1], 56, turn=True), tax((0, -108, 60, 0), ('@end', -108, 112, 0), lin=True), {'cross': False, 'lights': {'green': [S('d1', 'there is a line', -.1), 1e6]}}, words=[big([S('d1', 'Blue', -.1), S('d1', 'And at some')], 'Blue: the taxiway', y=130, fs=84), hot([S('d1', 'you follow', -.1), '@end'], 'Follow the green', y=130, fs=84)]), [d1], sfx=ROLL)
    e1 = v.n('e1', 'Big runways have lights in the middle, too, and they count down for you. First: all white. When 3,000 feet are left: white and red, one after the other. And the last 1,000 feet: only red. So without one word, you know where you are.', 'aim-2-1-5')
    v.sh('TEACH', 'Lights that count down', '3D: the middle lights of a long runway: white, then red and white, then only red', nfld(C_((0, 240, 8), (0, 360, 0), 56), None, {'cross': False, 'ramp': False, 'rw': {'len': 2400, 'w': 45.7, 'aim': False}, 'lights': {'center': 1}, 'fields': [{'box': [-470, 1700, 520, 3000], 'kind': 'grass'}]}, cams=[mvc(S('e1', 'When 3,000', -.8), S('e1', 'white and red', .2), (0, 1500, 8), (0, 1620, 0)), mvc(S('e1', 'And the last', -.6), S('e1', 'only red', .2), (0, 2060, 8), (0, 2180, 0))], words=[big([S('e1', 'all white', -.1), S('e1', 'When 3,000')], 'All white', y=130, fs=84), big([S('e1', 'white and red', -.1), S('e1', 'And the last')], '3,000 feet left', y=130, fs=84), hot([S('e1', 'only red', -.1), '@end'], 'The last 1,000 feet', y=130, fs=84)]), [e1], sfx=WINDP)
    v.ask('Your turn. It is night, and you roll. Left and right of you, there are blue lights. Where are you?', 'On a taxiway. A runway has white lights at its edges.', [('Left and', 'On a runway'), ('there are blue', 'On a taxiway')], 1, head='Blue lights left and right', cites=['aim-2-1-10'], pid='sam')
    v.save()


def v2():
    v = PF(F + '/v2', 14, 2, 'How it works', 'Find the airport, and switch it on', poster=33); S, E = v.S, v.E
    a1 = v.n('a1', 'You fly at night, and you look for the airport. Below you, there are a thousand lights: houses, streets, cars. Which of them is the airport?', 'aim-2-1-9')
    BE = {'beacon': [-350, 330]}
    v.sh('SCENE', 'A thousand lights', '3D: a dark land with the lights of houses; far away, one light changes between white and green', nfld(C_((-500, -3000, 420), (-300, 300, 0), 46), None, {'cross': False, 'lights': {**BE, 'edge': 0, 'end': 0, 'taxi': 0}}, words=[big([S('a1', 'Which of', -.1), '@end'], 'Where is the airport?', y=130, fs=84)]), [a1], sfx=ENGP)
    b1 = v.n('b1', 'Look for a light that changes its color: white, green, white, green. That is the beacon of an airport. 2 quick whites, and then green? That is a military airport. White and yellow is an airport on water. And green, yellow, white: only for helicopters.', 'aim-2-1-9')
    t = lambda q, d=0: S('b1', q, d)
    W_, G_, Y_ = '#FFFFFF', '#22E36C', '#FFC62E'
    COL = ((290, 'Airport', (W_, G_), .3, .3, .95), (740, 'Military', (W_, W_, G_), t('2 quick whites', -.2), t('2 quick whites', -.2), .62), (1190, 'Water', (W_, Y_), t('White and yellow', -.2), t('White and yellow', -.2), .95), (1630, 'Helicopters', (G_, Y_, W_), t('And green, yellow', -.2), t('And green, yellow', -.2), .95))
    def later_(t0, d): return round(t0 + d, 2) if isinstance(t0, (int, float)) else later(t0, d)
    night = '<rect width="1920" height="1080" fill="#13203F"/>' + ''.join(f'<circle cx="{(k * 397) % 1920}" cy="{(k * 211) % 700}" r="{1.6 + k % 3}" fill="#DCE8FF" opacity=".55"/>' for k in range(46)) + '<path d="M0 900C300 850 620 905 960 880S1600 850 1920 890V1080H0Z" fill="#0A132B"/>' + ''.join(f'<circle cx="{(k * 173 + 40) % 1920}" cy="{930 + (k * 67) % 130}" r="4" fill="{("#FFD98A", "#FFF3D0")[k % 2]}" opacity=".8"/>' for k in range(40))
    tower = ''.join(f'<path d="M{x - 9} 300H{x + 9}L{x + 26} 880H{x - 26}Z" fill="#2B3A5E"/><rect x="{x - 40}" y="262" width="80" height="60" rx="14" fill="#3A4B75"/><circle cx="{x}" cy="290" r="20" fill="#55658F"/>' for x, *_ in COL)
    def strip(x, cs): n = len(cs); w = n * 92 + 28; return f'<rect x="{x - w / 2}" y="560" width="{w}" height="116" rx="26" fill="#0A132B" stroke="#55658F" stroke-width="4"/>' + ''.join(f'<circle cx="{x - (n - 1) * 46 + 92 * q}" cy="618" r="34" fill="{c}"/>' for q, c in enumerate(cs))
    fl = []
    for x, name, cs, t0, ts, w in COL:
        d = 0
        for r_ in range(9 if name == 'Airport' else 4 if name == 'Helicopters' else 5):
            for q, c in enumerate(cs): k = .95 if name == 'Military' and c == G_ else w; fl.append(flash(x, 290, c, [later_(t0, d), later_(t0, d + k)], r=74)); d += k + .02 + (.5 if q == len(cs) - 1 and name == 'Military' else 0)
    v.sh('TEACH', 'The beacon', 'Four beacon towers at night. Their lamps flash: white and green; two white and green; white and yellow; green, yellow and white', flat('sky', marks=[html([.02, '@end'], night + tower),
        *[html([ts if n != 'Airport' else t('white, green', -.1), '@end'], strip(x, cs)) for x, n, cs, t0, ts, w in COL], *fl],
        words=[big([.3, t('That is the beacon', -.1)], 'It changes its color', x=960, y=120, fs=78), hot([t('the beacon', -.1), '@end'], 'Airport', x=290, y=760, fs=60), big([t('a military', -.1), '@end'], 'Military', x=740, y=760, fs=60), big([t('an airport on water', -.1), '@end'], 'Water', x=1190, y=760, fs=60), big([t('only for', -.1), '@end'], 'Helicopters', x=1630, y=760, fs=60)]), [b1], sfx=ENGP)
    c1 = v.n('c1', 'You come closer. Where does the runway begin? At many airports, 2 bright white lights flash together, one left and one right of the beginning. They say: here I am! So you find the runway, even between many other lights. Their short name is R E I L.', 'aim-2-1-3')
    v.sh('TEACH', 'Two flashes', '3D: on the approach at night; two white lights flash left and right of the beginning of the runway', nfld(FOL([0, 0, 0], [0, 40, -3.0], 44), {**glide(1500, 1050), 'hide': '.'}, {'cross': False, 'lights': {'reil': [S('c1', 'flash together', -.3), 1e6]}}, words=[hot([S('c1', 'here I am', -.1), '@end'], 'Here I am!', y=130, fs=92)]), [c1], sfx=ENGP)
    d1 = v.n('d1', 'And if all is dark? At many airports without a tower, the lights sleep, and you wake them up yourself. With your radio! Set the frequency that you find in the Chart Supplement. Then press the microphone button 7 times, within 5 seconds. And there it is, your runway!', 'aim-2-1-8')
    k0 = S('d1', '7 times', .1)
    v.sh('WATCH', 'Click, click, click', '3D: a dark runway from the air; seven clicks, and its lights come on', nfld(FOL([0, 0, 0], [0, 40, -3.0], 44), {**glide(1900, 1450), 'hide': '.'}, {'cross': False, 'lights': {q: [S('d1', 'within 5', .55), 1e6] for q in ('edge', 'end', 'taxi')}}, words=[big([S('d1', 'the lights sleep', -.1), S('d1', 'Then press')], 'The lights sleep', y=130, fs=84), hot([S('d1', 'Then press', -.1), '@end'], '7 clicks in 5 seconds', y=130, fs=88)]), [d1], sfx=[*ENGP, *[{'name': 'click', 'at': S('d1', '7 times', .1 + .22 * i), 'gain_db': -12} for i in range(7)]])
    e1 = v.n('e1', '7 clicks: as bright as possible. 5 clicks: medium. 3 clicks: low. After that, the lights stay on for 15 minutes. So, just before your final approach, click again, even if the lights are on. Then you have the full 15 minutes.', 'aim-2-1-8')
    v.sh('LIST', '7, 5, 3', 'Three lines: 7 bright, 5 medium, 3 low; then 15 minutes', studio([who('maya', (0, 0), 172, 'talk', 'calm', look='cam')], (), STUDL, 'sky', cards=[letters([850, 200, 960], [L('7', 'As bright as possible', S('e1', '7 clicks', -.1)), L('5', 'Medium', S('e1', '5 clicks', -.1)), L('3', 'Low', S('e1', '3 clicks', -.1))], fs=58)], words=[big([S('e1', 'for 15 minutes', -.1), S('e1', 'So, just')], '15 minutes', x=1330, y=800, fs=84), hot([S('e1', 'click again', -.1), '@end'], 'Click again before you land', x=1330, y=800, fs=62)]), [e1], sfx=QUIET)
    v.ask('Your turn. It is dark, there is no tower, and you want all the light you can get. How many clicks?', '7 clicks, within 5 seconds.', [('there is no', '3 clicks'), ('and you want', '5 clicks'), ('How many', '7 clicks')], 2, head='All the light you can get', cites=['aim-2-1-8'], pid='maya')
    v.save()


def v3():
    v = PF(F + '/v3', 14, 3, 'How it works', 'Too high or too low? Ask the lights', poster=28); S, E = v.S, v.E
    a1 = v.n('a1', 'You come down to land. Are you too high? Too low? Your eyes can be wrong. But beside many runways, there are 4 lights that know it. They are called PAPI. Look to the left of the runway.', 'aim-2-1-2')
    PAL = {'cross': False, 'lights': {'papi': 1, 'big': 26}}
    v.sh('SCENE', 'Four lights', '3D from the seat of the pilot: the runway, and four lights at its left', fld(SEATF(), {**glide(1700, 1250), 'hide': '.'}, PAL, words=[big([S('a1', 'Too low', -.1), S('a1', 'But beside')], 'Too high? Too low?', y=130, fs=84), hot([S('a1', 'called PAPI', -.1), '@end'], 'PAPI', y=130, fs=110)]), [a1], sfx=ENGP)
    b1 = v.n('b1', 'Each light is white from above, and red from below. Now look. 2 white, 2 red: you are exactly right. You come down on a path of about 3 degrees. That is what you want to see, all the way. By day, you see these lights from about 5 miles away, and at night from up to 20.', 'aim-2-1-2')
    v.sh('TEACH', 'Two and two', '3D from the seat: two white and two red lights; the same large', fld(SEATF(), {**glide(1500, 1000), 'hide': '.'}, PAL, marks=[lamps(430, 250, 2, (S('b1', '2 white', -.1), '@end'))], words=[hot([S('b1', 'exactly right', -.1), '@end'], 'Exactly right', x=430, y=430, fs=68)]), [b1], sfx=ENGP)
    c1 = v.n('c1', 'More white? Then you are too high. 3 white: a little. 4 white: much too high. More red? Too low. 3 red: a little too low. And 4 red: danger! You are much too low. Stop going down, until you see 2 and 2 again.', 'aim-2-1-2')
    q = lambda s, d=-.1: S('c1', s, d)
    hh = lambda d, a: round(d * math.tan(math.radians(a)), 1); Y = lambda d: 305 - d
    trk = [(0, 0, Y(1400), hh(1400, 3.0)), (q('3 white', -.3), 0, Y(1330), hh(1330, 3.33)), (q('3 white', 1.0), 0, Y(1290), hh(1290, 3.33)), (q('4 white', -.2), 0, Y(1260), hh(1260, 3.75)), (q('4 white', 1.6), 0, Y(1200), hh(1200, 3.75)), (q('3 red', -.3), 0, Y(1100), hh(1100, 2.66)), (q('3 red', 1.2), 0, Y(1060), hh(1060, 2.66)), (q('And 4 red', -.2), 0, Y(1000), hh(1000, 2.25)), (q('Stop going', 0), 0, Y(860), hh(860, 2.25)), (q('2 and 2', 0), 0, Y(640), hh(640, 3.0)), ('@end', 0, Y(600), hh(600, 3.0))]
    v.sh('TEACH', 'More white, more red', '3D from the seat: the airplane gets too high, then too low; the lights change with it', fld(SEATF(), way(*[(*k, {'pitch': 0}) for k in trk], hide='.'), PAL, marks=[lamps(430, 250, 1, (q('3 white'), q('4 white'))), lamps(430, 250, 0, (q('4 white'), q('More red'))), lamps(430, 250, 3, (q('3 red'), q('And 4 red'))), lamps(430, 250, 4, (q('And 4 red'), q('2 and 2'))), lamps(430, 250, 2, (q('2 and 2'), '@end'))],
        words=[big([q('3 white'), q('4 white')], 'A little too high', x=430, y=430, fs=62), big([q('4 white'), q('More red')], 'Much too high', x=430, y=430, fs=62), big([q('3 red'), q('And 4 red')], 'A little too low', x=430, y=430, fs=62), hot([q('danger'), q('2 and 2')], 'Danger: too low', x=430, y=430, fs=62), big([q('2 and 2'), '@end'], 'Right again', x=430, y=430, fs=62)]), [c1], sfx=ENGP)
    d1 = v.n('d1', 'Some runways have an older kind. It is called VASI, with 2 rows, one behind the other. Here, the right picture is red over white. Red over red? Too low. White over white? Too high.', 'aim-2-1-2')
    p = lambda s, d=-.1: S('d1', s, d)
    v.sh('TEACH', 'The older kind: VASI', 'Drawing: two rows of lights: red over white, red over red, white over white', flat('sky', marks=[bars(960, 520, 'r', 'w', (p('with 2 rows'), '@end')), bars(400, 520, 'r', 'r', (p('Red over red'), '@end')), bars(1520, 520, 'w', 'w', (p('White over white'), '@end'))], words=[big([.1, p('called VASI')], 'An older kind', y=170, fs=100), big([p('called VASI'), '@end'], 'VASI', y=170, fs=100), hot([p('red over white'), '@end'], 'Right', x=960, y=810, fs=72), big([p('Too low'), '@end'], 'Too low', x=400, y=810, fs=72), big([p('Too high'), '@end'], 'Too high', x=1520, y=810, fs=72)]), [d1], sfx=QUIET)
    e1 = v.n('e1', 'Two rules. First, line up with the runway. Only then go down with the lights, because they protect you from hills and towers only straight before the runway, and only for the last 3 miles or so. And second: at an airport with a tower, you must stay on this path or above it, until you are ready to land.', 'aim-2-1-2', 'cfr-91-129e')
    v.sh('TEACH', 'Two rules', '3D: behind the Cessna: first in line with the runway, then down with the lights', fld(FOL([-2.9, -17, 4.6], [-2.9, 30, -4], 46), glide(2100, 1500), PAL, cards=[checks([70, 90, 760], [ck(S('e1', 'line up', -.1), '1: Line up first', True), ck(S('e1', 'you must stay', -.1), '2: Not below the path', True)], fs=58)]), [e1], sfx=ENGP)
    f1 = v.n('f1', 'Your turn. Look at the lights: 1 white, 3 red. What do you do?', wait=2.6)
    f2 = v.n('f2', 'I am a little too low. I go down less, until I see 2 white and 2 red.', 'aim-2-1-2')
    v.sh('LIST', 'Your turn', '3D from the seat: one white light, three red lights; a pause to think, then the answer', fld(SEATF(), {**glide(1300, 1010, ang=2.66), 'hide': '.'}, PAL, marks=[lamps(430, 250, 3, (S('f1', '1 white', -.1), '@end'))], cards=[v.reply([1130, 150, 640], 'f1', 'f2', 'Your turn: say it out loud')], words=[hot([S('f2', 'too low', -.1), '@end'], 'A little too low: go down less', y=960, fs=68)]), [f1, f2], sfx=ENGP)
    v.save()


def v4():
    v = PF(F + '/v4', 14, 4, 'Watch out', 'Red lights: do not cross', poster=44); S, E = v.S, v.E
    a1 = v.n('a1', 'The most dangerous place on the ground is the holding line, because behind it, airplanes are fast. So, at some airports, there are extra lights, just before the runway. One kind only warns you. The others say: stop! We look at them, one by one.', 'aim-2-1-10', 'aim-2-1-6')
    HC = C_((-93, 509, 6.5), (-52, 522, 0), 58); TB = lambda *k: tax(*k)
    v.sh('SCENE', 'Behind this line', '3D at night: the holding line; an airplane takes off behind it', nfld(HC, way((0, 0, 200, 0, {'hdg': 0}), (4, 0, 330, 0, {'hdg': 0}), (8, 0, 720, 6, {'hdg': 0, 'pitch': 8}), ('@end', 0, 1500, 60, {'hdg': 0, 'pitch': 8})), {'cross': False}, words=[hot([S('a1', 'airplanes are fast', -.1), S('a1', 'So, at some')], 'Behind it, airplanes are fast', y=130, fs=76)]), [a1], sfx=ENGP)
    b1 = v.n('b1', 'Yellow lights that flash, left and right of the taxiway. Those are runway guard lights. They say: wake up! Here comes a runway. They do not say stop, and they do not say go. You still need your clearance.', 'aim-2-1-10')
    G = {'guard': [[-66, 520, 90]]}
    v.sh('TEACH', 'Yellow flashes: wake up', '3D at night: the Cessna at the holding line, yellow lights flash left and right', nfld(HC, tax((0, -92, 520, 90), (3.5, -69, 520, 90), ('@end', -69, 520, 90)), {'cross': False, 'lights': G}, words=[hot([S('b1', 'wake up', -.1), S('b1', 'They do not')], 'Wake up: a runway', y=130, fs=84), big([S('b1', 'You still', -.1), '@end'], 'You still need the clearance', y=130, fs=72)]), [b1], sfx=ROLL)
    c1 = v.n('c1', 'A row of red lights across the taxiway: the stop bar. Red means stop, always. And now listen well. Even if the controller says cross the runway, you never cross a red stop bar. You stay, and you tell the controller. When it is right, the red lights go off.', 'aim-2-1-10')
    v.sh('TEACH', 'The stop bar', '3D at night: a row of red lights across the taxiway; at the end they go off', nfld(HC, tax((0, -69, 520, 90), ('@end', -69, 520, 90)), {'cross': False, 'lights': {**G, 'stop': [[-63, 520, 90]], 'stopOn': [0, S('c1', 'the red lights go', .3)], 'green': [S('c1', 'the red lights go', .5), 1e6]}}, words=[hot([S('c1', 'the stop bar', -.1), S('c1', 'Even if')], 'Stop bar: red is stop', y=130, fs=84), hot([S('c1', 'you never cross', -.1), S('c1', 'When it')], 'Never cross red', y=130, fs=92)]), [c1], sfx=ROLL)
    d1 = v.n('d1', 'Red lights in a line, along the middle of your taxiway? They come on by themselves, when somebody is fast on the runway, or about to land. No person pushes a button. It is a computer that watches. Red: stay where you are.', 'aim-2-1-6')
    v.sh('TEACH', 'Red lights along the way', '3D at night: a line of red lights from the holding line to the runway; an airplane races past', nfld(HC, way((0, 0, 60, 0, {'hdg': 0}), (S('d1', 'when somebody', -.5), 0, 120, 0, {'hdg': 0}), (S('d1', 'No person', .4), 0, 620, 0, {'hdg': 0}), ('@end', 0, 1500, 40, {'hdg': 0, 'pitch': 6})), {'cross': False, 'lights': {'rel': [S('d1', 'Red lights', -.1), 1e6]}}, words=[big([S('d1', 'by themselves', -.1), S('d1', 'Red: stay')], 'They come on by themselves', y=130, fs=72), hot([S('d1', 'Red: stay', -.1), '@end'], 'Stay where you are', y=130, fs=84)]), [d1], sfx=ENGP)
    e1 = v.n('e1', 'The same system watches on the runway. You stand there, ready for takeoff. In front of you, 2 long rows of red lights come on. Somebody is on your runway, or will cross it. Do not take off. Tell the tower.', 'aim-2-1-6')
    v.sh('TEACH', 'Red lights on the runway', '3D at night: the Cessna on the runway, two long rows of red lights before it', nfld(C_((-9, 30, 6), (3, 130, 0), 58), tax((0, 0, 58, 0), ('@end', 0, 58.2, 0)), {'cross': False, 'lights': {'thl': [S('e1', '2 long rows', -.1), 1e6]}}, words=[hot([S('e1', 'Do not take', -.1), '@end'], 'Do not take off', y=130, fs=96)]), [e1], sfx=ENGP)
    v.ask('Your turn. The red lights before you go off. The controller has said nothing yet. May you go?', 'No. Lights that go off are not a clearance. Only the controller can say go.', [('The controller', 'Yes, it is dark now'), ('May you', 'No, I wait for the words')], 1, head='The red lights go off', cites=['aim-2-1-6'], pid='lee')
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or '1234'): globals()[f'v{k}']()
