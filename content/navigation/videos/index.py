"""Builds content/navigation/videos/index.json, the list the Section 9 (Charts and navigation) video player reads
(assets/basics-videos.js, AANavigationVideos, on the course page #/course/navigation).

    python3 content/navigation/videos/index.py

Fifteen parts of five videos, from zero, in teaching order. As in Sections 4 to 8 the video files are not in the repo: they
are on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts
stay here. A part is listed once its five videos are finished (their meta.json) and playable (an address in bunny.json for
that same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as
placeholders. "try" opens the matching Study activity on the Section 9 page.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-start', 'Start here: where, which way, how long', '#study/1'),
           (2, '02-chart', 'The chart is a picture of the ground', '#study/1'),
           (3, '03-symbols', 'Symbols, airports and checkpoints', '#study/1'),
           (4, '04-plotter', 'Measure your line: course and distance', '#study/1'),
           (5, '05-wind', 'What the wind does to you', '#study/2'),
           (6, '06-compass', 'From the chart to the compass', '#study/2'),
           (7, '07-time-fuel', 'Time, speed and fuel', '#study/3'),
           (8, '08-e6b', 'The flight computer', '#study/3'),
           (9, '09-before', 'Before you go: altitude and the navigation log', '#study/4'),
           (10, '10-fly', 'Fly the leg', '#study/4'),
           (11, '11-where', 'Where am I? Practice from the window', '#explore'),
           (12, '12-vor', 'The VOR: read it', '#study/5'),
           (13, '13-vor-fly', 'The VOR: fly it', '#study/5'),
           (14, '14-gps-radar', 'GPS, and help by radar', '#study/5'),
           (15, '15-divert-lost', 'Change of plan, lost, and the whole trip', '#study/6')]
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
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'navigation/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 9, Charts and navigation. Built by content/navigation/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
