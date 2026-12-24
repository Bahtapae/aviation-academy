"""Paints the land of the Section 9 videos as pictures seen from straight above, with the light and the shadows in them.

    python3 land_paint.py <height.npy> <mid.f32> <out dir> [tile names ...]     (no names: everything)

Out: t_<i>_<j>.jpg (8 NM square, 4096 px: 12 ft a pixel), mid.jpg (the same land, smaller), far.jpg (out to the horizon),
trees.bin and houses.bin (what stands on the land, for 3D models near the camera). All of it is computed; no photographs.
The places come from the lesson's region.json, so the pictures agree with the chart.
"""
import sys, os, json, numpy as np, cv2
from numba import njit, prange
from land_height import hash2, fbm, gnoise, X0 as HX0, Y0 as HY0, ST as HST

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../../../..')
R = json.load(open(ROOT + '/walkaround/src/airspace/region.json')); L = R['land']
N, S = 8.0, 512                                   # tile side (NM), pixels a NM
TX0, TY0, NTX, NTY = -36.0, -14.0, 6, 5           # tiles cover x -36..12, y -14..26
SM = 0.868976                                     # one statute mile in NM: the section grid
SUN_AZ, SUN_EL, VEX = np.radians(125), np.radians(44), 2.0
SUN = np.array([np.sin(SUN_AZ) * np.cos(SUN_EL), np.cos(SUN_AZ) * np.cos(SUN_EL), np.sin(SUN_EL)])

# ---------------------------------------------------------------- colours (sRGB)
WET = np.array([[84, 116, 54], [100, 132, 62], [70, 118, 58], [198, 176, 108], [176, 158, 104], [134, 112, 84], [126, 140, 84], [146, 156, 92], [78, 108, 52], [112, 142, 70]], np.float64)
DRY = np.array([[196, 178, 130], [180, 160, 114], [154, 130, 98], [164, 154, 110], [172, 164, 118], [142, 122, 94], [186, 170, 118], [150, 150, 100], [202, 186, 140], [166, 146, 108]], np.float64)
PIV = np.array([[72, 116, 54], [94, 134, 62], [60, 104, 50], [112, 146, 68], [182, 164, 106], [146, 158, 84]], np.float64)


@njit(cache=True)
def sstep(a, b, v):
    t = (v - a) / (b - a)
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return t * t * (3 - 2 * t)


@njit(cache=True)
def samp(H, x, y, x0, y0, st):
    ny, nx = H.shape; fx = (x - x0) / st - .5; fy = (y - y0) / st - .5
    fx = min(max(fx, 0.0), nx - 1.001); fy = min(max(fy, 0.0), ny - 1.001); i = int(fx); j = int(fy); u = fx - i; v = fy - j
    return (H[j, i] * (1 - u) + H[j, i + 1] * u) * (1 - v) + (H[j + 1, i] * (1 - u) + H[j + 1, i + 1] * u) * v


@njit(cache=True)
def dryness(x, y):
    return sstep(-9.0, -17.0, x + 2.2 * gnoise(x / 6.0, y / 6.0, 301))


@njit(cache=True)
def wild(x, y, REL, hx, hy, hs):
    """0 on farmland, 1 where the land is too steep or too close to water for fields."""
    return samp(REL, x, y, hx, hy, hs)


@njit(cache=True)
def forest(x, y, h, slope, aspect_n, wet, rock, dry):
    """how many trees stand here, 0..1"""
    n = gnoise(x / .35, y / .35, 401) * .5 + gnoise(x / 1.6, y / 1.6, 402) * .7
    f = sstep(1900, 2700, h) * sstep(5500, 4700, h + 260 * n) * (.52 + .34 * aspect_n + .45 * n + .5 * wet) * (1 - rock)
    return min(max(f - .18 * dry, 0.0), 1.0)


@njit(cache=True, parallel=True)
def ground(x0, y1, s, w, h, H, REL, RIV, FLOW, hx, hy, hs, WETC, DRYC, PIVC, ss):
    """the bare ground: fields, roads of the section grid, grass, rock. ss x ss samples a pixel."""
    out = np.empty((h, w, 3), np.float32); SMI = 0.868976
    for r in prange(h):
        for c in range(w):
            R0 = G0 = B0 = 0.0
            for sj in range(ss):
                for si in range(ss):
                    x = x0 + (c + (si + .5) / ss) / s; y = y1 - (r + (sj + .5) / ss) / s; px = 1.0 / s
                    dry = dryness(x, y); he = samp(H, x, y, hx, hy, hs)
                    n1 = gnoise(x / .9, y / .9, 11); n2 = gnoise(x / .06, y / .06, 12); n3 = gnoise(x / .018, y / .018, 13)
                    # ---- the field this point lies in
                    u = x / SMI + 400.31; v = y / SMI + 400.47; i = int(u); j = int(v); fu = u - i; fv = v - j
                    k0 = hash2(i, j, 51); a0 = 0.0; a1 = 1.0; b0 = 0.0; b1 = 1.0; fid = 0
                    if k0 < .72 or dry > .5:
                        a0 = .5 if fu >= .5 else 0.0; a1 = a0 + .5; b0 = .5 if fv >= .5 else 0.0; b1 = b0 + .5; fid = (1 if fu >= .5 else 0) + (2 if fv >= .5 else 0)
                        k1 = hash2(i * 4 + fid, j, 52)
                        if k1 < .34:
                            m = (a0 + a1) / 2
                            if fu >= m: a0 = m; fid += 4
                            else: a1 = m
                        elif k1 < .62:
                            m = (b0 + b1) / 2
                            if fv >= m: b0 = m; fid += 8
                            else: b1 = m
                    elif k0 < .86:
                        if fu >= .5: a0 = .5; fid = 1
                        else: a1 = .5
                    else:
                        q = int(fv * 8); b0 = q / 8; b1 = b0 + .125; fid = q
                    cu = (i + (a0 + a1) / 2 - 400.31) * SMI; cv = (j + (b0 + b1) / 2 - 400.47) * SMI
                    wl = max(wild(cu, cv, REL, hx, hy, hs), wild(x, y, REL, hx, hy, hs) - .25); ft = hash2(i * 16 + fid, j, 53); ft2 = hash2(i * 16 + fid, j, 54)
                    ed = min(min(fu - a0, a1 - fu), min(fv - b0, b1 - fv)) * SMI
                    farm = wl < .42 and ft2 > .05 + .22 * dry
                    # ---- grass, scrub
                    gr = 134 + 38 * dry + 13 * n1 + 9 * n2 + 6 * n3; gg = 142 + 14 * dry + 11 * n1 + 8 * n2 + 6 * n3; gb = 86 + 20 * dry + 8 * n1 + 6 * n2 + 4 * n3
                    R1 = gr; G1 = gg; B1 = gb
                    if farm:
                        d2 = dry + .5 * (hash2(i, j, 55) - .5)
                        pivot = d2 > .42 and ft2 > .42 and (b1 - b0) > .4 and (a1 - a0) > .4
                        if pivot:
                            ru = (fu - (a0 + a1) / 2) * SMI; rv = (fv - (b0 + b1) / 2) * SMI; rr = np.sqrt(ru * ru + rv * rv); RR = .25 * SMI - .012
                            if rr < RR:
                                p = int(ft * 6) % 6; an = np.arctan2(rv, ru) / 6.2831853 + .5
                                if hash2(i, j * 4 + fid, 57) < .3 and ((an + ft2) % 1.0) < .25 + .3 * ft: p = (p + 3) % 6
                                R1, G1, B1 = PIVC[p]; q = np.sin(rr * 6.2831853 / .0215 ) * 3.2 + 5 * n1 + 5 * n2 + 3 * n3; R1 += q; G1 += q; B1 += q * .7
                                if rr > RR - .006: R1 = R1 * .75 + 30; G1 = G1 * .8 + 26; B1 = B1 * .75 + 18
                                if abs(((an - ft) * 6.2831853)) * rr < .004 and rr > .01: R1 = 214; G1 = 216; B1 = 208
                            else:
                                R1 = 176 + 9 * n1 + 9 * n2; G1 = 160 + 9 * n1 + 8 * n2; B1 = 114 + 7 * n1 + 6 * n2
                        else:
                            t = int(ft * 10) % 10
                            if d2 > .5: R1, G1, B1 = DRYC[t]
                            else: R1, G1, B1 = WETC[t]
                            along = u if ft2 * 7 % 1.0 < .5 else v
                            row = np.sin(along * SMI * 6.2831853 / (.0135 if t % 2 else .0195)); sw = np.sin(along * SMI * 6.2831853 / .062 + 2 * ft)
                            q = 3.4 * row + 2.0 * sw + 8 * n1 + 6 * gnoise(x / .16, y / .16, 14) + 4 * n2 + 3 * n3
                            lowl = samp(FLOW, x, y, hx, hy, hs)
                            R1 += q - 26 * lowl; G1 += q - 6 * lowl; B1 += q * .7 - 20 * lowl
                            if ed < .008: k = .55; R1 = R1 * (1 - k) + (118 + 34 * dry) * k; G1 = G1 * (1 - k) + (124 + 20 * dry) * k; B1 = B1 * (1 - k) + (74 + 24 * dry) * k
                    # ---- the hills: grass, bushes, bare rock
                    dx = .012; hxp = samp(H, x + dx, y, hx, hy, hs) - samp(H, x - dx, y, hx, hy, hs); hyp = samp(H, x, y + dx, hx, hy, hs) - samp(H, x, y - dx, hx, hy, hs)
                    sl = np.sqrt(hxp * hxp + hyp * hyp) / (2 * dx * 6076.12)
                    w2 = samp(REL, x, y, hx, hy, hs)
                    if w2 > .3:
                        k = sstep(.3, .75, w2); rk = sstep(.40, .74, sl + .13 * gnoise(x / .1, y / .1, 21) + .10 * n2) * sstep(2050, 3000, he + 260 * n1); rk = max(rk, sstep(5050, 5650, he + 330 * gnoise(x / .3, y / .3, 22)) * .92)
                        up = sstep(2100, 4600, he); fr = forest(x, y, he, sl, sstep(-.35, .35, hyp / (abs(hxp) + abs(hyp) + 1e-3) * -1 * -1), samp(FLOW, x, y, hx, hy, hs), rk, sstep(-13.2, -15.2, x))
                        a = 142 + 22 * dry - 26 * up + 12 * n1 + 12 * n2 + 7 * n3; b = 138 + 8 * dry - 14 * up + 10 * n1 + 10 * n2 + 7 * n3; d = 88 + 14 * dry - 14 * up + 8 * n1 + 8 * n2 + 5 * n3
                        a = a * (1 - .45 * fr) + 66 * .45 * fr; b = b * (1 - .45 * fr) + 84 * .45 * fr; d = d * (1 - .45 * fr) + 48 * .45 * fr
                        st = np.sin(he / 92.0 + 3.0 * gnoise(x / .8, y / .8, 23) + n2) * 9 + np.sin(he / 37.0 + 5 * n1) * 5; ro = 150 + st + 13 * n2 + 13 * n3; a = a * (1 - rk) + ro * rk; b = b * (1 - rk) + (ro * .925 - 2) * rk; d = d * (1 - rk) + (ro * .82 - 5) * rk
                        R1 = R1 * (1 - k) + a * k; G1 = G1 * (1 - k) + b * k; B1 = B1 * (1 - k) + d * k
                    rv = samp(RIV, x, y, hx, hy, hs)
                    if rv > .02: k = rv * .75; R1 = R1 * (1 - k) + (96 + 8 * n2) * k; G1 = G1 * (1 - k) + (122 + 9 * n2) * k; B1 = B1 * (1 - k) + (64 + 5 * n2) * k
                    # ---- dirt roads on the section lines
                    if wl < .5 and rv < .35:
                        g1 = min(fu, 1 - fu) * SMI; g2 = min(fv, 1 - fv) * SMI; ii = i + (1 if fu > .5 else 0); jj = j + (1 if fv > .5 else 0)
                        o1 = hash2(ii, j, 61) < .80; o2 = hash2(i, jj, 62) < .84; wd = max(.0021, .55 * px)
                        k = 0.0
                        if o1: k = max(k, sstep(wd * 1.9, wd * .7, g1))
                        if o2: k = max(k, sstep(wd * 1.9, wd * .7, g2))
                        if k > 0: k *= min(1.0, .0042 / (2 * wd)) * .92; R1 = R1 * (1 - k) + 204 * k; G1 = G1 * (1 - k) + 190 * k; B1 = B1 * (1 - k) + 158 * k
                    R0 += R1; G0 += G1; B0 += B1
            q = 1.0 / (ss * ss); out[r, c, 0] = R0 * q; out[r, c, 1] = G0 * q; out[r, c, 2] = B0 * q
    return out


@njit(cache=True, parallel=True)
def sunlight(H, cell, sx, sy, sz, vex):
    """light 0..1 on the ground (own slope and the shadow of the hills), and how open the sky is"""
    ny, nx = H.shape; out = np.empty((ny, nx, 2), np.float32); hd = np.sqrt(sx * sx + sy * sy); ux = sx / hd; uy = sy / hd; tan = sz / hd
    for j in prange(ny):
        for i in range(nx):
            i0 = max(i - 1, 0); i1 = min(i + 1, nx - 1); j0 = max(j - 1, 0); j1 = min(j + 1, ny - 1)
            gx = (H[j, i1] - H[j, i0]) / ((i1 - i0) * cell) * vex; gy = (H[j1, i] - H[j0, i]) / ((j1 - j0) * cell) * vex; q = 1 / np.sqrt(gx * gx + gy * gy + 1)
            li = max(0.0, (-gx * sx - gy * sy + sz) * q); sh = 1.0; h0 = H[j, i]
            t = 2.0
            while t < 420:
                a = i + ux * t; b = j + uy * t
                if a < 1 or b < 1 or a > nx - 2 or b > ny - 2: break
                dh = (H[int(b), int(a)] - h0) * vex - t * cell * tan
                sh = min(sh, 1 - min(1.0, max(0.0, dh / (t * cell * .035 + 12))))
                if sh <= 0: break
                t *= 1.07
            op = 0.0
            for k in range(8):
                an = k * .7853981634; m = 0.0; t = 3.0
                while t < 90:
                    a = int(i + np.cos(an) * t); b = int(j + np.sin(an) * t)
                    if a < 0 or b < 0 or a >= nx or b >= ny: break
                    m = max(m, (H[b, a] - h0) * vex / (t * cell)); t *= 1.8
                op += 1 - m / np.sqrt(1 + m * m)
            out[j, i, 0] = li * sh; out[j, i, 1] = op / 8
    return out


@njit(cache=True)
def tree_points(x0, y0, x1, y1, st, H, REL, RIV, FLOW, TOWN, hx, hy, hs, kind):
    """where the trees stand: [x, y, height ft, type (0 needle, 1 leaf), tone]. kind 0: forest and river trees; 1: farms, tree rows"""
    out = []
    i0 = int(np.floor(x0 / st)); i1 = int(np.floor(x1 / st)); j0 = int(np.floor(y0 / st)); j1 = int(np.floor(y1 / st)); SMI = 0.868976
    for j in range(j0, j1 + 1):
        for i in range(i0, i1 + 1):
            x = (i + .1 + .8 * hash2(i, j, 71)) * st; y = (j + .1 + .8 * hash2(i, j, 72)) * st
            if x < x0 or x >= x1 or y < y0 or y >= y1: continue
            r = hash2(i, j, 73); rv = samp(RIV, x, y, hx, hy, hs); w = samp(REL, x, y, hx, hy, hs); he = samp(H, x, y, hx, hy, hs); p = 0.0; leaf = 1.0; dry = dryness(x, y); tw = samp(TOWN, x, y, hx, hy, hs)
            if rv > .25: p = (.42 if rv < .8 else .72) * (.5 + .5 * sstep(-.4, .4, gnoise(x / .22, y / .22, 74)))
            if tw > .2: p = max(p, .13)
            if w > .4 and tw < .1:
                dx = .012; hxp = samp(H, x + dx, y, hx, hy, hs) - samp(H, x - dx, y, hx, hy, hs); hyp = samp(H, x, y + dx, hx, hy, hs) - samp(H, x, y - dx, hx, hy, hs); sl = np.sqrt(hxp * hxp + hyp * hyp) / (2 * dx * 6076.12)
                rk = sstep(.40, .74, sl + .13 * gnoise(x / .1, y / .1, 21)) * sstep(2050, 3000, he)
                f = forest(x, y, he, sl, sstep(-.35, .35, hyp / (abs(hxp) + abs(hyp) + 1e-3)), samp(FLOW, x, y, hx, hy, hs), rk, sstep(-13.2, -15.2, x)) * sstep(.4, .8, w)
                if f * .86 > p: p = f * .86; leaf = 1.0 if hash2(i, j, 75) < sstep(3100, 2300, he) else 0.0
                p = max(p, .035 * w)
            if p < .02 and w < .42 and tw < .1:
                u = x / SMI + 400.31; v = y / SMI + 400.47; a = int(u); b = int(v); fu = u - a; fv = v - b
                q = (1 if fu >= .5 else 0) + 2 * (1 if fv >= .5 else 0); lot = hash2(a * 4 + q, b, 76)
                eu = min(abs(fu - .5), min(fu, 1 - fu)) * SMI; ev = min(abs(fv - .5), min(fv, 1 - fv)) * SMI
                if lot < .055 * (1 - .8 * dry):                                             # a wood
                    cu = abs(fu - (.25 + .5 * (q & 1))); cv = abs(fv - (.25 + .5 * (q >> 1)))
                    if cu + .05 * gnoise(x / .08, y / .08, 77) < .17 and cv + .05 * gnoise(x / .08, y / .08, 78) < .13: p = .82
                elif lot < .20 * (1 - .6 * dry) and .006 < ev < .017: p = .8                  # a row of trees beside a field
                elif lot > 1 - .10 * (1 - .6 * dry) and .006 < eu < .015: p = .75
                elif dry < .7: p = .0004
            if r < p: out.append((x, y, (34 + 40 * hash2(i, j, 79)) * (1.0 if leaf else 1.25), leaf, hash2(i, j, 80)))
    return out


@njit(cache=True)
def disc(img, cx, cy, r, shx, shy, mode, cr, cg, cb, dark):
    h, w, _ = img.shape
    if mode == 0:     # the shadow: a longish blot away from the sun
        L_ = np.sqrt(shx * shx + shy * shy); ux = shx / L_; uy = shy / L_; R_ = int(r + L_ + 2)
        for y in range(max(0, int(cy) - R_), min(h, int(cy) + R_ + 1)):
            for x in range(max(0, int(cx) - R_), min(w, int(cx) + R_ + 1)):
                dx = x + .5 - cx; dy = y + .5 - cy; t = dx * ux + dy * uy; n = abs(dx * uy - dy * ux); t2 = min(max(t, 0.0), L_); d = np.sqrt((t - t2) ** 2 + n * n) - r * (1 - .55 * t2 / L_)
                if d < .5:
                    k = dark * min(1.0, .5 - d)
                    for q in range(3): img[y, x, q] = img[y, x, q] * (1 - k)
    else:             # the crown: lit from the sun side
        R_ = int(r + 2); L_ = np.sqrt(shx * shx + shy * shy); ux = -shx / L_; uy = -shy / L_
        for y in range(max(0, int(cy) - R_), min(h, int(cy) + R_ + 1)):
            for x in range(max(0, int(cx) - R_), min(w, int(cx) + R_ + 1)):
                dx = x + .5 - cx; dy = y + .5 - cy; d = np.sqrt(dx * dx + dy * dy)
                if d < r + .5:
                    k = min(1.0, r + .5 - d); g = (dx * ux + dy * uy) / r; q = .80 + .42 * g + .12 * (1 - d / r)
                    img[y, x, 0] = img[y, x, 0] * (1 - k) + cr * q * k; img[y, x, 1] = img[y, x, 1] * (1 - k) + cg * q * k; img[y, x, 2] = img[y, x, 2] * (1 - k) + cb * q * k


@njit(cache=True)
def plant(img, T, x0, y1, s, mode, sx, sy, Lt, hx, hy, hs):
    for k in range(T.shape[0]):
        x, y, ht, leaf, tone = T[k]; r = ht * (.36 if leaf else .24) / 6076.12 * s; ln = ht * 1.0 / 6076.12 * s
        cx = (x - x0) * s; cy = (y1 - y) * s; l = samp(Lt, x, y, hx, hy, hs)
        if mode == 0: disc(img, cx, cy, r, sx * ln, sy * ln, 0, 0, 0, 0, .42 * min(1.0, l * 1.5))
        else:
            if leaf: a, b, c = 88 + 26 * tone, 118 + 20 * tone, 52 + 12 * tone
            else: a, b, c = 52 + 18 * tone, 82 + 18 * tone, 50 + 10 * tone
            q = .56 + .62 * l; disc(img, cx, cy, r, sx, sy, 1, a * q, b * q, c * q, 0)


# ---------------------------------------------------------------- rivers, roads, towns: lines and boxes
def wiggly(pts, amp, seed, step=.03):
    """a polyline with rounded corners and bends"""
    P = np.array(pts, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; t = np.arange(0, d[-1], step); from scipy.interpolate import PchipInterpolator as I
    x, y = I(d, P[:, 0])(t), I(d, P[:, 1])(t); tx, ty = np.gradient(x), np.gradient(y); n = np.hypot(tx, ty); m = np.minimum(1, np.minimum(t, d[-1] - t) / .8)
    w = np.array([gnoise(q / 1.1, seed + .5, seed) + .5 * gnoise(q / .42, seed + .5, seed + 1) for q in t]) * amp * m
    return np.c_[x - ty / n * w, y + tx / n * w]


def smooth_line(pts, step=.05):
    P = np.array(pts, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; t = np.arange(0, d[-1] + step, step).clip(0, d[-1]); from scipy.interpolate import PchipInterpolator as I
    return np.c_[I(d, P[:, 0])(t), I(d, P[:, 1])(t)]


RIVERS = [(r['name'], wiggly(r['pts'], .22 if r['name'] != 'Bend River' else .4, 90 + 7 * i), .010 if 'Creek' in r['name'] else .017 if r['name'] == 'North Fork' else .03) for i, r in enumerate(L['rivers'])]
ROADS = [(r['kind'], smooth_line(r['pts'])) for r in L['roads']]


def line(img, P, x0, y1, s, width, color, sh=4):
    q = np.round(np.c_[(P[:, 0] - x0) * s, (y1 - P[:, 1]) * s] * (1 << sh)).astype(np.int64); M = img.shape[1] + 400; keep = (q[:, 0] > -400 * 16) & (q[:, 0] < M * 16) & (q[:, 1] > -400 * 16) & (q[:, 1] < (img.shape[0] + 400) * 16)
    if not keep.any(): return
    a, b = np.flatnonzero(keep)[[0, -1]]; cv2.polylines(img, [q[max(0, a - 1):b + 2].astype(np.int32)], False, color, max(1, int(round(width * s))), cv2.LINE_AA, sh)


def calm(im):
    """less saturated, as land looks through air"""
    g = im @ np.array([.30, .59, .11], np.float32); return g[..., None] * .16 + im * .84


def town_layout():
    """houses [x, y, turn, width ft, depth ft, height ft, roof, kind] and streets for each town, farms at field corners"""
    H, ST = [], []; rng = np.random.default_rng(5)
    for c in L['cities']:
        if not (-37 < c['x'] < 13 and -15 < c['y'] < 27): continue
        a = np.radians({'AVIATIONARY': 12, 'Cedar Flats': 0, 'Northfork': 8, 'Lakeside': -20, 'Juniper': 0}.get(c['name'], 0)); ca, sa = np.cos(a), np.sin(a); g = .058; r = c['r'] * .82; n = int(r / g) + 1; W = lambda u, v: (c['x'] + u * ca - v * sa, c['y'] + u * sa + v * ca)
        inside = lambda u, v: np.hypot(u, v) < r * (.80 + .34 * gnoise(np.arctan2(v, u) * 1.4 + 9, c['seed'], c['seed']))
        for i in range(-n, n + 1):
            for hv in (0, 1):
                run = []
                for j in range(-n * 4, n * 4 + 1):
                    p = (i * g, j * g / 4) if hv == 0 else (j * g / 4, i * g)
                    if inside(*p): run.append(W(*p))
                    else:
                        if len(run) > 2: ST.append((np.array(run), i == 0))
                        run = []
                if len(run) > 2: ST.append((np.array(run), i == 0))
        for i in range(-n, n):
            for j in range(-n, n):
                u0, v0 = i * g, j * g; mid = np.hypot(u0 + g / 2, v0 + g / 2) / max(r, .3)
                if not (inside(u0, v0) and inside(u0 + g, v0 + g) and inside(u0 + g, v0) and inside(u0, v0 + g)): continue
                if mid < .20 and c['r'] > .5 or (c['r'] <= .6 and i in (-1, 0) and j in (-1, 0)):               # the middle: shops with flat roofs
                    for q in range(rng.integers(3, 6)):
                        w, d = rng.uniform(70, 130), rng.uniform(60, 100); H.append((*W(u0 + g * rng.uniform(.25, .75), v0 + g * rng.uniform(.25, .75)), a, w, d, rng.uniform(18, 46) * (1.5 if c['r'] > 1 else 1), rng.integers(6, 10), 1))
                    continue
                if rng.random() < .10: continue                                                                    # a park or a schoolyard
                if rng.random() < .05: H.append((*W(u0 + g / 2, v0 + g / 2), a, 190, 110, 24, rng.integers(6, 10), 1)); continue
                for k in range(5):
                    for side in (0, 1):
                        if rng.random() < .16 + .25 * mid * mid: continue
                        u = u0 + g * (k + .5) / 5 + rng.uniform(-.001, .001); v = v0 + (.0125 if side == 0 else g - .0125) + rng.uniform(-.0012, .0012); t = a + (np.pi / 2 if rng.random() < .3 else 0)
                        H.append((*W(u, v), t, rng.uniform(44, 62), rng.uniform(28, 36), rng.uniform(17, 24), rng.integers(0, 6), 0))
    # farms
    F = []
    for i in range(int((-37 / SM) + 400), int((13 / SM) + 402)):
        for j in range(int((-15 / SM) + 400), int((27 / SM) + 402)):
            if hash2(i, j, 91) > .34: continue
            x = (i - 400.31) * SM + .035; y = (j - 400.47) * SM + (.18 + .5 * hash2(i, j, 92)) * SM
            F.append((x, y, hash2(i, j, 93)))
    return H, ST, F


def main(hf, midf, out, names):
    os.makedirs(out, exist_ok=True); H = np.load(hf); hx, hy, hs = HX0, HY0, HST; ny, nx = H.shape; cell = hs * 6076.12
    # ---- masks on the height grid: steep land, river banks, valleys, towns
    lowres = cv2.resize(H, (nx // 5, ny // 5), interpolation=cv2.INTER_AREA); g = np.hypot(*np.gradient(cv2.GaussianBlur(lowres, (0, 0), 3), cell * 5)); REL = np.clip((cv2.GaussianBlur(np.clip(g / .055, 0, 1.4).astype(np.float32), (0, 0), 3) - .25) / .75, 0, 1)
    REL = cv2.resize(REL, (nx, ny), interpolation=cv2.INTER_LINEAR); flat = np.ones_like(REL); X, Y = np.meshgrid(hx + (np.arange(nx) + .5) * hs, hy + (np.arange(ny) + .5) * hs)
    X = X.astype(np.float32); Y = Y.astype(np.float32); lake = L['lake']; ang = np.arctan2(Y - lake['y'], X - lake['x']); wob = 1 + .055 * np.sin(3 * ang + 1) + .035 * np.sin(5 * ang + 2.2) + .02 * np.sin(11 * ang); LK = np.hypot((X - lake['x']) / lake['rx'], (Y - lake['y']) / lake['ry']) / wob
    FLOW = np.clip((cv2.GaussianBlur(H, (0, 0), 14) - cv2.GaussianBlur(H, (0, 0), 3)) / 55, 0, 1)
    RIV = np.zeros((ny, nx), np.float32); q = np.zeros((ny, nx), np.uint8)
    for nme, P, w in RIVERS: line(q, P, hx, hy + ny * hs, 1 / hs, {'Bend River': .30}.get(nme, .17), 255)
    RIV = np.ascontiguousarray(cv2.GaussianBlur(q[::-1].astype(np.float32) / 255, (0, 0), 4)); RIV = np.maximum(RIV, np.clip((1.10 - LK) / .05, 0, 1) * np.clip((LK - 1.0) / .02, 0, 1) * .75).astype(np.float32); RIV[LK < 1.004] = 0
    TOWN = np.zeros((ny, nx), np.float32)
    for c in L['cities']: TOWN = np.maximum(TOWN, np.clip((c['r'] * .86 - np.hypot(X - c['x'], Y - c['y'])) / .12, 0, 1))
    for a in R['airports']: k = np.hypot(X - a['x'] - (a['runways'][0].get('cx') or 0), Y - a['y'] - (a['runways'][0].get('cy') or 0)) < (.95 if a['id'] == 'KXYZ' else .66); RIV[k] = 0
    Lt = sunlight(np.ascontiguousarray(H), cell, *SUN, VEX); Lt2 = np.ascontiguousarray(Lt[..., 0]); AO = np.ascontiguousarray(Lt[..., 1])
    houses, streets, farms = town_layout(); sx, sy = -SUN[0] / np.hypot(SUN[0], SUN[1]), SUN[1] / np.hypot(SUN[0], SUN[1])      # shadows fall this way in the picture
    ROOF = [(122, 88, 70), (104, 100, 98), (140, 112, 86), (150, 84, 62), (92, 86, 84), (134, 128, 120), (188, 186, 180), (160, 160, 162), (206, 202, 192), (146, 134, 118)]
    ap = [(a['x'] + (r.get('cx') or 0), a['y'] + (r.get('cy') or 0), r) for a in R['airports'] for r in a['runways']]
    okfarm = []
    for x, y, t in farms:
        if samp(REL, x, y, hx, hy, hs) > .3 or samp(TOWN, x, y, hx, hy, hs) > 0 or samp(RIV, x, y, hx, hy, hs) > .05 or samp(LK, x, y, hx, hy, hs) < 1.15 or any(np.hypot(x - a, y - b) < 1.0 for a, b, _ in ap): continue
        okfarm.append((x, y, t)); t2 = int(t * 1000)
        houses.append((x, y, 0., 58, 34, 22, t2 % 6, 0)); houses.append((x + .020, y + .012, np.pi / 2, 90, 48, 34, 10 if t2 % 5 < 2 else 7, 2)); houses.append((x + .022, y - .014, 0., 74, 40, 20, 7 if t2 % 2 else 6, 1))
        if t2 % 3: houses.append((x + .032, y + .012, 0., 22, 22, 56, 8, 3))
    ROOF.append((150, 52, 42)); HS = np.array(houses, np.float32); HS.tofile(out + '/houses.bin'); trees = []; mids = {}
    rngf = np.random.default_rng(3)
    for i in range(NTX):
        for j in range(NTY):
            nm = f't_{i}_{j}'
            if names and nm not in names: continue
            x0, y0 = TX0 + i * N, TY0 + j * N; y1 = y0 + N; w = int(N * S)
            im = ground(x0, y1, float(S), w, w, H, REL, RIV, FLOW, hx, hy, hs, WET, DRY, PIV, 1)
            px = lambda P: np.c_[(P[:, 0] - x0) * S, (y1 - P[:, 1]) * S]
            up = lambda M: cv2.warpAffine(M, np.array([[1 / (S * hs), 0, (x0 - hx) / hs - .5 + .5 / (S * hs)], [0, -1 / (S * hs), (y1 - hy) / hs - .5 - .5 / (S * hs)]], np.float64), (w, w), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
            # towns: lawns and streets
            tw = up(TOWN); k = (cv2.GaussianBlur(tw, (0, 0), 6) * .7)[..., None]; im = im * (1 - k) + np.array([128, 138, 96], np.float32) * k; lay = np.zeros((w, w), np.uint8)
            for P, main_ in streets:
                if P[:, 0].max() < x0 or P[:, 0].min() > x0 + N or P[:, 1].max() < y0 or P[:, 1].min() > y1: continue
                line(lay, P, x0, y1, S, .0098 if main_ else .0062, 255)
            k = lay[..., None].astype(np.float32) / 255 * .92; im = im * (1 - k) + np.array([142, 142, 142], np.float32) * k
            # light, then water and roads
            lt = up(Lt2); ao = up(AO); amb = .40 + .15 * ao; shade = (amb + .60 * lt / SUN[2] * .92); im[..., 0] *= shade + .015 * lt; im[..., 1] *= shade; im[..., 2] *= shade + .05 * (1 - np.clip(lt / SUN[2], 0, 1))
            wat = np.zeros((w, w), np.uint8); bank = np.zeros((w, w), np.uint8)
            for nme, P, wd in RIVERS: line(bank, P, x0, y1, S, wd * 1.8, 255); line(wat, P, x0, y1, S, wd, 255)
            lk = up(LK.astype(np.float32)); b = np.maximum(cv2.GaussianBlur(bank, (0, 0), 1.2).astype(np.float32) / 255 * .6, np.clip((1.018 - lk) / .004, 0, 1)); im = im * (1 - b[..., None]) + np.array([186, 172, 134], np.float32) * b[..., None]
            m = cv2.GaussianBlur(wat, (0, 0), .8).astype(np.float32) / 255; im = im * (1 - m[..., None]) + np.array([74, 116, 132], np.float32) * m[..., None]
            m = np.clip((1.0 - lk) / .004, 0, 1)
            if m.max() > 0: dp = np.clip((1 - lk) / .30, 0, 1)[..., None]; col = np.array([112, 164, 166], np.float32) * (1 - dp) ** 2 + np.array([44, 104, 146], np.float32) * (1 - (1 - dp) ** 2); im = im * (1 - m[..., None]) + col * m[..., None]
            for kind, P in ROADS:
                a = np.zeros((w, w), np.uint8); line(a, P, x0, y1, S, .027 if kind == 'interstate' else .0135, 255); k = a[..., None].astype(np.float32) / 255; im = im * (1 - .8 * k) + np.array([158, 158, 112], np.float32) * .8 * k
                n = np.c_[-np.gradient(P[:, 1]), np.gradient(P[:, 0])]; n /= np.hypot(*n.T)[:, None]
                for o in ((-.0072, .0072) if kind == 'interstate' else (0,)):
                    a[:] = 0; line(a, P + n * o, x0, y1, S, .0060 if kind == 'interstate' else .0070, 255); k = a[..., None].astype(np.float32) / 255; im = im * (1 - k) + np.array([112, 114, 118], np.float32) * k
                    if kind != 'interstate': a[:] = 0; line(a, P, x0, y1, S, .001, 255); k = a[..., None].astype(np.float32) / 255 * .5; im = im * (1 - k) + np.array([222, 200, 120], np.float32) * k
            # farm yards
            for x, y, t in okfarm:
                if x0 - .1 < x < x0 + N + .1 and y0 - .1 < y < y1 + .1:
                    c = ((x + .012 - x0) * S, (y1 - y) * S); a = np.zeros((90, 90), np.uint8); cv2.ellipse(a, (45, 45), (17, 13), 0, 0, 360, 255, -1, cv2.LINE_AA); a = cv2.GaussianBlur(a, (0, 0), 2.5); u, v = int(c[0]) - 45, int(c[1]) - 45
                    if u >= 0 and v >= 0 and u + 90 <= w and v + 90 <= w: k = a[..., None].astype(np.float32) / 255 * .85; im[v:v + 90, u:u + 90] = im[v:v + 90, u:u + 90] * (1 - k) + np.array([176, 160, 124], np.float32) * k
            # trees: not on roads, streets, water, houses or airports
            T = np.array(tree_points(x0 - .02, y0 - .02, x0 + N + .02, y1 + .02, .0088, H, REL, RIV, FLOW, TOWN, hx, hy, hs, 0) or [(0, 0, 0, 0, 0)], np.float64)
            fr = [(x + .012 + .034 * np.cos(q) * rngf.uniform(.8, 1.2), y + .028 * np.sin(q) * rngf.uniform(.8, 1.2), rngf.uniform(36, 66), 1, rngf.random()) for x, y, t in okfarm if x0 - .1 < x < x0 + N + .1 and y0 - .1 < y < y1 + .1 for q in np.linspace(1.2, 5.2, 9)]
            if fr: T = np.r_[T, np.array(fr)]
            no = lay.copy(); no = np.maximum(no, wat)
            for kind, P in ROADS: line(no, P, x0, y1, S, .034 if kind == 'interstate' else .024, 255)
            for hx_, hy_, tr, wf, df, hf_, rc, kd in houses:
                if x0 < hx_ < x0 + N and y0 < hy_ < y1: cv2.circle(no, (int((hx_ - x0) * S), int((y1 - hy_) * S)), int(max(wf, df) * .62 / 6076 * S) + 1, 255, -1)
            no[lk < 1.012] = 255
            for x, y, r in ap: d = r['len'] / 6076.12 / 2 + .16; a = np.radians(r['hdg']); cv2.line(no, (int((x - np.sin(a) * d - x0) * S), int((y1 - y + np.cos(a) * d) * S)), (int((x + np.sin(a) * d - x0) * S), int((y1 - y - np.cos(a) * d) * S)), 255, int(.42 * S))
            ix = np.clip((T[:, 0] - x0) * S, 0, w - 1).astype(int); iy = np.clip((y1 - T[:, 1]) * S, 0, w - 1).astype(int); T = np.ascontiguousarray(T[(no[iy, ix] == 0) & (T[:, 2] > 0)])
            im = np.ascontiguousarray(im.astype(np.float32)); plant(im, T, x0, y1, float(S), 0, sx, sy, Lt2, hx, hy, hs)
            hh = [q for q in houses if x0 - .05 < q[0] < x0 + N + .05 and y0 - .05 < q[1] < y1 + .05]; box = lambda q, a, b, dx=0, dy=0: np.round(np.array([[(q[0] - x0) * S + (u * np.cos(q[2]) - v * np.sin(q[2])) * S / 6076.12 + dx, (y1 - q[1]) * S - (u * np.sin(q[2]) + v * np.cos(q[2])) * S / 6076.12 + dy] for u, v in ((-a, -b), (a, -b), (a, b), (-a, b))]) * 16).astype(np.int32)
            shd = np.zeros((w, w), np.uint8)
            for q in hh:
                ln = q[5] * 1.0 / 6076.12 * S
                for t in (.33, .66, 1.): cv2.fillConvexPoly(shd, box(q, q[3] / 2, q[4] / 2, sx * ln * t, sy * ln * t), 255, cv2.LINE_AA, 4)
            im *= 1 - .45 * shd[..., None].astype(np.float32) / 255
            img = np.clip(im, 0, 255).astype(np.uint8); img = np.ascontiguousarray(img)
            for q in hh:
                c = np.array(ROOF[int(q[6])]); 
                if q[7] == 3: cv2.circle(img, (int((q[0] - x0) * S * 16), int((y1 - q[1]) * S * 16)), int(q[3] / 2 / 6076.12 * S * 16), (206, 208, 206), -1, cv2.LINE_AA, 4); continue
                cv2.fillConvexPoly(img, box(q, q[3] / 2, q[4] / 2), tuple(int(v) for v in c * 1.06), cv2.LINE_AA, 4)
                if q[7] in (0, 2):  # the side of the roof that faces away from the sun is darker
                    nx_, ny_ = -np.sin(q[2]), np.cos(q[2]); sgn = -1 if nx_ * SUN[0] + ny_ * SUN[1] > 0 else 1; o = q[4] / 4 * sgn / 6076.12; q2 = (q[0] + nx_ * o, q[1] + ny_ * o, *q[2:]); cv2.fillConvexPoly(img, box(q2, q[3] / 2, q[4] / 4), tuple(int(v) for v in c * .74), cv2.LINE_AA, 4)
            im = img.astype(np.float32); plant(im, T, x0, y1, float(S), 1, sx, sy, Lt2, hx, hy, hs)
            im = calm(im); img = np.clip(im, 0, 255).astype(np.uint8); cv2.imwrite(f'{out}/{nm}.jpg', img[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88])
            T = T[(T[:, 0] >= x0) & (T[:, 0] < x0 + N) & (T[:, 1] >= y0) & (T[:, 1] < y1)].astype(np.float32); T.tofile(f'{out}/trees_{i}_{j}.bin'); cv2.imwrite(f'{out}/m_{i}_{j}.png', cv2.resize(img, (1024, 1024), interpolation=cv2.INTER_AREA)[..., ::-1]); print(nm, len(T), 'trees', len(hh), 'houses', flush=True)


FX0, FY0, FN = -100.0, -80.0, 170.0               # far.jpg: x -100..70, y -80..90


def far(midf, out):
    """the land out to the horizon, one picture; and mid.jpg, put together from the small copies of the tiles"""
    H = np.fromfile(midf, np.float32).reshape(681, 721); H = cv2.resize(H, (721 * 3, 681 * 3), interpolation=cv2.INTER_CUBIC); hs = .25 / 3; hx, hy = FX0 - hs * 1.5, FY0 - hs * 1.5; cell = hs * 6076.12; n = 4096; s = n / FN; y1 = FY0 + FN
    g = np.hypot(*np.gradient(cv2.GaussianBlur(H, (0, 0), 2), cell)); REL = np.clip((cv2.GaussianBlur(np.clip(g / .055, 0, 1.4).astype(np.float32), (0, 0), 2) - .25) / .75, 0, 1); FLOW = np.clip((cv2.GaussianBlur(H, (0, 0), 3) - cv2.GaussianBlur(H, (0, 0), .8)) / 90, 0, 1); RIV = np.zeros_like(H)
    im = ground(FX0, y1, s, n, n, np.ascontiguousarray(H), np.ascontiguousarray(REL), RIV, np.ascontiguousarray(FLOW), hx, hy, hs, WET, DRY, PIV, 3)
    Lt = cv2.resize(sunlight(np.ascontiguousarray(H), cell, *SUN, VEX), (int(H.shape[1] * hs * s), int(H.shape[0] * hs * s)))[:, :]; k = lambda M: cv2.warpAffine(M, np.array([[1 / (s * hs), 0, (FX0 - hx) / hs - .5], [0, -1 / (s * hs), (y1 - hy) / hs - .5]]), (n, n), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE); L2 = sunlight(np.ascontiguousarray(H), cell, *SUN, VEX)
    lt, ao = k(np.ascontiguousarray(L2[..., 0])), k(np.ascontiguousarray(L2[..., 1])); im *= (.40 + .15 * ao + .55 * lt / SUN[2])[..., None]
    for c in L['cities']: a = np.zeros((n, n), np.uint8); cv2.circle(a, (int((c['x'] - FX0) * s), int((y1 - c['y']) * s)), max(2, int(c['r'] * .8 * s)), 255, -1, cv2.LINE_AA); a = cv2.GaussianBlur(a, (0, 0), 4)[..., None].astype(np.float32) / 255 * .75; im = im * (1 - a) + np.array([138, 134, 124], np.float32) * a
    for nme, P, w in RIVERS: a = np.zeros((n, n), np.uint8); line(a, P, FX0, y1, s, .12, 255); a = cv2.GaussianBlur(a, (0, 0), 1)[..., None].astype(np.float32) / 255; im = im * (1 - a) + np.array([84, 110, 78], np.float32) * a
    for kind, P in ROADS: a = np.zeros((n, n), np.uint8); line(a, P, FX0, y1, s, .04, 255); a = a[..., None].astype(np.float32) / 255 * .5; im = im * (1 - a) + np.array([124, 126, 124], np.float32) * a
    lk = L['lake']; a = np.zeros((n, n), np.uint8); cv2.ellipse(a, (int((lk['x'] - FX0) * s), int((y1 - lk['y']) * s)), (int(lk['rx'] * s), int(lk['ry'] * s)), 0, 0, 360, 255, -1, cv2.LINE_AA); a = a[..., None].astype(np.float32) / 255; im = im * (1 - a) + np.array([52, 112, 150], np.float32) * a
    cv2.imwrite(out + '/far.jpg', np.clip(calm(im), 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88])


def mid(out):
    M = np.vstack([np.hstack([cv2.imread(f'{out}/m_{i}_{j}.png') for i in range(NTX)]) for j in range(NTY - 1, -1, -1)]); cv2.imwrite(out + '/mid.jpg', M, [cv2.IMWRITE_JPEG_QUALITY, 90]); print('mid', M.shape)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[3:] == ['far']: far(a[1], a[2])
    elif a[3:] == ['mid']: mid(a[2])
    else: main(a[0], a[1], a[2], a[3:])
