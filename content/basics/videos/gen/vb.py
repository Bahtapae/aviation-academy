"""Helpers to write a module video's video.json (scratch builder; the video.json files are the source of truth)."""
import json, os, re

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
VIDROOT = os.path.join(REPO, 'content/flight-planning/videos')


class Video:
    def __init__(self, folder, id, module, n, type, title, music=0, poster=None, verify=None):
        self.folder, self.lines = folder, {}
        self.V = {'id': id, 'module': module, 'n': n, 'type': type, 'title': title, 'music': music, 'poster': poster, 'verify': verify or [], 'shots': []}

    def line(self, id, text, *cite, gap=None):
        assert id not in self.lines, id
        self.lines[id] = text
        d = {'id': id, 'text': text, 'cite': list(cite)}
        if gap is not None: d['gap'] = gap
        return d

    def cue(self, id, upto=None, off=0):
        """'@id' (line start), '@id$' (end), or '@id>…' up to and including the first occurrence of `upto` in the line."""
        if upto is None: s = '@' + id
        elif upto == '$': s = '@' + id + '$'
        else:
            text = self.lines[id]; i = text.find(upto)
            if i < 0: raise SystemExit(f'cue: {upto!r} not in line {id}: {text!r}')
            s = '@' + id + '>' + text[:i + len(upto)]
        if off: s += ('+' if off > 0 else '') + str(round(off, 3))
        return s

    def shot(self, kind, chapter, about, demo, cfg, lines, sfx=None, **kw):
        s = {'kind': kind, 'chapter': chapter, 'about': about, 'demo': demo, 'cfg': cfg, **kw, 'lines': lines}
        if sfx: s['sfx'] = sfx
        self.V['shots'].append(s); return s

    def save(self):
        d = os.path.join(VIDROOT, self.folder); os.makedirs(d, exist_ok=True)
        if self.V['poster'] is None: self.V.pop('poster')
        json.dump(self.V, open(os.path.join(d, 'video.json'), 'w'), indent=1, ensure_ascii=False)
        print('wrote', os.path.join(d, 'video.json'))


def item(t, head, body=None, **kw):
    d = {'t': t, 'head': head}
    if body: d['body'] = body
    d.update(kw); return d


def board(kicker, title, items, layout='grid', cols=2, sub=None, out=None):
    c = {'kicker': kicker, 'title': title, 'layout': layout, 'cols': cols, 'items': items}
    if sub: c['sub'] = sub
    if out is not None: c['out'] = out
    return c


def key(t, view='keep', spot='keep', move=None, do=None):
    k = {'t': t}
    if view != 'keep': k['view'] = view
    if spot != 'keep': k['spot'] = spot
    if move is not None: k['move'] = move
    if do: k['do'] = do
    return k


def tour(page, keys, css=None):
    c = {'page': page, 'keys': keys}
    if css: c['css'] = css
    return c


# 3D building blocks ---------------------------------------------------------------------------------------------
ALL3 = {'pilot': 1, 'front': 1, 'rearL': 1, 'rearR': 0}
BAGS3 = [{'id': 'duffel', 'at': 'b1'}, {'id': 'carryon', 'at': 'b1'}, {'id': 'backpack', 'at': 'b1'}]
LOAD_FULL = {'seats': ALL3, 'bags': BAGS3, 'fuelGal': 44}
LOAD_EMPTY = {'seats': {'pilot': 0, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 44}
LOAD_PILOT = {'seats': {'pilot': 1, 'front': 0, 'rearL': 0, 'rearR': 0}, 'bags': [], 'fuelGal': 44}
WARM = 'saturate(1.05) sepia(.05)'


def flight(place, cam, load=None, **kw):
    c = {'place': place, 'fly': {'v': 55}, 'prop': 2100, 'load': load or {'seats': ALL3, 'bags': [], 'fuelGal': 44}, 'cam': cam}
    c.update(kw); return c


WIND = [{'name': 'wind', 'at': 0, 'gain_db': -16, 'duck_db': -4}]
CRUISE = [{'name': 'cruise', 'at': 0, 'gain_db': -19, 'duck_db': -6}]
