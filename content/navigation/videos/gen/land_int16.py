"""The two height grids the video page loads (walkaround/src/plan/demo/nvworld.js), from height.npy and mid.f32:
    python3 land_int16.py height.npy mid.f32 <art folder>
h_near.i16: every 0.02 NM from (-38, -14) to (12, 27), 2501 x 2051 (height.npy holds the middles of 0.01 NM cells);
h_far.i16: every 0.25 NM from (-100, -80) to (80, 90), 721 x 681."""
import sys, os, numpy as np, cv2
h, mid, out = np.load(sys.argv[1]).astype(np.float32), np.fromfile(sys.argv[2], np.float32), sys.argv[3]
at = lambda n, top: np.clip(np.arange(n) * 2 - .5, 0, top - 1).astype(np.float32)
x, y = np.meshgrid(at(2501, h.shape[1]), at(2051, h.shape[0]))
near = cv2.remap(cv2.GaussianBlur(h, (0, 0), .8), x, y, cv2.INTER_LINEAR)
np.rint(near).astype(np.int16).tofile(os.path.join(out, 'h_near.i16')); np.rint(mid).astype(np.int16).tofile(os.path.join(out, 'h_far.i16'))
