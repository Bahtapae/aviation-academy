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
             '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(fps), '-profile:v', 'high',
             '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', P(E['out'])]
    subprocess.run(args, check=True)
    print(json.dumps({'out': E['out'], 'length': round(total, 3), 'shots': used}))

if __name__ == '__main__':
    main(sys.argv[1])
