"""skyup.webp: a full cloud layer seen from straight below, for the 'eighths of the sky' disc (wxcards.js sky8)."""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
N = 900; R = np.random.default_rng(11); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'skyup.webp')

def fbm(seed, base=5, octs=6, gain=.52):
    r = np.random.default_rng(seed); a = np.zeros((N, N), np.float32); amp = 1; tot = 0
    for o in range(octs):
        n = base * 2 ** o + 3; g = r.random((n, n), dtype=np.float32); a += amp * zoom(g, N / n, order=3, mode='nearest')[:N, :N]; tot += amp; amp *= gain
    return a / tot

y, x = np.mgrid[0:N, 0:N].astype(np.float32); w1, w2 = fbm(1, 4, 4) - .5, fbm(2, 4, 4) - .5
b = fbm(3, 7, 6); b = map_coordinates(b, [y + 170 * w1, x + 170 * w2], order=1, mode='reflect')
# rounded cells: the inverted distance to a warped point grid gives the lumps of a real cloud layer
pts = (np.stack(np.meshgrid(np.arange(9), np.arange(9)), -1).reshape(-1, 2) + R.random((81, 2)) * .9) * N / 8.6 - 30
wx, wy = x + 120 * w2, y + 120 * w1; d = np.full((N, N), 1e9, np.float32)
for px, py in pts: d = np.minimum(d, (wx - px) ** 2 + (wy - py) ** 2)
cell = 1 - np.sqrt(d) / (N / 8.6 * .8); h = .62 * np.clip(cell, 0, 1) ** .7 + .75 * b; h = gaussian_filter(h, 1.5)
gx, gy = np.gradient(gaussian_filter(h, 4)); s = np.clip(.5 + 16 * (-.7 * gx - .7 * gy), 0, 1); lo = gaussian_filter(h, 24); ao = np.clip(.55 + 2.4 * (h - lo), 0, 1)
v = .74 + .16 * s + .13 * ao; c = np.stack([v * .985, v * 1.0, v * 1.02], -1)
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((640, 640), Image.LANCZOS).save(OUT, quality=82); print(os.path.getsize(OUT))
