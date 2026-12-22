"""Number checks for the Section 6 videos made with the weather film kit (wxf): a number may show on screen only once the
voice says it (it may lead by up to about a second, so the eye and the ear meet).
usage: python3 scanwxn.py [id ...]       (scripts: every label, sign, board and card; report codes are checked through the
                                          plain words beside them)
       python3 scanwxn.py --flat MP4...  (rendered files: stretches of 4 s or more with a nearly blank picture)
Times are estimated from the text (14 characters a second), so read each hit; do not treat this as pass/fail."""
import glob, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, '..'))
if '--flat' in sys.argv:
    import numpy as np
    for f in [a for a in sys.argv[1:] if a != '--flat']:
        w, h = 192, 108
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps=2,scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
        sd = [x.std() for x in np.frombuffer(raw, np.uint8).reshape(-1, h, w)]
        runs, st = [], None
        for i, s in enumerate(sd + [99]):
            if s < 9 and st is None: st = i
            if s >= 9 and st is not None:
                if i - st >= 8: runs.append((st / 2, i / 2, round(float(min(sd[st:i])), 1)))
                st = None
        print(f.split('/')[-1], 'flat:', runs if runs else 'none')
    sys.exit(0)

sys.path.insert(0, HERE)
from numcue import said_time, when  # noqa: E402
# what is not a value said as a number: ground school rules, Zulu hour marks on a time line, codes explained in words
SKIP = re.compile(r'14 CFR 91\.\d+|\b\d{2}Z\b')
TEXT = ('text', 'num', 'head', 'body', 'a', 'b', 'name', 'title', 'sub', 'kicker')


def walk(x, t, path, out):
    """every string a viewer can read, with the cue it appears at"""
    if isinstance(x, list):
        for v in x: walk(v, t, path, out)
    elif isinstance(x, dict):
        s = x.get('t', t); s = s[0] if isinstance(s, list) else s
        for k, v in x.items():
            if k in TEXT and isinstance(v, str) and not v.startswith('@'):
                n = x.get({'num': 'nt', 'body': 'tb', 'b': 'tb'}.get(k, ''), s); out.append((path + '.' + k, v, n[0] if isinstance(n, list) else n))
            elif k not in ('land', 'cam', 'cams', 'planes', 'flow', 'rep', 'rows') and isinstance(v, (dict, list)): walk(v, s, path + '.' + k if path else k, out)


only, hits = sys.argv[1:], 0
for f in sorted(glob.glob('0*/v*/video.json')):
    j = json.load(open(f))
    if only and not any(j['id'].startswith(o) for o in only): continue
    for i, sh in enumerate(j['shots']):
        strs = []; walk(sh.get('cfg') or {}, 0.0, '', strs)
        for kind, s, t in strs:
            for d in re.findall(r'\d[\d,./:]*', SKIP.sub('', s)):
                dd = d.replace(',', '').rstrip('.:'); parts = [dd]
                if ':' in dd: parts = [p.lstrip('0') or '0' for p in dd.split(':')]
                if '/' in dd: parts = [dd]
                for p in parts:
                    st = said_time(sh, p); show = when(t, sh)
                    if st is None: print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{p}' not said in this shot"); hits += 1
                    elif show is not None and st - show > 2.0 + 0.09 * len(p): print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{p}' shows ~{st - show:.1f} s before it is said"); hits += 1
print('scan done,', hits, 'to read')
