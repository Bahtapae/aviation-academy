"""props of the thumbnails, built from simple shapes; each stands on z = 0 (or hangs around 0), front to -y, about 1 m tall"""
from kit import *
from math import *
WH, OR, BL, RE, GR, YE, DK, NV = '#F4F6F5', '#FF6A1F', '#2B86E0', '#D8322A', '#22A45A', '#FFC52E', '#1B232A', '#16324F'
def M_(c, r=.35, me=0, coat=.7, **k): return mat('pr', c, r, me, coat, **k)
def sph(p, r, m, s=(1, 1, 1), n=5): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r, matrix=Matrix.Translation(p) @ Matrix.Diagonal((*s, 1))); me = D.meshes.new('sph'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return obj('sph', me, m)
def cyl(a, b, r0, m, r1=None, seg=64, bev=.01):
    a, b = Vector(a), Vector(b); d = b - a; bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=seg, cap_ends=True, radius1=r0, radius2=r0 if r1 is None else r1, depth=d.length, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); me = D.meshes.new('cyl'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [len(p.vertices) == 4 for p in me.polygons]); o = obj('cyl', me, m)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'
    return o
def ring(c, R, r, m, axis='Y', a0=0, a1=360, sx=1, sz=1):
    P = []; n = 72
    for i in range(n + (a1 - a0 < 360)): t = radians(a0 + (a1 - a0) * i / n); x, z = cos(t) * R * sx, sin(t) * R * sz; P.append((c[0] + x, c[1], c[2] + z) if axis == 'Y' else (c[0] + x, c[1] + z, c[2]) if axis == 'Z' else (c[0], c[1] + x, c[2] + z))
    return tube(P, r, m, cyc=a1 - a0 >= 360)
def pic(img, x, y, z, w, h, em=0, rd=0):
    m = mat('pic', '#ffffff', .5, spec=.3); nt, N, L = nodes(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f'/root/bl/pap/{img}.png'); b = N['Principled BSDF']
    if em: b.inputs['Base Color'].default_value = (0, 0, 0, 1); L.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = em
    else: L.new(t.outputs[0], b.inputs['Base Color'])
    if em is None or rd: n = 96; return mesh('pic', [(x + cos(2 * pi * i / n) * w / 2, y, z + sin(2 * pi * i / n) * h / 2) for i in range(n)], [tuple(range(n))], m, uv=[(.5 + cos(2 * pi * i / n) / 2, .5 + sin(2 * pi * i / n) / 2) for i in range(n)])
    return mesh('pic', [(x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def size(img, w): i = D.images.load(f'/root/bl/pap/{img}.png'); return w * i.size[1] / i.size[0]
def poly(pts, y0, y1, m, bev=.02):
    n = len(pts); vs = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]; o = mesh('poly', vs, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], m); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT'); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; return o
def T3(s, size, m, loc, ext=.03, rx=90, rz=0):
    q = D.curves.new('T', 'FONT'); q.body = s; q.font = D.fonts.get('Archivo') or D.fonts.load('/root/bl/archivo.ttf', check_existing=True); q.size = size; q.extrude = ext; q.bevel_depth = size * .01; q.align_x = 'CENTER'; q.align_y = 'CENTER'; q.space_line = .92; q.space_character = 1.03; o = D.objects.new('T', q); C.scene.collection.objects.link(o); q.materials.append(m); o.location = loc; o.rotation_euler = (radians(rx), 0, radians(rz)); return o
def arrow3(a, b, r, m): a, b = Vector(a), Vector(b); d = (b - a).normalized(); L_ = (b - a).length; h = min(L_ * .45, r * 5); cyl(a, b - d * h, r, m, bev=0); cyl(b - d * h, b, r * 2.4, m, .001, bev=0)
# ---- the props
def globe(): sph((0, 0, 0), .5, M_('#1D7FD0')); m = M_('#FFFFFF', .5); [ring((0, 0, sin(radians(a)) * .503), cos(radians(a)) * .503, .006, m, 'Z') for a in (-60, -30, 0, 30, 60)]; [setattr(ring((0, 0, 0), .503, .006, m), 'rotation_euler', (0, 0, radians(a))) for a in range(0, 180, 30)]; cyl((0, 0, -.72), (0, 0, .72), .022, M_(OR))
def globetilt(): globe()
def thermo(): box(-.26, 0, -1, .26, .08, 1, M_(WH), .08); cyl((0, -.03, -.62), (0, -.03, .82), .055, M_('#DDE4E8', .15)); cyl((0, -.045, -.62), (0, -.045, .58), .042, M_(RE)); sph((0, -.05, -.70), .13, M_(RE)); [box(.09, -.012, -.5 + i * .13, .21 if i % 2 else .17, 0, -.485 + i * .13, M_(DK), 0) for i in range(11)]
def eye(): sph((0, 0, 0), .5, M_('#F7F7F4', .15)); cyl((0, -.44, 0), (0, -.475, 0), .235, M_('#2B7FC4', .2), .21); cyl((0, -.472, 0), (0, -.486, 0), .115, mat('pu', '#050709', .7, spec=.05), .10); sph((-.07, -.49, .08), .03, M_('#ffffff', .1, emit='#ffffff', es=1))
def dice(c=WH, face=0):
    o = box(-.5, -.5, -.5, .5, .5, .5, M_(c), .12); d = M_(DK); q = [(0, 0)]; A = .27
    for u, v in ((-A, A), (0, 0), (A, -A), (A, A), (-A, -A)): sph((u, -.5, v), .095, d, (1, .25, 1))
    for u, v in ((-A, A), (A, -A), (A, A), (-A, -A), (-A, 0), (A, 0)): sph((u, v, .5), .095, d, (1, 1, .25))
    for u, v in ((-A, A), (0, 0), (A, -A)): sph((.5, u, v), .095, d, (.25, 1, 1)); sph((-.5, u, v), .095, d, (.25, 1, 1))
def chain(br=None):
    g = M_('#C9D1D6', .22, .95, 0)
    for i in range(5):
        x = (i - 2) * .50; hot = br == i; m = M_(OR) if hot else g; P = [(cos(t) * .36 * (1 if abs(cos(t)) else 1), sin(t) * .19) for t in [k * pi / 24 for k in range(48)]]; P = P[4:-3] if hot else P; o = tube([(x + a, 0, b) if i % 2 == 0 else (x + a, b, 0) for a, b in P], .062, m, cyc=not hot)
        if hot: o.location = (0, 0, -.22); o.rotation_euler = (0, .25, 0)
def chainb(): chain(2)
def domino():
    for i, a in enumerate((62, 46, 28, 10, 0)): o = box(-.05, -.22, 0, .05, .22, .9, M_(OR if i == 4 else WH), .025); o.rotation_euler = (0, radians(a), 0); o.location = (-1.05 + i * .48, 0, 0)
def magnet(): ring((0, 0, .1), .38, .13, M_(RE), a0=180, a1=360); [(cyl((s * .38, 0, .1), (s * .38, 0, .42), .13, M_(RE)), cyl((s * .38, 0, .42), (s * .38, 0, .62), .131, M_('#F4F6F5', .3))) for s in (-1, 1)]
def boat(): poly([(-.8, .2), (-.62, -.12), (.55, -.12), (.95, .24)], -.24, .24, M_(OR), .08); cyl((.02, 0, .2), (.02, 0, 1.5), .025, M_('#8A5A32')); mesh('sail', [(.07, 0, .32), (.75, .06, .32), (.07, 0, 1.45), (.45, .1, .75)], [(0, 1, 3), (0, 3, 2)], M_('#FFFFFF', .7)); mesh('s2', [(-.03, 0, .32), (-.6, .06, .32), (-.03, 0, 1.3)], [(0, 1, 2)], M_('#FFFFFF', .7))
def balloon(): [setattr(sph((0, 0, 0), .5, M_(OR if i == 0 else WH)), 'scale', (1, 1, 1.12)) for i in range(1)]; [ring((0, 0, .02), .5, .035, M_(WH), sz=1.12).__setattr__('rotation_euler', (0, 0, radians(a))) for a in (0, 45, 90, 135)]; box(-.09, -.09, -.95, .09, .09, -.79, M_('#8A5A32', .8), .02); [tube([(x * .08, y * .08, -.8), (x * .3, y * .3, -.42)], .008, M_(DK)) for x in (-1, 1) for y in (-1, 1)]
def tl(on='g'):
    box(-.24, -.16, -.62, .24, .16, .62, M_('#20272D'), .09)
    for z, c, k in ((.38, '#FF2A1A', 'r'), (0, '#FFC21A', 'y'), (-.38, '#22E06A', 'g')): sph((0, -.15, z), .15, M_(c if k == on else '#2C343A', .25, emit=c if k == on else None, es=1.3), (1, .45, 1)); ring((0, -.18, z), .175, .022, M_('#101418'), a0=0, a1=180)
def tlr(): tl('r')
def tly(): tl('y')
def tlg(): tl('g')
def stopsign(): P = [(cos(radians(22.5 + 45 * i)), sin(radians(22.5 + 45 * i))) for i in range(8)]; poly([(x * .56, z * .56) for x, z in P], 0, .05, M_('#FFFFFF')); poly([(x * .51, z * .51) for x, z in P], -.02, .03, M_('#C8201C')); T3('STOP', .34, M_('#FFFFFF'), (0, -.03, 0), .012); cyl((0, .05, -1.5), (0, .05, -.5), .035, M_('#B9C2C8', .3, .8))
def padlock(): box(-.38, -.15, -.45, .38, .15, .15, M_(YE), .09); ring((0, 0, .15), .25, .065, M_('#C9D1D6', .2, .95), a0=0, a1=180); sph((0, -.15, -.12), .075, M_(DK), (1, .4, 1)); box(-.03, -.165, -.32, .03, -.13, -.12, M_(DK), .01)
def flame(s=1):
    O_ = [(0, -.55), (.30, -.50), (.47, -.28), (.50, .0), (.42, .22), (.34, .36), (.30, .16), (.22, .10), (.24, .38), (.16, .66), (-.02, .95), (.0, .64), (-.10, .46), (-.22, .30), (-.27, .52), (-.38, .30), (-.48, .06), (-.50, -.22), (-.32, -.48)]
    I_ = [(0, -.47), (.20, -.43), (.31, -.26), (.30, -.04), (.21, .12), (.15, -.04), (.08, .10), (.03, .36), (-.08, .16), (-.17, .02), (-.25, .12), (-.31, -.08), (-.29, -.30), (-.18, -.43)]
    poly(O_, -.10, .10, M_('#FF4A12', .35, emit='#FF3A08', es=.55), .06); poly(I_, -.20, -.08, M_('#FFB52E', .35, emit='#FFA81F', es=.7), .04)
    poly([(x * .52, z * .52 - .20) for x, z in I_], -.27, -.18, M_('#FFF0B8', .35, emit='#FFE9A0', es=.8), .03)
def smokef(): flame(); [sph((x, y, z), r, M_('#8B9197', .95, coat=0)) for x, y, z, r in ((.12, .22, .98, .26), (-.16, .28, 1.12, .24), (.36, .30, 1.20, .28), (.06, .24, 1.36, .30), (-.24, .34, 1.42, .22), (.40, .28, 1.52, .22), (.62, .32, 1.36, .18))]
def barrier():
    for i in range(8): box(-1.0 + i * .25, -.04, .55, -.75 + i * .25, .04, .75, M_(RE if i % 2 else WH), 0)
    [cyl((s * .85, 0, 0), (s * .85, 0, .95), .045, M_('#B9C2C8', .3, .8)) for s in (-1, 1)]; sph((-.85, 0, 1.02), .09, M_(YE, .3, emit=YE, es=.7)); sph((.85, 0, 1.02), .09, M_(YE, .3, emit=YE, es=.7))
def fence(): m = M_(RE); [(box(-1.1 + i * .22, -.02, 0, -1.02 + i * .22, .02, 1.05, m, .02), cyl((-1.06 + i * .22, 0, 1.04), (-1.06 + i * .22, 0, 1.18), .055, m, .001, 4, 0)) for i in range(11)]; [box(-1.15, .02, z, 1.2, .06, z + .09, M_('#A8231C'), .01) for z in (.28, .74)]
def mic(): box(-.21, -.13, -.38, .21, .13, .34, M_('#20272D'), .10); [box(-.14, -.142, .02 + i * .055, .14, -.12, .04 + i * .055, M_('#0B0F13'), .004) for i in range(5)]; box(.205, -.07, -.08, .26, .07, .18, M_(OR), .02); tube([(sin(i * .8) * .07 - .02, cos(i * .8) * .07, -.42 - i * .012) for i in range(46)], .02, M_('#20272D'))
def tower(): cyl((0, 0, 0), (0, 0, 1.15), .20, M_('#E9ECEA', .6), .15); cyl((0, 0, 1.15), (0, 0, 1.24), .30, M_('#D5DADB', .5), .34); cyl((0, 0, 1.24), (0, 0, 1.50), .28, mat('gl', '#2C6E9E', .08, .2, 1), .36, 10, 0); cyl((0, 0, 1.50), (0, 0, 1.57), .40, M_('#E9ECEA', .5), .38, 10); cyl((0, 0, 1.57), (0, 0, 1.95), .012, M_(DK)); sph((0, 0, 1.97), .035, M_(RE, .3, emit=RE, es=2)); [cyl((cos(radians(a)) * .285, sin(radians(a)) * .285, 1.24), (cos(radians(a)) * .365, sin(radians(a)) * .365, 1.5), .012, M_('#E9ECEA'), bev=0) for a in range(0, 360, 36)]
def bubble(s, c=WH, tc=DK, flip=False):
    L_ = s.replace('~', ' ').split('/'); m = M_(c); t = T3('\n'.join(L_), .3, M_(tc, .4, coat=0), (0, -.076, 0), .004); C.view_layer.update(); w, h = t.dimensions.x + .34, max(t.dimensions.y + .3, .5); box(-w / 2, -.07, -h / 2, w / 2, .07, h / 2, m, min(.069, h / 3)); f = -1 if flip else 1; poly([(-f * w * .30, -h / 2 + .06), (-f * w * .12, -h / 2 + .06), (-f * w * .36, -h / 2 - .22)], -.05, .05, m, .01)
def vor(): cyl((0, 0, 0), (0, 0, .10), .95, M_('#D9DEDF', .7), .95, 80); cyl((0, 0, .10), (0, 0, .30), .36, M_('#EDEFEE', .6)); cyl((0, 0, .30), (0, 0, 1.05), .30, M_('#F6F7F5', .4), .07); sph((0, 0, 1.05), .07, M_(RE)); [cyl((cos(radians(a)) * .75, sin(radians(a)) * .75, .1), (cos(radians(a)) * .75, sin(radians(a)) * .75, .24), .035, M_('#F6F7F5')) for a in range(0, 360, 20)]
def sat(): box(-.2, -.2, -.24, .2, .2, .24, M_('#D8B45A', .3, .7), .03); [box(s * .28 - (.75 if s < 0 else 0), -.015, -.2, s * .28 + (.75 if s > 0 else 0), .015, .2, M_('#173F86', .15, .3), .01) for s in (-1, 1)]; [box(s * (.43 + i * .15) - .006, -.022, -.2, s * (.43 + i * .15) + .006, .022, .2, M_('#C9D1D6'), 0) for s in (-1, 1) for i in range(4)]; cyl((-.4, 0, 0), (.4, 0, 0), .02, M_('#C9D1D6')); cyl((0, -.2, -.05), (0, -.34, -.12), .05, M_(WH), .19)
def disc(img, r=.6): cyl((0, .0, 0), (0, .05, 0), r * 1.02, M_('#E8EBEA', .4)); return pic(img, 0, -.004, 0, 2 * r, 2 * r, rd=1)
def compass(): cyl((0, -.03, 0), (0, .10, 0), .60, M_(DK)); ring((0, -.03, 0), .60, .05, M_(YE, .25, .6)); v = .53; pic('rose', 0, -.036, 0, 2 * v, 2 * v, rd=1); poly([(0, .44), (.075, 0), (-.075, 0)], -.09, -.06, M_(RE), .006); poly([(0, -.44), (.075, 0), (-.075, 0)], -.09, -.06, M_('#E8ECEE'), .006); sph((0, -.09, 0), .05, M_(YE, .25, .6))
def seesaw(): poly([(-.18, 0), (.18, 0), (0, .36)], -.2, .2, M_(NV)); b = box(-1.3, -.13, .36, 1.3, .13, .43, M_(WH)); w = box(-1.2, -.2, .43, -.7, .2, .93, M_(OR), .05); q = box(.55, -.13, .43, .85, .13, .73, M_(BL), .04)
def seesaw2():
    poly([(-.18, 0), (.18, 0), (0, .36)], -.2, .2, M_(NV)); E = D.objects.new('sw', None); C.scene.collection.objects.link(E); E.location = (0, 0, .36); E.rotation_euler = (0, radians(9), 0)
    for o in (box(-1.3, -.13, 0, 1.3, .13, .07, M_(WH)), box(-.55, -.17, .07, -.15, .17, .47, M_(OR), .05), box(.85, -.17, .07, 1.25, .17, .47, M_(OR), .05)): o.parent = E
def target(): [cyl((0, -.02 * i, 0), (0, .05 - .02 * i, 0), r, M_(c)) for i, (r, c) in enumerate(((.6, RE), (.45, WH), (.30, RE), (.15, WH)))]
def hourglass():
    g = M_('#C8E2F0', .05, alpha=.28); s = M_('#E8B04A', .9, coat=0); cyl((0, 0, .06), (0, 0, .5), .34, g, .03, bev=0); cyl((0, 0, .5), (0, 0, .94), .03, g, .34, bev=0); cyl((0, 0, .07), (0, 0, .24), .31, s, .17, bev=0); cyl((0, 0, .54), (0, 0, .72), .02, s, .17, bev=0); [cyl((0, 0, z), (0, 0, z + .07), .40, M_(OR)) for z in (0, .93)]; [cyl((cos(a) * .35, sin(a) * .35, .06), (cos(a) * .35, sin(a) * .35, .94), .02, M_(OR)) for a in (.5, 2.6, 4.7)]
def dial(img='dial_f'): cyl((0, -.02, 0), (0, .16, 0), .62, M_('#171C20')); ring((0, -.03, 0), .60, .04, M_('#8E989F', .25, .9)); pic(img, 0, -.026, 0, 1.12, 1.12, rd=1)
def letter_(): box(-.7, -.02, -.45, .7, .02, .45, M_('#FBFBF7', .7, coat=0), .01); [tube([(-.69, -.03, .44), (0, -.035, -.06), (.69, -.03, .44)], .008, M_('#9AA6AE'))]; cyl((0, -.02, -.06), (0, -.06, -.06), .11, M_(RE))
def door(): m = M_(WH); [box(a, -.06, 0, b, .06, 2.1, m) for a, b in ((-.56, -.46), (.46, .56))]; box(-.56, -.06, 2.02, .56, .06, 2.12, m); box(-.5, .02, 0, .5, .04, 2.05, M_('#FFD9A0', .9, emit='#FFB84A', es=.9), 0); o = box(0, -.03, 0, .92, .03, 2.0, M_(OR)); o.location = (-.46, -.04, 0); o.rotation_euler = (0, 0, radians(-68)); 
def shield(): poly([(-.5, .5), (0, .62), (.5, .5), (.46, -.05), (.26, -.42), (0, -.62), (-.26, -.42), (-.46, -.05)], 0, .14, M_(BL), .05); poly([(-.24, .02), (-.08, -.18), (.28, .26), (.20, .34), (-.08, 0), (-.17, .10)], -.05, .03, M_(WH), .012)
def tick(): poly([(-.55, .0), (-.18, -.42), (.6, .5), (.42, .66), (-.17, -.06), (-.38, .18)], 0, .18, M_(GR), .03)
def cross(): [setattr(box(-.62, 0, -.13, .62, .18, .13, M_(RE), .03), 'rotation_euler', (0, radians(a), 0)) for a in (45, -45)]
def tire(): ring((0, 0, .5), .36, .15, M_('#1C2125', .8, coat=0), 'Y'); cyl((0, -.08, .5), (0, .08, .5), .24, M_('#E6EAEB', .3, .4)); cyl((0, -.10, .5), (0, .10, .5), .08, M_('#9AA4AA', .3, .8))
def bulb(on=1): sph((0, 0, .2), .34, M_('#FFE9B0', .2, emit='#FFC64A', es=1.6 if on else 0)); cyl((0, 0, -.18), (0, 0, .0), .16, M_('#FFE9B0', .2, emit='#FFC64A', es=1.0 if on else 0), .27, bev=0); [ring((0, 0, -.22 - i * .06), .155, .03, M_('#B9C2C8', .25, .9), 'Z') for i in range(4)]; cyl((0, 0, -.46), (0, 0, -.16), .14, M_('#B9C2C8', .25, .9))
def lampw(c='#22E06A'): cyl((0, .3, 0), (0, -.12, 0), .16, M_('#20272D'), .30); cyl((0, -.12, 0), (0, -.15, 0), .27, M_(c, .2, emit=c, es=1.6)); box(-.04, .05, -.45, .04, .16, -.1, M_('#20272D'), .02)
def lamp_g(): lampw()
def lamp_r(): lampw('#FF2A1A')
def lamp_w(): lampw('#FFFFFF')
def sign(img, w=1.0, legs=True): h = size(img, w); box(-w / 2 - .03, 0, -.03, w / 2 + .03, .12, h + .03, M_('#171C20'), .03); pic(img, 0, -.003, h / 2, w, h, .35 if 0 else 0); [cyl((s * w * .32, .06, -.42), (s * w * .32, .06, 0), .03, M_('#8E989F', .3, .8)) for s in (-1, 1)] if legs else 0
def screen(img, w=1.2): h = size(img, w); box(-w / 2 - .09, 0, -h / 2 - .07, w / 2 + .09, .25, h / 2 + .07, M_('#23292E', .5), .04); pic(img, 0, -.003, 0, w, h, 1.0); [cyl((s * (w / 2 + .20), .0, z), (s * (w / 2 + .20), -.12, z), .075, M_('#3A4248', .4), .065) for s in (-1, 1) for z in ()]
def radio(img, w=1.5): h = size(img, w); box(-w / 2 - .42, 0, -h / 2 - .14, w / 2 + .42, .3, h / 2 + .14, M_('#23292E', .5), .04); pic(img, 0, -.003, 0, w, h, 1.1); [(cyl((s * (w / 2 + .22), .01, 0), (s * (w / 2 + .22), -.10, 0), .14, M_('#454E55', .4), .13), cyl((s * (w / 2 + .22), -.08, 0), (s * (w / 2 + .22), -.17, 0), .085, M_('#6B757C', .35), .08)) for s in (-1, 1)]
def slabpic(img, w=1.6): h = size(img, w); box(-w / 2, -h / 2, -.10, w / 2, h / 2, -.002, M_('#5E6469', .9, coat=0), .01); m = mat('pic', '#ffffff', .8, spec=.2); nt, N, L = nodes(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f'/root/bl/pap/{img}.png'); L.new(t.outputs[0], N['Principled BSDF'].inputs['Base Color']); mesh('sp', [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def cake():
    for r, z0, z1, a in ((.45, 0, .34, .5), (.8, .34, .68, .4), (1.15, .68, 1.02, .3)): cyl((0, 0, z0), (0, 0, z1), r, mat('ck', '#FFFFFF', .15, 0, .6, alpha=a), bev=0); [ring((0, 0, z), r, .013, M_(OR), 'Z') for z in (z0, z1)]
def can(): cyl((0, 0, 0), (0, 0, .55), .6, mat('ck', '#FFFFFF', .15, 0, .6, alpha=.42), bev=0); [ring((0, 0, z), .6, .014, M_(OR), 'Z') for z in (0, .55)]
def cshelf():
    for r, z0, z1, a in ((.5, 0, .7, .42), (1.0, .32, .7, .3)): cyl((0, 0, z0), (0, 0, z1), r, mat('ck', '#D2479B', .15, 0, .6, alpha=a), bev=0); [ring((0, 0, z), r, .013, M_('#B02A7C'), 'Z') for z in (z0, z1)]
def para(): 
    [sph((0, 0, .2), .7, M_(OR if i == 0 else WH), (1, 1, .62)) for i in range(1)]; bmc = box(-1, -1, -.6, 1, 1, .16, M_(WH), 0); 
    o = D.objects['sph'] if 'sph' in D.objects else None; b = o.modifiers.new('c', 'BOOLEAN'); b.object = bmc; b.operation = 'DIFFERENCE'; bmc.hide_render = True; [tube([(cos(radians(a)) * .68, sin(radians(a)) * .68, .17), (cos(radians(a)) * .06, sin(radians(a)) * .06, -.75)], .008, M_(DK)) for a in range(0, 360, 45)]
def slab_(img, w): h = size(img, w); box(-w / 2 - .03, 0, -h / 2 - .03, w / 2 + .03, .08, h / 2 + .03, M_('#FFFFFF', .5), .03); pic(img, 0, -.003, 0, w, h)
def speedsign(): cyl((0, 0, 0), (0, .06, 0), .6, M_('#C8201C')); cyl((0, -.01, 0), (0, .05, 0), .50, M_('#FFFFFF')); T3('250', .40, M_('#17222B'), (0, -.03, .06), .012); T3('knots', .15, M_('#17222B'), (0, -.03, -.22), .008); cyl((0, .07, -1.4), (0, .07, -.4), .04, M_('#B9C2C8', .3, .8))
def pitot(ar=1): m = M_('#D9DFE2', .25, .7); box(-.12, -.035, .0, .22, .035, .55, m, .03); tube([(.05, 0, .03), (-.10, 0, -.02), (-.75, 0, -.02)], .062, m); cyl((-.752, 0, -.02), (-.70, 0, -.02), .040, M_(DK), bev=0); cyl((-.70, 0, -.02), (-.755, 0, -.02), .064, m, .048, bev=0); cyl((-.754, 0, -.02), (-.760, 0, -.02), .036, M_('#07090B', .9, coat=0), bev=0); box(-.45, -.3, .55, .55, .3, .68, M_('#F4F6F5'), .05); [arrow3((-1.45, -.02, z), (-.92, -.02, z), .032, M_(OR)) for z in (.16, -.02, -.20)] if ar else 0
def pitotice(): pitot(0); [sph((x, y, z), r, M_('#EAF6FF', .15, coat=1), (1.15, 1, .9)) for x, y, z, r in ((-.76, 0, -.02, .12), (-.68, -.03, .05, .09), (-.60, .02, -.07, .08), (-.13, -.02, .12, .09), (-.14, .0, .26, .10), (-.13, -.01, .41, .09), (-.47, -.31, .60, .08), (-.46, -.18, .63, .10), (-.46, 0, .61, .09), (-.46, .16, .62, .10))]
def mast():
    m = M_('#D8322A'); w = M_('#F4F6F5'); n = 8
    for i in range(n):
        c = m if i % 2 == 0 else w; a, b = .20 - i * .02, .20 - (i + 1) * .02; z0, z1 = i * .26, (i + 1) * .26
        for k in range(3): t0, t1 = 2 * pi * k / 3, 2 * pi * (k + 1) / 3; p0, p1 = (cos(t0) * a, sin(t0) * a, z0), (cos(t0) * b, sin(t0) * b, z1); q1 = (cos(t1) * b, sin(t1) * b, z1); cyl(p0, p1, .014, c, bev=0); cyl(p0, q1, .008, c, bev=0); cyl(p1, q1, .008, c, bev=0)
    cyl((0, 0, n * .26), (0, 0, n * .26 + .35), .012, w); sph((0, 0, n * .26 + .37), .035, M_(RE, .3, emit=RE, es=3)); [tube([(0, 0, z), (s * x, .1, 0)], .004, M_('#E9EEF0')) for z, x in ((1.0, .75), (1.9, 1.1)) for s in (-1, 1)]
def tri(): A, B_, C_ = (-.75, 0, 0), (.45, 0, .85), (.75, 0, .12); arrow3(A, B_, .045, M_(BL)); arrow3(B_, C_, .045, M_(WH)); arrow3(A, C_, .045, M_(OR))
def windside(): cyl((0, 0, 0), (0, .05, 0), .62, M_('#E8EBEA')); pic('windside', 0, -.004, 0, 1.2, 1.2, rd=1)
def puzzle(): 
    def pc(x, c, r): o = box(-.36, -.09, -.36, .36, .09, .36, M_(c), .05); k = cyl((.44, -.09, 0), (.44, .09, 0), .13, M_(c)); [setattr(q, 'location', (x, 0, .45)) or setattr(q, 'rotation_euler', (0, radians(r), 0)) for q in (o, k)]
    pc(-.48, BL, 0); pc(.62, WH, 24)
def bubble5(): sph((0, 0, 0), .5, M_('#FFFFFF'), (1.25, .35, .8)); sph((-.42, 0, -.50), .11, M_('#FFFFFF')); sph((-.60, 0, -.72), .065, M_('#FFFFFF')); T3('5', .5, M_(OR, coat=0), (0, -.20, 0), .02)
def flagc(): cyl((-.5, 0, 0), (-.5, 0, 1.5), .03, M_('#8E989F', .3, .8)); [[box(-.47 + i * .2, -.012, .80 + j * .2, -.27 + i * .2, .012, 1.0 + j * .2, M_(DK if (i + j) % 2 else WH), 0) for i in range(5)] for j in range(3)]
def trophy(): cyl((0, 0, 0), (0, 0, .16), .26, M_(DK), .22); cyl((0, 0, .16), (0, 0, .42), .05, M_('#F2B52C', .2, .9)); cyl((0, 0, .42), (0, 0, .95), .12, M_('#F2B52C', .2, .9), .34); [ring((s * .34, 0, .74), .16, .03, M_('#F2B52C', .2, .9)) for s in (-1, 1)]
def bike(): pass
ALL = {k: v for k, v in list(globals().items()) if callable(v) and k in ('globe thermo eye dice chain chainb domino magnet boat balloon tlr tly tlg stopsign padlock flame smokef barrier fence mic tower vor sat compass seesaw seesaw2 target hourglass door shield tick cross tire bulb pitot pitotice mast tri windside puzzle bubble5 flagc trophy lamp_g lamp_r lamp_w cake can cshelf'.split())}
ALL['mail'] = letter_; ALL['e6b'] = lambda: disc('e6b'); ALL['rose'] = lambda: disc('rose')
ALL['env'] = lambda: slab_('env', 1.05); ALL['wxmap'] = lambda: slab_('wxmap', 1.5); ALL['fronts'] = lambda: slab_('fronts', 1.5); ALL['xwc'] = lambda: slab_('xwc', 1.1); ALL['matrix'] = lambda: slab_('matrix', 1.2); ALL['speed'] = speedsign
for d_ in ('dial_f', 'dial_e', 'dial_h'): ALL[d_] = (lambda d=d_: dial(d))
def build(n):
    if n in ALL: return ALL[n]()
    if n[0] == '%': return sign(n[1:])
    if n[0] == '$': return radio(n[1:])
    if n[0] == '=': return screen(n[1:])
    if n[0] == '_': return slabpic(n[1:])
    if n[0] == '"': s, _, c = n[1:].partition(':'); return bubble(s, *({'o': (OR, WH), 'b': (BL, WH), 'g': (GR, WH), 'r': (RE, WH), 'd': (DK, WH), 'y': (YE, DK)}.get(c[:1], (WH, DK))), flip='f' in c)
    return None
