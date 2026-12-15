"""Assembles a module video from its shots, captions and mixed audio with ffmpeg.

    python3 assemble.py edit.json

edit.json (paths relative to it):
  {"out": "sample.mp4", "fps": 30, "xfade": 0.5, "audio": "audio/mix.wav", "burn_captions": true,
   "shots": [{"kind": "SCENE", "file": "clips/scene1.mp4", "from": 0.0, "len": 6.25, "placeholder": "cards/scene1.png"},
             {"kind": "TEACH", "file": "teach.mp4", "len": 7.5},
             {"kind": "END",   "file": "endcard.mp4", "len": 2.25}],
   "captions": [{"png": "cards/cap1.png", "start": 0.7, "end": 5.4}]}
Every cut is the one transition of STYLE.md: a 0.5 s dissolve centred on the cut, so each shot except the last runs
0.25 s past its cut and each shot except the first starts 0.25 s before it. A SCENE whose clip is missing uses its
placeholder card with the same slow push-in. Output: 1920x1080, 30 fps, H.264 (yuv420p), AAC 48 kHz, faststart.
"""
import json, os, subprocess, sys

def main(edit_path):
    E = json.load(open(edit_path)); d = os.path.dirname(os.path.abspath(edit_path)); P = lambda p: p if p.startswith('/') else os.path.join(d, p)
    fps, xf = E.get('fps', 30), E.get('xfade', 0.5)
    args, filt, used = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'], [], []
    for i, s in enumerate(E['shots']):
        L = s['len']
        if os.path.exists(P(s['file'])):
            args += ['-ss', str(s.get('from', 0)), '-t', str(L + 0.2), '-i', P(s['file'])]
            filt.append(f"[{i}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps={fps},trim=0:{L},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[v{i}]")
            used.append(s['file'])
        else:
            n = int(round(L * fps))
            args += ['-loop', '1', '-framerate', str(fps), '-t', str(L), '-i', P(s['placeholder'])]
            # the slow push-in of STYLE.md (4% over the shot), drawn on a 4x frame so it does not shimmer
            filt.append(f"[{i}:v]scale=7680:4320,zoompan=z='1+0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps={fps},trim=0:{L},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[v{i}]")
            used.append(s['placeholder'] + ' (placeholder)')
    k = len(E['shots']); cur, t = 'v0', E['shots'][0]['len']
    for i in range(1, k):
        off = t - xf; filt.append(f"[{cur}][v{i}]xfade=transition=fade:duration={xf}:offset={off:.3f}[x{i}]"); cur = f'x{i}'; t = off + E['shots'][i]['len']
    total = t
    if E.get('burn_captions'):
        for j, c in enumerate(E.get('captions', [])):
            args += ['-i', P(c['png'])]; idx = k + j
            filt.append(f"[{cur}][{idx}:v]overlay=0:0:enable='between(t,{c['start']},{c['end']})'[c{j}]"); cur = f'c{j}'
    args += ['-i', P(E['audio'])]; ai = k + (len(E.get('captions', [])) if E.get('burn_captions') else 0)
    args += ['-filter_complex', ';'.join(filt), '-map', f'[{cur}]', '-map', f'{ai}:a', '-t', f'{total:.3f}',
             '-c:v', 'libx264', '-preset', E.get('preset', 'slow'), '-crf', str(E.get('crf', 18)), *(['-tune', E['tune']] if E.get('tune') else []), '-pix_fmt', 'yuv420p', '-r', str(fps), '-profile:v', 'high',
             '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', P(E['out'])]
    subprocess.run(args, check=True)
    fix_aac_peaks(P(E['out']), P(E['audio']))
    print(json.dumps({'out': E['out'], 'length': round(total, 3), 'shots': used}))


def true_peak(f):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    tail = err[err.rfind('True peak:'):]
    return float(tail.split('Peak:')[1].split('dBFS')[0])


def fix_aac_peaks(out, audio, limit=-1.0):
    """ffmpeg's own AAC encoder (default 'twoloop' coder) can put a short click above 0 dBFS into a mix that is clean
    (fp-02-v1: mix -1.9 dBTP, MP4 +4.2 dBTP at 0:21.8). Measure the MP4; if it is over, encode the audio again with the
    'fast' coder from the clean mix (the video is copied, not re-encoded) and refuse the file if that is still over."""
    tp = true_peak(out)
    if tp <= limit:
        return
    tmp = out + '.fix.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac',
                    '-aac_coder', 'fast', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', tmp], check=True)
    tp2 = true_peak(tmp)
    print(json.dumps({'aac_peak_fix': out, 'before_dbtp': tp, 'after_dbtp': tp2}))
    if tp2 > limit:
        os.remove(tmp)
        raise SystemExit(f'audio true peak {tp2} dBTP after re-encode: check the mix')
    os.replace(tmp, out)

if __name__ == '__main__':
    main(sys.argv[1])
