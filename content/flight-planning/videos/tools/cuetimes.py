"""When each word of a voiced line starts, read from the voice model itself.

A cue ("the label comes at the word 'cleared'") needs the time at which the words before it end. make.py used to voice those
words once more, alone, and measure them, which took four times as long as the line. The voice model decides how long every sound
lasts before it makes the audio, so that part of the model is kept as a small model of its own (kokoro-dur.onnx) and asked for the
same line: its lengths add up to exactly the length of the audio.

    python3 cuetimes.py            makes kokoro-dur.onnx next to kokoro-v1.0.onnx in KOKORO_DIR (needs the onnx package)

Without that file make.py measures the words as before."""
import difflib, os, sys
import numpy as np

FRAME = 600                          # samples in one step of the model
LENGTHS = '/encoder/Clip_output_0'   # the rounded length of each sound, at least 1 step
END = ' .,!?;:—…"“”()'


def path(): return os.path.join(os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')), 'kokoro-dur.onnx')


class Timed:
    """A Kokoro voice that also tells when each sound of the last line ends"""
    def __init__(self, kokoro):
        import onnxruntime as ort
        self.k, self.made = kokoro, []; self.net = ort.InferenceSession(path(), providers=['CPUExecutionProvider']); infer = kokoro._infer
        def keep(tokens, style, speed):
            r = infer(tokens, style, speed); self.made.append((tokens, style, speed, r[0])); return r
        kokoro._infer = keep

    def sounds(self, text):
        t = self.k.tokenizer; return ''.join(c for c in ' '.join(t.phonemize(text, 'en-us').split()) if c in t.vocab)

    def ends(self, text, audio, sr):
        """[the line's sounds, the second at which each ends in `audio`], or None when the line was voiced in more than one piece"""
        made, self.made = self.made, []
        if len(made) != 1: return None
        tokens, style, speed, raw = made[0]; s = self.sounds(text)
        d = self.net.run(None, {'tokens': np.array([[0, *tokens, 0]], np.int64), 'style': np.asarray(style, np.float32), 'speed': np.array([self.k._speed_value(speed)], np.float32)})[0].ravel()
        first = np.flatnonzero(raw[:len(raw) - 200] == audio[0]); lead = next((i for i in first if np.array_equal(raw[i:i + 200], audio[:200])), None)   # the silence that was cut off
        if lead is None or len(s) != len(tokens) or d.sum() * FRAME != len(raw): return None
        return [s, [round(float(x), 3) for x in (np.cumsum(d)[1:-1] * FRAME - lead) / sr]]

    def at(self, ends, words):
        """The second at which `words`, the start of the line, end (before the pause of a comma or a full stop); None if they are not found"""
        s, t = ends; p = self.sounds(words).rstrip(END)
        if not p: return 0.0
        n = len(p)
        if not s.startswith(p):          # a word can sound a little different at the end of a phrase: count the words, then compare
            k = p.count(' '); cut = [i for i, c in enumerate(s) if c == ' '] + [len(s)]
            if k >= len(cut): return None
            n = len(s[:cut[k]].rstrip(END))
            if difflib.SequenceMatcher(None, p, s[:n], autojunk=False).ratio() < .9: return None
        return t[n - 1]


if __name__ == '__main__':
    import onnx
    from onnx.utils import Extractor
    onnx.save(Extractor(onnx.load(os.path.join(os.path.dirname(path()), 'kokoro-v1.0.onnx'))).extract_model(['tokens', 'style', 'speed'], [LENGTHS]), path()); print('wrote', path())
