// prints the token keys of report ids, e.g. node wxtok.mjs S1.m1753 (used by scanwx.py)
import { rep } from '../../../../walkaround/src/wx/data.js';
const tokKey = (t, all) => { if (t.kind === 'sky' || t.kind === 'wx' || t.kind === 'rvr' || t.kind === 'other') return t.kind + all.filter((x) => x.kind === t.kind && x.i < t.i && x.gi === t.gi).length; return t.kind; };
for (const id of process.argv.slice(2)) { const r = rep(id); console.log(id, r.kind, r.tokens.map((t) => (r.kind === 'taf' ? (t.gi < 0 || t.kind === 'valid' ? t.kind : `g${t.gi}.${tokKey(t, r.tokens)}`) : tokKey(t, r.tokens)) + '=' + t.raw).join('  ')); }
