"""Builds content/maneuvers/videos/index.json, the list the Section 12 (Flying exercises) video player reads
(assets/basics-videos.js, AAManeuversVideos, on course/maneuvers/).

    python3 content/maneuvers/videos/index.py

Nine parts of five videos, from zero, in teaching order. As in Sections 1 and 4 to 10 the video files are not in the repo: they are
on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts stay
here. A part is listed once its five videos are finished (their meta.json) and playable (an address in bunny.json for that
same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as placeholders.
"try" opens the same part of Section 12's Study (maneuvers/).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-steep', 'Steep turns', '#study/1'),
           (2, '02-stalls', 'Stalls with power, and in turns', '#study/2'),
           (3, '03-rectangle', 'The rectangular course', '#study/3'),
           (4, '04-circles', 'Circles and S-turns over the ground', '#study/4'),
           (5, '05-slip', 'The forward slip, and wind from the side', '#study/5'),
           (6, '06-short', 'The short field', '#study/6'),
           (7, '07-soft', 'The soft field', '#study/7'),
           (8, '08-instruments', 'Only the instruments', '#study/8'),
           (9, '09-unusual', 'Unusual attitudes', '#study/9')]
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    bunny = json.load(open(os.path.join(HERE, 'bunny.json'))) if os.path.exists(os.path.join(HERE, 'bunny.json')) else {}
    mods, coming = [], []
    for n, folder, name, step in MODULES:
        if not os.path.exists(os.path.join(HERE, folder, 'v1', 'video.json')):
            coming.append({'n': n, 'name': name}); continue
        vids = []
        for k in range(1, 6):
            d = os.path.join(HERE, folder, f'v{k}'); rel = f'{folder}/v{k}'
            meta, vj = os.path.join(d, 'meta.json'), os.path.join(d, 'video.json')
            if os.path.exists(meta) :
                M = json.load(open(meta)); B = bunny.get(M['id'], {})
                # the hosted copy must be this render (same length), or the captions and chapters would not match
                if B.get('url') and B.get('encoded') and abs(B.get('length', 0) - M['length']) < 0.05:
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], 'url': B['url'], 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            V = json.load(open(vj))
            vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                         'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]})
        if any(q['status'] != 'ready' for q in vids) and not os.environ.get('DRAFT'):
            coming.append({'n': n, 'name': name}); continue
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'maneuvers/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 12, Flying exercises. Built by content/maneuvers/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
