"""Builds content/airports/videos/index.json, the list the Section 7 (Airports and radio communication) video player reads
(assets/basics-videos.js, AAAirportsVideos, on the course page #/course/airports).

    python3 content/airports/videos/index.py

Fifteen parts in teaching order: three about the airport itself (paint, signs and lights, 12 videos), one about runway mistakes (after Tower), eleven of five videos about
the radio. The number of a part is its place in the list; the folder numbers and video ids are older and stay, because students' progress
is saved under the ids. As in Sections 4 to 6 the video files are not in the repo: they
are on Bunny Stream, and bunny.json (gen/upload.py) maps each video id to its MP4 address. Captions, posters and transcripts
stay here. A part is listed once all its videos are finished (their meta.json) and playable (an address in bunny.json for
that same render); until then it is under "coming". DRAFT=1 lists the unfinished parts too, with their scripts as
placeholders. "try" opens the matching Study activity on the Section 7 page.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MODULES = [(1, '12-paint', 'Paint on the ground', '#study/windshield/1'),
           (2, '13-signs', 'Signs beside the taxiway', '#study/locate/1'),
           (3, '14-lights', 'Lights', '#study/night/1'),
           (4, '01-radio', 'How an airplane radio works', '#study/call/1'),
           (5, '02-language', 'The language', '#study/call/1'),
           (6, '03-call', 'Building a call', '#study/call/1'),
           (7, '04-who', 'Who you talk to', '#study/call/1'),
           (8, '05-ground', 'Taxi with Ground', '#study/clearance/1'),
           (9, '06-tower', 'Tower: from takeoff to landing', '#study/authorized/1'),
           (10, '15-runway', 'Runway mistakes', '#study/runway/1'),
           (11, '07-approach', 'Transponder, Approach and traffic', '#study/traffic/1'),
           (12, '08-no-tower', 'Airports with no tower', '#study/nontowered/1'),
           (13, '09-trouble', 'When something goes wrong', '#study/unclear/1'),
           (14, '10-more', 'What else you will hear', '#study/traffic/1'),
           (15, '11-flights', 'Whole flights by radio', '#flight')]
COUNT = lambda folder: len([k for k in range(1, 6) if os.path.exists(os.path.join(HERE, folder, f'v{k}', 'video.json'))])
shown = lambda t: re.sub(r'\{([^|{}]*)\|[^{}]*\}', r'\1', t)


def main():
    bunny = json.load(open(os.path.join(HERE, 'bunny.json'))) if os.path.exists(os.path.join(HERE, 'bunny.json')) else {}
    mods, coming = [], []
    for n, folder, name, step in MODULES:
        if not os.path.exists(os.path.join(HERE, folder, 'v1', 'video.json')):
            coming.append({'n': n, 'name': name}); continue
        vids = []
        for k in range(1, COUNT(folder) + 1):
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
        mods.append({'n': n, 'folder': folder, 'name': name, 'try': f'airports/{step}', 'videos': vids})
    out = os.path.join(HERE, 'index.json')
    json.dump({'v': 1, 'about': 'The videos of Section 7, Airports and radio communication: the airport itself, then the radio. Built by content/airports/videos/index.py; video files on Bunny Stream; every script is pending CFI review.',
               'total': sum(COUNT(m[1]) for m in MODULES), 'modules': mods, 'coming': coming}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(out, {s: sum(v['status'] == s for m in mods for v in m['videos']) for s in ('ready', 'scripted')}, 'coming', [m['n'] for m in coming])


if __name__ == '__main__':
    main()
