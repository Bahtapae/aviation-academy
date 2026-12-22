"""The land of the weather videos that is not flat: a mountain ridge worn down by rain (a droplet erosion model), saved as a
height map for the film kit (ridge), and the map of the training area seen from above (map).
  python3 relief.py ridge map
Heights are thousands of feet above sea level: airports 1,450 and 1,480 ft, Ridge Pass 4,100, the tops 5,800 (weather/ data.js)."""
import json, os, sys
import numpy as np
from numba import njit
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('WX_ART', os.path.abspath(os.path.join(HERE, '..', '..', 'art')))


def noise(h, w, cell, seed, octs=5, ridged=False):
    rs = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); amp, tot = 1., 0.
    for o in range(octs):
        c = cell / 2 ** o; gy, gx = int(h / c) + 3, int(w / c) + 3; g = rs.rand(gy, gx).astype(np.float32); y, x = np.arange(h) / c, np.arange(w) / c; iy, ix = y.astype(int), x.astype(int); fy, fx = y - iy, x - ix
        fy, fx = fy * fy * fy * (fy * (fy * 6 - 15) + 10), fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy[:, None]; a = g[iy][:, ix] * (1 - fx) + g[iy][:, ix + 1] * fx; b = g[iy + 1][:, ix] * (1 - fx) + g[iy + 1][:, ix + 1] * fx; n = a * (1 - fy) + b * fy
        out += amp * (1 - np.abs(2 * n - 1) if ridged else n); tot += amp; amp *= .5
    return out / tot


@njit(cache=True)
def erode(H, n, seed, inertia=.06, cap=5.0, dep=.25, ero=.35, evap=.015, g=5.0, life=46):
    np.random.seed(seed); h, w = H.shape
    for _ in range(n):
        x, y = np.random.rand() * (w - 3) + 1, np.random.rand() * (h - 3) + 1; dx = dy = 0.; v, wa, s = 1., 1., 0.
        for _ in range(life):
            i, j = int(x), int(y); u, q = x - i, y - j; a, b, c, d = H[j, i], H[j, i + 1], H[j + 1, i], H[j + 1, i + 1]; gx = (b - a) * (1 - q) + (d - c) * q; gy = (c - a) * (1 - u) + (d - b) * u; z = a * (1 - u) * (1 - q) + b * u * (1 - q) + c * (1 - u) * q + d * u * q
            dx = dx * inertia - gx * (1 - inertia); dy = dy * inertia - gy * (1 - inertia); l = (dx * dx + dy * dy) ** .5
            if l < 1e-9: break
            dx /= l; dy /= l; nx, ny = x + dx, y + dy
            if nx < 1 or ny < 1 or nx >= w - 2 or ny >= h - 2: break
            i2, j2 = int(nx), int(ny); u2, q2 = nx - i2, ny - j2; z2 = H[j2, i2] * (1 - u2) * (1 - q2) + H[j2, i2 + 1] * u2 * (1 - q2) + H[j2 + 1, i2] * (1 - u2) * q2 + H[j2 + 1, i2 + 1] * u2 * q2; dz = z2 - z; c0 = max(-dz, .0025) * v * wa * cap
            if s > c0 or dz > 0:
                k = min(dz, s) if dz > 0 else (s - c0) * dep; s -= k; H[j, i] += k * (1 - u) * (1 - q); H[j, i + 1] += k * u * (1 - q); H[j + 1, i] += k * (1 - u) * q; H[j + 1, i + 1] += k * u * q
            else:
                k = min((c0 - s) * ero, -dz); s += k; tot = 0.
                for jj in range(max(1, j - 2), min(h - 1, j + 4)):
                    for ii in range(max(1, i - 2), min(w - 1, i + 4)): tot += max(0., 2.6 - ((ii - x) ** 2 + (jj - y) ** 2) ** .5)
                for jj in range(max(1, j - 2), min(h - 1, j + 4)):
                    for ii in range(max(1, i - 2), min(w - 1, i + 4)): H[jj, ii] -= k * max(0., 2.6 - ((ii - x) ** 2 + (jj - y) ** 2) ** .5) / tot
            v = max(.05, v * v - dz * g) ** .5; wa *= 1 - evap; x, y = nx, ny


def blur(a, r):
    import cv2; return cv2.GaussianBlur(a, (0, 0), r)


def ridge():
    """west (Cedar Flats) on the left, east (Aviationary Field) on the right; the cut face at the front runs through Ridge Pass"""
    k = 44; x0, x1, z0, z1 = -11., 11., -15., 2.6; w, h = int((x1 - x0) * k), int((z1 - z0) * k); x = np.linspace(x0, x1, w)[None, :]; z = np.linspace(z0, z1, h)[:, None]
    crest = np.interp(z[:, 0], [-15, -11, -7.5, -4.5, -2.2, -.6, .9, 2.6], [5.1, 5.3, 5.0, 5.55, 5.8, 5.3, 4.35, 4.1])[:, None] - 1.45; cx = .35 * np.sin(z * .55 + .6) - .02 * (z + 2)
    n = noise(h, w, 3.0 * k, 3) - .5; r = noise(h, w, 1.7 * k, 8, 5, True) - .5; d = x - cx + n * 1.1; p = np.where(d < 0, np.exp(-(np.abs(d) / 1.75) ** 1.55), np.exp(-(np.abs(d) / 1.55) ** 1.5)); H = crest * p * (1 + .30 * r * np.clip(1.15 - p, 0, 1) + .12 * n) + .10 * r * p
    H = H.astype(np.float32) * k * .55; erode(H, 420000, 5); H /= k * .55; H = np.maximum(H, 0)
    # keep the pass and the high top at their charted heights
    j = h - 6; H *= (1 + (4.1 - 1.45 - H[j - 40:, :].max()) / H[j - 40:, :].max() * np.clip((z + .6) / 2.2, 0, 1)); m = H[:int((0 - z0) * k)].max(); H *= np.where(H > 0, 1 + ((5.8 - 1.45) / m - 1) * np.clip((-z - .2) / 1.2, 0, 1), 1)
    H = blur(H.astype(np.float32), .8); fr = H[-3].max(); H *= 1 + ((4.1 - 1.45) / fr - 1) * np.clip((z - .4) / 1.8, 0, 1); flat = np.clip((np.abs(x) - 4.6) / 2.0, 0, 1); H = H * (1 - flat) + .03 * flat * 0
    print('ridge: top', round(float(H.max()) + 1.45, 2), 'front cut top', round(float(H[-3].max()) + 1.45, 2)); H = H[::2, ::2].astype(np.float32); H.tofile(os.path.join(OUT, 'ridge.bin')); json.dump({'w': H.shape[1], 'h': H.shape[0], 'x0': x0, 'x1': x1, 'z0': z0, 'z1': z1}, open(os.path.join(OUT, 'ridge.json'), 'w')); return H


def area_map(S=20, box=(-62, 26, -20, 46)):
    """the training area from above: x km east, y km north; S pixels a km"""
    e0, e1, n0, n1 = box; w, h = int((e1 - e0) * S), int((n1 - n0) * S); e = np.linspace(e0, e1, w)[None, :]; nn = np.linspace(n1, n0, h)[:, None]
    nz = noise(h, w, 9 * S, 4) - .5; r = noise(h, w, 4.2 * S, 9, 5, True) - .5; cr = np.interp(nn[:, 0], [-20, -11, -9, -5, 0, 1.6, 3, 4.4, 6, 11, 15, 18.5, 46], [0, 0, 3.0, 3.95, 4.1, 3.5, 2.65, 3.5, 4.35, 4.1, 3.4, 0, 0])[:, None]
    d = e + 26 + 1.1 * np.sin(nn * .33) + nz * 5; p = np.exp(-(np.abs(d) / 4.3) ** 1.6); H = cr * p * (1 + .34 * r * np.clip(1.15 - p, 0, 1)) + .10 * r * p * (cr > 0)
    H = blur(H.astype(np.float32), S * .10) * S * .55; erode(H, 420000, 3); H = blur(np.maximum(H / (S * .55), 0), .9)
    sw = noise(h, w, 7 * S, 21) * .34 * (1 - np.clip(p * 1.6, 0, 1)); Z = (H * .72 + sw) * S * .52
    gy, gx = np.gradient(Z); L = np.array([-.62, -.62, .82]); L /= np.linalg.norm(L); nv = np.dstack([-gx, -gy, np.ones_like(Z)]); nv /= np.linalg.norm(nv, axis=2)[..., None]; sh = np.clip((nv * L).sum(2), 0, 1) / L[2]
    # fields: the nearest of a jittered grid of points
    rs = np.random.RandomState(6); c = 1.75 * S; gy_, gx_ = int(h / c) + 3, int(w / c) + 3; jx, jy, idn, hue = rs.rand(gy_, gx_), rs.rand(gy_, gx_), rs.rand(gy_, gx_), rs.rand(gy_, gx_); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); ci, cj = (X / c).astype(int) + 1, (Y / c).astype(int) + 1; d1 = np.full((h, w), 1e9, np.float32); d2 = d1.copy(); ia = np.zeros((h, w), int); ja = ia.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i, j = np.clip(ci + a, 0, gx_ - 1), np.clip(cj + b, 0, gy_ - 1); dd = np.hypot(X - (i - 1 + .12 + .76 * jx[j, i]) * c, Y - (j - 1 + .12 + .76 * jy[j, i]) * c); near = dd < d1; d2 = np.where(near, d1, np.minimum(d2, dd)); ia = np.where(near, i, ia); ja = np.where(near, j, ja); d1 = np.minimum(d1, dd)
    pal = np.array([[int(q[i:i + 2], 16) for i in (1, 3, 5)] for q in ['#A9CD74', '#94BE63', '#86B359', '#BDD67F', '#D2DA8B', '#EBD88C', '#F0CB7D', '#CFA878', '#9DC76B', '#B2D27A', '#9DC76B', '#94BE63']], np.float32)
    col = pal[(idn[ja, ia] * 11.99).astype(int)] * (.96 + .08 * hue[ja, ia])[..., None]; hedge = np.clip(1 - (d2 - d1) / (.13 * S), 0, 1)[..., None]; col = col * (1 - .34 * hedge) + np.array([92, 140, 74]) * .34 * hedge
    k = np.clip((H - .22) / .5, 0, 1)[..., None]; t = noise(h, w, 1.1 * S, 31)[..., None]; wood = np.array([116, 152, 98]) * (.86 + .3 * t); st = np.clip((1 - nv[..., 2:3] - .28) / .25 + np.clip((H[..., None] - 2.3) / 1.0, 0, 1) * .95, 0, 1); rock = np.array([196, 184, 160]) * (.9 + .22 * t); mt = wood * (1 - st) + rock * st; col = col * (1 - k) + mt * k
    def line(pts, wd, cl):
        nonlocal col
        dd = np.full((h, w), 1e9, np.float32); q = [((a - e0) * S, (n1 - b) * S) for a, b in pts]
        for (ax, ay), (bx, by) in zip(q, q[1:]): vx, vy = bx - ax, by - ay; u = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy), 0, 1); dd = np.minimum(dd, np.hypot(X - ax - vx * u, Y - ay - vy * u))
        m = np.clip(wd * S - dd + .5, 0, 1)[..., None]; col = col * (1 - m) + np.array(cl) * m
    wv = np.linspace(0, 1, 40); river = [(-10 + 27 * u + 1.4 * np.sin(u * 19), 46 - 49 * u + 1.1 * np.sin(u * 13 + 1)) for u in wv]; line(river, .22, (108, 170, 214))
    q = np.hypot((e - 11.5) / 6, (nn + 2.5) / 4.2) + (noise(h, w, 3 * S, 40) - .5) * .28; m = np.clip((1.05 - q) * 14, 0, 1)[..., None]; col = col * (1 - m) + np.array([232, 218, 170]) * m; m = np.clip((1.0 - q) * 18, 0, 1)[..., None]; col = col * (1 - m) + np.array([112, 176, 218]) * m; sh = np.where(m[..., 0] > .5, 1, sh)
    line([(-62, 8.7), (-50, 7.2), (-39, 5), (-31, 3.4), (-26, 3), (-20, 1.8), (-8, -1.6), (0, -2.6), (26, -9.6)], .11, (250, 247, 236))
    out = col * (.42 + .58 * np.clip(sh, 0, 1.35))[..., None]; gr = out.mean(2, keepdims=True); flat_ = 1 - k; out = out * (1 - .38 * flat_) + gr * .38 * flat_; out = out * (1 - .22 * flat_) + 255 * .22 * flat_; Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'map.webp'), quality=90, method=5); json.dump({'e0': e0, 'e1': e1, 'n0': n0, 'n1': n1, 'w': w, 'h': h}, open(os.path.join(OUT, 'map.json'), 'w')); print('map', w, h)


if __name__ == '__main__':
    for n in sys.argv[1:]: {'ridge': ridge, 'map': area_map}[n]()
