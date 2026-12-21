"""Bakes the farmland of the homepage's small planet (src/home/stage.js) into ../assets/home/planet.webp, and the places of
its trees and houses into src/home/planet-data.js.

    python3 walkaround/bake-planet.py          (needs numpy, scipy and Pillow)

The picture covers half the planet (180 degrees of longitude by 180 of latitude) and is used twice round, so everything
here is symmetric under half a turn about the planet's axis. The axis runs along the airplane's wings, so the middle of
the picture is the ground right under the flight path.
"""
import json, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
N = 2560
R = np.random.default_rng(19)


def dirs(lon, lat):  # axis = z; lon 0 is the top of the planet (y), growing toward the nose (x)
    c = np.cos(lat)
    return np.stack([c * np.sin(lon), c * np.cos(lon), np.sin(lat)], -1)


def noise(p, f, seed):  # smooth value noise from a few random waves, symmetric under half a turn (even in x and y together)
    r = np.random.default_rng(seed); out = np.zeros(p.shape[:-1], np.float32)
    for _ in range(9):
        k = r.normal(size=3) * f; a = r.uniform(0, 2 * np.pi)
        out += np.cos((p[..., 0] * k[0] + p[..., 1] * k[1])) * np.cos(p[..., 2] * k[2] + a)
    return out / 4.5


# field seeds: evenly spread, jittered, mirrored by the half turn
M = 760
i = np.arange(M) + .5; lat = np.arcsin(1 - 2 * i / M); lon = (np.pi * (1 + 5 ** .5) * i) % np.pi
half = dirs(lon + R.normal(0, .035, M), lat + R.normal(0, .035, M))
seeds = np.concatenate([half, half * [-1, -1, 1]])
PAL = np.array([[int(h[k:k + 2], 16) for k in (1, 3, 5)] for h in
                ('#8DBB4E', '#6FA544', '#5B9340', '#A9C95C', '#C5CF63', '#E4C95F', '#EDB94A', '#B98A4B', '#7DB052', '#99C455', '#4F8A42', '#D8D27A')], np.float32)
PR = np.array([.13, .13, .11, .12, .07, .08, .05, .05, .1, .09, .05, .02])
kind = R.choice(len(PAL), M, p=PR / PR.sum()); ang = R.uniform(0, np.pi, M); shade = R.uniform(-.07, .07, M); rows = R.random(M) < .55
# airport grass under the flight path: one mown strip with the runway on it
RW = dirs(np.array(1.05), np.array(.10)); RWD = np.array([np.cos(1.05), -np.sin(1.05), 0.])  # along the flight path
RWD = RWD * np.cos(.32) + np.array([0, 0, 1.]) * np.sin(.32); RWD -= RW * (RWD @ RW); RWD /= np.linalg.norm(RWD)
RWX = np.cross(RW, RWD)

tree = cKDTree(seeds)
img = np.zeros((N, N, 3), np.uint8)
v = (np.arange(N) + .5) / N
for r0 in range(0, N, 256):
    la = (np.pi / 2 - v[r0:r0 + 256] * np.pi)[:, None]; lo = (v * np.pi)[None, :]
    la, lo = np.broadcast_arrays(la, lo); p = dirs(lo, la).astype(np.float32)
    q = p + .018 * np.stack([noise(p, 9, 1), noise(p, 9, 2), noise(p, 9, 3)], -1) * np.array([0, 0, 1])  # hedges that wander a little
    d, k = tree.query(q, k=2, workers=-1); s = k[..., 0] % M
    c = PAL[kind[s]] * (1 + shade[s] + .05 * noise(p, 14, 5))[..., None]
    # furrows, along a direction of the field's own
    e1 = np.stack([p[..., 1], -p[..., 0], np.zeros_like(la)], -1); e2 = np.array([0, 0, 1.])
    sgn = np.where(k[..., 0] >= M, -1, 1)
    t = (e1 * (seeds[k[..., 0]] - p)).sum(-1) * np.cos(ang[s]) * sgn + (seeds[k[..., 0]] - p)[..., 2] * np.sin(ang[s])
    c = c * (1 + np.where(rows[s], .055 * np.sin(t * 620), 0))[..., None]
    edge = np.clip((d[..., 1] - d[..., 0]) / .0085, 0, 1)[..., None]
    c = c * edge + np.array([62, 104, 48]) * (1 - edge)
    # woods, a river and its banks, a lake
    w = np.clip((noise(p, 3.4, 11) - .52) / .05, 0, 1)[..., None]
    c = c * (1 - w) + np.array([66, 118, 56]) * (1 + .07 * noise(p, 60, 12))[..., None] * w
    rv = np.abs(p[..., 2] - .30 - .17 * noise(p, 4.2, 21)); lake = noise(p, 5.2, 31)
    bank = np.clip((.036 - rv) / .006, 0, 1)[..., None]; c = c * (1 - bank) + np.array([199, 190, 128]) * bank
    water = np.maximum(np.clip((.026 - rv) / .003, 0, 1), np.clip((lake - .86) / .02, 0, 1))[..., None]
    c = c * (1 - water) + np.array([86, 170, 222]) * water
    # country roads
    for a, b, z0 in ((.23, 2.0, -.16), (-.31, 1.0, .02), (.05, 3.0, .58)):
        rd = np.abs(p[..., 2] - z0 - a * np.sin(2 * lo * (1 if b < 3 else 2) + b)); road = np.clip((.0072 - rd) / .002, 0, 1)[..., None]
        c = c * (1 - road) + np.array([226, 214, 186]) * road
    # the airport: mown grass and a runway with its markings
    for sg in (1, -1):
        m = np.array([sg, sg, 1]); x = (p * m) @ RWX; y = (p * m) @ RWD; near = ((p * m) @ RW) > .5
        g = (np.clip((.075 - np.abs(x)) / .006, 0, 1) * np.clip((.36 - np.abs(y)) / .006, 0, 1) * near)[..., None]
        c = c * (1 - g) + np.where((np.floor(x / .018) % 2 > 0)[..., None], [136, 186, 84], [124, 176, 76]) * g
        a = (np.clip((.026 - np.abs(x)) / .002, 0, 1) * np.clip((.315 - np.abs(y)) / .002, 0, 1) * near)[..., None]
        c = c * (1 - a) + np.array([74, 78, 84]) * a
        line = (np.abs(x) < .0016) & (np.abs(y) < .24) & (np.floor((y + 1) / .02) % 2 == 0) | (np.abs(np.abs(y) - .288) < .018) & (np.abs(x) < .0215) & (np.floor((x + 1) / .0043) % 2 == 0)
        c = np.where((line & near)[..., None], [246, 246, 240], c)
    img[r0:r0 + 256] = np.clip(c, 0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(HERE, '..', 'assets', 'home', 'planet.webp'), quality=80, method=6)

# trees along the hedges and in the woods, houses beside the roads (directions on the unit ball, and a size)
c = R.normal(size=(26000, 3)); c /= np.linalg.norm(c, axis=1)[:, None]; c = c[np.abs(c[:, 2]) < .93]
d, k = tree.query(c, k=2); wood = noise(c, 3.4, 11) > .56; hedge = (d[:, 1] - d[:, 0]) < .012
wet = (np.abs(c[:, 2] - .30 - .17 * noise(c, 4.2, 21)) < .045) | (noise(c, 5.2, 31) > .83)
air = np.zeros(len(c), bool); rwd = np.zeros(len(c), bool); lo = np.arctan2(c[:, 0], c[:, 1])
for sg in (1, -1):
    m = c * [sg, sg, 1]; air |= (np.abs(m @ RWX) < .095) & (np.abs(m @ RWD) < .38) & (m @ RW > .5)
for a, b, z0 in ((.23, 2.0, -.16), (-.31, 1.0, .02), (.05, 3.0, .58)): rwd |= np.abs(c[:, 2] - z0 - a * np.sin(2 * lo * (1 if b < 3 else 2) + b)) < .02
ok = ~wet & ~air & ~rwd
T = np.concatenate([c[ok & wood][:900], c[ok & hedge & ~wood][:760]])
near = np.zeros(len(c), bool)
for a, b, z0 in ((.23, 2.0, -.16), (-.31, 1.0, .02), (.05, 3.0, .58)): near |= np.abs(np.abs(c[:, 2] - z0 - a * np.sin(2 * lo * (1 if b < 3 else 2) + b)) - .03) < .004
H = c[near & ~wet & ~air & ~wood][:70]
rnd = lambda A: [round(float(x), 3) for x in A.reshape(-1)]
with open(os.path.join(HERE, 'src', 'home', 'planet-data.js'), 'w') as f:
    f.write('// Generated by walkaround/bake-planet.py: directions from the middle of the homepage\'s small planet. Do not edit.\n')
    f.write('export const TREES = ' + json.dumps(rnd(T), separators=(',', ':')) + ';\n')
    f.write('export const HOUSES = ' + json.dumps(rnd(H), separators=(',', ':')) + ';\n')
print('planet.webp', os.path.getsize(os.path.join(HERE, '..', 'assets', 'home', 'planet.webp')) // 1024, 'KB;', len(T), 'trees,', len(H), 'houses')
