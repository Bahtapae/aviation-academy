# usage: plates.py <what> [k/n]   what: ids or prefixes with commas, or 'all'; writes /root/bl/pl/<id>.png
import sys; A = sys.argv[1:]
from plk import *
import plk, spec
OUT = os.environ.get('OUT', '/root/bl/pl/'); os.makedirs(OUT, exist_ok=True); W, H = [int(x) for x in os.environ.get('SIZE', '1024x576').split('x')]; SPP = int(os.environ.get('SPP', 20)); TH = int(os.environ.get('TH', 1)); FORCE = os.environ.get('FORCE')
ids = [i for i in spec.V if A[0] == 'all' or any(i == q or i.startswith(q + '-') for q in A[0].split(','))]
if len(A) > 1: k, n = map(int, A[1].split('/')); ids = ids[k::n]
for i in ids:
    f = f'{OUT}{i}.png'
    if os.path.exists(f) and not FORCE: continue
    hook, fn, kw = spec.V[i][:3]; t = time.time()
    try:
        reset('/root/bl/c172.blend'); q = getattr(plk, fn)(**kw) if isinstance(fn, str) else fn(plk); C.scene.render.threads_mode = 'FIXED'; C.scene.render.threads = TH; render(f + '.tmp.png', W, H, SPP, look=q['look'], exp=q['exp']); os.replace(f + '.tmp.png', f); print('OK', i, round(time.time() - t, 1), flush=True)
    except Exception as e: import traceback; print('BAD', i, repr(e)[:300], traceback.format_exc()[-500:], flush=True)
