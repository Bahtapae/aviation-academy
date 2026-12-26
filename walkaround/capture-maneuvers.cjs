// The still pictures of Section 12, taken from its own 3D picture:
//   ../maneuvers/pics/part<1-17>.webp   the first page of Study shows one for each part
//   ../maneuvers/pics/<step>.webp      every exercise with a 3D picture, for a computer that cannot show 3D
// Run from walkaround/, with maneuvers/ built and `python3 -m http.server 8765` at the root of the repo: [BASE=http://localhost:8765] node capture-maneuvers.cjs [parts] [step ... | 10 = all steps of part 10]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'maneuvers', 'pics'), only = process.argv.slice(2);
const webp = (png, out, w, h, q) => { const tmp = out + '.png'; fs.writeFileSync(tmp, png); execFileSync('python3', ['-c', 'import sys;from PIL import Image,ImageOps;i=Image.open(sys.argv[1]).convert("RGB");w=int(sys.argv[3]);h=int(sys.argv[4]) or round(i.height*w/i.width);ImageOps.fit(i,(w,h),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=int(sys.argv[5]),method=6)', tmp, out, `${w}`, `${h}`, `${q}`]); fs.unlinkSync(tmp); return Math.round(fs.statSync(out).size / 1024); };
// for each part: a flight at one second, or the picture of one of its exercises
const PARTS = {
  1: { flight: 'steepR', at: 'steady+2', view: 'side', v: { d: .82, lift: .5 } }, 2: { flight: 'powerOn', at: 'stall', view: 'side', v: { d: .8 } }, 3: 'use', 4: 'gs', 5: { flight: 'slip', at: 'slip+7', ground: 'strip', view: 'chase', v: { d: .95 } },
  6: { flight: 'shortOff', at: 'fifty-2.2', ground: 'short', view: 'chase', v: { d: 1.05, lift: .8 } }, 7: 'stay', 8: 'one80', 9: { flight: 'noseLow', at: 'see', view: 'side', v: { d: .85 } },
  10: { flight: 'level', at: 9, view: 'quarter', v: { d: .8 } }, 11: { flight: 'taxi', at: 'hold+1', ground: 'port', sample: null, view: 'chase', v: { yaw: 38, d: .95 } }, 12: { flight: 'normalOff', at: 'off+2.2', ground: 'port', view: 'quarter', v: { d: .95 } }, 13: 'sides',
  14: { flight: 'normalLand', at: 'touch-.6', ground: 'port', view: 'quarter', v: { d: .85 } }, 15: { flight: 'slow', at: 'slow+4', view: 'side', v: { d: .8 } }, 16: { flight: 'spinL', at: 10.4, view: 'side', v: { d: .95 } }, 17: { flight: 'descent', at: 'fast+2', view: 'chase', v: { d: .9, tilt: 14 } },
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto((process.env.BASE || 'http://localhost:8765') + '/maneuvers/index.html#study'); await p.waitForFunction(() => window.__mn);
  await p.addStyleTag({ content: '.s3-hud,.s3-cap,.s3-fly,.s3-load,.s3-still{display:none!important}' });
  const steps = await p.evaluate(() => { __mn.stage().manual(true); return __mn.PARTS.flatMap((P) => P.steps.map((s) => [P.id, s.id])); });
  const open = async (part, id) => { await p.evaluate(([a, s]) => { location.hash = `#study/${a}/${s}`; }, [part, id]); await p.waitForTimeout(120); const is = await p.evaluate(() => { const c = document.querySelector('.is3d .s3-gl'); return !!c && c.clientHeight > 60 && getComputedStyle(c).visibility !== 'hidden'; }); if (is) await p.evaluate(async () => { const S = __mn.stage(); await S.load(); S.size(); S.V.touch(); S.tick(.016); }); return is; };
  // two exercises show only the instruments first, and the airplane with the answer
  const answer = async () => p.evaluate(async () => { const S = __mn.stage(); if (!document.querySelector('.is3d') || !/^read-/.test(__mn.study.state().step)) return false; await S.load(); __mn.study.solve(0); for (let i = 0; i < 12; i++) S.tick(.1); S.size(); return true; });
  const shot = async (out, w, h, q) => { await p.waitForTimeout(150); await p.evaluate(() => { const S = __mn.stage(); S.V.touch(); S.tick(.016); }); const png = await p.locator('.s3-gl').screenshot({ type: 'png' }); console.log(path.basename(out), webp(png, out, w, h, q), 'KB'); };
  if (!only.length || only.includes('parts')) for (const [i, c] of Object.entries(PARTS)) { if (only.length > 1 && only.includes('parts') && !only.includes(i)) continue; const id = typeof c === 'string' ? c : 'same', part = steps.find((s) => s[1] === id)[0]; await open(part, id); if (typeof c !== 'string') await p.evaluate((x) => { __mn.stage().show({ hud: [], views: [], ...x }); }, c); await shot(path.join(OUT, `part${i}.webp`), 960, 600, 78); }
  if (!only.includes('parts')) for (const [part, id] of steps) if ((!only.length || only.includes(id) || only.includes(String(part))) && (await open(part, id) || await answer())) await shot(path.join(OUT, id + '.webp'), 800, 0, 70);
  await b.close();
})();
