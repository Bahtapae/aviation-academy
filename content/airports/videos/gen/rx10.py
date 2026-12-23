"""Section 7 (Airports and Radio Communication) videos, part 10: what else you will hear (5 videos). Writes 10-more/v1..v5/video.json.
Facts: FAA Order JO 7110.65 3-8-1, 2-1-20, 7-2-1; AIM 4-3-5, 4-4-14, 5-1-5, 5-1-14, 7-1-18, chapter 7 section 4; Pilot/Controller Glossary."""
import sys, math
from rx import *
from rx5 import HOLD27, A5
from rx6 import LAND, onfinal, OFF
from rx8 import LANEC, SKYC, CESC, tag
F = '10-more'
YOU = at(*SPOT6, k=K)
GN, TW, AP, RD = 'Aviationary Ground, ', 'Aviationary Tower, ', 'Aviationary Approach, ', 'Prairie Radio, '
def top(t, text, **kw): return word(t, text, xy=[960, 130], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 60), **kw)
def at_(x, y): return lambda t, text, **kw: word(t, text, xy=[x, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 58), **kw)
def side(t, text, y, **kw): return word(t, text, xy=[1535, y], kind=kw.pop('kind', 'big'), fs=kw.pop('fs', 54), **kw)
def talk(y=60, h=900, **kw): return chat([1190, y, 690], h, fs=kw.pop('fs', 42), **kw)     # beside a map
PX = Pattern(cx=540, cy=650, half=190, w=300)                      # the pattern of runway 18 with room to the north for a longer downwind
Y = lambda *p: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in p)
def path(pts, col='#FF5E1A', w_=16, dash=''): return ''.join(f'<path d="{Y(*pts)}" fill="none" stroke="{c}" stroke-width="{k}" stroke-linejoin="round" stroke-linecap="round" {dash}/>' for c, k in (('#fff', w_ + 12), (col, w_)))
# a business jet from above, nose up like Map.ICON
JET = 'M0 -74 C8 -74 10 -58 10 -40 L10 -12 L74 34 L74 46 L10 26 L8 52 L30 70 L30 80 L0 74 L-30 80 L-30 70 L-8 52 L-10 26 L-74 46 L-74 34 L-10 -12 L-10 -40 C-10 -58 -8 -74 0 -74Z'
def jet(s=1.0, fill='#39424A'): return f'<g transform="scale({s})"><path d="{JET}" fill="{fill}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/><path d="{JET}" fill="{fill}" stroke="#14181B" stroke-width="3.5" stroke-linejoin="round"/></g>'
SPEEDF = 1.3                                                       # a controller at full speed; the other calls in these videos run at about .92


def v1():
    v = RX(F + '/v1', 10, 1, 'How it works', 'When it is busy: Tower moves you around', music=0, poster=27, verify=['"I will call your base" is what many controllers add to "extend downwind"; the FAA order gives only "extend downwind".']); S, E = v.S, v.E
    a1 = v.n('a1', 'It is a busy day. Four airplanes, and one runway. So Tower moves you around, until everyone fits. You will hear three sentences for that, again and again.', 'aim-4-3-5', 'jo-3-8-1')
    pl = lambda k, u, k2, u2, c: sprite([mv(.05, PX.at(k, u), HD[k]), mv('@end', PX.at(k2, u2), HD[k2])], topplane(c, .85), lin=1)
    HD = {'dw': 0, 'base': 270, 'fin': 180, 'dep': 180, 'xw': 90}
    v.sh('SCENE', 'Four airplanes, one runway', 'The traffic pattern of runway 18 from above with four airplanes in it',
         flat('sky', marks=[html([.05, '@end'], PX.base()), pl('fin', .1, 'fin', .95, LANEC), pl('dw', .6, 'dw', .98, SKYC), pl('dw', .02, 'dw', .42, '#FF5E1A'), pl('dep', .3, 'dep', .95, CESC)],
              words=[side([S('a1', 'Four air'), '@end'], '4 airplanes', 300, fs=70), side([S('a1', 'one runway'), '@end'], '1 runway', 440, fs=70), side([S('a1', 'three sen'), '@end'], '3 sentences', 660, kind='big hot', fs=70)]), [a1], sfx=CRUISE)
    b1 = v.n('b1', 'Sentence one.', gap=.25)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('e', 'extend downwind, I will call your base.')], 'jo-3-8-1', hl=['e:hl'])
    y1 = v.call('y1', 'you', [('e', 'Extend downwind,'), ('n', ME + '.')], 'aim-4-4-7', hl=['e:hl'])
    b2 = v.n('b2', 'That means: do not turn yet. Fly straight ahead, and wait. Tower tells you when to turn.', 'jo-3-8-1', gap=.3)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('e', 'turn base.')], 'jo-3-8-1', hl=['e:hl'])
    x, y0 = PX.at('dw', .3); yt = 120
    v.sh('TEACH', 'Extend downwind', 'The pattern from above: your airplane flies past the place where it would turn, and turns only when Tower says so',
         flat('sky', marks=[html([.05, '@end'], PX.base()), html([S('b2', 'do not turn'), '@end'], path([PX.at('dw', .99), (x, yt)])), html([S('t2', 'turn base'), '@end'], path([(x, yt), (PX.cx, yt), (PX.cx, PX.top)])),
                            sprite([mv(.05, PX.at('dw', .35), 0), mv(S('b2', 'do not turn'), PX.at('dw', .97), 0), mv(S('t2', 'turn base'), (x, yt + 12), 0), mv(S('t2', 'turn base', .5), (x - 20, yt), 270), mv('@end', (x - 190, yt), 270)], topplane(), lin=1)],
              cards=[talk(60, 700)], words=[side([S('b2', 'do not turn'), '@end'], 'Straight ahead, wait', 900, kind='big hot')]), [b1, t1, y1, b2, t2], sfx=CRUISE)
    c1 = v.n('c1', 'Sentence two is the opposite.', gap=.25)
    t3 = v.call('t3', 'twr', [('n', ME + ','), ('e', 'make short approach.')], 'jo-3-8-1', 'pcg', hl=['e:hl'])
    c2 = v.n('c2', 'Turn in early, and fly a short final. Are you too high for that? Then say: unable.', 'pcg', 'cfr-91-3')
    sx, sy = PX.at('dw', .7)[0], PX.cy - PX.half
    v.sh('TEACH', 'Make short approach', 'The pattern from above: your airplane turns in early, inside the usual rectangle',
         flat('sky', marks=[html([.05, '@end'], PX.base()), html([S('c2'), '@end'], path([(sx, sy), (sx - 40, sy - 78), (sx - 100, sy - 104), (PX.cx + 100, sy - 104), (PX.cx + 28, sy - 78), (PX.cx, sy - 20), (PX.cx, sy + 40)])),
                            sprite([mv(.05, PX.at('dw', .3), 0), mv(S('c2', None, .2), (sx, sy), 0), mv(S('c2', None, .7), (sx - 40, sy - 78), 315), mv(S('c2', None, 1.1), (sx - 100, sy - 104), 270), mv(S('c2', 'fly a', .3), (PX.cx + 100, sy - 104), 270), mv(S('c2', 'fly a', .8), (PX.cx + 28, sy - 78), 225), mv(S('c2', 'Are you', -.2), (PX.cx, sy - 20), 180), mv('@end', (PX.cx, PX.cy + 60), 180)], topplane(), lin=1)],
              cards=[talk(60, 400)], words=[side([S('c2'), '@end'], 'Turn in early', 700, kind='big hot'), side([S('c2', 'Then say'), '@end'], 'Too high? Unable', 840)]), [c1, t3, c2], sfx=CRUISE)
    d1 = v.n('d1', 'And sentence three.', gap=.25)
    t4 = v.call('t4', 'twr', [('n', ME + ','), ('e', 'make left three sixty.')], 'jo-3-8-1', hl=['e:hl'])
    y4 = v.call('y4', 'you', [('e', 'Left three sixty,'), ('n', ME + '.')], 'aim-4-4-7', hl=['e:hl'])
    d2 = v.n('d2', 'One full circle to the left, and you are back where you were. A little later. But never do that on your own. Nobody expects it, and someone is behind you. Ask first. Small turns, left and right, are fine. But tell Tower about them, too.', 'aim-4-3-5')
    qx, qy = PX.at('dw', .5); r = 88; C = lambda d: (qx - r + r * math.cos(math.radians(d)), qy - r * math.sin(math.radians(d)))
    ks = [mv(.05, PX.at('dw', .2), 0), mv(S('d2', None, -.1), (qx, qy), 0)] + [mv(S('d2', None, round(-.1 + .42 * i, 2)), C(30 * i), (-30 * i) % 360) for i in range(1, 13)] + [mv('@end', PX.at('dw', .86), 0)]
    v.sh('TEACH', 'Left three sixty', 'The pattern from above: your airplane flies one full circle to the left and goes on',
         flat('sky', marks=[html([.05, '@end'], PX.base()), html([S('d2'), '@end'], f'<circle cx="{qx - r:.0f}" cy="{qy:.0f}" r="{r}" fill="none" stroke="#fff" stroke-width="26"/><circle cx="{qx - r:.0f}" cy="{qy:.0f}" r="{r}" fill="none" stroke="#FF5E1A" stroke-width="14"/>'), sprite(ks, topplane(s=.9), lin=1)],
              cards=[talk(60, 560)], words=[side([S('d2'), '@end'], 'One full circle', 720), side([S('d2', 'But never'), '@end'], 'Never on your own', 860, color='no'), side([S('d2', 'Small'), '@end'], 'Small turns: fine', 980, fs=48)]), [d1, t4, y4, d2], sfx=CRUISE)
    e1 = v.n('e1', 'Your turn. You are on downwind, and you hear: extend downwind, I will call your base. You pass the end of the runway. Do you turn?', wait=2.8)
    e2 = v.n('e2', 'No. You keep going, until you hear: turn base.', 'jo-3-8-1')
    v.sh('LIST', 'Your turn', 'The pattern from above; your airplane passes the end of the runway; after a pause the straight line goes on',
         flat('warm', marks=[html([.05, '@end'], PX.base()), html([S('e2'), '@end'], path([PX.at('dw', .7), (x, yt)])), sprite([mv(.05, PX.at('dw', .3), 0), mv(S('e2'), PX.at('dw', .84), 0), mv('@end', (x, yt + 60), 0)], topplane(), lin=1)],
              cards=[turn([1210, 380, 660], E('e1', '$', .1), S('e2', None, -.1), text='Do you turn?')], words=[side([S('e1', 'extend'), E('e1')], '"Extend downwind"', 440, fs=58), side([S('e2'), '@end'], 'No: straight on', 440, color='no', fs=66)]), [e1, e2], sfx=[*CRUISE, beep(E('e1', '$', .1))])
    f1 = v.n('f1', 'One more.', gap=.3)
    t5 = v.call('t5', 'twr', ME + ', make short approach.', 'jo-3-8-1')
    f2 = v.n('f2', 'But you are much too high for that. What do you say?', wait=2.6)
    y5 = v.call('y5', 'you', [('u', 'Unable,'), ('n', ME + '.')], 'pcg', 'cfr-91-3', hl=['u:hl'])
    f3 = v.n('f3', 'It is a normal answer. Tower finds another way.', 'pcg')
    v.sh('LIST', 'Your turn again', '3D: beside your Cessna on the downwind leg, the runway below; after a pause you say: unable', scene(DOWNW, {'you': downwind(26)}, cards=[turn([1010, 120, 840], E('f2', '$', .1), S('y5', None, -.1), text='What do you say?')], words=[at_(1430, 210)([S('y5'), '@end'], 'Unable', color='ok', fs=96)]), [f1, t5, f2, y5, f3], sfx=[*CABIN, beep(E('f2', '$', .1))])
    v.save()


# ---- wake turbulence, seen from behind and from the side
def swirl(x, y, ccw, s=1.0, op=1.0):
    g = ''
    for r in (34, 66, 98):
        sw = {34: 300, 66: 215, 98: 275}[r]; a0 = -20 if ccw else 200; a1 = a0 + (-sw if ccw else sw); p = lambda a, r=r: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a))); (x0, y0), (x1, y1) = p(a0), p(a1)
        d = math.degrees(math.atan2(y1, x1)) + (-90 if ccw else 90) + (-10 if ccw else 10)   # the head leans into the curve
        g += f'<path d="M{x0:.1f} {y0:.1f}A{r} {r} 0 1 {0 if ccw else 1} {x1:.1f} {y1:.1f}" fill="none" stroke="#1D5FA8" stroke-width="11" stroke-linecap="round"/>' + ('' if r == 34 else f'<path transform="translate({x1:.1f} {y1:.1f}) rotate({d:.0f})" d="M-10 -19L38 0L-10 19L-2 0Z" fill="#1D5FA8"/>')
    return f'<g transform="translate({x} {y}) scale({s})" opacity="{op}">{g}</g>'
def rear(s=1.0, fill='#39424A', big=True):
    """an airplane seen from behind: big = a business jet with a T-tail, else a small one with its wing on top"""
    if big: return f'<g transform="scale({s})"><path d="M-290 -14L-40 26L40 26L290 -14L290 -4L40 52L-40 52L-290 -4Z" fill="{fill}"/><circle r="52" fill="{fill}"/><circle cx="-84" cy="-22" r="30" fill="#5A6770"/><circle cx="84" cy="-22" r="30" fill="#5A6770"/><circle cx="-84" cy="-22" r="17" fill="#14181B"/><circle cx="84" cy="-22" r="17" fill="#14181B"/><path d="M-7 -40L-5 -160L5 -160L7 -40Z" fill="{fill}"/><rect x="-100" y="-168" width="200" height="13" rx="6" fill="{fill}"/></g>'
    return f'<g transform="scale({s})"><rect x="-120" y="-40" width="240" height="13" rx="6" fill="{fill}" stroke="#14181B" stroke-width="3"/><path d="M-26 -30L26 -30L30 10L18 34L-18 34L-30 10Z" fill="{fill}" stroke="#14181B" stroke-width="3"/><path d="M-4 -34L-3 -84L3 -84L4 -34Z" fill="{fill}" stroke="#14181B" stroke-width="3"/><rect x="-46" y="-12" width="92" height="9" rx="4" fill="{fill}" stroke="#14181B" stroke-width="3"/><path d="M-20 32L-42 56M20 32L42 56" stroke="#14181B" stroke-width="6"/><circle cx="-44" cy="60" r="10" fill="#14181B"/><circle cx="44" cy="60" r="10" fill="#14181B"/></g>'
GROUND = '<rect x="0" y="880" width="1920" height="200" fill="#9CC27A"/><rect x="620" y="872" width="1240" height="26" fill="#39424A"/>'
JP = [(60, 330), (980, 868)]; YP = [(60, 130), (1330, 868)]
def jetside(s=1.0, fill='#39424A'):
    """a business jet from the side, nose to the right"""
    return f'<g transform="scale({s})" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M-128 -8L-160 -74L-128 -74L-92 -22Z" fill="{fill}"/><path d="M-182 -80H-112L-118 -68H-176Z" fill="{fill}"/><path d="M-140 -14C-110 -26 -60 -28 60 -28C110 -28 146 -12 156 2C140 14 100 20 40 20L-60 18C-100 14 -124 4 -140 -14Z" fill="{fill}"/><path d="M-6 8L-74 34L-40 34L52 12Z" fill="#5A6770"/><path d="M-100 -34H-46C-38 -34 -38 -14 -46 -14H-100Z" fill="#5A6770"/><g stroke="none" fill="#CFE6F7"><path d="M108 -20L132 -8L112 -8Z"/><circle cx="70" cy="-10" r="6"/><circle cx="46" cy="-10" r="6"/><circle cx="22" cy="-10" r="6"/><circle cx="-2" cy="-10" r="6"/></g></g>'
STEEP = lambda: word([.05, '@end'], 'Drawn steeper than real', xy=[210, 1046], fs=24)
def curls():
    g = ''
    for i in range(9):
        u = i / 8; x = JP[0][0] + 60 + (JP[1][0] - JP[0][0] - 130) * u; y = JP[0][1] + 40 + (JP[1][1] - JP[0][1] - 40) * u + 120 * (1 - u) + 16
        g += f'<path d="M{x - 34:.0f} {min(y, 838):.0f}a30 24 0 1 1 34 24a20 16 0 1 1 -14 -26" fill="none" stroke="#1D5FA8" stroke-width="9" stroke-linecap="round" opacity="{.45 + .55 * u:.2f}"/>'
    return g


def v2():
    v = RX(F + '/v2', 10, 2, 'Key terms', 'Caution, wake turbulence', music=1, poster=32.5, verify=['Tower often gives the kind of airplane and how far away it is in the same sentence. The Gulfstream here is an example.', 'How much time to ask for behind a big airplane: go over AIM chapter 7, section 4 with your flight instructor.']); S, E = v.S, v.E
    a1 = v.n('a1', 'A big jet is landing in front of you. And Tower adds a warning.', gap=.3)
    t1 = v.call('t1', 'twr', [('n', ME + ','), ('s', 'number two, follow the Gulfstream on final,'), ('w', 'caution wake turbulence.')], 'jo-2-1-20', 'jo-3-8-1', hl=['w:hg'])
    v.sh('SCENE', 'A warning', 'The pattern from above: a dark jet is on final, your airplane follows on downwind',
         flat('sky', marks=[html([.05, '@end'], PX.base()), sprite([mv(.05, PX.at('fin', .05), 180), mv('@end', PX.at('fin', .85), 180)], jet(.95), lin=1), sprite([mv(.05, PX.at('dw', .35), 0), mv('@end', PX.at('dw', .8), 0)], topplane(), lin=1)],
              cards=[talk(60, 480)], words=[side([S('t1', 'caution'), '@end'], 'Wake turbulence', 760, kind='big hot', fs=66)]), [a1, t1], sfx=CRUISE)
    b1 = v.n('b1', 'What is that? Every wing leaves two tubes of spinning air behind it. Yours does it too, but only a little. The heavier and the slower the airplane, the stronger they are. Behind a big one, they can roll yours over. And you cannot see them.', 'aim-7-4')
    v.sh('TEACH', 'Spinning air', 'A jet seen from behind: a tube of spinning air behind each wing tip; a small airplane that flies into one is rolled to the side',
         flat('sky', marks=[html([.05, '@end'], f'<g transform="translate(700 300)">{rear(1.25)}</g>'), html([S('b1', 'two tubes'), '@end'], swirl(338, 330, False, 1.15) + swirl(1062, 330, True, 1.15)), html([S('b1', 'Behind a'), '@end'], swirl(338, 700, False, 1.35, .75) + swirl(1062, 700, True, 1.35, .75)),
                            sprite([mv(S('b1', 'Behind a'), (1500, 720), 0), mv(S('b1', 'they can roll'), (1130, 700), 0), mv(S('b1', 'they can roll', .1), (1120, 700), 0), mv(S('b1', 'they can roll', .9), (1062, 700), 290), mv('@end', (1062, 730), 280)], rear(1.0, '#FF5E1A', False), t=(S('b1', 'Behind a'), '@end'))],
              words=[at_(1560, 250)([S('b1', 'two tubes'), '@end'], 'Two spinning tubes'), at_(1560, 400)([S('b1', 'they can roll'), '@end'], 'They can roll you', color='no'), at_(1560, 550)([S('b1', 'And you cannot'), '@end'], 'Invisible')]), [b1], sfx=CRUISE)
    c1 = v.n('c1', 'But they do one thing that helps you: they sink. So stay above its path, all the way down. And touch the runway farther along than it did.', 'aim-7-4')
    v.sh('TEACH', 'Stay above, land beyond', 'From the side: the jet comes down to the runway, the spinning air sinks below its path; your path stays above it and ends farther along the runway',
         flat('sky', marks=[html([.05, '@end'], GROUND + path(JP, '#39424A', 12, 'stroke-dasharray="34 24"')), html([S('c1', 'they sink'), '@end'], curls()), sprite([{'t': .05, 'x': 150, 'y': 352, 'rot': 30.3}, {'t': S('c1', 'they sink', .3), 'x': 930, 'y': 808, 'rot': 30.3}, {'t': S('c1', 'they sink', .9), 'x': 1080, 'y': 842, 'rot': 0}, {'t': S('c1', 'they sink', 2.2), 'x': 1500, 'y': 842, 'rot': 0}, {'t': S('c1', 'they sink', 3.4), 'x': 2150, 'y': 842, 'rot': 0}], jetside(.95), lin=1), html([S('c1', 'So stay'), '@end'], path(YP, '#FF5E1A', 14)), html([S('c1', 'And touch'), '@end'], f'<path d="M980 930V1000M1330 930V1000M1000 966H1310" stroke="#14181B" stroke-width="9"/><path d="M1310 966l-34 -20v40Z" fill="#14181B"/>'),
                            sprite([{'t': S('c1', 'So stay'), 'x': 90, 'y': 118, 'rot': 27}, {'t': S('c1', 'And touch', .9), 'x': 1290, 'y': 815, 'rot': 27}, {'t': '@end', 'x': 1500, 'y': 838, 'rot': 0}], side=210, t=(S('c1', 'So stay'), '@end'), lin=1)],
              words=[STEEP(), at_(270, 730)([S('c1', 'they sink'), '@end'], 'The air sinks', color='blue'), at_(960, 330)([S('c1', 'So stay'), '@end'], 'You: above its path', kind='big hot'), at_(1560, 600)([S('c1', 'And touch'), '@end'], 'Land beyond')]), [c1], sfx=CRUISE)
    g1 = v.n('g1', 'Taking off behind it? Look where it leaves the ground. You leave the ground before that place. Then stay above its path, or turn away from it.', 'aim-7-4')
    JT, YT = [(150, 868), (1130, 868), (1860, 560)], [(150, 868), (720, 868), (1860, 330)]
    v.sh('TEACH', 'Leave the ground earlier', 'From the side: the path of a jet that takes off, and your path, which leaves the ground earlier and stays above',
         flat('sky', marks=[html([.05, '@end'], GROUND.replace('x="620"', 'x="60"').replace('width="1240"', 'width="1560"') + path(JT, '#39424A', 12, 'stroke-dasharray="34 24"')), sprite([{'t': .05, 'x': 230, 'y': 842, 'rot': 0}, {'t': S('g1', 'it leaves'), 'x': 1090, 'y': 842, 'rot': 0}, {'t': S('g1', 'it leaves', .5), 'x': 1290, 'y': 770, 'rot': -22.9}, {'t': S('g1', 'it leaves', 2.2), 'x': 2120, 'y': 420, 'rot': -22.9}], jetside(.95), lin=1), html([S('g1', 'it leaves'), '@end'], '<circle cx="1130" cy="868" r="26" fill="#39424A" stroke="#fff" stroke-width="7"/>'), html([S('g1', 'You leave'), '@end'], path(YT, '#FF5E1A', 14) + '<circle cx="720" cy="868" r="26" fill="#FF5E1A" stroke="#fff" stroke-width="7"/>'),
                            sprite([{'t': S('g1', 'You leave'), 'x': 200, 'y': 838, 'rot': 0}, {'t': S('g1', 'before that'), 'x': 690, 'y': 836, 'rot': 0}, {'t': '@end', 'x': 1700, 'y': 370, 'rot': -25}], side=210, t=(S('g1', 'You leave'), '@end'), lin=1)],
              words=[STEEP(), at_(1330, 980)([S('g1', 'it leaves'), '@end'], 'The jet lifts off here', fs=48), at_(560, 980)([S('g1', 'You leave'), '@end'], 'You: earlier', kind='big hot', fs=48), at_(900, 260)([S('g1', 'Then stay'), '@end'], 'Stay above its path', fs=62)]), [g1], sfx=CRUISE)
    d1 = v.n('d1', 'Or you wait, because it gets weaker with time. Ask for that before you roll onto the runway.', 'aim-7-4', gap=.3)
    y1 = v.call('y1', 'you', [('n', TW + ME + ','), ('q', 'request two minutes for wake turbulence.')], 'aim-7-4', hl=['q:hl'])
    v.sh('TEACH', 'Ask for more time', '3D: your Cessna at the hold line of runway 18, waiting', scene(A5, {'you': at(-47, 1519, 90, k=1.35)}, words=[top([S('d1', 'Ask for'), '@end'], 'You may ask to wait')]), [d1, y1], sfx=TAXI)
    e1 = v.n('e1', 'There is a second sentence that you will hear with other airplanes.', gap=.3)
    t2 = v.call('t2', 'twr', [('n', ME + ','), ('v', 'maintain visual separation.')], 'jo-7-2-1', hl=['v:hl'])
    y2 = v.call('y2', 'you', [('v', 'Maintain visual separation,'), ('n', ME + '.')], 'jo-7-2-1', hl=['v:hl'])
    e2 = v.n('e2', 'You said that you see it. So now it is your job to stay away from it. Do not lose it. And if you do lose it, tell them at once.', 'aim-4-4-14')
    v.sh('TEACH', 'Maintain visual separation', '3D: another airplane flies ahead of you; a ring marks it',
         scene(PROFILE, {'you': hover(30, k=1.8), 'p2': go((0, (-252, -2546, 439), 116), (30, (-245, -2549.5, 440), 116), k=1.6)}, marks=[mk('ring', [S('e2'), '@end'], p='p2', r=190, ry=105)], words=[top([S('e2', 'So now'), '@end'], 'Your job: stay away from it')]), [e1, t2, y2, e2], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. You land behind a big jet. Do you fly above its path, or below?', wait=2.4)
    f2 = v.n('f2', 'Above. The spinning air sinks, and you stay on top of it.', 'aim-7-4')
    v.sh('LIST', 'Your turn', 'The side view again with the jet\'s path; after a pause your path appears above it',
         flat('warm', marks=[html([.05, '@end'], GROUND + path(JP, '#39424A', 12, 'stroke-dasharray="34 24"')), html([S('f2'), '@end'], curls() + path(YP, '#FF5E1A', 14)), sprite([{'t': .05, 'x': 150, 'y': 352, 'rot': 30.3}, {'t': S('f1', 'Do you', 2.0), 'x': 930, 'y': 808, 'rot': 30.3}, {'t': S('f1', 'Do you', 2.6), 'x': 1080, 'y': 842, 'rot': 0}, {'t': S('f1', 'Do you', 5.6), 'x': 2150, 'y': 842, 'rot': 0}], jetside(.95), lin=1)], cards=[turn([1130, 150, 700], E('f1', '$', .1), S('f2', None, -.1), text='Above, or below?')], words=[at_(1420, 220)([S('f2'), '@end'], 'Above', color='ok', fs=84)]), [f1, f2], sfx=[*CRUISE, beep(E('f1', '$', .1))])
    v.save()


def v3():
    v = RX(F + '/v3', 10, 3, 'Key terms', 'Small words you will hear', music=2, poster=60.0, verify=['"Loud and clear" is the usual answer to "how do you hear me"; some controllers say "read you five by five" instead.']); S, E = v.S, v.E
    a1 = v.n('a1', 'Some small words come back again and again. None of them is hard, once you have heard it. Let us start with a question that you ask.')
    v.sh('SCENE', 'Small words', '3D: your Cessna on the ramp, the tower behind it', scene(NEAR, {'you': YOU}, words=[top([S('a1', 'None of'), '@end'], 'Small words')]), [a1], sfx=RAMPS)
    y1 = v.call('y1', 'you', [('n', GN + ME + ','), ('q', 'radio check, how do you hear me?')], 'pcg', hl=['q:hl'])
    g1 = v.call('g1', 'gnd', [('n', ME + ','), ('q', 'loud and clear.')], 'pcg', hl=['q:hg'])
    b1 = v.n('b1', 'A radio check: does my radio work? Loud and clear means that it does.', 'pcg')
    v.sh('TEACH', 'Radio check', '3D: the same view; you ask how well they hear you, and Ground answers', scene(NEAR, {'you': YOU}, words=[top([S('b1'), '@end'], 'Radio check: does it work?')]), [y1, g1, b1], sfx=RAMPS)
    c1 = v.n('c1', 'Now the controller wants something from you.', gap=.25)
    t1 = v.call('t1', 'app', [('n', ME + ','), ('q', 'say altitude.')], 'pcg', hl=['q:hl'])
    y2 = v.call('y2', 'you', [('q', 'Three thousand five hundred,'), ('n', ME + '.')], 'pcg', hl=['q:hl'])
    c2 = v.n('c2', 'Say only means: tell me. Say altitude: how high are you? Say heading: which way does your nose point? You look, and you answer.', 'pcg')
    v.sh('TEACH', 'Say altitude, say heading', '3D: your Cessna in the air; Approach asks for the altitude, you answer', scene(PROFILE, {'you': hover(26, k=1.9)}, cards=[chat([960, 60, 900], 470, fs=44)],
         words=[at_(1410, 640)([S('c2'), '@end'], 'Say = tell me', kind='big hot'), at_(1410, 780)([S('c2', 'how high'), '@end'], 'Altitude: how high', fs=50), at_(1410, 905)([S('c2', 'which way'), '@end'], 'Heading: which way', fs=50)]), [c1, t1, y2, c2], sfx=CABIN)
    d1 = v.n('d1', 'Then there are two words for: quickly.', gap=.25)
    t2 = v.call('t2', 'gnd', [('n', ME + ', cross runway two seven at Alpha,'), ('q', 'expedite.')], 'pcg', 'aim-4-3-18', hl=['q:hg'])
    d2 = v.n('d2', 'Expedite: go now, and do not be slow. But stay safe. Immediately is stronger. Something is wrong. Do it this second.', 'pcg')
    v.sh('TEACH', 'Expedite, immediately', '3D: your Cessna at the hold line of runway 9-27 starts to cross without stopping', scene(HOLD27, {'you': go((0, (-120, 962, 0), 0), (S('t2'), (-120, 962, 0), 0), ('@end', (-120, 1000, 0), 0), k=1.35)},
         words=[at_(1420, 170)([S('d2'), '@end'], 'Expedite: quickly'), at_(1420, 310)([S('d2', 'Immediately'), '@end'], 'Immediately: this second', color='no', fs=54)]), [d1, t2, d2], sfx=TAXI)
    e1 = v.n('e1', 'Three more. Traffic no factor: that airplane is no danger for you now. Advise intentions: tell me what you want to do. That is correct: you understood it right.', 'pcg')
    v.sh('TEACH', 'Three more', 'A list of three sayings, each with its meaning as it is said',
         flat('sky', words=[intro(S('e1', 'Traffic', -.2), 'Three more')], cards=[words([110, 150, 1700], [w(S('e1', 'Traffic'), 'Traffic no factor', 'That airplane is no danger now.', 'ok', st=S('e1', 'that airplane')), w(S('e1', 'Advise'), 'Advise intentions', 'Tell me what you want to do.', st=S('e1', 'tell me')), w(S('e1', 'That is'), 'That is correct', 'You understood it right.', 'ok', st=S('e1', 'you under'))], S('e1', 'Traffic', -.2), fs=60)]), [e1], sfx=QUIET)
    f1 = v.n('f1', 'And the two words from every movie. Over means: I am done, now you talk. Out means: we are done. So nobody says both. And in real life, you will rarely hear either one. Pilots just let go of the button.', 'pcg')
    v.sh('TEACH', 'Over, and out', 'Two cards: over with its meaning, out with its meaning; then: over and out, crossed',
         flat('sky', words=[intro(S('f1', 'Over means', -.2), 'The two movie words'), at_(960, 880)([S('f1', 'So nobody'), '@end'], 'Never both together', color='no', fs=66)], cards=[words([110, 200, 1700], [w(S('f1', 'Over means'), 'Over', 'I am done. Now you talk.', 'hot', st=S('f1', 'I am done')), w(S('f1', 'Out means'), 'Out', 'We are done.', 'no', st=S('f1', 'we are'))], S('f1', 'Over means', -.2), fs=76)]), [f1], sfx=QUIET)
    h1 = v.n('h1', 'Your turn. Approach says: say heading. What do they want?', wait=2.4)
    h2 = v.n('h2', 'Your heading. The number that your nose points to.', 'pcg')
    v.sh('LIST', 'Your turn', '3D: your Cessna in the air; a ring runs down, then the answer', scene(PROFILE, {'you': hover(14, k=1.9)}, cards=[turn([1010, 170, 840], E('h1', '$', .1), S('h2', None, -.1), text='What do they want?')], words=[at_(1430, 270)([S('h2'), '@end'], 'Your heading', color='ok', fs=84)]), [h1, h2], sfx=[*CABIN, beep(E('h1', '$', .1))])
    v.save()


def v4():
    v = RX(F + '/v4', 10, 4, 'How it works', 'Open it, close it: your flight plan', music=3, poster=50, verify=['Many pilots open and close flight plans with an app or by phone instead of the radio. Ask your flight instructor how your school does it.', 'Prairie Radio is made up for these videos. The real name and frequency are in the Chart Supplement.']); S, E = v.S, v.E
    a1 = v.n('a1', 'There is one call that only you can make. If you forget it, people may start to search for you.', 'aim-5-1-14')
    v.sh('SCENE', 'One call only you can make', '3D: your Cessna over farmland, alone', scene(PROFILE, {'you': hover(12, k=1.7)}, words=[top([S('a1', 'If you'), '@end'], 'Do not forget it')]), [a1], sfx=CABIN)
    b1 = v.n('b1', 'It is about your flight plan. That is a note for Flight Service. Who you are. Where you go. And when you will be there. If you do not arrive, they look for you.', 'aim-5-1-5', 'aim-4-1-3')
    v.sh('TEACH', 'What a flight plan is', 'A form fills in line by line: the airplane, from where to where, and the time of arrival',
         flat('sky', words=[intro(S('b1', 'Who you', -.2), 'Your flight plan'), at_(1500, 420)([S('b1', 'If you do not'), '@end'], 'Not there? They search', kind='big hot', fs=54)], cards=[card('sheet', [110, 130, 1040], S('b1', 'Who you', -.15), fs=62, title='Flight plan', rows=[{'s': 'Who: you and your Cessna', 't': S('b1', 'Who you')}, {'s': 'Where: to Cedar Flats', 't': S('b1', 'Where you')}, {'s': 'When: your arrival time', 't': S('b1', 'And when')}])]), [b1], sfx=QUIET)
    c1 = v.n('c1', 'You send it before the flight. But it sleeps, until you open it. On the radio, Flight Service is called: Radio. Say the frequency, too. They listen to many at once.', 'aim-5-1-5', 'aim-4-2-14')
    y1 = v.call('y1', 'you', [('n', RD + ME + ','), ('f', 'on one two two point two,'), ('p', 'over Aviationary,'), ('q', 'open my {VFR|V F R} flight plan to Cedar Flats.')], 'aim-4-2-14', 'aim-5-1-5', hl=['f:hb', 'q:hl'])
    r1 = v.call('r1', 'fss', [('n', ME + ', Prairie Radio, roger,'), ('q', 'flight plan is open.')], 'aim-5-1-5', hl=['q:hg'])
    v.sh('TEACH', 'Open it', '3D: your Cessna just after takeoff; the call to Flight Service and its answer', scene(PROFILE, {'you': hover(34, k=1.9)}, cards=[chat([960, 60, 900], 800, fs=44)], words=[at_(1410, 210)([S('c1', 'But it sleeps'), S('y1', None, -.3)], 'Open it first', kind='big hot')]), [c1, y1, r1], sfx=CABIN)
    d1 = v.n('d1', 'And after the flight, {close|cloze} it. Nobody does that for you. Not even Tower: they do not know that you have one. Thirty minutes after the time in your plan, the search begins.', 'aim-5-1-14')
    y2 = v.call('y2', 'you', [('n', RD + ME + ', on one two two point two,'), ('q', '{close|cloze} my {VFR|V F R} flight plan.')], 'aim-5-1-14', hl=['q:hl'])
    d2 = v.n('d2', 'The telephone works too. So write a big note, and put it where you see it.', 'aim-5-1-14')
    LINE = '<path d="M180 330H1740" stroke="#14181B" stroke-width="12"/><path d="M1740 330l-40 -26v52Z" fill="#14181B"/>'
    v.sh('TEACH', 'Close it', 'A time line: the time in your plan, and thirty minutes later the search begins; then the call that closes the plan',
         flat('sky', marks=[html([S('d1', '{close|cloze} it', -.2), '@end'], LINE + '<circle cx="560" cy="330" r="26" fill="#FF5E1A" stroke="#14181B" stroke-width="6"/>'), html([S('d1', 'Thirty min'), '@end'], '<rect x="586" y="312" width="690" height="36" fill="#FF5E1A"/><circle cx="1300" cy="330" r="34" fill="#B3261E" stroke="#14181B" stroke-width="6"/>')],
              words=[intro(S('d1', '{close|cloze} it', -.25), 'After the flight'), at_(560, 200)([S('d1', '{close|cloze} it', -.1), '@end'], 'Your time', fs=54), at_(930, 440)([S('d1', 'Thirty min'), '@end'], '30 minutes', fs=54), at_(960, 640)([S('d1', 'Not even'), S('y2', None, -.35)], 'Tower does not close it', color='no'), at_(1300, 200)([S('d1', 'the search'), '@end'], 'The search begins', color='no', fs=54), at_(960, 960)([S('d2', 'So write'), '@end'], 'CLOSE THE FLIGHT PLAN', kind='big hot', fs=64)], cards=[chat([420, 540, 1080], 330, fs=48)]), [d1, y2, d2], sfx=QUIET)
    e1 = v.n('e1', 'One more thing for Flight Service: a pilot report. You tell them what the sky is really like, and it helps everyone behind you.', 'aim-7-1-18', gap=.3)
    y3 = v.call('y3', 'you', [('n', RD + ME + ', pilot report.'), ('x', 'Over Cedar Flats, three thousand five hundred, light turbulence, clouds at five thousand.')], 'aim-7-1-18', hl=['x:hb'])
    v.sh('TEACH', 'A pilot report', '3D: your Cessna under a few clouds; you report what you see', scene(PROFILE, {'you': hover(24, k=1.9)}, words=[top([S('e1', 'a pilot report'), '@end'], 'Pilot report: what you see')]), [e1, y3], sfx=CABIN)
    f1 = v.n('f1', 'Your turn. You landed, and Tower saw you. Is your flight plan closed?', wait=2.4)
    f2 = v.n('f2', 'No. Tower does not know about it. You {close|cloze} it yourself.', 'aim-5-1-14')
    v.sh('LIST', 'Your turn', '3D: your Cessna on the ramp, the tower behind it; after a pause: no, close it yourself', scene(NEAR2, {'you': YOU}, cards=[turn([1010, 170, 840], E('f1', '$', .1), S('f2', None, -.1), text='Is it closed?')], words=[at_(1430, 270)([S('f2'), '@end'], 'No: you close it', color='no', fs=76)]), [f1, f2], sfx=[*RAMPS, beep(E('f1', '$', .1))])
    v.save()


def v5():
    v = RX(F + '/v5', 10, 5, 'Your turn', 'Full speed: can you catch it?', music=4, poster=60.0); S, E = v.S, v.E
    ear = lambda a, b: word([a, b], 'Only listen', xy=[1420, 210], kind='big', fs=84)
    a1 = v.n('a1', 'A real radio is fast. So here it comes, at full speed. Do not try to catch every word. Catch your name. And then only two or three things.')
    v.sh('SCENE', 'Full speed', '3D: the tower close up', scene(TOWER, {}, words=[at_(1500, 210)([S('a1', 'Catch your name'), '@end'], 'Your name', fs=72), at_(1500, 370)([S('a1', 'And then'), '@end'], 'Two or three things', fs=62)]), [a1], sfx=QUIET)
    b0 = v.n('b0', 'One. You are on the ramp. Which runway? Which taxiway? And where do you stop?', gap=.4)
    g1 = v.call('g1', 'gnd', ME + ', Aviationary Ground, runway one eight, taxi via Alpha, hold short of runway two seven.', 'aim-4-3-18', strip=False, speed=SPEEDF, wait=4.0)
    b1 = v.n('b1', 'One eight. Alpha. And before two seven. Once more, slowly.', 'aim-4-3-18', gap=.3)
    g2 = v.call('g2', 'gnd', [('n', ME + ', Aviationary Ground,'), ('r', 'runway one eight,'), ('v', 'taxi via Alpha,'), ('h', 'hold short of runway two seven.')], 'aim-4-3-18', hl=['r:hl', 'v:hb', 'h:hg'])
    v.sh('LIST', 'One: from Ground', '3D: your Cessna on the ramp; a fast call is heard without words; after a pause the three things appear, and the call is repeated slowly with its words',
         scene(NEAR2, {'you': YOU}, cards=[turn([1010, 120, 840], E('g1', '$', .1), S('b1', None, -.1), text='Three things?')], words=[ear(S('g1', None, -.3), E('g1')), at_(1430, 160)([S('b1'), '@end'], 'Runway 18', fs=62), at_(1430, 300)([S('b1', 'Alpha'), '@end'], 'Via Alpha', fs=62, color='blue'), at_(1430, 440)([S('b1', 'And before'), '@end'], 'Stop before 27', fs=62, color='no')]), [b0, g1, b1, g2], sfx=[*RAMPS, beep(E('g1', '$', .1))])
    c0 = v.n('c0', 'Two. You are on downwind. What is your number, and who is in front of you?', gap=.4)
    t1 = v.call('t1', 'twr', ME + ', number three, follow the Skyhawk turning base, runway one eight.', 'jo-3-8-1', strip=False, speed=SPEEDF, wait=3.4)
    c1 = v.n('c1', 'Number three. And the Skyhawk, on base. You find it first, and then you follow it.', 'aim-4-3-5')
    v.sh('LIST', 'Two: from Tower', 'The pattern from above; a fast call is heard; after a pause the airplanes appear with their numbers',
         flat('warm', marks=[html([.05, '@end'], PX.base()), sprite([mv(.05, PX.at('dw', .2), 0), mv('@end', PX.at('dw', .62), 0)], topplane(), lin=1), sprite([mv(S('c1'), PX.at('fin', .3), 180), mv('@end', PX.at('fin', .9), 180)], topplane(LANEC, .9), t=(S('c1'), '@end'), lin=1), sprite([mv(S('c1'), PX.at('base', .1), 270), mv('@end', PX.at('base', .6), 270)], topplane(SKYC, .9), t=(S('c1'), '@end'), lin=1)],
              cards=[turn([1210, 380, 660], E('t1', '$', .1), S('c1', None, -.1), text='Number? Who?')], words=[word([S('t1', None, -.3), E('t1')], 'Only listen', xy=[1535, 460], kind='big', fs=72), side([S('c1'), '@end'], 'You: number 3', 360, kind='big hot', fs=62), side([S('c1', 'And the'), '@end'], 'Follow the Skyhawk', 500, fs=56)]), [c0, t1, c1], sfx=[*CRUISE, beep(E('t1', '$', .1))])
    d0 = v.n('d0', 'Three. You are far from home. Who do you call next, and on which number?', gap=.4)
    p1 = v.call('p1', 'app', ME + ', contact Prairie Center, one two eight point five.', 'pcg', strip=False, speed=SPEEDF, wait=3.6)
    d1 = v.n('d1', 'Prairie Center. One two eight point five.', 'pcg')
    v.sh('LIST', 'Three: from Approach', '3D: your Cessna in the air; a fast call; after a pause the name and the number', scene(PROFILE, {'you': hover(24, k=1.9)}, cards=[turn([1010, 170, 840], E('p1', '$', .1), S('d1', None, -.1), text='Who? Which number?')],
         words=[ear(S('p1', None, -.3), E('p1')), at_(1430, 220)([S('d1'), '@end'], 'Prairie Center', fs=70), at_(1430, 380)([S('d1', 'One two'), '@end'], '128.5', kind='big hot', fs=96)]), [d0, p1, d1], sfx=[*CABIN, beep(E('p1', '$', .1))])
    e0 = v.n('e0', 'And four. You wait at the runway.', gap=.4)
    g3 = v.call('g3', 'gnd', OTH + ', cross runway two seven at Charlie.', 'aim-4-3-18', strip=False, speed=SPEEDF, wait=2.6)
    e1 = v.n('e1', 'Did you go? That was one two seven. You are one seven two.', 'aim-4-2-4')
    v.sh('LIST', 'Four: was that you?', '3D: your Cessna at the hold line of runway 9-27; a fast call for an airplane with a similar name; after a pause: not you', scene(HOLD27, {'you': at(-120, 962, 0, k=1.35)}, cards=[turn([1010, 120, 840], E('g3', '$', .1), S('e1', None, -.1), text='Do you go?')],
         words=[ear(S('g3', None, -.3), E('g3')), at_(1430, 180)([S('e1', 'That was'), '@end'], '1 2 7: not you', color='no', fs=72)]), [e0, g3, e1], sfx=[*TAXI, beep(E('g3', '$', .1))])
    f1 = v.n('f1', 'Was it too fast? That is normal. Play this video again tomorrow. Your ears learn it, a little more each day.')
    v.sh('LIST', 'Again tomorrow', '3D: your Cessna on the ramp in the sun', scene(NEAR, {'you': YOU}, words=[top([S('f1', 'Play'), '@end'], 'Again tomorrow', kind='big hot', fs=72)]), [f1], sfx=RAMPS)
    v.save()


if __name__ == '__main__':
    for k in (sys.argv[1:] or ['v1', 'v2', 'v3', 'v4', 'v5']): globals()[k]()
