"""roads.json: the two highways as lines with heights, so that a video can draw a bright line over a road where it is hard to see
(python3 land_roads.py <art folder>): { "9": [[x, y, ft], ...], "26": [...] }, a point every 0.1 NM; the same curve land_paint.py paints."""
import sys, os, json, numpy as np
from scipy.interpolate import PchipInterpolator as I
here = os.path.dirname(os.path.abspath(__file__)); H = np.fromfile(os.path.join(sys.argv[1], 'h_near.i16'), np.int16).reshape(2051, 2501); out = {}
for r in json.load(open(os.path.join(here, '../../../../walkaround/src/airspace/region.json')))['land']['roads']:
    P = np.array(r['pts'], float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; t = np.arange(0, d[-1], .1); x, y = I(d, P[:, 0])(t), I(d, P[:, 1])(t)
    k = (x > -37.9) & (x < 11.9) & (y > -13.9) & (y < 26.9); out[r['name']] = [[round(float(a), 3), round(float(b), 3), int(H[int(round((b + 14) * 50)), int(round((a + 38) * 50))])] for a, b in zip(x[k], y[k])]
json.dump(out, open(os.path.join(here, 'roads.json'), 'w'), separators=(',', ':')); print({k: len(v) for k, v in out.items()})
