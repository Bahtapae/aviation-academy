"""A small volume renderer for the weather videos' clouds: density on a grid (spheres, slabs, any function), eroded by
tileable noise, lit by the sun through the cloud itself plus sky and ground light, drawn along z to an RGBA picture.
Everything is in grid cells; a picture has `px` pixels a cell. Pure numpy + numba, no GPU."""
import math, os
import numpy as np
from numba import njit, prange

CACHE = os.environ.get('WX_ART_CACHE', os.path.expanduser('~/vid/art'))
N = 128


@njit(parallel=True, fastmath=True, cache=True)
def _worley(n, cells, seed):
    np.random.seed(seed); pts = np.random.rand(cells, cells, cells, 3).astype(np.float32); out = np.empty((n, n, n), np.float32)
    k = cells / n
    for i in prange(n):
        for j in range(n):
            for l in range(n):
                x, y, z = i * k, j * k, l * k; ci, cj, cl = int(x), int(y), int(z); best = 9.0
                for a in range(-1, 2):
                    for b in range(-1, 2):
                        for c in range(-1, 2):
                            p = pts[(ci + a) % cells, (cj + b) % cells, (cl + c) % cells]
                            dx, dy, dz = ci + a + p[0] - x, cj + b + p[1] - y, cl + c + p[2] - z
                            d = dx * dx + dy * dy + dz * dz
                            if d < best: best = d
                out[i, j, l] = min(1.0, math.sqrt(best))
    return out


@njit(parallel=True, fastmath=True, cache=True)
def _value(n, cells, seed):
    np.random.seed(seed); g = np.random.rand(cells, cells, cells).astype(np.float32); out = np.empty((n, n, n), np.float32); k = cells / n
    for i in prange(n):
        for j in range(n):
            for l in range(n):
                x, y, z = i * k, j * k, l * k; a, b, c = int(x), int(y), int(z); u, v, w = x - a, y - b, z - c
                u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10)
                a1, b1, c1 = (a + 1) % cells, (b + 1) % cells, (c + 1) % cells
                x00 = g[a, b, c] * (1 - u) + g[a1, b, c] * u; x10 = g[a, b1, c] * (1 - u) + g[a1, b1, c] * u
                x01 = g[a, b, c1] * (1 - u) + g[a1, b, c1] * u; x11 = g[a, b1, c1] * (1 - u) + g[a1, b1, c1] * u
                y0 = x00 * (1 - v) + x10 * v; y1 = x01 * (1 - v) + x11 * v; out[i, j, l] = y0 * (1 - w) + y1 * w
    return out


_noise = None
def noise():
    """two tileable 128^3 textures: [0] billows (inverted cells, three sizes), [1] soft fractal value noise"""
    global _noise
    if _noise is None:
        os.makedirs(CACHE, exist_ok=True); f = os.path.join(CACHE, 'noise1.npy')
        if not os.path.exists(f):
            w = 0.60 * _worley(N, 6, 1) + 0.27 * _worley(N, 12, 2) + 0.13 * _worley(N, 26, 3); w = (w - w.min()) / (w.max() - w.min())
            v = sum(a * _value(N, c, s) for a, c, s in ((.5, 5, 4), (.27, 10, 5), (.15, 20, 6), (.08, 40, 7))); v = (v - v.min()) / (v.max() - v.min())
            np.save(f, np.stack([w, v]).astype(np.float32))
        _noise = np.load(f)
    return _noise


@njit(fastmath=True, inline='always')
def _tri(g, x, y, z):
    nx, ny, nz = g.shape
    if x < 0 or y < 0 or z < 0 or x >= nx - 1 or y >= ny - 1 or z >= nz - 1: return 0.0
    i, j, k = int(x), int(y), int(z); u, v, w = x - i, y - j, z - k
    return ((g[i, j, k] * (1 - u) + g[i + 1, j, k] * u) * (1 - v) + (g[i, j + 1, k] * (1 - u) + g[i + 1, j + 1, k] * u) * v) * (1 - w) + \
           ((g[i, j, k + 1] * (1 - u) + g[i + 1, j, k + 1] * u) * (1 - v) + (g[i, j + 1, k + 1] * (1 - u) + g[i + 1, j + 1, k + 1] * u) * v) * w


@njit(fastmath=True, inline='always')
def _trip(g, x, y, z):   # periodic
    n = g.shape[0]; m = n - 1
    fx, fy, fz = math.floor(x), math.floor(y), math.floor(z); u, v, w = x - fx, y - fy, z - fz
    i, j, k = int(fx) & m, int(fy) & m, int(fz) & m; i1, j1, k1 = (i + 1) & m, (j + 1) & m, (k + 1) & m
    return ((g[i, j, k] * (1 - u) + g[i1, j, k] * u) * (1 - v) + (g[i, j1, k] * (1 - u) + g[i1, j1, k] * u) * v) * (1 - w) + \
           ((g[i, j, k1] * (1 - u) + g[i1, j, k1] * u) * (1 - v) + (g[i, j1, k1] * (1 - u) + g[i1, j1, k1] * u) * v) * w


@njit(fastmath=True, inline='always')
def _dens(b, x, y, z, W, V, er, f1, f2, soft, ox, oy, oz):
    """base field b (0 at the edge, about 1 inside) minus noise"""
    if b <= 0.0: return 0.0
    n = 0.62 * _trip(W, x * f1 + ox, y * f1 + oy, z * f1 + oz) + 0.38 * _trip(W, x * f2 + oy, y * f2 + oz, z * f2 + ox)
    if V is not None: n = 0.55 * n + 0.45 * _trip(V, x * f1 * 1.3 + oz, y * f1 * 1.3 + ox, z * f1 * 1.3 + oy)
    d = (b - er * n) / soft
    return 0.0 if d <= 0 else (1.0 if d >= 1 else d * d * (3 - 2 * d))


@njit(parallel=True, fastmath=True, cache=True)
def _grid_density(B, W, V, er, f1, f2, soft, o):
    nx, ny, nz = B.shape; D = np.zeros_like(B)
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz): D[i, j, k] = _dens(B[i, j, k], i, j, k, W, V, er, f1, f2, soft, o[0], o[1], o[2])
    return D


@njit(parallel=True, fastmath=True, cache=True)
def _sun(D, L, step, far):
    """optical depth toward the sun from every cell (density cells crossed)"""
    nx, ny, nz = D.shape; O = np.zeros_like(D)
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                s = 0.0; t = 0.7; st = step
                while t < far:
                    x, y, z = i + L[0] * t, j + L[1] * t, k + L[2] * t
                    if y >= ny - 1 or x < 0 or x >= nx - 1 or z < 0 or z >= nz - 1: break
                    s += _tri(D, x, y, z) * st; t += st; st *= 1.12
                    if s > 220: break
                O[i, j, k] = s
    return O


@njit(parallel=True, fastmath=True, cache=True)
def _draw(B, O, A, W, V, er, f1, f2, soft, o, px, sig, dz, g, gain, sunc, skyc, gndc, extra):
    nx, ny, nz = B.shape; w, h = int((nx - 1) * px), int((ny - 1) * px); img = np.zeros((h, w, 4), np.float32)
    # cos of the angle between the view ray and the sun ray is folded into three phase values (one per scatter octave)
    for r in prange(h):
        y = (h - 1 - r + 0.5) / px
        for c in range(w):
            x = (c + 0.5) / px; T = 1.0; R = G = Bl = 0.0; z = nz - 1.01
            while z > 0:
                b = _tri(B, x, y, z)
                if b <= 0.0: z -= 1.0; continue
                d = _dens(b, x, y, z, W, V, er, f1, f2, soft, o[0], o[1], o[2]) * (extra if extra > 0 else 1.0)
                if d > 0.002:
                    od = _tri(O, x, y, z) * sig; a = _tri(A, x, y, z)
                    # three scattering octaves: deep light gets softer and reaches further
                    li = g[0] * math.exp(-od) + g[1] * math.exp(-od * 0.32) + g[2] * math.exp(-od * 0.085)
                    # the dark 'powder' look of thin edges facing the light, kept slight
                    li *= gain
                    up = min(1.0, max(0.0, y / ny)); e = 1 - math.exp(-d * sig * dz); k = T * e
                    R += k * (li * sunc[0] + a * (skyc[0] * (0.45 + 0.55 * up) + gndc[0] * (1 - up)))
                    G += k * (li * sunc[1] + a * (skyc[1] * (0.45 + 0.55 * up) + gndc[1] * (1 - up)))
                    Bl += k * (li * sunc[2] + a * (skyc[2] * (0.45 + 0.55 * up) + gndc[2] * (1 - up)))
                    T *= 1 - e
                    if T < 0.004: break
                z -= dz
            img[r, c, 0] = R; img[r, c, 1] = G; img[r, c, 2] = Bl; img[r, c, 3] = 1 - T
    return img


@njit(parallel=True, fastmath=True, cache=True)
def _spheres(nx, ny, nz, S, skin=9.0):
    """the highest of (1 - distance / radius) over all spheres: S rows x, y, z, r, squash (vertical)"""
    B = np.zeros((nx, ny, nz), np.float32)
    for i in prange(nx):
        for q in range(S.shape[0]):
            x, y, z, r, sq = S[q]
            if r <= 0: continue
            dx = (i - x) / r
            if dx < -1 or dx > 1: continue
            j0, j1 = max(0, int(y - r * sq)), min(ny - 1, int(y + r * sq) + 1); k0, k1 = max(0, int(z - r)), min(nz - 1, int(z + r) + 1)
            for j in range(j0, j1 + 1):
                dy = (j - y) / (r * sq); a = dx * dx + dy * dy
                if a >= 1: continue
                for k in range(k0, k1 + 1):
                    dz = (k - z) / r; d = a + dz * dz
                    if d < 1:
                        v = 1 - math.sqrt(d)
                        # small spheres count as much as big ones near their own skin
                        v = min(1.0, v * r / skin)
                        if v > B[i, j, k]: B[i, j, k] = v
    return B


@njit(parallel=True, fastmath=True, cache=True)
def _warp(B, V, amp, f, o):
    nx, ny, nz = B.shape; R = np.zeros_like(B)
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                x, y, z = i * f, j * f, k * f
                a = _trip(V, x + o[0], y + o[1], z + o[2]) - 0.5; b = _trip(V, x + o[1] + 31, y + o[2] + 7, z + o[0] + 57) - 0.5; c = _trip(V, x + o[2] + 77, y + o[0] + 91, z + o[1] + 13) - 0.5
                R[i, j, k] = _tri(B, i + a * amp, j + b * amp * 0.8, k + c * amp)
    return R


def warp(B, amp=14, f=1.6, seed=0):
    rs = np.random.RandomState(seed + 99); return _warp(np.ascontiguousarray(B.astype(np.float32)), noise()[1], amp, f, (rs.rand(3) * N).astype(np.float32))


def box_blur(a, r):
    from scipy.ndimage import uniform_filter
    return uniform_filter(uniform_filter(a, r, mode='constant'), r, mode='constant')


SUN = np.array([-0.50, 0.68, 0.54]); SUN /= np.linalg.norm(SUN)


def render(B, px=4, sig=0.22, er=0.55, f1=1.35, f2=3.7, soft=0.22, seed=0, sun=SUN, dz=0.55, value=False, g=(0.62, 0.34, 0.30), gain=1.0,
           sunc=(1.04, 1.0, 0.94), skyc=(0.40, 0.47, 0.58), gndc=(0.20, 0.21, 0.20), amb=1.0, extra=0.0, far=240, step=1.6):
    """base field -> float RGBA (premultiplied, display light) of the volume seen along -z"""
    W, V = noise(); V2 = V if value else None; rs = np.random.RandomState(seed); o = (rs.rand(3) * N).astype(np.float32)
    B = np.ascontiguousarray(B.astype(np.float32)); D = _grid_density(B, W, V2, er, f1, f2, soft, o)
    if extra > 0: D *= extra
    O = _sun(D, sun.astype(np.float32), step, far)
    # ambient: how open the neighbourhood is
    occ = box_blur(D, 9) * 0.5 + box_blur(D, 25) * 0.5; A = (amb * np.clip(1.08 - 0.85 * occ, 0.18, 1)).astype(np.float32)
    return _draw(B, O, A, W, V2, er, f1, f2, soft, o, px, sig, dz, np.array(g, np.float32), gain, np.array(sunc, np.float32), np.array(skyc, np.float32), np.array(gndc, np.float32), extra)


def tone(img):
    """soft shoulder so the sunlit tops stay just under white; stays premultiplied"""
    a = img[..., 3:4]; c = img[..., :3] / np.maximum(a, 1e-4); c = np.where(c < 0.8, c, 0.8 + 0.2 * (1 - np.exp(-(c - 0.8) / 0.2)))
    return np.concatenate([np.clip(c, 0, 1), a], -1)


def save(img, f, quality=92):
    from PIL import Image
    im = Image.fromarray((np.clip(tone(img), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA'); im.save(f, quality=quality, method=4) if f.endswith('.webp') else im.save(f)
    return im


def over(img, sky=(0.42, 0.66, 0.90), sky2=(0.80, 0.90, 0.97)):
    """a quick look on a blue sky"""
    from PIL import Image
    t = tone(img); h = t.shape[0]; k = np.linspace(0, 1, h)[:, None, None]; bg = np.array(sky) * (1 - k) + np.array(sky2) * k; a = t[..., 3:4]
    return Image.fromarray((np.clip(t[..., :3] * a + bg * (1 - a), 0, 1) * 255).astype(np.uint8))
