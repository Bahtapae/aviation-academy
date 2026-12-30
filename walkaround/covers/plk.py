# The picture kit of the video thumbnails: one small description -> one picture of the course's own 3D things.
from kit import *
import zlib
F = '/home/user/aviation-academy/assets/practice/fig/'
def link_colors(o):
    """clothes and hair keep their colors per vertex: use them"""
    if o.type != 'MESH': return
    nm = next((a.name for a in o.data.attributes if a.name.upper() == '_VC'), None)
    if not nm: return
    for m in o.data.materials:
        if not m or not m.use_nodes or m.get('vc'): continue
        N, L = m.node_tree.nodes, m.node_tree.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
        if b and not b.inputs['Base Color'].links: a = N.new('ShaderNodeAttribute'); a.attribute_name = nm; L.new(a.outputs['Color'], b.inputs['Base Color']); m['vc'] = 1
FONT = '/root/bl/archivo.ttf'
def thing(n, x=0, y=0, z=0, s=1, rz=0, rx=0, ry=0):
    """'@name' a sheet of paper, '#name' a book with that cover, '!words' big solid letters (a tilde is a space; '!words:color'), or one of the course's own things. s = size (paper, letters: metres)"""
    if n[0] in '@#':
        im = D.images.load(f'/root/bl/pap/{n[1:]}.png'); w, h = s, s * im.size[1] / im.size[0]; E = D.objects.new('T_' + n, None); C.scene.collection.objects.link(E); o = picture(f'/root/bl/pap/{n[1:]}.png', w, h, 0, 0, 0, curl=0 if n[0] == '#' else .02 * s); o.parent = E
        if n[0] == '#': t = s * .11; pg = box(-w / 2 + .01 * s, -h / 2 + .01 * s, -t + .012 * s, w / 2 - .012 * s, h / 2 - .01 * s, -.008 * s, mat('pages', '#F0EBDD', .9), 0); bk = box(-w / 2, -h / 2, -t, w / 2, h / 2, -t + .012 * s, mat('bk', '#16324F', .5), .004 * s); fr = box(-w / 2 - .004, -h / 2, -.01 * s, w / 2, h / 2, -.002 * s, mat('bk2', '#16324F', .5), .003 * s); sp = box(-w / 2 - .012 * s, -h / 2, -t, -w / 2, h / 2, -.002 * s, mat('bk3', '#16324F', .5), .004 * s); [setattr(q, 'parent', E) for q in (pg, bk, fr, sp)]
        E.location = (x, y, z); E.rotation_euler = (radians(rx), radians(ry), radians(rz)); return E
    import props
    if n in props.ALL or n[0] in '%$=_"':
        h0 = set(D.objects); props.build(n); E = D.objects.new('T_' + n[:20], None); C.scene.collection.objects.link(E); [setattr(o, 'parent', E) for o in D.objects if o not in h0 and o is not E and o.parent is None]; E.location = (x, y, z); E.scale = (s, s, s); E.rotation_euler = (radians(rx), radians(ry), radians(rz)); E.location[2] += -min(p.z for p in corners(E.children_recursive)) if z == 0 else 0; return E
    if n[0] == '!':
        w, _, c = n[1:].partition(':'); q = D.curves.new('T', 'FONT'); q.body = w.replace('~', ' ').replace('|', chr(10)); q.font = D.fonts.get('Archivo') or D.fonts.load(FONT, check_existing=True); q.size = s; q.extrude = s * .10; q.bevel_depth = s * .012; q.bevel_resolution = 3; q.align_x = 'CENTER'; q.space_line = .85; o = D.objects.new('T', q); C.scene.collection.objects.link(o); q.materials.append(mat('let', c or '#FFFFFF', .35, coat=.6)); o.location = (x, y, z); o.rotation_euler = (radians(rx or 90), radians(ry), radians(rz)); return o
    a = set(D.objects); bpy.ops.import_scene.gltf(filepath=f'/root/bl/glb/t/{n}.glb'); new = [o for o in D.objects if o not in a]; E = D.objects.new('T_' + n, None); C.scene.collection.objects.link(E)
    for o in new:
        link_colors(o)
        if o.parent not in new: o.parent = E
    for m in D.materials:
        if m.use_nodes and not m.get('soft') and n.startswith('p_'):
            b = next((q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None)
            if b: b.inputs['Specular IOR Level'].default_value = .3; m['soft'] = 1
    E.location = (x, y, z); E.scale = (s,) * 3; E.rotation_euler = (radians(rx), radians(ry), radians(rz)); return E
def stars(n=500):
    random.seed(4); pts = []
    for i in range(n): a = random.uniform(-1.9, 1.9); e = random.uniform(.06, 1.0); r = 30000; pts.append((sin(a) * cos(e) * r, cos(a) * cos(e) * r, sin(e) * r))
    bulbs(pts, '#DCE6FF', 4, 26)
def citylights(z, n=900, seed=3, spread=9000, cy=5200, e=30):
    random.seed(seed); A, B = [], []
    for i in range(n):
        k = random.random(); x, y = random.gauss(0, spread * .34), cy + random.gauss(0, spread * .22)
        if k < .6: x = round(x / 260) * 260 + random.gauss(0, 8)
        else: y = round(y / 300) * 300 + random.gauss(0, 8)
        if hypot(x, y) > 1300: (A if random.random() < .75 else B).append((x, y, z + 8))
    bulbs(A, '#FFB55C', e, 7); bulbs(B, '#E8F0FF', e, 7)
SKY = {}
def light(kind, view=0, alt=0, exp=None):
    """sky, sun and air. view = compass direction the camera looks; sun directions are measured from it"""
    q = dict(exp=0, look='AgX - Medium High Contrast', air=None)
    if kind == 'day': sky(el=36, az=view + 222, strength=.07, dust=.5); q.update(air=((.42, .60, .86), 30000, .8))
    elif kind == 'noon': sky(el=58, az=view + 200, strength=.07, dust=.5); q.update(air=((.42, .60, .86), 26000, .8))
    elif kind == 'haze': sky(el=24, az=view + 140, strength=.075, dust=3); q.update(air=((.62, .68, .74), 5200, .95))
    elif kind == 'gold': sky(el=11, az=view + 238, strength=.085, dust=1); q.update(air=((.66, .62, .64), 26000, .8), exp=.15)
    elif kind == 'rise': sky(el=5.5, az=view + 18, strength=.085, clouds=(.56, 1.0, (9, 4.6, 3.2), 3), dust=1.1); q.update(air=((.95, .58, .34), 11000, 1.4), exp=.1)
    elif kind == 'dusk': sky(el=1.6, az=view - 24, strength=.13, clouds=(.56, 1.2, (4.2, 1.6, 1.1), 8), dust=1.8); q.update(air=((.62, .36, .28), 9000, .6), exp=.55)
    elif kind == 'night': blend_sky('#03070F', '#14243C', '#0A1320', .5); stars(); lamp('SUN', (0, 0, 10), .22, (.62, .74, 1), 2, (sin(radians(view + 40)) * 5, cos(radians(view + 40)) * 5, 4)); q.update(air=((.012, .024, .05), 12000, 1), exp=.7)
    elif kind == 'grey': blend_sky('#7F8D9A', '#B9C2C9', '#9AA5AD', .9); lamp('SUN', (0, 0, 10), 1.1, (.92, .96, 1), 30, (-3, 4, 0)); q.update(air=((.40, .45, .50), 4200, .95), look='AgX - High Contrast', exp=-.1)
    elif kind == 'storm': blend_sky('#27323D', '#77838E', '#5A6670', .75); lamp('SUN', (0, 0, 10), 1.5, (1, .95, .88), 12, (sin(radians(view - 40)) * 8, cos(radians(view - 40)) * 8, 6)); q.update(air=((.20, .24, .29), 6500, .9), look='AgX - High Contrast', exp=.1)
    elif kind == 'fog': blend_sky('#A9B4BC', '#C9D0D4', '#C0C8CC', .95); lamp('SUN', (0, 0, 10), .7, (1, .98, .94), 40, (-3, 4, 2)); q.update(air=((.60, .65, .68), 150, .95, 0, ('',)), exp=-.15)
    return q
def low_deck(z, n=26, seed=1, col='#C3CAD1', base='#6B7680', cy=1800, spread=2600, sz=900, zs=.4, near=300):
    random.seed(seed)
    for i in range(n): s_ = sz * random.uniform(.7, 1.4); cloud_s((random.uniform(-spread, spread), near + random.random() ** 1.2 * cy * 2, z), (s_, s_ * .8, s_ * .4), seed * 50 + i, col, lumps=16, det=1.1, zs=zs, base=base, upto=.8, voxel=s_ / 44, soft=.3)
def cumulus(z, spots, seed=1, k=.3, vox=60, col='#ffffff', base=None): [cloud_s((x, y, z), (s_, s_ * .8, s_ * k), seed * 40 + i, col, det=1.1, lumps=26, voxel=s_ / vox, base=base) for i, (x, y, s_) in enumerate(spots)]
def storm(x=600, y=8200, z=-560, k=1.0, anvil=True, bolt_=None, seed=0):
    B = dict(det=1.15, soft=.16, base='#141B23'); q = lambda a: tuple(v * k for v in a)
    cloud_s((x + 200 * k, y, z), q((7600, 3600, 1500)), 3 + seed, '#AAB3BD', lumps=60, voxel=90 * k, upto=1.9, **B); cloud_s((x, y + 100, z + 860 * k), q((5200, 3200, 2500)), 5 + seed, '#C3CAD3', lumps=60, voxel=72 * k, upto=1.5, **B); cloud_s((x + 800 * k, y + 100, z + 2260 * k), q((3900, 2800, 1700)), 6 + seed, '#D3D8DF', lumps=44, voxel=62 * k, upto=1.0, **{**B, 'base': '#4A5561'})
    if anvil: cloud_s((x + 3200 * k, y + 400, z + 3600 * k), q((12500, 4300, 900)), 7 + seed, '#E9ECEF', lumps=120, voxel=110 * k, zs=.34, det=.8, soft=.3, base='#8A95A2', upto=.5)
    if bolt_: bx, gz = bolt_; bolt((bx, y - 1800 * k, z + 300 * k), (bx - 260 * k, y - 1900 * k, gz), 9 * k, 4, e=26); lamp('POINT', (bx, y - 2100 * k, z + 200 * k), 1.1e8 * k * k, (.7, .82, 1), 160 * k)
def rain(x, y, z0, z1, w, d, col='#8D99A5', a=.5):
    m = D.materials.new('rain'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = srgb(col); e.inputs[1].default_value = .5; mx = N.new('ShaderNodeMixShader'); g = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (26, 26, .5); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; L.new(g.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = a * 1.5; lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(lw.outputs['Facing'], iv.inputs[1]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(iv.outputs[0], m2.inputs[0]); L.new(n.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], m2.inputs[1]); L.new(m2.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=60, radius1=w / 2, radius2=w / 2 * .85, depth=z1 - z0, matrix=Matrix.Translation((x, y, (z0 + z1) / 2)) @ Matrix.Diagonal((1, d / w, 1, 1))); me = D.meshes.new('rain'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); obj('rain', me, m)
def flat(col, e=1.0, a=1): m = mat('flat', col, .6, emit=col, es=.22 * e, alpha=a, spec=.2); return m
OR, WH, BL, RE, GR, YE = '#FF4A08', '#FFFFFF', '#2F8BFF', '#FF2A1A', '#22C55E', '#FFC21A'
def arrow(p, d, L_, col=OR, r=.09, w=None):
    """a thick arrow from p along d"""
    p, d = Vector(p), Vector(d).normalized(); m = flat(col); w = w or r * 2.7; h = w * 1.9; q = d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=36, cap_ends=True, radius1=r, radius2=r, depth=L_ - h, matrix=Matrix.Translation(p) @ q @ Matrix.Translation((0, 0, (L_ - h) / 2))); bmesh.ops.create_cone(bm, segments=36, cap_ends=True, radius1=w, radius2=0, depth=h, matrix=Matrix.Translation(p) @ q @ Matrix.Translation((0, 0, L_ - h / 2))); me = D.meshes.new('arr'); bm.to_mesh(me); bm.free(); o = obj('arr', me, m); return o
def curve_arrow(c, r, a0, a1, axis='Z', col=OR, t=.08, M=None):
    """a bent arrow around c in the plane across an axis; degrees"""
    M = M or Matrix(); c = Vector(c); f = {'Z': lambda a: Vector((cos(a), sin(a), 0)), 'X': lambda a: Vector((0, cos(a), sin(a))), 'Y': lambda a: Vector((sin(a), 0, cos(a)))}[axis]; P_ = [M @ (c + f(radians(a0 + (a1 - a0) * i / 30)) * r) for i in range(31)]; tube(P_[:-2], t, flat(col)); arrow(P_[-4], P_[-1] - P_[-4], (P_[-1] - P_[-4]).length + t * 4, col, t * .98, t * 2.9)
def streams(P, spans=(-4.75, -3.9, -3.0, -2.1, -1.3, 1.3, 2.1, 3.0, 3.9, 4.75), aoa=0, sep=False):
    M = P.root.matrix_world.copy(); mo = mat('air', '#FFFFFF', .2, emit='#FFFFFF', es=1.6); mu = mat('air2', OR, .2, emit='#FF3C00', es=.45); random.seed(2)
    for i, x in enumerate(spans):
        for up in ((1, 0) if i % 2 else (1,)):
            pts = []
            for k in range(26):
                y = -.6 + k * .33; t = (y - 1.95) / 1.65; z = 2.08
                if up: z += .34 * exp(-((t - .3) / .55) ** 2) + .05 - max(0, t - .7) * .16 - .02 * max(0, t - .7) ** 2
                else: z += -.12 * exp(-((t - .4) / .6) ** 2) - .06 - max(0, t - .7) * .15 - .02 * max(0, t - .7) ** 2
                j = max(0, t - .25) if sep and up else 0; pts.append(M @ Vector((x + (random.gauss(0, .16) * min(1, j * 2)), y, z + j * .55 + random.gauss(0, .2) * min(1, j * 1.6))))
            tube(pts, .014, mo if up else mu, taper=lambda t: .15 + 1.1 * sin(pi * min(1, t * 1.02)) ** .7)
def wake(P, L_=70, col=WH, sink=.10, r0=.25, grow=.022):
    M = P.root.matrix_world.copy(); m = mat('wake', col, .3, emit=col, es=.8)
    for s_ in (-1, 1): tube([M @ Vector((s_ * (5.0 + min(1, t / 60) * .6) + s_ * -cos(t * 1.15) * (r0 + grow * t), 3.0 + t, 2.1 - t * sink + sin(t * 1.15) * (r0 + grow * t))) for t in [k * .35 for k in range(int(L_ / .35))]], .03, m, taper=lambda t: 1.4 - t)
def glass(r, z0, z1, cx=0, cy=0, col='#4FB4FF', a=.1, inner=0, line=None, e=1.0, seg=160, flat_=None):
    """see-through airspace: a can (or a shelf) with bright edges"""
    m = D.materials.new('g'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = srgb(col); em.inputs[1].default_value = e; lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = a * 2.4; mu.inputs[2].default_value = a * .8; L.new(lw.outputs['Facing'], mu.inputs[0]); L.new(mu.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); lw_ = line or max(4, r * .0036); ln = mat('ln', col, 1, emit=col, es=2.2)
    for R_ in ((r, inner) if inner else (r,)):
        vs = [(cx + cos(i / seg * 2 * pi) * R_, cy + sin(i / seg * 2 * pi) * R_, z) for z in (z0, z1) for i in range(seg)]; mesh('ring', vs, [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)], m, True)
        for z in (z0, z1): tube([(cx + cos(i / 48 * 2 * pi) * R_, cy + sin(i / 48 * 2 * pi) * R_, z) for i in range(48)], lw_, ln, cyc=True)
    mesh('top', [(cx, cy, z1)] + [(cx + cos(i / seg * 2 * pi) * r, cy + sin(i / seg * 2 * pi) * r, z1) for i in range(seg)], [(0, i + 1, (i + 1) % seg + 1) for i in range(seg)], m); return m
def slab(x0, y0, z0, x1, y1, z1, col='#4FB4FF', a=.12, line=6):
    """a see-through block of air with bright edges"""
    m = D.materials.new('g'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = a; t = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = srgb(col); L.new(t.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); V_ = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; mesh('slab', V_, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m); ln = mat('ln', col, 1, emit=col, es=2)
    for a_, b_ in ((0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (7, 4), (0, 4), (1, 5), (2, 6), (3, 7)): tube([V_[a_], V_[b_]], line, ln)
class G: P = None; q = None; view = 0
def corners(objs):
    C.view_layer.update(); return [o.matrix_world @ Vector(b) for o in objs if o.type in ('MESH', 'FONT', 'CURVE') and not o.hide_render for b in o.bound_box]
def fitcam(pts, box=(.5, .985, .07, .93), lo=.6, hi=1.8, mid=True):
    """zoom and shift the camera so that the points fill the box (parts of the picture: left, right, bottom, top); the words stand in the left half"""
    C.view_layer.update(); o = C.scene.camera; c = o.data; Mi = o.matrix_world.inverted(); q = [Mi @ p for p in pts]; q = [(p.x / -p.z, p.y / -p.z) for p in q if p.z < -.05]
    u0, u1, v0, v1 = min(a for a, _ in q), max(a for a, _ in q), min(b for _, b in q), max(b for _, b in q); k0 = c.lens / 36; bw, bh = box[1] - box[0], (box[3] - box[2]) * 9 / 16; k = min(bw / (u1 - u0), bh / (v1 - v0)); k = max(k0 * lo, min(k0 * hi, k)); c.lens = k * 36
    cx = (box[0] + box[1]) / 2; cy = (box[2] + box[3]) / 2; w_ = (u1 - u0) * k; cx = min(cx, box[1] - w_ / 2) if w_ <= bw else box[0] + w_ / 2; c.shift_x = .5 + (u0 + u1) / 2 * k - cx; c.shift_y = (v0 + v1) / 2 * k - (cy - .5) * 9 / 16
def exb(sky_): return {'storm': .95, 'grey': .35, 'night': .35, 'dusk': .3, 'fog': .15}.get(sky_, .12)
def abox(az):
    """where the airplane stands: its nose free of the words, its tail or a wing tip may leave the picture"""
    a = (az + 180) % 360 - 180; return (.45, 1.34, -.02, 1.02) if 25 <= a <= 125 else (.45, 1.14, .0, 1.0) if abs(a) > 125 else (.46, 1.06, .0, 1.0) if a > -25 else (.30, .99, .0, 1.0)
def newP(**k):
    P = Plane(); st = dict(k); P.set(**st); G.P = P; return P
def paint(P, names, col=OR): P.color([n for n in names if n in D.objects], mat('Orange', col, .35, coat=1, emit=col, es=.12))
def ext(ex, P, alt, view=0):
    """the extras of a picture, by name"""
    M = P.root.matrix_world.copy() if P else Matrix(); c = M @ Vector((0, 2.75, 1.5)) if P else Vector()
    for t in ex.split():
        k, _, v = t.partition('='); v = v.split(',') if v else []; f = [float(x) if x.replace('.', '').replace('-', '').isdigit() else x for x in v]
        if k == 'cum': cumulus(f[0] if f else -500, [(-1900, 3900, 1300), (300, 4600, 1500), (-3600, 5200, 1800), (2500, 5000, 1700), (-400, 6400, 2000), (-5200, 6000, 2200), (4400, 6200, 2200), (1200, 3300, 900), (-1000, 2600, 800)], int(f[1]) if len(f) > 1 else 1)
        elif k == 'cloud1': cumulus(f[1], [(f[0], f[2], f[3])], int(f[4]) if len(f) > 4 else 2, .55, 80)
        elif k == 'deck': low_deck(f[0], int(f[1]) if len(f) > 1 else 22, sz=f[2] if len(f) > 2 else 900)
        elif k == 'storm': storm(*(f[:4] or [600, 8200, -560, 1]), bolt_=(f[4], f[5]) if len(f) > 4 else None)
        elif k == 'rain': rain(f[0], f[1], -alt, f[2], f[3], f[3] * .6)
        elif k == 'stream': streams(P)
        elif k == 'sep': streams(P, sep=True)
        elif k == 'wake': wake(P)
        elif k in ('lift', 'weight', 'thrust', 'drag'):
            col = {'lift': BL, 'weight': RE, 'thrust': GR, 'drag': OR}[k]; L_ = f[0] if f else 2.6
            if k == 'lift': arrow(M @ Vector((0, 2.6, 2.4)), M.to_3x3() @ Vector((0, 0, 1)), L_, col, .13)
            if k == 'weight': arrow(M @ Vector((0, 2.75, .7)), (0, 0, -1), L_, col, .13)
            if k == 'thrust': arrow(M @ Vector((0, -.25, 1.25)), M.to_3x3() @ Vector((0, -1, 0)), L_, col, .13)
            if k == 'drag': arrow(M @ Vector((0, 8.5, 1.45)), M.to_3x3() @ Vector((0, 1, 0)), L_, col, .13)
        elif k == 'yaw': curve_arrow((0, 2.7, 3.2), 2.6, f[0] if f else 200, f[1] if len(f) > 1 else 320, 'Z', OR, .09, M)
        elif k == 'pitchup': curve_arrow((0, 2.7, 1.5), 3.6, f[0] if f else 200, f[1] if len(f) > 1 else 140, 'X', OR, .09, M)
        elif k == 'roll': curve_arrow((0, 0, 1.6), 3.2, f[0] if f else -50, f[1] if len(f) > 1 else 50, 'Y', OR, .09, M)
        elif k == 'trail': h_ = f[0] if f else 34; om = flat(OR); MM = P.root.matrix_world; hd = G.hdg; s_ = 1 if (len(f) < 2 or f[1] > 0) else -1; cx, cy = c.x + cos(-radians(hd)) * h_ * s_, c.y + sin(-radians(hd)) * h_ * s_; tube([(cx - s_ * cos(-radians(hd) + s_ * t) * h_, cy - s_ * sin(-radians(hd) + s_ * t) * h_, c.z - .6 - (f[2] if len(f) > 2 else 0) * t) for t in [radians(4 + i * 6) for i in range(44)]], .16, om, taper=lambda t: 1.15 - t * .5)
        elif k == 'line': om = flat(OR); d = Vector((sin(radians(G.hdg)), cos(radians(G.hdg)), 0)); n_ = Vector((-d.y, d.x, 0)); o_ = c + n_ * (f[0] if f else 0) + Vector((0, 0, -(f[1] if len(f) > 1 else 60))); r_ = f[2] if len(f) > 2 else 3; tube([o_ - d * 600, o_ + d * 9000], r_, om)
        elif k == 'wind': d = f[0] if f else 90; v_ = Vector((sin(radians(view + d)), cos(radians(view + d)), 0)); q_ = c - v_ * (f[1] if len(f) > 1 else 9); [arrow(q_ + Vector((v_.y, -v_.x, 0)) * s_ + Vector((0, 0, z_)), v_, 3.6, BL, .11) for s_, z_ in ((-2.4, 1.0), (0, -.4), (2.4, 1.2))]
        elif k == 'ghost': pass
        elif k == 'stars': pass
        elif k == 'city': citylights(-alt, cy=f[0] if f else 5200)
        elif k == 'papi': r_ = int(f[0]) if f else 2; [bulbs([(-62 + i * 9, 330, 1.0)], RE if i >= 4 - r_ else WH, 260, 1.1) for i in range(4)]
        elif k == 'gpath': om = flat(OR); tube([(-120, 200, .35), (-120, 420, .35), (-120, 640, .35), (-120, 900, .35)], .7, om)
        elif k == 'hot': ring_ = flat(RE); tube([(c.x - 6 + cos(i / 24 * pi) * 26, c.y + sin(i / 24 * pi) * 26, .3) for i in range(48)], .55, ring_, cyc=True)
        elif k == 'pattern': om = flat(OR); z_ = c.z + .3; y0_ = c.y - 7; x_ = c.x; r_ = f[0] if f else 1; R4 = [(x_, y0_, z_), (x_, -800, z_), (x_ + 90, -900, z_ * .92), (-90, -900, z_ * .55), (0, -800, z_ * .48), (0, 60, 1)]; [tube([a_, b_], r_ * q_, om) for a_, b_, q_ in zip([R4[0], (x_, y0_ - 130, z_), (x_, y0_ - 420, z_)] + R4[1:], [(x_, y0_ - 130, z_), (x_, y0_ - 420, z_)] + R4[1:], (.22, .7, 2.2, 5, 7, 6, 4))]
        elif k == 'gun': col_ = {'g': '#22FF6A', 'r': '#FF2A1A', 'w': '#FFFFFF'}[f[0] if f else 'g']; p_ = (-352, 470, 30); bulbs([p_], col_, 500, 1.6); mb = mat('beam', '#000000', 1, emit=col_, es=2.2, alpha=.35); tube([p_, tuple(c + Vector((0, 0, 1.2)))], .25, mb, taper=lambda t: 1 + 3 * t)
        elif k == 'smoke': [cloud_s((c.x + sin(radians(G.hdg + 180)) * (-1.6 + i * 1.7), c.y + cos(radians(G.hdg + 180)) * (-1.6 + i * 1.7), c.z + .75 + i * .42), (1.0 + i * .5, 1.0 + i * .45, .85 + i * .42), 80 + i, '#4A4846', det=1.1, lumps=14, voxel=.14 + i * .03) for i in range(9)]
        elif k == 'others': two(P, -7, 62, 6, 0); two(P, 16, 140, 16, 0)
        elif k == 'jetwake': wake(P)
        elif k == 'loop': om = flat(OR); d_ = 9; tube([(c.x + 9 + cos(i / 48 * 2 * pi) * d_, c.y + 3, c.z + 1 + sin(i / 48 * 2 * pi) * d_) for i in range(48)], .12, om, cyc=True)
        elif k == 'lanes': [(tube([(-900, c.y + y_, c.z + z_), (900, c.y + y_, c.z + z_)], r_, flat(q_)), two(P, x_, y_, z_ + 1.2, h_)) for y_, z_, r_, q_, x_, h_ in ((60, 13, .35, BL, 16, 90), (150, 34, .5, OR, 60, 270))]
        elif k == 'seesaw': pass
        elif k == 'rime' or k == 'rimeP': pass
        elif k == 'ground': pass
        elif k == 'vorg': E = thing('vor', -372, 60, .1, 9)
        elif k == 'truck': box(-3, 130, .3, 3, 136, 3.2, mat('tr', '#F2B52C', .4, coat=.6), .3); box(-2.4, 131, 3.2, 2.4, 134.5, 4.6, mat('tr2', '#F4F6F5', .4), .3); bulbs([(-1.6, 130.5, 4.9), (1.6, 130.5, 4.9)], OR, 60, .3)
        elif k == 'smokeg': [cloud_s((c.x - 700 + i * 120, 3600 + i * 120, -alt + 120 + i * 150), (260 + i * 90, 240 + i * 80, 230 + i * 20), 60 + i, '#8A8078', det=1.1, lumps=18, voxel=22) for i in range(8)]
        elif k == 'gring': om = flat(OR); r_, dx_, dy_ = (f + [260, 0, 900])[:3] if len(f) < 3 else f[:3]; tube([(dx_ + cos(i / 24 * pi) * r_, dy_ + sin(i / 24 * pi) * r_, -alt + 6) for i in range(48)], 6, om, cyc=True); mesh('pin', [(dx_, dy_, -alt)] + [(dx_ + cos(i / 12 * pi) * 26, dy_ + sin(i / 12 * pi) * 26, -alt + 130) for i in range(24)], [(0, i + 1, (i + 1) % 24 + 1) for i in range(24)] + [tuple(range(1, 25))], flat(RE))
        elif k == 'gs': om = flat(OR); r_ = f[0] if f else 300; y0_ = f[1] if len(f) > 1 else 1300; tube([(x_, y0_, -alt + 5) for x_ in (-4000, 4000)], 14, mat('road', '#D9D4C8', .9)); P_ = [(-r_ * 2 + cos(pi - t * pi / 14) * r_ , y0_ + sin(t * pi / 14) * r_ * .9, -alt + 8) for t in range(15)] + [(cos(pi + t * pi / 14) * r_, y0_ - sin(t * pi / 14) * r_ * .9, -alt + 8) for t in range(1, 15)] + [(r_ * 2 + cos(pi - t * pi / 14) * r_, y0_ + sin(t * pi / 14) * r_ * .9, -alt + 8) for t in range(1, 15)]; tube(P_, 7, om)
        elif k == 'grect': om = flat(OR); a_, b_, y0_ = (f + [420, 330, 1300])[:3] if len(f) < 3 else f[:3]; R4 = [(-a_, y0_ - b_, -alt + 7), (a_, y0_ - b_, -alt + 7), (a_, y0_ + b_, -alt + 7), (-a_, y0_ + b_, -alt + 7), (-a_, y0_ - b_, -alt + 7)]; [tube([p0, p1], 8, om) for p0, p1 in zip(R4, R4[1:])]
        elif k == 'wallg': [cloud_s((-1500 + i * 420, 2600 + (i % 3) * 260, -100 + (i % 2) * 90), (720, 520, 560), 90 + i, '#A9B1B8', det=1.1, lumps=22, voxel=34) for i in range(9)]
        elif k == 'helix': om = flat(OR); tube([(c.x + cos(t * .5) * 1.7, c.y + 3 + sin(t * .5) * 1.7, c.z + 1.5 + t * .22) for t in range(60)], .11, om)
        elif k == 'fire': [[sph_((c.x + (M.to_3x3() @ Vector((dx_, -1.9 + j * .5, .1 + j * .22))).x, c.y + (M.to_3x3() @ Vector((dx_, -1.9 + j * .5, .1 + j * .22))).y, c.z + (M.to_3x3() @ Vector((dx_, -1.9 + j * .5, .1 + j * .22))).z), .42 - j * .04, col_, e_) for j in range(6)] for dx_, col_, e_ in ((-.35, '#FF4A0A', .55), (.3, '#FF7A12', .65), (0, '#FFB03A', .75))]; lamp('POINT', tuple(M @ Vector((0, .2, 2.2))), 900, (1, .45, .12), .4)
        elif k == 'bounce': om = flat(OR); d_ = Vector((sin(radians(G.hdg)), cos(radians(G.hdg)), 0)); B0 = Vector((c.x, c.y, .2)); tube([tuple(B0 - d_ * (18 - i * 1.2) + Vector((0, 0, max(.1, c.z - 1.4) * sin(pi * min(1, i / 28)) + .1))) for i in range(15)], .10, om)
        elif k == 'treeline': plant(tree_kinds(), [(x_, f[0] + (i % 3) * 9, 0) for i, x_ in enumerate(range(-120, 121, 6))], 1.0, 1.7)
        elif k == 'two': two(P, *f)
        elif k == 'jet': E = thing('fighter', c.x + f[0], c.y + f[1], c.z + f[2], f[3], f[4] - 90 if len(f) > 4 else 0)
        elif k in ('fighter', 'heli', 'biplane', 'jumper', 'jbag'): thing(k, c.x + f[0], c.y + f[1], c.z + f[2], f[3], f[4] if len(f) > 4 else 0)
        else: thing(k, *f)
def sph_(p, r, col, e): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r, matrix=Matrix.Translation(p)); me = D.meshes.new('f'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return obj('f', me, mat('fire', col, 1, emit=col, es=e, alpha=.9))
def two(P, dx, dy, dz, hdg=0, s=1, bank=0):
    """the same airplane once more, somewhere else (all its parts share their shapes)"""
    C.view_layer.update(); b = P.root; inv = b.matrix_world.inverted(); c = b.matrix_world @ Vector((0, 2.75, 1.5)); T_ = Matrix.Translation(c + Vector((dx, dy, dz))) @ Matrix.Rotation(-radians(hdg - 180), 4, 'Z') @ Matrix.Rotation(-radians(bank), 4, 'Y') @ Matrix.Scale(s, 4) @ Matrix.Translation(-Vector((0, 2.75, 1.5)))
    for o in [o for o in b.children_recursive if o.type == 'MESH' and not o.hide_render and not any(k in o.name for k in ('Cable', 'Hose', 'Seat', 'Needle', 'Switch', 'Screws', 'Rivets', 'Plug', 'Cylinder', 'Lead', 'Pedal', 'Gauge'))]: q = D.objects.new('two', o.data); C.scene.collection.objects.link(q); q.matrix_world = T_ @ inv @ o.matrix_world
def ground(land, alt, seed=4, scale=2.4):
    if land == 'fields': far(seed, 0, z=-alt, trees=0 if alt > 900 else 1800, scale=scale if alt > 900 else 1.4, clear=60)
    elif land == 'hills': far(seed, 700, z=-alt, trees=0 if alt > 900 else 1500, scale=scale, clear=60, hillsat=2600)
    elif land == 'mtn':
        f = fields(9000, 2, seed, z=-alt); o = hills(None, rock(620), size=46000, res=330, h=2300, seed=seed, ridge=True, fn=lambda x, y: max(0, min(1, (y - 2600) / 5200))); o.location.z = -alt
    elif land == 'water':
        m = mat('water', '#0C3A55', .12, spec=.6); nt, N, L = nodes(m); g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .035; n.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], n.inputs['Vector']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = 6; L.new(n.outputs[0], b.inputs['Height']); L.new(b.outputs[0], N['Principled BSDF'].inputs['Normal']); rect(-3e5, -3e5, 3e5, 3e5, -alt, m)
def air(az=35, el=6, d=13, b=0, p=3, sky_='day', land='fields', alt=900, lens=42, sh=(-.17, .0), ex='', col=(), colc=OR, prop=True, seed=4, at=(0, 0, 0), roll=0, f=None, exp=0, hide=False, fit=None, **st):
    """the airplane in the air, seen from az degrees left of its nose, el above, d meters away; the camera looks north"""
    P = newP(**{'nav_lights': 1, **st}); G.hdg = 180 + az; P.pose(0, 0, 0, G.hdg, p, b); C.view_layer.update()
    if prop: disc_prop(P)
    q = light(sky_, 0, alt); ground(land, alt, seed); paint(P, col, colc); ext(ex, P, alt)
    if hide: [setattr(o, 'hide_render', True) for o in [P.root] + list(P.root.children_recursive)]; [setattr(o, 'hide_render', True) for o in D.objects if o.name.startswith('propdisc')]
    if q['air']: aerial(*q['air'])
    e = (0, -cos(radians(el)) * d, sin(radians(el)) * d); 
    if sky_ in ('rise', 'dusk', 'night', 'storm', 'grey'): fill(P, (e[0] - 5, e[1], e[2] + 2), {'night': 560, 'storm': 240, 'grey': 150}.get(sky_, 330) * (d / 13) ** 2, (1, .9, .8), 6)
    cam(e, at, lens, f=f, shift=sh, roll=roll); fitcam(corners(P.root.children_recursive), fit or ((.56, .97, .05, .46) if 'storm' in ex or 'cloud1' in ex else abox(az)), .3, 2.2) if fit != 0 and (fit or d <= 19) and not hide else 0; return dict(exp=q['exp'] + exp + exb(sky_), look=q['look'])
PL = dict(rwy=(0, 60, 0), rwy_far=(0, 500, 0), hold=(-46, 329, 90), hold1=(-46, 8, 90), twy=(-120, 460, 180), ramp=(-300, 420, 60), ramp2=(-230, 700, 20), final=(0, -160, 0), flare=(0, 90, 0), grass=(60, 420, 0), hang=(-330, 226, 60))
def gnd(pl='rwy', az=150, el=5, d=13, z=0, p=0, b=0, sky_='day', lens=36, sh=(-.17, 0), ex='', col=(), at=(0, 0, 0), prop=True, plane=True, hdg=None, wet=0, lights=None, exp=0, f=None, hillh=420, colc=OR, eye=None, look=None, roll=0, fit=None, **st):
    """the airplane at the course's towered airport; place by name or (x, y, heading)"""
    x, y, h = PL[pl] if isinstance(pl, str) else pl; h = h if hdg is None else hdg; P = newP(**{'nav_lights': 1, **st}); G.hdg = h; P.pose(x, y, 1.5 + z, h, p, b); C.view_layer.update(); n = airport(hillh=hillh, clear=1500, hillsat=7000)
    for o in n:
        if o.name.startswith('Pave_Twy'): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o; bpy.ops.mesh.separate(type='LOOSE'); [setattr(q, 'location', (q.location[0], q.location[1], q.location[2] + i * .0012)) for i, q in enumerate(C.selected_objects)]; break
    if wet: [o.data.materials.__setitem__(i, asphalt('#5E6062', .8, wet=1)) for o in D.objects if o.name.startswith('Pave') for i in range(len(o.data.materials))]
    c = Vector((x, y, 1.5 + z)); br = radians(h - az); e = c + Vector((sin(br) * cos(radians(el)) * d, cos(br) * cos(radians(el)) * d, sin(radians(el)) * d)); e.z = max(e.z, .35); a_ = c + Vector(at)
    if eye: e, a_ = Vector(eye), Vector(look)
    view = degrees(atan2(a_.x - e.x, a_.y - e.y)); q = light(sky_, view); 
    if lights is None: lights = sky_ in ('dusk', 'night', 'fog', 'storm', 'grey')
    if lights: rwy_lights({'night': 60, 'dusk': 70}.get(sky_, 30)); twy_lights([(xx, yy, .3) for yy in range(20, 1500, 40) for xx in (-129, -111)] + [(xx, yy, .3) for yy in (320, 338, 0, 17) for xx in range(-100, -20, 16)], 40)
    if sky_ in ('night', 'dusk'): lamp('POINT', (-352, 470, 28.5), 7000, (1, .72, .4), 1.5); bulbs([(-352, 470, 33)], RE, 120, .4); [lamp('POINT', (-334, yy, 8.5), 1400, (1, .85, .62), .3) for yy in (200, 300, 400, 500)]
    if not plane: [setattr(o, 'hide_render', True) for o in [P.root] + list(P.root.children_recursive)]
    elif prop: disc_prop(P)
    paint(P, col, colc); ext(ex, P if plane else None, 0, view)
    if q['air']: aerial(*q['air'])
    if plane and sky_ in ('rise', 'dusk', 'night', 'storm', 'grey', 'fog'): fill(P, tuple(e + Vector((0, 0, 2))), {'night': 620, 'storm': 230, 'grey': 150, 'fog': 80}.get(sky_, 300) * (d / 13) ** 2, (1, .9, .8), 6)
    if plane and st.get('landing_light') and sky_ in ('night', 'dusk', 'fog'): M = P.root.matrix_world; lamp('SPOT', M @ Vector((1.45, 1.9, 2.05)), 4000, (1, .93, .8), .1, M @ Vector((1.0, -40, -1)), spot_size=.42)
    cam(tuple(e), tuple(a_), lens, f=f, shift=sh, roll=roll); fitcam(corners(P.root.children_recursive), fit or abox(az), .5, 2.2) if fit != 0 and (fit or (d <= 19 and not eye)) and plane else 0; return dict(exp=q['exp'] + exp + exb(sky_), look=q['look'])
def center(names):
    P_ = [D.objects[n].matrix_world @ Vector(b) for n in names for b in D.objects[n].bound_box]; lo = Vector([min(p[i] for p in P_) for i in range(3)]); hi = Vector([max(p[i] for p in P_) for i in range(3)]); return (lo + hi) / 2, (hi - lo).length
def pit(t='out', d=None, dx=0, dz=.10, sky_='day', land='fields', alt=900, b=0, p=1, lens=None, sh=(-.15, 0), ex='', eye=None, look=None, col=(), colc=OR, exp=0, glow_=0, seed=4, f=None, lamp_=9, fit=None, apt=None, cover=0, **st):
    """in the pilot's seat. t: 'out', 'panel' or the names of the things to look at from near"""
    P = newP(**{'airspeed': 105, 'altitude': 4500, 'rpm': 2350, 'master': 1, 'avionics': 1, 'mixture': .8, 'throttle': .7, 'bank': b, 'pitch': p, 'heading': 30, **st}); G.hdg = 0; P.pose(*(apt or (0, 0, 0)), 0, p, b); C.view_layer.update(); disc_prop(P, .1); M = P.root.matrix_world.copy(); W = lambda x, y, z: M @ Vector((x, y + 2.6, z))
    q = light(sky_, 0, 0 if apt else alt); airport(hillh=420, clear=1500, hillsat=7000) if apt else ground(land, alt, seed); paint(P, col, colc)
    if t in ('out', 'panel'):
        e, a_, L_ = {'out': (W(.0, .04, 1.74), W(.0, -.7, 1.64), 17), 'panel': (W(.13, -.02, 1.56), W(.12, -.7, 1.34), 20)}[t]
        if eye: e = W(*eye)
        if look: a_ = W(*look)
        lens = lens or L_
    else:
        c, s_ = center(t.split('+')); D_ = d or max(.22, s_ * 1.9); e = c + (M.to_3x3() @ Vector((dx, 1, dz + .12))).normalized() * D_; a_ = c; lens = lens or 34; f = f or 14
        if eye: e = W(*eye)
    exp += {'out': .15, 'panel': .9}.get(t, 1.15)
    if t not in ('out', 'panel'): dd = (Vector(e) - Vector(a_)).length; lamp('AREA', tuple(Vector(e) + (M.to_3x3() @ Vector((-.5, .1, .75))) * dd), 11 * dd * dd, (1, .95, .88), .5 * dd, tuple(a_), name='near')
    lamp('AREA', W(.0, .15, 1.95), lamp_ * (.25 if sky_ == 'night' else 1), (1, .9, .78), .4, W(.1, -.7, 1.25)); ext(ex, P, alt)
    if cover: import props; n_ = (M.to_3x3() @ Vector((0, 1, 0))).normalized(); props.cyl(tuple(c + n_ * .012), tuple(c + n_ * .02), .043, mat('cov', '#0A0C0E', .5, coat=.3)); [setattr(props.box(-.036, -.002, -.006, .036, .002, .006, mat('covx', '#D8322A', .4), .001), 'matrix_world', Matrix.Translation(c + n_ * .023) @ M.to_quaternion().to_matrix().to_4x4() @ Matrix.Rotation(radians(a), 4, 'Y')) for a in (45, -45)]
    if sky_ == 'night' or glow_: [lamp('POINT', W(x, -.56, 1.52), .22, (1, .55, .3), .03) for x in (.4, .2, 0, -.25)]
    if q['air']: aerial(*q['air'])
    cam(tuple(e), tuple(a_), lens, f=f, shift=sh, focus=tuple(a_) if f else None, roll=0)
    if t not in ('out', 'panel') and fit != 0: fitcam(corners([D.objects[n] for n in t.split('+')]), fit or (.53, .99, .07, .93), .5, 3)
    return dict(exp=q['exp'] + exp, look=q['look'])
def part(t, dirv=(.8, -1, .35), d=None, bg='#1668B8', col=(), colc=OR, lens=50, sh=(-.16, 0), f=None, ex='', exp=0, at=(0, 0, 0), hide=(), lift=0, pw=1, fit=None, **st):
    """a part of the airplane from near, in a studio in one color. dirv in the airplane's own axes: +x left wing, -y nose, z up"""
    P = newP(**{'prop_angle': 60, **st}); P.root.matrix_world = Matrix.Translation((0, 0, lift)); C.view_layer.update(); paint(P, col, colc); [P.hide(n) for n in hide]; c, s_ = center(t.split('+')); c += Vector(at); v = Vector(dirv).normalized(); D_ = d or max(.5, s_ * 1.75); e = c + v * D_
    blend_sky(bg, bg, strength=.8); g = mat('floor', bg, .9, spec=.2); rect(-60, -60, 60, 60, -.02, g); yaw = atan2(-v.x, -v.y); w = Vector((sin(yaw), cos(yaw), 0)); n_ = Vector((-w.y, w.x, 0)); o_ = c + w * 16; mesh('wall', [tuple(o_ + n_ * a + Vector((0, 0, z))) for a, z in ((-60, -5), (60, -5), (60, 40), (-60, 40))], [(0, 1, 2, 3)], g)
    s = D_ / 6; k = n_ * -1; lamp('AREA', tuple(c + v * D_ * .7 + n_ * D_ * .9 + Vector((0, 0, D_ * .9))), 320 * s * s * pw, (1, .95, .88), 1.6 * s, tuple(c)); lamp('AREA', tuple(c + v * D_ * .5 + k * D_ + Vector((0, 0, D_ * .3))), 170 * s * s * pw, (.8, .9, 1), 2.4 * s, tuple(c)); lamp('AREA', tuple(c - v * D_ * .6 + Vector((0, 0, D_))), 140 * s * s * pw, (1, 1, 1), 1.5 * s, tuple(c)); ext(ex, P, 0); lamp('SUN', (0, 0, 10), .9, (1, .96, .9), 8, tuple(Vector((0, 0, 0)) - v * 5 + Vector((0, 0, -6)) + Vector((0, 0, 10))))
    cam(tuple(e), tuple(c), lens, f=f, shift=sh); fitcam(corners([D.objects[n] for n in t.split('+')]), fit or (.52, 1.0, .10, .90), .62, 1.25) if fit != 0 else 0; return dict(exp=exp, look='AgX - High Contrast')
def studio(bg='#1668B8', items='', eye=(0, -5.2, 1.5), look=(0, 0, 1.12), lens=50, sh=(-.17, 0), plane=None, ex='', exp=0, wall=6, col=(), f=None, floor=0, colc=OR, fit=None, cut=.40, **st):
    """people and things in a studio in one color. items: 'name,x,y,z,size,turn ...'; plane = (x, y, z, heading, pitch, bank, size)"""
    P = None
    if plane: P = newP(**{'prop_angle': 60, **st}); x, y, z, h, *r = (*plane, *(0, 0, 1)[len(plane) - 4:]); G.hdg = h; P.pose(0, 0, 0, h, r[0], r[1]); P.root.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Scale(r[2], 4) @ P.root.matrix_world; C.view_layer.update(); paint(P, col, colc)
    else: [D.objects.remove(o) for o in list(D.objects)]
    blend_sky(bg, bg, strength=.8); s = (Vector(eye) - Vector(look)).length / 8
    had = set(D.objects); pts = []
    for t in items.split():
        n, *v = t.split(','); h0 = set(D.objects); thing(n, *[float(x) for x in v]); q_ = corners([o for o in D.objects if o not in h0])
        if n[:2] == 'p_' and q_: zl, zh = min(p.z for p in q_), max(p.z for p in q_); xs = sorted(p.x for p in q_); q_ = [Vector((p.x, p.y, max(p.z, zl + (zh - zl) * cut))) for p in q_]
        pts += q_
    backdrop(bg, y=wall, rad=min(4, wall * .7), w=60, z=min([floor] + [p.z for p in pts if n[:2] != 'p_'] if pts and 'p_' not in items else [floor]))
    L = Vector(look); lamp('AREA', tuple(L + Vector((-4, -5, 5)) * s), 520 * s * s, (1, .95, .88), 2.6 * s, tuple(L)); lamp('AREA', tuple(L + Vector((5, -4, 2.4)) * s), 130 * s * s, (.8, .9, 1), 4 * s, tuple(L)); lamp('AREA', tuple(L + Vector((2, 4, 5)) * s), 220 * s * s, (1, 1, 1), 2 * s, tuple(L))
    if ex: ext(ex, P, 0)
    cam(eye, look, lens, f=f, shift=sh)
    if fit != 0:
        if plane and not items: pts = corners(P.root.children_recursive)
        fitcam(pts, fit or ((.5, .985, .07 if "p_" not in items else -.02, .93) if not plane or items else (.44, 1.22, .0, 1.0)), .25, 4)
    return dict(exp=exp, look='AgX - High Contrast')
def desk(fig=22, crop=None, items='', line=None, pl=None, eye=(1.0, -2.6, 2.1), look=(0, 0, .1), lens=45, sh=(-.12, 0), plot=None, pen=None, w=6.0, rot=0, x=0, y=0, sheet=True, wood='#4A2F1D', f=4, exp=0, extra=None, pin_=None, fit=None):
    """a desk seen from near: an FAA chart (a figure of the test book) and things on it. Points are parts of the picture (0..1 from its lower left)"""
    P = newP() if pl else None
    if not pl: [D.objects.remove(o) for o in list(D.objects)]
    table(wood); im = D.images.load(f'{F}{fig}.webp') if isinstance(fig, int) else D.images.load(fig); W_, H_ = im.size; cr = crop or (0, .065, 1, .93); h = w * H_ * (cr[3] - cr[1]) / (W_ * (cr[2] - cr[0]))
    if sheet: s_ = picture(F + f'{fig}.webp' if isinstance(fig, int) else fig, w, h, x, y, 0, rot, cr, .05)
    R_ = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(radians(rot), 4, 'Z'); Q = lambda u, v, z=.03: tuple(R_ @ Vector(((u - .5) * w, (v - .5) * h, z)))
    if line:
        ln = mat('course', '#FF4A08', .4, emit='#FF3C00', es=.15); P_ = [Q(*p) for p in line]
        for a, b in zip(P_, P_[1:]): tube([a, b], .014, ln)
    if pin_: [bulb_pin(Q(*p)) for p in pin_]
    if pl: u, v, z, hd, k = pl[:5]; P.pose(0, 0, 0, hd, 3, pl[5] if len(pl) > 5 else 0); P.root.matrix_world = Matrix.Translation(Q(u, v, z)) @ Matrix.Scale(k, 4) @ P.root.matrix_world; C.view_layer.update()
    if plot: u, v, a = plot; X = Q(u, v); plotter(X[0], X[1], a, .02)
    if pen: u, v, a = pen; X = Q(u, v); pencil(X[0], X[1], a)
    h0 = set(D.objects)
    for t in items.split(): n, *v = t.split(','); thing(n, *[float(q) for q in v])
    its = [o for o in D.objects if o not in h0]
    if extra: extra(Q)
    blend_sky('#C9D6E6', '#8A98A8', strength=.35); L = Vector(look); lamp('AREA', tuple(L + Vector((-4.3, 3.2, 5.0))), 420, (1, .90, .76), 1.2, tuple(L)).visible_glossy = False; lamp('AREA', tuple(L + Vector((4, -4, 5))), 70, (.7, .82, 1), 4, tuple(L)); cam(eye, look, lens, f=f, focus=look, shift=sh); fitcam(corners(its), fit or (.49, 1.03, -.06, 1.02)) if its and fit != 0 and (fit or not sheet) else 0; return dict(exp=exp, look='AgX - Medium High Contrast')
def bulb_pin(p, r=.07, col=OR): m = mat('pinm', col, .25, coat=1); tube([p, (p[0], p[1], p[2] + .3)], .012, mat('pinn', '#D8DDE0', .3, .9)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r, matrix=Matrix.Translation((p[0], p[1], p[2] + .32))); me = D.meshes.new('pp'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); obj('pp', me, m)
def shapes(fn, eye, look, lens=30, sky_='day', land='fields', plane=None, alt0=0, sh=(-.16, 0), exp=0, ap=True, ex='', seed=2, **st):
    """airspace: fn draws the see-through walls around the airport at (0, 762); plane = (x, y, z, heading, bank)"""
    P = newP(nav_lights=1, **st); airport(hillh=380, clear=1500, hillsat=9000, seed=seed) if ap else far(seed, 0, trees=1500); fn(); v = Vector(look) - Vector(eye); q = light(sky_, degrees(atan2(v.x, v.y)))
    if plane: x, y, z, h, *bk = plane; G.hdg = h; P.pose(x, y, z, h, 2, bk[0] if bk else 0); C.view_layer.update(); disc_prop(P)
    else: [setattr(o, 'hide_render', True) for o in [P.root] + list(P.root.children_recursive)]
    ext(ex, P, 0); aerial(*q['air']) if q['air'] else 0; cam(eye, look, lens, shift=sh); return dict(exp=q['exp'] + exp, look=q['look'])
def chase(x, y, z, h, bank=0, back=17, up=4.0, right=-5, ahead=30, dz=-2): d = Vector((sin(radians(h)), cos(radians(h)), 0)); n_ = Vector((d.y, -d.x, 0)); p = Vector((x, y, z)); return tuple(p - d * back + n_ * right + Vector((0, 0, up))), tuple(p + d * ahead + Vector((0, 0, dz)))
def pfd(shot='both', exp=0):
    """the glass cockpit: its two screens in a dark panel"""
    [D.objects.remove(o) for o in list(D.objects)]; blend_sky('#0B1218', '#1A2630', strength=.3); pm = mat('panel', '#23282D', .75); box(-4, .06, -2, 4, .3, 2, pm, .02); bz = mat('bez', '#101317', .35, coat=.4); kn = mat('knob', '#2B3036', .4)
    def scr(cx, img):
        box(cx - .62, -.06, -.52, cx + .62, .08, .52, bz, .03); m = mat('scr', '#000000', .12); nt, N, L = nodes(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f'/root/bl/pap/{img}.png'); b = N['Principled BSDF']; L.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.15; mesh('s', [(cx - .5, -.063, -.40), (cx + .5, -.063, -.40), (cx + .5, -.063, .40), (cx - .5, -.063, .40)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        for i in range(12): box(cx - .47 + i * .08, -.075, -.475, cx - .41 + i * .08, -.05, -.44, kn, .006)
        for z in (-.3, -.1, .12, .32):
            for s_ in (-1, 1): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=32, cap_ends=True, radius1=.035, radius2=.03, depth=.07, matrix=Matrix.Translation((cx + s_ * .562, -.09, z)) @ Matrix.Rotation(pi / 2, 4, 'X')); me = D.meshes.new('k'); bm.to_mesh(me); bm.free(); obj('k', me, kn)
    L_, R_ = {'both': ('gl_l', 'gl_r'), 'left': ('gl_l', 'gl_r'), 'speed': ('gl_s', 'gl_r'), 'cross': ('gl_x', 'gl_r')}[shot]; scr(-.66, L_); scr(.66, R_); lamp('AREA', (-1.5, -2.5, 2.4), 60, (1, .92, .8), 1, (0, 0, 0)); lamp('AREA', (3, -2, .6), 20, (.7, .85, 1), 1.5, (0, 0, 0))
    E_, A_, l = {'both': ((-.5, -3.0, .55), (0, 0, 0), 40), 'left': ((-1.5, -1.9, .4), (-.62, 0, 0), 44), 'speed': ((-1.35, -1.25, .22), (-.86, 0, .02), 46), 'cross': ((-.2, -1.75, .3), (-.66, 0, 0), 42)}[shot]; cam(E_, A_, l); fitcam([Vector((x, -.06, z)) for x in ((-1.28, 1.28) if shot == 'both' else (-1.28, -.04)) for z in (-.52, .52)], {'both': (.49, 1.45, .05, .95), 'left': (.50, 1.02, .02, .98), 'speed': (.50, 1.5, -.5, 1.3), 'cross': (.50, 1.0, .04, .96)}[shot], .3, 3); return dict(exp=exp, look='AgX - Medium High Contrast')
MG, BB, RR = '#E23BA0', '#4FB4FF', '#FF3B2A'
def airspace(kind, sky_='day', **k):
    global glass; g0 = globals().setdefault('_glass0', glass); glass = lambda r, z0, z1, cx=0, cy=0, col='#4FB4FF', a=.1, *r_, **kw: g0(r, z0, z1, cx, cy, col, a * 1.75, *r_, **kw)
    """the see-through rooms of the sky, each kind from its own best side; sizes not to scale (much taller than in reality, so that one sees them)"""
    cx, cy = 0, 762; D_ = lambda: glass(1500, 0, 760, cx, cy, BB, .13); ctr = (0, 762, 300)
    def C_(): glass(1300, 0, 1000, cx, cy, MG, .13); glass(2700, 420, 1000, cx, cy, MG, .09, 1300)
    def B_(): glass(1200, 0, 1900, cx, cy, BB, .12); glass(2500, 640, 1900, cx, cy, BB, .08, 1200); glass(3900, 1250, 1900, cx, cy, BB, .07, 2500)
    def dash(r, n=44, col=MG, z=14, w=16): m = mat('ds', col, 1, emit=col, es=2); [tube([(cx + cos(2 * pi * (i + t) / n) * r, cy + sin(2 * pi * (i + t) / n) * r, z) for t in (0, .15, .3, .45, .6)], w, m) for i in range(n)]
    def fade(r, z): m = glass(r, z - 6, z, cx, cy, MG, .10)
    def fire(): 
        for i in range(7): cloud_s((cx + i * 90, cy + i * 60, 90 + i * 130), (240 + i * 70, 220 + i * 60, 210), 60 + i, '#6E655E', det=1.1, lumps=20, voxel=14)
        lamp('POINT', (cx - 60, cy - 160, 60), 3e6, (1, .35, .08), 60)
    T = {
        'rooms': (lambda: (glass(1300, 0, 700, 0, 762, BB, .13), glass(1100, 0, 1100, 3600, 3600, MG, .13), glass(2200, 480, 1100, 3600, 3600, MG, .09, 1100), glass(900, 0, 1500, -3300, 4200, RR, .13)), ('c', 900, -5200, 1250, 5)),
        'D': (D_, ('w', (-2900, -3900, 1500), ctr)), 'Dwait': (D_, ('c', -300, -2700, 420, 40, 24)), 'Dover': (D_, ('c', -500, -1900, 1010, 20)),
        'C': (C_, ('w', (-4600, -5600, 2500), (0, 762, 420))), 'Cin': (C_, ('c', -700, -4500, 760, 12)), 'Cunder': (C_, ('c', -900, -2600, 250, 14)),
        'B': (B_, ('w', (-6400, -7600, 3300), (0, 762, 800))), 'Bunder': (B_, ('c', -1500, -3800, 780, 18)), 'veil': (lambda: (B_(), dash(6200, 90, '#FFFFFF', 20, 22)), ('w', (-8600, -10800, 6200), (0, 762, 300))),
        'two': (lambda: (glass(1500, 0, 760, 900, 762, BB, .14), glass(1500, 0, 1100, -1100, 1400, MG, .13)), ('w', (-2600, -4700, 1900), (0, 762, 350))),
        'e700': (lambda: (fade(2300, 330), dash(2300, 60, MG, 325, 14)), ('c', -500, -2800, 420, 14)), 'esfc': (lambda: (glass(1700, 0, 520, cx, cy, MG, .10), dash(1700, 48)), ('w', (-3000, -3800, 1500), ctr)),
        'R': (lambda: glass(1500, 0, 1300, 700, 1400, RR, .17), ('c', -500, -2600, 620, -4, -18)), 'tfr': (lambda: (glass(1700, 0, 1300, cx, cy, RR, .13), fire()), ('c', -900, -3300, 700, 2, 0))}
    fn, v = T[kind]
    if v[0] == 'w': return shapes(fn, v[1], v[2], lens=36, sky_=sky_, sh=(-.20, 0), **k)
    x, y, z, h, *b = v[1:]; e, a = chase(x, y, z, h, b[0] if b else 0, 17, 4.6, -4, 40, 1); return shapes(fn, e, a, lens=27, sky_=sky_, plane=(x, y, z, h, *b), sh=(-.10, .02), **k)
