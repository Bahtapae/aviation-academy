"""The clouds of the weather videos, drawn once by vol.py and kept as see-through pictures (content/weather/videos/art/).
  python3 clouds.py cu1 deck1 ...     named clouds           python3 clouds.py cell 0:40     frames of the storm's life
Each picture is a cloud seen from the side with the sun over the viewer's left shoulder. meta.json keeps its size in grid
cells and where its flat base sits, so the film kit can stand it at a height."""
import json, os, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import vol  # noqa: E402

OUT = os.environ.get('WX_ART', os.path.abspath(os.path.join(HERE, '..', '..', 'art')))
ss = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))


def kids(rs, S, n, k0=0.32, k1=0.6, up=0.4):
    """smaller lumps on the skin of every lump"""
    out = []
    for x, y, z, r, q in S:
        d = rs.normal(size=(n, 3)); d[:, 1] += up; d /= np.linalg.norm(d, axis=1)[:, None]; r2 = r * (k0 + (k1 - k0) * rs.rand(n))
        for i in range(n): out.append((x + d[i, 0] * r * .84, y + d[i, 1] * r * .84 * q, z + d[i, 2] * r * .84, r2[i], q))
    return out


def heap(rs, cx, cz, base, w, h, d=None, n=22, r0=0.10, r1=0.26, peaks=None):
    """a heap of lumps with a flat base: w wide, h high; peaks: [(u, height 0..1, width)] towers along it"""
    d = d or w * 0.55; S = []; peaks = peaks or [(0, 1, .5)]
    for i in range(n):
        u, v = rs.uniform(-.5, .5), rs.normal() * .22; top = max(a * np.exp(-((u - p) / s) ** 2 * 2.2) for p, a, s in peaks) * np.exp(-(v * 2) ** 2)
        y = rs.rand() ** 0.9 * top; r = w * rs.uniform(r0, r1) * (0.55 + 0.45 * top) * (1.05 - 0.35 * y); S.append((cx + u * w * .86, base + y * h * .82 + r * .25, cz + v * d, r, .88))
    return S


def bake(S, shape, base, skin=18, wp=20, seed=0, flat=4):
    B = vol._spheres(*shape, np.array(S, np.float32), skin); B = vol.warp(B, wp, seed=seed); y = np.arange(shape[1])[None, :, None]
    return B * np.clip((y - base) / flat, 0, 1)


def cu(seed, w, h, peaks, shape=(300, 170, 170), px=4, **kw):
    rs = np.random.RandomState(seed); base = 20; S = heap(rs, shape[0] / 2, shape[2] / 2, base, w, h, peaks=peaks, n=kw.pop('n', 24)); S += (a := kids(rs, S, 8)) + kids(rs, a, 3)
    return vol.render(bake(S, shape, base, seed=seed), px=px, er=.92, soft=.24, seed=seed, **kw), base, shape, px


def slab(seed, shape, y0, th, amp, px=4, lump=1.0, tile=False, **kw):
    """a layer: flat base, lumpy top. lump 0 = smooth (stratus), 1 = rolls and heaps (stratocumulus)"""
    nx, ny, nz = shape; rs = np.random.RandomState(seed); x = np.arange(nx)[:, None]; z = np.arange(nz)[None, :]; W, V = vol.noise()
    def n2(f, o, tex=1):
        ix = (x * f * (round(nx * f / 128) * 128 / (nx * f) if tile and round(nx * f / 128) else 1) + o); iz = (z * f + o * 1.7); a, b = np.floor(ix).astype(int), np.floor(iz).astype(int); u, v = ix - a, iz - b; T = vol.noise()[tex][:, 37 + seed % 40, :]
        g = lambda i, j: T[i & 127, j & 127]
        return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v
    top = y0 + th * (1 - .45 * lump) + amp * (n2(.62, rs.rand() * 90) - .5) * 2 + lump * th * .9 * (1 - n2(1.05, rs.rand() * 90, 0)); bot = y0 + amp * .18 * (n2(.9, rs.rand() * 90) - .5)
    y = np.arange(ny)[None, :, None]; T, Bo = top[:, None, :], bot[:, None, :]
    B = np.clip((T - y) / 11, 0, 1) * np.clip((y - Bo) / 5, 0, 1); e = np.minimum(np.arange(nz), nz - 1 - np.arange(nz)); B = B * np.clip(e / 14, 0, 1)[None, None, :]
    if not tile: ex = np.minimum(np.arange(nx), nx - 1 - np.arange(nx)); B = B * ss(0, 46, ex + 18 * (n2(1.2, 5)[:, nz // 2] - .5))[:, None, None]
    return B.astype(np.float32)


# ---------------------------------------------------------------- one storm cell: its whole life, u = 0..3
#   0 a small cumulus, 1 a tall tower, about 1.5 the anvil has spread, 2 mature, 3 only the anvil and rags are left
CELL = (400, 300, 170)
_cell = None
def cell(u, px=3.2):
    global _cell
    nx, ny, nz = CELL; base = 34; cx, cz = 165, nz / 2
    if _cell is None:
        rs = np.random.RandomState(8); S = []
        for i in range(230):   # a wide, leaning column: broad at the foot, a waist, then flaring into the anvil
            f = rs.rand() ** .92; w = np.interp(f, [0, .10, .35, .62, .84, 1], [70, 63, 50, 41, 47, 60]); a = rs.rand() * 6.283; q = rs.rand() ** .45
            S.append([cx + np.cos(a) * q * w * 1.08 + 10 * f, f, cz + np.sin(a) * q * w * .72, rs.uniform(16, 29) * (1.06 - .2 * f), .92])
        D = np.random.RandomState(9); K = []
        for s in S:
            for _ in range(8):
                d = D.normal(size=3); d[1] += .3; d /= np.linalg.norm(d); K.append((s, d, D.uniform(.3, .56), [(lambda e: e / np.linalg.norm(e))(D.normal(size=3) + d * .7) for _ in range(3)], D.uniform(.3, .55, 3)))
        _cell = (S, K)
    S, K = _cell; Ht = 216; H = np.interp(u, [0, 1, 1.35, 3], [.22, .82, 1.0, 1.0]); wide = np.interp(u, [0, .5, 1.5, 3], [.55, .78, 1.08, 1.0])
    P = {}; out = []
    for s in S:
        f = s[1]; g = float(ss(0, .16, H - f + .03)); 
        if g <= 0: continue
        cap = np.sqrt(np.clip(1 - np.clip(f / (H + .04), 0, 1) ** 3.2, .05, 1)); wd = wide * (cap + (1 - cap) * float(ss(.9, 1.3, u)))   # a rounded crown until the anvil forms
        y = base + (f * Ht) + 6; x = cx + 10 * f + (s[0] - cx - 10 * f) * wd; z = cz + (s[2] - cz) * wd; r = s[3] * g * wide * (1 + .25 * (H - f < .12)); P[id(s)] = (x, y, z, r); out.append((x, y, z, r, .95))
    for s, d, k, E, R in K:
        if id(s) not in P: continue
        x, y, z, r = P[id(s)]; r2 = r * k; a = np.array([x, y, z]) + d * r * .84; out.append((*a, r2, 1))
        for e, q in zip(E, R): out.append((*(a + e * r2 * .86), r2 * q, 1))
    B = vol._spheres(nx, ny, nz, np.array(out, np.float32), 15.0); B = vol.warp(B, 20, seed=4)
    x, y, z = np.arange(nx)[:, None, None], np.arange(ny)[None, :, None], np.arange(nz)[None, None, :]
    B *= np.clip((y - base) / 4, 0, 1)
    fade = float(ss(2.05, 3.0, u))
    if fade > 0: # the lower cloud thins from below and from its sides
        k = fade * 1.45 - .5 * (y - base) / Ht; B = np.clip(B - np.clip(k, 0, 1.2), 0, 1)
    a = float(ss(1.05, 2.0, u))
    img_parts = B
    if a > 0:
        L, Rr = 60 + 66 * a, 64 + 150 * a; ytop = base + Ht + 15; T2 = vol.noise()[1]   # a thick mushroom first, then a long sheet blown downwind
        f2 = lambda X, Z, k: T2[(X.astype(int)) & 127, k, (Z.astype(int)) & 127]
        rag = (f2(x * 1.1, z * 2.6, 5) - .5) * .5 + (f2(x * 3.1, z * 6.0, 61) - .5) * .25; xx = x - cx - 8
        dx = np.where(xx < 0, xx / L, xx / Rr); dz = (z - cz) / (54 + 24 * a); q = dx ** 2 + dz ** 2; R = np.sqrt(q) * (1 + rag * .55)
        th = 9 + (22 + 26 * a) * np.exp(-(R / (.62 - .16 * a)) ** 2) + (26 - 8 * a) * np.clip(1 - R, 0, 1) ** .7   # thick where it leaves the tower, thin at its rim
        lob = 11 * np.clip(1.1 - R, 0, 1) * (vol.noise()[0][(x * 2.3).astype(int) & 127, 40, (z * 2.3).astype(int) & 127] - .5)
        dome = 11 * np.exp(-((xx / 30) ** 2 + ((z - cz) / 26) ** 2)) * float(1 - ss(2.0, 2.7, u)); yb = ytop - th - lob
        A = np.clip((1.02 - R) / .22, 0, 1) * np.clip((ytop + dome - y) / 7, 0, 1) * np.clip((y - yb) / 10, 0, 1); A = A * (1 - .3 * fade)
        B = np.maximum(B, (A * .97).astype(np.float32))
    im = vol.render(B.astype(np.float32), px=px, er=.86, soft=.26, seed=12, far=300, step=1.9, sig=.17)
    # the underside darkens as the cloud gets deep
    h = im.shape[0]; up = (h - 1 - np.arange(h)) / px - base; k = 1 - (.42 * np.exp(-np.clip(up, 0, None) / 26)) * float(ss(.35, 1.3, u)) * (1 - fade); im[..., :3] *= k[:, None, None] * np.array([1, 1.005, 1.02])[None, None, :] ** (1 - k[:, None, None]); return im, base, CELL, px


def lens(seed=1):
    """a lenticular cloud: one smooth almond, with a thin plate over it and one under it"""
    shape = (330, 110, 120); nx, ny, nz = shape; x, y, z = np.arange(nx)[:, None, None], np.arange(ny)[None, :, None], np.arange(nz)[None, None, :]; B = np.zeros(shape, np.float32); W, V = vol.noise()
    for cx, cy, a, b, up, dn, k in ((165, 40, 150, 54, 30, 11, 1.0), (152, 70, 104, 44, 13, 6, .9), (184, 28, 112, 44, 9, 7, .85)):
        q = ((x - cx) / a) ** 2 + ((z - nz / 2) / b) ** 2; e = np.clip(1 - q, 0, 1) ** .75; yy = cy + 7 * (1 - q); d = np.where(y > yy, (y - yy) / (up * e + .1), (yy - y) / (dn * e + .1)); B = np.maximum(B, np.clip((1 - d) * 2.2, 0, 1) * np.clip(e * 5, 0, 1) * k)
    return vol.render(B.astype(np.float32), px=4, er=.06, soft=.6, seed=seed, sig=.10, value=True), 28, shape, 4


def rotor(seed=5):
    """a rotor cloud: a ragged roll, torn at its edges"""
    shape = (230, 120, 110); rs = np.random.RandomState(seed); S = []
    for i in range(34): a = rs.rand() * 6.28; q = rs.rand() ** .6; S.append((115 + np.cos(a) * q * 66, 58 + np.sin(a) * q * 26, 55 + rs.normal() * 12, rs.uniform(15, 27) * (1.15 - .4 * q), .9))
    S += (a := kids(rs, S, 7, up=0)) + kids(rs, a, 3, up=0); B = vol.warp(vol._spheres(*shape, np.array(S, np.float32), 20.), 30, seed=2)
    return vol.render(B, px=4, er=.74, soft=.30, seed=3, sig=.15), 24, shape, 4


def fog(seed=3, tile=True):
    shape = (512, 60, 110); B = slab(seed, shape, 6, 26, 9, lump=.25, tile=tile)
    return vol.render(B, px=3, er=.45, soft=.75, seed=seed, sig=.045, value=True, gain=.95), 6, shape, 3


def cirrus(seed=2, w=1800, h=620):
    """ice cloud high up: brushed streaks, drawn flat"""
    W, V = vol.noise(); rs = np.random.RandomState(seed); y, x = np.mgrid[0:h, 0:w].astype(np.float32); a = np.zeros((h, w), np.float32)
    def s(X, Y, k): i, j = np.floor(X).astype(int), np.floor(Y).astype(int); u, v = X - i, Y - j; T = V[:, k, :]; g = lambda p, q: T[p & 127, q & 127]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v
    bend = 46 * s(x / 60, y / 60, 9); c = s(x / 95 + 3, (y + .23 * x + bend * 1.6) / 9, 20) * .6 + s(x / 60, (y + .23 * x + bend * 1.6) / 4.2, 50) * .4; m = s(x / 42 + rs.rand() * 80, y / 30, 70)
    a = np.clip((c - .36) * 3.0, 0, 1) * np.clip((m - .30) * 3.4, 0, 1); ex = np.minimum(x, w - x) / (w * .16); ey = np.minimum(y, h - y) / (h * .22); a *= np.clip(ex, 0, 1) * np.clip(ey, 0, 1) * .85
    im = np.zeros((h, w, 4), np.float32); im[..., 3] = a; im[..., :3] = a[..., None] * np.array([.985, .99, 1.0]); return im, 0, (w / 4, h / 4), 4


NAMES = {
    'cu1': lambda: cu(3, 190, 92, [(-.22, .62, .34), (.12, 1, .3), (.38, .42, .25)]), 'cu2': lambda: cu(14, 170, 62, [(-.1, 1, .4), (.3, .6, .3)]), 'cu3': lambda: cu(27, 130, 58, [(0, 1, .45)], n=16),
    'cu4': lambda: cu(41, 210, 74, [(-.3, .7, .25), (.02, .9, .28), (.33, .7, .25)], n=30), 'cu5': lambda: cu(58, 90, 40, [(.05, 1, .5)], n=12), 'cu6': lambda: cu(63, 200, 118, [(-.12, 1, .26), (.24, .66, .3)], n=30),
    'deck1': lambda: (vol.render(slab(2, (512, 84, 150), 14, 34, 7, lump=1.0, tile=True), px=4, er=.7, soft=.3, seed=2), 14, (512, 84, 150), 4),
    'deck2': lambda: (vol.render(slab(9, (512, 84, 150), 14, 30, 7, lump=1.0), px=4, er=.75, soft=.3, seed=9), 14, (512, 84, 150), 4),
    'deck3': lambda: (vol.render(slab(17, (330, 84, 150), 14, 32, 7, lump=1.0), px=4, er=.75, soft=.3, seed=17), 14, (330, 84, 150), 4),
    'st1': lambda: (vol.render(slab(5, (512, 64, 130), 12, 24, 6, lump=.18, tile=True), px=4, er=.35, soft=.7, seed=5, sig=.09, value=True), 12, (512, 64, 130), 4),
    'ns1': lambda: (vol.render(slab(6, (512, 130, 150), 14, 84, 8, lump=.35, tile=True), px=4, er=.55, soft=.5, seed=6, sig=.13), 14, (512, 130, 150), 4),
    'lens': lens, 'rotor': rotor, 'fog1': fog, 'fog2': lambda: fog(11), 'ci1': cirrus, 'ci2': lambda: cirrus(7),
}


def put(name, r):
    img, base, shape, px = r; os.makedirs(os.path.dirname(os.path.join(OUT, name)), exist_ok=True); vol.save(img, os.path.join(OUT, name + '.webp')); f = os.path.join(OUT, 'meta', name + '.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    json.dump({'w': shape[0] - 1, 'h': shape[1] - 1, 'base': base, 'px': px}, open(f, 'w')); return img


if __name__ == '__main__':
    q = os.environ.get('QUICK')
    if sys.argv[1] == 'cell':
        a, b = map(int, sys.argv[2].split(':')); n = int(os.environ.get('N', 90))
        for i in range(a, b, int(os.environ.get('STEP', 1))): t = time.time(); im = put(f'cell/{i:03d}', cell(3 * i / n)); print(i, round(time.time() - t, 1), flush=True)
    else:
        for n in sys.argv[1:] if sys.argv[1] != 'all' else NAMES:
            t = time.time(); im = put(n, NAMES[n]()); print(n, im.shape, round(time.time() - t, 1), flush=True)
