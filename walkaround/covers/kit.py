# Studio for the site's covers: the course's own Cessna (c172.blend) in Cycles
import bpy, bmesh, math, json, random, sys, os, time
from math import *
from mathutils import Vector, Matrix, Euler, Color, noise
R = '/home/user/aviation-academy/'
RIG = json.load(open(R + 'walkaround/models/c172s-rig.json'))
C = bpy.context; D = bpy.data
def srgb(h): h = h.lstrip('#'); f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4; return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
def reset(blend=None):
    if blend: bpy.ops.wm.open_mainfile(filepath=blend)
    else: bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, col='#ffffff', rough=.5, metal=0, coat=0, emit=None, es=1, alpha=1, trans=0, ior=1.45, spec=.5):
    m = D.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = srgb(col) if isinstance(col, str) else col; I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Alpha'].default_value = alpha; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior; I['Specular IOR Level'].default_value = spec
    if emit: I['Emission Color'].default_value = srgb(emit) if isinstance(emit, str) else emit; I['Emission Strength'].default_value = es
    return m
def setmat(name, **k):
    m = D.materials.get(name)
    if not m: return
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    for q, v in k.items(): b.inputs[{'col': 'Base Color', 'rough': 'Roughness', 'metal': 'Metallic', 'coat': 'Coat Weight', 'emit': 'Emission Color', 'es': 'Emission Strength', 'alpha': 'Alpha', 'trans': 'Transmission Weight', 'coatr': 'Coat Roughness', 'spec': 'Specular IOR Level', 'ior': 'IOR'}[q]].default_value = srgb(v) if isinstance(v, str) else v
def obj(name, me, m=None, parent=None):
    o = D.objects.new(name, me); C.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if parent: o.parent = parent
    return o
def mesh(name, vs, fs, m=None, smooth=False, uv=None):
    me = D.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if uv:
        l = me.uv_layers.new(); 
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv[me.loops[li].vertex_index]
    return obj(name, me, m)
# ------------------------------------------------------------------ the airplane
class Plane:
    def __init__(s, livery='#FF5E1A'):
        s.root = D.objects['C172S']; s.p = {q['name']: q['default'] for q in RIG['props']}
        # a real painted skin: white with clear coat, an orange line where the model has its magenta one, clean glass
        setmat('Paint_White', col='#F4F5F3', rough=.32, coat=1.0, coatr=.06, spec=.5); setmat('Livery_Magenta', col=livery, rough=.3, coat=1, coatr=.06)
        setmat('Livery_Navy', col='#0E1B2C', rough=.3, coat=1, coatr=.06); setmat('Livery_Blue', col='#1F5FA8', rough=.3, coat=1, coatr=.06)
        for g in ('Glass', 'Instr_Glass'):
            m = D.materials[g]; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.86, .93, .95, 1) if g == 'Glass' else (.98, .98, .98, 1)
            gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .02; fc = nt.nodes.new('ShaderNodeLayerWeight'); fc.inputs[0].default_value = .5; pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 4; fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'MULTIPLY_ADD'; fr.inputs[1].default_value = .7 if g == 'Glass' else .3; fr.inputs[2].default_value = .045 if g == 'Glass' else .012; nt.links.new(fc.outputs['Facing'], pw.inputs[0]); nt.links.new(pw.outputs[0], fr.inputs[0]); mx = nt.nodes.new('ShaderNodeMixShader')
            nt.links.new(fr.outputs[0], mx.inputs[0]); nt.links.new(t.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
        s.blur = None
        for n in ('Control_Wheel_L', 'Control_Wheel_R'):
            o = D.objects[n]; M = o.matrix_world; bm = bmesh.new(); bm.from_mesh(o.data); bad = [v for v in bm.verts if (M @ v.co).y < 1.4]; bmesh.ops.delete(bm, geom=bad, context='VERTS'); o.data = o.data.copy(); bm.to_mesh(o.data); bm.free()
    def set(s, **k): s.p.update(k); s.rig(); return s
    def rig(s):
        env = dict(s.p); env.update(radians=radians, sin=sin, cos=cos, tan=tan, sqrt=sqrt, pi=pi, atan=atan, atan2=atan2, asin=asin, acos=acos, fmod=fmod, min=min, max=max, abs=abs, floor=floor, clamp=lambda x, a=0, b=1: max(a, min(b, x)), exp=exp, pow=pow, degrees=degrees, lerp=lambda a, b, t: a + (b - a) * t)
        for d in RIG['driven']:
            o = D.objects.get(d['name'])
            if not o: continue
            v = {'location': list(d['loc']), 'rotation_euler': list(d['rot']), 'scale': list(d['scale'])}
            for q in d['drivers']:
                try: v[q['path']][q['i']] = eval(q['py'], {}, env)
                except Exception as e: print('rig', d['name'], q['py'], e)
            pi_ = Matrix([d['pi'][i:i + 4] for i in (0, 4, 8, 12)])
            o.matrix_local = pi_ @ Matrix.LocRotScale(Vector(v['location']), Euler(v['rotation_euler'], d['mode']), Vector(v['scale']))
    def pose(s, x=0, y=0, z=0, hdg=0, pitch=0, bank=0, piv=(0, 2.75, 1.5)):
        """hdg = compass heading, 0 = nose toward +Y, pitch up, bank right wing down (degrees); x y z = where the pivot is"""
        P = Vector(piv); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(-radians(hdg - 180), 4, 'Z') @ Matrix.Rotation(-radians(pitch), 4, 'X') @ Matrix.Rotation(-radians(bank), 4, 'Y') @ Matrix.Translation(-P)
        s.root.rotation_mode = 'QUATERNION'; s.root.matrix_world = M; return s
    def park(s, x=0, y=0, hdg=0, z=0): return s.pose(x, y, z + 1.5, hdg)
    def spin(s, on=True, col=(.02, .02, .02, 1), a=.16):
        """the turning propeller: a soft see-through disc instead of the blades"""
        pr = D.objects['Propeller_Assembly']; hub = pr.matrix_world.translation
        for o in [pr] + list(pr.children_recursive):
            if o.type == 'MESH' and any('Prop' in (m.name if m else '') for m in o.data.materials) : o.visible_shadow = False
        return pr
    def color(s, names, m):
        """paint single parts in another material (their decals stay)"""
        for n in names:
            o = D.objects[n]; o.data = o.data.copy()
            w = any(q and q.name.startswith('Paint_White') for q in o.data.materials)
            for i, q in enumerate(o.data.materials):
                if not w or (q and q.name.startswith('Paint_White')): o.data.materials[i] = m
    def hide(s, *names, kids=True):
        for n in names:
            o = D.objects[n]
            for q in [o] + (list(o.children_recursive) if kids else []): q.hide_render = True
    def light(s, name, col, e, r=.05):
        o = D.objects[name]; c = sum((o.matrix_world @ Vector(b) for b in o.bound_box), Vector()) / 8; L = D.lights.new(name, 'POINT'); L.color = col; L.energy = e; L.shadow_soft_size = r; q = D.objects.new('L_' + name, L); C.scene.collection.objects.link(q); q.location = c; return q
# ------------------------------------------------------------------ sky and light
def sky(el=30, az=120, strength=.12, sun=True, size=.6, dust=1.0, air=1.0, ozone=1.0, alt=200, clouds=None, tint=None, sunk=1.0):
    """physical sky; az = where the sun is, degrees from +Y clockwise. clouds = (cover, scale, white, seed) painted high cloud"""
    w = D.worlds.new('W'); C.scene.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes; L = nt.links; bg = N['Background']; s = N.new('ShaderNodeTexSky')
    kinds = [e.identifier for e in s.bl_rna.properties['sky_type'].enum_items]; s.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in kinds else 'NISHITA'
    s.sun_elevation = radians(el); s.sun_rotation = radians(az); s.sun_disc = sun; s.sun_size = radians(size); s.sun_intensity = sunk; s.altitude = alt; s.air_density = air; s.ozone_density = ozone
    for a in ('dust_density', 'aerosol_density'):
        if hasattr(s, a): setattr(s, a, dust)
    bg.inputs[1].default_value = strength; col = s.outputs[0]
    if clouds:
        cov, sc, wh, seed = clouds; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0])
        # project the direction on a flat layer, so the clouds get smaller toward the horizon
        mz = N.new('ShaderNodeMath'); mz.operation = 'MAXIMUM'; mz.inputs[1].default_value = .02; L.new(sx.outputs[2], mz.inputs[0]); ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = .08; L.new(mz.outputs[0], ad.inputs[0])
        dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DIVIDE'; cb = N.new('ShaderNodeCombineXYZ'); [L.new(ad.outputs[0], cb.inputs[i]) for i in range(3)]; L.new(tc.outputs['Generated'], dv.inputs[0]); L.new(cb.outputs[0], dv.inputs[1])
        mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 1.7, 0); mp.inputs['Scale'].default_value = (sc, sc * .55, 0); L.new(dv.outputs[0], mp.inputs[0])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .58; nz.inputs['Distortion'].default_value = .35; nz.inputs['Scale'].default_value = 1; L.new(mp.outputs[0], nz.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 1 - cov; rp.color_ramp.elements[1].position = min(1, 1 - cov + .28); L.new(nz.outputs[0], rp.inputs[0])
        hz = N.new('ShaderNodeMapRange'); hz.inputs[1].default_value = .0; hz.inputs[2].default_value = .16; L.new(sx.outputs[2], hz.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(rp.outputs[0], mu.inputs[0]); L.new(hz.outputs[0], mu.inputs[1]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .85; L.new(mu.outputs[0], m2.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(m2.outputs[0], mx.inputs['Factor']); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = wh if len(wh) == 4 else (*wh, 1); col = mx.outputs[2]
    if tint: mt = N.new('ShaderNodeMix'); mt.data_type = 'RGBA'; mt.blend_type = 'MULTIPLY'; mt.inputs['Factor'].default_value = 1; L.new(col, mt.inputs[6]); mt.inputs[7].default_value = tint; col = mt.outputs[2]
    L.new(col, bg.inputs[0]); return w
def lamp(kind, loc, e, col=(1, 1, 1), size=1, to=None, name='key', **k):
    L = D.lights.new(name, kind); L.energy = e; L.color = col
    if kind == 'AREA': L.size = size
    elif kind == 'SUN': L.angle = radians(size)
    else: L.shadow_soft_size = size
    for a, v in k.items(): setattr(L, a, v)
    o = D.objects.new(name, L); C.scene.collection.objects.link(o); o.location = loc
    if to is not None: o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def cam(eye, at, lens=50, f=None, focus=None, roll=0, shift=(0, 0)):
    c = D.cameras.new('cam'); o = D.objects.new('cam', c); C.scene.collection.objects.link(o); C.scene.camera = o; o.location = eye
    q = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y'); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q @ Euler((0, 0, radians(roll))).to_quaternion(); c.lens = lens; c.clip_end = 2000000; c.clip_start = .02; c.shift_x, c.shift_y = shift
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus if focus is not None else at) - Vector(eye)).length
    return o
def render(out, w=1600, h=1000, spp=96, look='AgX - Medium High Contrast', exp=0, clamp=8, transp=False, vol=False, view='AgX', bounces=6):
    s = C.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = bounces; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 24; c.volume_bounces = 2 if vol else 0; c.sample_clamp_indirect = clamp; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.view_settings.view_transform = view
    try: s.view_settings.look = look
    except Exception as e: print('look', e)
    s.view_settings.exposure = exp; s.render.film_transparent = transp; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transp else 'RGB'; s.render.filepath = out; s.render.use_persistent_data = True
    t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', out, round(time.time() - t, 1), 's', flush=True)
# ------------------------------------------------------------------ ground
def nodes(m): nt = m.node_tree; return nt, nt.nodes, nt.links
def fields(size=9000, scale=1.0, seed=0, name='fields', z=0, hue=1.0, sat=1.0, val=1.0, hole=0):
    """farmland: a grid of fields in their own colors with crop rows, hedges and dirt roads; one shader on one plane"""
    m = D.materials.new(name); m.use_nodes = True; nt, N, L = nodes(m); b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .12
    g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; mp.inputs['Rotation'].default_value = (0, 0, radians(14 + seed * 31)); mp.inputs['Location'].default_value = (seed * 137.3, seed * 71.9, 0); L.new(g.outputs['Position'], mp.inputs[0])
    # square-mile farmland: rows of rectangles of many widths, some of them cut once more, each with its own color
    def br(sc, w, h, off, sq, fr, mort, rotz=0, seed_=0):
        q = N.new('ShaderNodeTexBrick'); q.offset = off; q.squash = sq; q.squash_frequency = fr; q.offset_frequency = 2; q.inputs['Scale'].default_value = sc / scale; q.inputs['Brick Width'].default_value = w; q.inputs['Row Height'].default_value = h; q.inputs['Mortar Size'].default_value = mort; q.inputs['Mortar Smooth'].default_value = .1; q.inputs['Bias'].default_value = 0; q.inputs['Color1'].default_value = (0, 0, 0, 1); q.inputs['Color2'].default_value = (1, 1, 1, 1); q.inputs['Mortar'].default_value = (.5, .5, .5, 1)
        mm = N.new('ShaderNodeMapping'); mm.inputs['Rotation'].default_value = (0, 0, rotz); mm.inputs['Location'].default_value = (seed_ * 13.1, seed_ * 7.7, 0); L.new(mp.outputs[0], mm.inputs[0]); L.new(mm.outputs[0], q.inputs['Vector']); return q
    B1 = br(.0042, 1.6, .95, .37, .55, 3, .012); B2 = br(.0042, .8, .95, .37, .55, 3, .012, seed_=0); B3 = br(.0021, 1.3, 1.1, .5, .7, 2, .004, pi / 2, 3)
    sp = N.new('ShaderNodeSeparateColor'); L.new(B1.outputs['Color'], sp.inputs[0]); s2 = N.new('ShaderNodeSeparateColor'); L.new(B2.outputs['Color'], s2.inputs[0]); s3 = N.new('ShaderNodeSeparateColor'); L.new(B3.outputs['Color'], s3.inputs[0])
    gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .52; L.new(s3.outputs[0], gt.inputs[0]); pick = N.new('ShaderNodeMix'); L.new(gt.outputs[0], pick.inputs[0]); L.new(sp.outputs[0], pick.inputs[2]); L.new(s2.outputs[0], pick.inputs[3]); fr_ = N.new('ShaderNodeMath'); fr_.operation = 'MULTIPLY_ADD'; fr_.inputs[1].default_value = .8; L.new(pick.outputs[0], fr_.inputs[0]); m3 = N.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; m3.inputs[1].default_value = .2; L.new(s3.outputs[0], m3.inputs[0]); L.new(m3.outputs[0], fr_.inputs[2])
    r = N.new('ShaderNodeValToRGB'); cr = r.color_ramp; cr.interpolation = 'CONSTANT'
    P = ['#5C7F38', '#8A9C4C', '#BFA35A', '#4C6E30', '#9AA557', '#A98A55', '#668A3E', '#CDB56E', '#7F6E4A', '#53773A', '#B5AE66', '#6F8F45']; cr.elements[0].color = srgb(P[0]); cr.elements[1].position = 1 / len(P); cr.elements[1].color = srgb(P[1])
    for i in range(2, len(P)): e = cr.elements.new(i / len(P)); e.color = srgb(P[i])
    L.new(fr_.outputs[0], r.inputs[0])
    # crop rows: each field in one of two directions
    wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .05 / scale; wv.inputs['Distortion'].default_value = .4; wv.inputs['Detail'].default_value = 1; rot = N.new('ShaderNodeVectorRotate'); rot.rotation_type = 'Z_AXIS'; am = N.new('ShaderNodeMath'); am.operation = 'MULTIPLY'; am.inputs[1].default_value = 6.28; L.new(gt.outputs[0], am.inputs[0]); am.inputs[1].default_value = pi / 2; L.new(am.outputs[0], rot.inputs['Angle']); L.new(mp.outputs[0], rot.inputs['Vector']); L.new(rot.outputs[0], wv.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .03 / scale; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = .65; L.new(mp.outputs[0], nz.inputs['Vector'])
    def mixc(a, bb, f, mode='MIX', fac=None):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode; x.inputs['Factor'].default_value = f
        if fac is not None: L.new(fac, x.inputs['Factor'])
        for q, s_ in ((a, 6), (bb, 7)):
            if hasattr(q, 'is_output'): L.new(q, x.inputs[s_])
            else: x.inputs[s_].default_value = q
        return x.outputs[2]
    c = mixc(r.outputs[0], wv.outputs[0], .16, 'OVERLAY'); c = mixc(c, nz.outputs[0], .35, 'OVERLAY')
    # hedge lines where two fields meet
    mo = N.new('ShaderNodeMath'); mo.operation = 'MAXIMUM'; L.new(B1.outputs['Fac'], mo.inputs[0]); L.new(B3.outputs['Fac'], mo.inputs[1]); c = mixc(c, srgb('#3A5528'), 0, 'MIX', B1.outputs['Fac']); c = mixc(c, srgb('#A79C84'), 0, 'MIX', B3.outputs['Fac'])
    hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Hue'].default_value = .5 * hue; hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val; L.new(c, hs.inputs['Color']); L.new(hs.outputs[0], b.inputs['Base Color'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .5; bm.inputs['Distance'].default_value = 1.2 * scale; L.new(nz.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    q = max(size, 800000); return mesh(name, [(-q, -q, z), (q, -q, z), (q, q, z), (-q, q, z)], [(0, 1, 2, 3)], m)
def tree_kinds(n=5, seed=3):
    """a few broad-leaved trees: a trunk and lumps of leaves with rough edges"""
    random.seed(seed); out = []; lf = mat('leaf', '#4C7A2C', .8, spec=.2); nt, N, L = nodes(lf); b = N['Principled BSDF']; oi = N.new('ShaderNodeObjectInfo'); hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value = srgb('#3F6E27'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .455; mr.inputs[4].default_value = .515; L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs['Hue']); mv = N.new('ShaderNodeMapRange'); mv.inputs[3].default_value = .7; mv.inputs[4].default_value = 1.35; L.new(oi.outputs['Random'], mv.inputs[0]); L.new(mv.outputs[0], hs.inputs['Value']); L.new(hs.outputs[0], b.inputs['Base Color'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.2; nz.inputs['Detail'].default_value = 6; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], nz.inputs['Vector']); bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1; bm.inputs['Distance'].default_value = .6; L.new(nz.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    tr = mat('trunk', '#5A4632', .9)
    for k in range(n):
        bm_ = bmesh.new(); h = random.uniform(7, 12)
        for _ in range(9):
            a = random.uniform(0, 6.28); q = random.uniform(0, h * .23); r_ = random.uniform(h * .16, h * .28); z_ = random.uniform(h * .42, h * .84); M = Matrix.Translation((cos(a) * q, sin(a) * q, z_)) @ Matrix.Diagonal((r_, r_, r_ * .85, 1)); bmesh.ops.create_icosphere(bm_, subdivisions=3, radius=1, matrix=M)
        for v in bm_.verts: v.co += v.co.normalized() * noise.noise(v.co * .9) * .9 + Vector((noise.noise(v.co * 2.3), noise.noise(v.co * 2.1 + Vector((9, 0, 0))), noise.noise(v.co * 2.2))) * .35
        me = D.meshes.new(f'tree{k}'); bm_.to_mesh(me); bm_.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(lf); me.materials.append(tr); 
        bt = bmesh.new(); bt.from_mesh(me); g = bmesh.ops.create_cone(bt, segments=8, radius1=.32, radius2=.18, depth=h * .5, matrix=Matrix.Translation((0, 0, h * .25)))
        for f in {f for v in g['verts'] for f in v.link_faces}: f.material_index = 1
        bt.to_mesh(me); bt.free(); out.append(me)
    return out
def plant(kinds, pts, smin=.7, smax=1.3, seed=1):
    random.seed(seed)
    for i, (x, y, *z) in enumerate(pts):
        o = D.objects.new('t', kinds[i % len(kinds)]); C.scene.collection.objects.link(o); q = random.uniform(smin, smax); o.location = (x, y, z[0] if z else 0); o.scale = (q, q, q * random.uniform(.9, 1.15)); o.rotation_euler[2] = random.uniform(0, 6.28)
def lines(n, x0, y0, x1, y1, w=6, gap=9, seed=5):
    random.seed(seed); L_ = hypot(x1 - x0, y1 - y0); k = int(L_ / gap); return [(x0 + (x1 - x0) * i / k + random.uniform(-w, w), y0 + (y1 - y0) * i / k + random.uniform(-w, w)) for i in range(k) if random.random() < .82]
def asphalt(col='#3A3D40', rough=.85, wet=0):
    m = mat('asphalt', col, rough, spec=.35); nt, N, L = nodes(m); b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .22; n1.inputs['Detail'].default_value = 10; n1.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], n1.inputs['Vector']); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 22; n2.inputs['Detail'].default_value = 3; L.new(g.outputs['Position'], n2.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); c = srgb(col); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = tuple(x * .72 for x in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(x * 1.35 for x in c[:3]) + (1,); L.new(n1.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'OVERLAY'; mx.inputs['Factor'].default_value = .4; L.new(r.outputs[0], mx.inputs[6]); L.new(n2.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .35; bm.inputs['Distance'].default_value = .02; L.new(n2.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    if wet: rr = N.new('ShaderNodeMapRange'); rr.inputs[1].default_value = .42; rr.inputs[2].default_value = .6; rr.inputs[3].default_value = .08; rr.inputs[4].default_value = .6; L.new(n1.outputs[0], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])
    return m
def rect(x0, y0, x1, y1, z, m, name='r'): return mesh(name, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m)
def grass(size=400, col='#66803F', z=-.02, cen=None):
    m = mat('grass', col, .95, spec=.15); nt, N, L = nodes(m); b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .05; n.inputs['Detail'].default_value = 12; n.inputs['Roughness'].default_value = .72; L.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); c = srgb(col); E = r.color_ramp.elements; E[0].position = .32; E[1].position = .7; E[0].color = (c[0] * .6, c[1] * .68, c[2] * .6, 1); E[1].color = (c[0] * 1.5, c[1] * 1.28, c[2] * 1.1, 1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 6; n3.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], n3.inputs['Vector']); bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .8; bm.inputs['Distance'].default_value = .12; L.new(n3.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    sx = N.new('ShaderNodeVectorMath'); sx.operation = 'LENGTH'; L.new(g.outputs['Position'], sx.inputs[0]) if not cen else None
    if cen: sb = N.new('ShaderNodeVectorMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = (*cen, 0); L.new(g.outputs['Position'], sb.inputs[0]); L.new(sb.outputs[0], sx.inputs[0])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = size * .3; n5 = N.new('ShaderNodeTexNoise'); n5.inputs['Scale'].default_value = 6 / size; n5.inputs['Detail'].default_value = 4; L.new(g.outputs['Position'], n5.inputs['Vector']); L.new(n5.outputs[0], ad.inputs[0]); L.new(sx.outputs['Value'], ad.inputs[2]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = size * .56; mr.inputs[2].default_value = size * .6; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0; L.new(ad.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Alpha'])
    q = size / 2; cx, cy = cen or (0, 0); return rect(cx - q, cy - q, cx + q, cy + q, z, m, 'grass')
def text(s, size, m, loc, rot=(0, 0, 0), ext=0, font=None, align='CENTER'):
    c = D.curves.new('txt', 'FONT'); c.body = s; c.size = size; c.align_x = align; c.align_y = 'CENTER'; c.extrude = ext
    if font: c.font = D.fonts.load(font)
    o = D.objects.new('txt', c); C.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(m); return o
def runway(L_=900, w=23, num='36', other='18', z=.0, m=None, y0=0, wear=True):
    """a runway along -Y (the way the airplane's nose points), its threshold at y0; white marks as the FAA draws them"""
    m = m or asphalt(); rect(-w / 2 - 1.5, y0 + 2, w / 2 + 1.5, y0 - L_, z, m, 'runway'); wm = mat('mark', '#E9E8E2', .7); g = z + .012
    for i in range(8): x = (-3.5 + i) * (w - 5) / 7.4; rect(x - .55, y0 - 3, x + .55, y0 - 33, g, wm)
    text(num, 11, wm, (0, y0 - 45, g), (0, 0, pi)); y = y0 - 60
    while y > y0 - L_ + 70: rect(-.32, y, .32, y - 22, g, wm); y -= 36
    for sx in (-1, 1): rect(sx * (w / 2 - .5) - .3, y0 - 2, sx * (w / 2 - .5) + .3, y0 - L_, g, wm); rect(sx * 6.5 - 1.6, y0 - 170, sx * 6.5 + 1.6, y0 - 200, g, wm)
    return m
def bulbs(pts, col, e=40, r=.12):
    m = mat('bulb' + str(len(D.materials)), '#000000', 1, emit=col, es=e)
    bm = bmesh.new(); [bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=Matrix.Translation(p)) for p in pts]; me = D.meshes.new('bulbs'); bm.to_mesh(me); bm.free(); return obj('bulbs', me, m)
def tube(pts, r, m, name='tube', cyc=False, res=8, taper=None):
    c = D.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = res; s = c.splines.new('NURBS' if len(pts) > 3 else 'POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = taper(i / (len(pts) - 1)) if taper else 1
    s.use_endpoint_u = True; s.order_u = 4; s.use_cyclic_u = cyc; c.use_fill_caps = True; o = D.objects.new(name, c); C.scene.collection.objects.link(o); c.materials.append(m); return o
def haze(col, dens, z=300, size=20000):
    """a thin layer of haze over the land: far things go lighter"""
    m = D.materials.new('haze'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); v = N.new('ShaderNodeVolumeScatter'); v.inputs['Color'].default_value = srgb(col) if isinstance(col, str) else col; v.inputs['Density'].default_value = dens; v.inputs['Anisotropy'].default_value = .3; L.new(v.outputs[0], o.inputs['Volume']); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0, 0, z / 2 - 5)) @ Matrix.Diagonal((size, size, z, 1))); me = D.meshes.new('haze'); bm.to_mesh(me); bm.free(); return obj('haze', me, m)
def cloud(loc, size, seed=0, dens=.09, flat=.35, det=1.0, lumps=26, col='#ffffff', aniso=.35, tall=1.0, voxel=None):
    """a cumulus cloud: many balls joined to one body, filled with a scattering volume whose edge is broken up by noise"""
    random.seed(seed); bm = bmesh.new(); sx, sy, sz = size
    for i in range(lumps):
        a = random.uniform(0, 6.28); q = sqrt(random.random()) * .8; x, y = cos(a) * q * sx / 2, sin(a) * q * sy / 2; top = (1 - q * q) * sz * tall; z_ = random.uniform(0, 1) ** .8 * top; r_ = random.uniform(.16, .3) * min(sx, sy) * (1.05 - .5 * q) * (1 - .35 * (z_ / max(sz * tall, 1))); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r_, matrix=Matrix.Translation((x, y, max(z_, r_ * flat))))
    me = D.meshes.new('cloud'); bm.to_mesh(me); bm.free(); o = obj('cloud', me); o.location = loc; rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel or max(sx, sy, sz) / 90; tx = D.textures.new('cl' + str(seed), 'CLOUDS'); tx.noise_scale = min(sx, sy) * .16; tx.noise_depth = 5; dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = min(sx, sy) * .17 * det; dm.mid_level = .45; t2 = D.textures.new('cm' + str(seed), 'CLOUDS'); t2.noise_scale = min(sx, sy) * .05; t2.noise_depth = 4; d2 = o.modifiers.new('d2', 'DISPLACE'); d2.texture = t2; d2.strength = min(sx, sy) * .055 * det; d2.mid_level = .45
    for p in me.polygons: p.use_smooth = True
    m = D.materials.new('cloudm'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); ou = N.new('ShaderNodeOutputMaterial'); v = N.new('ShaderNodeVolumeScatter'); v.inputs['Color'].default_value = srgb(col); v.inputs['Density'].default_value = dens; v.inputs['Anisotropy'].default_value = aniso; L.new(v.outputs[0], ou.inputs['Volume']); me.materials.append(m); return o
def cloud_s(loc, size, seed=0, col='#ffffff', det=1.0, lumps=30, flat=.35, tall=1.0, soft=.35, voxel=None, base=None, upto=.6, zs=1):
    """the same body with a soft surface (light passes through it): cheap, for clouds far away"""
    o = cloud(loc, size, seed, 1, flat, det, lumps, tall=tall, voxel=voxel); o.scale[2] = zs; m = mat('cs' + str(seed), col, 1, spec=0); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value = 1; b.inputs['Subsurface Radius'].default_value = (1, 1, 1); b.inputs['Subsurface Scale'].default_value = min(size) * .12 * soft / .35; o.data.materials.clear(); o.data.materials.append(m)
    if base:
        nt, N, L = nodes(m); g = N.new('ShaderNodeNewGeometry'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sx.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = loc[2]; r.inputs[2].default_value = loc[2] + size[2] * upto; L.new(sx.outputs[2], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(r.outputs[0], mx.inputs['Factor']); mx.inputs[6].default_value = srgb(base); mx.inputs[7].default_value = srgb(col); L.new(mx.outputs[2], b.inputs['Base Color'])
    return o
def aerial(col, D_, e=1.0, start=0, only=('fields', 'rock', 'grass', 'leaf', 'trunk', 'cs')):
    """far things take the color of the air: factor 1 - exp(-distance / D)"""
    for m in list(D.materials):
        if not any(m.name.startswith(k) for k in only): continue
        nt, N, L = nodes(m); o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); s0 = o.inputs['Surface'].links[0].from_socket; c = N.new('ShaderNodeCameraData'); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = -1 / D_; a.inputs[2].default_value = start / D_; L.new(c.outputs['View Distance'], a.inputs[0]); x = N.new('ShaderNodeMath'); x.operation = 'EXPONENT'; L.new(a.outputs[0], x.inputs[0]); mi = N.new('ShaderNodeMath'); mi.operation = 'MINIMUM'; mi.inputs[1].default_value = 1; L.new(x.outputs[0], mi.inputs[0]); e_ = N.new('ShaderNodeEmission'); e_.inputs[0].default_value = srgb(col) if isinstance(col, str) else (*col, 1); e_.inputs[1].default_value = e; mx = N.new('ShaderNodeMixShader'); L.new(mi.outputs[0], mx.inputs[0]); L.new(e_.outputs[0], mx.inputs[1]); L.new(s0, mx.inputs[2]); L.new(mx.outputs[0], o.inputs['Surface'])
def hills(pts, m, name='hills', res=140, size=9000, seed=1, h=600, rough=1.0, fn=None, ridge=False):
    """a height field; fn(x, y) -> 0..1 says where the land may rise"""
    vs = []; q = size / 2
    for j in range(res + 1):
        for i in range(res + 1):
            x, y = -q + size * i / res, -q + size * j / res; k = fn(x, y) if fn else 1; n_ = (noise.ridged_multi_fractal(Vector((x / 5200 + seed, y / 5200, seed * .37)), .95, 2.1, 7, .9, 1.8) * .55 - .25 if ridge else noise.hetero_terrain(Vector((x / 2100 + seed, y / 2100, seed * .37)), .9, 2.1, 7, .4) * .42) if k > 0 else 0; vs.append((x, y, max(0, n_) * h * k - (8 if k > 0 else 40)))
    fs = [(j * (res + 1) + i, j * (res + 1) + i + 1, (j + 1) * (res + 1) + i + 1, (j + 1) * (res + 1) + i) for j in range(res) for i in range(res)]; return mesh(name, vs, fs, m, True)
def rock(snow=None):
    m = mat('rock', '#7A6E5E', .95, spec=.15); nt, N, L = nodes(m); b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], sx.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .004; n.inputs['Detail'].default_value = 12; n.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], n.inputs['Vector']); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .35; L.new(n.outputs[0], a.inputs[0]); L.new(sx.outputs[2], a.inputs[2]); r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].position = .86; E[0].color = srgb('#75695B'); E[1].position = 1.0; E[1].color = srgb('#4E6038'); q = r.color_ramp.elements.new(.93); q.color = srgb('#6E7048'); L.new(a.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .8; bm.inputs['Distance'].default_value = 30; L.new(n.outputs[0], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    if snow:
        sz = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sz.inputs[0]); a2 = N.new('ShaderNodeMath'); a2.operation = 'MULTIPLY_ADD'; a2.inputs[1].default_value = snow * .9; L.new(n.outputs[0], a2.inputs[0]); L.new(sz.outputs[2], a2.inputs[2]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = snow * 1.4; mr.inputs[2].default_value = snow * 1.55; L.new(a2.outputs[0], mr.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(mr.outputs[0], mx.inputs['Factor']); L.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.86, .88, .92, 1); L.new(mx.outputs[2], b.inputs['Base Color'])
    return m

# ------------------------------------------------------------------ ready-made places
def glb(name, keep=None, drop=None):
    a = set(D.objects); bpy.ops.import_scene.gltf(filepath=f'/root/bl/glb/{name}.glb'); new = [o for o in D.objects if o not in a]
    for o in new:
        if (keep and not any(o.name.startswith(k) for k in keep)) or (drop and any(o.name.startswith(k) for k in drop)): o.hide_render = True
    return new
def airport(seed=2, trees=True, land=True, hillh=500, night=False, **fk):
    """the course's own towered airport KXYZ: runway 36 starts at y = 0 and runs to y = 1524"""
    n = glb('kxyz')
    for a, b in (('Asphalt', '#3B3D3F'), ('AsphaltTwy', '#46484A'), ('Concrete', '#9A9A94')):
        q = D.materials.get(a)
        if q: x = asphalt(b, .85); [o.data.materials.__setitem__(i, x) for o in n if o.type == 'MESH' for i, m in enumerate(o.data.materials) if m == q]
    for a, c in (('PaintWhite', '#F1F0EA'), ('PaintYellow', '#F2B51D')): setmat(a, col=c, rough=.6)
    if land:
        g = grass(3400, '#6B8144', -.06, cen=(-60, 762)); far(seed, hillh, **fk)
    return n
def far(seed=2, hillh=500, z=-1.2, trees=2600, scale=1.4, clear=1500, size=26000, val=.8, sat=1.05, hillsat=9000, snow=None):
    f = fields(size, scale, seed, z=z, val=val, sat=sat)
    if hillh: hills(None, rock(snow), size=60000 if not snow else 46000, res=200 if not snow else 380, ridge=bool(snow), h=hillh, seed=seed, fn=lambda x, y: max(0, min(1, (hypot(x, y) - hillsat) / 6000)))
    if trees:
        random.seed(seed); K = tree_kinds(); P_ = []
        while len(P_) < trees:
            a = random.uniform(0, 6.28); r = clear + (random.random() ** 1.3) * 6000; x, y = cos(a) * r, sin(a) * r
            for _ in range(random.choice((1, 1, 4, 9, 14))): P_.append((x + random.gauss(0, 34), y + random.gauss(0, 34), z))
        plant(K, P_, .8, 1.6, seed)
    return f
def blend_sky(top, hor, low=None, strength=1.0, pw=.6):
    """a plain painted sky (top and horizon color) for studio-like pictures"""
    w = D.worlds.new('W'); C.scene.world = w; w.use_nodes = True; nt = w.node_tree; N, L = nt.nodes, nt.links; bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0]); r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].position = .0; E[0].color = srgb(low or hor); E[1].position = 1; E[1].color = srgb(top); q = r.color_ramp.elements.new(.5); q.color = srgb(hor); m = N.new('ShaderNodeMapRange'); m.inputs[1].default_value = -.5; m.inputs[2].default_value = .5; L.new(sx.outputs[2], m.inputs[0]); L.new(m.outputs[0], r.inputs[0]); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; return w
def backdrop(col, w=60, d=40, h=30, rad=8, rough=.9, y=12, z=0):
    """a photo studio: floor and wall in one color, joined by a big curve"""
    m = mat('bd', col, rough, spec=.2); pr = [(-d, 0)] + [(y - rad + rad * sin(a), rad - rad * cos(a)) for a in [i / 24 * pi / 2 for i in range(25)]] + [(y, h)]; vs = []; fs = []
    for i, (q, zz) in enumerate(pr): vs += [(-w, q, zz + z), (w, q, zz + z)]
    for i in range(len(pr) - 1): fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    return mesh('backdrop', vs, fs, m, True)
def disc_prop(P, a=.22):
    """the propeller turning: a thin smoked disc with two softer blades in it; the still blades go away"""
    o = D.objects['Propeller']; C.view_layer.update(); mw = o.matrix_world.copy(); o.hide_render = True
    for k in o.children_recursive: k.hide_render = True
    s = D.objects['Spinner']; bb = [s.matrix_world @ Vector(b) for b in s.bound_box]; c = sum(bb, Vector()) / 8; R_ = P.root.matrix_world.to_3x3(); nose = (R_ @ Vector((0, -1, 0))).normalized(); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=.94); me = D.meshes.new('pd'); bm.to_mesh(me); bm.free(); q = obj('propdisc', me); q.matrix_world = Matrix.Translation(c + nose * -.05) @ nose.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m = D.materials.new('pdm'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); ou = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); d = N.new('ShaderNodeBsdfPrincipled'); d.inputs['Base Color'].default_value = (.06, .06, .065, 1); d.inputs['Roughness'].default_value = .3; tc = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeTexGradient'); g.gradient_type = 'RADIAL'; L.new(tc.outputs['Object'], g.inputs['Vector']); w = N.new('ShaderNodeMath'); w.operation = 'MULTIPLY'; w.inputs[1].default_value = 2 * 6.2832; L.new(g.outputs['Fac'], w.inputs[0]); sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'; L.new(w.outputs[0], sn.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; mr.inputs[3].default_value = a * .25; mr.inputs[4].default_value = a * 1.7; L.new(sn.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(d.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], ou.inputs[0]); me.materials.append(m); q.visible_shadow = False; return q
def rwy_lights(e=60):
    bulbs([(x, y, .35) for x in (-16.5, 16.5) for y in range(0, 1525, 61)], '#FFE2A8', e, .16); bulbs([(x, -2, .35) for x in (-16, -12.5, -9, 9, 12.5, 16)], '#3BFF7A', e, .16)
def twy_lights(pts, e=40): bulbs(pts, '#2F6BFF', e, .12)
def glow(o_mat, col, e): setmat(o_mat, emit=col, es=e)

def bolt(a, b, r=6, seed=1, col='#CFE3FF', e=400, forks=5):
    """a lightning stroke with branches"""
    random.seed(seed); m = mat('bolt', '#ffffff', 1, emit=col, es=e)
    def run(p, q, r_, n, j):
        pts = [Vector(p).lerp(Vector(q), i / n) for i in range(n + 1)]
        for i in range(1, n): pts[i] += Vector((random.gauss(0, j), random.gauss(0, j * .4), random.gauss(0, j * .4)))
        c = D.curves.new('b', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r_; sp = c.splines.new('POLY'); sp.points.add(n)
        for i, t in enumerate(pts): sp.points[i].co = (*t, 1); sp.points[i].radius = 1.1 - .8 * i / n
        o = D.objects.new('b', c); C.scene.collection.objects.link(o); c.materials.append(m); return pts
    L_ = (Vector(b) - Vector(a)).length; P_ = run(a, b, r, 26, L_ * .018)
    for k in range(forks): p = P_[random.randint(3, 17)]; run(p, p + Vector((random.uniform(-.34, .34) * L_, random.uniform(-.1, .1) * L_, -random.uniform(.18, .42) * L_)), r * .42, 12, L_ * .013)
def arcs(c, radii, r, m, eye, a0=-40, a1=40, roll=0):
    """radio waves: arcs around a point, drawn flat to the camera"""
    q = (Vector(eye) - Vector(c)).to_track_quat('Z', 'Y')
    for R_ in radii: tube([Vector(c) + q @ Vector((cos(radians(a0 + (a1 - a0) * i / 24 + roll)) * R_, sin(radians(a0 + (a1 - a0) * i / 24 + roll)) * R_, 0)) for i in range(25)], r, m)

def picture(path, w, h, x=0, y=0, z=0, rot=0, crop=(0, 0, 1, 1), curl=0, rough=.6, seg=60, seed=1):
    """a printed sheet lying flat (or slightly curled) with an image on it"""
    m = mat('sheet', '#ffffff', rough, spec=.3); nt, N, L = nodes(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(path); t.interpolation = 'Cubic'; L.new(t.outputs[0], N['Principled BSDF'].inputs['Base Color']); vs, fs, uv = [], [], []
    for j in range(seg + 1):
        for i in range(seg + 1):
            u, v = i / seg, j / seg; px, py = (u - .5) * w, (v - .5) * h; e = max(0, abs(u - .5) * 2 - .72) / .28; q = curl * (e ** 2 * .7 + .12 * noise.noise(Vector((u * 2.2 + seed, v * 2.2, 0)))); vs.append((px, py, q)); uv.append((crop[0] + (crop[2] - crop[0]) * u, crop[1] + (crop[3] - crop[1]) * v))
    fs = [(j * (seg + 1) + i, j * (seg + 1) + i + 1, (j + 1) * (seg + 1) + i + 1, (j + 1) * (seg + 1) + i) for j in range(seg) for i in range(seg)]; o = mesh('sheet', vs, fs, m, True, uv); o.location = (x, y, z); o.rotation_euler[2] = radians(rot); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .004; return o
def table(col='#5A3B24', size=12, z=-.02):
    m = mat('wood', col, .38, coat=.4); nt, N, L = nodes(m); g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 5, 1); L.new(g.outputs['Position'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.4; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = .8; L.new(mp.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); c = srgb(col); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = tuple(x * .55 for x in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(x * 1.5 for x in c[:3]) + (1,); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], N['Principled BSDF'].inputs['Base Color']); return rect(-size, -size, size, size, z, m, 'table')
def pencil(x, y, rot, L_=1.7, r=.035, col='#FF6A1F'):
    w = mat('pc', col, .35, coat=.6); wd = mat('pw', '#E2B882', .8); ld = mat('pl', '#202224', .5); q = []
    for r0, r1, a, b, m in ((r, r, 0, L_, w), (r, r * .3, L_, L_ + .16, wd), (r * .3, .002, L_ + .16, L_ + .21, ld), (r * 1.02, r * 1.02, -.12, 0, mat('pf', '#C8CCD0', .3, .9)), (r * .95, r * .95, -.24, -.12, mat('pe', '#E88D8D', .8))):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=6 if m == w else 20, cap_ends=True, radius1=r0, radius2=r1, depth=b - a, matrix=Matrix.Rotation(pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, (a + b) / 2))); me = D.meshes.new('p'); bm.to_mesh(me); bm.free(); o = obj('p', me, m); o.location = (x, y, r); o.rotation_euler[2] = radians(rot); q.append(o)
    return q
def plotter(x, y, rot, z=.03, L_=2.2, w=.42, col=(1, .93, .80, 1)):
    """a pilot's plotter: a clear ruler with a half circle of degrees"""
    m = D.materials.new('acr'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = col; g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .05; mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .07; L.new(t.outputs[0], mx.inputs[1]); L.new(g.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); ik = mat('ink', '#16202A', .5); R_ = .62; E = D.objects.new('plot', None); C.scene.collection.objects.link(E)
    pts = [(-L_ / 2, -w / 2), (L_ / 2, -w / 2), (L_ / 2, w / 2), (R_, w / 2)] + [(cos(radians(a)) * R_, w / 2 + sin(radians(a)) * R_) for a in range(6, 180, 6)] + [(-R_, w / 2), (-L_ / 2, w / 2)]; b = mesh('pl', [(p[0], p[1], 0) for p in pts], [tuple(range(len(pts)))], m); s_ = b.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .022; s_.offset = 1; b.parent = E; q = []
    def tick(x0, y0, x1, y1, t_=.004): d = Vector((x1 - x0, y1 - y0)); n_ = Vector((-d.y, d.x)).normalized() * t_; q.append([(x0 - n_.x, y0 - n_.y, .026), (x0 + n_.x, y0 + n_.y, .026), (x1 + n_.x, y1 + n_.y, .026), (x1 - n_.x, y1 - n_.y, .026)])
    for i in range(101): h_ = .10 if i % 10 == 0 else .07 if i % 5 == 0 else .04; xx = -L_ / 2 + .06 + i * (L_ - .12) / 100; tick(xx, -w / 2, xx, -w / 2 + h_, .0022 if i % 10 else .0035); tick(xx, w / 2 - (0 if abs(xx) > R_ else .0), xx, w / 2 - h_ * .8, .002)
    for a in range(0, 181, 2): h_ = .09 if a % 10 == 0 else .045; tick(cos(radians(a)) * (R_ - .01), w / 2 + sin(radians(a)) * (R_ - .01), cos(radians(a)) * (R_ - .01 - h_), w / 2 + sin(radians(a)) * (R_ - .01 - h_), .002)
    tick(-L_ / 2 + .05, 0, L_ / 2 - .05, 0, .003); vs = [v for k in q for v in k]; k = mesh('ticks', vs, [tuple(range(4 * i, 4 * i + 4)) for i in range(len(q))], ik); k.parent = E; E.location = (x, y, z); E.rotation_euler[2] = radians(rot); return E
def pin(x, y, z, h, m, m2, r=20): tube([(x, y, z), (x, y, z + h)], r * .16, m2); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r, matrix=Matrix.Translation((x, y, z + h))); me = D.meshes.new('pin'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return obj('pin', me, m)

def fill(P, eye, e=60, col=(1, .9, .8), size=6): c = P.root.matrix_world @ Vector((0, 2.7, 1.4)); v = Vector(eye) - c; return lamp('AREA', tuple(c + v.normalized() * max(9, v.length * .9) + Vector((0, 0, 3))), e, col, size, tuple(c), 'fill')
def box(x0, y0, z0, x1, y1, z1, m, bev=.02):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1))); me = D.meshes.new('box'); bm.to_mesh(me); bm.free(); o = obj('box', me, m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3 if bev < .04 else 8
    return o
def toolchest(x, y, rot=0, col='#FF5A14'):
    m = mat('tc', col, .35, coat=.8); d = mat('td', '#1B1E21', .5); h = mat('th', '#C9CDD1', .3, .9); q = [box(-.6, -.3, .12, .6, .3, 1.15, m)]; z = .17
    for hh in (.27, .22, .16, .14, .10): q.append(box(-.55, -.325, z, .55, -.29, z + hh - .02, m, .008)); q.append(box(-.42, -.36, z + hh - .065, .42, -.335, z + hh - .045, h, .004)); z += hh
    q.append(box(-.62, -.32, 1.15, .62, .32, 1.18, d))
    for sx in (-.5, .5):
        for sy in (-.22, .22): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=20, cap_ends=True, radius1=.06, radius2=.06, depth=.04, matrix=Matrix.Translation((sx, sy, .06)) @ Matrix.Rotation(pi / 2, 4, 'Y')); me = D.meshes.new('w'); bm.to_mesh(me); bm.free(); q.append(obj('w', me, d))
    for o in q: o.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(radians(rot), 4, 'Z') @ o.matrix_world
