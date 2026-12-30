"""covers -> assets/home/sec-<id>{-c,-cs,'',-s,-l,-w,-ws}.webp and the two colors that belong to each (the flat color before the picture is there, and the shade that lies on the picture under the words)"""
import os, sys, json
from PIL import Image, ImageEnhance
OUT = '/home/user/aviation-academy/assets/home/'; IDS = 'becoming basics flight systems performance weather airports airspace navigation judgment planning maneuvers explore test'.split()
SAT = dict(basics=1.0, performance=1.0); T = {}
def src(i, f):
    for p in (f'/root/bl/fin/{i}-{f}.png', f'/root/bl/cov/{i}-{f}-p.png'):
        if os.path.exists(p) and os.path.getsize(p) > 1000: return Image.open(p).convert('RGB'), 'fin' in p
def lin(c): c /= 255; return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def lum(p): return .2126 * lin(p[0]) + .7152 * lin(p[1]) + .0722 * lin(p[2])
def shade(im, box):
    """the lightest shade (a blue grey) that keeps white words at 5.4 : 1 or more on 99 percent of the box"""
    q = im.crop([int(box[0] * im.width), int(box[1] * im.height), int(box[2] * im.width), int(box[3] * im.height)]).resize((60, 40)); P = list(q.getdata()); base = (.86, .95, 1.10)
    for k in range(100, 14, -2):
        t = [min(1, k / 100 * b) for b in base]; L = sorted(lum([c * v for c, v in zip(p, t)]) for p in P)
        if (1.05) / (L[int(len(L) * .99)] + .05) >= 5.4: break
    return '#%02X%02X%02X' % tuple(round(v * 255) for v in t), '#%02X%02X%02X' % tuple(round(sum(p[j] for p in P) / len(P) * t[j]) for j in range(3))
done = []
for i in IDS:
    ok = True; im = {}
    for f in ('std', 'card', 'wide'):
        r = src(i, f)
        if not r: ok = False; print('missing', i, f); continue
        im[f] = ImageEnhance.Contrast(ImageEnhance.Color(r[0]).enhance(SAT.get(i, 1.14))).enhance(1.05); ok = ok and r[1]
    if len(im) < 3: continue
    def save(k, f, size, q): im[f].resize(size, Image.LANCZOS).save(f'{OUT}sec-{i}{k}.webp', quality=q, method=6)
    save('-c', 'card', (1080, 1080), 80); save('-cs', 'card', (640, 640), 78); save('', 'std', (1120, 700), 80); save('-s', 'std', (560, 350), 78); save('-l', 'std', (1600, 1000), 80); save('-w', 'wide', (2200, 790), 80); save('-ws', 'wide', (1000, 359), 78)
    a, b = shade(im['card'], (0, 0, 1, .36)), shade(im['wide'], (0, 0, .46, 1)); T[i] = [a[1], a[0], b[0]]; done.append(i if ok else i + '*')
print(done); json.dump(T, open('/root/bl/tints.json', 'w')); print(json.dumps(T))
