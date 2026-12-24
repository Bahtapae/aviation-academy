"""Heights for the Section 9 video land.

The lesson's own heights (walkaround/src/airspace/geo.js, exported by export_heights.mjs) stay the truth: the airports,
the summit (5,800 ft) and Ridge Pass (4,100 ft) keep their heights and places. The Ridge gets real valleys and spurs:
rain is run over it (stream-power erosion), then every part of the crest is scaled back to the lesson's crest height.
Output: height.npy (feet MSL, float32), 0.01 NM a cell, over X0..X1, Y0..Y1, row 0 = south.
"""
import sys, numpy as np, cv2
from numba import njit, prange

X0, X1, Y0, Y1, ST = -38.0, 12.0, -14.0, 27.0, 0.01
D2R = np.pi / 180


def ridge_x(y):
    return -14 + 0.9 * np.sin(y * 0.42 + 0.6)


@njit(cache=True)
def hash2(i, j, s):
    h = (i * 374761393 + j * 668265263 + s * 974711) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h ^= h >> 16
    return h / 4294967296.0


@njit(cache=True)
def gnoise(x, y, s):
    i = int(np.floor(x)); j = int(np.floor(y)); u = x - i; v = y - j
    fu = u * u * u * (u * (u * 6 - 15) + 10); fv = v * v * v * (v * (v * 6 - 15) + 10)
    def_g = np.zeros(4)
    k = 0
    for dj in range(2):
        for di in range(2):
            t = hash2(i + di, j + dj, s) * 6.283185307
            def_g[k] = np.cos(t) * (u - di) + np.sin(t) * (v - dj); k += 1
    a = def_g[0] + (def_g[1] - def_g[0]) * fu; b = def_g[2] + (def_g[3] - def_g[2]) * fu
    return (a + (b - a) * fv) * 1.45


@njit(cache=True)
def fbm(x, y, s, o):
    a = 0.5; v = 0.0; t = 0.0
    for k in range(o):
        v += a * gnoise(x, y, s + k * 17); t += a
        x, y = x * 1.9 - y * 0.75, x * 0.75 + y * 1.9; a *= 0.5
    return v / t


@njit(cache=True, parallel=True)
def noise_grid(x0, y0, st, nx, ny, f, s, o):
    out = np.empty((ny, nx), np.float32)
    for j in prange(ny):
        for i in range(nx):
            out[j, i] = fbm((x0 + i * st) * f, (y0 + j * st) * f, s, o)
    return out


@njit(cache=True)
def erode(h, up, fixed, cell, K, dt, it, talus):
    """Implicit stream-power erosion (Braun and Willett 2013) on a D8 grid, with a slope limit."""
    ny, nx = h.shape; n = nx * ny; H = h.ravel(); U = up.ravel(); F = fixed.ravel()
    off = np.array([1, -1, nx, -nx, nx + 1, nx - 1, -nx + 1, -nx - 1]); dist = np.array([1, 1, 1, 1, 1.41421, 1.41421, 1.41421, 1.41421]) * cell
    rec = np.empty(n, np.int64); rd = np.empty(n); A = np.empty(n)
    for q in range(it):
        order = np.argsort(H)
        for c in range(n):
            rec[c] = c; rd[c] = 1.0; A[c] = 1.0
            if F[c]: continue
            best = 0.0
            for k in range(8):
                m = c + off[k]; s = (H[c] - H[m]) / dist[k]
                if s > best: best = s; rec[c] = m; rd[c] = dist[k]
        for z in range(n - 1, -1, -1):
            c = order[z]
            if rec[c] != c: A[rec[c]] += A[c]
        for z in range(n):
            c = order[z]
            if F[c]: continue
            r = rec[c]; H[c] += U[c] * dt
            if r == c: continue
            f = K * dt * (A[c] ** 0.45) / rd[c]
            H[c] = (H[c] + f * H[r]) / (1 + f)
            top = H[r] + talus * rd[c]
            if H[c] > top: H[c] = top
    return h


def main(near, out):
    nx0 = 1251; ny0 = 1026; H0 = np.fromfile(near, np.float32).reshape(ny0, nx0)
    nx = int(round((X1 - X0) / ST)); ny = int(round((Y1 - Y0) / ST))
    # cell centres of the output on the 0.04 NM grid
    gx = ((np.arange(nx) + .5) * ST / .04).astype(np.float32); gy = ((np.arange(ny) + .5) * ST / .04).astype(np.float32)
    H = cv2.remap(H0, np.tile(gx, (ny, 1)), np.tile(gy[:, None], (1, nx)), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # ---- the Ridge
    rx0, rx1, ry0, ry1, c = -21.0, -7.0, -11.0, 14.5, 0.02
    n, m = int(round((rx1 - rx0) / c)), int(round((ry1 - ry0) / c))
    xs = rx0 + (np.arange(n) + .5) * c; ys = ry0 + (np.arange(m) + .5) * c; X, Y = np.meshgrid(xs, ys)
    old = cv2.remap(H0, ((X - X0) / .04).astype(np.float32), ((Y - Y0) / .04).astype(np.float32), cv2.INTER_LINEAR).astype(np.float64)
    d = np.abs(X - ridge_x(Y)); sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    base = 1500 + 330 * sm(-9, -20, X) + 120 * noise_grid(rx0, ry0, c, n, m, .35, 5, 4)          # the plain under it
    lo = cv2.GaussianBlur(np.minimum(old, base + 260), (0, 0), 25)                                 # the lesson's plain next to it
    ends = sm(-8.4, -4.4, Y) * sm(11.4, 7.4, Y)
    crest = np.array([old[j, max(0, int((ridge_x(y) - 1.2 - rx0) / c)): int((ridge_x(y) + 1.2 - rx0) / c)].max() for j, y in enumerate(ys)])
    crest = cv2.GaussianBlur(crest.reshape(-1, 1), (1, 1), 1, sigmaY=6).ravel(); cr = crest[:, None]
    # rain: first on a coarse grid (the main valleys), then finer, with a little creep that rounds the slopes
    h = None
    for cc, its, creep in ((.08, 80, .5), (.04, 40, .36), (.02, 26, .33)):
        q = int(round(cc / c)); nn, mm = n // q, m // q; Xc, Yc = np.meshgrid(rx0 + (np.arange(nn) + .5) * cc, ry0 + (np.arange(mm) + .5) * cc)
        wx = .55 * noise_grid(rx0, ry0, cc, nn, mm, .5, 31, 3) + .16 * noise_grid(rx0, ry0, cc, nn, mm, 1.7, 33, 3); dw = np.abs(Xc + wx * 1.6 - ridge_x(Yc))
        s_ = lambda A: cv2.resize(A.astype(np.float32), (nn, mm), interpolation=cv2.INTER_AREA).astype(np.float64)
        env = np.exp(-(dw / 1.75) ** 1.35) * s_(ends); up = env * np.maximum(0, s_(np.broadcast_to(cr, lo.shape)) - s_(lo)) / 45 + 2.2 * s_(ends) * np.exp(-(dw / 4.0) ** 2)
        up *= 1 + .9 * noise_grid(rx0, ry0, cc, nn, mm, .62, 21, 2) + .5 * noise_grid(rx0, ry0, cc, nn, mm, 2.1, 23, 3); up = np.maximum(up, 0)
        L0 = s_(lo); h = L0 + env * 300 + 60 * noise_grid(rx0, ry0, cc, nn, mm, 1.3, 9, 4) if h is None else cv2.resize(h.astype(np.float32), (nn, mm), interpolation=cv2.INTER_CUBIC).astype(np.float64) + (60 if cc == .04 else 34) * env ** .4 * noise_grid(rx0, ry0, cc, nn, mm, 3.2 if cc == .04 else 7.5, 41, 4)
        fixed = np.zeros(h.shape, np.bool_); fixed[:2] = fixed[-2:] = True; fixed[:, :2] = fixed[:, -2:] = True; h[fixed] = L0[fixed]
        for k_ in range(its): h = erode(h.copy(), up, fixed, 1.0, .11 * cc / .08, 1.0 * (1 if cc == .08 else .35), 1, 900.); h = cv2.GaussianBlur(h, (0, 0), creep)
    rel = h - lo
    # back to the lesson's crest: the highest point of every row, smoothed, becomes the lesson's crest height
    top = np.array([rel[j, int((ridge_x(y) - 1.6 - rx0) / c): int((ridge_x(y) + 1.6 - rx0) / c)].max() for j, y in enumerate(ys)])
    want = np.maximum(0, crest - np.array([lo[j, int((ridge_x(y) - rx0) / c)] for j, y in enumerate(ys)]))
    k = cv2.GaussianBlur((want / np.maximum(top, 60)).reshape(-1, 1), (1, 1), 1, sigmaY=14)
    rel = np.maximum(rel * np.clip(k, .1, 3), 0)
    rel = rel ** 2 / (rel + 70) + 26 * noise_grid(rx0, ry0, c, n, m, 1.1, 51, 5) + 10 * noise_grid(rx0, ry0, c, n, m, 6.0, 53, 4) * np.clip(rel / 500, .15, 1)   # the foot of the slope runs out softly
    new = lo + rel * np.clip(1 + 70 / np.maximum(rel, 700), 1, 1.1)
    # the summit is the highest point of the Ridge: 5,800 ft
    over = new > 5650; new[over] = 5650 + (new[over] - 5650) * 150 / max(1., new.max() - 5650)
    w = (sm(7.0, 5.0, d) * sm(-10.6, -8.6, Y) * sm(14.2, 12.0, Y)).astype(np.float64)
    mix = new * w + old * (1 - w)
    # onto the big grid
    i0 = int(round((rx0 - X0) / ST)); j0 = int(round((ry0 - Y0) / ST)); big = cv2.resize(mix.astype(np.float32), (n * 2, m * 2), interpolation=cv2.INTER_CUBIC); ww = cv2.resize(w.astype(np.float32), (n * 2, m * 2))
    H[j0:j0 + m * 2, i0:i0 + n * 2] = H[j0:j0 + m * 2, i0:i0 + n * 2] * (1 - ww) + big * ww
    np.save(out, H.astype(np.float32))
    at = lambda x, y: float(H[int((y - Y0) / ST), int((x - X0) / ST)])
    ry = H[j0:j0 + m * 2, i0:i0 + n * 2]; q = np.unravel_index(ry.argmax(), ry.shape)
    print('summit', round(float(ry.max())), 'at', round(rx0 + q[1] * ST, 2), round(ry0 + q[0] * ST, 2))
    L = [at(-27 * t, 2.8 * t) for t in np.linspace(0, 1, 900)]; print('highest on the course line', round(max(L)), 'KXYZ', round(at(0, 0)), 'KXYW', round(at(-27, 2.8)))
    print('pass (lowest crest row)', min((round(max(at(x, y) for x in np.arange(ridge_x(y) - 1.6, ridge_x(y) + 1.6, .02))), round(float(y), 2)) for y in np.arange(0, 4, .05)))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
