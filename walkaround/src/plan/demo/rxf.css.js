// Styles of the Section 7 (radio) video shots; the shared look (words, cards, boards) is wbf.css.js.
// the "your turn" ring, also used by the weather pictures (wxf.js)
export const TURNCSS = `.wc-turn{background:none;border:0;padding:0}.yt{display:flex;gap:30px;align-items:center;background:#fff;border:4px solid #FF5E1A;border-radius:24px;padding:20px 34px 20px 24px}.yt b{display:block;font:850 52px/1.08 "Archivo";font-stretch:108%;letter-spacing:-.02em}.yt span{display:block;font:680 38px/1.24 "Archivo";color:#3A444B;margin-top:6px}`;
export const RXCSS = `
.rxf{background:#A9DBF6}.rxf .rx-comp{position:absolute;inset:0;width:1920px;height:1080px;display:block}
.rxf .wf-train{font-size:19px;padding:6px 14px;top:26px;right:30px;opacity:.86}
.rxf .ic{flex:none;display:block}
/* one transmission along the bottom */
.tk{position:absolute;left:110px;right:110px;bottom:44px;background:#fff;border:2px solid rgba(20,24,27,.16);border-radius:22px;display:grid;grid-template-columns:auto 1fr;overflow:hidden;opacity:0;min-height:148px}
.tk>header{background:var(--c);color:#fff;padding:18px 26px;min-width:236px;display:grid;align-content:center;gap:8px}
.tk>header>div{display:flex;gap:14px;align-items:center}.tk>header b{font:800 40px/1.05 "Archivo";font-stretch:106%;letter-spacing:-.01em;white-space:nowrap}
.tk>p{margin:0;padding:22px 34px 24px;font:720 50px/1.24 "Archivo";letter-spacing:-.012em;color:#14181B;align-self:center}
.tk.m>p{font-size:44px}.tk.s>p{font-size:38px}
.tk .hz{position:absolute;right:20px;bottom:12px;font:700 24px "Archivo";color:#56616A}
.pt i{font-style:normal}.pt{border-radius:.2em;padding:0 .08em;margin:0 -.08em}
.pt.hl.lit{background:#FFDCC8;box-shadow:0 0 0 .1em #FFDCC8}.pt.hb.lit{background:#D5E7F8;box-shadow:0 0 0 .1em #D5E7F8}.pt.hg.lit{background:#D3EEDC;box-shadow:0 0 0 .1em #D3EEDC}.pt.hv.lit{background:#E6DAF6;box-shadow:0 0 0 .1em #E6DAF6}
.wv{display:flex;gap:4px;align-items:center;height:34px}.wv u{flex:1;background:currentColor;border-radius:3px;height:12%;text-decoration:none;min-width:4px}
/* conversation */
.wc-chat,.wc-com,.wc-lanes,.wc-turns,.wc-alpha,.wc-digits,.wc-clock,.wc-xpdr,.wc-scope,.wc-lamp,.wc-ptt,.wc-turn,.wc-sight{background:none;border:0;padding:0}
.ch{overflow:hidden;position:relative}.ch-in{position:absolute;left:0;right:0;top:0}
.bw{overflow:hidden}.bb{width:86%;background:#fff;border:3px solid var(--c);border-radius:22px;padding:.42em .8em .55em;margin-bottom:20px}.bb.me{margin-left:14%}
.bb header{display:flex;gap:12px;align-items:center;color:var(--c)}.bb header b{font:800 .84em/1.2 "Archivo"}.bb header .ic{fill:var(--c)}.bb .wv{height:24px;width:120px;margin-left:auto;opacity:0}.bb.on .wv{opacity:1}
.bb p{margin:.12em 0 0;font:700 1em/1.26 "Archivo";letter-spacing:-.008em}.bb.on{box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 26%,transparent)}
/* a call taken apart */
.wc-build{padding:.7em .8em}
.bd{display:grid;gap:.34em}.br{display:grid;grid-template-columns:8.3em 1fr;gap:.7em;align-items:center;border-radius:.3em;padding:.2em .3em}
.bl{display:flex;gap:.4em;align-items:center}.bl b{flex:none;width:1.75em;height:1.75em;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font:850 .78em/1 "Archivo"}.bl b:empty{display:none}.bl span{font:750 .74em/1.12 "Archivo";color:var(--c)}
.br p{margin:0;font:760 1.12em/1.2 "Archivo";letter-spacing:-.012em;min-height:1.25em}.br.now{background:#FFF0E7;box-shadow:0 0 0 .1em #FF5E1A}
/* radio, transponder */
.com{display:block;width:100%;height:auto;overflow:visible}.com text{font-family:"Archivo"}.com .lt{font-size:28px;font-weight:700;fill:#D3DBE0;letter-spacing:.01em}.com .lt.big{font-size:32px}
.com .dg1{font:700 104px "IBM Plex Mono",monospace;fill:#FFA52B}.com .dg2{font:700 82px "IBM Plex Mono",monospace;fill:#FFA52B}.com .dgx{font:700 136px "IBM Plex Mono",monospace;fill:#FFA52B;letter-spacing:4px}.com .mode{font:700 46px "IBM Plex Mono",monospace;fill:#FFA52B}
.com .bt{fill:#46525A;stroke:#14181B;stroke-width:4}.com .bx{font-size:30px;font-weight:750;fill:#fff}.com .bx.bg{font-size:48px}.com .lit .bt{fill:#1E8E4A}.com .prs .bt{fill:#FF5E1A}.com .lamp{fill:#14181B;stroke:#0B0602;stroke-width:4}.com .lit .lamp{fill:#FF5E1A}
/* lanes, turns, clock, controller's screen */
.ln .ln1{font:800 42px "Archivo"}.ln .ln2{font:700 40px "IBM Plex Mono",monospace;fill:#14181B}.ln .tkn{font:750 32px "Archivo";fill:#14181B}.ln .blk{font:850 64px "Archivo";fill:#B3261E;paint-order:stroke;stroke:#fff;stroke-width:12px;stroke-linejoin:round}
.ln .ck{font:800 40px "Archivo";fill:#14181B}.ln .tg{font:700 34px "IBM Plex Mono",monospace}.ln .nm{font-size:50px;fill:#14181B}.ln .pts{font:850 62px "Archivo";fill:#14181B}
/* tiles, digits, words */
.al{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:.36em}.ti{background:#fff;border-radius:.4em;padding:.34em .2em .4em;text-align:center;opacity:0;border:.08em solid rgba(20,24,27,.12)}.ti b{display:block;font:880 2.3em/1 "Archivo";font-stretch:112%;letter-spacing:-.03em}.ti span{display:block;font:750 .98em/1.15 "Archivo";margin-top:.12em}.ti em{display:block;font:600 .74em/1.2 "Archivo";color:#56616A}.ti.now{background:#FF5E1A;border-color:#14181B}.ti.now em{color:#14181B}
.dgs{position:absolute;left:0;right:0;top:0;text-align:center}.dr{display:flex;gap:.3em;justify-content:center;align-items:stretch}.dd{background:#fff;border-radius:.22em;padding:.12em .28em .2em;min-width:1.05em;border:.03em solid rgba(20,24,27,.12)}.dd b{display:block;font:850 1.5em/1.05 "Archivo";font-variant-numeric:tabular-nums;letter-spacing:-.03em}.dd span{display:block;font:750 .42em/1.15 "Archivo";color:#BF3E00}.dd.now{background:#FFDCC8}.dd.sep{background:none;border:0;min-width:0;padding-left:0;padding-right:0}.dgs p{display:table;margin:.6em auto 0;padding:.28em .6em .34em;background:#fff;border-radius:.25em;font:750 .5em/1.2 "Archivo"}
.wc-said{padding:.7em .95em}.sd{display:grid;gap:.42em}.sr{display:grid;grid-template-columns:minmax(6.6em,auto) 1fr;gap:.9em;align-items:center;padding:.2em .35em;border-radius:.25em;opacity:0}.sr b{font:850 1.5em/1.05 "Archivo";font-stretch:112%;letter-spacing:-.02em;color:#BF3E00}.sr span{font:680 1.02em/1.24 "Archivo";display:block}.sr em{display:block;font:650 .84em/1.24 "Archivo";color:#56616A;margin-top:.1em}.sr.now{background:#FFF0E7}
.wc-said.num .sr,.sr.n{grid-template-columns:1.6em 1fr}.sr.ok b{color:#1E7A46}.sr.no b{color:#B3261E}.sr.blue b{color:#1D5FA8}.sd.solo .sr{grid-area:1/1;grid-template-columns:1fr;gap:.25em}.sd.solo .sr b{font-size:2.9em}.sd.solo .sr span{font-size:1.25em}
.wc-sheet{padding:.7em 1em}.sh p{margin:0;font:680 1em/1.3 "Archivo"}.sh p+p{margin-top:.26em}.sh p.h{font-weight:850;font-size:1.2em}.sh p.m{font-family:"IBM Plex Mono",monospace;letter-spacing:-.02em}.sh span{border-radius:.2em;padding:0 .12em;margin:0 -.05em}.sh .now{background:#FF5E1A}.sh .cov{color:transparent;background:#E1E7EB}
${TURNCSS}
/* the airport diagram (the rules of walkaround/ap.html) */
.wc-dgm{padding:0;overflow:hidden;border-width:3px}.dgv{display:block;font-family:"Archivo",sans-serif;background:#fff}
.dgv .rwyno{font:800 34px "Archivo";fill:#1E2325}.dgv .small{font-size:20px;fill:#1E2325}.dgv .ttl{font:700 30px "Archivo";fill:#1E2325}.dgv .warn{font:700 22px "Archivo";fill:#B3261E}.dgv .frq{font:700 22px "IBM Plex Mono",monospace;fill:#1E2325}.dgv .hs{font:700 26px "Archivo";fill:#A8236E}
.dgv .twl rect{fill:#1E2325}.dgv .twl text{font:700 20px "Archivo";fill:#ffd23f}.dgv .spot circle{fill:#fff;stroke:#1E2325;stroke-width:2}.dgv .spot text{font-size:18px;fill:#1E2325}.dgv .edge{fill:none;stroke:transparent}.dgv .hbar{stroke:#B3261E;stroke-width:7}.dgv .hhit{fill:transparent}.dgv .pulse{fill:none}.dgv.nolg .legend{display:none}
`;
