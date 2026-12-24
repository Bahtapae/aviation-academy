"""Paints the airports of the Section 9 videos from straight above: runways with their markings and numbers, taxiways, ramp,
hangar shadows, mown grass that fades into the land. Sizes come from walkaround/src/ap/airports.json (KXYZ and KXYW) and
region.json (the others). Out: ap_<ID>.png (with a soft edge) and airports.json (box in NM, buildings for the 3D models).

    python3 land_airports.py <out dir>
"""
import sys, os, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.abspath(HERE + '/../../../../walkaround/src'); NM = 1852.0
AP = json.load(open(W + '/ap/airports.json')); RG = {a['id']: a for a in json.load(open(W + '/airspace/region.json'))['airports']}
FONT = next(f for f in ('/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(f))
SUN = np.radians(125), np.radians(44)


def generic(a):
    """an airport without a plan in Section 7: one runway, a parallel taxiway, a ramp with hangars"""
    r = a['runways'][0]; h = np.radians(r['hdg']); L = r['len'] * .3048; u = np.array([np.sin(h), np.cos(h)]); p = np.array([u[1], -u[0]]); s = {'KXYN': 1, 'KXYO': -1}.get(a['id'], 1); q = lambda i, j: list(u * i + p * j * s); d = r['des'].split('/')
    turf = r.get('surface') == 'turf'; o = {'id': a['id'], 'runways': [{'width': 27 if turf else 23, 'surface': 'turf' if turf else 'asphalt', 'ends': [dict(des=d[0], x=(-u * L / 2)[0], y=(-u * L / 2)[1], hdg=r['hdg']), dict(des=d[1], x=(u * L / 2)[0], y=(u * L / 2)[1], hdg=r['hdg'] + 180)]}]}
    if turf: return dict(o, taxiways=[], ramps=[{'poly': [q(-60, 40), q(20, 40), q(20, 85), q(-60, 85)], 'turf': True}], buildings=[dict(kind='hangar', x=q(-20, 100)[0], y=q(-20, 100)[1], w=30, d=18, h=7, turn=r['hdg'])])
    b = [dict(kind='hangar', w=34, d=26, h=9, turn=r['hdg'], **dict(zip('xy', q(i, 205)))) for i in (-150, -105, -60)] + [dict(kind='fbo', w=30, d=16, h=5, turn=r['hdg'], **dict(zip('xy', q(0, 200)))), dict(kind='thangar', w=90, d=13, h=4.5, turn=r['hdg'], **dict(zip('xy', q(90, 200))))]
    return dict(o, taxiways=[{'width': 10.7, 'pts': [q(-L / 2 + 6, 95), q(L / 2 - 6, 95)]}, {'width': 10.7, 'pts': [q(-L / 2 + 6, 95), q(-L / 2 + 6, 0)]}, {'width': 10.7, 'pts': [q(L / 2 - 6, 95), q(L / 2 - 6, 0)]}, {'width': 10.7, 'pts': [q(-40, 130), q(-40, 0)]}], ramps=[{'poly': [q(-180, 125), q(140, 125), q(140, 185), q(-180, 185)]}], buildings=b)


def paint(a, reg, size, out, n):
    pts = np.array([[e['x'], e['y']] for r in a['runways'] for e in r['ends']] + [p for t in a['taxiways'] for p in t['pts']] + [p for r in a['ramps'] for p in r['poly']]); c = (pts.max(0) + pts.min(0)) / 2; S = n / size
    P = lambda p: np.round(np.c_[(np.atleast_2d(p)[:, 0] - c[0] + size / 2) * S, (c[1] + size / 2 - np.atleast_2d(p)[:, 1]) * S] * 16).astype(np.int32)
    rng = np.random.default_rng(4); noise = lambda k, amp: cv2.resize(rng.normal(0, 1, (max(2, n // k),) * 2).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * amp
    west = reg['x'] < -14; base = np.array([150, 150, 96], np.float32) if west else np.array([116, 142, 74], np.float32); nz = noise(6, 3.5) + noise(40, 5) + noise(220, 5); im = base + nz[..., None] * np.array([1, .95, .7], np.float32)
    mask = lambda: np.zeros((n, n), np.uint8); lay = lambda m, col, k=1.: np.add(im * (1 - m[..., None].astype(np.float32) / 255 * k), np.array(col, np.float32) * (m[..., None].astype(np.float32) / 255 * k))
    # mown stripes along the runway, the grass that fades out
    pav = mask(); fade = mask()
    for r in a['runways']:
        e = [np.array([q['x'], q['y']]) for q in r['ends']]; cv2.line(fade, tuple(int(v) for v in P(e[0])[0] // 16), tuple(int(v) for v in P(e[1])[0] // 16), 255, int(230 * S))
    for r in a['ramps']: cv2.fillPoly(fade, [P(r['poly']) // 16], 255)
    for t in a['taxiways']: cv2.polylines(fade, [P(t['pts']) // 16], False, 255, int(40 * S))
    fade = cv2.dilate(fade, np.ones((int(50 * S),) * 2, np.uint8)); al = cv2.resize(cv2.GaussianBlur(cv2.resize(fade, (n // 8, n // 8), interpolation=cv2.INTER_AREA), (0, 0), 16 * S / 8 * 1.6), (n, n), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255; al = np.clip((al - .12) / .55 + noise(30, .05), 0, 1)
    asp = noise(3, 3) + noise(60, 3.5)
    def seg(m, p, q, w): u = np.array(q, float) - p; L = np.hypot(*u); u /= L; v = np.array([u[1], -u[0]]) * w / 2; cv2.fillPoly(m, [P([p + v, np.array(q) + v, np.array(q) - v, p - v])], 255, cv2.LINE_AA, 4)
    for r in a['ramps']: m = mask(); cv2.fillPoly(m, [P(r['poly'])], 255, cv2.LINE_AA, 4); im = lay(m, base * .92 if r.get('turf') else (176, 174, 168)); pav |= m
    tm = mask(); tl = mask()
    for t in a['taxiways']:
        for p, q in zip(t['pts'], t['pts'][1:]): p, q = np.array(p, float), np.array(q, float); u = (q - p) / np.hypot(*(q - p)); seg(tm, p - u * t['width'] / 2, q + u * t['width'] / 2, t['width']); seg(tl, p, q, .75)
    im = lay(cv2.dilate(tm, np.ones((int(5 * S),) * 2, np.uint8)), base * .9 + 14, .5); im = lay(tm, (138, 139, 140)); 
    for r in a['ramps']:
        if not r.get('turf'):
            Q = np.array(r['poly'], float); u = Q[1] - Q[0]; v = Q[3] - Q[0]
            for k in np.linspace(.12, .88, 8): seg(tl, Q[0] + u * .25 + v * k, Q[0] + u * .45 + v * k, .5)
    im = lay(tl, (214, 178, 60), .9)
    for r in a['runways']:
        e = [np.array([q['x'], q['y']], float) for q in r['ends']]; u = (e[1] - e[0]) / np.hypot(*(e[1] - e[0])); v = np.array([u[1], -u[0]]); L = np.hypot(*(e[1] - e[0])); w = r['width']; m = mask()
        if r['surface'] == 'turf': seg(m, e[0], e[1], w); im = lay(m, base * np.array([.94, 1.04, .84]))
        else:
            seg(m, e[0] - u * 6, e[1] + u * 6, w + 9); im = lay(m, base * .85 + 18, .8); m = mask(); seg(m, e[0], e[1], w); im = lay(m, (104, 106, 109)); wh = mask(); at = lambda k, i, j: (e[0] + u * i + v * j) if k == 0 else (e[1] - u * i - v * j); rub = mask()
            for s in (-1, 1): seg(wh, e[0] + v * s * (w / 2 - .6), e[1] + v * s * (w / 2 - .6), .9)
            i = 62.
            while i < L - 62: seg(wh, e[0] + u * i, e[0] + u * min(i + 36.6, L - 62), .9); i += 61
            for k in (0, 1):
                d0 = r['ends'][k].get('displaced', 0)
                nb = 8 if w > 28 else 6
                for q in range(nb):
                    o = (q - (nb - 1) / 2) * w / (nb + 1) * 1.02 + (0.6 if q >= nb / 2 else -.6); seg(wh, at(k, 4 + d0, o), at(k, 26 + d0, o), w / nb * .48)
                if d0:
                    seg(wh, at(k, d0, -w / 2), at(k, d0, w / 2), 3)
                    for q in range(4): seg(wh, at(k, 12 + q * 42, 0), at(k, 36 + q * 42, 0), 1)
                seg(rub, at(k, 60 + d0, -2.6), at(k, 420 + d0, -2.2), 2.4); seg(rub, at(k, 60 + d0, 2.6), at(k, 420 + d0, 2.2), 2.4)
                # the number, 60 ft high as real ones are
                des = r['ends'][k]['des'].lstrip('0'); fs = 300; f = ImageFont.truetype(FONT, fs); bb = f.getbbox(des); g = Image.new('L', (bb[2] - bb[0] + 8, bb[3] - bb[1] + 8), 0); ImageDraw.Draw(g).text((4 - bb[0], 4 - bb[1]), des, 255, font=f); g = np.array(g); hh, ww = g.shape; H_ = 18.3; W_ = min(w * .55, H_ * .42 * len(des)); o = 34 + d0
                src = np.float32([[0, hh], [ww, hh], [0, 0]]); A, B, C = (at(k, o, -W_ / 2), at(k, o, W_ / 2), at(k, o + H_, -W_ / 2)); dst = np.float32([P(x)[0] / 16 for x in (A, B, C)]); wh = np.maximum(wh, cv2.warpAffine(g, cv2.getAffineTransform(src, dst), (n, n), flags=cv2.INTER_AREA))
            im = lay(cv2.GaussianBlur(rub, (0, 0), 1.2 * S), (60, 60, 62), .5); im = lay(wh, (238, 238, 232), .95)
        pav |= m
    im += asp[..., None] * (cv2.GaussianBlur(pav, (0, 0), 1)[..., None].astype(np.float32) / 255)
    # shadows of the buildings
    sh = mask(); az, el = SUN; ux = np.array([-np.sin(az), -np.cos(az)]); B = []
    for b in a.get('buildings', []):
        if b['kind'] == 'fuel': continue
        t = np.radians(-b.get('turn', 0)); R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]); Q = (np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]) * [b['w'] / 2, b['d'] / 2]) @ R.T + [b['x'], b['y']]
        hull = np.r_[Q, Q + ux * b['h'] / np.tan(el)]; cv2.fillConvexPoly(sh, cv2.convexHull(P(hull)), 255, cv2.LINE_AA, 4); m = mask(); cv2.fillConvexPoly(m, P(Q * 1.0), 255, cv2.LINE_AA, 4); B.append(dict(kind=b['kind'], x=reg['x'] + b['x'] / NM, y=reg['y'] + b['y'] / NM, w=b['w'] / NM, d=b['d'] / NM, h=b['h'] / .3048, turn=b.get('turn', 0)))
    im = lay(cv2.GaussianBlur(sh, (0, 0), .4 * S), (40, 48, 56), .5); im *= 1.02
    cv2.imwrite(f'{out}/ap_{a["id"]}.png', np.dstack([np.clip(im[..., ::-1], 0, 255), al * 255]).astype(np.uint8)); x, y = reg['x'] + c[0] / NM, reg['y'] + c[1] / NM; h = size / NM / 2
    return dict(box=[x - h, y - h, x + h, y + h], buildings=B)


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); J = {}
    J['KXYZ'] = paint(AP['KXYZ'], RG['KXYZ'], 2200, out, 4096); J['KXYW'] = paint(dict(AP['KXYW'], buildings=[dict(kind='hangar', x=-172, y=-108, w=30, d=22, h=8, turn=-30 + 90), dict(kind='hangar', x=-197, y=-64, w=30, d=22, h=8, turn=60), dict(kind='fbo', x=-148, y=-150, w=22, d=14, h=5, turn=60)]), RG['KXYW'], 1500, out, 3072)
    for k, z in (('KXYN', 1900), ('KXYO', 1400), ('KXYP', 1200)): J[k] = paint(generic(RG[k]), RG[k], z, out, 3072 if k == 'KXYN' else 2048)
    json.dump(J, open(out + '/airports.json', 'w')); print({k: v['box'] for k, v in J.items()})
