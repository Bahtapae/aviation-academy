// Styles of the Section 6 (Weather) video shots; the shared look is wbf.css.js.
export const WXCSS = `
.wxf .wx-back,.wxf .wx-front,.wxf .wx-fx{display:none}.wxf .wx-comp{position:absolute;inset:0;width:1920px;height:1080px;display:block}
.wxf{background:#9DD2F1}
.wxf .wf-train{font-size:19px;padding:6px 14px;top:26px;right:30px;opacity:.86}
.wc-metar,.wc-lines{padding:.62em .9em .7em}
.rp{font:700 1em/1.25 "IBM Plex Mono",monospace;letter-spacing:-.02em}
.rp .rl{margin:0;display:flex;flex-wrap:wrap;gap:.18em .5em;white-space:nowrap}
.rp .rl+.rl{margin-top:.22em}
.rp .gp{position:relative;padding:.10em .22em .12em;margin:0 -.06em;border-radius:.2em;display:inline-block}
.rp .gp b{font-weight:700;position:relative}
.rp .gp .pl{position:absolute;left:.2em;right:.2em;top:.34em;bottom:.34em;border-radius:.16em;background:#DDE4E9}
.rp .gp.now{background:#FF5E1A}
.rp .rl.dead{opacity:.3}
.rx{position:relative;height:2.35em;margin-top:.5em;border-top:3px solid rgba(20,24,27,.12)}
.rx .ex{position:absolute;left:0;right:0;top:.5em;display:flex;gap:.7em;align-items:baseline;opacity:0}
.rx .ex b{font:800 1.42em/1.05 "Archivo";font-stretch:112%;letter-spacing:-.015em;white-space:nowrap}
.rx .ex span{font:600 1.02em/1.2 "Archivo";color:#3A444B}
.rx .ex.no b{color:#B3261E}.rx .ex.ok b{color:#1E7A46}
.th .n{font:850 46px "Archivo";fill:#14181B}.th .c{font:700 27px "Archivo";fill:#56616A}
.tl .z{font:700 34px "IBM Plex Mono",monospace;fill:#14181B}.tl .l{font:650 28px "Archivo";fill:#56616A}
.tl .br rect{fill:#D7E8F5;stroke:#1D5FA8;stroke-width:3}.tl .br .bt{font:750 36px "IBM Plex Mono",monospace;fill:#14181B;letter-spacing:-.03em}.tl .br .bs{font:600 29px "Archivo";fill:#2B343A}
.tl .br.bad rect{fill:#FBDCD8;stroke:#B3261E}.tl .br.good rect{fill:#D8F0E0;stroke:#1E7A46}.tl .br.tempo rect{fill:#FFF1D2;stroke:#B86E00;stroke-dasharray:14 9}.tl .br.on rect{fill:#FF5E1A;stroke:#14181B;stroke-width:5}.tl .br.on .bs{fill:#14181B}
.wc-tline .wc-b{position:relative}.cl{position:absolute;top:-2.35em;transform:translateX(-50%);background:#FF5E1A;border-radius:.3em;padding:.18em .5em;white-space:nowrap}.cl b{font:800 1.05em/1.2 "Archivo"}
.bgs{display:grid;gap:.42em}.bgs .bg{display:flex;gap:.6em;align-items:baseline;opacity:0;padding:.06em .3em;margin:0 -.3em;border-radius:.22em}.bgs .bg b{font:850 1.5em/1.1 "Archivo";font-stretch:115%;letter-spacing:-.02em;white-space:nowrap}.bgs .bg span{white-space:nowrap;font:600 1em/1.25 "Archivo";color:#2B343A}
.bgs .bg.no b{color:#B3261E}.bgs .bg.ok b{color:#1E7A46}.bgs .bg.hot b{color:#BF3E00}.bgs .bg.now{background:#FFE2D1}.bgs .bg.mono b{font-family:"IBM Plex Mono",monospace;font-stretch:100%}
.pf .ax{font:650 25px "Archivo";fill:#56616A}.pf .at{font:700 27px "Archivo";fill:#14181B}.pf .ln{font:800 31px "Archivo";paint-order:stroke;stroke:#fff;stroke-width:7px;stroke-linejoin:round}.pf .nm{fill:#14181B;font-size:36px}.pf .bn{font:750 29px "Archivo";fill:#14181B}
.cts{display:grid;gap:.34em}.cts .ch,.cts .cr{display:grid;grid-template-columns:5.6em 11.4em 10.2em;gap:.5em;align-items:center}.cts .ch b{font:700 .9em "Archivo";color:#56616A;padding-left:.45em}.cts .cr i{font:850 1.2em/1 "Archivo";font-style:normal;font-stretch:112%;color:#fff;border-radius:.3em;padding:.32em 0 .36em;text-align:center}.cts .cr span{font:700 1.06em/1.1 "Archivo";padding:.4em .45em;border-radius:.3em;white-space:nowrap;font-variant-numeric:tabular-nums}.cts .cr.now{background:#FFF0E7;border-radius:.3em;box-shadow:0 0 0 .14em #FF5E1A}.cts .cr span.now{background:#FF5E1A}
.cts.nm1 .cr{grid-template-columns:1fr}.cts.nm1 .cr span{display:none}
.cat1 p{margin:0 0 .3em;font:700 .8em/1.1 "Archivo";color:#56616A}.cat1 .pw{position:relative;height:1.95em}.cat1 .ps{position:absolute;left:0;top:0;display:flex;gap:.6em;align-items:center;transform-origin:0 50%;opacity:0;white-space:nowrap}.cat1 i{font:850 1.5em/1 "Archivo";font-style:normal;font-stretch:115%;color:#fff;border-radius:.24em;padding:.17em .42em .2em}.cat1 span{font:700 .9em "Archivo";color:#14181B}
.wl.cold{border-left:12px solid #1D6FD0}.wl.warm{border-left:12px solid #F2542D}.wl.mono b{font-family:"IBM Plex Mono",monospace}
`;
