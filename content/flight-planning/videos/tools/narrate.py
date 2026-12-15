"""Narration for the module videos: Kokoro-82M (Apache-2.0) through kokoro-onnx, with the voice settings and the
pronunciation list of STYLE.md.

    python3 narrate.py lines.json OUTDIR [--models DIR] [--voice af_heart] [--speed 0.8]

lines.json: [{"id": "n1", "text": "Every bag ...", "marks": ["Load it wrong, and the balance point moves"]}, ...]
  text   the script line exactly as the captions show it. {shown|said} picks what the captions show and what the voice
         says, e.g. "heading {276|two seven six}" (AIM 4-2-10: headings are spoken digit by digit).
  marks  optional prefixes of the line; the time the voice needs to say each one is written out, so a TEACH shot can
         time an event to a word (the model has no word timings, so the prefix is spoken on its own and measured).
Writes OUTDIR/<id>.wav (24 kHz mono float, trimmed to the speech) and OUTDIR/lines.json with each line's length,
caption text, spoken text and marks. Models: kokoro-v1.0.onnx and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 (sha256 in STYLE.md).
"""
import argparse, json, os, re
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = re.compile(r'\{([^|{}]*)\|([^|{}]*)\}')

def shown(t): return MARK.sub(lambda m: m.group(1), t)

def spoken(t, terms):
    t = MARK.sub(lambda m: m.group(2), t)
    for e in sorted(terms, key=lambda e: -len(e['write'])):
        if e['say'] != e['write']:
            t = re.sub(r'(?<![\w-])' + re.escape(e['write']) + r'(?![\w-])', e['say'], t)
    return t

def trim(a, sr, floor_db=-45):
    # keep the speech: from one 20 ms window before the first window above floor_db to one after the last
    win = int(0.02 * sr); e = np.array([np.sqrt(np.mean(a[j:j + win] ** 2)) for j in range(0, len(a) - win, win)])
    on = np.where(e > 10 ** (floor_db / 20))[0]
    return a[max(0, on[0] * win - win): min(len(a), (on[-1] + 2) * win)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('lines'); ap.add_argument('out')
    ap.add_argument('--models', default=os.environ.get('KOKORO_DIR', os.path.join(HERE, 'models')))
    ap.add_argument('--voice', default='af_heart'); ap.add_argument('--speed', type=float, default=0.8)
    A = ap.parse_args()
    terms = json.load(open(os.path.join(HERE, '..', 'pronounce.json'), encoding='utf-8'))['terms']
    k = Kokoro(os.path.join(A.models, 'kokoro-v1.0.onnx'), os.path.join(A.models, 'voices-v1.0.bin'))
    os.makedirs(A.out, exist_ok=True); out = []
    for L in json.load(open(A.lines, encoding='utf-8')):
        say = spoken(L['text'], terms)
        a, sr = k.create(say, voice=A.voice, speed=A.speed, lang='en-us'); a = trim(a, sr)
        sf.write(os.path.join(A.out, L['id'] + '.wav'), a, sr, subtype='FLOAT')
        rec = {'id': L['id'], 'caption': shown(L['text']), 'spoken': say, 'sec': round(len(a) / sr, 3),
               'words': len(shown(L['text']).split()), 'voice': A.voice, 'speed': A.speed}
        for pre in L.get('marks', []):
            b, _ = k.create(spoken(pre, terms), voice=A.voice, speed=A.speed, lang='en-us')
            rec.setdefault('marks', {})[shown(pre)] = round(len(trim(b, sr)) / sr - 0.04, 3)
        out.append(rec); print(json.dumps(rec, ensure_ascii=False))
    json.dump(out, open(os.path.join(A.out, 'lines.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

if __name__ == '__main__':
    main()
