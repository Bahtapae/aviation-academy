# The examiner of the oral exam (front page, "Ready for the real test?"). usage: ready.py <out.png> <w> <spp>
import sys; A = sys.argv[1:]; sys.argv = sys.argv[:1]
from kit import *
import plk
from plk import thing
reset('/root/bl/c172.blend'); P = Plane(); P.set(door_L=0, door_R=0, baggage_door=0, prop_angle=70)
src = open('/root/bl/cov.py').read(); exec(src[src.index('def hangar('):src.index('@scene\ndef s_systems')])
hangar(19, 24); P.park(1.0, -4.2, 52); rect(-200, 12, 200, 300, -.02, asphalt('#8E8A80', .8)); sky(el=13, az=-26, strength=.13, dust=.9)
toolchest(4.6, -7.6, 190); toolchest(6.1, -7.4, 175, '#1F2A33'); [box(s_ * 9.5 - .03, -12, 0, s_ * 9.5 + .03, 12, 2.7, mat('wns', '#1F5F8B', .5, coat=.3), 0) for s_ in (-1, 1)]; box(-9.5, -12.03, 0, 9.5, -11.97, 2.7, mat('wns2', '#1F5F8B', .5, coat=.3), 0)
T = (-1.75, 5.2)  # the table
box(T[0] - 1.0, T[1] - .45, .74, T[0] + 1.0, T[1] + .45, .79, mat('tab', '#7A4F2E', .45, coat=.3), .012); [box(T[0] + a * .9 - .03, T[1] + b * .36 - .03, 0, T[0] + a * .9 + .03, T[1] + b * .36 + .03, .74, mat('leg', '#22282D', .4), .005) for a in (-1, 1) for b in (-1, 1)]
z = .795
thing(f'p_max_{A[3] if len(A) > 3 else "point"}', T[0] - .12, T[1] - .72, 0, 1, 180 - 9)
thing('clipboard', T[0] - .36, T[1] + .10, z, 1, 172); thing('mug', T[0] - .67, T[1] - .20, z, 1, 40)
ch = D.images.load(plk.F + '23.webp') if os.path.exists(plk.F + '23.webp') else None; print('chart', ch and tuple(ch.size))
if ch: picture(plk.F + '23.webp', .92, .60, T[0] + .42, T[1] + .04, z, 184, crop=(.1, .3, .9, .7), curl=.004)
pencil(0, 0, 0) if 0 else None
lamp('AREA', (-4.4, 7.6, 3.0), 26, (1, .88, .74), 1.6, (T[0], T[1] - .6, 1.4)); lamp('AREA', (1.2, 2.6, 3.4), 45, (.75, .86, 1), 1.2, (T[0], T[1] - .7, 1.6))
W = int(A[1]); H = round(W * 850 / 1600)
cam((-1.05, 7.75, 1.86), (-1.0, 0, .62), 34, f=5, focus=(T[0], T[1] - .7, 1.5), shift=(.0, .0)); render(A[0], W, H, int(A[2]), exp=.0)
