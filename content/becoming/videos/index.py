"""Builds content/becoming/videos/index.json, the list the Section 1 (Becoming a private pilot) video player reads
(assets/basics-videos.js, AABecomingVideos, on course/becoming/).

    python3 content/becoming/videos/index.py

Six parts of five videos, from zero, in teaching order. As in Sections 4 to 10 the video files are not in the repo: they are
on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts stay
here. A part is listed once its five videos are finished (their meta.json) and playable (an address in bunny.json for that
same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as placeholders.
"try" opens the same part of Section 1's Study (becoming/).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-start', 'Start here: what a private pilot may do', '#study/1'),
           (2, '02-papers', 'Your own papers, and the medical', '#study/2'),
           (3, '03-current', 'Stay allowed to fly', '#study/3'),
           (4, '04-airplane', 'The airplane’s papers and inspections', '#study/4'),
           (5, '05-repairs', 'Something is broken, and small repairs', '#study/5'),
           (6, '06-report', 'After an accident', '#study/6')]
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
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'becoming/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 1, Becoming a private pilot. Built by content/becoming/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
