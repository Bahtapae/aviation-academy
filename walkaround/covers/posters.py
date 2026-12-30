"""posters.py [folder of the finished thumbnails]: <id>.jpg -> content/<section>/videos/<module>/v<n>/poster.jpg"""
import glob, json, os, shutil, sys
IN = sys.argv[1] if len(sys.argv) > 1 else '/root/bl/out'; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); n = size = 0; missing = []
for f in sorted(glob.glob(f'{ROOT}/content/*/videos/index.json')):
    for m in json.load(open(f))['modules']:
        for v in m['videos']:
            a, b = f"{IN}/{v['id']}.jpg", os.path.join(os.path.dirname(f), v['dir'], 'poster.jpg')
            if not os.path.exists(a): missing.append(v['id']); continue
            assert os.path.exists(b), b
            shutil.copyfile(a, b); n += 1; size += os.path.getsize(b)
print(n, 'posters,', round(size / 1e6, 1), 'MB; missing:', len(missing), ' '.join(missing[:12]))
