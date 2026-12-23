"""Section 7 (Airports and Radio Communication) videos, part 8: airports without a tower (5 videos). Writes 08-no-tower/v1..v5/video.json.
Facts: AIM 2-1-8, 4-1-9, 4-3-3; AC 90-66C (June 6, 2023) 9.4 to 11.10; 14 CFR 91.113, 91.126."""
import math, sys
from rx import *
F = '08-no-tower'
CF, CFE = 'Cedar Flats traffic, ', 'Cedar Flats.'
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind=kw.pop('kind', 'big'), fs=60, **kw)
R = 1535
def side(t, text, y, **kw): return word(t, text, xy=[R, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 54), **kw)
def talk(y=60, h=900, **kw): return chat([1190, y, 690], h, fs=kw.pop('fs', 42), **kw)


class Cedar:
    """Cedar Flats from above: runway 15-33 at its real angle, north up; both patterns are on the east side. num: the end you land on.
    The runway, the taxiways and the ramp are to scale (px per metre); the pattern is drawn closer than it is flown."""
    def __init__(s, num='33', cx=455, cy=610, half=230, ext=150, w=290, box=(60, 50, 1080, 980)):
        s.num, s.cx, s.cy, s.box, s.k, s.half = num, cx, cy, box, half / 518.2, half; s.h = {'33': 330, '15': 150}[num]; s.right = num == '33'
        a = math.radians(s.h); u = (math.sin(a), -math.cos(a)); n = (math.sin(math.radians(60)), -math.cos(math.radians(60))); s.u, s.n = u, n
        q = lambda al, ac=0: (cx + u[0] * al + n[0] * ac, cy + u[1] * al + n[1] * ac); s.q = q; L = half + ext
        s.PT = {'dep': (q(half - 40), q(L)), 'xw': (q(L), q(L, w)), 'dw': (q(L, w), q(-L, w)), 'base': (q(-L, w), q(-L)), 'fin': (q(-L), q(-half))}
        s.HDG = {'dep': s.h, 'xw': 60, 'dw': (s.h + 180) % 360, 'base': 240, 'fin': s.h}; m = q(0, w); s.eh = (s.HDG['dw'] + (45 if s.right else -45)) % 360; e = math.radians(s.eh); s.PT['in'] = ((m[0] - math.sin(e) * 250, m[1] + math.cos(e) * 250), m); s.HDG['in'] = s.eh
    def xy(s, x, y): return s.cx + x * s.k, s.cy - y * s.k                      # a place at the airport, metres east and north
    def at(s, k, u=.5): (x1, y1), (x2, y2) = s.PT[k]; return x1 + (x2 - x1) * u, y1 + (y2 - y1) * u
    def mv(s, t, k, u=.5): return mv(t, s.at(k, u), s.HDG[k])
    def poly(s, P, w=None, col='#8C979E', fill='none'):
        d = 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in (s.xy(*p) for p in P)); return f'<path d="{d}{"Z" if fill != "none" else ""}" fill="{fill}" stroke="{col}" stroke-width="{w or 0}" stroke-linejoin="round"/>'
    def base(s, ghost=True):
        x, y, w_, h = s.box; g = f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="22" fill="#CFE3B4"/>'
        for a, b, c, d, f in ((.03, .16, .2, .2, '#BFD9A0'), (.66, .05, .3, .2, '#DCE9BE'), (.03, .68, .24, .26, '#DCE9BE'), (.7, .68, .27, .27, '#BFD9A0')): g += f'<rect x="{x + a * w_:.0f}" y="{y + b * h:.0f}" width="{c * w_:.0f}" height="{d * h:.0f}" fill="{f}"/>'
        if ghost: p = [s.PT[k][1] for k in ('dep', 'xw', 'dw', 'base')]; g += '<path d="M' + 'L'.join(f'{a:.0f} {b:.0f}' for a, b in [s.q(0), *p, s.q(0)]) + '" fill="none" stroke="#fff" stroke-width="15" stroke-linejoin="round" stroke-dasharray="26 22"/>'
        z = s.half / 230; g += s.poly([(-346, 399), (172, -499)], 15 * z) + s.poly([(-346, 399), (-259, 449)], 15 * z) + s.poly([(-87, -50), (0, 0)], 15 * z) + s.poly([(172, -499), (259, -449)], 15 * z) + s.poly([(-121, -1), (-61, -105), (-166, -165), (-226, -61)], 0, fill='#8C979E')
        bx, by = s.xy(-190, -130); g += f'<g transform="translate({bx:.0f} {by:.0f}) rotate(-30) scale({z:.2f})"><rect x="-17" y="-26" width="34" height="52" fill="#F4F1EA" stroke="#14181B" stroke-width="4"/></g>'
        A, B = s.xy(-259, 449), s.xy(259, -449); g += f'<line x1="{A[0]:.0f}" y1="{A[1]:.0f}" x2="{B[0]:.0f}" y2="{B[1]:.0f}" stroke="#39424A" stroke-width="{46 * z:.0f}"/>'
        g += f'<line x1="{A[0] + 45 * z:.0f}" y1="{A[1] + 78 * z:.0f}" x2="{B[0] - 45 * z:.0f}" y2="{B[1] - 78 * z:.0f}" stroke="#fff" stroke-width="5" stroke-dasharray="24 18"/>'
        for n_, (px, py), rot, sg in (('15', A, 150, 1), ('33', B, 330, -1)): g += f'<text transform="translate({px + sg * 15 * z:.0f} {py + sg * 26 * z:.0f}) rotate({rot}) scale({z:.2f})" y="13" text-anchor="middle" style="font:850 37px Archivo;fill:#fff">{n_}</text>'
        nx, ny = x + 70, y + 76; return g + f'<circle cx="{nx}" cy="{ny}" r="46" fill="#fff" stroke="#14181B" stroke-width="5"/><path d="M{nx} {ny - 38} L{nx + 13} {ny - 12} L{nx - 13} {ny - 12}Z" fill="#FF5E1A"/><text x="{nx}" y="{ny + 26}" text-anchor="middle" style="font:850 40px Archivo;fill:#14181B">N</text>'
    def leg(s, k, col='#1D5FA8', name=None, w_=20, dx=0, dy=0, size=44):
        (x1, y1), (x2, y2) = s.PT[k]; a = math.degrees(math.atan2(y2 - y1, x2 - x1)); g = ''
        for c, w2 in (('#fff', w_ + 14), (col, w_)): g += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{c}" stroke-width="{w2}" stroke-linecap="round"/>'
        mx, my = x1 + (x2 - x1) * .6, y1 + (y2 - y1) * .6; g += f'<path transform="translate({mx:.0f} {my:.0f}) rotate({a:.0f})" d="M-24 -34L30 0L-24 34Z" fill="{col}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>'
        return g + (s.pill(k, name, col, size, dx, dy) if name else '')
    def pill(s, k, name, col='#1D5FA8', size=44, dx=0, dy=0):
        x, y = s.at(k, .5); w2 = len(name) * size * .6 + 44; x, y = min(x + dx, s.box[0] + s.box[2] - w2 / 2 - 12), y + dy; return f'<rect x="{x - w2 / 2:.0f}" y="{y - size * .84:.0f}" width="{w2:.0f}" height="{size * 1.44:.0f}" rx="13" fill="#fff" stroke="{col}" stroke-width="5"/><text x="{x:.0f}" y="{y + size * .25:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{col}">{name}</text>'
C33, C15 = Cedar('33'), Cedar('15'); GND = Cedar('33', cx=600, cy=545, half=430)       # GND: closer, for taxiing
SKYC, LANEC, CESC = '#0B6B7A', '#9A6A00', '#A83A2C'          # the others, in the colors of their words: Skyhawk 6LM, Skylane 3KE, Cessna 5TG
def tag(x, y, s, col, size=36):
    w2 = len(s) * size * .6 + 34; return f'<rect x="{x - w2 / 2:.0f}" y="{y - size * .84:.0f}" width="{w2:.0f}" height="{size * 1.44:.0f}" rx="10" fill="#fff" stroke="{col}" stroke-width="5"/><text x="{x:.0f}" y="{y + size * .25:.0f}" text-anchor="middle" style="font:800 {size}px Archivo;fill:{col}">{s}</text>'
def two_fields():
    """two airports a few miles apart, both on 122.8"""
    g = '<rect x="60" y="50" width="1080" height="980" rx="22" fill="#CFE3B4"/>' + ''.join(f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" fill="{c}"/>' for x, y, w_, h, c in ((90, 90, 250, 200, '#BFD9A0'), (760, 110, 330, 200, '#DCE9BE'), (100, 740, 300, 240, '#DCE9BE'), (800, 720, 280, 260, '#BFD9A0'), (480, 430, 190, 170, '#E9E3BD')))
    for x, y, a, n in ((340, 390, 150, 'Cedar Flats'), (860, 620, 90, 'Willow Creek')):
        dx, dy = math.sin(math.radians(a)) * 88, -math.cos(math.radians(a)) * 88; g += f'<line x1="{x - dx:.0f}" y1="{y - dy:.0f}" x2="{x + dx:.0f}" y2="{y + dy:.0f}" stroke="#14181B" stroke-width="26"/><line x1="{x - dx * .85:.0f}" y1="{y - dy * .85:.0f}" x2="{x + dx * .85:.0f}" y2="{y + dy * .85:.0f}" stroke="#fff" stroke-width="4" stroke-dasharray="16 12"/>' + tag(x, y + 142, n, '#14181B', 40) + tag(x, y + 208, '122.8', '#B0247A', 40)
    return g
ROWS = [row(1, 'Airport + traffic', 'ap', 'green'), row(2, 'Who you are', 'you', 'hot'), row(3, 'Where you are', 'pos', 'blue'), row(4, 'What you will do', 'want', 'violet'), row(5, 'Airport again', 'ap2', 'green')]


def v1():
    v = RX(F + '/v1', 8, 1, 'Start here', 'No tower: pilots talk to pilots', music=0, poster=60.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Look at this airport. There is no tower. So who tells you when you may take off, and when you may land? Nobody. You decide.', 'aim-4-1-9', 'ac-90-66c', 'cfr-91-3')
    v.sh('SCENE', 'No tower here', '3D: Cedar Flats from the air: one runway, a small ramp, no tower', scene(CEDAR, {'p1': go((0, (190, -330, 105), 330), (16, (60, -105, 120), 330), k=4)}, ap='KXYW', wind=[320, 8], words=[top([S('a1', 'Nobody'), '@end'], 'You decide')]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'But you are not alone here. So all the pilots share one frequency, and tell each other where they are, and what they do next. That shared frequency is called the {CTAF|see taff}.', 'aim-4-1-9', 'ac-90-66c')
    v.sh('TEACH', 'One shared frequency', 'One wide lane named CTAF 122.8 with four airplanes on it: everyone hears everyone',
         flat('sky', cards=[lanes([130, 240, 1660], [lane('CTAF', '122.8', 'violet')], [tok('you', 0, .12, 'You', icon='plane'), tok('p1', 0, .36, 'Skyhawk', icon='plane'), tok('p2', 0, .62, 'Skylane', icon='plane'), tok('p3', 0, .88, 'Cessna', icon='plane')], h=230, lh=230)],
              talk=[{'id': 'q1', 'who': 'you', 't0': S('b1', 'where they'), 't1': S('b1', 'and what'), 'parts': [], 'strip': False, 'lane': 0}, {'id': 'q2', 'who': 'p2', 't0': S('b1', 'and what', .3), 't1': S('b1', 'That shared', -.3), 'parts': [], 'strip': False, 'lane': 0}],
              words=[word([S('b1', 'one frequency'), S('b1', 'That shared')], 'Everyone hears everyone', xy=[960, 720], kind='big', fs=72), word([S('b1', 'That shared'), '@end'], 'CTAF: the shared frequency', xy=[960, 720], kind='big hot', fs=72)]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'So your calls change a little. Listen for five parts.', gap=.3)
    y1 = v.call('y1', 'you', [('ap', 'Cedar Flats traffic,'), ('you', ME + ','), ('pos', 'one zero miles north, three thousand five hundred,'), ('want', 'inbound for landing runway three three,'), ('ap2', 'Cedar Flats.')], 'aim-4-1-9')
    c2 = v.n('c2', 'Traffic means: everyone who is flying here.', 'aim-4-1-9', 'pcg')
    v.sh('TEACH', 'A call to everyone: five parts', 'Five colored rows fill in as the call is heard: the airport and the word traffic, who you are, where you are, what you will do, the airport again', flat('sky', cards=[build([110, 100, 1700], ROWS, t=S('y1', None, -.6), fs=60, id='y1')], words=[word([S('c1'), S('c1', 'Listen for', -.1)], 'Your calls change', xy=[960, 520], kind='big', fs=110), word([S('c1', 'Listen for'), S('y1', None, -.6)], '5 parts', xy=[960, 520], kind='big', fs=110)]), [c1, y1, c2], sfx=CABIN)
    d1 = v.n('d1', 'Why the name of the airport two times? Because other airports {use|yooz} the same frequency. Listen.', 'aim-4-1-9', 'ac-90-66c', gap=.3)
    p1 = v.call('p1', 'p4', [('x', '...final, runway one five.')], name='Somebody')
    d2 = v.n('d2', 'Final where? Here, or over there? Now with the name.', gap=.3)
    p2 = v.call('p2', 'p1', [('x', SKY + ', final, runway one five,'), ('ap', 'Cedar Flats.')], 'aim-4-1-9', hl=['ap:hg'])
    d3 = v.n('d3', 'So it is the first word, and the last word, of every call.', 'aim-4-1-9')
    v.sh('TEACH', 'Say the airport twice', 'A map with two airports that share the frequency 122.8: a call without a name leaves a question mark on both, then a call with the name marks one of them',
         flat('sky', marks=[html([.05, '@end'], two_fields()), html([S('p1'), S('p2', 'Cedar')], ''.join(f'<circle cx="{x}" cy="{y}" r="58" fill="#FF5E1A" stroke="#fff" stroke-width="9"/><text x="{x}" y="{y + 27}" text-anchor="middle" style="font:850 78px Archivo;fill:#14181B">?</text>' for x, y in ((340, 235), (860, 500)))), html([S('p2', 'Cedar'), '@end'], '<circle cx="340" cy="400" r="150" fill="none" stroke="#fff" stroke-width="26"/><circle cx="340" cy="400" r="150" fill="none" stroke="#1E7A46" stroke-width="14"/>')],
              cards=[talk(60, 560)], words=[side([S('d3', 'the first'), '@end'], 'First word, last word', 760)]), [d1, p1, d2, p2, d3], sfx=CABIN)
    e1 = v.n('e1', 'And then? Often, nobody answers. That is normal. You did not ask for anything. You told them. The FAA calls that: self-announce. And nobody here will ever say: cleared to land.', 'aim-4-1-9', 'ac-90-66c')
    v.sh('TEACH', 'You tell, you do not ask', '3D: your Cessna in the air near the airport; the words: silence is normal, you tell, you do not ask',
         scene(cam((-560, -330, 190), (-254, -108, 78), 56), {'you': go((0, (-505, -262, 166), 40), (22, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', wind=[320, 8], words=[word([S('e1', 'That is normal'), '@end'], 'Silence is normal', xy=[1370, 260], kind='big', fs=60), word([S('e1', 'You told'), '@end'], 'You tell. You do not ask.', xy=[1370, 410], kind='big hot', fs=60), word([S('e1', 'The FAA'), '@end'], 'Self-announce', xy=[1370, 560], kind='big', fs=60), word([S('e1', 'And nobody'), '@end'], 'Nobody says: cleared', xy=[1370, 710], kind='big', fs=60)]), [e1], sfx=CRUISE)
    f1 = v.n('f1', 'Your turn. You are ten miles south of Cedar Flats, at three thousand five hundred. You want to land on runway three three. Tell everyone.', wait=7.6)
    y2 = v.call('y2', 'you', [('x', CF + ME + ', one zero miles south, three thousand five hundred, inbound for landing runway three three, ' + CFE)], 'aim-4-1-9')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; the facts, a ring that runs down, and then the call',
         scene(cam((-560, -330, 190), (-254, -108, 78), 56), {'you': go((0, (-505, -262, 166), 40), (34, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', wind=[320, 8], cards=[terms([950, 70, 900], t=S('f1', 'You are ten', -.2), fs=46, items=[term(S('f1', 'You are ten'), '10 miles south'), term(S('f1', 'at three thousand'), '3,500 feet'), term(S('f1', 'You want'), 'Landing, runway 33')]), turn([950, 520, 900], E('f1', '$', .1), S('y2', None, -.1), text='Your turn: tell everyone')], strips=True), [f1, y2], sfx=[*CABIN, beep(E('f1', '$', .1))])
    v.save()


HOLD33 = cam((184, -446, 6.5), (262, -512, 3), 64)            # behind your left wing at the hold line of runway 33: the final approach ahead to the right
AT33 = dict(x=220, y=-471.5, hdg=60)


def v2():
    v = RX(F + '/v2', 8, 2, 'Watch it done', 'Leaving: say it before you do it', music=1, poster=50.0); S, E = v.S, v.E
    a1 = v.n('a1', 'You are on the ramp at Cedar Flats. The engine runs. First, listen to the weather. Then turn to the {CTAF|see taff}, and only listen for a while. Who is here? Which runway are they using?', 'aim-4-1-9', 'ac-90-66c')
    v.sh('SCENE', 'First, only listen', '3D: your Cessna on the small ramp of Cedar Flats; the steps weather, CTAF, listen appear',
         scene(CEDARR, {'you': at(-122, -60, 60, k=2.2)}, ap='KXYW', wind=[320, 8], words=[word([S('a1', 'listen to the weather'), '@end'], '1  Weather', xy=[420, 140], kind='big', fs=58), word([S('a1', 'Then turn'), '@end'], '2  CTAF', xy=[930, 140], kind='big', fs=58), word([S('a1', 'and only'), '@end'], '3  Listen first', xy=[1470, 140], kind='big', fs=58)]), [a1], sfx=RAMPS)
    b1 = v.n('b1', 'The wind is from the north-west, so you want runway three three, into the wind. Before you roll, make the first call.', 'aim-4-1-9', gap=.3)
    y1 = v.call('y1', 'you', [('ap', CF.strip()), ('x', ME + ','), ('pos', 'at the ramp,'), ('want', 'taxiing to runway three three,'), ('ap2', CFE)], 'aim-4-1-9', hl=['pos:hb', 'want:hv'])
    b2 = v.n('b2', 'Nobody has to agree. You check with your own eyes, and you go. And you keep listening.', 'ac-90-66c')
    v.sh('TEACH', 'Call one: before you taxi', 'Cedar Flats from above: your airplane taxis from the ramp along the taxiway to the start of runway 33',
         flat('sky', marks=[html([.05, '@end'], GND.base(ghost=False)), html([S('y1', 'taxiing'), '@end'], GND.poly([(-120, -70), (-72, -76), (172, -499), (205, -480)], 40, '#fff') + GND.poly([(-120, -70), (-72, -76), (172, -499), (205, -480)], 22, '#FF5E1A')), sprite([mv(.05, GND.xy(-130, -75), 60), mv(S('b2', 'and you go'), GND.xy(-130, -75), 60), mv(S('b2', 'and you go', .7), GND.xy(-72, -76), 60), mv(S('b2', 'and you go', .9), GND.xy(-72, -76), 150), mv('@end', GND.xy(30, -252), 150)], topplane(s=.95))],
              cards=[talk(60, 560)], words=[side([S('b1', 'Before you'), '@end'], '1  Before you taxi', 760)]), [b1, y1, b2], sfx=TAXI)
    c1 = v.n('c1', 'Now you are at the runway. Stop at the hold line. And this is the most important moment. Look up the final approach. Look at the other end, too. Is someone coming? Then wait.', 'ac-90-66c', 'aim-4-3-18')
    v.sh('TEACH', 'Look before you enter', '3D: your Cessna at the hold line of runway 33; another airplane is on final approach, a ring around it',
         scene(HOLD33, {'you': at(AT33['x'], AT33['y'], AT33['hdg'], k=1.2), 'p1': go((0, (452, -783, 26), 330), (S('c1', 'Then wait', 1.5), (389, -674, 18), 330), k=2.2, curve=False)}, ap='KXYW', wind=[320, 8], marks=[mk('ring', [S('c1', 'Is someone'), '@end'], p='p1', r=110, ry=80)], words=[top([S('c1', 'Look up'), S('c1', 'Is someone')], 'Look both ways'), top([S('c1', 'Then wait'), '@end'], 'Someone on final: wait', color='no')]), [c1], sfx=TAXI)
    d1 = v.n('d1', 'It is clear now. Second call: which runway, and which way you fly.', 'aim-4-1-9', 'ac-90-66c', gap=.3)
    y2 = v.call('y2', 'you', [('x', CF + ME + ','), ('want', 'departing runway three three,'), ('pos', 'departing the pattern to the north, climbing to three thousand five hundred,'), ('ap2', CFE)], 'aim-4-1-9', hl=['want:hv', 'pos:hb'])
    d2 = v.n('d2', 'One last look at the final approach. And go.', 'ac-90-66c')
    v.sh('TEACH', 'Call two: before you enter the runway', '3D: your Cessna at the hold line, the approach is empty; the second call is heard, then it rolls onto the runway',
         scene(HOLD33, {'you': go((0, (AT33['x'], AT33['y'], 0), 60), (S('d2', 'And go'), (AT33['x'], AT33['y'], 0), 60), ('@end', (AT33['x'] + 9, AT33['y'] + 5.2, 0), 60), k=1.2)}, ap='KXYW', wind=[320, 8], words=[top([S('d1', 'Second'), '@end'], '2  Before you enter the runway')]), [d1, y2, d2], sfx=TAXI)
    e1 = v.n('e1', 'You are in the air. Do not switch away yet. Someone may be coming in, exactly where you are going out. Stay on this frequency until you are ten miles away.', 'aim-4-1-9', 'ac-90-66c')
    v.sh('TEACH', 'Keep listening for ten miles', 'A map: your airplane flies away to the north, another one comes in; a circle ten miles around the airport, and you leave it',
         flat('sky', marks=[html([.05, '@end'], TEN.base(rings=(10,))), html([S('e1', 'until you'), '@end'], tag(TEN.cx + 262, TEN.cy - 330, '10 miles', '#1D5FA8', 46)), sprite([mv(.1, TEN.at(0, 1.6), 350), mv(S('e1', 'until you'), TEN.at(352, 6), 350), mv('@end', TEN.at(350, 11.3), 350)], topplane()), sprite([mv(S('e1', 'Someone'), TEN.at(30, 11), 215), mv('@end', TEN.at(62, 4.6), 215)], topplane(LANEC), t=(S('e1', 'Someone'), '@end'))], words=[side([S('e1', 'Do not'), '@end'], 'Do not switch away yet', 300, fs=50), side([S('e1', 'Stay on this frequency until'), '@end'], 'Stay for 10 miles', 440, kind='big hot')]), [e1], sfx=CRUISE)
    f1 = v.n('f1', 'Your turn. You are at the ramp. You want runway one five. Make the first call.', wait=6.5)
    y3 = v.call('y3', 'you', [('x', CF + ME + ', at the ramp, taxiing to runway one five, ' + CFE)], 'aim-4-1-9')
    v.sh('LIST', 'Your turn', '3D: your Cessna on the ramp; a ring runs down, then the call is heard', scene(CEDARR, {'you': at(-122, -60, 60, k=2.2)}, ap='KXYW', wind=[150, 8], cards=[turn([960, 90, 900], E('f1', '$', .1), S('y3', None, -.1), text='Your turn: the first call')], strips=True), [f1, y3], sfx=[*RAMPS, beep(E('f1', '$', .1))])
    v.save()


TEN = Map(620, 560, 36, rwy=((150, 1.0),), name='Cedar Flats', name_at=(0, 112), box=(60, 50, 1080, 980))


def v3():
    v = RX(F + '/v3', 8, 3, 'How it works', 'Coming in: five calls to the ground', music=2, poster=60.0, verify=['Flying the 45-degree entry and the pattern legs is in Section 3 and with your instructor; here only the calls count.']); S, E = v.S, v.E
    a1 = v.n('a1', 'You are coming in to land at Cedar Flats. More than ten miles out, you get the weather, and you listen. Then come five calls. The first one, ten miles out.', 'aim-4-1-9', 'ac-90-66c', gap=.3)
    y1 = v.call('y1', 'you', [('x', CF + ME + ','), ('p', 'one zero miles north, three thousand five hundred,'), ('w', 'inbound for landing runway three three,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb', 'w:hv'])
    v.sh('SCENE', 'One: ten miles out', 'A map with a circle ten miles around Cedar Flats: your airplane comes in from the north and makes its first call at the circle',
         flat('sky', marks=[html([.05, '@end'], TEN.base(rings=(10,))), html([S('a1', 'The first one'), '@end'], tag(TEN.cx + 262, TEN.cy - 330, '10 miles', '#1D5FA8', 46)), sprite([mv(.1, TEN.at(3, 12.4), 183), mv(S('y1'), TEN.at(3, 10.4), 183), mv('@end', TEN.at(3, 9), 183)], topplane())], words=[side([S('a1', 'The first one'), '@end'], '1  Ten miles out', 760)], cards=[talk(60, 600)]), [a1, y1], sfx=CABIN)
    b1 = v.n('b1', 'Near the airport, everyone flies the same path around the runway. You join it from the side, in the middle of the long leg. That is where the second call comes.', 'ac-90-66c', 'aim-4-3-3', gap=.3)
    y2 = v.call('y2', 'you', [('x', CF + ME + ','), ('p', 'on the forty-five, entering right downwind runway three three,'), ('e', CFE)], 'aim-4-1-9', 'ac-90-66c', hl=['p:hb'])
    v.sh('TEACH', 'Two: entering downwind', 'Cedar Flats from above with its traffic pattern; your airplane comes in at an angle and joins the downwind leg',
         flat('sky', marks=[html([.05, '@end'], C33.base()), html([S('b1', 'You join'), '@end'], C33.leg('in', '#FF5E1A')), html([S('b1', 'of the long'), '@end'], C33.pill('dw', 'Right downwind', dx=250, dy=200)), sprite([C33.mv(.1, 'in', -.15), C33.mv(S('y2'), 'in', .45), C33.mv('@end', 'in', .85)], topplane())], words=[side([S('b1', 'That is where'), '@end'], '2  Entering downwind', 760)], cards=[talk(60, 600)]), [b1, y2], sfx=CABIN)
    c1 = v.n('c1', 'Third call, when you turn base. Fourth, on final.', 'aim-4-1-9', 'ac-90-66c', gap=.3)
    y3 = v.call('y3', 'you', [('x', CF + ME + ','), ('p', 'right base runway three three,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb'])
    y4 = v.call('y4', 'you', [('x', CF + ME + ','), ('p', 'final runway three three,'), ('f', 'full stop,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb', 'f:hv'])
    c2 = v.n('c2', 'Full stop means: I land, and I stay. Say touch and go if you want to take off again.', 'pcg', 'aim-4-1-9')
    v.sh('TEACH', 'Three and four: base, final', 'The same picture: your airplane turns base, then final, with a call on each',
         flat('sky', marks=[html([.05, '@end'], C33.base()), html([S('c1', 'when you'), '@end'], C33.leg('base')), html([S('c1', 'when you'), '@end'], C33.pill('base', 'Base', dx=120, dy=58)), html([S('c1', 'on final'), '@end'], C33.leg('fin')), html([S('c1', 'on final'), '@end'], C33.pill('fin', 'Final', dx=-130, dy=30)), sprite([C33.mv(.1, 'dw', .82), C33.mv(S('y3', None, -.3), 'dw', .98), C33.mv(S('y3', None, .5), 'base', .1), C33.mv(S('y4', None, -.3), 'base', .92), C33.mv(S('y4', None, .5), 'fin', .18), C33.mv('@end', 'fin', .85)], topplane())],
              words=[side([S('c1', 'Third'), '@end'], '3  Base', 790), side([S('c1', 'Fourth'), '@end'], '4  Final', 910)], cards=[talk(60, 640)]), [c1, y3, y4, c2], sfx=CABIN)
    d1 = v.n('d1', 'You have landed, and you leave the runway. Stop behind the hold line. Only now can the next one {use|yooz} it. So tell them. Call five.', 'aim-4-1-9', 'pcg', gap=.3)
    y5 = v.call('y5', 'you', [('x', CF + ME + ','), ('p', 'clear of runway three three,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hg'])
    v.sh('TEACH', 'Five: clear of the runway', '3D: your Cessna rolls off the runway at Cedar Flats and stops behind the hold line; the last call is heard',
         scene(cam((-62, 14, 7), (-34, -24, 1.4), 62), {'you': go((0, (-12, -7, 0), 240), (S('d1', 'Only now'), (-47, -27.2, 0), 240, {'ease': 'out'}), k=1.2)}, ap='KXYW', wind=[320, 8], words=[top([S('d1', 'Call five'), '@end'], '5  Clear of the runway')]), [d1, y5], sfx=TAXI)
    e1 = v.n('e1', 'Your turn. You are on downwind, and you turn. Which call comes now? Say it out loud.', wait=6.0)
    y6 = v.call('y6', 'you', [('x', CF + ME + ', right base runway three three, ' + CFE)], 'aim-4-1-9')
    v.sh('LIST', 'Your turn', 'The first two calls as a list; after a pause, the third one appears and is heard', flat('warm', cards=[checks([110, 70, 860], [ck(.3, '10 miles out'), ck(.7, 'Entering downwind'), ck(S('y6'), 'Base')], .2, fs=64), turn([1090, 90, 760], E('e1', '$', .1), S('y6', None, -.1), text='Say the call')], strips=True), [e1, y6], sfx=[*QUIET, beep(E('e1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 8, 4, 'The skill that keeps you safe', 'Listen, and see everyone in your head', music=3, poster=50.0); S, E = v.S, v.E
    a1 = v.n('a1', 'Without a tower, nobody tells you where the others are. So you build the picture yourself, from what you hear. Listen to three calls.', 'ac-90-66c', 'aim-4-1-9')
    v.sh('SCENE', 'Build the picture', '3D: your Cessna in the air near Cedar Flats', scene(cam((-560, -330, 190), (-254, -108, 78), 56), {'you': go((0, (-505, -262, 166), 40), (22, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', wind=[320, 8], words=[word([S('a1', 'So you build'), '@end'], 'Hear it. See it.', xy=[1370, 300], kind='big', fs=72)]), [a1], sfx=CABIN)
    p1 = v.call('p1', 'p1', [('x', CF + SKY + ','), ('p', 'midfield right downwind runway three three,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb'])
    p2 = v.call('p2', 'p3', [('x', CF + CES + ','), ('p', 'departing runway three three, remaining in the pattern,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb'])
    p3 = v.call('p3', 'p2', [('x', CF + LANE + ','), ('p', 'one zero miles south, three thousand five hundred, inbound for landing,'), ('e', CFE)], 'aim-4-1-9', hl=['p:hb'])
    sx, sy = 640, 940
    v.sh('TEACH', 'Three calls, three dots', 'Cedar Flats from above, empty; with each call an airplane appears where it said it is: downwind, taking off, and ten miles to the south',
         flat('sky', marks=[html([.05, '@end'], C33.base()),
             sprite([C33.mv(S('p1', 'midfield'), 'dw', .5), C33.mv('@end', 'dw', .93)], topplane(SKYC), t=(S('p1', 'midfield'), '@end')), html([S('p1', 'midfield'), S('p2')], tag(C33.at('dw', .5)[0] + 200, C33.at('dw', .5)[1] - 20, 'Skyhawk', SKYC)),
             sprite([mv(S('p2', 'departing'), C33.xy(200, -346), 330), mv('@end', C33.at('dep', .5), 330)], topplane(CESC, .8), t=(S('p2', 'departing'), '@end')), html([S('p2', 'departing'), S('p3')], tag(300, 760, 'Cessna', CESC)),
             sprite([mv(S('p3', 'one zero'), (sx - 200, sy + 30), 0), mv('@end', (sx - 200, sy - 10), 0)], topplane(LANEC, .8), t=(S('p3', 'one zero'), '@end')), html([S('p3', 'one zero'), '@end'], tag(sx - 20, sy + 40, 'Skylane, 10 miles', LANEC))],
              cards=[talk(60, 920)]), [p1, p2, p3], sfx=CABIN)
    b1 = v.n('b1', 'What do you know now? Everyone {uses|yoozes} runway three three. Everyone turns to the right. And the Skyhawk will land first. So you use the same runway, and you come in behind it.', 'ac-90-66c')
    v.sh('TEACH', 'Now you know a lot', 'The same picture with all three airplanes; three facts appear: runway 33, right turns, the Skyhawk is first; you join behind it',
         flat('sky', marks=[html([.05, '@end'], C33.base()), sprite([C33.mv(.05, 'dw', .93), C33.mv(4, 'base', .1), C33.mv('@end', 'fin', .3)], topplane(SKYC)), sprite([C33.mv(.05, 'dep', .5), C33.mv(6, 'xw', .1), C33.mv('@end', 'xw', .85)], topplane(CESC)), sprite([mv(.05, (sx - 200, sy - 10), 0), mv('@end', (sx - 200, sy - 40), 0)], topplane(LANEC, .8)), sprite([C33.mv(S('b1', 'and you come'), 'in', 0), C33.mv('@end', 'in', .8)], topplane(), t=(S('b1', 'and you come'), '@end'))],
              words=[side([S('b1', 'Everyone', 0), '@end'], 'Runway 33', 230), side([S('b1', 'Everyone turns'), '@end'], 'Right turns', 370), side([S('b1', 'And the Skyhawk'), '@end'], 'The Skyhawk is first', 510), side([S('b1', 'So you use'), '@end'], 'You: same runway, behind', 650, kind='big hot', fs=48)]), [b1], sfx=CABIN)
    c1 = v.n('c1', 'But here is the danger. This airplane said nothing. Some have no radio at all, and at an airport like this, that is allowed. Others are on the wrong frequency. Your ears will never find them. Only your eyes will.', 'aim-4-1-9', 'cfr-91-126', 'cfr-91-113')
    v.sh('TEACH', 'Someone who said nothing', '3D: a yellow airplane on final approach to Cedar Flats, without a ring or a word; the words: look outside',
         scene(cam((250, -505, 7), (330, -580, 18), 58), {'p2': go((0, (395, -684, 30), 330), (18, (350, -606, 22), 330), k=1.7)}, ap='KXYW', wind=[320, 8], words=[top([S('c1', 'said nothing'), S('c1', 'Your ears')], 'No radio, no call'), top([S('c1', 'Only your'), '@end'], 'Look outside. Always.', kind='big hot')]), [c1], sfx=CRUISE)
    d1 = v.n('d1', 'And a call gives you no right to be first. The airplane that is already on final goes before you. You did not understand someone? Ask.', 'cfr-91-113', 'ac-90-66c', gap=.3)
    y1 = v.call('y1', 'you', [('x', 'Skylane Three Kilo Echo, ' + ME + ','), ('q', 'say again your position,'), ('e', CFE)], 'ac-90-66c', 'pcg', hl=['q:hl'])
    v.sh('TEACH', 'Who goes first? And: just ask', 'Two rules as words: the airplane on final goes first, and a call gives no right; then you ask another pilot to repeat',
         scene(cam((-560, -330, 190), (-254, -108, 78), 56), {'you': go((0, (-505, -262, 166), 40), (22, (-497, -254, 166), 40), k=1.7)}, ap='KXYW', wind=[320, 8], words=[word([S('d1', 'The airplane that'), '@end'], 'On final goes first', xy=[1370, 260], kind='big', fs=60), word([S('d1', 'You did not'), '@end'], 'Not sure? Ask.', xy=[1370, 410], kind='big hot', fs=60)]), [d1, y1], sfx=CABIN)
    e1 = v.n('e1', 'Your turn. Listen to two calls. Who lands first?', gap=.3)
    p4 = v.call('p4', 'p2', [('x', CF + LANE + ', on the forty-five, entering left downwind runway one five, ' + CFE)], 'aim-4-1-9')
    p5 = v.call('p5', 'p3', [('x', CF + CES + ', left base runway one five, ' + CFE)], 'aim-4-1-9', wait=2.7)
    e2 = v.n('e2', 'The Cessna. It is on base. The Skylane is only coming in.', 'ac-90-66c')
    v.sh('LIST', 'Your turn: who is first?', 'The empty picture of the airport for runway 15; two calls are heard; after a pause both airplanes appear where they said',
         flat('warm', marks=[html([.05, '@end'], C15.base()), sprite([C15.mv(S('e2'), 'base', .45), C15.mv('@end', 'base', .7)], topplane(CESC), t=(S('e2'), '@end')), html([S('e2'), '@end'], tag(C15.at('base', .5)[0] + 190, C15.at('base', .5)[1] - 40, '1  Cessna', CESC, 42)), sprite([C15.mv(S('e2', 'The Skylane'), 'in', .1), C15.mv('@end', 'in', .5)], topplane(LANEC), t=(S('e2', 'The Skylane'), '@end')), html([S('e2', 'The Skylane'), '@end'], tag(C15.at('in', .3)[0] - 10, C15.at('in', .3)[1] + 100, '2  Skylane', LANEC, 42))],
              cards=[talk(60, 560), turn([1190, 700, 690], E('p5', '$', .1), S('e2', None, -.1), text='Who is first?')]), [e1, p4, p5, e2], sfx=[*QUIET, beep(E('p5', '$', .1))])
    v.save()


def v5():
    v = RX(F + '/v5', 8, 5, 'Mistakes to avoid', 'Lights, a closed tower, and four mistakes', music=4, poster=30.0, verify=['Lights by radio: not every airport has them, and not always on the CTAF. The Chart Supplement of the airport tells you (AIM 2-1-8).']); S, E = v.S, v.E
    a1 = v.n('a1', 'It is getting dark, and you cannot find the runway. Its lights are off. But at many airports, you can switch them on, from your airplane, with your radio.', 'aim-2-1-8')
    NIGHT = cam((352, -610, 64), (40, -70, -16), 54)          # on final for runway 33, high enough to see the whole runway
    v.sh('SCENE', 'Where is the runway?', '3D: evening over Cedar Flats, seen from the final approach: the runway is dark',
         scene(NIGHT, {}, ap='KXYW', tod='dusk', lights=0, words=[top([S('a1', 'Its lights'), '@end'], 'The runway lights are off')]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'On that airport\'s frequency, click your talk button. Seven clicks within five seconds: full light. Five clicks: medium. Three clicks: low. Start with seven. They stay on for fifteen minutes. Nothing happens? Some airports {use|yooz} another frequency for the lights. Look it up before you fly.', 'aim-2-1-8')
    s7 = lambda d=0: S('b1', 'Seven clicks', d)
    v.sh('TEACH', 'Seven clicks: light', '3D: the same view; a talk button is clicked seven times and the runway lights come on; then the numbers for medium and low',
         scene(NIGHT, {}, ap='KXYW', tod='dusk', lights=0, lits=[{'t': s7(1.75), 'k': 1}], words=[word([s7(), '@end'], '7 clicks: full', xy=[1560, 210], kind='big hot', fs=60), word([S('b1', 'Five clicks'), '@end'], '5 clicks: medium', xy=[1560, 350], kind='big', fs=60), word([S('b1', 'Three clicks'), '@end'], '3 clicks: low', xy=[1560, 490], kind='big', fs=60)], cards=[card('ptt', [30, 560, 560], .3, press=[[s7(i * .24), s7(i * .24 + .12)] for i in range(7)])]), [b1], sfx=[*CRUISE, *[{'name': 'click', 'at': s7(i * .24), 'gain_db': -12} for i in range(7)]])
    c1 = v.n('c1', 'Next. This airport has a tower, but it is late now, and the tower is closed. So now it is an airport without a tower. The same frequency is now the {CTAF|see taff}. And you talk to the others, not to Tower.', 'aim-4-1-9', 'ac-90-66c', gap=.3)
    y1 = v.call('y1', 'you', [('ap', 'Aviationary traffic,'), ('x', ME + ', left downwind runway one eight, Aviationary.')], 'aim-4-1-9', hl=['ap:hg'])
    v.sh('TEACH', 'The tower is closed', '3D: Aviationary Field in the evening with its tower; the words tower closed, then the call begins with Aviationary traffic',
         scene(cam((-300, 395, 12), (-352, 470, 22), 50), {}, tod='dusk', lights=1, words=[word([S('c1', 'the tower is closed'), '@end'], 'Tower closed', xy=[1370, 200], kind='big', fs=60), word([S('c1', 'The same frequency'), '@end'], 'Now it is the CTAF', xy=[1370, 340], kind='big hot', fs=60)]), [c1, y1], sfx=CRUISE)
    d1 = v.n('d1', 'Now four mistakes that you will hear on every radio. One.', gap=.25)
    p1 = v.call('p1', 'p4', [('x', 'Any traffic in the area, please advise.')], 'ac-90-66c', name='Somebody')
    d2 = v.n('d2', 'Never say that. It tells nobody where you are. Say your own position.', 'ac-90-66c', 'aim-4-1-9')
    d3 = v.n('d3', 'Two. Clear of the active. Which one is that? Say the number of the runway.', 'ac-90-66c', 'aim-4-1-9')
    d4 = v.n('d4', 'Three. Number two for landing. Nobody gives out numbers here. Say only where you are.', 'ac-90-66c')
    d5 = v.n('d5', 'Four. A long chat. While you talk, nobody else can say: I am on final.', 'ac-90-66c')
    v.sh('TEACH', 'Four mistakes', 'A list with four red crosses: any traffic please advise, clear of the active, number two for landing, a long chat; under each the better words',
         flat('sky', words=[intro(S('p1', None, -.25), 'Four mistakes')], cards=[checks([150, 80, 1620], [ck(S('p1'), 'Any traffic, please advise', ok=False, body='Better: say where you are', vt=S('d2')), ck(S('d3', 'Clear of'), 'Clear of the active', ok=False, body='Better: say the runway number', vt=S('d3', 'Which one')), ck(S('d4', 'Number two'), 'Number two for landing', ok=False, body='Better: say where you are in the pattern', vt=S('d4', 'Nobody')), ck(S('d5', 'A long'), 'A long chat', ok=False, body='Better: only what the others need', vt=S('d5', 'While'))], S('p1', None, -.2), fs=62)], strips=False), [d1, p1, d2, d3, d4, d5], sfx=QUIET)
    e1 = v.n('e1', 'Your turn. You landed at Cedar Flats, and you left runway three three. Tell the others.', wait=6.0)
    y2 = v.call('y2', 'you', [('x', CF + ME + ', clear of runway three three, ' + CFE)], 'aim-4-1-9')
    v.sh('LIST', 'Your turn', '3D: your Cessna behind the hold line at Cedar Flats; a ring runs down, then the call', scene(cam((-62, 14, 7), (-34, -24, 1.4), 62), {'you': at(-47, -27.2, 240, k=1.2)}, ap='KXYW', wind=[320, 8], cards=[turn([960, 90, 900], E('e1', '$', .1), S('y2', None, -.1), text='Your turn: tell the others')], strips=True), [e1, y2], sfx=[*TAXI, beep(E('e1', '$', .1))])
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[k]()
