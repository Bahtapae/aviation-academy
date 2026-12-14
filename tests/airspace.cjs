// Section 8, Airspace (Stage 1 preview, airspace/): the 3D airspace and the chart, joined.
// CHROME=/usr/bin/google-chrome node tests/airspace.cjs   (no server: the site is served through request routing)
// Checks: the page and its 3D view load without errors; every piece button moves both views and fills the card; a pick
// on the chart lights the same shell in 3D, and a click on a shell in 3D lights the same line on the chart; the clock
// turns Aviationary's Class D into a Class E surface area; the TFR switch; the chart by keyboard; the chart laid on the
// land; no WebGL (the chart and the cards still work); the phone layout.
const { open, report } = require('./guided-lib.cjs');
const res = [], errs = [];
const ok = (c, m) => res.push((c ? 'ok   ' : 'FAIL ') + m);
const ready = (p) => p.waitForFunction(() => window.__as && __as.ready, null, { timeout: 180000 });
const settled = (p) => p.waitForFunction(() => !__as.st.scene || !__as.st.scene.state().busy, null, { timeout: 120000 });
const chartHl = (p) => p.evaluate(() => [...document.querySelectorAll('#chart svg .hl[data-id]')].map((e) => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i));

(async () => {
  { // desktop
    const { b, p, errs: e } = await open({ w: 1440, h: 900, url: 'airspace/' });
    await ready(p);
    ok(!(await p.evaluate(() => __as.no3d)), '3D view built');
    ok(await p.evaluate(() => document.querySelectorAll('#chart svg.as-chart').length === 1 && document.querySelectorAll('#chart svg.as-chart .hit[data-id]').length >= 15), 'chart drawn, with a hit line per airspace piece');
    ok(await p.evaluate(() => /One region, two ways/.test(document.querySelector('#info').textContent)), 'card starts with how to use it');
    // every piece: both views move, the card shows its airspace
    const pieces = await p.evaluate(() => [...document.querySelectorAll('#pieces button')].map((b) => b.dataset.piece));
    ok(pieces.length === 8, `8 piece buttons (${pieces.length})`);
    for (const id of pieces) {
      const before = await p.evaluate(() => JSON.stringify(__as.chart.view));
      await p.click(`#pieces button[data-piece="${id}"]`); await settled(p); await p.waitForTimeout(900);
      const s = await p.evaluate(() => ({ view: __as.st.scene.state().view, sel: __as.st.sel, card: document.querySelector('#info h2').textContent, x: JSON.stringify(__as.chart.view), hash: location.hash }));
      ok(s.view === id && (id === 'all' || s.hash === '#' + id), `piece ${id}: 3D view ${s.view}, address ${s.hash || '(none)'}`);
      ok(id === 'all' ? /One region/.test(s.card) : !!s.sel && s.card.length > 3, `piece ${id}: card "${s.card}"`);
      if (id !== 'all' && id !== 'a') ok(s.x !== before || id === pieces[0], `piece ${id}: chart moved`);
    }
    // chart -> 3D
    await p.click('#pieces button[data-piece="all"]'); await settled(p);
    await p.evaluate(() => { const h = document.querySelector('#chart svg [data-id="c-shelf"].hit'); h.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    let s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight, card: document.querySelector('#info h2').textContent }));
    ok(s.sel === 'c-shelf' && s.hl === 'c-shelf' && /Class C, shelf/.test(s.card), `chart pick c-shelf -> 3D highlight ${s.hl}, card "${s.card}"`);
    ok((await chartHl(p)).includes('c-shelf'), 'chart line c-shelf lit');
    // 3D -> chart: click the middle of Aviationary's Class D shell
    await p.click('#pieces button[data-piece="d"]'); await settled(p); await p.waitForTimeout(600);
    await p.evaluate(() => __as.select(null));
    const pt = await p.evaluate(() => { const r = document.querySelector('#c').getBoundingClientRect(), q = __as.st.scene.project(-2.2, -2.4, 2600); return { x: r.left + q.x, y: r.top + q.y, v: q.visible }; });
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(500);
    s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight }));
    ok(s.sel === 'd-xyz', `3D click on the Class D shell picks ${s.sel}`);
    ok((await chartHl(p)).includes('d-xyz'), 'chart line d-xyz lit after the 3D pick');
    // a drag is not a pick
    await p.evaluate(() => __as.select('b'));
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); await p.mouse.move(pt.x + 120, pt.y + 30, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => __as.st.sel === 'b'), 'a drag does not change the pick');
    // the clock
    await p.click('#t-night'); await p.waitForTimeout(400);
    s = await p.evaluate(() => ({ tower: __as.st.scene.state().tower, card: document.querySelector('#info h2').textContent, txt: document.querySelector('#info').textContent }));
    ok(s.tower === false && /Class E surface area/.test(s.card) && /No clearance and no radio contact/.test(s.txt), `11 PM: tower closed, card "${s.card}"`);
    await p.click('#t-day'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ tower: __as.st.scene.state().tower, card: document.querySelector('#info h2').textContent }));
    ok(s.tower === true && s.card === 'Aviationary Class D', `10 AM: tower open, card "${s.card}"`);
    // the TFR (the TFR view switched it on earlier: start from off)
    if (await p.evaluate(() => __as.st.tfr)) { await p.click('#tfr'); await p.waitForTimeout(300); }
    ok(!(await p.evaluate(() => __as.st.scene.state().tfr || document.querySelector('#chart svg g.as-el[data-id="tfr-fire"]').style.display !== 'none')), 'TFR off');
    await p.click('#tfr'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ t: __as.st.scene.state().tfr, chart: document.querySelector('#chart svg g.as-el[data-id="tfr-fire"]').style.display !== 'none', lbl: document.querySelector('#tfr').textContent }));
    ok(s.t && s.chart && s.lbl === 'Hide the TFR', 'TFR shown in 3D and on the chart');
    await p.click('#tfr'); await p.waitForTimeout(300);
    ok(!(await p.evaluate(() => __as.st.scene.state().tfr)), 'TFR hidden again');
    // keyboard on the chart
    await p.evaluate(() => __as.select(null));
    await p.focus('#chart svg [data-id="p-901"].hit'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    s = await p.evaluate(() => ({ sel: __as.st.sel, hl: __as.st.scene.state().highlight }));
    ok(s.sel === 'p-901' && s.hl === 'p-901', `Enter on the chart's P-901 picks it in both (${s.sel}/${s.hl})`);
    // the chart laid on the land
    await p.click('#drape'); await p.waitForFunction(() => !document.querySelector('#drape').disabled, null, { timeout: 120000 }); await p.waitForTimeout(800);
    ok(await p.evaluate(() => document.querySelector('#drape').getAttribute('aria-pressed') === 'true'), 'chart laid on the land');
    await p.click('#drape'); await p.waitForTimeout(400);
    // card sources are real links
    await p.evaluate(() => __as.select('b-shelf1'));
    const links = await p.evaluate(() => [...document.querySelectorAll('#info .srcs a')].map((a) => a.href));
    ok(links.length >= 2 && links.every((h) => /^https:\/\/www\.(faa\.gov|ecfr\.gov)\//.test(h)), `card sources are FAA/eCFR links (${links.length})`);
    errs.push(...e); await b.close();
  }
  { // no WebGL: the chart and the cards still work
    const { b, p, errs: e } = await open({ w: 1280, h: 800, url: 'about:blank' });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://site.test/airspace/#c'); await ready(p);
    const s = await p.evaluate(() => ({ no3d: document.body.classList.contains('no3d'), fb: getComputedStyle(document.querySelector('#fallback')).display, card: document.querySelector('#info h2').textContent }));
    ok(s.no3d && s.fb !== 'none' && /Class C/.test(s.card), `no WebGL: chart page with the message, card "${s.card}"`);
    await p.evaluate(() => document.querySelector('#chart svg [data-id="r-9001"].hit').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    ok(await p.evaluate(() => /Restricted area R-9001/.test(document.querySelector('#info h2').textContent)), 'no WebGL: a chart pick fills the card');
    errs.push(...e.filter((x) => !/WebGL|webgl/.test(x))); await b.close();
  }
  for (const [w, h] of [[390, 844], [360, 740], [820, 1180]]) { // phone and tablet
    const { b, p, errs: e } = await open({ w, h, url: 'airspace/#b', touch: true });
    await ready(p); await settled(p);
    const s = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, stage: document.querySelector('#stage').getBoundingClientRect().height, top: document.querySelector('#title').getBoundingClientRect().bottom, stageTop: document.querySelector('#stage').getBoundingClientRect().top, chartW: document.querySelector('#chart').getBoundingClientRect().width }));
    ok(s.over <= 0, `${w}x${h}: no sideways scroll (${s.over})`);
    ok(s.stage > 300 && s.top <= s.stageTop + 1, `${w}x${h}: title above a ${Math.round(s.stage)} px 3D view`);
    ok(s.chartW >= w - 40, `${w}x${h}: chart ${Math.round(s.chartW)} px wide`);
    const tp = await p.evaluate(() => { const h = document.querySelector('#chart svg [data-id="b-shelf2"].hit'); h.dispatchEvent(new MouseEvent('click', { bubbles: true })); return [__as.st.sel, __as.st.scene && __as.st.scene.state().highlight]; });
    ok(tp[0] === 'b-shelf2' && tp[1] === 'b-shelf2', `${w}x${h}: tap a chart line, 3D follows`);
    errs.push(...e); await b.close();
  }
  process.exitCode = report(res, errs) ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
