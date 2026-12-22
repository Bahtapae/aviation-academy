// Styles of the Section 5 (Weight, Balance and Performance) video shots: the site's clear-day look (white cards, ink text,
// orange), kept apart from plan-demo.html so the earlier sections' shots are not touched. The figure rules are the ones
// Section 5's own page uses (walkaround/wb.html), so a chart in a video looks like the chart in Study.
export const CSS = `
.wbf{--ink:#14181B;--muted:#56616A;--org:#FF5E1A;--orgk:#BF3E00;--blu:#1D5FA8;--ok:#1E7A46;--no:#B3261E;--amb:#B86E00;--front:#1D5FA8;--rear:#7A4DB3;--b1:#0E7F5C;--b2:#C25E0C;--fuel:#2F8FD8;--empty:#6F7A82;
  position:absolute;inset:0;overflow:hidden;color:var(--ink);font-family:"Archivo",system-ui,sans-serif;background:#BFE3F6}
.wbf.flat-sec{background:#FF8244}.wbf.flat-warm{background:#FFE3D2}.wbf.flat-white{background:#F3F6F8}
.wbf .wf-cam{position:absolute;inset:0;transform-origin:50% 50%}
.wbf .wf-3d,.wbf .wf-ov{position:absolute;inset:0}
.wbf .wf-ov svg{position:absolute;inset:0;overflow:visible}
.wbf .wf-dim{position:absolute;inset:0;background:#EAF4FA;opacity:0}
.wbf .wf-cards{position:absolute;inset:0;z-index:3}
.wbf .wf-train{position:absolute;right:48px;top:40px;margin:0;padding:9px 18px;border-radius:8px;background:#fff;border:1.5px solid rgba(20,24,27,.16);font:600 22px "Archivo";color:var(--muted);z-index:4}
/* words tied to a point on the airplane */
.wl{position:absolute;left:0;top:0;white-space:nowrap;padding:9px 20px 10px;border-radius:10px;background:#fff;border:2px solid rgba(20,24,27,.14);font:700 38px/1.1 "Archivo";color:var(--ink);opacity:0;display:flex;gap:14px;align-items:baseline}
.wl b{font-weight:700}.wl i{font-style:normal;font-weight:800;color:var(--orgk);font-variant-numeric:tabular-nums}
.wl.hot{background:var(--org)}.wl.hot i{color:var(--ink)}
.wl.ink{background:var(--ink);color:#fff;border-color:var(--ink)}.wl.ink i{color:#FFB48C}
.wl.ok{border-color:var(--ok);border-width:4px}.wl.no{border-color:var(--no);border-width:4px}
.wl.k-front{border-top:9px solid var(--front)}.wl.k-rear{border-top:9px solid var(--rear)}.wl.k-b1{border-top:9px solid var(--b1)}.wl.k-b2{border-top:9px solid var(--b2)}.wl.k-fuel{border-top:9px solid var(--fuel)}.wl.k-empty{border-top:9px solid var(--empty)}.wl.k-hot{background:var(--org)}.wl.k-hot i{color:var(--ink)}
.wl.front{border-left:12px solid var(--front)}.wl.rear{border-left:12px solid var(--rear)}.wl.b1{border-left:12px solid var(--b1)}.wl.b2{border-left:12px solid var(--b2)}.wl.fuel{border-left:12px solid var(--fuel)}.wl.empty{border-left:12px solid var(--empty)}
.wl.sm{font-size:30px;padding:7px 14px 8px}.wl.st{flex-direction:column;gap:0;align-items:center;font-size:28px;padding:8px 14px 9px;line-height:1.12;text-align:center}.wl.st i{font-size:36px}.wl.big{font-size:52px;padding:14px 28px 16px}
/* cards */
.wc{position:absolute;background:#fff;border-radius:16px;border:2px solid rgba(20,24,27,.13);padding:1.05em 1.25em 1.1em;opacity:0}
.wc.bare{background:none;border:0;padding:0}
.wc h3{margin:0 0 .55em;font:750 1.12em/1.12 "Archivo";font-stretch:108%;letter-spacing:-.01em}
.wc .v{transition:none}.wc td,.wc th{position:relative}
.wc .pill{position:absolute;left:14%;right:8%;top:24%;bottom:24%;border-radius:6px;background:#E1E7EB}
/* the worksheet (Study's) */
.wst{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.wst th,.wst td{padding:.36em .42em;border-bottom:2px solid rgba(30,35,38,.1);text-align:right;white-space:nowrap}
.wst th:first-child,.wst td:first-child{text-align:left}
.wst thead th{font-size:.78em;color:var(--muted);font-weight:700}
.wst tr.tot td{font-weight:750;border-top:3px solid rgba(30,35,38,.45)}
.wst tr.cg td{font-weight:750;color:var(--blu)}
.wst tr.now td{background:#FFF0E7}.wst tr.now td:first-child{box-shadow:inset 7px 0 0 var(--org)}
.wst tr.bad td{color:var(--no)}
.wst .dot{display:inline-block;width:.62em;height:.62em;border-radius:50%;margin-right:.5em}
.wst small{display:block;font-size:.72em;line-height:1.15;color:var(--muted);font-weight:550;margin-left:1.55em}
.wst td.chg .v{background:#FFE2D1;border-radius:6px;box-shadow:0 0 0 .18em #FFE2D1}
/* handbook tables (Study's) */
.ptab{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
.ptab caption{text-align:left;font-weight:750;font-size:1.1em;padding:0 0 .55em}
.ptab th,.ptab td{border:2px solid rgba(30,35,38,.14);padding:.3em .42em;text-align:right;height:1.72em}
.ptab thead th{background:#F1F4F6;font-size:.86em;text-align:center;font-weight:700}
.ptab thead th.sub{font-weight:500}
.ptab tbody th{background:#F7F8F9;font-weight:700}
.ptab .used{background:#FFE9DD!important}
.ptab td.hit{background:#FFC9AE!important;font-weight:800;box-shadow:inset 0 0 0 4px var(--org)}
.wc .cnd{margin:.6em 0 0;font-size:.8em;line-height:1.35;color:var(--muted)}
.wc .cnd b{color:var(--ink)}
/* the conditions card (Study's) */
.cgrid{display:grid;gap:.42em}
.cgrid.two{grid-template-columns:1fr 1fr}
.cgrid .ci{display:flex;justify-content:space-between;align-items:center;gap:1em;padding:.5em .75em;border-radius:10px;border:2px solid rgba(30,35,38,.14);background:#fff;position:relative}
.cgrid .ci.comp{background:#F1F6FB;border-color:rgba(29,95,168,.3)}
.cgrid .ci span.n{font-size:.88em;color:#3B454C;font-weight:500}
.cgrid .ci b{font-weight:800;position:relative;min-width:4.2em;text-align:right;font-variant-numeric:tabular-nums}
.cgrid .ci .pill{left:auto;right:0;width:4.2em;top:12%;bottom:12%}
.cgrid .ci.now{border-color:var(--org);background:#FFF0E7;box-shadow:0 0 0 2px var(--org)}
/* arithmetic, said part by part */
.calc p{margin:.18em 0;font:750 1em/1.2 "Archivo";font-variant-numeric:tabular-nums;display:flex;flex-wrap:wrap;gap:0 .32em;align-items:baseline}
.calc p.sm{font-size:.62em;font-weight:600;color:var(--muted)}
.calc span.hot{color:var(--orgk)}.calc span.ok{color:var(--ok)}.calc span.no{color:var(--no)}.calc span.mut{color:var(--muted);font-weight:600}
.calc span.res{background:#FFE2D1;border-radius:10px;padding:0 .22em}
.calc span.un{font-size:.62em;color:var(--muted);font-weight:650}
/* term cards */
.tms{display:grid;gap:.6em}
.tms .tm{border-left:10px solid var(--org);padding:.1em 0 .15em .75em}
.tms .tm b{display:block;font:800 1.42em/1.08 "Archivo";font-stretch:112%;letter-spacing:-.015em}
.tms .tm p{margin:.28em 0 0;font:500 1em/1.32 "Archivo";color:#2B343A}
.tms .tm p.num{font-weight:800;color:var(--orgk);font-size:1.12em;font-variant-numeric:tabular-nums}
.tms.solo{position:relative}.tms.solo .tm{grid-area:1/1}
.tms .tm.seen{border-left-color:#CBD4DA}
/* checks */
.cks{display:grid;gap:.5em}
.cks .ck{display:grid;grid-template-columns:1.7em 1fr;gap:.6em;align-items:center}
.cks .ck .m{width:1.55em;height:1.55em;border-radius:50%;border:4px solid #C3CCD2;display:grid;place-items:center;font-weight:900;font-size:1em;color:#fff;line-height:1}
.cks .ck.ok .m{background:var(--ok);border-color:var(--ok)}.cks .ck.no .m{background:var(--no);border-color:var(--no)}
.cks .ck b{font:750 1.08em/1.15 "Archivo";display:block}
.cks .ck p{margin:.12em 0 0;font:500 .86em/1.3 "Archivo";color:var(--muted)}
.cks .ck p.val{color:var(--ink);font-weight:750;font-variant-numeric:tabular-nums}
.cks .ck.no p.val{color:var(--no)}
/* big words on the picture */
.wt{position:absolute;margin:0;font:850 112px/.98 "Archivo";font-stretch:120%;letter-spacing:-.035em;color:var(--ink);opacity:0;white-space:pre-line}
.wt.white{color:#fff}.wt.hot{color:var(--orgk)}.wt.no{color:var(--no)}
/* figures (the rules of walkaround/wb.html) */
.wbf svg.fig{display:block;width:100%;height:auto;font-family:"Archivo",system-ui,sans-serif;overflow:visible}
.wbf svg.fig .plot{fill:#FBFCFD;stroke:rgba(30,35,38,.35);stroke-width:1}
.wbf svg.fig .grid{stroke:rgba(30,35,38,.07);stroke-width:1}.wbf svg.fig .grid.maj{stroke:rgba(30,35,38,.16)}
.wbf svg.fig .tick{font-size:10px;fill:#46525B}.wbf svg.fig .axl{font-size:10.5px;fill:#46525B;font-weight:700}
.wbf svg.fig .env{fill:rgba(29,95,168,.13);stroke:none}
.wbf svg.fig .lim{fill:none;stroke:#1D5FA8;stroke-width:2.4}.wbf svg.fig .lim.emph{stroke:#E8500F;stroke-width:4.4}
.wbf svg.fig .limlab{font-size:11px;fill:#1D5FA8;font-weight:700}.wbf svg.fig .limlab.emph{fill:#BF3E00}
.wbf svg.fig .num{font-size:12px;font-weight:800;fill:#BF3E00;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}
.wbf svg.fig .bad{fill:rgba(179,38,30,.13)}.wbf svg.fig .badlab{font-size:12px;font-weight:800;fill:#B3261E}
.wbf svg.fig .gap{stroke:#B3261E;stroke-width:1.8;stroke-dasharray:3 2}
.wbf svg.fig .guide{stroke:#E8500F;stroke-width:1.6;stroke-dasharray:4 3}
.wbf svg.fig .trailp{stroke:#1D5FA8;stroke-width:2}
.wbf svg.fig .pin circle{fill:#1E7A46;stroke:#fff;stroke-width:2}.wbf svg.fig .pin path{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round}
.wbf svg.fig .pout .d{fill:#fff;stroke:#B3261E;stroke-width:2.8}.wbf svg.fig .pout .x{fill:none;stroke:#B3261E;stroke-width:2.2;stroke-linecap:round}
.wbf svg.fig .plb{font-size:12.5px;font-weight:800;fill:#14181B;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
.wbf svg.fig .plb.n{fill:#BF3E00}
.wbf svg.fig .sline{stroke-width:2.2}.wbf svg.fig .sline.emph{stroke-width:4}
.wbf svg.fig .s-front{stroke:var(--front);fill:var(--front)}.wbf svg.fig .s-rear{stroke:var(--rear);fill:var(--rear)}.wbf svg.fig .s-b1{stroke:var(--b1);fill:var(--b1)}.wbf svg.fig .s-b2{stroke:var(--b2);fill:var(--b2)}.wbf svg.fig .s-fuel{stroke:var(--fuel);fill:var(--fuel)}
.wbf svg.fig .slab{stroke:none;font-size:11px;font-weight:700}
.wbf svg.fig .trace{stroke:#E8500F;stroke-width:1.8;stroke-dasharray:5 3}.wbf svg.fig .tdot{fill:#FF5E1A}.wbf svg.fig .tread{font-size:12px;font-weight:800;fill:#BF3E00}
.wbf svg.fig .paline{fill:none;stroke:rgba(29,95,168,.45);stroke-width:1}.wbf svg.fig .paline.maj{stroke:#1D5FA8;stroke-width:1.4}
.wbf svg.fig .palab{font-size:10px;fill:#1D5FA8;font-weight:700}.wbf svg.fig .palab.std{fill:#1E7A46}
.wbf svg.fig .stdline{fill:none;stroke:#1E7A46;stroke-width:1.8;stroke-dasharray:6 3}
.wbf svg.fig .ridge{fill:#8D9A6E;stroke:#5D6A44}.wbf svg.fig .cpath{stroke:#1D5FA8;stroke-width:2.8}.wbf svg.fig .cpath.b{stroke:#C25E0C}
.wbf svg.fig .tick-dot{fill:#1D5FA8}.wbf svg.fig .tick-dot.b{fill:#C25E0C}.wbf svg.fig .clab{font-size:10px;font-weight:700;fill:#1D5FA8}.wbf svg.fig .clab.b{fill:#C25E0C}
/* the runway, to scale along its length */
.wbf svg.run text{font:700 26px "Archivo";fill:#14181B}
.wbf svg.run .rw{fill:#4A5157}.wbf svg.run .rw.grass{fill:#7FA05A}.wbf svg.run .cl{stroke:#fff;stroke-width:5}
.wbf svg.run .roll{fill:#F2A900}.wbf svg.run .roll.faint{fill:#BFC8CD}
.wbf svg.run .path{fill:none;stroke:#1D5FA8;stroke-width:7;stroke-linecap:round}.wbf svg.run .path.faint{stroke:#9AA3A9;stroke-dasharray:14 10}
.wbf svg.run .gnd{stroke:#46525B;stroke-width:4}.wbf svg.run .tree{fill:#2F6B3A}
.wbf svg.run .mk line{stroke:#14181B;stroke-width:4}.wbf svg.run .mk .nm{font-weight:750}.wbf svg.run .mk .nb{font-weight:850;fill:#BF3E00;font-size:32px}
.wbf svg.run .mar{fill:rgba(255,94,26,.3);stroke:#E8500F;stroke-width:3;stroke-dasharray:10 7}
.wbf svg.run .bad .nb{fill:#B3261E}
.wbf svg.run .pl{fill:#14181B}
.wbf svg.run.pth .rdg{fill:#8D9A6E;stroke:#5D6A44;stroke-width:3}.wbf svg.run.pth .in{fill:#14181B;font-weight:750;font-size:30px}.wbf svg.run.pth .in.nbi{font-weight:850;font-size:34px}
.wbf svg.run.pth .ax{font-weight:650;font-size:26px;fill:#46525B}.wbf svg.run.pth .nb{font-weight:850;fill:#BF3E00;font-size:38px}.wbf svg.run.pth .nb.no{fill:#B3261E}
.wbf svg.run.pth .path.b{stroke:#C25E0C}.wbf svg.run.pth .pn{font-weight:800;font-size:32px;fill:#1D5FA8}.wbf svg.run.pth .pn.b{fill:#A84E06}
.wbf svg.run.pth .dot{fill:#1D5FA8}.wbf svg.run.pth .dot.b{fill:#C25E0C}.wbf svg.run.pth .lv{stroke:#1D5FA8;stroke-width:3;stroke-dasharray:10 9}.wbf svg.run.pth .lv.b{stroke:#C25E0C}
.wbf svg.run.pth .xr{fill:#B3261E}.wbf svg.run.pth .xx{stroke:#fff;stroke-width:7;stroke-linecap:round}
.wbf svg.run .faintmk text{fill:#7D888F}.wbf svg.run .faintmk line{stroke:#9AA3A9}
/* boards on a flat color, and the end card */
.wbf .bh{position:absolute;left:110px;top:74px;right:420px}
.wbf .bh h2{margin:0;font:850 84px/1 "Archivo";font-stretch:122%;letter-spacing:-.035em}
.wbf .bh p{margin:0 0 14px;font:700 30px/1 "Archivo"}
.wbf .bp{position:absolute;left:110px;right:110px;top:250px;bottom:96px;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:22px;align-content:center}
.wbf .bc{background:#fff;border-radius:16px;padding:26px 32px 28px;border:0;opacity:0;display:flex;gap:24px;align-items:flex-start}
.wbf .bc .big{flex:none;min-width:74px;height:74px;border-radius:12px;display:grid;place-items:center;font:850 46px/1 "Archivo";background:#14181B;color:#fff}
.wbf .bc b{display:block;font:800 40px/1.1 "Archivo";font-stretch:108%;letter-spacing:-.012em}
.wbf .bc p{margin:9px 0 0;font:500 31px/1.3 "Archivo";color:#2B343A}
.wbf .bc p.num{font-weight:800;color:var(--orgk);font-size:35px;font-variant-numeric:tabular-nums}
.wbf .bp.mid{gap:26px}.wbf .mid .bc{padding:38px 38px 40px;min-height:270px;align-items:center}.wbf .mid .bc b{font-size:46px}.wbf .mid .bc p{font-size:36px;margin-top:12px}.wbf .mid .bc p.num{font-size:42px}
.wbf .few .bc{padding:46px 48px 50px;min-height:340px;align-items:center}.wbf .few .bc b{font-size:58px}.wbf .few .bc p{font-size:42px;margin-top:16px}.wbf .few .bc p.num{font-size:48px}
.wbf .bc.now{box-shadow:0 0 0 7px #14181B}
.wbf .bc.now .big{background:var(--org);color:#14181B}
.wbf .bc.ok .big{background:var(--ok);color:#fff}.wbf .bc.no .big{background:var(--no);color:#fff}
.wbf .ecw{position:absolute;inset:0;display:grid;place-items:center;align-content:center;transform-origin:50% 50%}
.wbf .ecw svg{width:210px;height:140px;margin-bottom:34px}
.wbf .ecw .nm{margin:0;font:850 150px/1 "Archivo";font-stretch:122%;letter-spacing:-.045em}
.wbf .ecw .sb{margin:26px 0 0;font:650 42px/1.1 "Archivo"}
`;
