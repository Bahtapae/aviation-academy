# The covers of the twelve sections, Explore the Cessna and Test Yourself. usage: cov.py <id>[,id] <what: card|std|wide|pre> [spp]
from kit import *
A = sys.argv[1:]; IDS = A[0].split(','); WH = A[1].split(','); SPP = int(A[2]) if len(A) > 2 else 0; OUT = os.environ.get('OUT', '/root/bl/cov/'); os.makedirs(OUT, exist_ok=True)
SIZE = {'card': (1080, 1080), 'std': (1600, 1000), 'wide': (2200, 790)}
def orange(P, *n):
    m = mat('Orange', '#FF5A14', .35, coat=1); P.color(n, m)
S = {}
WIDE = dict(judgment=(.78, -.12, .02), systems=(.72, -.22, 0), airports=(.66, -.2, .035), test=(.66, -.2, 0), airspace=(.66, -.17, .02), navigation=(.70, -.18, 0), basics=(.60, -.2, 0), performance=(.60, -.2, 0), maneuvers=(.66, -.2, .06), becoming=(.7, -.19, 0), flight=(.62, -.19, 0), weather=(.62, -.19, .03))
CARD = dict(becoming=(1.22, 0, .03), basics=(1.22, .02, .03), flight=(1.14, .04, .02), performance=(1.2, 0, .02), weather=(1.12, 0, 0), airspace=(1.22, .02, .02), planning=(1.2, .02, .03), explore=(1.34, 0, .06), test=(1.3, .0, -.02))
def scene(f): S[f.__name__[2:]] = f; return f
@scene
def s_becoming():
    P = Plane(); P.set(flaps=0, landing_light=1); airport(hillh=420, clear=1500, hillsat=7000); P.park(0, 26, 0); disc_prop(P)
    sky(el=5.5, az=17, strength=.085, clouds=(.56, 1.0, (9, 4.6, 3.2), 3), dust=1.1)
    aerial((.95, .58, .34), 9000, 1.6); fill(P, (-6, 14, 2), 420, (.86, .9, 1), 7); return dict(card=((-3.9, 14.6, 1.35), (.3, 30, 4.4), 31), std=((-3.9, 15.0, 1.35), (.5, 30, 2.4), 33), wide=((-3.7, 14.8, 1.35), (-5.6, 30, 2.3), 38), exp=.1, f=8)
@scene
def s_basics():
    P = Plane(); P.set(rudder=-1, yoke_roll=.5, yoke_pitch=-.6, flaps=30, prop_angle=60); P.pose(0, 0, 3.1, 215); orange(P, 'Aileron_L', 'Aileron_R', 'Elevator_L', 'Elevator_R', 'Rudder', 'Flap_L', 'Flap_R'); C.view_layer.update()
    R_ = P.root.matrix_world.to_3x3()
    def pull(names, v):
        for n in names: o = D.objects[n]; o.matrix_world = Matrix.Translation(R_ @ Vector(v)) @ o.matrix_world
    pull(['Wing_L'], (1.1, 0, .75)); pull(['Aileron_L', 'Flap_L', 'Landing_Light_Lens'], (1.1, .75, .75)); pull(['Wing_R'], (-1.1, 0, .75)); pull(['Aileron_R', 'Flap_R'], (-1.1, .75, .75))
    pull(['Propeller_Assembly'], (0, -1.3, 0)); pull(['Cowl_Upper'], (0, -.35, .75)); pull(['Cowl_Lower'], (0, -.35, -.55)); pull(['Vertical_Fin'], (0, .45, .85)); pull(['Rudder'], (0, 1.15, .85)); pull(['Horizontal_Stabilizer'], (0, .5, 0)); pull(['Elevator_L', 'Elevator_R'], (0, 1.1, 0)); pull(['Door_L'], (.7, 0, 0)); pull(['Door_R'], (-.7, 0, 0))
    pull(['Main_Gear_Leg_L'], (.35, 0, -.5)); pull(['Main_Gear_Leg_R'], (-.35, 0, -.5)); pull(['Nose_Gear_Steering'], (0, -.2, -.5))
    blend_sky('#1D6FBF', '#1D6FBF', strength=.55); backdrop('#1668B8', y=16, rad=9, z=-1); lamp('AREA', (-9, -10, 13), 2600, (1, .96, .9), 6, (0, 0, 2.5)); lamp('AREA', (12, -6, 6), 700, (.75, .88, 1), 8, (0, 0, 2.5)); lamp('AREA', (2, 9, 12), 1400, (1, 1, 1), 5, (0, 0, 3))
    return dict(card=((3.2, -17, 6.8), (.7, 0, 5.3), 47), std=((3.2, -17, 6.8), (.75, 0, 3.3), 60), wide=((3.2, -17, 6.8), (-3.6, 0, 3.4), 58), exp=.35, look='AgX - High Contrast')
@scene
def s_flight():
    P = Plane(); P.set(landing_light=1); P.pose(0, 0, 0, 212, 7, -20); disc_prop(P); C.view_layer.update(); sky(el=34, az=140, strength=.055, clouds=None, dust=.35); M = P.root.matrix_world.copy()
    # air over and under the wing: lines that part at the leading edge, run over the top and leave downward
    mo = mat('air', '#FFFFFF', .2, emit='#FFFFFF', es=2.2); mu = mat('air2', '#FF6A1F', .2, emit='#FF3C00', es=.45)
    for i in range(12):
        x = -4.75 + i * 9.5 / 11
        if abs(x) < 1.2: continue
        for up in ((1, 0) if i % 2 else (1,)):
            pts = []
            for k in range(26):
                y = -.6 + k * .33; t = (y - 1.95) / 1.65; z = 2.08
                if up: b = .34 * exp(-((t - .3) / .55) ** 2) + .05; z += b - max(0, t - .7) * .16 - .02 * max(0, t - .7) ** 2
                else: b = -.12 * exp(-((t - .4) / .6) ** 2) - .06; z += b - max(0, t - .7) * .15 - .02 * max(0, t - .7) ** 2
                pts.append(M @ Vector((x, y, z)))
            tube(pts, .013 if up else .017, mo if up else mu, taper=lambda t: .15 + 1.1 * sin(pi * min(1, t * 1.02)) ** .7)
    for i, (x, y, s_) in enumerate([(-1900, 3900, 1300), (300, 4600, 1500), (-3600, 5200, 1800), (2500, 5000, 1700), (-400, 6400, 2000), (-5200, 6000, 2200), (4400, 6200, 2200), (1200, 3300, 900), (-1000, 2600, 800)]): cloud_s((x, y, -900), (s_, s_ * .8, s_ * .26), 20 + i, det=1.1, lumps=34)
    far(5, 0, z=-1500, trees=0, scale=2.4, size=120000); aerial((.34, .55, .85), 24000, .9)
    return dict(card=((7.6, -12.2, .0), (.7, 0, 3.0), 40), std=((7.6, -12.2, .0), (.6, 0, .75), 47), wide=((7.6, -12.2, .0), (-3.7, 0, .7), 47), exp=.25, look='AgX - High Contrast')
def hangar(w=17, d=20, h=7.5, front=1):
    fl = asphalt('#8C8A84', .22); fl.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .5; rect(-w / 2, -d / 2, w / 2, d / 2, 0, fl); wl = mat('wall', '#AEB9C2', .7); rf = mat('roof', '#8F9499', .6, .4); st = mat('steel', '#D8DAD8', .45, .3)
    mesh('w1', [(-w / 2, -d / 2, 0), (-w / 2, d / 2, 0), (-w / 2, d / 2, h), (-w / 2, -d / 2, h)], [(0, 1, 2, 3)], wl); mesh('w2', [(w / 2, -d / 2, 0), (w / 2, d / 2, 0), (w / 2, d / 2, h), (w / 2, -d / 2, h)], [(0, 1, 2, 3)], wl); mesh('w3', [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, -d / 2, h), (0, -d / 2, h + 2), (-w / 2, -d / 2, h)], [(0, 1, 2, 3, 4)], wl); mesh('rf', [(-w / 2, -d / 2, h), (0, -d / 2, h + 2), (0, d / 2, h + 2), (-w / 2, d / 2, h), (w / 2, -d / 2, h), (w / 2, d / 2, h)], [(0, 1, 2, 3), (1, 4, 5, 2)], rf)
    def bar(a, b, r=.07): tube([a, b], r, st)
    for j in range(6):
        y = -d / 2 + .3 + j * (d - .6) / 5; bar((-w / 2 + .1, y, 0), (-w / 2 + .1, y, h), .1); bar((w / 2 - .1, y, 0), (w / 2 - .1, y, h), .1); bar((-w / 2, y, h - .5), (w / 2, y, h - .5)); bar((-w / 2, y, h - .1), (0, y, h + 1.9)); bar((w / 2, y, h - .1), (0, y, h + 1.9))
        for i in range(8): x0 = -w / 2 + i * w / 8; x1 = x0 + w / 16; f_ = lambda x: h - .1 + 2 * (1 - abs(x) / (w / 2)); bar((x0, y, h - .5), (x1, y, f_(x1)), .035); bar((x1, y, f_(x1)), (x0 + w / 8, y, h - .5), .035)
    return
@scene
def s_systems():
    P = Plane(); P.set(cowl_lift=1, prop_angle=70); P.park(0, 0, 180); hangar(); P.hide('Cowl_Upper'); blend_sky('#0A0F14', '#141B22', strength=.35)
    setmat('Engine_Grey', rough=.35)
    lamp('AREA', (-3.2, -5.2, 4.6), 260, (1, .82, .6), 1.6, (0, -1.6, 1.3)); lamp('AREA', (3.8, -2.0, 3.6), 120, (.55, .75, 1), 1.4, (0, -1.6, 1.3)); lamp('AREA', (0, 6, 6), 160, (1, .8, .55), 4, (0, 0, 2)); lamp('SPOT', (.2, -1.9, 4.6), 260, (1, .93, .82), .2, (0, -1.6, 1.2), spot_size=.7, spot_blend=.8)
    return dict(card=((2.0, -5.0, 2.7), (.05, -1.7, 2.12), 45, 8), std=((2.0, -5.0, 2.6), (.0, -1.75, 1.42), 50, 8), wide=((2.0, -5.0, 2.5), (-1.6, -1.9, 1.40), 50, 8), exp=.5, focus=(.1, -1.8, 1.4), look='AgX - High Contrast')
@scene
def s_performance():
    P = Plane(); P.set(prop_angle=80); P.pose(0, 0, 3.1, 270, 0, 0, piv=(0, .2, 1.0)); blend_sky('#FF9A55', '#FF9A55', strength=.6); backdrop('#FF8030', y=14, rad=8)
    P.pose(0, 0, 3.05, 270, 0, 0, piv=(0, 2.75, .84)); wd = mat('wedge', '#1A1E22', .3, coat=1); h = 2.98; mesh('wedge', [(-1.1, -.55, 0), (1.1, -.55, 0), (0, -.55, h), (-1.1, .55, 0), (1.1, .55, 0), (0, .55, h)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (0, 2, 5, 3)], wd)
    n = glb('c172s-loading', keep=['WB_Load_Bag']); C.view_layer.update()
    for nm, (x, y, sc, rz) in {'WB_Load_Bag_Duffel': (-2.3, -2.8, 3.0, 5), 'WB_Load_Bag_Backpack': (2.5, -2.9, 3.0, -50), 'WB_Load_Bag_Carryon': (4.6, -1.6, 3.0, -30)}.items():
        o = D.objects[nm]; o.parent = None; bb = [Vector(b) for b in o.bound_box]; c = sum(bb, Vector()) / 8; o.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(radians(rz), 4, 'Z') @ Matrix.Scale(sc, 4) @ Matrix.Rotation(radians(90) if (max(b.y for b in bb) - min(b.y for b in bb)) > 2 else 0, 4, 'X') @ Matrix.Translation(-c); C.view_layer.update(); lo = min((o.matrix_world @ Vector(b)).z for b in o.bound_box); o.matrix_world = Matrix.Translation((0, 0, -lo)) @ o.matrix_world
    lamp('AREA', (-8, -9, 12), 2300, (1, .95, .88), 5, (0, 0, 2)); lamp('AREA', (9, -9, 5), 500, (1, .9, .8), 6, (0, 0, 2))
    return dict(card=((-8.6, -13.4, 3.7), (.5, 0, 4.7), 45), std=((-8.6, -13.4, 3.6), (.5, 0, 2.45), 50), wide=((-8.6, -13.4, 3.6), (-4.0, -2.5, 2.5), 48), exp=.2, look='AgX - High Contrast')
@scene
def s_weather():
    P = Plane(); P.set(nav_lights=1, landing_light=1); P.pose(0, 0, 0, 62, 3, -14); disc_prop(P); sky(el=13, az=298, strength=.045, dust=1.2, sunk=1.0)
    far(4, 0, z=-1300, trees=0, scale=2.4, size=60000, val=.55)
    B = dict(det=1.15, soft=.16, base='#141B23')
    cloud_s((900, 9400, -560), (7600, 3600, 1500), 3, '#AAB3BD', lumps=80, voxel=62, upto=1.9, **B); cloud_s((700, 9500, 300), (5200, 3200, 2500), 5, '#C3CAD3', lumps=80, voxel=48, upto=1.5, **B); cloud_s((1500, 9500, 1700), (3900, 2800, 1700), 6, '#D3D8DF', lumps=60, voxel=40, upto=1.0, **{**B, 'base': '#4A5561'}); cloud_s((-2500, 8300, -620), (2600, 1900, 1000), 9, '#C3CAD3', lumps=36, voxel=30, upto=1.5, **B)
    cloud_s((3900, 9800, 3050), (12500, 4300, 900), 7, '#E9ECEF', lumps=170, voxel=70, zs=.34, det=.8, soft=.3, base='#8A95A2', upto=.5); aerial((.42, .46, .54), 13000, .7)
    for i, (x, y, s_) in enumerate([(-1500, 2500, 700), (1500, 2600, 800), (-300, 3300, 900), (2900, 3500, 1100), (-3200, 3300, 1000)]): cloud_s((x, y, -900), (s_, s_ * .8, s_ * .26), 40 + i, det=1.1, lumps=26)
    bolt((-700, 7600, -250), (-950, 7500, -1295), 9, 4, e=26); lamp('POINT', (-700, 7300, -380), 1.1e8, (.7, .82, 1), 160); fill(P, (-9, -10, 3), 900, (1, .9, .78), 7)
    return dict(card=((-5, -17.5, .3), (-.2, 6, 6.6), 31), std=((-5, -17.5, .3), (.9, 6, 3.7), 34), wide=((-5, -17.5, .3), (-7.4, 6, 2.8), 40), exp=.3, look='AgX - High Contrast')
@scene
def s_airports():
    P = Plane(); P.set(nav_lights=1, landing_light=1); airport(hillh=420, clear=1500, hillsat=7000); P.park(-303, 428, 60); disc_prop(P); sky(el=1.2, az=292, strength=.13, clouds=(.55, 1.2, (4.2, 1.5, 1.0), 8), dust=2)
    for o in D.objects:
        if o.name.startswith('Bldg_tower'): T = o
    bulbs([(x, y, .4) for x, y in [(-345 + i * 11, 441 + i * 1.5) for i in range(12)]], '#3D7BFF', 60, .12); rwy_lights(80); lamp('POINT', (-352, 470, 28.5), 9000, (1, .72, .4), 1.5); bulbs([(-352, 470, 33)], '#FF2A1A', 200, .4)
    C.view_layer.update(); L_ = P.root.matrix_world @ Vector((1.45, 1.9, 2.05)); lamp('SPOT', L_, 3000, (1, .93, .8), .1, P.root.matrix_world @ Vector((1.2, -38, .2)), spot_size=.5)
    fill(P, (-291, 410, 4), 260, (1, .86, .74), 6)
    [o.data.materials.__setitem__(i, asphalt('#6E6E6A', .8, wet=1)) for o in D.objects if o.name.startswith('Pave_Ramp') for i in range(len(o.data.materials))]
    mo = mat('radio', '#FF6A1F', 1, emit='#FF3C00', es=.9); arcs((-352, 470, 33), (9, 15, 21), .32, mo, (-291, 417, 1.3), -38, 38, 0)
    return dict(card=((-291, 416.5, 1.25), (-312, 436, 8.4), 27), std=((-291, 416.5, 1.25), (-312, 434.5, 5.4), 27), wide=((-291, 416.5, 1.25), (-319, 430, 4.6), 29), exp=.6)
@scene
def s_airspace():
    P = Plane(); P.set(nav_lights=1); airport(hillh=380, clear=1500, hillsat=9000); sky(el=14, az=250, strength=.09, dust=1.3); cx, cy = 0, 762
    def ring(r, z0, z1, col, a):
        m = D.materials.new('g'); m.use_nodes = True; nt, N, L = nodes(m); N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = srgb(col); e.inputs[1].default_value = 1.1; lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = a * 2.4; mu.inputs[2].default_value = a * .5; L.new(lw.outputs['Facing'], mu.inputs[0]); L.new(mu.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
        k = 160; vs = [(cx + cos(i / k * 2 * pi) * r, cy + sin(i / k * 2 * pi) * r, z) for z in (z0, z1) for i in range(k)]; fs = [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]; mesh('ring', vs, fs, m, True); ln = mat('ln', '#ffffff', 1, emit=col, es=5)
        for z in (z0, z1): tube([(cx + cos(i / 48 * 2 * pi) * r, cy + sin(i / 48 * 2 * pi) * r, z) for i in range(48)], 5 if r < 1500 else 8, ln, cyc=True)
        n = 200; vs2 = [(cx, cy, z1)] + [(cx + cos(i / n * 2 * pi) * r, cy + sin(i / n * 2 * pi) * r, z1) for i in range(n)]; mesh('top', vs2, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], m)
    ring(1500, 0, 620, '#4FB4FF', .10); ring(2900, 620, 1240, '#4FB4FF', .08); ring(4300, 1240, 1800, '#4FB4FF', .07)
    aerial((.55, .66, .82), 30000, .8); P.pose(-2600, -7060, 1500, 20, 2, 10); disc_prop(P)
    return dict(card=((-2609, -7074, 1503.6), (-2597, -7040, 1503.2), 26), std=((-2609, -7074, 1503.6), (-2596, -7040, 1500), 26), wide=((-2609, -7074, 1503.6), (-2605, -7040, 1498.6), 30), exp=0)
@scene
def s_navigation():
    P = Plane(); P.set(); table('#4A2F1D'); F = '/home/user/aviation-academy/assets/practice/fig/22.webp'; W_ = 6.0; H_ = W_ * 1888 / 1424; sh = picture(F, W_, H_, 0, 0, .0, 0, (0, .065, 1, .93), .06)
    PX = lambda px, py: ((px / 1424 - .5) * W_, ((1 - py / 1888 - .065) / .865 - .5) * H_)
    P.root.rotation_mode = 'QUATERNION'; k = .135; a, b = PX(215, 1105), PX(530, 490); hd = degrees(atan2(b[0] - a[0], b[1] - a[1])); pl = Vector(a).lerp(Vector(b), .47)
    P.pose(0, 0, 0, hd, 3, 0); P.root.matrix_world = Matrix.Translation((pl[0], pl[1], .42)) @ Matrix.Scale(k, 4) @ P.root.matrix_world; disc_prop(P)
    for o in D.objects:
        if o.name.startswith('propdisc'): o.matrix_world = o.matrix_world @ Matrix.Scale(k, 4)
    ln = mat('course', '#FF4A08', .4, emit='#FF3C00', es=.15); tube([(*a, .03), (*b, .03)], .014, ln); d = (Vector(b) - Vector(a)).normalized(); nn = Vector((-d.y, d.x))
    for t in (.25, .5, .75): p = Vector(a).lerp(Vector(b), t); tube([(*(p + nn * .07), .03), (*(p - nn * .07), .03)], .010, ln)
    q = pl + nn * -.34 + d * .5; plotter(q[0], q[1], degrees(atan2(d.y, d.x)) + 180, .02); pencil(pl[0] - 1.9, pl[1] + 1.2, -28)
    blend_sky('#C9D6E6', '#8A98A8', strength=.35); lamp('AREA', (-4.5, 3.6, 5.2), 420, (1, .90, .76), 1.2, (pl[0], pl[1], 0)); lamp('AREA', (4, -4, 5), 60, (.7, .82, 1), 4, (0, 0, 0))
    ex, ey = pl; return dict(card=((ex + 1.35, ey - 2.75, 1.75), (ex + .05, ey + .55, .42), 42, 2.8), std=((ex + 1.35, ey - 2.75, 1.75), (ex + .02, ey + .15, .32), 46, 2.8), wide=((ex + 1.35, ey - 2.75, 1.75), (ex - .85, ey + .1, .32), 46, 2.8), exp=0, focus=(ex, ey, .42))
@scene
def s_judgment():
    P = Plane(); P.set(airspeed=108, altitude=4500, heading=350, rpm=2350); P.pose(0, 0, 0, 0, 1, 0); disc_prop(P, .1); sky(el=8, az=250, strength=.075, dust=1.5); C.view_layer.update(); M = P.root.matrix_world.copy()
    far(6, 0, z=-1100, trees=0, scale=2.0, size=60000, val=.45)
    for loc, sz, sd, lm in [((900, 5200, -500), (3600, 2600, 1700), 3, 46), ((1400, 5600, 900), (2800, 2300, 2000), 5, 40), ((-1500, 5000, -700), (2300, 1700, 900), 9, 30), ((3900, 5000, -500), (2600, 1900, 1300), 11, 30)]: cloud_s(loc, sz, sd, '#AEB6C0', det=1.15, lumps=lm, voxel=max(sz) / 120, base='#232D36', upto=1.2)
    e = lambda x, y, z: tuple(M @ Vector((x, y + 2.6, z)))
    lamp('AREA', e(.0, .1, 1.93), 7, (1, .9, .78), .5, e(.1, -.7, 1.25)); 
    return dict(card=(e(.0, .06, 1.74), e(.0, -.7, 1.66), 17), std=(e(.0, .03, 1.72), e(.0, -.7, 1.58), 17), wide=(e(.0, .03, 1.72), e(.06, -.7, 1.62), 20), exp=.2)
@scene
def s_planning():
    P = Plane(); P.set(); airport(hillh=2100, clear=1500, hillsat=6500, seed=8, snow=560); sky(el=16, az=232, strength=.08, dust=.8); aerial((.62, .68, .80), 26000, .8)
    om = mat('route', '#FF4A08', .5, emit='#FF3C00', es=.55); wm = mat('pinw', '#FFFFFF', .4, emit='#ffffff', es=.8); R_ = [(0, 1500), (900, 3600), (3300, 5600), (4300, 8700)]
    for (x0, y0), (x1, y1) in zip(R_, R_[1:]):
        n = int(hypot(x1 - x0, y1 - y0) / 190)
        for i in range(n): f0, f1 = (i + .1) / n, (i + .72) / n; tube([(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 70) for f in (f0, f1)], 24, om)
    for x, y in R_[1:]: pin(x, y, 0, 420, om, wm, 105)
    P.pose(-250, -700, 640, 14, 2, 6); disc_prop(P)
    return dict(card=((-258, -712.5, 643), (-245.5, -680, 645), 27), std=((-258, -712.5, 643), (-244.5, -680, 640.6), 28), wide=((-258, -712.5, 643), (-253.5, -680, 639.4), 30), exp=0)
@scene
def s_maneuvers():
    P = Plane(); P.set(yoke_pitch=.25); P.pose(0, 0, 0, 340, 4, 46); disc_prop(P); sky(el=38, az=150, strength=.09); far(9, 0, z=-420, trees=3000, scale=1.2, clear=60, size=60000); aerial((.45, .62, .85), 26000, .8)
    C.view_layer.update(); h_ = radians(340); rr = 34; cx, cy = cos(-h_) * rr, sin(-h_) * rr; om = mat('path', '#FF4A08', .5, emit='#FF3C00', es=.4)
    tube([(cx - cos(-h_ + t) * rr, cy - sin(-h_ + t) * rr, -.6) for t in ([radians(4 + i * 2.2) for i in range(int(os.environ.get('NT', 15)))] if WH == ['wide'] or WH == ['prewide'] else [radians(4 + i * 6) for i in range(38)])], .16, om, taper=(lambda t: 1.15 * (1 - t) ** .6) if 'wide' in WH[0] else (lambda t: 1.15 - t * .5))  # the wide picture: the line ends before the words
    return dict(card=((1.5, 13.6, 3.4), (.3, 0, 2.5), 40), std=((1.5, 13.6, 3.4), (.6, 0, .3), 42), wide=((1.5, 13.6, 3.4), (5.0, 0, .2), 44), exp=-.15, look='AgX - High Contrast')
@scene
def s_explore():
    P = Plane(); P.set(door_L=1, door_R=0, baggage_door=0, prop_angle=70); hangar(19, 24); P.park(0, 0, 0); rect(-200, 12, 200, 300, -.02, asphalt('#8E8A80', .8)); sky(el=13, az=-26, strength=.13, dust=.9); toolchest(-6.6, -5.6, 150); toolchest(-5.1, -6.6, 165, '#1F2A33'); box(5.2, -10.6, 0, 8.6, -9.9, 2.1, mat('shelf', '#2B3239', .6)); [box(5.4 + i * .62, -10.5, .9 + j * .62, 5.9 + i * .62, -9.86, 1.3 + j * .62, mat('bx', h, .7)) for i, h in enumerate(('#C98B3C', '#D9D4C7', '#FF5A14', '#3C6E8F', '#C9A56A')) for j in (0, 1)]; [box(s_ * 9.5 - .03, -12, 0, s_ * 9.5 + .03, 12, 2.7, mat('wns', '#1F5F8B', .5, coat=.3), 0) for s_ in (-1, 1)]; box(-9.5, -12.03, 0, 9.5, -11.97, 2.7, mat('wns2', '#1F5F8B', .5, coat=.3), 0); rect(-9, 9.2, 9, 9.35, .004, mat('yl', '#F2B51D', .6))
    return dict(card=((-5.6, 8.8, 1.5), (-.1, .4, 3.0), 32), std=((-5.6, 8.8, 1.5), (-.1, .4, 1.9), 36), wide=((-5.6, 8.8, 1.5), (3.6, .4, 1.8), 38), exp=.4)
@scene
def s_test():
    P = Plane(); P.set(flaps=30, landing_light=1, nav_lights=1); airport(hillh=420, clear=1500, hillsat=7000); P.pose(0, -118, 11.5, 0, 0, -3); disc_prop(P); fill(P, (6, -140, 16), 420, (1, .84, .72), 7); sky(el=3.2, az=-34, strength=.15, clouds=(.55, 1.1, (4.4, 1.6, 1.0), 5), dust=2); rwy_lights(110); bulbs([(x, -y, .6) for y in range(30, 111, 30) for x in (-3, -1.5, 0, 1.5, 3)], '#FFF1D0', 160, .16)
    bulbs([(-26 - i * 9, 300, .9) for i in (2, 3)], '#FFFFFF', 900, .5); bulbs([(-26 - i * 9, 300, .9) for i in (0, 1)], '#FF1E10', 900, .5)
    return dict(card=((3.4, -132.5, 15.2), (.9, -100, 16.4), 25), std=((3.4, -132.5, 15.2), (1.2, -100, 11.6), 25), wide=((3.4, -132.5, 15.2), (-5.2, -100, 11.0), 28), exp=.7)
for i in IDS:
    t = time.time(); reset('/root/bl/c172.blend'); q = S[i](); print(i, 'built', round(time.time() - t, 1))
    for w in WH:
        k = w.replace('pre', ''); pre = w.startswith('pre'); k = k or 'std'; W, H = SIZE[k]; 
        if pre: W, H = int(W * .42), int(H * .42)
        c = q[k]; sh = (0, 0)
        if k == 'wide': c = q['std']; fz, sx, sy = WIDE.get(i, (.64, -.2, 0)); c = (c[0], c[1], c[2] * fz, *c[3:]); sh = (sx, sy)
        if k == 'card': fz, sx, sy = CARD.get(i, (1, 0, 0)); c = (c[0], c[1], c[2] * fz, *c[3:]); sh = (sx, sy)
        cam(*c[:3], f=c[3] if len(c) > 3 else q.get('f'), focus=q.get('focus'), shift=sh); render(f'{OUT}{i}-{k}{"-p" if pre else ""}.png', W, H, SPP or (24 if pre else 110), exp=q.get('exp', 0), look=q.get('look', 'AgX - Medium High Contrast'), vol=q.get('vol', False))
