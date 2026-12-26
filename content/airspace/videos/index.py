"""Builds content/airspace/videos/index.json, the list the Section 8 (Airspace and the rules of the air) video player reads
(assets/basics-videos.js, AAAirspaceVideos, on the course page #/course/airspace).

    python3 content/airspace/videos/index.py

Fourteen parts of five videos, from zero, in teaching order. As in Sections 4 to 6 the video files are not in the repo: they
are on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts
stay here. A part is listed once its five videos are finished (their meta.json) and playable (an address in bunny.json for
that same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as
placeholders. "try" opens the matching Study activity on the Section 8 page.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '01-start', 'Start here: rooms you cannot see', '#study/1'),
           (2, '02-g-and-e', 'Class G and Class E', '#study/1'),
           (3, '03-class-d', 'Class D: the airport with a tower', '#study/1'),
           (4, '04-class-c', 'Class C: two layers', '#study/1'),
           (5, '05-class-b', 'Class B: the busiest airports', '#study/1'),
           (6, '06-class-a', 'Class A, equipment and speed', '#study/1'),
           (7, '07-chart', 'Reading airspace on the chart', '#study/1'),
           (8, '08-weather', 'How far from clouds', '#study/2'),
           (9, '09-airport-weather', 'Weather at airports', '#study/2'),
           (10, '10-special', 'Special places: restricted, prohibited, military', '#study/3'),
           (11, '11-notams', 'News of the day: NOTAMs and TFRs', '#study/3'),
           (12, '12-rules', 'Rules of the air: how high, how low, who goes first', '#study/4'),
           (13, '13-flights', 'Your flight: go, ask first, or stay out', '#study/5'),
           (14, '14-intercept', 'A military airplane beside you', '#study/6'),
           (15, '15-show', 'Aerobatics, parachutes, dropping things', '#study/7')]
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
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'airspace/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 8, Airspace and the rules of the air. Built by content/airspace/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': 5 * len(MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
