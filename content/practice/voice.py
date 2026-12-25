"""The voices of the oral exam: the examiner says every question, and a second voice reads the good answer.

    KOKORO_DIR=<folder with kokoro-v1.0.onnx and voices-v1.0.bin> python3 content/practice/voice.py [q|a] [ids ...]

Reads assets/practice/oral.json (made by scripts/build-practice.mjs) and writes assets/practice/voice/<id>q.mp3 and <id>a.mp3.
A line is spoken again only when its words or its voice changed (a small file .<id> next to it keeps what was said; not in git). Same model and the
same pronunciation list as the course videos (content/flight-planning/videos/tools/narrate.py, pronounce.json).
"""
import json, os, re, subprocess, sys
import soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(ROOT, 'assets/practice/voice')
sys.path.insert(0, os.path.join(ROOT, 'content/flight-planning/videos/tools'))
from narrate import spoken, trim
VOICE = {'q': ('am_michael', .92), 'a': ('af_heart', .9)}
# what the examiner says around the questions
EXTRA = {'hello': 'Good morning. Please sit down. I will ask you some questions about flying. Take your time, and answer out loud, in your own words. If you do not know something, say so, and tell me where you would look it up. Let us begin.',
         'bye': 'Thank you. That was my last question. Let us look at how it went.'}
D = 'zero one two three four five six seven eight nine'.split()
digits = lambda m: ' '.join(D[int(c)] for c in m.group(0) if c.isdigit())
def say(t):
    t = re.sub(r'\b(\d)(\d)(\d)\.(\d)\b', lambda m: ' '.join(D[int(c)] for c in m.groups()[:3]) + ' point ' + D[int(m.group(4))], t)
    t = t.replace('0.04', 'zero point zero four').replace('1 800 W X BRIEF', 'one eight hundred, W, X, brief').replace('100 low lead', 'one hundred low led').replace('PAPI', 'pappy').replace('CTAF', 'C-taff')
    t = re.sub(r'\b(7[67]00|1853)\b', digits, t); t = re.sub(r'(?<=runway )\d\d\b', digits, t)
    t = re.sub(r'\buses\b', 'yoozes', re.sub(r'\buse\b', 'yooz', t)); t = re.sub(r'\bclose it\b', 'cloze it', t); return t.replace('nobody lives', 'nobody livz').replace('VOR', 'V-O-R')
def main():
    only = [a for a in sys.argv[1:] if a not in 'qa']; kinds = [a for a in sys.argv[1:] if a in 'qa'] or ['q', 'a']
    lines = [(q['id'] + k, k, q['q' if k == 'q' else 'g']) for q in json.load(open(os.path.join(ROOT, 'assets/practice/oral.json')))['q'] for k in 'qa'] + [(i, 'q', t) for i, t in EXTRA.items()]
    terms = json.load(open(os.path.join(ROOT, 'content/flight-planning/videos/pronounce.json'), encoding='utf-8'))['terms']
    os.makedirs(OUT, exist_ok=True); from kokoro_onnx import Kokoro; K = None
    for i, k, text in lines:
        if k not in kinds or (only and i not in only and i[:-1] not in only): continue
        log = os.path.join(OUT, '.' + i); voice, speed = VOICE[k]; words = spoken(say(text), terms); key = f'{voice} {speed} {words}'; mp3 = os.path.join(OUT, i + '.mp3')
        if os.path.exists(mp3) and os.path.exists(log) and open(log, encoding='utf-8').read() == key: continue
        K = K or Kokoro(os.path.join(os.environ['KOKORO_DIR'], 'kokoro-v1.0.onnx'), os.path.join(os.environ['KOKORO_DIR'], 'voices-v1.0.bin'))
        a, sr = K.create(words, voice=voice, speed=speed, lang='en-us'); wav = f'/tmp/oral-{i}.wav'; sf.write(wav, trim(a, sr), sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-18:TP=-2:LRA=9,aresample=24000,apad=pad_dur=0.15', '-ac', '1', '-b:a', '32k', mp3], check=True)
        os.remove(wav); open(log, 'w', encoding='utf-8').write(key); print(i, round(len(a) / sr, 1), flush=True)
if __name__ == '__main__': main()
