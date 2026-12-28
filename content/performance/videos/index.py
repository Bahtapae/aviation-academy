"""Builds content/performance/videos/index.json, the list the Section 5 (Weight, Balance and Performance) video player reads
(assets/basics-videos.js, AAPerformanceVideos, on the course page #/course/performance).

    python3 content/performance/videos/index.py

Six modules of five videos. Unlike Sections 2 and 3, the video files are NOT in the repo: the GitHub Pages site is close
to its 1 GB limit, so they are hosted on Bunny Stream (library "Aviation Academy videos"). bunny.json, written by
gen/upload.py, maps each video id to its Bunny guid and its MP4 address. Captions (VTT), posters and transcripts stay
here. For each module whose folder exists:
  ready     the finished video (its meta.json) AND an MP4 address in bunny.json: file names, length, chapters, transcript
  scripted  otherwise: the player shows the script as its placeholder
Modules without a folder yet are listed under "coming". READY_UPTO=N (environment) lists modules after N as scripted.
"try" opens the matching lesson on the Section 5 page. Made with the Section 11 tools
(content/flight-planning/videos/tools/make.py) and the same brief.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-weight', 'Weight, arm and moment', 'arm/0'),
           (2, '02-balance', 'The CG envelope and moving weight', 'sheet/0'),
           (3, '03-air', 'Pressure altitude and density altitude', 'air/0'),
           (4, '04-distance', 'Takeoff and landing distance', 'takeoff/0'),
           (5, '05-climb-decide', 'Climb, cruise and the departure decision', 'climb/0'),
           (6, '06-faa-charts', 'The FAA’s crosswind and cruise charts', 'faa/0')]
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
            if os.path.exists(meta) and n <= int(os.environ.get('READY_UPTO', '99')):
                M = json.load(open(meta)); B = bunny.get(M['id'], {})
                # the hosted copy must be this render (same length), or the captions and chapters would not match
                if B.get('url') and B.get('encoded') and abs(B.get('length', 0) - M['length']) < 0.05:
                    vids.append({'id': M['id'], 'n': k, 'type': M['type'], 'title': M['title'], 'status': 'ready', 'dir': rel, 'mp4': M['mp4'], 'url': B['url'], 'vtt': M['vtt'],
                                 'length': M['length'], 'chapters': M['chapters'], 'transcript': M['transcript']}); continue
            V = json.load(open(vj))
            vids.append({'id': V['id'], 'n': k, 'type': V['type'], 'title': V['title'], 'status': 'scripted', 'dir': rel,
                         'script': [{'kind': s['kind'], 'chapter': s.get('chapter', ''), 'lines': [shown(L['text']) for L in s['lines']]} for s in V['shots']]})
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'performance/#study/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 5, Weight, Balance and Performance. Built by content/performance/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
