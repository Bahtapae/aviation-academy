// The pictures people see when somebody shares a link to the site: assets/share/<id>.jpg, 1200 x 630. Each one is the
// section's own color, its picture from the front page (assets/home/sec-<id>-l.webp) and its title.
//   node walkaround/capture-share.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/share'); fs.mkdirSync(OUT, { recursive: true });
const src = fs.readFileSync(path.join(ROOT, 'assets/course.js'), 'utf8'), pick = (re) => new Function(`return ${re.exec(src)[1]}`)();
const SKY = pick(/const SEC_SKY = (\{[^}]*\})/), DARK = new Set(['systems', 'airspace']);
const LIST = pick(/const SECTIONS = (\[[\s\S]*?\n  \])\.map/).map((s, i) => ({ id: s.id, kick: `Section ${i + 1}`, title: s.title }));
LIST.push({ id: 'explore', kick: 'In 3D', title: 'Explore the Cessna' }, { id: 'test', kick: 'In 3D', title: 'Test Yourself: fly a whole flight' });
const data = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}`;
const FLAG = '<svg viewBox="0 0 60 40" width="54" height="36"><path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M4 3v35"/><path fill="#FF5E1A" d="M7 4l13 1.7v15.6L7 23zM33 7.4l12 1.6v9L33 19.6z"/><path fill="#fff" stroke="currentColor" stroke-opacity=".3" d="M20 5.7l13 1.7v12.2l-13 1.7zM45 9l11 1.4v5.8L45 18z"/></svg>';
const base = `<style>@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${data('assets/fonts/archivo.woff2', 'font/woff2')})}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:Archivo;color:#14181B;position:relative}
.brand{position:absolute;left:56px;top:48px;display:flex;gap:16px;align-items:center;font:800 30px Archivo;font-stretch:112%}.kick{font:650 28px Archivo;margin-bottom:12px}h1{font:850 74px/1.0 Archivo;font-stretch:115%;letter-spacing:-.03em;text-wrap:balance}.t{position:absolute;left:56px;top:150px;width:600px;z-index:2}img{position:absolute}.dark{color:#fff}</style>`;
// the wide picture of a section keeps its left side free for the title; the two flying pages have only the normal one
const picture = (id) => { const wide = `assets/home/sec-${id}-w.webp`, has = fs.existsSync(path.join(ROOT, wide)); return has ? `<img src="${data(wide, 'image/webp')}" style="right:${{ flight: -270, performance: -300, airspace: -250 }[id] || -150}px;bottom:0;height:560px">` : `<img src="${data(`assets/home/sec-${id}-l.webp`, 'image/webp')}" style="right:-130px;bottom:0;height:560px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 34%)">`; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const shot = async (id, html) => { await p.setContent(base + html); await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); await p.screenshot({ path: path.join(OUT, id + '.jpg'), type: 'jpeg', quality: 84 }); };
  const only = process.argv[2]; // node capture-share.cjs home: only that one
  for (const s of LIST) if (!only || only === s.id) await shot(s.id, `<body class="${DARK.has(s.id) ? 'dark' : ''}" style="background:${SKY[s.id]}">${picture(s.id)}<div class="brand">${FLAG}Aviation Academy</div><div class="t"><p class="kick">${s.kick}</p><h1 style="font-size:${s.title.length > 24 ? 58 : 70}px">${s.title}</h1></div></body>`);
  if (!only || only === 'home') await shot('home', `<body style="background:linear-gradient(#2A7FCE,#6DB7EC 60%,#CDEBFA)"><img src="${data('assets/home/stage-wide.webp', 'image/webp')}" style="left:0;top:0;width:1200px;height:660px;object-fit:cover"><h1 style="position:absolute;left:56px;width:520px;top:150px;font-size:57px;color:#fff">Private pilot ground school</h1><div class="brand" style="color:#fff">${FLAG}Aviation Academy</div></body>`);
  await b.close(); console.log(LIST.length + 1, 'pictures in assets/share');
})();
