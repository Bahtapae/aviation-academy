var Rb=Math.PI/180,xm=6;var Ii=(i,e=xm)=>i*e;function Rr(i){let e=0,t=0;for(let n of i){let s=Number(n.weight)||0;e+=s,t+=n.moment!=null?Number(n.moment):s*Number(n.arm)}return{weight:e,moment:t,cg:e>0?t/e:NaN}}function Cr(i,e){let t=n=>{if(e<=n[0][0])return n[0][1];for(let s=1;s<n.length;s++)if(e<=n[s][0]){let[r,o]=n[s-1],[a,l]=n[s];return o+(e-r)/(a-r)*(l-o)}return n[n.length-1][1]};return{fwd:t(i.fwd),aft:t(i.aft)}}function Ir(i,e,t){let{fwd:n,aft:s}=Cr(i,e),r=[];return e>i.maxWeight+1e-9&&r.push("over"),t<n-1e-9&&r.push("forward"),t>s+1e-9&&r.push("aft"),{ok:r.length===0,reasons:r,fwd:n,aft:s,maxWeight:i.maxWeight,overBy:Math.max(0,e-i.maxWeight)}}var ym={};var Pr=ym;var $t=i=>String(i??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Ml=(i,e=0)=>Number.isFinite(i)?i.toLocaleString("en-US",{minimumFractionDigits:e,maximumFractionDigits:e}):"",vm={legal:"Legal",guidance:"Guidance","rule-of-thumb":"Rule of thumb",scenario:"Scenario",chart:"Chart"},_m=i=>`<span class="kind k-${$t(i)}" title="${$t(bm[i]||"")}">${$t(vm[i]||i)}</span>`,bm={legal:"14 CFR: you must.",guidance:"FAA handbook, ACS or testing supplement: recommended practice and the test standard.","rule-of-thumb":"A memory aid or approximation, not a requirement.",scenario:"Made up for this training scenario.",chart:"Read from an FAA chart or Chart Supplement."};function wm(i,e){let t=document.getElementById("src"),n=Pr.lessonById[i];if(!n)return;let s=n.sources.map(o=>{let a=Pr.sources.facts[o],l=(a.cite||[]).map(c=>{let h=Pr.sources.docs[c.doc];return`<a href="${$t(h.url)}" target="_blank" rel="noopener">${$t(h.title)}</a> (${$t(h.number)}, ${$t(h.edition)}), ${$t(c.loc)}`}).join("<br>");return`<li><p>${_m(a.kind)} ${$t(a.text)}</p>${l?`<p class="cite">${l}</p>`:'<p class="cite">Made up for this training scenario.</p>'}${a.verify?`<p class="vf"><b>VERIFY:</b> ${$t(a.verify.replace(/^VERIFY:\s*/,""))}</p>`:""}</li>`}).join(""),r=n.acs?.length?`<p class="acs" style="padding:0 16px">ACS: ${n.acs.map($t).join(", ")} (${$t(Pr.sources.docs.acs.number)})</p>`:"";t.innerHTML=`<div class="sh"><h2 id="src-h">Sources: ${$t(n.title)}</h2><button type="button" data-close>Close</button></div>${r}<ol>${s}</ol>
    <p class="acs" style="padding:0 16px 16px">${n.cfi==="reviewed"?`Checked by a CFI (${$t(n.cfiBy)}, ${$t(n.cfiDate)}).`:"Pending CFI review: no certificated flight instructor has checked this lesson yet."}</p>`,t.querySelector("[data-close]").onclick=()=>t.close(),t.onclose=()=>e?.focus?.(),t.showModal()}document.addEventListener("click",i=>{let e=i.target.closest?.("[data-src]");e&&wm(e.dataset.src,e)});document.addEventListener("click",i=>{let e=document.getElementById("src");i.target===e&&e.close()});var Et={l:62,r:14,t:16,b:40};function Sl(i,e,t){let n=i.envelope.chart;return{X:o=>Et.l+(o-n.cgMin)/(n.cgMax-n.cgMin)*(e-Et.l-Et.r),Y:o=>t-Et.b-(o-n.wMin)/(n.wMax-n.wMin)*(t-Et.t-Et.b),c:n}}function Io(i,{pts:e=[],burn:t=null,band:n=null,w:s=380,h:r=300,title:o="CG envelope",desc:a="",id:l="env",numbers:c=!0}={}){let{X:h,Y:u,c:d}=Sl(i,s,r),f=i.envelope,g=[[d.wMin,f.fwd[0][1]],...f.fwd],m=[...f.aft].reverse().concat([[d.wMin,f.aft[0][1]]]),p=[...g,...m].map(([b,E],_)=>`${_?"L":"M"}${h(E).toFixed(1)},${u(b).toFixed(1)}`).join(" ")+"Z",x="";for(let b=Math.ceil(d.cgMin);b<=d.cgMax;b++)x+=`<line x1="${h(b)}" x2="${h(b)}" y1="${Et.t}" y2="${r-Et.b}" class="gl ${b%2?"":"gm"}"/>${b%2||!c?"":`<text x="${h(b)}" y="${r-Et.b+15}" class="ax" text-anchor="middle">${b}</text>`}`;for(let b=d.wMin;b<=d.wMax;b+=100)x+=`<line y1="${u(b)}" y2="${u(b)}" x1="${Et.l}" x2="${s-Et.r}" class="gl ${b%500?"":"gm"}"/>${b%200||!c?"":`<text x="${Et.l-6}" y="${u(b)+4}" class="ax" text-anchor="end">${Ml(b)}</text>`}`;let w=u(f.maxWeight),M="";if(n!=null&&Number.isFinite(n)){let b=Cr(f,n),E=u(Math.min(n,d.wMax));M=`<g class="band"><line x1="${h(b.fwd)}" x2="${h(b.aft)}" y1="${E}" y2="${E}"/><line x1="${h(b.fwd)}" x2="${h(b.fwd)}" y1="${E-6}" y2="${E+6}"/><line x1="${h(b.aft)}" x2="${h(b.aft)}" y1="${E-6}" y2="${E+6}"/></g>`}let v=[],R=b=>{if(!Number.isFinite(b.weight)||!Number.isFinite(b.cg))return"";let E=Math.max(Et.l-8,Math.min(s-Et.r+8,h(b.cg))),_=Math.max(Et.t-8,Math.min(r-Et.b+8,u(b.weight))),y=4,I=b.label?b.label.length*6.6:0,L=b.label&&E+10+I>s-2;if(b.label){let N=L?E-10-I:E+10;for(;v.some(P=>Math.abs(P.y-(_+y))<14&&N<P.x+P.w&&P.x<N+I);)y+=14;v.push({x:N,y:_+y,w:I})}return`<g class="pt ${b.ok?"in":"out"} ${b.hollow?"hollow":""} ${b.key||""}" transform="translate(${E.toFixed(1)},${_.toFixed(1)})"><circle r="${b.hollow?6:7}"/>${b.label?`<text x="${L?-10:10}" y="${y}" class="pl"${L?' text-anchor="end"':""}>${$t(b.label)}</text>`:""}</g>`},S="";if(t){let[b,E]=t.map(_=>e.find(y=>y.key===_));b&&E&&Number.isFinite(b.cg)&&Number.isFinite(E.cg)&&(S=`<g class="burn"><line x1="${h(b.cg)}" y1="${u(b.weight)}" x2="${h(E.cg)}" y2="${u(E.weight)}" marker-end="url(#${l}-ar)"/><circle class="mv" r="5" cx="${h(b.cg)}" cy="${u(b.weight)}" opacity="0"/></g>`)}return`<svg class="env" id="${l}" viewBox="0 0 ${s} ${r}" role="img" aria-labelledby="${l}-t ${l}-d">
    <title id="${l}-t">${$t(o)}</title><desc id="${l}-d">${$t(a)}</desc>
    <defs><marker id="${l}-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#F2B65A"/></marker></defs>
    <rect x="${Et.l}" y="${Et.t}" width="${s-Et.l-Et.r}" height="${r-Et.t-Et.b}" class="plot"/>
    ${x}
    <path d="${p}" class="envp"/>
    <line x1="${Et.l}" x2="${s-Et.r}" y1="${w}" y2="${w}" class="maxw"/><text x="${Et.l+6}" y="${w-5}" class="maxt" text-anchor="start">${c?`Maximum ${Ml(f.maxWeight)} lb`:"Maximum weight"}</text>
    ${M}${S}${e.map(R).join("")}
    <text x="${(Et.l+s-Et.r)/2}" y="${r-6}" class="axt" text-anchor="middle">CG, inches aft of datum</text>
    <text transform="translate(13,${(Et.t+r-Et.b)/2}) rotate(-90)" class="axt" text-anchor="middle">Weight, lb</text>
  </svg>`}var Zu=i=>i<=0?0:i>=1?1:i<.5?2*i*i:1-Math.pow(-2*i+2,2)/2,El=i=>Math.max(0,Math.min(1,i)),Ku=i=>String(i).replace(/\s*\(.*\)\s*$/,"");function Mm(i,e){let t={pilot:i.stations.front.arm,front:i.stations.front.arm,rearL:i.stations.rear.arm,rearR:i.stations.rear.arm,baggage:i.stations.baggage.arm},n=[{weight:i.empty.weight,moment:i.empty.moment}];e.start.fuel.mainGal&&n.push({weight:Ii(e.start.fuel.mainGal,i.lbPerGal),arm:i.stations.fuelMain.arm}),e.start.fuel.auxGal&&n.push({weight:Ii(e.start.fuel.auxGal,i.lbPerGal),arm:i.stations.fuelAux.arm});for(let r of e.people)n.push({weight:r.weight,arm:t[e.start.seat[r.id]]});let s=[Rr(n)];for(let r of e.bags)n.push({weight:r.weight,arm:t[e.start.bag[r.id]]}),s.push(Rr(n));return s.map(r=>({...r,...Ir(i.envelope,r.weight,r.cg)}))}var Ju={id:"cg-tail",title:"CG envelope: bags load until the CG is outside the limits",duration:7.5,at:[1.3,3,4.8],slide:.9,setup(i,e){let t=e.aircraft,n=e.scenario.fixIt.challenges.find(b=>b.id==="fx-tail"),s=Mm(t,n),r=640,o=470,a=b=>Ku(b==="pilot"||b==="front"?t.stations.front.name:b.startsWith("rear")?t.stations.rear.name:t.stations[b]?.name||b),l=[...n.people.map(b=>({name:(b.role==="pilot",b.name),where:a(n.start.seat[b.id]),bag:!1})),...n.bags.map(b=>({name:b.name,where:Ku(t.stations[n.start.bag[b.id]].name),bag:!0}))];i.innerHTML=`<div class="dm cgdemo">
      <div class="dm-push">
        <header class="dm-head"><p class="dm-kick">Weight and balance</p><h1 class="dm-title">CG envelope</h1><p class="dm-sub">${$t(t.name)}</p></header>
        <div class="dm-env">${Io(t,{w:r,h:o,numbers:!1,id:"denv",title:"CG envelope",desc:"The CG dot moves aft as each bag is loaded."})}</div>
        <ol class="dm-load" aria-label="Loading">${l.map((b,E)=>`<li class="${b.bag?"bag":"on"}" data-i="${E}"><span class="ic" aria-hidden="true">${b.bag?"":"\u2713"}</span><b>${$t(b.name)}</b><small>${$t(b.where)}</small></li>`).join("")}</ol>
      </div>
      <p class="dm-train">Training only. Not for actual flight planning or navigation.</p>
    </div>`;let c=i.querySelector("#denv"),{X:h,Y:u}=Sl(t,r,o),d=t.envelope.fwd[0][0]-120,f=Cr(t.envelope,d),g={weight:d,cg:(f.fwd+f.aft)/2};c.insertAdjacentHTML("beforeend",`<text class="dm-in" x="${h(g.cg)}" y="${u(g.weight)}" text-anchor="middle">Within limits</text>
      <polyline class="dm-trail" points=""/><line class="dm-lead"/><g class="dm-dot"><circle r="11"/></g><text class="dm-out" x="${r-14}" y="2" text-anchor="end">Outside the CG limits</text>`);let m=c.querySelector(".dm-trail"),p=c.querySelector(".dm-lead"),x=c.querySelector(".dm-dot"),w=c.querySelector(".dm-out"),M=i.querySelector(".dm-push"),v=[...i.querySelectorAll(".dm-load li.bag")],R=null,S=b=>{let E=s[0],_=[[s[0].cg,s[0].weight]];return this.at.forEach((y,I)=>{let L=Zu(El((b-y)/this.slide)),N=s[I],P=s[I+1];if(L<=0)return;let O=N.weight+(P.weight-N.weight)*L,$=N.moment+(P.moment-N.moment)*L;E={weight:O,moment:$,cg:$/O},_.push([E.cg,E.weight])}),{st:{...E,...Ir(t.envelope,E.weight,E.cg)},pts:_}};for(let b=0;b<=this.duration;b+=1/120)if(!S(b).st.ok){R=b;break}return this.firstOut=R,this.states=s,this.seek=b=>{let{st:E,pts:_}=S(b);x.setAttribute("transform",`translate(${h(E.cg).toFixed(2)},${u(E.weight).toFixed(2)})`),x.classList.toggle("out",!E.ok),m.setAttribute("points",_.map(([I,L])=>`${h(I).toFixed(1)},${u(L).toFixed(1)}`).join(" "));let y=R==null?0:El((b-R)/.35);w.style.opacity=y,p.style.opacity=y,p.setAttribute("x1",(r-60).toFixed(1)),p.setAttribute("y1","10"),p.setAttribute("x2",h(E.cg).toFixed(1)),p.setAttribute("y2",(u(E.weight)-12).toFixed(1)),v.forEach((I,L)=>{let N=this.at[L];I.classList.toggle("now",b>=N&&b<N+this.slide+.35),I.classList.toggle("on",b>=N+this.slide*.6),I.querySelector(".ic").textContent=b>=N+this.slide*.6?"\u2713":""}),M.style.transform=`scale(${(1+.035*Zu(El(b/this.duration))).toFixed(5)})`},this}};var Qu={id:"endcard",title:"Aviationary end card",duration:2.25,setup(i,e,t={}){let n=String(t.sub||"Plan a Complete Flight").replace(/[&<>]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[a]);i.innerHTML=`<div class="dm endcard"><div class="ec-in"><span class="ec-mark" aria-hidden="true"></span><p class="ec-name">Aviationary</p><p class="ec-sub">${n}</p></div></div>`;let s=i.querySelector(".ec-in"),r=i.querySelector(".ec-sub"),o=a=>a<=0?0:a>=1?1:1-Math.pow(1-a,3);return this.seek=a=>{let l=o(Math.min(1,a/1.2));s.style.transform=`scale(${(.97+.03*l).toFixed(4)})`,r.style.opacity=String(Math.min(1,Math.max(0,(a-.25)/.6)))},this}};var Lh="170";var Sm=0,ed=1,Em=2;var el=1,Dh=2,di=3,ei=0,sn=1,Vt=2,Oi=0,$s=1,ya=2,td=3,nd=4,Tm=5,ss=100,Am=101,Rm=102,Cm=103,Im=104,Pm=200,Lm=201,Dm=202,km=203,cc=204,hc=205,Fm=206,Nm=207,Um=208,Bm=209,Om=210,$m=211,zm=212,Hm=213,Vm=214,uc=0,dc=1,fc=2,Ws=3,pc=4,mc=5,gc=6,xc=7,kh=0,Gm=1,Wm=2,Qn=0,qm=1,Xm=2,Ym=3,Fh=4,jm=5,Zm=6,Km=7,id="attached",Jm="detached",Rf=300,qs=301,Xs=302,yc=303,vc=304,tl=306,os=1e3,pi=1001,Kr=1002,cn=1003,Nh=1004;var Us=1005;var yn=1006,Wr=1007;var Jn=1008;var gi=1009,Cf=1010,If=1011,Jr=1012,Uh=1013,as=1014,Wn=1015,mo=1016,Bh=1017,Oh=1018,Ys=1020,Pf=35902,Lf=1021,Df=1022,Pn=1023,kf=1024,Ff=1025,zs=1026,js=1027,$h=1028,zh=1029,Nf=1030,Hh=1031;var Vh=1033,fa=33776,pa=33777,ma=33778,ga=33779,_c=35840,bc=35841,wc=35842,Mc=35843,Sc=36196,Ec=37492,Tc=37496,Ac=37808,Rc=37809,Cc=37810,Ic=37811,Pc=37812,Lc=37813,Dc=37814,kc=37815,Fc=37816,Nc=37817,Uc=37818,Bc=37819,Oc=37820,$c=37821,xa=36492,zc=36494,Hc=36495,Uf=36283,Vc=36284,Gc=36285,Wc=36286;var Zs=2300,Ks=2301,Tl=2302,sd=2400,rd=2401,od=2402,Qm=2500;var Bf=0,nl=1,go=2,e0=3200,t0=3201;var Gh=0,n0=1,Ui="",St="srgb",tn="srgb-linear",il="linear",At="srgb";var ys=7680;var ad=519,i0=512,s0=513,r0=514,Of=515,o0=516,a0=517,l0=518,c0=519,qc=35044,Wh=35048;var ld="300 es",qn=2e3,va=2001,$i=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],cd=1234567,Hs=Math.PI/180,Js=180/Math.PI;function Ln(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]+"-"+an[e&255]+an[e>>8&255]+"-"+an[e>>16&15|64]+an[e>>24&255]+"-"+an[t&63|128]+an[t>>8&255]+"-"+an[t>>16&255]+an[t>>24&255]+an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]).toLowerCase()}function Qt(i,e,t){return Math.max(e,Math.min(t,i))}function qh(i,e){return(i%e+e)%e}function h0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function u0(i,e,t){return i!==e?(t-i)/(e-i):0}function qr(i,e,t){return(1-t)*i+t*e}function d0(i,e,t,n){return qr(i,e,1-Math.exp(-t*n))}function f0(i,e=1){return e-Math.abs(qh(i,e*2)-e)}function p0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function m0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function g0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function x0(i,e){return i+Math.random()*(e-i)}function y0(i){return i*(.5-Math.random())}function v0(i){i!==void 0&&(cd=i);let e=cd+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function _0(i){return i*Hs}function b0(i){return i*Js}function w0(i){return(i&i-1)===0&&i!==0}function M0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function S0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function E0(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*h,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*h,a*c);break;case"XZX":i.set(a*h,l*g,l*f,a*c);break;case"YXY":i.set(l*f,a*h,l*g,a*c);break;case"ZYZ":i.set(l*g,l*f,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Tt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var sl={DEG2RAD:Hs,RAD2DEG:Js,generateUUID:Ln,clamp:Qt,euclideanModulo:qh,mapLinear:h0,inverseLerp:u0,lerp:qr,damp:d0,pingpong:f0,smoothstep:p0,smootherstep:m0,randInt:g0,randFloat:x0,randFloatSpread:y0,seededRandom:v0,degToRad:_0,radToDeg:b0,isPowerOfTwo:w0,ceilPowerOfTwo:M0,floorPowerOfTwo:S0,setQuaternionFromProperEuler:E0,normalize:Tt,denormalize:Gn},_e=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},st=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],m=s[0],p=s[3],x=s[6],w=s[1],M=s[4],v=s[7],R=s[2],S=s[5],b=s[8];return r[0]=o*m+a*w+l*R,r[3]=o*p+a*M+l*S,r[6]=o*x+a*v+l*b,r[1]=c*m+h*w+u*R,r[4]=c*p+h*M+u*S,r[7]=c*x+h*v+u*b,r[2]=d*m+f*w+g*R,r[5]=d*p+f*M+g*S,r[8]=d*x+f*v+g*b,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,g=t*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/g;return e[0]=u*m,e[1]=(s*c-h*n)*m,e[2]=(a*n-s*o)*m,e[3]=d*m,e[4]=(h*t-s*l)*m,e[5]=(s*r-a*t)*m,e[6]=f*m,e[7]=(n*l-c*t)*m,e[8]=(o*t-n*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Al.makeScale(e,t)),this}rotate(e){return this.premultiply(Al.makeRotation(-e)),this}translate(e,t){return this.premultiply(Al.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Al=new st;function $f(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function T0(){let i=Qr("canvas");return i.style.display="block",i}var hd={};function Vr(i){i in hd||(hd[i]=!0,console.warn(i))}function A0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function R0(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function C0(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var ut={enabled:!0,workingColorSpace:tn,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===At&&(i.r=mi(i.r),i.g=mi(i.g),i.b=mi(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===At&&(i.r=Vs(i.r),i.g=Vs(i.g),i.b=Vs(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ui?il:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function mi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Vs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ud=[.64,.33,.3,.6,.15,.06],dd=[.2126,.7152,.0722],fd=[.3127,.329],pd=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),md=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ut.define({[tn]:{primaries:ud,whitePoint:fd,transfer:il,toXYZ:pd,fromXYZ:md,luminanceCoefficients:dd,workingColorSpaceConfig:{unpackColorSpace:St},outputColorSpaceConfig:{drawingBufferColorSpace:St}},[St]:{primaries:ud,whitePoint:fd,transfer:At,toXYZ:pd,fromXYZ:md,luminanceCoefficients:dd,outputColorSpaceConfig:{drawingBufferColorSpace:St}}});var vs,Xc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{vs===void 0&&(vs=Qr("canvas")),vs.width=e.width,vs.height=e.height;let n=vs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=vs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Qr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=mi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(mi(t[n]/255)*255):t[n]=mi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},I0=0,_a=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:I0++}),this.uuid=Ln(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Rl(s[o].image)):r.push(Rl(s[o]))}else r=Rl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Rl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Xc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var P0=0,en=class i extends $i{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=pi,s=pi,r=yn,o=Jn,a=Pn,l=gi,c=i.DEFAULT_ANISOTROPY,h=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=Ln(),this.name="",this.source=new _a(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new _e(0,0),this.repeat=new _e(1,1),this.center=new _e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Rf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case os:e.x=e.x-Math.floor(e.x);break;case pi:e.x=e.x<0?0:1;break;case Kr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case os:e.y=e.y-Math.floor(e.y);break;case pi:e.y=e.y<0?0:1;break;case Kr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=Rf;en.DEFAULT_ANISOTROPY=1;var gt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],m=l[2],p=l[6],x=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-m)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+m)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+x-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,v=(f+1)/2,R=(x+1)/2,S=(h+d)/4,b=(u+m)/4,E=(g+p)/4;return M>v&&M>R?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=S/n,r=b/n):v>R?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=S/s,r=E/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=b/r,s=E/r),this.set(n,s,r,t),this}let w=Math.sqrt((p-g)*(p-g)+(u-m)*(u-m)+(d-h)*(d-h));return Math.abs(w)<.001&&(w=1),this.x=(p-g)/w,this.y=(u-m)/w,this.z=(d-h)/w,this.w=Math.acos((c+f+x-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yc=class extends $i{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:yn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new en(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new _a(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},xi=class extends Yc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ba=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var jc=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Mn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],g=r[o+2],m=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=m;return}if(u!==m||l!==d||c!==f||h!==g){let p=1-a,x=l*d+c*f+h*g+u*m,w=x>=0?1:-1,M=1-x*x;if(M>Number.EPSILON){let R=Math.sqrt(M),S=Math.atan2(R,x*w);p=Math.sin(p*S)/R,a=Math.sin(a*S)/R}let v=a*w;if(l=l*p+d*v,c=c*p+f*v,h=h*p+g*v,u=u*p+m*v,p===1-a){let R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+h*u+l*f-c*d,e[t+1]=l*g+h*d+c*u-a*f,e[t+2]=c*g+h*f+a*d-l*u,e[t+3]=h*g-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(gd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(gd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Cl.copy(this).projectOnVector(e),this.sub(Cl)}reflect(e){return this.sub(Cl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Cl=new F,gd=new Mn,Gt=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint($n.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint($n.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=$n.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,$n):$n.fromBufferAttribute(r,o),$n.applyMatrix4(e.matrixWorld),this.expandByPoint($n);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Po.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Po.copy(n.boundingBox)),Po.applyMatrix4(e.matrixWorld),this.union(Po)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,$n),$n.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Lr),Lo.subVectors(this.max,Lr),_s.subVectors(e.a,Lr),bs.subVectors(e.b,Lr),ws.subVectors(e.c,Lr),Pi.subVectors(bs,_s),Li.subVectors(ws,bs),Ki.subVectors(_s,ws);let t=[0,-Pi.z,Pi.y,0,-Li.z,Li.y,0,-Ki.z,Ki.y,Pi.z,0,-Pi.x,Li.z,0,-Li.x,Ki.z,0,-Ki.x,-Pi.y,Pi.x,0,-Li.y,Li.x,0,-Ki.y,Ki.x,0];return!Il(t,_s,bs,ws,Lo)||(t=[1,0,0,0,1,0,0,0,1],!Il(t,_s,bs,ws,Lo))?!1:(Do.crossVectors(Pi,Li),t=[Do.x,Do.y,Do.z],Il(t,_s,bs,ws,Lo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,$n).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize($n).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(oi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),oi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),oi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),oi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),oi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),oi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),oi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),oi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(oi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},oi=[new F,new F,new F,new F,new F,new F,new F,new F],$n=new F,Po=new Gt,_s=new F,bs=new F,ws=new F,Pi=new F,Li=new F,Ki=new F,Lr=new F,Lo=new F,Do=new F,Ji=new F;function Il(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ji.fromArray(i,r);let a=s.x*Math.abs(Ji.x)+s.y*Math.abs(Ji.y)+s.z*Math.abs(Ji.z),l=e.dot(Ji),c=t.dot(Ji),h=n.dot(Ji);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var L0=new Gt,Dr=new F,Pl=new F,Sn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):L0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Dr.subVectors(e,this.center);let t=Dr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Dr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Pl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Dr.copy(e.center).add(Pl)),this.expandByPoint(Dr.copy(e.center).sub(Pl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},ai=new F,Ll=new F,ko=new F,Di=new F,Dl=new F,Fo=new F,kl=new F,ls=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ai.copy(this.origin).addScaledVector(this.direction,t),ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ll.copy(e).add(t).multiplyScalar(.5),ko.copy(t).sub(e).normalize(),Di.copy(this.origin).sub(Ll);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ko),a=Di.dot(this.direction),l=-Di.dot(ko),c=Di.lengthSq(),h=Math.abs(1-o*o),u,d,f,g;if(h>0)if(u=o*l-a,d=o*a-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let m=1/h;u*=m,d*=m,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ll).addScaledVector(ko,d),f}intersectSphere(e,t){ai.subVectors(e.center,this.origin);let n=ai.dot(this.direction),s=ai.dot(ai)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ai)!==null}intersectTriangle(e,t,n,s,r){Dl.subVectors(t,e),Fo.subVectors(n,e),kl.crossVectors(Dl,Fo);let o=this.direction.dot(kl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Di.subVectors(this.origin,e);let l=a*this.direction.dot(Fo.crossVectors(Di,Fo));if(l<0)return null;let c=a*this.direction.dot(Dl.cross(Di));if(c<0||l+c>o)return null;let h=-a*Di.dot(kl);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},We=class i{constructor(e,t,n,s,r,o,a,l,c,h,u,d,f,g,m,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,d,f,g,m,p)}set(e,t,n,s,r,o,a,l,c,h,u,d,f,g,m,p){let x=this.elements;return x[0]=e,x[4]=t,x[8]=n,x[12]=s,x[1]=r,x[5]=o,x[9]=a,x[13]=l,x[2]=c,x[6]=h,x[10]=u,x[14]=d,x[3]=f,x[7]=g,x[11]=m,x[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Ms.setFromMatrixColumn(e,0).length(),r=1/Ms.setFromMatrixColumn(e,1).length(),o=1/Ms.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,g=a*h,m=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=d-m*c,t[9]=-a*l,t[2]=m-d*c,t[6]=g+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,g=c*h,m=c*u;t[0]=d+m*a,t[4]=g*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-g,t[6]=m+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,g=c*h,m=c*u;t[0]=d-m*a,t[4]=-o*u,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*h,t[9]=m-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,g=a*h,m=a*u;t[0]=l*h,t[4]=g*c-f,t[8]=d*c+m,t[1]=l*u,t[5]=m*c+d,t[9]=f*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,g=a*l,m=a*c;t[0]=l*h,t[4]=m-d*u,t[8]=g*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+g,t[10]=d-m*u}else if(e.order==="XZY"){let d=o*l,f=o*c,g=a*l,m=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+m,t[5]=o*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=a*h,t[10]=m*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(D0,e,k0)}lookAt(e,t,n){let s=this.elements;return bn.subVectors(e,t),bn.lengthSq()===0&&(bn.z=1),bn.normalize(),ki.crossVectors(n,bn),ki.lengthSq()===0&&(Math.abs(n.z)===1?bn.x+=1e-4:bn.z+=1e-4,bn.normalize(),ki.crossVectors(n,bn)),ki.normalize(),No.crossVectors(bn,ki),s[0]=ki.x,s[4]=No.x,s[8]=bn.x,s[1]=ki.y,s[5]=No.y,s[9]=bn.y,s[2]=ki.z,s[6]=No.z,s[10]=bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],m=n[6],p=n[10],x=n[14],w=n[3],M=n[7],v=n[11],R=n[15],S=s[0],b=s[4],E=s[8],_=s[12],y=s[1],I=s[5],L=s[9],N=s[13],P=s[2],O=s[6],$=s[10],H=s[14],D=s[3],j=s[7],K=s[11],U=s[15];return r[0]=o*S+a*y+l*P+c*D,r[4]=o*b+a*I+l*O+c*j,r[8]=o*E+a*L+l*$+c*K,r[12]=o*_+a*N+l*H+c*U,r[1]=h*S+u*y+d*P+f*D,r[5]=h*b+u*I+d*O+f*j,r[9]=h*E+u*L+d*$+f*K,r[13]=h*_+u*N+d*H+f*U,r[2]=g*S+m*y+p*P+x*D,r[6]=g*b+m*I+p*O+x*j,r[10]=g*E+m*L+p*$+x*K,r[14]=g*_+m*N+p*H+x*U,r[3]=w*S+M*y+v*P+R*D,r[7]=w*b+M*I+v*O+R*j,r[11]=w*E+M*L+v*$+R*K,r[15]=w*_+M*N+v*H+R*U,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],m=e[7],p=e[11],x=e[15];return g*(+r*l*u-s*c*u-r*a*d+n*c*d+s*a*f-n*l*f)+m*(+t*l*f-t*c*d+r*o*d-s*o*f+s*c*h-r*l*h)+p*(+t*c*u-t*a*f-r*o*u+n*o*f+r*a*h-n*c*h)+x*(-s*a*h-t*l*u+t*a*d+s*o*u-n*o*d+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],m=e[13],p=e[14],x=e[15],w=u*p*c-m*d*c+m*l*f-a*p*f-u*l*x+a*d*x,M=g*d*c-h*p*c-g*l*f+o*p*f+h*l*x-o*d*x,v=h*m*c-g*u*c+g*a*f-o*m*f-h*a*x+o*u*x,R=g*u*l-h*m*l-g*a*d+o*m*d+h*a*p-o*u*p,S=t*w+n*M+s*v+r*R;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let b=1/S;return e[0]=w*b,e[1]=(m*d*r-u*p*r-m*s*f+n*p*f+u*s*x-n*d*x)*b,e[2]=(a*p*r-m*l*r+m*s*c-n*p*c-a*s*x+n*l*x)*b,e[3]=(u*l*r-a*d*r-u*s*c+n*d*c+a*s*f-n*l*f)*b,e[4]=M*b,e[5]=(h*p*r-g*d*r+g*s*f-t*p*f-h*s*x+t*d*x)*b,e[6]=(g*l*r-o*p*r-g*s*c+t*p*c+o*s*x-t*l*x)*b,e[7]=(o*d*r-h*l*r+h*s*c-t*d*c-o*s*f+t*l*f)*b,e[8]=v*b,e[9]=(g*u*r-h*m*r-g*n*f+t*m*f+h*n*x-t*u*x)*b,e[10]=(o*m*r-g*a*r+g*n*c-t*m*c-o*n*x+t*a*x)*b,e[11]=(h*a*r-o*u*r-h*n*c+t*u*c+o*n*f-t*a*f)*b,e[12]=R*b,e[13]=(h*m*s-g*u*s+g*n*d-t*m*d-h*n*p+t*u*p)*b,e[14]=(g*a*s-o*m*s-g*n*l+t*m*l+o*n*p-t*a*p)*b,e[15]=(o*u*s-h*a*s+h*n*l-t*u*l-o*n*d+t*a*d)*b,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,g=r*u,m=o*h,p=o*u,x=a*u,w=l*c,M=l*h,v=l*u,R=n.x,S=n.y,b=n.z;return s[0]=(1-(m+x))*R,s[1]=(f+v)*R,s[2]=(g-M)*R,s[3]=0,s[4]=(f-v)*S,s[5]=(1-(d+x))*S,s[6]=(p+w)*S,s[7]=0,s[8]=(g+M)*b,s[9]=(p-w)*b,s[10]=(1-(d+m))*b,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Ms.set(s[0],s[1],s[2]).length(),o=Ms.set(s[4],s[5],s[6]).length(),a=Ms.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],zn.copy(this);let c=1/r,h=1/o,u=1/a;return zn.elements[0]*=c,zn.elements[1]*=c,zn.elements[2]*=c,zn.elements[4]*=h,zn.elements[5]*=h,zn.elements[6]*=h,zn.elements[8]*=u,zn.elements[9]*=u,zn.elements[10]*=u,t.setFromRotationMatrix(zn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=qn){let l=this.elements,c=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s),f,g;if(a===qn)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===va)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=qn){let l=this.elements,c=1/(t-e),h=1/(n-s),u=1/(o-r),d=(t+e)*c,f=(n+s)*h,g,m;if(a===qn)g=(o+r)*u,m=-2*u;else if(a===va)g=r*u,m=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=m,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ms=new F,zn=new We,D0=new F(0,0,0),k0=new F(1,1,1),ki=new F,No=new F,bn=new F,xd=new We,yd=new Mn,En=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Qt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Qt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return xd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(xd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yd.setFromEuler(this),this.setFromQuaternion(yd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};En.DEFAULT_ORDER="XYZ";var eo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},F0=0,vd=new F,Ss=new Mn,li=new We,Uo=new F,kr=new F,N0=new F,U0=new Mn,_d=new F(1,0,0),bd=new F(0,1,0),wd=new F(0,0,1),Md={type:"added"},B0={type:"removed"},Es={type:"childadded",child:null},Fl={type:"childremoved",child:null},Rt=class i extends $i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=Ln(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new En,n=new Mn,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new We},normalMatrix:{value:new st}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new eo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ss.setFromAxisAngle(e,t),this.quaternion.multiply(Ss),this}rotateOnWorldAxis(e,t){return Ss.setFromAxisAngle(e,t),this.quaternion.premultiply(Ss),this}rotateX(e){return this.rotateOnAxis(_d,e)}rotateY(e){return this.rotateOnAxis(bd,e)}rotateZ(e){return this.rotateOnAxis(wd,e)}translateOnAxis(e,t){return vd.copy(e).applyQuaternion(this.quaternion),this.position.add(vd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(_d,e)}translateY(e){return this.translateOnAxis(bd,e)}translateZ(e){return this.translateOnAxis(wd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Uo.copy(e):Uo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(kr,Uo,this.up):li.lookAt(Uo,kr,this.up),this.quaternion.setFromRotationMatrix(li),s&&(li.extractRotation(s.matrixWorld),Ss.setFromRotationMatrix(li),this.quaternion.premultiply(Ss.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Md),Es.child=e,this.dispatchEvent(Es),Es.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(B0),Fl.child=e,this.dispatchEvent(Fl),Fl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),li.multiply(e.parent.matrixWorld)),e.applyMatrix4(li),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Md),Es.child=e,this.dispatchEvent(Es),Es.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,e,N0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,U0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Rt.DEFAULT_UP=new F(0,1,0);Rt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Hn=new F,ci=new F,Nl=new F,hi=new F,Ts=new F,As=new F,Sd=new F,Ul=new F,Bl=new F,Ol=new F,$l=new gt,zl=new gt,Hl=new gt,fi=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Hn.subVectors(e,t),s.cross(Hn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Hn.subVectors(s,t),ci.subVectors(n,t),Nl.subVectors(e,t);let o=Hn.dot(Hn),a=Hn.dot(ci),l=Hn.dot(Nl),c=ci.dot(ci),h=ci.dot(Nl),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,g=(o*h-a*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,hi)===null?!1:hi.x>=0&&hi.y>=0&&hi.x+hi.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,hi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,hi.x),l.addScaledVector(o,hi.y),l.addScaledVector(a,hi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return $l.setScalar(0),zl.setScalar(0),Hl.setScalar(0),$l.fromBufferAttribute(e,t),zl.fromBufferAttribute(e,n),Hl.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector($l,r.x),o.addScaledVector(zl,r.y),o.addScaledVector(Hl,r.z),o}static isFrontFacing(e,t,n,s){return Hn.subVectors(n,t),ci.subVectors(e,t),Hn.cross(ci).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Hn.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),Hn.cross(ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ts.subVectors(s,n),As.subVectors(r,n),Ul.subVectors(e,n);let l=Ts.dot(Ul),c=As.dot(Ul);if(l<=0&&c<=0)return t.copy(n);Bl.subVectors(e,s);let h=Ts.dot(Bl),u=As.dot(Bl);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(Ts,o);Ol.subVectors(e,r);let f=Ts.dot(Ol),g=As.dot(Ol);if(g>=0&&f<=g)return t.copy(r);let m=f*c-l*g;if(m<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(As,a);let p=h*g-f*u;if(p<=0&&u-h>=0&&f-g>=0)return Sd.subVectors(r,s),a=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(Sd,a);let x=1/(p+m+d);return o=m*x,a=d*x,t.copy(n).addScaledVector(Ts,o).addScaledVector(As,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},zf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fi={h:0,s:0,l:0},Bo={h:0,s:0,l:0};function Vl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=St){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ut.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=ut.workingColorSpace){return this.r=e,this.g=t,this.b=n,ut.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=ut.workingColorSpace){if(e=qh(e,1),t=Qt(t,0,1),n=Qt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Vl(o,r,e+1/3),this.g=Vl(o,r,e),this.b=Vl(o,r,e-1/3)}return ut.toWorkingColorSpace(this,s),this}setStyle(e,t=St){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=St){let n=zf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=mi(e.r),this.g=mi(e.g),this.b=mi(e.b),this}copyLinearToSRGB(e){return this.r=Vs(e.r),this.g=Vs(e.g),this.b=Vs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=St){return ut.fromWorkingColorSpace(ln.copy(this),e),Math.round(Qt(ln.r*255,0,255))*65536+Math.round(Qt(ln.g*255,0,255))*256+Math.round(Qt(ln.b*255,0,255))}getHexString(e=St){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ut.workingColorSpace){ut.fromWorkingColorSpace(ln.copy(this),t);let n=ln.r,s=ln.g,r=ln.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ut.workingColorSpace){return ut.fromWorkingColorSpace(ln.copy(this),t),e.r=ln.r,e.g=ln.g,e.b=ln.b,e}getStyle(e=St){ut.fromWorkingColorSpace(ln.copy(this),e);let t=ln.r,n=ln.g,s=ln.b;return e!==St?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Fi),this.setHSL(Fi.h+e,Fi.s+t,Fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Fi),e.getHSL(Bo);let n=qr(Fi.h,Bo.h,t),s=qr(Fi.s,Bo.s,t),r=qr(Fi.l,Bo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new He;He.NAMES=zf;var O0=0,fn=class extends $i{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:O0++}),this.uuid=Ln(),this.name="",this.blending=$s,this.side=ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cc,this.blendDst=hc,this.blendEquation=ss,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=Ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ad,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ys,this.stencilZFail=ys,this.stencilZPass=ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==$s&&(n.blending=this.blending),this.side!==ei&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==cc&&(n.blendSrc=this.blendSrc),this.blendDst!==hc&&(n.blendDst=this.blendDst),this.blendEquation!==ss&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ws&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ad&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ys&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ys&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ys&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Bt=class extends fn{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Yt=new F,Oo=new _e,Dt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=qc,this.updateRanges=[],this.gpuType=Wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Oo.fromBufferAttribute(this,t),Oo.applyMatrix3(e),this.setXY(t,Oo.x,Oo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix3(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Gn(t,this.array)),t}setX(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Gn(t,this.array)),t}setY(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Gn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Gn(t,this.array)),t}setW(e,t){return this.normalized&&(t=Tt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array),r=Tt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==qc&&(e.usage=this.usage),e}};var wa=class extends Dt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ma=class extends Dt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var xt=class extends Dt{constructor(e,t,n){super(new Float32Array(e),t,n)}},$0=0,In=new We,Gl=new Rt,Rs=new F,wn=new Gt,Fr=new Gt,Jt=new F,bt=class i extends $i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$0++}),this.uuid=Ln(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new($f(e)?Ma:wa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new st().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return In.makeRotationFromQuaternion(e),this.applyMatrix4(In),this}rotateX(e){return In.makeRotationX(e),this.applyMatrix4(In),this}rotateY(e){return In.makeRotationY(e),this.applyMatrix4(In),this}rotateZ(e){return In.makeRotationZ(e),this.applyMatrix4(In),this}translate(e,t,n){return In.makeTranslation(e,t,n),this.applyMatrix4(In),this}scale(e,t,n){return In.makeScale(e,t,n),this.applyMatrix4(In),this}lookAt(e){return Gl.lookAt(e),Gl.updateMatrix(),this.applyMatrix4(Gl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new xt(n,3))}else{for(let n=0,s=t.count;n<s;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(Jt.addVectors(this.boundingBox.min,wn.min),this.boundingBox.expandByPoint(Jt),Jt.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(Jt)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(wn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Fr.setFromBufferAttribute(a),this.morphTargetsRelative?(Jt.addVectors(wn.min,Fr.min),wn.expandByPoint(Jt),Jt.addVectors(wn.max,Fr.max),wn.expandByPoint(Jt)):(wn.expandByPoint(Fr.min),wn.expandByPoint(Fr.max))}wn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Jt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Jt.fromBufferAttribute(a,c),l&&(Rs.fromBufferAttribute(e,c),Jt.add(Rs)),s=Math.max(s,n.distanceToSquared(Jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Dt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let E=0;E<n.count;E++)a[E]=new F,l[E]=new F;let c=new F,h=new F,u=new F,d=new _e,f=new _e,g=new _e,m=new F,p=new F;function x(E,_,y){c.fromBufferAttribute(n,E),h.fromBufferAttribute(n,_),u.fromBufferAttribute(n,y),d.fromBufferAttribute(r,E),f.fromBufferAttribute(r,_),g.fromBufferAttribute(r,y),h.sub(c),u.sub(c),f.sub(d),g.sub(d);let I=1/(f.x*g.y-g.x*f.y);isFinite(I)&&(m.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(I),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(I),a[E].add(m),a[_].add(m),a[y].add(m),l[E].add(p),l[_].add(p),l[y].add(p))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let E=0,_=w.length;E<_;++E){let y=w[E],I=y.start,L=y.count;for(let N=I,P=I+L;N<P;N+=3)x(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let M=new F,v=new F,R=new F,S=new F;function b(E){R.fromBufferAttribute(s,E),S.copy(R);let _=a[E];M.copy(_),M.sub(R.multiplyScalar(R.dot(_))).normalize(),v.crossVectors(S,_);let I=v.dot(l[E])<0?-1:1;o.setXYZW(E,M.x,M.y,M.z,I)}for(let E=0,_=w.length;E<_;++E){let y=w[E],I=y.start,L=y.count;for(let N=I,P=I+L;N<P;N+=3)b(e.getX(N+0)),b(e.getX(N+1)),b(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Dt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let d=0,f=e.count;d<f;d+=3){let g=e.getX(d+0),m=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,m),o.fromBufferAttribute(t,p),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),c.fromBufferAttribute(n,p),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Jt.fromBufferAttribute(e,t),Jt.normalize(),e.setXYZ(t,Jt.x,Jt.y,Jt.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let m=0,p=l.length;m<p;m++){a.isInterleavedBufferAttribute?f=l[m]*a.data.stride+a.offset:f=l[m]*h;for(let x=0;x<h;x++)d[g++]=c[f++]}return new Dt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ed=new We,Qi=new ls,$o=new Sn,Td=new F,zo=new F,Ho=new F,Vo=new F,Wl=new F,Go=new F,Ad=new F,Wo=new F,Ge=class extends Rt{constructor(e=new bt,t=new Bt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Go.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Wl.fromBufferAttribute(u,e),o?Go.addScaledVector(Wl,h):Go.addScaledVector(Wl.sub(t),h))}t.add(Go)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),$o.copy(n.boundingSphere),$o.applyMatrix4(r),Qi.copy(e.ray).recast(e.near),!($o.containsPoint(Qi.origin)===!1&&(Qi.intersectSphere($o,Td)===null||Qi.origin.distanceToSquared(Td)>(e.far-e.near)**2))&&(Ed.copy(r).invert(),Qi.copy(e.ray).applyMatrix4(Ed),!(n.boundingBox!==null&&Qi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Qi)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,m=d.length;g<m;g++){let p=d[g],x=o[p.materialIndex],w=Math.max(p.start,f.start),M=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let v=w,R=M;v<R;v+=3){let S=a.getX(v),b=a.getX(v+1),E=a.getX(v+2);s=qo(this,x,e,n,c,h,u,S,b,E),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),m=Math.min(a.count,f.start+f.count);for(let p=g,x=m;p<x;p+=3){let w=a.getX(p),M=a.getX(p+1),v=a.getX(p+2);s=qo(this,o,e,n,c,h,u,w,M,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,m=d.length;g<m;g++){let p=d[g],x=o[p.materialIndex],w=Math.max(p.start,f.start),M=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let v=w,R=M;v<R;v+=3){let S=v,b=v+1,E=v+2;s=qo(this,x,e,n,c,h,u,S,b,E),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),m=Math.min(l.count,f.start+f.count);for(let p=g,x=m;p<x;p+=3){let w=p,M=p+1,v=p+2;s=qo(this,o,e,n,c,h,u,w,M,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function z0(i,e,t,n,s,r,o,a){let l;if(e.side===sn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===ei,a),l===null)return null;Wo.copy(a),Wo.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Wo);return c<t.near||c>t.far?null:{distance:c,point:Wo.clone(),object:i}}function qo(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,zo),i.getVertexPosition(l,Ho),i.getVertexPosition(c,Vo);let h=z0(i,e,t,n,zo,Ho,Vo,Ad);if(h){let u=new F;fi.getBarycoord(Ad,zo,Ho,Vo,u),s&&(h.uv=fi.getInterpolatedAttribute(s,a,l,c,u,new _e)),r&&(h.uv1=fi.getInterpolatedAttribute(r,a,l,c,u,new _e)),o&&(h.normal=fi.getInterpolatedAttribute(o,a,l,c,u,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new F,materialIndex:0};fi.getNormal(zo,Ho,Vo,d.normal),h.face=d,h.barycoord=u}return h}var Ut=class i extends bt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new xt(c,3)),this.setAttribute("normal",new xt(h,3)),this.setAttribute("uv",new xt(u,2));function g(m,p,x,w,M,v,R,S,b,E,_){let y=v/b,I=R/E,L=v/2,N=R/2,P=S/2,O=b+1,$=E+1,H=0,D=0,j=new F;for(let K=0;K<$;K++){let U=K*I-N;for(let se=0;se<O;se++){let ge=se*y-L;j[m]=ge*w,j[p]=U*M,j[x]=P,c.push(j.x,j.y,j.z),j[m]=0,j[p]=0,j[x]=S>0?1:-1,h.push(j.x,j.y,j.z),u.push(se/b),u.push(1-K/E),H+=1}}for(let K=0;K<E;K++)for(let U=0;U<b;U++){let se=d+U+O*K,ge=d+U+O*(K+1),X=d+(U+1)+O*(K+1),Y=d+(U+1)+O*K;l.push(se,ge,Y),l.push(ge,X,Y),D+=6}a.addGroup(f,D,_),f+=D,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Qs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function dn(i){let e={};for(let t=0;t<i.length;t++){let n=Qs(i[t]);for(let s in n)e[s]=n[s]}return e}function H0(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Hf(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ut.workingColorSpace}var rl={clone:Qs,merge:dn},V0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,G0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,pn=class extends fn{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=V0,this.fragmentShader=G0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Qs(e.uniforms),this.uniformsGroups=H0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Sa=class extends Rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=qn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ni=new F,Rd=new _e,Cd=new _e,jt=class extends Sa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Js*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Hs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Js*2*Math.atan(Math.tan(Hs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z),Ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z)}getViewSize(e,t){return this.getViewBounds(e,Rd,Cd),t.subVectors(Cd,Rd)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Hs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Cs=-90,Is=1,Zc=class extends Rt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new jt(Cs,Is,e,t);s.layers=this.layers,this.add(s);let r=new jt(Cs,Is,e,t);r.layers=this.layers,this.add(r);let o=new jt(Cs,Is,e,t);o.layers=this.layers,this.add(o);let a=new jt(Cs,Is,e,t);a.layers=this.layers,this.add(a);let l=new jt(Cs,Is,e,t);l.layers=this.layers,this.add(l);let c=new jt(Cs,Is,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===qn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===va)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Ea=class extends en{constructor(e,t,n,s,r,o,a,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:qs,super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Kc=class extends xi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ea(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:yn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ut(5,5,5),r=new pn({name:"CubemapFromEquirect",uniforms:Qs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:Oi});r.uniforms.tEquirect.value=t;let o=new Ge(s,r),a=t.minFilter;return t.minFilter===Jn&&(t.minFilter=yn),new Zc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},ql=new F,W0=new F,q0=new st,Vn=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=ql.subVectors(n,t).cross(W0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ql),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||q0.getNormalMatrix(e),s=this.coplanarPoint(ql).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},es=new Sn,Xo=new F,to=class{constructor(e=new Vn,t=new Vn,n=new Vn,s=new Vn,r=new Vn,o=new Vn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=qn){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],m=s[10],p=s[11],x=s[12],w=s[13],M=s[14],v=s[15];if(n[0].setComponents(l-r,d-c,p-f,v-x).normalize(),n[1].setComponents(l+r,d+c,p+f,v+x).normalize(),n[2].setComponents(l+o,d+h,p+g,v+w).normalize(),n[3].setComponents(l-o,d-h,p-g,v-w).normalize(),n[4].setComponents(l-a,d-u,p-m,v-M).normalize(),t===qn)n[5].setComponents(l+a,d+u,p+m,v+M).normalize();else if(t===va)n[5].setComponents(a,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),es.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),es.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(es)}intersectsSprite(e){return es.center.set(0,0,0),es.radius=.7071067811865476,es.applyMatrix4(e.matrixWorld),this.intersectsSphere(es)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Xo.x=s.normal.x>0?e.max.x:e.min.x,Xo.y=s.normal.y>0?e.max.y:e.min.y,Xo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Vf(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function X0(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],m=u[f];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++d,u[d]=m)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let m=u[f];i.bufferSubData(c,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var er=class i extends bt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,d=t/l,f=[],g=[],m=[],p=[];for(let x=0;x<h;x++){let w=x*d-o;for(let M=0;M<c;M++){let v=M*u-r;g.push(v,-w,0),m.push(0,0,1),p.push(M/a),p.push(1-x/l)}}for(let x=0;x<l;x++)for(let w=0;w<a;w++){let M=w+c*x,v=w+c*(x+1),R=w+1+c*(x+1),S=w+1+c*x;f.push(M,v,S),f.push(v,R,S)}this.setIndex(f),this.setAttribute("position",new xt(g,3)),this.setAttribute("normal",new xt(m,3)),this.setAttribute("uv",new xt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Y0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,j0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Z0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,K0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,J0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Q0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,eg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ng=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,ig=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,og=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ag=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,lg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,cg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,hg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ug=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,pg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,mg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,gg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,xg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,yg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,vg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,_g=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Mg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Eg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ag=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Rg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Cg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ig=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Pg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Dg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Fg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ng=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ug=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Og=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,$g=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,qg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Xg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Yg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Kg=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ex=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,nx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,ix=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ox=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ax=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,lx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,hx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ux=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,dx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,fx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,px=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,gx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,xx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,yx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,_x=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,bx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Mx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ex=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ax=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Rx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Ix=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Px=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Lx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Dx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,kx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Fx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ux=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Bx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ox=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$x=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Gx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,qx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Xx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Yx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zx=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ey=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ty=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ny=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,iy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ry=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,oy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ay=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ly=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hy=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uy=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,dy=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fy=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,py=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,my=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xy=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,yy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_y=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,by=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,wy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,My=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sy=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ey=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ty=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,at={alphahash_fragment:Y0,alphahash_pars_fragment:j0,alphamap_fragment:Z0,alphamap_pars_fragment:K0,alphatest_fragment:J0,alphatest_pars_fragment:Q0,aomap_fragment:eg,aomap_pars_fragment:tg,batching_pars_vertex:ng,batching_vertex:ig,begin_vertex:sg,beginnormal_vertex:rg,bsdfs:og,iridescence_fragment:ag,bumpmap_pars_fragment:lg,clipping_planes_fragment:cg,clipping_planes_pars_fragment:hg,clipping_planes_pars_vertex:ug,clipping_planes_vertex:dg,color_fragment:fg,color_pars_fragment:pg,color_pars_vertex:mg,color_vertex:gg,common:xg,cube_uv_reflection_fragment:yg,defaultnormal_vertex:vg,displacementmap_pars_vertex:_g,displacementmap_vertex:bg,emissivemap_fragment:wg,emissivemap_pars_fragment:Mg,colorspace_fragment:Sg,colorspace_pars_fragment:Eg,envmap_fragment:Tg,envmap_common_pars_fragment:Ag,envmap_pars_fragment:Rg,envmap_pars_vertex:Cg,envmap_physical_pars_fragment:$g,envmap_vertex:Ig,fog_vertex:Pg,fog_pars_vertex:Lg,fog_fragment:Dg,fog_pars_fragment:kg,gradientmap_pars_fragment:Fg,lightmap_pars_fragment:Ng,lights_lambert_fragment:Ug,lights_lambert_pars_fragment:Bg,lights_pars_begin:Og,lights_toon_fragment:zg,lights_toon_pars_fragment:Hg,lights_phong_fragment:Vg,lights_phong_pars_fragment:Gg,lights_physical_fragment:Wg,lights_physical_pars_fragment:qg,lights_fragment_begin:Xg,lights_fragment_maps:Yg,lights_fragment_end:jg,logdepthbuf_fragment:Zg,logdepthbuf_pars_fragment:Kg,logdepthbuf_pars_vertex:Jg,logdepthbuf_vertex:Qg,map_fragment:ex,map_pars_fragment:tx,map_particle_fragment:nx,map_particle_pars_fragment:ix,metalnessmap_fragment:sx,metalnessmap_pars_fragment:rx,morphinstance_vertex:ox,morphcolor_vertex:ax,morphnormal_vertex:lx,morphtarget_pars_vertex:cx,morphtarget_vertex:hx,normal_fragment_begin:ux,normal_fragment_maps:dx,normal_pars_fragment:fx,normal_pars_vertex:px,normal_vertex:mx,normalmap_pars_fragment:gx,clearcoat_normal_fragment_begin:xx,clearcoat_normal_fragment_maps:yx,clearcoat_pars_fragment:vx,iridescence_pars_fragment:_x,opaque_fragment:bx,packing:wx,premultiplied_alpha_fragment:Mx,project_vertex:Sx,dithering_fragment:Ex,dithering_pars_fragment:Tx,roughnessmap_fragment:Ax,roughnessmap_pars_fragment:Rx,shadowmap_pars_fragment:Cx,shadowmap_pars_vertex:Ix,shadowmap_vertex:Px,shadowmask_pars_fragment:Lx,skinbase_vertex:Dx,skinning_pars_vertex:kx,skinning_vertex:Fx,skinnormal_vertex:Nx,specularmap_fragment:Ux,specularmap_pars_fragment:Bx,tonemapping_fragment:Ox,tonemapping_pars_fragment:$x,transmission_fragment:zx,transmission_pars_fragment:Hx,uv_pars_fragment:Vx,uv_pars_vertex:Gx,uv_vertex:Wx,worldpos_vertex:qx,background_vert:Xx,background_frag:Yx,backgroundCube_vert:jx,backgroundCube_frag:Zx,cube_vert:Kx,cube_frag:Jx,depth_vert:Qx,depth_frag:ey,distanceRGBA_vert:ty,distanceRGBA_frag:ny,equirect_vert:iy,equirect_frag:sy,linedashed_vert:ry,linedashed_frag:oy,meshbasic_vert:ay,meshbasic_frag:ly,meshlambert_vert:cy,meshlambert_frag:hy,meshmatcap_vert:uy,meshmatcap_frag:dy,meshnormal_vert:fy,meshnormal_frag:py,meshphong_vert:my,meshphong_frag:gy,meshphysical_vert:xy,meshphysical_frag:yy,meshtoon_vert:vy,meshtoon_frag:_y,points_vert:by,points_frag:wy,shadow_vert:My,shadow_frag:Sy,sprite_vert:Ey,sprite_frag:Ty},Ce={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new _e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new _e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},Kn={basic:{uniforms:dn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:dn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new He(0)}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:dn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:dn([Ce.common,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.roughnessmap,Ce.metalnessmap,Ce.fog,Ce.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:dn([Ce.common,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.gradientmap,Ce.fog,Ce.lights,{emissive:{value:new He(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:dn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:dn([Ce.points,Ce.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:dn([Ce.common,Ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:dn([Ce.common,Ce.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:dn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:dn([Ce.sprite,Ce.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distanceRGBA:{uniforms:dn([Ce.common,Ce.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distanceRGBA_vert,fragmentShader:at.distanceRGBA_frag},shadow:{uniforms:dn([Ce.lights,Ce.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};Kn.physical={uniforms:dn([Kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new _e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new _e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new _e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var Yo={r:0,b:0,g:0},ts=new En,Ay=new We;function Ry(i,e,t,n,s,r,o){let a=new He(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(w){let M=w.isScene===!0?w.background:null;return M&&M.isTexture&&(M=(w.backgroundBlurriness>0?t:e).get(M)),M}function m(w){let M=!1,v=g(w);v===null?x(a,l):v&&v.isColor&&(x(v,1),M=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(w,M){let v=g(M);v&&(v.isCubeTexture||v.mapping===tl)?(h===void 0&&(h=new Ge(new Ut(1,1,1),new pn({name:"BackgroundCubeMaterial",uniforms:Qs(Kn.backgroundCube.uniforms),vertexShader:Kn.backgroundCube.vertexShader,fragmentShader:Kn.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,S,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ts.copy(M.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ay.makeRotationFromEuler(ts)),h.material.toneMapped=ut.getTransfer(v.colorSpace)!==At,(u!==v||d!==v.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,d=v.version,f=i.toneMapping),h.layers.enableAll(),w.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Ge(new er(2,2),new pn({name:"BackgroundMaterial",uniforms:Qs(Kn.background.uniforms),vertexShader:Kn.background.vertexShader,fragmentShader:Kn.background.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=ut.getTransfer(v.colorSpace)!==At,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,f=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function x(w,M){w.getRGB(Yo,Hf(i)),n.buffers.color.setClear(Yo.r,Yo.g,Yo.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(w,M=1){a.set(w),l=M,x(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(w){l=w,x(a,l)},render:m,addToRenderList:p}}function Cy(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(y,I,L,N,P){let O=!1,$=u(N,L,I);r!==$&&(r=$,c(r.object)),O=f(y,N,L,P),O&&g(y,N,L,P),P!==null&&e.update(P,i.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,v(y,I,L,N),P!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(P).buffer))}function l(){return i.createVertexArray()}function c(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function u(y,I,L){let N=L.wireframe===!0,P=n[y.id];P===void 0&&(P={},n[y.id]=P);let O=P[I.id];O===void 0&&(O={},P[I.id]=O);let $=O[N];return $===void 0&&($=d(l()),O[N]=$),$}function d(y){let I=[],L=[],N=[];for(let P=0;P<t;P++)I[P]=0,L[P]=0,N[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:L,attributeDivisors:N,object:y,attributes:{},index:null}}function f(y,I,L,N){let P=r.attributes,O=I.attributes,$=0,H=L.getAttributes();for(let D in H)if(H[D].location>=0){let K=P[D],U=O[D];if(U===void 0&&(D==="instanceMatrix"&&y.instanceMatrix&&(U=y.instanceMatrix),D==="instanceColor"&&y.instanceColor&&(U=y.instanceColor)),K===void 0||K.attribute!==U||U&&K.data!==U.data)return!0;$++}return r.attributesNum!==$||r.index!==N}function g(y,I,L,N){let P={},O=I.attributes,$=0,H=L.getAttributes();for(let D in H)if(H[D].location>=0){let K=O[D];K===void 0&&(D==="instanceMatrix"&&y.instanceMatrix&&(K=y.instanceMatrix),D==="instanceColor"&&y.instanceColor&&(K=y.instanceColor));let U={};U.attribute=K,K&&K.data&&(U.data=K.data),P[D]=U,$++}r.attributes=P,r.attributesNum=$,r.index=N}function m(){let y=r.newAttributes;for(let I=0,L=y.length;I<L;I++)y[I]=0}function p(y){x(y,0)}function x(y,I){let L=r.newAttributes,N=r.enabledAttributes,P=r.attributeDivisors;L[y]=1,N[y]===0&&(i.enableVertexAttribArray(y),N[y]=1),P[y]!==I&&(i.vertexAttribDivisor(y,I),P[y]=I)}function w(){let y=r.newAttributes,I=r.enabledAttributes;for(let L=0,N=I.length;L<N;L++)I[L]!==y[L]&&(i.disableVertexAttribArray(L),I[L]=0)}function M(y,I,L,N,P,O,$){$===!0?i.vertexAttribIPointer(y,I,L,P,O):i.vertexAttribPointer(y,I,L,N,P,O)}function v(y,I,L,N){m();let P=N.attributes,O=L.getAttributes(),$=I.defaultAttributeValues;for(let H in O){let D=O[H];if(D.location>=0){let j=P[H];if(j===void 0&&(H==="instanceMatrix"&&y.instanceMatrix&&(j=y.instanceMatrix),H==="instanceColor"&&y.instanceColor&&(j=y.instanceColor)),j!==void 0){let K=j.normalized,U=j.itemSize,se=e.get(j);if(se===void 0)continue;let ge=se.buffer,X=se.type,Y=se.bytesPerElement,de=X===i.INT||X===i.UNSIGNED_INT||j.gpuType===Uh;if(j.isInterleavedBufferAttribute){let fe=j.data,le=fe.stride,Ae=j.offset;if(fe.isInstancedInterleavedBuffer){for(let Re=0;Re<D.locationSize;Re++)x(D.location+Re,fe.meshPerAttribute);y.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Re=0;Re<D.locationSize;Re++)p(D.location+Re);i.bindBuffer(i.ARRAY_BUFFER,ge);for(let Re=0;Re<D.locationSize;Re++)M(D.location+Re,U/D.locationSize,X,K,le*Y,(Ae+U/D.locationSize*Re)*Y,de)}else{if(j.isInstancedBufferAttribute){for(let fe=0;fe<D.locationSize;fe++)x(D.location+fe,j.meshPerAttribute);y.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let fe=0;fe<D.locationSize;fe++)p(D.location+fe);i.bindBuffer(i.ARRAY_BUFFER,ge);for(let fe=0;fe<D.locationSize;fe++)M(D.location+fe,U/D.locationSize,X,K,U*Y,U/D.locationSize*fe*Y,de)}}else if($!==void 0){let K=$[H];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(D.location,K);break;case 3:i.vertexAttrib3fv(D.location,K);break;case 4:i.vertexAttrib4fv(D.location,K);break;default:i.vertexAttrib1fv(D.location,K)}}}}w()}function R(){E();for(let y in n){let I=n[y];for(let L in I){let N=I[L];for(let P in N)h(N[P].object),delete N[P];delete I[L]}delete n[y]}}function S(y){if(n[y.id]===void 0)return;let I=n[y.id];for(let L in I){let N=I[L];for(let P in N)h(N[P].object),delete N[P];delete I[L]}delete n[y.id]}function b(y){for(let I in n){let L=n[I];if(L[y.id]===void 0)continue;let N=L[y.id];for(let P in N)h(N[P].object),delete N[P];delete L[y.id]}}function E(){_(),o=!0,r!==s&&(r=s,c(r.object))}function _(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:_,dispose:R,releaseStatesOfGeometry:S,releaseStatesOfProgram:b,initAttributes:m,enableAttribute:p,disableUnusedAttributes:w}}function Iy(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}function l(c,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let m=0;m<u;m++)g+=h[m]*d[m];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Py(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let b=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(b){return!(b!==Pn&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(b){let E=b===mo&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==gi&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&b!==Wn&&!E)}function l(b){if(b==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),x=i.getParameter(i.MAX_VERTEX_ATTRIBS),w=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:m,maxCubemapSize:p,maxAttributes:x,maxVertexUniforms:w,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:R,maxSamples:S}}function Ly(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Vn,a=new st,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,m=u.clipIntersection,p=u.clipShadows,x=i.get(u);if(!s||g===null||g.length===0||r&&!p)r?h(null):c();else{let w=r?0:n,M=w*4,v=x.clippingState||null;l.value=v,v=h(g,d,M,f);for(let R=0;R!==M;++R)v[R]=t[R];x.clippingState=v,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){let m=u!==null?u.length:0,p=null;if(m!==0){if(p=l.value,g!==!0||p===null){let x=f+m*4,w=d.matrixWorldInverse;a.getNormalMatrix(w),(p===null||p.length<x)&&(p=new Float32Array(x));for(let M=0,v=f;M!==m;++M,v+=4)o.copy(u[M]).applyMatrix4(w,a),o.normal.toArray(p,v),p[v+3]=o.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=m,e.numIntersection=0,p}}function Dy(i){let e=new WeakMap;function t(o,a){return a===yc?o.mapping=qs:a===vc&&(o.mapping=Xs),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===yc||a===vc)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Kc(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var tr=class extends Sa{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Bs=4,Id=[.125,.215,.35,.446,.526,.582],rs=20,Xl=new tr,Pd=new He,Yl=null,jl=0,Zl=0,Kl=!1,is=(1+Math.sqrt(5))/2,Ps=1/is,Ld=[new F(-is,Ps,0),new F(is,Ps,0),new F(-Ps,0,is),new F(Ps,0,is),new F(0,is,-Ps),new F(0,is,Ps),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],nr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){Yl=this._renderer.getRenderTarget(),jl=this._renderer.getActiveCubeFace(),Zl=this._renderer.getActiveMipmapLevel(),Kl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Yl,jl,Zl),this._renderer.xr.enabled=Kl,e.scissorTest=!1,jo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===qs||e.mapping===Xs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Yl=this._renderer.getRenderTarget(),jl=this._renderer.getActiveCubeFace(),Zl=this._renderer.getActiveMipmapLevel(),Kl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:yn,minFilter:yn,generateMipmaps:!1,type:mo,format:Pn,colorSpace:tn,depthBuffer:!1},s=Dd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Dd(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ky(r)),this._blurMaterial=Fy(r,e,t)}return s}_compileMaterial(e){let t=new Ge(this._lodPlanes[0],e);this._renderer.compile(t,Xl)}_sceneToCubeUV(e,t,n,s){let a=new jt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Pd),h.toneMapping=Qn,h.autoClear=!1;let f=new Bt({name:"PMREM.Background",side:sn,depthWrite:!1,depthTest:!1}),g=new Ge(new Ut,f),m=!1,p=e.background;p?p.isColor&&(f.color.copy(p),e.background=null,m=!0):(f.color.copy(Pd),m=!0);for(let x=0;x<6;x++){let w=x%3;w===0?(a.up.set(0,l[x],0),a.lookAt(c[x],0,0)):w===1?(a.up.set(0,0,l[x]),a.lookAt(0,c[x],0)):(a.up.set(0,l[x],0),a.lookAt(0,0,c[x]));let M=this._cubeSize;jo(s,w*M,x>2?M:0,M,M),h.setRenderTarget(s),m&&h.render(g,a),h.render(e,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===qs||e.mapping===Xs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=kd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ge(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;jo(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,Xl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Ld[(s-r-1)%Ld.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Ge(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*rs-1),m=r/g,p=isFinite(r)?1+Math.floor(h*m):rs;p>rs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${rs}`);let x=[],w=0;for(let b=0;b<rs;++b){let E=b/m,_=Math.exp(-E*E/2);x.push(_),b===0?w+=_:b<p&&(w+=2*_)}for(let b=0;b<x.length;b++)x[b]=x[b]/w;d.envMap.value=e.texture,d.samples.value=p,d.weights.value=x,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;let v=this._sizeLods[s],R=3*v*(s>M-Bs?s-M+Bs:0),S=4*(this._cubeSize-v);jo(t,R,S,3*v,2*v),l.setRenderTarget(t),l.render(u,Xl)}};function ky(i){let e=[],t=[],n=[],s=i,r=i-Bs+1+Id.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-Bs?l=Id[o-i+Bs-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,m=3,p=2,x=1,w=new Float32Array(m*g*f),M=new Float32Array(p*g*f),v=new Float32Array(x*g*f);for(let S=0;S<f;S++){let b=S%3*2/3-1,E=S>2?0:-1,_=[b,E,0,b+2/3,E,0,b+2/3,E+1,0,b,E,0,b+2/3,E+1,0,b,E+1,0];w.set(_,m*g*S),M.set(d,p*g*S);let y=[S,S,S,S,S,S];v.set(y,x*g*S)}let R=new bt;R.setAttribute("position",new Dt(w,m)),R.setAttribute("uv",new Dt(M,p)),R.setAttribute("faceIndex",new Dt(v,x)),e.push(R),s>Bs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Dd(i,e,t){let n=new xi(i,e,t);return n.texture.mapping=tl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function jo(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Fy(i,e,t){let n=new Float32Array(rs),s=new F(0,1,0);return new pn({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Oi,depthTest:!1,depthWrite:!1})}function kd(){return new pn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Oi,depthTest:!1,depthWrite:!1})}function Fd(){return new pn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Oi,depthTest:!1,depthWrite:!1})}function Xh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Ny(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===yc||l===vc,h=l===qs||l===Xs;if(c||h){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new nr(i)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new nr(i)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Uy(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Vr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function By(i,e,t,n){let s={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);for(let g in d.morphAttributes){let m=d.morphAttributes[g];for(let p=0,x=m.length;p<x;p++)e.remove(m[p])}d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)e.update(d[g],i.ARRAY_BUFFER);let f=u.morphAttributes;for(let g in f){let m=f[g];for(let p=0,x=m.length;p<x;p++)e.update(m[p],i.ARRAY_BUFFER)}}function c(u){let d=[],f=u.index,g=u.attributes.position,m=0;if(f!==null){let w=f.array;m=f.version;for(let M=0,v=w.length;M<v;M+=3){let R=w[M+0],S=w[M+1],b=w[M+2];d.push(R,S,S,b,b,R)}}else if(g!==void 0){let w=g.array;m=g.version;for(let M=0,v=w.length/3-1;M<v;M+=3){let R=M+0,S=M+1,b=M+2;d.push(R,S,S,b,b,R)}}else return;let p=new($f(d)?Ma:wa)(d,1);p.version=m;let x=r.get(u);x&&e.remove(x),r.set(u,p)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Oy(i,e,t){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*o),t.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),t.update(f,n,g))}function h(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let p=0;for(let x=0;x<g;x++)p+=f[x];t.update(p,n,1)}function u(d,f,g,m){if(g===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let x=0;x<d.length;x++)c(d[x]/o,f[x],m[x]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,m,0,g);let x=0;for(let w=0;w<g;w++)x+=f[w]*m[w];t.update(x,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function $y(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function zy(i,e,t){let n=new WeakMap,s=new gt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let _=function(){b.dispose(),n.delete(a),a.removeEventListener("dispose",_)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],M=0;f===!0&&(M=1),g===!0&&(M=2),m===!0&&(M=3);let v=a.attributes.position.count*M,R=1;v>e.maxTextureSize&&(R=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let S=new Float32Array(v*R*4*u),b=new ba(S,v,R,u);b.type=Wn,b.needsUpdate=!0;let E=M*4;for(let y=0;y<u;y++){let I=p[y],L=x[y],N=w[y],P=v*R*4*y;for(let O=0;O<I.count;O++){let $=O*E;f===!0&&(s.fromBufferAttribute(I,O),S[P+$+0]=s.x,S[P+$+1]=s.y,S[P+$+2]=s.z,S[P+$+3]=0),g===!0&&(s.fromBufferAttribute(L,O),S[P+$+4]=s.x,S[P+$+5]=s.y,S[P+$+6]=s.z,S[P+$+7]=0),m===!0&&(s.fromBufferAttribute(N,O),S[P+$+8]=s.x,S[P+$+9]=s.y,S[P+$+10]=s.z,S[P+$+11]=N.itemSize===4?s.w:1)}}d={count:u,texture:b,size:new _e(v,R)},n.set(a,d),a.addEventListener("dispose",_)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let m=0;m<c.length;m++)f+=c[m];let g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Hy(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var Ta=class extends en{constructor(e,t,n,s,r,o,a,l,c,h=zs){if(h!==zs&&h!==js)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===zs&&(n=as),n===void 0&&h===js&&(n=Ys),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:cn,this.minFilter=l!==void 0?l:cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Gf=new en,Nd=new Ta(1,1),Wf=new ba,qf=new jc,Xf=new Ea,Ud=[],Bd=[],Od=new Float32Array(16),$d=new Float32Array(9),zd=new Float32Array(4);function hr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Ud[s];if(r===void 0&&(r=new Float32Array(s),Ud[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Zt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Kt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ol(i,e){let t=Bd[e];t===void 0&&(t=new Int32Array(e),Bd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Vy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Gy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2fv(this.addr,e),Kt(t,e)}}function Wy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Zt(t,e))return;i.uniform3fv(this.addr,e),Kt(t,e)}}function qy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4fv(this.addr,e),Kt(t,e)}}function Xy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;zd.set(n),i.uniformMatrix2fv(this.addr,!1,zd),Kt(t,n)}}function Yy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;$d.set(n),i.uniformMatrix3fv(this.addr,!1,$d),Kt(t,n)}}function jy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;Od.set(n),i.uniformMatrix4fv(this.addr,!1,Od),Kt(t,n)}}function Zy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ky(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2iv(this.addr,e),Kt(t,e)}}function Jy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3iv(this.addr,e),Kt(t,e)}}function Qy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4iv(this.addr,e),Kt(t,e)}}function ev(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function tv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2uiv(this.addr,e),Kt(t,e)}}function nv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3uiv(this.addr,e),Kt(t,e)}}function iv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4uiv(this.addr,e),Kt(t,e)}}function sv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Nd.compareFunction=Of,r=Nd):r=Gf,t.setTexture2D(e||r,s)}function rv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||qf,s)}function ov(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Xf,s)}function av(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Wf,s)}function lv(i){switch(i){case 5126:return Vy;case 35664:return Gy;case 35665:return Wy;case 35666:return qy;case 35674:return Xy;case 35675:return Yy;case 35676:return jy;case 5124:case 35670:return Zy;case 35667:case 35671:return Ky;case 35668:case 35672:return Jy;case 35669:case 35673:return Qy;case 5125:return ev;case 36294:return tv;case 36295:return nv;case 36296:return iv;case 35678:case 36198:case 36298:case 36306:case 35682:return sv;case 35679:case 36299:case 36307:return rv;case 35680:case 36300:case 36308:case 36293:return ov;case 36289:case 36303:case 36311:case 36292:return av}}function cv(i,e){i.uniform1fv(this.addr,e)}function hv(i,e){let t=hr(e,this.size,2);i.uniform2fv(this.addr,t)}function uv(i,e){let t=hr(e,this.size,3);i.uniform3fv(this.addr,t)}function dv(i,e){let t=hr(e,this.size,4);i.uniform4fv(this.addr,t)}function fv(i,e){let t=hr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function pv(i,e){let t=hr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function mv(i,e){let t=hr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function gv(i,e){i.uniform1iv(this.addr,e)}function xv(i,e){i.uniform2iv(this.addr,e)}function yv(i,e){i.uniform3iv(this.addr,e)}function vv(i,e){i.uniform4iv(this.addr,e)}function _v(i,e){i.uniform1uiv(this.addr,e)}function bv(i,e){i.uniform2uiv(this.addr,e)}function wv(i,e){i.uniform3uiv(this.addr,e)}function Mv(i,e){i.uniform4uiv(this.addr,e)}function Sv(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Gf,r[o])}function Ev(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||qf,r[o])}function Tv(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Xf,r[o])}function Av(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Wf,r[o])}function Rv(i){switch(i){case 5126:return cv;case 35664:return hv;case 35665:return uv;case 35666:return dv;case 35674:return fv;case 35675:return pv;case 35676:return mv;case 5124:case 35670:return gv;case 35667:case 35671:return xv;case 35668:case 35672:return yv;case 35669:case 35673:return vv;case 5125:return _v;case 36294:return bv;case 36295:return wv;case 36296:return Mv;case 35678:case 36198:case 36298:case 36306:case 35682:return Sv;case 35679:case 36299:case 36307:return Ev;case 35680:case 36300:case 36308:case 36293:return Tv;case 36289:case 36303:case 36311:case 36292:return Av}}var Jc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=lv(t.type)}},Qc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Rv(t.type)}},eh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Jl=/(\w+)(\])?(\[|\.)?/g;function Hd(i,e){i.seq.push(e),i.map[e.id]=e}function Cv(i,e,t){let n=i.name,s=n.length;for(Jl.lastIndex=0;;){let r=Jl.exec(n),o=Jl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Hd(t,c===void 0?new Jc(a,i,e):new Qc(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new eh(a),Hd(t,u)),t=u}}}var Gs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);Cv(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Vd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Iv=37297,Pv=0;function Lv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Gd=new st;function Dv(i){ut._getMatrix(Gd,ut.workingColorSpace,i);let e=`mat3( ${Gd.elements.map(t=>t.toFixed(4))} )`;switch(ut.getTransfer(i)){case il:return[e,"LinearTransferOETF"];case At:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Wd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Lv(i.getShaderSource(e),o)}else return s}function kv(i,e){let t=Dv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Fv(i,e){let t;switch(e){case qm:t="Linear";break;case Xm:t="Reinhard";break;case Ym:t="Cineon";break;case Fh:t="ACESFilmic";break;case Zm:t="AgX";break;case Km:t="Neutral";break;case jm:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Zo=new F;function Nv(){ut.getLuminanceCoefficients(Zo);let i=Zo.x.toFixed(4),e=Zo.y.toFixed(4),t=Zo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Uv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Gr).join(`
`)}function Bv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ov(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Gr(i){return i!==""}function qd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Xd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var $v=/^[ \t]*#include +<([\w\d./]+)>/gm;function th(i){return i.replace($v,Hv)}var zv=new Map;function Hv(i,e){let t=at[e];if(t===void 0){let n=zv.get(e);if(n!==void 0)t=at[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return th(t)}var Vv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yd(i){return i.replace(Vv,Gv)}function Gv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function jd(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Wv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===el?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Dh?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===di&&(e="SHADOWMAP_TYPE_VSM"),e}function qv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case qs:case Xs:e="ENVMAP_TYPE_CUBE";break;case tl:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Xv(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Xs:e="ENVMAP_MODE_REFRACTION";break}return e}function Yv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case kh:e="ENVMAP_BLENDING_MULTIPLY";break;case Gm:e="ENVMAP_BLENDING_MIX";break;case Wm:e="ENVMAP_BLENDING_ADD";break}return e}function jv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Zv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Wv(t),c=qv(t),h=Xv(t),u=Yv(t),d=jv(t),f=Uv(t),g=Bv(r),m=s.createProgram(),p,x,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Gr).join(`
`),p.length>0&&(p+=`
`),x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Gr).join(`
`),x.length>0&&(x+=`
`)):(p=[jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Gr).join(`
`),x=[jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Qn?"#define TONE_MAPPING":"",t.toneMapping!==Qn?at.tonemapping_pars_fragment:"",t.toneMapping!==Qn?Fv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,kv("linearToOutputTexel",t.outputColorSpace),Nv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Gr).join(`
`)),o=th(o),o=qd(o,t),o=Xd(o,t),a=th(a),a=qd(a,t),a=Xd(a,t),o=Yd(o),a=Yd(a),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,x=["#define varying in",t.glslVersion===ld?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ld?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let M=w+p+o,v=w+x+a,R=Vd(s,s.VERTEX_SHADER,M),S=Vd(s,s.FRAGMENT_SHADER,v);s.attachShader(m,R),s.attachShader(m,S),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function b(I){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(m).trim(),N=s.getShaderInfoLog(R).trim(),P=s.getShaderInfoLog(S).trim(),O=!0,$=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,R,S);else{let H=Wd(s,R,"vertex"),D=Wd(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+L+`
`+H+`
`+D)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(N===""||P==="")&&($=!1);$&&(I.diagnostics={runnable:O,programLog:L,vertexShader:{log:N,prefix:p},fragmentShader:{log:P,prefix:x}})}s.deleteShader(R),s.deleteShader(S),E=new Gs(s,m),_=Ov(s,m)}let E;this.getUniforms=function(){return E===void 0&&b(this),E};let _;this.getAttributes=function(){return _===void 0&&b(this),_};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(m,Iv)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Pv++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=R,this.fragmentShader=S,this}var Kv=0,nh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ih(e),t.set(e,n)),n}},ih=class{constructor(e){this.id=Kv++,this.code=e,this.usedTimes=0}};function Jv(i,e,t,n,s,r,o){let a=new eo,l=new nh,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,y,I,L,N){let P=L.fog,O=N.geometry,$=_.isMeshStandardMaterial?L.environment:null,H=(_.isMeshStandardMaterial?t:e).get(_.envMap||$),D=H&&H.mapping===tl?H.image.height:null,j=g[_.type];_.precision!==null&&(f=s.getMaxPrecision(_.precision),f!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));let K=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,U=K!==void 0?K.length:0,se=0;O.morphAttributes.position!==void 0&&(se=1),O.morphAttributes.normal!==void 0&&(se=2),O.morphAttributes.color!==void 0&&(se=3);let ge,X,Y,de;if(j){let vt=Kn[j];ge=vt.vertexShader,X=vt.fragmentShader}else ge=_.vertexShader,X=_.fragmentShader,l.update(_),Y=l.getVertexShaderID(_),de=l.getFragmentShaderID(_);let fe=i.getRenderTarget(),le=i.state.buffers.depth.getReversed(),Ae=N.isInstancedMesh===!0,Re=N.isBatchedMesh===!0,Ne=!!_.map,re=!!_.matcap,ue=!!H,k=!!_.aoMap,Be=!!_.lightMap,me=!!_.bumpMap,ke=!!_.normalMap,he=!!_.displacementMap,B=!!_.emissiveMap,W=!!_.metalnessMap,A=!!_.roughnessMap,T=_.anisotropy>0,z=_.clearcoat>0,Z=_.dispersion>0,te=_.iridescence>0,J=_.sheen>0,be=_.transmission>0,ve=T&&!!_.anisotropyMap,Pe=z&&!!_.clearcoatMap,nt=z&&!!_.clearcoatNormalMap,ce=z&&!!_.clearcoatRoughnessMap,Ee=te&&!!_.iridescenceMap,Je=te&&!!_.iridescenceThicknessMap,Ze=J&&!!_.sheenColorMap,ze=J&&!!_.sheenRoughnessMap,dt=!!_.specularMap,rt=!!_.specularColorMap,mt=!!_.specularIntensityMap,V=be&&!!_.transmissionMap,Le=be&&!!_.thicknessMap,ae=!!_.gradientMap,pe=!!_.alphaMap,Fe=_.alphaTest>0,Ie=!!_.alphaHash,et=!!_.extensions,It=Qn;_.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(It=i.toneMapping);let Xt={shaderID:j,shaderType:_.type,shaderName:_.name,vertexShader:ge,fragmentShader:X,defines:_.defines,customVertexShaderID:Y,customFragmentShaderID:de,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:Re,batchingColor:Re&&N._colorsTexture!==null,instancing:Ae,instancingColor:Ae&&N.instanceColor!==null,instancingMorph:Ae&&N.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:fe===null?i.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:tn,alphaToCoverage:!!_.alphaToCoverage,map:Ne,matcap:re,envMap:ue,envMapMode:ue&&H.mapping,envMapCubeUVHeight:D,aoMap:k,lightMap:Be,bumpMap:me,normalMap:ke,displacementMap:d&&he,emissiveMap:B,normalMapObjectSpace:ke&&_.normalMapType===n0,normalMapTangentSpace:ke&&_.normalMapType===Gh,metalnessMap:W,roughnessMap:A,anisotropy:T,anisotropyMap:ve,clearcoat:z,clearcoatMap:Pe,clearcoatNormalMap:nt,clearcoatRoughnessMap:ce,dispersion:Z,iridescence:te,iridescenceMap:Ee,iridescenceThicknessMap:Je,sheen:J,sheenColorMap:Ze,sheenRoughnessMap:ze,specularMap:dt,specularColorMap:rt,specularIntensityMap:mt,transmission:be,transmissionMap:V,thicknessMap:Le,gradientMap:ae,opaque:_.transparent===!1&&_.blending===$s&&_.alphaToCoverage===!1,alphaMap:pe,alphaTest:Fe,alphaHash:Ie,combine:_.combine,mapUv:Ne&&m(_.map.channel),aoMapUv:k&&m(_.aoMap.channel),lightMapUv:Be&&m(_.lightMap.channel),bumpMapUv:me&&m(_.bumpMap.channel),normalMapUv:ke&&m(_.normalMap.channel),displacementMapUv:he&&m(_.displacementMap.channel),emissiveMapUv:B&&m(_.emissiveMap.channel),metalnessMapUv:W&&m(_.metalnessMap.channel),roughnessMapUv:A&&m(_.roughnessMap.channel),anisotropyMapUv:ve&&m(_.anisotropyMap.channel),clearcoatMapUv:Pe&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:nt&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ce&&m(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Ee&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:Je&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:Ze&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:ze&&m(_.sheenRoughnessMap.channel),specularMapUv:dt&&m(_.specularMap.channel),specularColorMapUv:rt&&m(_.specularColorMap.channel),specularIntensityMapUv:mt&&m(_.specularIntensityMap.channel),transmissionMapUv:V&&m(_.transmissionMap.channel),thicknessMapUv:Le&&m(_.thicknessMap.channel),alphaMapUv:pe&&m(_.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(ke||T),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(Ne||pe),fog:!!P,useFog:_.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:le,skinning:N.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:U,morphTextureStride:se,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:It,decodeVideoTexture:Ne&&_.map.isVideoTexture===!0&&ut.getTransfer(_.map.colorSpace)===At,decodeVideoTextureEmissive:B&&_.emissiveMap.isVideoTexture===!0&&ut.getTransfer(_.emissiveMap.colorSpace)===At,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Vt,flipSided:_.side===sn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:et&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(et&&_.extensions.multiDraw===!0||Re)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Xt.vertexUv1s=c.has(1),Xt.vertexUv2s=c.has(2),Xt.vertexUv3s=c.has(3),c.clear(),Xt}function x(_){let y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)y.push(I),y.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(w(y,_),M(y,_),y.push(i.outputColorSpace)),y.push(_.customProgramCacheKey),y.join()}function w(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapCubeUVHeight),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.morphAttributeCount),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbes),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function M(_,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),_.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),_.push(a.mask)}function v(_){let y=g[_.type],I;if(y){let L=Kn[y];I=rl.clone(L.uniforms)}else I=_.uniforms;return I}function R(_,y){let I;for(let L=0,N=h.length;L<N;L++){let P=h[L];if(P.cacheKey===y){I=P,++I.usedTimes;break}}return I===void 0&&(I=new Zv(i,y,_,r),h.push(I)),I}function S(_){if(--_.usedTimes===0){let y=h.indexOf(_);h[y]=h[h.length-1],h.pop(),_.destroy()}}function b(_){l.remove(_)}function E(){l.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:v,acquireProgram:R,releaseProgram:S,releaseShaderCache:b,programs:h,dispose:E}}function Qv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function e1(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Zd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Kd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,d,f,g,m,p){let x=i[e];return x===void 0?(x={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:m,group:p},i[e]=x):(x.id=u.id,x.object=u,x.geometry=d,x.material=f,x.groupOrder=g,x.renderOrder=u.renderOrder,x.z=m,x.group=p),e++,x}function a(u,d,f,g,m,p){let x=o(u,d,f,g,m,p);f.transmission>0?n.push(x):f.transparent===!0?s.push(x):t.push(x)}function l(u,d,f,g,m,p){let x=o(u,d,f,g,m,p);f.transmission>0?n.unshift(x):f.transparent===!0?s.unshift(x):t.unshift(x)}function c(u,d){t.length>1&&t.sort(u||e1),n.length>1&&n.sort(d||Zd),s.length>1&&s.sort(d||Zd)}function h(){for(let u=e,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function t1(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Kd,i.set(n,[o])):s>=r.length?(o=new Kd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function n1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new He};break;case"SpotLight":t={position:new F,direction:new F,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function i1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var s1=0;function r1(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function o1(i){let e=new n1,t=i1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);let s=new F,r=new We,o=new We;function a(c){let h=0,u=0,d=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let f=0,g=0,m=0,p=0,x=0,w=0,M=0,v=0,R=0,S=0,b=0;c.sort(r1);for(let _=0,y=c.length;_<y;_++){let I=c[_],L=I.color,N=I.intensity,P=I.distance,O=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=L.r*N,u+=L.g*N,d+=L.b*N;else if(I.isLightProbe){for(let $=0;$<9;$++)n.probe[$].addScaledVector(I.sh.coefficients[$],N);b++}else if(I.isDirectionalLight){let $=e.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let H=I.shadow,D=t.get(I);D.shadowIntensity=H.intensity,D.shadowBias=H.bias,D.shadowNormalBias=H.normalBias,D.shadowRadius=H.radius,D.shadowMapSize=H.mapSize,n.directionalShadow[f]=D,n.directionalShadowMap[f]=O,n.directionalShadowMatrix[f]=I.shadow.matrix,w++}n.directional[f]=$,f++}else if(I.isSpotLight){let $=e.get(I);$.position.setFromMatrixPosition(I.matrixWorld),$.color.copy(L).multiplyScalar(N),$.distance=P,$.coneCos=Math.cos(I.angle),$.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),$.decay=I.decay,n.spot[m]=$;let H=I.shadow;if(I.map&&(n.spotLightMap[R]=I.map,R++,H.updateMatrices(I),I.castShadow&&S++),n.spotLightMatrix[m]=H.matrix,I.castShadow){let D=t.get(I);D.shadowIntensity=H.intensity,D.shadowBias=H.bias,D.shadowNormalBias=H.normalBias,D.shadowRadius=H.radius,D.shadowMapSize=H.mapSize,n.spotShadow[m]=D,n.spotShadowMap[m]=O,v++}m++}else if(I.isRectAreaLight){let $=e.get(I);$.color.copy(L).multiplyScalar(N),$.halfWidth.set(I.width*.5,0,0),$.halfHeight.set(0,I.height*.5,0),n.rectArea[p]=$,p++}else if(I.isPointLight){let $=e.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity),$.distance=I.distance,$.decay=I.decay,I.castShadow){let H=I.shadow,D=t.get(I);D.shadowIntensity=H.intensity,D.shadowBias=H.bias,D.shadowNormalBias=H.normalBias,D.shadowRadius=H.radius,D.shadowMapSize=H.mapSize,D.shadowCameraNear=H.camera.near,D.shadowCameraFar=H.camera.far,n.pointShadow[g]=D,n.pointShadowMap[g]=O,n.pointShadowMatrix[g]=I.shadow.matrix,M++}n.point[g]=$,g++}else if(I.isHemisphereLight){let $=e.get(I);$.skyColor.copy(I.color).multiplyScalar(N),$.groundColor.copy(I.groundColor).multiplyScalar(N),n.hemi[x]=$,x++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ce.LTC_FLOAT_1,n.rectAreaLTC2=Ce.LTC_FLOAT_2):(n.rectAreaLTC1=Ce.LTC_HALF_1,n.rectAreaLTC2=Ce.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let E=n.hash;(E.directionalLength!==f||E.pointLength!==g||E.spotLength!==m||E.rectAreaLength!==p||E.hemiLength!==x||E.numDirectionalShadows!==w||E.numPointShadows!==M||E.numSpotShadows!==v||E.numSpotMaps!==R||E.numLightProbes!==b)&&(n.directional.length=f,n.spot.length=m,n.rectArea.length=p,n.point.length=g,n.hemi.length=x,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=w,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=v+R-S,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=b,E.directionalLength=f,E.pointLength=g,E.spotLength=m,E.rectAreaLength=p,E.hemiLength=x,E.numDirectionalShadows=w,E.numPointShadows=M,E.numSpotShadows=v,E.numSpotMaps=R,E.numLightProbes=b,n.version=s1++)}function l(c,h){let u=0,d=0,f=0,g=0,m=0,p=h.matrixWorldInverse;for(let x=0,w=c.length;x<w;x++){let M=c[x];if(M.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(p),u++}else if(M.isSpotLight){let v=n.spot[f];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(p),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(p),f++}else if(M.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(p),d++}else if(M.isHemisphereLight){let v=n.hemi[m];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(p),m++}}}return{setup:a,setupView:l,state:n}}function Jd(i){let e=new o1(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function a1(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Jd(i),e.set(s,[a])):r>=o.length?(a=new Jd(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var sh=class extends fn{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=e0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},rh=class extends fn{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},l1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,c1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function h1(i,e,t){let n=new to,s=new _e,r=new _e,o=new gt,a=new sh({depthPacking:t0}),l=new rh,c={},h=t.maxTextureSize,u={[ei]:sn,[sn]:ei,[Vt]:Vt},d=new pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _e},radius:{value:4}},vertexShader:l1,fragmentShader:c1}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new bt;g.setAttribute("position",new Dt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new Ge(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=el;let x=this.type;this.render=function(S,b,E){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||S.length===0)return;let _=i.getRenderTarget(),y=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),L=i.state;L.setBlending(Oi),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let N=x!==di&&this.type===di,P=x===di&&this.type!==di;for(let O=0,$=S.length;O<$;O++){let H=S[O],D=H.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;s.copy(D.mapSize);let j=D.getFrameExtents();if(s.multiply(j),r.copy(D.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,D.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,D.mapSize.y=r.y)),D.map===null||N===!0||P===!0){let U=this.type!==di?{minFilter:cn,magFilter:cn}:{};D.map!==null&&D.map.dispose(),D.map=new xi(s.x,s.y,U),D.map.texture.name=H.name+".shadowMap",D.camera.updateProjectionMatrix()}i.setRenderTarget(D.map),i.clear();let K=D.getViewportCount();for(let U=0;U<K;U++){let se=D.getViewport(U);o.set(r.x*se.x,r.y*se.y,r.x*se.z,r.y*se.w),L.viewport(o),D.updateMatrices(H,U),n=D.getFrustum(),v(b,E,D.camera,H,this.type)}D.isPointLightShadow!==!0&&this.type===di&&w(D,E),D.needsUpdate=!1}x=this.type,p.needsUpdate=!1,i.setRenderTarget(_,y,I)};function w(S,b){let E=e.update(m);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new xi(s.x,s.y)),d.uniforms.shadow_pass.value=S.map.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(b,null,E,d,m,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(b,null,E,f,m,null)}function M(S,b,E,_){let y=null,I=E.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(I!==void 0)y=I;else if(y=E.isPointLight===!0?l:a,i.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0){let L=y.uuid,N=b.uuid,P=c[L];P===void 0&&(P={},c[L]=P);let O=P[N];O===void 0&&(O=y.clone(),P[N]=O,b.addEventListener("dispose",R)),y=O}if(y.visible=b.visible,y.wireframe=b.wireframe,_===di?y.side=b.shadowSide!==null?b.shadowSide:b.side:y.side=b.shadowSide!==null?b.shadowSide:u[b.side],y.alphaMap=b.alphaMap,y.alphaTest=b.alphaTest,y.map=b.map,y.clipShadows=b.clipShadows,y.clippingPlanes=b.clippingPlanes,y.clipIntersection=b.clipIntersection,y.displacementMap=b.displacementMap,y.displacementScale=b.displacementScale,y.displacementBias=b.displacementBias,y.wireframeLinewidth=b.wireframeLinewidth,y.linewidth=b.linewidth,E.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let L=i.properties.get(y);L.light=E}return y}function v(S,b,E,_,y){if(S.visible===!1)return;if(S.layers.test(b.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&y===di)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,S.matrixWorld);let N=e.update(S),P=S.material;if(Array.isArray(P)){let O=N.groups;for(let $=0,H=O.length;$<H;$++){let D=O[$],j=P[D.materialIndex];if(j&&j.visible){let K=M(S,j,_,y);S.onBeforeShadow(i,S,b,E,N,K,D),i.renderBufferDirect(E,null,N,K,S,D),S.onAfterShadow(i,S,b,E,N,K,D)}}}else if(P.visible){let O=M(S,P,_,y);S.onBeforeShadow(i,S,b,E,N,O,null),i.renderBufferDirect(E,null,N,O,S,null),S.onAfterShadow(i,S,b,E,N,O,null)}}let L=S.children;for(let N=0,P=L.length;N<P;N++)v(L[N],b,E,_,y)}function R(S){S.target.removeEventListener("dispose",R);for(let E in c){let _=c[E],y=S.target.uuid;y in _&&(_[y].dispose(),delete _[y])}}}var u1={[uc]:dc,[fc]:gc,[pc]:xc,[Ws]:mc,[dc]:uc,[gc]:fc,[xc]:pc,[mc]:Ws};function d1(i,e){function t(){let V=!1,Le=new gt,ae=null,pe=new gt(0,0,0,0);return{setMask:function(Fe){ae!==Fe&&!V&&(i.colorMask(Fe,Fe,Fe,Fe),ae=Fe)},setLocked:function(Fe){V=Fe},setClear:function(Fe,Ie,et,It,Xt){Xt===!0&&(Fe*=It,Ie*=It,et*=It),Le.set(Fe,Ie,et,It),pe.equals(Le)===!1&&(i.clearColor(Fe,Ie,et,It),pe.copy(Le))},reset:function(){V=!1,ae=null,pe.set(-1,0,0,0)}}}function n(){let V=!1,Le=!1,ae=null,pe=null,Fe=null;return{setReversed:function(Ie){if(Le!==Ie){let et=e.get("EXT_clip_control");Le?et.clipControlEXT(et.LOWER_LEFT_EXT,et.ZERO_TO_ONE_EXT):et.clipControlEXT(et.LOWER_LEFT_EXT,et.NEGATIVE_ONE_TO_ONE_EXT);let It=Fe;Fe=null,this.setClear(It)}Le=Ie},getReversed:function(){return Le},setTest:function(Ie){Ie?fe(i.DEPTH_TEST):le(i.DEPTH_TEST)},setMask:function(Ie){ae!==Ie&&!V&&(i.depthMask(Ie),ae=Ie)},setFunc:function(Ie){if(Le&&(Ie=u1[Ie]),pe!==Ie){switch(Ie){case uc:i.depthFunc(i.NEVER);break;case dc:i.depthFunc(i.ALWAYS);break;case fc:i.depthFunc(i.LESS);break;case Ws:i.depthFunc(i.LEQUAL);break;case pc:i.depthFunc(i.EQUAL);break;case mc:i.depthFunc(i.GEQUAL);break;case gc:i.depthFunc(i.GREATER);break;case xc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pe=Ie}},setLocked:function(Ie){V=Ie},setClear:function(Ie){Fe!==Ie&&(Le&&(Ie=1-Ie),i.clearDepth(Ie),Fe=Ie)},reset:function(){V=!1,ae=null,pe=null,Fe=null,Le=!1}}}function s(){let V=!1,Le=null,ae=null,pe=null,Fe=null,Ie=null,et=null,It=null,Xt=null;return{setTest:function(vt){V||(vt?fe(i.STENCIL_TEST):le(i.STENCIL_TEST))},setMask:function(vt){Le!==vt&&!V&&(i.stencilMask(vt),Le=vt)},setFunc:function(vt,gn,Rn){(ae!==vt||pe!==gn||Fe!==Rn)&&(i.stencilFunc(vt,gn,Rn),ae=vt,pe=gn,Fe=Rn)},setOp:function(vt,gn,Rn){(Ie!==vt||et!==gn||It!==Rn)&&(i.stencilOp(vt,gn,Rn),Ie=vt,et=gn,It=Rn)},setLocked:function(vt){V=vt},setClear:function(vt){Xt!==vt&&(i.clearStencil(vt),Xt=vt)},reset:function(){V=!1,Le=null,ae=null,pe=null,Fe=null,Ie=null,et=null,It=null,Xt=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],g=null,m=!1,p=null,x=null,w=null,M=null,v=null,R=null,S=null,b=new He(0,0,0),E=0,_=!1,y=null,I=null,L=null,N=null,P=null,O=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),$=!1,H=0,D=i.getParameter(i.VERSION);D.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(D)[1]),$=H>=1):D.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),$=H>=2);let j=null,K={},U=i.getParameter(i.SCISSOR_BOX),se=i.getParameter(i.VIEWPORT),ge=new gt().fromArray(U),X=new gt().fromArray(se);function Y(V,Le,ae,pe){let Fe=new Uint8Array(4),Ie=i.createTexture();i.bindTexture(V,Ie),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let et=0;et<ae;et++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(Le,0,i.RGBA,1,1,pe,0,i.RGBA,i.UNSIGNED_BYTE,Fe):i.texImage2D(Le+et,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Fe);return Ie}let de={};de[i.TEXTURE_2D]=Y(i.TEXTURE_2D,i.TEXTURE_2D,1),de[i.TEXTURE_CUBE_MAP]=Y(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),de[i.TEXTURE_2D_ARRAY]=Y(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),de[i.TEXTURE_3D]=Y(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),fe(i.DEPTH_TEST),o.setFunc(Ws),me(!1),ke(ed),fe(i.CULL_FACE),k(Oi);function fe(V){h[V]!==!0&&(i.enable(V),h[V]=!0)}function le(V){h[V]!==!1&&(i.disable(V),h[V]=!1)}function Ae(V,Le){return u[V]!==Le?(i.bindFramebuffer(V,Le),u[V]=Le,V===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Le),V===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Le),!0):!1}function Re(V,Le){let ae=f,pe=!1;if(V){ae=d.get(Le),ae===void 0&&(ae=[],d.set(Le,ae));let Fe=V.textures;if(ae.length!==Fe.length||ae[0]!==i.COLOR_ATTACHMENT0){for(let Ie=0,et=Fe.length;Ie<et;Ie++)ae[Ie]=i.COLOR_ATTACHMENT0+Ie;ae.length=Fe.length,pe=!0}}else ae[0]!==i.BACK&&(ae[0]=i.BACK,pe=!0);pe&&i.drawBuffers(ae)}function Ne(V){return g!==V?(i.useProgram(V),g=V,!0):!1}let re={[ss]:i.FUNC_ADD,[Am]:i.FUNC_SUBTRACT,[Rm]:i.FUNC_REVERSE_SUBTRACT};re[Cm]=i.MIN,re[Im]=i.MAX;let ue={[Pm]:i.ZERO,[Lm]:i.ONE,[Dm]:i.SRC_COLOR,[cc]:i.SRC_ALPHA,[Om]:i.SRC_ALPHA_SATURATE,[Um]:i.DST_COLOR,[Fm]:i.DST_ALPHA,[km]:i.ONE_MINUS_SRC_COLOR,[hc]:i.ONE_MINUS_SRC_ALPHA,[Bm]:i.ONE_MINUS_DST_COLOR,[Nm]:i.ONE_MINUS_DST_ALPHA,[$m]:i.CONSTANT_COLOR,[zm]:i.ONE_MINUS_CONSTANT_COLOR,[Hm]:i.CONSTANT_ALPHA,[Vm]:i.ONE_MINUS_CONSTANT_ALPHA};function k(V,Le,ae,pe,Fe,Ie,et,It,Xt,vt){if(V===Oi){m===!0&&(le(i.BLEND),m=!1);return}if(m===!1&&(fe(i.BLEND),m=!0),V!==Tm){if(V!==p||vt!==_){if((x!==ss||v!==ss)&&(i.blendEquation(i.FUNC_ADD),x=ss,v=ss),vt)switch(V){case $s:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ya:i.blendFunc(i.ONE,i.ONE);break;case td:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case nd:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case $s:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ya:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case td:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case nd:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}w=null,M=null,R=null,S=null,b.set(0,0,0),E=0,p=V,_=vt}return}Fe=Fe||Le,Ie=Ie||ae,et=et||pe,(Le!==x||Fe!==v)&&(i.blendEquationSeparate(re[Le],re[Fe]),x=Le,v=Fe),(ae!==w||pe!==M||Ie!==R||et!==S)&&(i.blendFuncSeparate(ue[ae],ue[pe],ue[Ie],ue[et]),w=ae,M=pe,R=Ie,S=et),(It.equals(b)===!1||Xt!==E)&&(i.blendColor(It.r,It.g,It.b,Xt),b.copy(It),E=Xt),p=V,_=!1}function Be(V,Le){V.side===Vt?le(i.CULL_FACE):fe(i.CULL_FACE);let ae=V.side===sn;Le&&(ae=!ae),me(ae),V.blending===$s&&V.transparent===!1?k(Oi):k(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),o.setFunc(V.depthFunc),o.setTest(V.depthTest),o.setMask(V.depthWrite),r.setMask(V.colorWrite);let pe=V.stencilWrite;a.setTest(pe),pe&&(a.setMask(V.stencilWriteMask),a.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),a.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),B(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):le(i.SAMPLE_ALPHA_TO_COVERAGE)}function me(V){y!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),y=V)}function ke(V){V!==Sm?(fe(i.CULL_FACE),V!==I&&(V===ed?i.cullFace(i.BACK):V===Em?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):le(i.CULL_FACE),I=V}function he(V){V!==L&&($&&i.lineWidth(V),L=V)}function B(V,Le,ae){V?(fe(i.POLYGON_OFFSET_FILL),(N!==Le||P!==ae)&&(i.polygonOffset(Le,ae),N=Le,P=ae)):le(i.POLYGON_OFFSET_FILL)}function W(V){V?fe(i.SCISSOR_TEST):le(i.SCISSOR_TEST)}function A(V){V===void 0&&(V=i.TEXTURE0+O-1),j!==V&&(i.activeTexture(V),j=V)}function T(V,Le,ae){ae===void 0&&(j===null?ae=i.TEXTURE0+O-1:ae=j);let pe=K[ae];pe===void 0&&(pe={type:void 0,texture:void 0},K[ae]=pe),(pe.type!==V||pe.texture!==Le)&&(j!==ae&&(i.activeTexture(ae),j=ae),i.bindTexture(V,Le||de[V]),pe.type=V,pe.texture=Le)}function z(){let V=K[j];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function te(){try{i.compressedTexImage3D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function J(){try{i.texSubImage2D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function be(){try{i.texSubImage3D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ve(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Pe(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function nt(){try{i.texStorage2D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ce(){try{i.texStorage3D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ee(){try{i.texImage2D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Je(){try{i.texImage3D.apply(i,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ze(V){ge.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),ge.copy(V))}function ze(V){X.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),X.copy(V))}function dt(V,Le){let ae=c.get(Le);ae===void 0&&(ae=new WeakMap,c.set(Le,ae));let pe=ae.get(V);pe===void 0&&(pe=i.getUniformBlockIndex(Le,V.name),ae.set(V,pe))}function rt(V,Le){let pe=c.get(Le).get(V);l.get(Le)!==pe&&(i.uniformBlockBinding(Le,pe,V.__bindingPointIndex),l.set(Le,pe))}function mt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},j=null,K={},u={},d=new WeakMap,f=[],g=null,m=!1,p=null,x=null,w=null,M=null,v=null,R=null,S=null,b=new He(0,0,0),E=0,_=!1,y=null,I=null,L=null,N=null,P=null,ge.set(0,0,i.canvas.width,i.canvas.height),X.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:fe,disable:le,bindFramebuffer:Ae,drawBuffers:Re,useProgram:Ne,setBlending:k,setMaterial:Be,setFlipSided:me,setCullFace:ke,setLineWidth:he,setPolygonOffset:B,setScissorTest:W,activeTexture:A,bindTexture:T,unbindTexture:z,compressedTexImage2D:Z,compressedTexImage3D:te,texImage2D:Ee,texImage3D:Je,updateUBOMapping:dt,uniformBlockBinding:rt,texStorage2D:nt,texStorage3D:ce,texSubImage2D:J,texSubImage3D:be,compressedTexSubImage2D:ve,compressedTexSubImage3D:Pe,scissor:Ze,viewport:ze,reset:mt}}function Qd(i,e,t,n){let s=f1(n);switch(t){case Lf:return i*e;case kf:return i*e;case Ff:return i*e*2;case $h:return i*e/s.components*s.byteLength;case zh:return i*e/s.components*s.byteLength;case Nf:return i*e*2/s.components*s.byteLength;case Hh:return i*e*2/s.components*s.byteLength;case Df:return i*e*3/s.components*s.byteLength;case Pn:return i*e*4/s.components*s.byteLength;case Vh:return i*e*4/s.components*s.byteLength;case fa:case pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ma:case ga:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bc:case Mc:return Math.max(i,16)*Math.max(e,8)/4;case _c:case wc:return Math.max(i,8)*Math.max(e,8)/2;case Sc:case Ec:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Tc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ac:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Rc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Cc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ic:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Pc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Lc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Dc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case kc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Fc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Nc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Uc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Bc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Oc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case $c:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case xa:case zc:case Hc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Uf:case Vc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Gc:case Wc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function f1(i){switch(i){case gi:case Cf:return{byteLength:1,components:1};case Jr:case If:case mo:return{byteLength:2,components:1};case Bh:case Oh:return{byteLength:2,components:4};case as:case Uh:case Wn:return{byteLength:4,components:1};case Pf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function p1(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new _e,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,T){return f?new OffscreenCanvas(A,T):Qr("canvas")}function m(A,T,z){let Z=1,te=W(A);if((te.width>z||te.height>z)&&(Z=z/Math.max(te.width,te.height)),Z<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let J=Math.floor(Z*te.width),be=Math.floor(Z*te.height);u===void 0&&(u=g(J,be));let ve=T?g(J,be):u;return ve.width=J,ve.height=be,ve.getContext("2d").drawImage(A,0,0,J,be),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+J+"x"+be+")."),ve}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),A;return A}function p(A){return A.generateMipmaps}function x(A){i.generateMipmap(A)}function w(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(A,T,z,Z,te=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let J=T;if(T===i.RED&&(z===i.FLOAT&&(J=i.R32F),z===i.HALF_FLOAT&&(J=i.R16F),z===i.UNSIGNED_BYTE&&(J=i.R8)),T===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(J=i.R8UI),z===i.UNSIGNED_SHORT&&(J=i.R16UI),z===i.UNSIGNED_INT&&(J=i.R32UI),z===i.BYTE&&(J=i.R8I),z===i.SHORT&&(J=i.R16I),z===i.INT&&(J=i.R32I)),T===i.RG&&(z===i.FLOAT&&(J=i.RG32F),z===i.HALF_FLOAT&&(J=i.RG16F),z===i.UNSIGNED_BYTE&&(J=i.RG8)),T===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(J=i.RG8UI),z===i.UNSIGNED_SHORT&&(J=i.RG16UI),z===i.UNSIGNED_INT&&(J=i.RG32UI),z===i.BYTE&&(J=i.RG8I),z===i.SHORT&&(J=i.RG16I),z===i.INT&&(J=i.RG32I)),T===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(J=i.RGB8UI),z===i.UNSIGNED_SHORT&&(J=i.RGB16UI),z===i.UNSIGNED_INT&&(J=i.RGB32UI),z===i.BYTE&&(J=i.RGB8I),z===i.SHORT&&(J=i.RGB16I),z===i.INT&&(J=i.RGB32I)),T===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),z===i.UNSIGNED_INT&&(J=i.RGBA32UI),z===i.BYTE&&(J=i.RGBA8I),z===i.SHORT&&(J=i.RGBA16I),z===i.INT&&(J=i.RGBA32I)),T===i.RGB&&z===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),T===i.RGBA){let be=te?il:ut.getTransfer(Z);z===i.FLOAT&&(J=i.RGBA32F),z===i.HALF_FLOAT&&(J=i.RGBA16F),z===i.UNSIGNED_BYTE&&(J=be===At?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function v(A,T){let z;return A?T===null||T===as||T===Ys?z=i.DEPTH24_STENCIL8:T===Wn?z=i.DEPTH32F_STENCIL8:T===Jr&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===as||T===Ys?z=i.DEPTH_COMPONENT24:T===Wn?z=i.DEPTH_COMPONENT32F:T===Jr&&(z=i.DEPTH_COMPONENT16),z}function R(A,T){return p(A)===!0||A.isFramebufferTexture&&A.minFilter!==cn&&A.minFilter!==yn?Math.log2(Math.max(T.width,T.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?T.mipmaps.length:1}function S(A){let T=A.target;T.removeEventListener("dispose",S),E(T),T.isVideoTexture&&h.delete(T)}function b(A){let T=A.target;T.removeEventListener("dispose",b),y(T)}function E(A){let T=n.get(A);if(T.__webglInit===void 0)return;let z=A.source,Z=d.get(z);if(Z){let te=Z[T.__cacheKey];te.usedTimes--,te.usedTimes===0&&_(A),Object.keys(Z).length===0&&d.delete(z)}n.remove(A)}function _(A){let T=n.get(A);i.deleteTexture(T.__webglTexture);let z=A.source,Z=d.get(z);delete Z[T.__cacheKey],o.memory.textures--}function y(A){let T=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(T.__webglFramebuffer[Z]))for(let te=0;te<T.__webglFramebuffer[Z].length;te++)i.deleteFramebuffer(T.__webglFramebuffer[Z][te]);else i.deleteFramebuffer(T.__webglFramebuffer[Z]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[Z])}else{if(Array.isArray(T.__webglFramebuffer))for(let Z=0;Z<T.__webglFramebuffer.length;Z++)i.deleteFramebuffer(T.__webglFramebuffer[Z]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Z=0;Z<T.__webglColorRenderbuffer.length;Z++)T.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[Z]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let z=A.textures;for(let Z=0,te=z.length;Z<te;Z++){let J=n.get(z[Z]);J.__webglTexture&&(i.deleteTexture(J.__webglTexture),o.memory.textures--),n.remove(z[Z])}n.remove(A)}let I=0;function L(){I=0}function N(){let A=I;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),I+=1,A}function P(A){let T=[];return T.push(A.wrapS),T.push(A.wrapT),T.push(A.wrapR||0),T.push(A.magFilter),T.push(A.minFilter),T.push(A.anisotropy),T.push(A.internalFormat),T.push(A.format),T.push(A.type),T.push(A.generateMipmaps),T.push(A.premultiplyAlpha),T.push(A.flipY),T.push(A.unpackAlignment),T.push(A.colorSpace),T.join()}function O(A,T){let z=n.get(A);if(A.isVideoTexture&&he(A),A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){let Z=A.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(z,A,T);return}}t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+T)}function $(A,T){let z=n.get(A);if(A.version>0&&z.__version!==A.version){X(z,A,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+T)}function H(A,T){let z=n.get(A);if(A.version>0&&z.__version!==A.version){X(z,A,T);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+T)}function D(A,T){let z=n.get(A);if(A.version>0&&z.__version!==A.version){Y(z,A,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+T)}let j={[os]:i.REPEAT,[pi]:i.CLAMP_TO_EDGE,[Kr]:i.MIRRORED_REPEAT},K={[cn]:i.NEAREST,[Nh]:i.NEAREST_MIPMAP_NEAREST,[Us]:i.NEAREST_MIPMAP_LINEAR,[yn]:i.LINEAR,[Wr]:i.LINEAR_MIPMAP_NEAREST,[Jn]:i.LINEAR_MIPMAP_LINEAR},U={[i0]:i.NEVER,[c0]:i.ALWAYS,[s0]:i.LESS,[Of]:i.LEQUAL,[r0]:i.EQUAL,[l0]:i.GEQUAL,[o0]:i.GREATER,[a0]:i.NOTEQUAL};function se(A,T){if(T.type===Wn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===yn||T.magFilter===Wr||T.magFilter===Us||T.magFilter===Jn||T.minFilter===yn||T.minFilter===Wr||T.minFilter===Us||T.minFilter===Jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,j[T.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,j[T.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,j[T.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,K[T.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,K[T.minFilter]),T.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,U[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===cn||T.minFilter!==Us&&T.minFilter!==Jn||T.type===Wn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function ge(A,T){let z=!1;A.__webglInit===void 0&&(A.__webglInit=!0,T.addEventListener("dispose",S));let Z=T.source,te=d.get(Z);te===void 0&&(te={},d.set(Z,te));let J=P(T);if(J!==A.__cacheKey){te[J]===void 0&&(te[J]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),te[J].usedTimes++;let be=te[A.__cacheKey];be!==void 0&&(te[A.__cacheKey].usedTimes--,be.usedTimes===0&&_(T)),A.__cacheKey=J,A.__webglTexture=te[J].texture}return z}function X(A,T,z){let Z=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(Z=i.TEXTURE_3D);let te=ge(A,T),J=T.source;t.bindTexture(Z,A.__webglTexture,i.TEXTURE0+z);let be=n.get(J);if(J.version!==be.__version||te===!0){t.activeTexture(i.TEXTURE0+z);let ve=ut.getPrimaries(ut.workingColorSpace),Pe=T.colorSpace===Ui?null:ut.getPrimaries(T.colorSpace),nt=T.colorSpace===Ui||ve===Pe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt);let ce=m(T.image,!1,s.maxTextureSize);ce=B(T,ce);let Ee=r.convert(T.format,T.colorSpace),Je=r.convert(T.type),Ze=M(T.internalFormat,Ee,Je,T.colorSpace,T.isVideoTexture);se(Z,T);let ze,dt=T.mipmaps,rt=T.isVideoTexture!==!0,mt=be.__version===void 0||te===!0,V=J.dataReady,Le=R(T,ce);if(T.isDepthTexture)Ze=v(T.format===js,T.type),mt&&(rt?t.texStorage2D(i.TEXTURE_2D,1,Ze,ce.width,ce.height):t.texImage2D(i.TEXTURE_2D,0,Ze,ce.width,ce.height,0,Ee,Je,null));else if(T.isDataTexture)if(dt.length>0){rt&&mt&&t.texStorage2D(i.TEXTURE_2D,Le,Ze,dt[0].width,dt[0].height);for(let ae=0,pe=dt.length;ae<pe;ae++)ze=dt[ae],rt?V&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,ze.width,ze.height,Ee,Je,ze.data):t.texImage2D(i.TEXTURE_2D,ae,Ze,ze.width,ze.height,0,Ee,Je,ze.data);T.generateMipmaps=!1}else rt?(mt&&t.texStorage2D(i.TEXTURE_2D,Le,Ze,ce.width,ce.height),V&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce.width,ce.height,Ee,Je,ce.data)):t.texImage2D(i.TEXTURE_2D,0,Ze,ce.width,ce.height,0,Ee,Je,ce.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){rt&&mt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ze,dt[0].width,dt[0].height,ce.depth);for(let ae=0,pe=dt.length;ae<pe;ae++)if(ze=dt[ae],T.format!==Pn)if(Ee!==null)if(rt){if(V)if(T.layerUpdates.size>0){let Fe=Qd(ze.width,ze.height,T.format,T.type);for(let Ie of T.layerUpdates){let et=ze.data.subarray(Ie*Fe/ze.data.BYTES_PER_ELEMENT,(Ie+1)*Fe/ze.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,Ie,ze.width,ze.height,1,Ee,et)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,ze.width,ze.height,ce.depth,Ee,ze.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ae,Ze,ze.width,ze.height,ce.depth,0,ze.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?V&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,ze.width,ze.height,ce.depth,Ee,Je,ze.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ae,Ze,ze.width,ze.height,ce.depth,0,Ee,Je,ze.data)}else{rt&&mt&&t.texStorage2D(i.TEXTURE_2D,Le,Ze,dt[0].width,dt[0].height);for(let ae=0,pe=dt.length;ae<pe;ae++)ze=dt[ae],T.format!==Pn?Ee!==null?rt?V&&t.compressedTexSubImage2D(i.TEXTURE_2D,ae,0,0,ze.width,ze.height,Ee,ze.data):t.compressedTexImage2D(i.TEXTURE_2D,ae,Ze,ze.width,ze.height,0,ze.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?V&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,ze.width,ze.height,Ee,Je,ze.data):t.texImage2D(i.TEXTURE_2D,ae,Ze,ze.width,ze.height,0,Ee,Je,ze.data)}else if(T.isDataArrayTexture)if(rt){if(mt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ze,ce.width,ce.height,ce.depth),V)if(T.layerUpdates.size>0){let ae=Qd(ce.width,ce.height,T.format,T.type);for(let pe of T.layerUpdates){let Fe=ce.data.subarray(pe*ae/ce.data.BYTES_PER_ELEMENT,(pe+1)*ae/ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,pe,ce.width,ce.height,1,Ee,Je,Fe)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ce.width,ce.height,ce.depth,Ee,Je,ce.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ze,ce.width,ce.height,ce.depth,0,Ee,Je,ce.data);else if(T.isData3DTexture)rt?(mt&&t.texStorage3D(i.TEXTURE_3D,Le,Ze,ce.width,ce.height,ce.depth),V&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ce.width,ce.height,ce.depth,Ee,Je,ce.data)):t.texImage3D(i.TEXTURE_3D,0,Ze,ce.width,ce.height,ce.depth,0,Ee,Je,ce.data);else if(T.isFramebufferTexture){if(mt)if(rt)t.texStorage2D(i.TEXTURE_2D,Le,Ze,ce.width,ce.height);else{let ae=ce.width,pe=ce.height;for(let Fe=0;Fe<Le;Fe++)t.texImage2D(i.TEXTURE_2D,Fe,Ze,ae,pe,0,Ee,Je,null),ae>>=1,pe>>=1}}else if(dt.length>0){if(rt&&mt){let ae=W(dt[0]);t.texStorage2D(i.TEXTURE_2D,Le,Ze,ae.width,ae.height)}for(let ae=0,pe=dt.length;ae<pe;ae++)ze=dt[ae],rt?V&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,Ee,Je,ze):t.texImage2D(i.TEXTURE_2D,ae,Ze,Ee,Je,ze);T.generateMipmaps=!1}else if(rt){if(mt){let ae=W(ce);t.texStorage2D(i.TEXTURE_2D,Le,Ze,ae.width,ae.height)}V&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,Je,ce)}else t.texImage2D(i.TEXTURE_2D,0,Ze,Ee,Je,ce);p(T)&&x(Z),be.__version=J.version,T.onUpdate&&T.onUpdate(T)}A.__version=T.version}function Y(A,T,z){if(T.image.length!==6)return;let Z=ge(A,T),te=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+z);let J=n.get(te);if(te.version!==J.__version||Z===!0){t.activeTexture(i.TEXTURE0+z);let be=ut.getPrimaries(ut.workingColorSpace),ve=T.colorSpace===Ui?null:ut.getPrimaries(T.colorSpace),Pe=T.colorSpace===Ui||be===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let nt=T.isCompressedTexture||T.image[0].isCompressedTexture,ce=T.image[0]&&T.image[0].isDataTexture,Ee=[];for(let pe=0;pe<6;pe++)!nt&&!ce?Ee[pe]=m(T.image[pe],!0,s.maxCubemapSize):Ee[pe]=ce?T.image[pe].image:T.image[pe],Ee[pe]=B(T,Ee[pe]);let Je=Ee[0],Ze=r.convert(T.format,T.colorSpace),ze=r.convert(T.type),dt=M(T.internalFormat,Ze,ze,T.colorSpace),rt=T.isVideoTexture!==!0,mt=J.__version===void 0||Z===!0,V=te.dataReady,Le=R(T,Je);se(i.TEXTURE_CUBE_MAP,T);let ae;if(nt){rt&&mt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,dt,Je.width,Je.height);for(let pe=0;pe<6;pe++){ae=Ee[pe].mipmaps;for(let Fe=0;Fe<ae.length;Fe++){let Ie=ae[Fe];T.format!==Pn?Ze!==null?rt?V&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe,0,0,Ie.width,Ie.height,Ze,Ie.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe,dt,Ie.width,Ie.height,0,Ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):rt?V&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe,0,0,Ie.width,Ie.height,Ze,ze,Ie.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe,dt,Ie.width,Ie.height,0,Ze,ze,Ie.data)}}}else{if(ae=T.mipmaps,rt&&mt){ae.length>0&&Le++;let pe=W(Ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,dt,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(ce){rt?V&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,Ee[pe].width,Ee[pe].height,Ze,ze,Ee[pe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,dt,Ee[pe].width,Ee[pe].height,0,Ze,ze,Ee[pe].data);for(let Fe=0;Fe<ae.length;Fe++){let et=ae[Fe].image[pe].image;rt?V&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe+1,0,0,et.width,et.height,Ze,ze,et.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe+1,dt,et.width,et.height,0,Ze,ze,et.data)}}else{rt?V&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,Ze,ze,Ee[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,dt,Ze,ze,Ee[pe]);for(let Fe=0;Fe<ae.length;Fe++){let Ie=ae[Fe];rt?V&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe+1,0,0,Ze,ze,Ie.image[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Fe+1,dt,Ze,ze,Ie.image[pe])}}}p(T)&&x(i.TEXTURE_CUBE_MAP),J.__version=te.version,T.onUpdate&&T.onUpdate(T)}A.__version=T.version}function de(A,T,z,Z,te,J){let be=r.convert(z.format,z.colorSpace),ve=r.convert(z.type),Pe=M(z.internalFormat,be,ve,z.colorSpace),nt=n.get(T),ce=n.get(z);if(ce.__renderTarget=T,!nt.__hasExternalTextures){let Ee=Math.max(1,T.width>>J),Je=Math.max(1,T.height>>J);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,J,Pe,Ee,Je,T.depth,0,be,ve,null):t.texImage2D(te,J,Pe,Ee,Je,0,be,ve,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),ke(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,te,ce.__webglTexture,0,me(T)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,te,ce.__webglTexture,J),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(A,T,z){if(i.bindRenderbuffer(i.RENDERBUFFER,A),T.depthBuffer){let Z=T.depthTexture,te=Z&&Z.isDepthTexture?Z.type:null,J=v(T.stencilBuffer,te),be=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=me(T);ke(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ve,J,T.width,T.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ve,J,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,J,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,be,i.RENDERBUFFER,A)}else{let Z=T.textures;for(let te=0;te<Z.length;te++){let J=Z[te],be=r.convert(J.format,J.colorSpace),ve=r.convert(J.type),Pe=M(J.internalFormat,be,ve,J.colorSpace),nt=me(T);z&&ke(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,Pe,T.width,T.height):ke(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,Pe,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Pe,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function le(A,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Z=n.get(T.depthTexture);Z.__renderTarget=T,(!Z.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),O(T.depthTexture,0);let te=Z.__webglTexture,J=me(T);if(T.depthTexture.format===zs)ke(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(T.depthTexture.format===js)ke(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function Ae(A){let T=n.get(A),z=A.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==A.depthTexture){let Z=A.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),Z){let te=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,Z.removeEventListener("dispose",te)};Z.addEventListener("dispose",te),T.__depthDisposeCallback=te}T.__boundDepthTexture=Z}if(A.depthTexture&&!T.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");le(T.__webglFramebuffer,A)}else if(z){T.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[Z]),T.__webglDepthbuffer[Z]===void 0)T.__webglDepthbuffer[Z]=i.createRenderbuffer(),fe(T.__webglDepthbuffer[Z],A,!1);else{let te=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=T.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,J)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),fe(T.__webglDepthbuffer,A,!1);else{let Z=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,te)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Re(A,T,z){let Z=n.get(A);T!==void 0&&de(Z.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&Ae(A)}function Ne(A){let T=A.texture,z=n.get(A),Z=n.get(T);A.addEventListener("dispose",b);let te=A.textures,J=A.isWebGLCubeRenderTarget===!0,be=te.length>1;if(be||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=T.version,o.memory.textures++),J){z.__webglFramebuffer=[];for(let ve=0;ve<6;ve++)if(T.mipmaps&&T.mipmaps.length>0){z.__webglFramebuffer[ve]=[];for(let Pe=0;Pe<T.mipmaps.length;Pe++)z.__webglFramebuffer[ve][Pe]=i.createFramebuffer()}else z.__webglFramebuffer[ve]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){z.__webglFramebuffer=[];for(let ve=0;ve<T.mipmaps.length;ve++)z.__webglFramebuffer[ve]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(be)for(let ve=0,Pe=te.length;ve<Pe;ve++){let nt=n.get(te[ve]);nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&ke(A)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let ve=0;ve<te.length;ve++){let Pe=te[ve];z.__webglColorRenderbuffer[ve]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[ve]);let nt=r.convert(Pe.format,Pe.colorSpace),ce=r.convert(Pe.type),Ee=M(Pe.internalFormat,nt,ce,Pe.colorSpace,A.isXRRenderTarget===!0),Je=me(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Je,Ee,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,z.__webglColorRenderbuffer[ve])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),fe(z.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(J){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),se(i.TEXTURE_CUBE_MAP,T);for(let ve=0;ve<6;ve++)if(T.mipmaps&&T.mipmaps.length>0)for(let Pe=0;Pe<T.mipmaps.length;Pe++)de(z.__webglFramebuffer[ve][Pe],A,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Pe);else de(z.__webglFramebuffer[ve],A,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0);p(T)&&x(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let ve=0,Pe=te.length;ve<Pe;ve++){let nt=te[ve],ce=n.get(nt);t.bindTexture(i.TEXTURE_2D,ce.__webglTexture),se(i.TEXTURE_2D,nt),de(z.__webglFramebuffer,A,nt,i.COLOR_ATTACHMENT0+ve,i.TEXTURE_2D,0),p(nt)&&x(i.TEXTURE_2D)}t.unbindTexture()}else{let ve=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ve=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,Z.__webglTexture),se(ve,T),T.mipmaps&&T.mipmaps.length>0)for(let Pe=0;Pe<T.mipmaps.length;Pe++)de(z.__webglFramebuffer[Pe],A,T,i.COLOR_ATTACHMENT0,ve,Pe);else de(z.__webglFramebuffer,A,T,i.COLOR_ATTACHMENT0,ve,0);p(T)&&x(ve),t.unbindTexture()}A.depthBuffer&&Ae(A)}function re(A){let T=A.textures;for(let z=0,Z=T.length;z<Z;z++){let te=T[z];if(p(te)){let J=w(A),be=n.get(te).__webglTexture;t.bindTexture(J,be),x(J),t.unbindTexture()}}}let ue=[],k=[];function Be(A){if(A.samples>0){if(ke(A)===!1){let T=A.textures,z=A.width,Z=A.height,te=i.COLOR_BUFFER_BIT,J=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=n.get(A),ve=T.length>1;if(ve)for(let Pe=0;Pe<T.length;Pe++)t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let Pe=0;Pe<T.length;Pe++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),ve){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,be.__webglColorRenderbuffer[Pe]);let nt=n.get(T[Pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,nt,0)}i.blitFramebuffer(0,0,z,Z,0,0,z,Z,te,i.NEAREST),l===!0&&(ue.length=0,k.length=0,ue.push(i.COLOR_ATTACHMENT0+Pe),A.depthBuffer&&A.resolveDepthBuffer===!1&&(ue.push(J),k.push(J),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,k)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ue))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ve)for(let Pe=0;Pe<T.length;Pe++){t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,be.__webglColorRenderbuffer[Pe]);let nt=n.get(T[Pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,nt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let T=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function me(A){return Math.min(s.maxSamples,A.samples)}function ke(A){let T=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function he(A){let T=o.render.frame;h.get(A)!==T&&(h.set(A,T),A.update())}function B(A,T){let z=A.colorSpace,Z=A.format,te=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||z!==tn&&z!==Ui&&(ut.getTransfer(z)===At?(Z!==Pn||te!==gi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),T}function W(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=L,this.setTexture2D=O,this.setTexture2DArray=$,this.setTexture3D=H,this.setTextureCube=D,this.rebindTextures=Re,this.setupRenderTarget=Ne,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=Be,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=de,this.useMultisampledRTT=ke}function m1(i,e){function t(n,s=Ui){let r,o=ut.getTransfer(s);if(n===gi)return i.UNSIGNED_BYTE;if(n===Bh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Oh)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Pf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Cf)return i.BYTE;if(n===If)return i.SHORT;if(n===Jr)return i.UNSIGNED_SHORT;if(n===Uh)return i.INT;if(n===as)return i.UNSIGNED_INT;if(n===Wn)return i.FLOAT;if(n===mo)return i.HALF_FLOAT;if(n===Lf)return i.ALPHA;if(n===Df)return i.RGB;if(n===Pn)return i.RGBA;if(n===kf)return i.LUMINANCE;if(n===Ff)return i.LUMINANCE_ALPHA;if(n===zs)return i.DEPTH_COMPONENT;if(n===js)return i.DEPTH_STENCIL;if(n===$h)return i.RED;if(n===zh)return i.RED_INTEGER;if(n===Nf)return i.RG;if(n===Hh)return i.RG_INTEGER;if(n===Vh)return i.RGBA_INTEGER;if(n===fa||n===pa||n===ma||n===ga)if(o===At)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===fa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===fa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_c||n===bc||n===wc||n===Mc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_c)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===bc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Mc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Sc||n===Ec||n===Tc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Sc||n===Ec)return o===At?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Tc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ac||n===Rc||n===Cc||n===Ic||n===Pc||n===Lc||n===Dc||n===kc||n===Fc||n===Nc||n===Uc||n===Bc||n===Oc||n===$c)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ac)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Rc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Cc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ic)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Pc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Lc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Dc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===kc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Fc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Nc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Uc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Bc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Oc)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$c)return o===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===xa||n===zc||n===Hc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===xa)return o===At?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===zc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Hc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Uf||n===Vc||n===Gc||n===Wc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===xa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Vc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Gc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Wc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ys?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var oh=class extends jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},Nt=class extends Rt{constructor(){super(),this.isGroup=!0,this.type="Group"}},g1={type:"move"},Xr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Nt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Nt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Nt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let m of e.hand.values()){let p=t.getJointPose(m,n),x=this._getHandJoint(c,m);p!==null&&(x.matrix.fromArray(p.transform.matrix),x.matrix.decompose(x.position,x.rotation,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=p.radius),x.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(g1)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Nt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},x1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,y1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ah=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new en,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new pn({vertexShader:x1,fragmentShader:y1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ge(new er(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lh=class extends $i{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,m=new ah,p=t.getContextAttributes(),x=null,w=null,M=[],v=[],R=new _e,S=null,b=new jt;b.viewport=new gt;let E=new jt;E.viewport=new gt;let _=[b,E],y=new oh,I=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let Y=M[X];return Y===void 0&&(Y=new Xr,M[X]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(X){let Y=M[X];return Y===void 0&&(Y=new Xr,M[X]=Y),Y.getGripSpace()},this.getHand=function(X){let Y=M[X];return Y===void 0&&(Y=new Xr,M[X]=Y),Y.getHandSpace()};function N(X){let Y=v.indexOf(X.inputSource);if(Y===-1)return;let de=M[Y];de!==void 0&&(de.update(X.inputSource,X.frame,c||o),de.dispatchEvent({type:X.type,data:X.inputSource}))}function P(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",P),s.removeEventListener("inputsourceschange",O);for(let X=0;X<M.length;X++){let Y=v[X];Y!==null&&(v[X]=null,M[X].disconnect(Y))}I=null,L=null,m.reset(),e.setRenderTarget(x),f=null,d=null,u=null,s=null,w=null,ge.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(x=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",P),s.addEventListener("inputsourceschange",O),p.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(R),s.renderState.layers===void 0){let Y={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Y),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new xi(f.framebufferWidth,f.framebufferHeight,{format:Pn,type:gi,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let Y=null,de=null,fe=null;p.depth&&(fe=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Y=p.stencil?js:zs,de=p.stencil?Ys:as);let le={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};u=new XRWebGLBinding(s,t),d=u.createProjectionLayer(le),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new xi(d.textureWidth,d.textureHeight,{format:Pn,type:gi,depthTexture:new Ta(d.textureWidth,d.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ge.setContext(s),ge.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(X){for(let Y=0;Y<X.removed.length;Y++){let de=X.removed[Y],fe=v.indexOf(de);fe>=0&&(v[fe]=null,M[fe].disconnect(de))}for(let Y=0;Y<X.added.length;Y++){let de=X.added[Y],fe=v.indexOf(de);if(fe===-1){for(let Ae=0;Ae<M.length;Ae++)if(Ae>=v.length){v.push(de),fe=Ae;break}else if(v[Ae]===null){v[Ae]=de,fe=Ae;break}if(fe===-1)break}let le=M[fe];le&&le.connect(de)}}let $=new F,H=new F;function D(X,Y,de){$.setFromMatrixPosition(Y.matrixWorld),H.setFromMatrixPosition(de.matrixWorld);let fe=$.distanceTo(H),le=Y.projectionMatrix.elements,Ae=de.projectionMatrix.elements,Re=le[14]/(le[10]-1),Ne=le[14]/(le[10]+1),re=(le[9]+1)/le[5],ue=(le[9]-1)/le[5],k=(le[8]-1)/le[0],Be=(Ae[8]+1)/Ae[0],me=Re*k,ke=Re*Be,he=fe/(-k+Be),B=he*-k;if(Y.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(B),X.translateZ(he),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),le[10]===-1)X.projectionMatrix.copy(Y.projectionMatrix),X.projectionMatrixInverse.copy(Y.projectionMatrixInverse);else{let W=Re+he,A=Ne+he,T=me-B,z=ke+(fe-B),Z=re*Ne/A*W,te=ue*Ne/A*W;X.projectionMatrix.makePerspective(T,z,Z,te,W,A),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function j(X,Y){Y===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(Y.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let Y=X.near,de=X.far;m.texture!==null&&(m.depthNear>0&&(Y=m.depthNear),m.depthFar>0&&(de=m.depthFar)),y.near=E.near=b.near=Y,y.far=E.far=b.far=de,(I!==y.near||L!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),I=y.near,L=y.far),b.layers.mask=X.layers.mask|2,E.layers.mask=X.layers.mask|4,y.layers.mask=b.layers.mask|E.layers.mask;let fe=X.parent,le=y.cameras;j(y,fe);for(let Ae=0;Ae<le.length;Ae++)j(le[Ae],fe);le.length===2?D(y,b,E):y.projectionMatrix.copy(b.projectionMatrix),K(X,y,fe)};function K(X,Y,de){de===null?X.matrix.copy(Y.matrixWorld):(X.matrix.copy(de.matrixWorld),X.matrix.invert(),X.matrix.multiply(Y.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(Y.projectionMatrix),X.projectionMatrixInverse.copy(Y.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Js*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(X){l=X,d!==null&&(d.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(y)};let U=null;function se(X,Y){if(h=Y.getViewerPose(c||o),g=Y,h!==null){let de=h.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let fe=!1;de.length!==y.cameras.length&&(y.cameras.length=0,fe=!0);for(let Ae=0;Ae<de.length;Ae++){let Re=de[Ae],Ne=null;if(f!==null)Ne=f.getViewport(Re);else{let ue=u.getViewSubImage(d,Re);Ne=ue.viewport,Ae===0&&(e.setRenderTargetTextures(w,ue.colorTexture,d.ignoreDepthValues?void 0:ue.depthStencilTexture),e.setRenderTarget(w))}let re=_[Ae];re===void 0&&(re=new jt,re.layers.enable(Ae),re.viewport=new gt,_[Ae]=re),re.matrix.fromArray(Re.transform.matrix),re.matrix.decompose(re.position,re.quaternion,re.scale),re.projectionMatrix.fromArray(Re.projectionMatrix),re.projectionMatrixInverse.copy(re.projectionMatrix).invert(),re.viewport.set(Ne.x,Ne.y,Ne.width,Ne.height),Ae===0&&(y.matrix.copy(re.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),fe===!0&&y.cameras.push(re)}let le=s.enabledFeatures;if(le&&le.includes("depth-sensing")){let Ae=u.getDepthInformation(de[0]);Ae&&Ae.isValid&&Ae.texture&&m.init(e,Ae,s.renderState)}}for(let de=0;de<M.length;de++){let fe=v[de],le=M[de];fe!==null&&le!==void 0&&le.update(fe,Y,c||o)}U&&U(X,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),g=null}let ge=new Vf;ge.setAnimationLoop(se),this.setAnimationLoop=function(X){U=X},this.dispose=function(){}}},ns=new En,v1=new We;function _1(i,e){function t(p,x){p.matrixAutoUpdate===!0&&p.updateMatrix(),x.value.copy(p.matrix)}function n(p,x){x.color.getRGB(p.fogColor.value,Hf(i)),x.isFog?(p.fogNear.value=x.near,p.fogFar.value=x.far):x.isFogExp2&&(p.fogDensity.value=x.density)}function s(p,x,w,M,v){x.isMeshBasicMaterial||x.isMeshLambertMaterial?r(p,x):x.isMeshToonMaterial?(r(p,x),u(p,x)):x.isMeshPhongMaterial?(r(p,x),h(p,x)):x.isMeshStandardMaterial?(r(p,x),d(p,x),x.isMeshPhysicalMaterial&&f(p,x,v)):x.isMeshMatcapMaterial?(r(p,x),g(p,x)):x.isMeshDepthMaterial?r(p,x):x.isMeshDistanceMaterial?(r(p,x),m(p,x)):x.isMeshNormalMaterial?r(p,x):x.isLineBasicMaterial?(o(p,x),x.isLineDashedMaterial&&a(p,x)):x.isPointsMaterial?l(p,x,w,M):x.isSpriteMaterial?c(p,x):x.isShadowMaterial?(p.color.value.copy(x.color),p.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function r(p,x){p.opacity.value=x.opacity,x.color&&p.diffuse.value.copy(x.color),x.emissive&&p.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(p.map.value=x.map,t(x.map,p.mapTransform)),x.alphaMap&&(p.alphaMap.value=x.alphaMap,t(x.alphaMap,p.alphaMapTransform)),x.bumpMap&&(p.bumpMap.value=x.bumpMap,t(x.bumpMap,p.bumpMapTransform),p.bumpScale.value=x.bumpScale,x.side===sn&&(p.bumpScale.value*=-1)),x.normalMap&&(p.normalMap.value=x.normalMap,t(x.normalMap,p.normalMapTransform),p.normalScale.value.copy(x.normalScale),x.side===sn&&p.normalScale.value.negate()),x.displacementMap&&(p.displacementMap.value=x.displacementMap,t(x.displacementMap,p.displacementMapTransform),p.displacementScale.value=x.displacementScale,p.displacementBias.value=x.displacementBias),x.emissiveMap&&(p.emissiveMap.value=x.emissiveMap,t(x.emissiveMap,p.emissiveMapTransform)),x.specularMap&&(p.specularMap.value=x.specularMap,t(x.specularMap,p.specularMapTransform)),x.alphaTest>0&&(p.alphaTest.value=x.alphaTest);let w=e.get(x),M=w.envMap,v=w.envMapRotation;M&&(p.envMap.value=M,ns.copy(v),ns.x*=-1,ns.y*=-1,ns.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ns.y*=-1,ns.z*=-1),p.envMapRotation.value.setFromMatrix4(v1.makeRotationFromEuler(ns)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=x.reflectivity,p.ior.value=x.ior,p.refractionRatio.value=x.refractionRatio),x.lightMap&&(p.lightMap.value=x.lightMap,p.lightMapIntensity.value=x.lightMapIntensity,t(x.lightMap,p.lightMapTransform)),x.aoMap&&(p.aoMap.value=x.aoMap,p.aoMapIntensity.value=x.aoMapIntensity,t(x.aoMap,p.aoMapTransform))}function o(p,x){p.diffuse.value.copy(x.color),p.opacity.value=x.opacity,x.map&&(p.map.value=x.map,t(x.map,p.mapTransform))}function a(p,x){p.dashSize.value=x.dashSize,p.totalSize.value=x.dashSize+x.gapSize,p.scale.value=x.scale}function l(p,x,w,M){p.diffuse.value.copy(x.color),p.opacity.value=x.opacity,p.size.value=x.size*w,p.scale.value=M*.5,x.map&&(p.map.value=x.map,t(x.map,p.uvTransform)),x.alphaMap&&(p.alphaMap.value=x.alphaMap,t(x.alphaMap,p.alphaMapTransform)),x.alphaTest>0&&(p.alphaTest.value=x.alphaTest)}function c(p,x){p.diffuse.value.copy(x.color),p.opacity.value=x.opacity,p.rotation.value=x.rotation,x.map&&(p.map.value=x.map,t(x.map,p.mapTransform)),x.alphaMap&&(p.alphaMap.value=x.alphaMap,t(x.alphaMap,p.alphaMapTransform)),x.alphaTest>0&&(p.alphaTest.value=x.alphaTest)}function h(p,x){p.specular.value.copy(x.specular),p.shininess.value=Math.max(x.shininess,1e-4)}function u(p,x){x.gradientMap&&(p.gradientMap.value=x.gradientMap)}function d(p,x){p.metalness.value=x.metalness,x.metalnessMap&&(p.metalnessMap.value=x.metalnessMap,t(x.metalnessMap,p.metalnessMapTransform)),p.roughness.value=x.roughness,x.roughnessMap&&(p.roughnessMap.value=x.roughnessMap,t(x.roughnessMap,p.roughnessMapTransform)),x.envMap&&(p.envMapIntensity.value=x.envMapIntensity)}function f(p,x,w){p.ior.value=x.ior,x.sheen>0&&(p.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),p.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(p.sheenColorMap.value=x.sheenColorMap,t(x.sheenColorMap,p.sheenColorMapTransform)),x.sheenRoughnessMap&&(p.sheenRoughnessMap.value=x.sheenRoughnessMap,t(x.sheenRoughnessMap,p.sheenRoughnessMapTransform))),x.clearcoat>0&&(p.clearcoat.value=x.clearcoat,p.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(p.clearcoatMap.value=x.clearcoatMap,t(x.clearcoatMap,p.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,t(x.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(p.clearcoatNormalMap.value=x.clearcoatNormalMap,t(x.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===sn&&p.clearcoatNormalScale.value.negate())),x.dispersion>0&&(p.dispersion.value=x.dispersion),x.iridescence>0&&(p.iridescence.value=x.iridescence,p.iridescenceIOR.value=x.iridescenceIOR,p.iridescenceThicknessMinimum.value=x.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=x.iridescenceThicknessRange[1],x.iridescenceMap&&(p.iridescenceMap.value=x.iridescenceMap,t(x.iridescenceMap,p.iridescenceMapTransform)),x.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=x.iridescenceThicknessMap,t(x.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),x.transmission>0&&(p.transmission.value=x.transmission,p.transmissionSamplerMap.value=w.texture,p.transmissionSamplerSize.value.set(w.width,w.height),x.transmissionMap&&(p.transmissionMap.value=x.transmissionMap,t(x.transmissionMap,p.transmissionMapTransform)),p.thickness.value=x.thickness,x.thicknessMap&&(p.thicknessMap.value=x.thicknessMap,t(x.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=x.attenuationDistance,p.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(p.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(p.anisotropyMap.value=x.anisotropyMap,t(x.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=x.specularIntensity,p.specularColor.value.copy(x.specularColor),x.specularColorMap&&(p.specularColorMap.value=x.specularColorMap,t(x.specularColorMap,p.specularColorMapTransform)),x.specularIntensityMap&&(p.specularIntensityMap.value=x.specularIntensityMap,t(x.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,x){x.matcap&&(p.matcap.value=x.matcap)}function m(p,x){let w=e.get(x).light;p.referencePosition.value.setFromMatrixPosition(w.matrixWorld),p.nearDistance.value=w.shadow.camera.near,p.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function b1(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(w,M){let v=M.program;n.uniformBlockBinding(w,v)}function c(w,M){let v=s[w.id];v===void 0&&(g(w),v=h(w),s[w.id]=v,w.addEventListener("dispose",p));let R=M.program;n.updateUBOMapping(w,R);let S=e.render.frame;r[w.id]!==S&&(d(w),r[w.id]=S)}function h(w){let M=u();w.__bindingPointIndex=M;let v=i.createBuffer(),R=w.__size,S=w.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,R,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,v),v}function u(){for(let w=0;w<a;w++)if(o.indexOf(w)===-1)return o.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(w){let M=s[w.id],v=w.uniforms,R=w.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let S=0,b=v.length;S<b;S++){let E=Array.isArray(v[S])?v[S]:[v[S]];for(let _=0,y=E.length;_<y;_++){let I=E[_];if(f(I,S,_,R)===!0){let L=I.__offset,N=Array.isArray(I.value)?I.value:[I.value],P=0;for(let O=0;O<N.length;O++){let $=N[O],H=m($);typeof $=="number"||typeof $=="boolean"?(I.__data[0]=$,i.bufferSubData(i.UNIFORM_BUFFER,L+P,I.__data)):$.isMatrix3?(I.__data[0]=$.elements[0],I.__data[1]=$.elements[1],I.__data[2]=$.elements[2],I.__data[3]=0,I.__data[4]=$.elements[3],I.__data[5]=$.elements[4],I.__data[6]=$.elements[5],I.__data[7]=0,I.__data[8]=$.elements[6],I.__data[9]=$.elements[7],I.__data[10]=$.elements[8],I.__data[11]=0):($.toArray(I.__data,P),P+=H.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(w,M,v,R){let S=w.value,b=M+"_"+v;if(R[b]===void 0)return typeof S=="number"||typeof S=="boolean"?R[b]=S:R[b]=S.clone(),!0;{let E=R[b];if(typeof S=="number"||typeof S=="boolean"){if(E!==S)return R[b]=S,!0}else if(E.equals(S)===!1)return E.copy(S),!0}return!1}function g(w){let M=w.uniforms,v=0,R=16;for(let b=0,E=M.length;b<E;b++){let _=Array.isArray(M[b])?M[b]:[M[b]];for(let y=0,I=_.length;y<I;y++){let L=_[y],N=Array.isArray(L.value)?L.value:[L.value];for(let P=0,O=N.length;P<O;P++){let $=N[P],H=m($),D=v%R,j=D%H.boundary,K=D+j;v+=j,K!==0&&R-K<H.storage&&(v+=R-K),L.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=H.storage}}}let S=v%R;return S>0&&(v+=R-S),w.__size=v,w.__cache={},this}function m(w){let M={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(M.boundary=4,M.storage=4):w.isVector2?(M.boundary=8,M.storage=8):w.isVector3||w.isColor?(M.boundary=16,M.storage=12):w.isVector4?(M.boundary=16,M.storage=16):w.isMatrix3?(M.boundary=48,M.storage=48):w.isMatrix4?(M.boundary=64,M.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),M}function p(w){let M=w.target;M.removeEventListener("dispose",p);let v=o.indexOf(M.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function x(){for(let w in s)i.deleteBuffer(s[w]);o=[],s={},r={}}return{bind:l,update:c,dispose:x}}var Aa=class{constructor(e={}){let{canvas:t=T0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let g=new Uint32Array(4),m=new Int32Array(4),p=null,x=null,w=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=St,this.toneMapping=Qn,this.toneMappingExposure=1;let v=this,R=!1,S=0,b=0,E=null,_=-1,y=null,I=new gt,L=new gt,N=null,P=new He(0),O=0,$=t.width,H=t.height,D=1,j=null,K=null,U=new gt(0,0,$,H),se=new gt(0,0,$,H),ge=!1,X=new to,Y=!1,de=!1,fe=new We,le=new We,Ae=new F,Re=new gt,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},re=!1;function ue(){return E===null?D:1}let k=n;function Be(C,G){return t.getContext(C,G)}try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Lh}`),t.addEventListener("webglcontextlost",pe,!1),t.addEventListener("webglcontextrestored",Fe,!1),t.addEventListener("webglcontextcreationerror",Ie,!1),k===null){let G="webgl2";if(k=Be(G,C),k===null)throw Be(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let me,ke,he,B,W,A,T,z,Z,te,J,be,ve,Pe,nt,ce,Ee,Je,Ze,ze,dt,rt,mt,V;function Le(){me=new Uy(k),me.init(),rt=new m1(k,me),ke=new Py(k,me,e,rt),he=new d1(k,me),ke.reverseDepthBuffer&&d&&he.buffers.depth.setReversed(!0),B=new $y(k),W=new Qv,A=new p1(k,me,he,W,ke,rt,B),T=new Dy(v),z=new Ny(v),Z=new X0(k),mt=new Cy(k,Z),te=new By(k,Z,B,mt),J=new Hy(k,te,Z,B),Ze=new zy(k,ke,A),ce=new Ly(W),be=new Jv(v,T,z,me,ke,mt,ce),ve=new _1(v,W),Pe=new t1,nt=new a1(me),Je=new Ry(v,T,z,he,J,f,l),Ee=new h1(v,J,ke),V=new b1(k,B,ke,he),ze=new Iy(k,me,B),dt=new Oy(k,me,B),B.programs=be.programs,v.capabilities=ke,v.extensions=me,v.properties=W,v.renderLists=Pe,v.shadowMap=Ee,v.state=he,v.info=B}Le();let ae=new lh(v,k);this.xr=ae,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let C=me.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=me.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return D},this.setPixelRatio=function(C){C!==void 0&&(D=C,this.setSize($,H,!1))},this.getSize=function(C){return C.set($,H)},this.setSize=function(C,G,ee=!0){if(ae.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}$=C,H=G,t.width=Math.floor(C*D),t.height=Math.floor(G*D),ee===!0&&(t.style.width=C+"px",t.style.height=G+"px"),this.setViewport(0,0,C,G)},this.getDrawingBufferSize=function(C){return C.set($*D,H*D).floor()},this.setDrawingBufferSize=function(C,G,ee){$=C,H=G,D=ee,t.width=Math.floor(C*ee),t.height=Math.floor(G*ee),this.setViewport(0,0,C,G)},this.getCurrentViewport=function(C){return C.copy(I)},this.getViewport=function(C){return C.copy(U)},this.setViewport=function(C,G,ee,ne){C.isVector4?U.set(C.x,C.y,C.z,C.w):U.set(C,G,ee,ne),he.viewport(I.copy(U).multiplyScalar(D).round())},this.getScissor=function(C){return C.copy(se)},this.setScissor=function(C,G,ee,ne){C.isVector4?se.set(C.x,C.y,C.z,C.w):se.set(C,G,ee,ne),he.scissor(L.copy(se).multiplyScalar(D).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(C){he.setScissorTest(ge=C)},this.setOpaqueSort=function(C){j=C},this.setTransparentSort=function(C){K=C},this.getClearColor=function(C){return C.copy(Je.getClearColor())},this.setClearColor=function(){Je.setClearColor.apply(Je,arguments)},this.getClearAlpha=function(){return Je.getClearAlpha()},this.setClearAlpha=function(){Je.setClearAlpha.apply(Je,arguments)},this.clear=function(C=!0,G=!0,ee=!0){let ne=0;if(C){let q=!1;if(E!==null){let Se=E.texture.format;q=Se===Vh||Se===Hh||Se===zh}if(q){let Se=E.texture.type,Ue=Se===gi||Se===as||Se===Jr||Se===Ys||Se===Bh||Se===Oh,qe=Je.getClearColor(),Xe=Je.getClearAlpha(),it=qe.r,ot=qe.g,Ye=qe.b;Ue?(g[0]=it,g[1]=ot,g[2]=Ye,g[3]=Xe,k.clearBufferuiv(k.COLOR,0,g)):(m[0]=it,m[1]=ot,m[2]=Ye,m[3]=Xe,k.clearBufferiv(k.COLOR,0,m))}else ne|=k.COLOR_BUFFER_BIT}G&&(ne|=k.DEPTH_BUFFER_BIT),ee&&(ne|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",pe,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",Ie,!1),Pe.dispose(),nt.dispose(),W.dispose(),T.dispose(),z.dispose(),J.dispose(),mt.dispose(),V.dispose(),be.dispose(),ae.dispose(),ae.removeEventListener("sessionstart",Q),ae.removeEventListener("sessionend",oe),xe.stop()};function pe(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function Fe(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;let C=B.autoReset,G=Ee.enabled,ee=Ee.autoUpdate,ne=Ee.needsUpdate,q=Ee.type;Le(),B.autoReset=C,Ee.enabled=G,Ee.autoUpdate=ee,Ee.needsUpdate=ne,Ee.type=q}function Ie(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function et(C){let G=C.target;G.removeEventListener("dispose",et),It(G)}function It(C){Xt(C),W.remove(C)}function Xt(C){let G=W.get(C).programs;G!==void 0&&(G.forEach(function(ee){be.releaseProgram(ee)}),C.isShaderMaterial&&be.releaseShaderCache(C))}this.renderBufferDirect=function(C,G,ee,ne,q,Se){G===null&&(G=Ne);let Ue=q.isMesh&&q.matrixWorld.determinant()<0,qe=Ot(C,G,ee,ne,q);he.setMaterial(ne,Ue);let Xe=ee.index,it=1;if(ne.wireframe===!0){if(Xe=te.getWireframeAttribute(ee),Xe===void 0)return;it=2}let ot=ee.drawRange,Ye=ee.attributes.position,_t=ot.start*it,Pt=(ot.start+ot.count)*it;Se!==null&&(_t=Math.max(_t,Se.start*it),Pt=Math.min(Pt,(Se.start+Se.count)*it)),Xe!==null?(_t=Math.max(_t,0),Pt=Math.min(Pt,Xe.count)):Ye!=null&&(_t=Math.max(_t,0),Pt=Math.min(Pt,Ye.count));let kt=Pt-_t;if(kt<0||kt===1/0)return;mt.setup(q,ne,qe,ee,Xe);let xn,wt=ze;if(Xe!==null&&(xn=Z.get(Xe),wt=dt,wt.setIndex(xn)),q.isMesh)ne.wireframe===!0?(he.setLineWidth(ne.wireframeLinewidth*ue()),wt.setMode(k.LINES)):wt.setMode(k.TRIANGLES);else if(q.isLine){let je=ne.linewidth;je===void 0&&(je=1),he.setLineWidth(je*ue()),q.isLineSegments?wt.setMode(k.LINES):q.isLineLoop?wt.setMode(k.LINE_LOOP):wt.setMode(k.LINE_STRIP)}else q.isPoints?wt.setMode(k.POINTS):q.isSprite&&wt.setMode(k.TRIANGLES);if(q.isBatchedMesh)if(q._multiDrawInstances!==null)wt.renderMultiDrawInstances(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount,q._multiDrawInstances);else if(me.get("WEBGL_multi_draw"))wt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let je=q._multiDrawStarts,ri=q._multiDrawCounts,Mt=q._multiDrawCount,On=Xe?Z.get(Xe).bytesPerElement:1,xs=W.get(ne).currentProgram.getUniforms();for(let _n=0;_n<Mt;_n++)xs.setValue(k,"_gl_DrawID",_n),wt.render(je[_n]/On,ri[_n])}else if(q.isInstancedMesh)wt.renderInstances(_t,kt,q.count);else if(ee.isInstancedBufferGeometry){let je=ee._maxInstanceCount!==void 0?ee._maxInstanceCount:1/0,ri=Math.min(ee.instanceCount,je);wt.renderInstances(_t,kt,ri)}else wt.render(_t,kt)};function vt(C,G,ee){C.transparent===!0&&C.side===Vt&&C.forceSinglePass===!1?(C.side=sn,C.needsUpdate=!0,ht(C,G,ee),C.side=ei,C.needsUpdate=!0,ht(C,G,ee),C.side=Vt):ht(C,G,ee)}this.compile=function(C,G,ee=null){ee===null&&(ee=C),x=nt.get(ee),x.init(G),M.push(x),ee.traverseVisible(function(q){q.isLight&&q.layers.test(G.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),C!==ee&&C.traverseVisible(function(q){q.isLight&&q.layers.test(G.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),x.setupLights();let ne=new Set;return C.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let Se=q.material;if(Se)if(Array.isArray(Se))for(let Ue=0;Ue<Se.length;Ue++){let qe=Se[Ue];vt(qe,ee,q),ne.add(qe)}else vt(Se,ee,q),ne.add(Se)}),M.pop(),x=null,ne},this.compileAsync=function(C,G,ee=null){let ne=this.compile(C,G,ee);return new Promise(q=>{function Se(){if(ne.forEach(function(Ue){W.get(Ue).currentProgram.isReady()&&ne.delete(Ue)}),ne.size===0){q(C);return}setTimeout(Se,10)}me.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let gn=null;function Rn(C){gn&&gn(C)}function Q(){xe.stop()}function oe(){xe.start()}let xe=new Vf;xe.setAnimationLoop(Rn),typeof self<"u"&&xe.setContext(self),this.setAnimationLoop=function(C){gn=C,ae.setAnimationLoop(C),C===null?xe.stop():xe.start()},ae.addEventListener("sessionstart",Q),ae.addEventListener("sessionend",oe),this.render=function(C,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),ae.enabled===!0&&ae.isPresenting===!0&&(ae.cameraAutoUpdate===!0&&ae.updateCamera(G),G=ae.getCamera()),C.isScene===!0&&C.onBeforeRender(v,C,G,E),x=nt.get(C,M.length),x.init(G),M.push(x),le.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),X.setFromProjectionMatrix(le),de=this.localClippingEnabled,Y=ce.init(this.clippingPlanes,de),p=Pe.get(C,w.length),p.init(),w.push(p),ae.enabled===!0&&ae.isPresenting===!0){let Se=v.xr.getDepthSensingMesh();Se!==null&&Ve(Se,G,-1/0,v.sortObjects)}Ve(C,G,0,v.sortObjects),p.finish(),v.sortObjects===!0&&p.sort(j,K),re=ae.enabled===!1||ae.isPresenting===!1||ae.hasDepthSensing()===!1,re&&Je.addToRenderList(p,C),this.info.render.frame++,Y===!0&&ce.beginShadows();let ee=x.state.shadowsArray;Ee.render(ee,C,G),Y===!0&&ce.endShadows(),this.info.autoReset===!0&&this.info.reset();let ne=p.opaque,q=p.transmissive;if(x.setupLights(),G.isArrayCamera){let Se=G.cameras;if(q.length>0)for(let Ue=0,qe=Se.length;Ue<qe;Ue++){let Xe=Se[Ue];Me(ne,q,C,Xe)}re&&Je.render(C);for(let Ue=0,qe=Se.length;Ue<qe;Ue++){let Xe=Se[Ue];ie(p,C,Xe,Xe.viewport)}}else q.length>0&&Me(ne,q,C,G),re&&Je.render(C),ie(p,C,G);E!==null&&(A.updateMultisampleRenderTarget(E),A.updateRenderTargetMipmap(E)),C.isScene===!0&&C.onAfterRender(v,C,G),mt.resetDefaultState(),_=-1,y=null,M.pop(),M.length>0?(x=M[M.length-1],Y===!0&&ce.setGlobalState(v.clippingPlanes,x.state.camera)):x=null,w.pop(),w.length>0?p=w[w.length-1]:p=null};function Ve(C,G,ee,ne){if(C.visible===!1)return;if(C.layers.test(G.layers)){if(C.isGroup)ee=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(G);else if(C.isLight)x.pushLight(C),C.castShadow&&x.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||X.intersectsSprite(C)){ne&&Re.setFromMatrixPosition(C.matrixWorld).applyMatrix4(le);let Ue=J.update(C),qe=C.material;qe.visible&&p.push(C,Ue,qe,ee,Re.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||X.intersectsObject(C))){let Ue=J.update(C),qe=C.material;if(ne&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Re.copy(C.boundingSphere.center)):(Ue.boundingSphere===null&&Ue.computeBoundingSphere(),Re.copy(Ue.boundingSphere.center)),Re.applyMatrix4(C.matrixWorld).applyMatrix4(le)),Array.isArray(qe)){let Xe=Ue.groups;for(let it=0,ot=Xe.length;it<ot;it++){let Ye=Xe[it],_t=qe[Ye.materialIndex];_t&&_t.visible&&p.push(C,Ue,_t,ee,Re.z,Ye)}}else qe.visible&&p.push(C,Ue,qe,ee,Re.z,null)}}let Se=C.children;for(let Ue=0,qe=Se.length;Ue<qe;Ue++)Ve(Se[Ue],G,ee,ne)}function ie(C,G,ee,ne){let q=C.opaque,Se=C.transmissive,Ue=C.transparent;x.setupLightsView(ee),Y===!0&&ce.setGlobalState(v.clippingPlanes,ee),ne&&he.viewport(I.copy(ne)),q.length>0&&De(q,G,ee),Se.length>0&&De(Se,G,ee),Ue.length>0&&De(Ue,G,ee),he.buffers.depth.setTest(!0),he.buffers.depth.setMask(!0),he.buffers.color.setMask(!0),he.setPolygonOffset(!1)}function Me(C,G,ee,ne){if((ee.isScene===!0?ee.overrideMaterial:null)!==null)return;x.state.transmissionRenderTarget[ne.id]===void 0&&(x.state.transmissionRenderTarget[ne.id]=new xi(1,1,{generateMipmaps:!0,type:me.has("EXT_color_buffer_half_float")||me.has("EXT_color_buffer_float")?mo:gi,minFilter:Jn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ut.workingColorSpace}));let Se=x.state.transmissionRenderTarget[ne.id],Ue=ne.viewport||I;Se.setSize(Ue.z,Ue.w);let qe=v.getRenderTarget();v.setRenderTarget(Se),v.getClearColor(P),O=v.getClearAlpha(),O<1&&v.setClearColor(16777215,.5),v.clear(),re&&Je.render(ee);let Xe=v.toneMapping;v.toneMapping=Qn;let it=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),x.setupLightsView(ne),Y===!0&&ce.setGlobalState(v.clippingPlanes,ne),De(C,ee,ne),A.updateMultisampleRenderTarget(Se),A.updateRenderTargetMipmap(Se),me.has("WEBGL_multisampled_render_to_texture")===!1){let ot=!1;for(let Ye=0,_t=G.length;Ye<_t;Ye++){let Pt=G[Ye],kt=Pt.object,xn=Pt.geometry,wt=Pt.material,je=Pt.group;if(wt.side===Vt&&kt.layers.test(ne.layers)){let ri=wt.side;wt.side=sn,wt.needsUpdate=!0,ct(kt,ee,ne,xn,wt,je),wt.side=ri,wt.needsUpdate=!0,ot=!0}}ot===!0&&(A.updateMultisampleRenderTarget(Se),A.updateRenderTargetMipmap(Se))}v.setRenderTarget(qe),v.setClearColor(P,O),it!==void 0&&(ne.viewport=it),v.toneMapping=Xe}function De(C,G,ee){let ne=G.isScene===!0?G.overrideMaterial:null;for(let q=0,Se=C.length;q<Se;q++){let Ue=C[q],qe=Ue.object,Xe=Ue.geometry,it=ne===null?Ue.material:ne,ot=Ue.group;qe.layers.test(ee.layers)&&ct(qe,G,ee,Xe,it,ot)}}function ct(C,G,ee,ne,q,Se){C.onBeforeRender(v,G,ee,ne,q,Se),C.modelViewMatrix.multiplyMatrices(ee.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),q.onBeforeRender(v,G,ee,ne,C,Se),q.transparent===!0&&q.side===Vt&&q.forceSinglePass===!1?(q.side=sn,q.needsUpdate=!0,v.renderBufferDirect(ee,G,ne,q,C,Se),q.side=ei,q.needsUpdate=!0,v.renderBufferDirect(ee,G,ne,q,C,Se),q.side=Vt):v.renderBufferDirect(ee,G,ne,q,C,Se),C.onAfterRender(v,G,ee,ne,q,Se)}function ht(C,G,ee){G.isScene!==!0&&(G=Ne);let ne=W.get(C),q=x.state.lights,Se=x.state.shadowsArray,Ue=q.state.version,qe=be.getParameters(C,q.state,Se,G,ee),Xe=be.getProgramCacheKey(qe),it=ne.programs;ne.environment=C.isMeshStandardMaterial?G.environment:null,ne.fog=G.fog,ne.envMap=(C.isMeshStandardMaterial?z:T).get(C.envMap||ne.environment),ne.envMapRotation=ne.environment!==null&&C.envMap===null?G.environmentRotation:C.envMapRotation,it===void 0&&(C.addEventListener("dispose",et),it=new Map,ne.programs=it);let ot=it.get(Xe);if(ot!==void 0){if(ne.currentProgram===ot&&ne.lightsStateVersion===Ue)return pt(C,qe),ot}else qe.uniforms=be.getUniforms(C),C.onBeforeCompile(qe,v),ot=be.acquireProgram(qe,Xe),it.set(Xe,ot),ne.uniforms=qe.uniforms;let Ye=ne.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ye.clippingPlanes=ce.uniform),pt(C,qe),ne.needsLights=Ai(C),ne.lightsStateVersion=Ue,ne.needsLights&&(Ye.ambientLightColor.value=q.state.ambient,Ye.lightProbe.value=q.state.probe,Ye.directionalLights.value=q.state.directional,Ye.directionalLightShadows.value=q.state.directionalShadow,Ye.spotLights.value=q.state.spot,Ye.spotLightShadows.value=q.state.spotShadow,Ye.rectAreaLights.value=q.state.rectArea,Ye.ltc_1.value=q.state.rectAreaLTC1,Ye.ltc_2.value=q.state.rectAreaLTC2,Ye.pointLights.value=q.state.point,Ye.pointLightShadows.value=q.state.pointShadow,Ye.hemisphereLights.value=q.state.hemi,Ye.directionalShadowMap.value=q.state.directionalShadowMap,Ye.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ye.spotShadowMap.value=q.state.spotShadowMap,Ye.spotLightMatrix.value=q.state.spotLightMatrix,Ye.spotLightMap.value=q.state.spotLightMap,Ye.pointShadowMap.value=q.state.pointShadowMap,Ye.pointShadowMatrix.value=q.state.pointShadowMatrix),ne.currentProgram=ot,ne.uniformsList=null,ot}function tt(C){if(C.uniformsList===null){let G=C.currentProgram.getUniforms();C.uniformsList=Gs.seqWithValue(G.seq,C.uniforms)}return C.uniformsList}function pt(C,G){let ee=W.get(C);ee.outputColorSpace=G.outputColorSpace,ee.batching=G.batching,ee.batchingColor=G.batchingColor,ee.instancing=G.instancing,ee.instancingColor=G.instancingColor,ee.instancingMorph=G.instancingMorph,ee.skinning=G.skinning,ee.morphTargets=G.morphTargets,ee.morphNormals=G.morphNormals,ee.morphColors=G.morphColors,ee.morphTargetsCount=G.morphTargetsCount,ee.numClippingPlanes=G.numClippingPlanes,ee.numIntersection=G.numClipIntersection,ee.vertexAlphas=G.vertexAlphas,ee.vertexTangents=G.vertexTangents,ee.toneMapping=G.toneMapping}function Ot(C,G,ee,ne,q){G.isScene!==!0&&(G=Ne),A.resetTextureUnits();let Se=G.fog,Ue=ne.isMeshStandardMaterial?G.environment:null,qe=E===null?v.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:tn,Xe=(ne.isMeshStandardMaterial?z:T).get(ne.envMap||Ue),it=ne.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,ot=!!ee.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),Ye=!!ee.morphAttributes.position,_t=!!ee.morphAttributes.normal,Pt=!!ee.morphAttributes.color,kt=Qn;ne.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(kt=v.toneMapping);let xn=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,wt=xn!==void 0?xn.length:0,je=W.get(ne),ri=x.state.lights;if(Y===!0&&(de===!0||C!==y)){let Cn=C===y&&ne.id===_;ce.setState(ne,C,Cn)}let Mt=!1;ne.version===je.__version?(je.needsLights&&je.lightsStateVersion!==ri.state.version||je.outputColorSpace!==qe||q.isBatchedMesh&&je.batching===!1||!q.isBatchedMesh&&je.batching===!0||q.isBatchedMesh&&je.batchingColor===!0&&q.colorTexture===null||q.isBatchedMesh&&je.batchingColor===!1&&q.colorTexture!==null||q.isInstancedMesh&&je.instancing===!1||!q.isInstancedMesh&&je.instancing===!0||q.isSkinnedMesh&&je.skinning===!1||!q.isSkinnedMesh&&je.skinning===!0||q.isInstancedMesh&&je.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&je.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&je.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&je.instancingMorph===!1&&q.morphTexture!==null||je.envMap!==Xe||ne.fog===!0&&je.fog!==Se||je.numClippingPlanes!==void 0&&(je.numClippingPlanes!==ce.numPlanes||je.numIntersection!==ce.numIntersection)||je.vertexAlphas!==it||je.vertexTangents!==ot||je.morphTargets!==Ye||je.morphNormals!==_t||je.morphColors!==Pt||je.toneMapping!==kt||je.morphTargetsCount!==wt)&&(Mt=!0):(Mt=!0,je.__version=ne.version);let On=je.currentProgram;Mt===!0&&(On=ht(ne,G,q));let xs=!1,_n=!1,Tr=!1,Ft=On.getUniforms(),Zn=je.uniforms;if(he.useProgram(On.program)&&(xs=!0,_n=!0,Tr=!0),ne.id!==_&&(_=ne.id,_n=!0),xs||y!==C){he.buffers.depth.getReversed()?(fe.copy(C.projectionMatrix),R0(fe),C0(fe),Ft.setValue(k,"projectionMatrix",fe)):Ft.setValue(k,"projectionMatrix",C.projectionMatrix),Ft.setValue(k,"viewMatrix",C.matrixWorldInverse);let Ri=Ft.map.cameraPosition;Ri!==void 0&&Ri.setValue(k,Ae.setFromMatrixPosition(C.matrixWorld)),ke.logarithmicDepthBuffer&&Ft.setValue(k,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&Ft.setValue(k,"isOrthographic",C.isOrthographicCamera===!0),y!==C&&(y=C,_n=!0,Tr=!0)}if(q.isSkinnedMesh){Ft.setOptional(k,q,"bindMatrix"),Ft.setOptional(k,q,"bindMatrixInverse");let Cn=q.skeleton;Cn&&(Cn.boneTexture===null&&Cn.computeBoneTexture(),Ft.setValue(k,"boneTexture",Cn.boneTexture,A))}q.isBatchedMesh&&(Ft.setOptional(k,q,"batchingTexture"),Ft.setValue(k,"batchingTexture",q._matricesTexture,A),Ft.setOptional(k,q,"batchingIdTexture"),Ft.setValue(k,"batchingIdTexture",q._indirectTexture,A),Ft.setOptional(k,q,"batchingColorTexture"),q._colorsTexture!==null&&Ft.setValue(k,"batchingColorTexture",q._colorsTexture,A));let Ar=ee.morphAttributes;if((Ar.position!==void 0||Ar.normal!==void 0||Ar.color!==void 0)&&Ze.update(q,ee,On),(_n||je.receiveShadow!==q.receiveShadow)&&(je.receiveShadow=q.receiveShadow,Ft.setValue(k,"receiveShadow",q.receiveShadow)),ne.isMeshGouraudMaterial&&ne.envMap!==null&&(Zn.envMap.value=Xe,Zn.flipEnvMap.value=Xe.isCubeTexture&&Xe.isRenderTargetTexture===!1?-1:1),ne.isMeshStandardMaterial&&ne.envMap===null&&G.environment!==null&&(Zn.envMapIntensity.value=G.environmentIntensity),_n&&(Ft.setValue(k,"toneMappingExposure",v.toneMappingExposure),je.needsLights&&nn(Zn,Tr),Se&&ne.fog===!0&&ve.refreshFogUniforms(Zn,Se),ve.refreshMaterialUniforms(Zn,ne,D,H,x.state.transmissionRenderTarget[C.id]),Gs.upload(k,tt(je),Zn,A)),ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(Gs.upload(k,tt(je),Zn,A),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&Ft.setValue(k,"center",q.center),Ft.setValue(k,"modelViewMatrix",q.modelViewMatrix),Ft.setValue(k,"normalMatrix",q.normalMatrix),Ft.setValue(k,"modelMatrix",q.matrixWorld),ne.isShaderMaterial||ne.isRawShaderMaterial){let Cn=ne.uniformsGroups;for(let Ri=0,Ci=Cn.length;Ri<Ci;Ri++){let ju=Cn[Ri];V.update(ju,On),V.bind(ju,On)}}return On}function nn(C,G){C.ambientLightColor.needsUpdate=G,C.lightProbe.needsUpdate=G,C.directionalLights.needsUpdate=G,C.directionalLightShadows.needsUpdate=G,C.pointLights.needsUpdate=G,C.pointLightShadows.needsUpdate=G,C.spotLights.needsUpdate=G,C.spotLightShadows.needsUpdate=G,C.rectAreaLights.needsUpdate=G,C.hemisphereLights.needsUpdate=G}function Ai(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(C,G,ee){W.get(C.texture).__webglTexture=G,W.get(C.depthTexture).__webglTexture=ee;let ne=W.get(C);ne.__hasExternalTextures=!0,ne.__autoAllocateDepthBuffer=ee===void 0,ne.__autoAllocateDepthBuffer||me.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ne.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(C,G){let ee=W.get(C);ee.__webglFramebuffer=G,ee.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(C,G=0,ee=0){E=C,S=G,b=ee;let ne=!0,q=null,Se=!1,Ue=!1;if(C){let Xe=W.get(C);if(Xe.__useDefaultFramebuffer!==void 0)he.bindFramebuffer(k.FRAMEBUFFER,null),ne=!1;else if(Xe.__webglFramebuffer===void 0)A.setupRenderTarget(C);else if(Xe.__hasExternalTextures)A.rebindTextures(C,W.get(C.texture).__webglTexture,W.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Ye=C.depthTexture;if(Xe.__boundDepthTexture!==Ye){if(Ye!==null&&W.has(Ye)&&(C.width!==Ye.image.width||C.height!==Ye.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(C)}}let it=C.texture;(it.isData3DTexture||it.isDataArrayTexture||it.isCompressedArrayTexture)&&(Ue=!0);let ot=W.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(ot[G])?q=ot[G][ee]:q=ot[G],Se=!0):C.samples>0&&A.useMultisampledRTT(C)===!1?q=W.get(C).__webglMultisampledFramebuffer:Array.isArray(ot)?q=ot[ee]:q=ot,I.copy(C.viewport),L.copy(C.scissor),N=C.scissorTest}else I.copy(U).multiplyScalar(D).floor(),L.copy(se).multiplyScalar(D).floor(),N=ge;if(he.bindFramebuffer(k.FRAMEBUFFER,q)&&ne&&he.drawBuffers(C,q),he.viewport(I),he.scissor(L),he.setScissorTest(N),Se){let Xe=W.get(C.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+G,Xe.__webglTexture,ee)}else if(Ue){let Xe=W.get(C.texture),it=G||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,Xe.__webglTexture,ee||0,it)}_=-1},this.readRenderTargetPixels=function(C,G,ee,ne,q,Se,Ue){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let qe=W.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ue!==void 0&&(qe=qe[Ue]),qe){he.bindFramebuffer(k.FRAMEBUFFER,qe);try{let Xe=C.texture,it=Xe.format,ot=Xe.type;if(!ke.textureFormatReadable(it)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ke.textureTypeReadable(ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=C.width-ne&&ee>=0&&ee<=C.height-q&&k.readPixels(G,ee,ne,q,rt.convert(it),rt.convert(ot),Se)}finally{let Xe=E!==null?W.get(E).__webglFramebuffer:null;he.bindFramebuffer(k.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(C,G,ee,ne,q,Se,Ue){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let qe=W.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ue!==void 0&&(qe=qe[Ue]),qe){let Xe=C.texture,it=Xe.format,ot=Xe.type;if(!ke.textureFormatReadable(it))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ke.textureTypeReadable(ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(G>=0&&G<=C.width-ne&&ee>=0&&ee<=C.height-q){he.bindFramebuffer(k.FRAMEBUFFER,qe);let Ye=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Ye),k.bufferData(k.PIXEL_PACK_BUFFER,Se.byteLength,k.STREAM_READ),k.readPixels(G,ee,ne,q,rt.convert(it),rt.convert(ot),0);let _t=E!==null?W.get(E).__webglFramebuffer:null;he.bindFramebuffer(k.FRAMEBUFFER,_t);let Pt=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await A0(k,Pt,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Ye),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Se),k.deleteBuffer(Ye),k.deleteSync(Pt),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(C,G=null,ee=0){C.isTexture!==!0&&(Vr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),G=arguments[0]||null,C=arguments[1]);let ne=Math.pow(2,-ee),q=Math.floor(C.image.width*ne),Se=Math.floor(C.image.height*ne),Ue=G!==null?G.x:0,qe=G!==null?G.y:0;A.setTexture2D(C,0),k.copyTexSubImage2D(k.TEXTURE_2D,ee,0,0,Ue,qe,q,Se),he.unbindTexture()},this.copyTextureToTexture=function(C,G,ee=null,ne=null,q=0){C.isTexture!==!0&&(Vr("WebGLRenderer: copyTextureToTexture function signature has changed."),ne=arguments[0]||null,C=arguments[1],G=arguments[2],q=arguments[3]||0,ee=null);let Se,Ue,qe,Xe,it,ot,Ye,_t,Pt,kt=C.isCompressedTexture?C.mipmaps[q]:C.image;ee!==null?(Se=ee.max.x-ee.min.x,Ue=ee.max.y-ee.min.y,qe=ee.isBox3?ee.max.z-ee.min.z:1,Xe=ee.min.x,it=ee.min.y,ot=ee.isBox3?ee.min.z:0):(Se=kt.width,Ue=kt.height,qe=kt.depth||1,Xe=0,it=0,ot=0),ne!==null?(Ye=ne.x,_t=ne.y,Pt=ne.z):(Ye=0,_t=0,Pt=0);let xn=rt.convert(G.format),wt=rt.convert(G.type),je;G.isData3DTexture?(A.setTexture3D(G,0),je=k.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(A.setTexture2DArray(G,0),je=k.TEXTURE_2D_ARRAY):(A.setTexture2D(G,0),je=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,G.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,G.unpackAlignment);let ri=k.getParameter(k.UNPACK_ROW_LENGTH),Mt=k.getParameter(k.UNPACK_IMAGE_HEIGHT),On=k.getParameter(k.UNPACK_SKIP_PIXELS),xs=k.getParameter(k.UNPACK_SKIP_ROWS),_n=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,kt.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,kt.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Xe),k.pixelStorei(k.UNPACK_SKIP_ROWS,it),k.pixelStorei(k.UNPACK_SKIP_IMAGES,ot);let Tr=C.isDataArrayTexture||C.isData3DTexture,Ft=G.isDataArrayTexture||G.isData3DTexture;if(C.isRenderTargetTexture||C.isDepthTexture){let Zn=W.get(C),Ar=W.get(G),Cn=W.get(Zn.__renderTarget),Ri=W.get(Ar.__renderTarget);he.bindFramebuffer(k.READ_FRAMEBUFFER,Cn.__webglFramebuffer),he.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ri.__webglFramebuffer);for(let Ci=0;Ci<qe;Ci++)Tr&&k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,W.get(C).__webglTexture,q,ot+Ci),C.isDepthTexture?(Ft&&k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,W.get(G).__webglTexture,q,Pt+Ci),k.blitFramebuffer(Xe,it,Se,Ue,Ye,_t,Se,Ue,k.DEPTH_BUFFER_BIT,k.NEAREST)):Ft?k.copyTexSubImage3D(je,q,Ye,_t,Pt+Ci,Xe,it,Se,Ue):k.copyTexSubImage2D(je,q,Ye,_t,Pt+Ci,Xe,it,Se,Ue);he.bindFramebuffer(k.READ_FRAMEBUFFER,null),he.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Ft?C.isDataTexture||C.isData3DTexture?k.texSubImage3D(je,q,Ye,_t,Pt,Se,Ue,qe,xn,wt,kt.data):G.isCompressedArrayTexture?k.compressedTexSubImage3D(je,q,Ye,_t,Pt,Se,Ue,qe,xn,kt.data):k.texSubImage3D(je,q,Ye,_t,Pt,Se,Ue,qe,xn,wt,kt):C.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,q,Ye,_t,Se,Ue,xn,wt,kt.data):C.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,q,Ye,_t,kt.width,kt.height,xn,kt.data):k.texSubImage2D(k.TEXTURE_2D,q,Ye,_t,Se,Ue,xn,wt,kt);k.pixelStorei(k.UNPACK_ROW_LENGTH,ri),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Mt),k.pixelStorei(k.UNPACK_SKIP_PIXELS,On),k.pixelStorei(k.UNPACK_SKIP_ROWS,xs),k.pixelStorei(k.UNPACK_SKIP_IMAGES,_n),q===0&&G.generateMipmaps&&k.generateMipmap(je),he.unbindTexture()},this.copyTextureToTexture3D=function(C,G,ee=null,ne=null,q=0){return C.isTexture!==!0&&(Vr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),ee=arguments[0]||null,ne=arguments[1]||null,C=arguments[2],G=arguments[3],q=arguments[4]||0),Vr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(C,G,ee,ne,q)},this.initRenderTarget=function(C){W.get(C).__webglFramebuffer===void 0&&A.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?A.setTextureCube(C,0):C.isData3DTexture?A.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?A.setTexture2DArray(C,0):A.setTexture2D(C,0),he.unbindTexture()},this.resetState=function(){S=0,b=0,E=null,he.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=ut._getDrawingBufferColorSpace(e),t.unpackColorSpace=ut._getUnpackColorSpace()}},Ra=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new He(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},Ca=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new He(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ir=class extends Rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new En,this.environmentIntensity=1,this.environmentRotation=new En,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},sr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=qc,this.updateRanges=[],this.version=0,this.uuid=Ln()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},un=new F,cs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)un.fromBufferAttribute(this,t),un.applyMatrix4(e),this.setXYZ(t,un.x,un.y,un.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)un.fromBufferAttribute(this,t),un.applyNormalMatrix(e),this.setXYZ(t,un.x,un.y,un.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)un.fromBufferAttribute(this,t),un.transformDirection(e),this.setXYZ(t,un.x,un.y,un.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Gn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Gn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Gn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Gn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Tt(t,this.array),n=Tt(n,this.array),s=Tt(s,this.array),r=Tt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Dt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},no=class extends fn{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new He(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ls,Nr=new F,Ds=new F,ks=new F,Fs=new _e,Ur=new _e,Yf=new We,Ko=new F,Br=new F,Jo=new F,ef=new _e,Ql=new _e,tf=new _e,Ia=class extends Rt{constructor(e=new no){if(super(),this.isSprite=!0,this.type="Sprite",Ls===void 0){Ls=new bt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new sr(t,5);Ls.setIndex([0,1,2,0,2,3]),Ls.setAttribute("position",new cs(n,3,0,!1)),Ls.setAttribute("uv",new cs(n,2,3,!1))}this.geometry=Ls,this.material=e,this.center=new _e(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ds.setFromMatrixScale(this.matrixWorld),Yf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ks.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ds.multiplyScalar(-ks.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Qo(Ko.set(-.5,-.5,0),ks,o,Ds,s,r),Qo(Br.set(.5,-.5,0),ks,o,Ds,s,r),Qo(Jo.set(.5,.5,0),ks,o,Ds,s,r),ef.set(0,0),Ql.set(1,0),tf.set(1,1);let a=e.ray.intersectTriangle(Ko,Br,Jo,!1,Nr);if(a===null&&(Qo(Br.set(-.5,.5,0),ks,o,Ds,s,r),Ql.set(0,1),a=e.ray.intersectTriangle(Ko,Jo,Br,!1,Nr),a===null))return;let l=e.ray.origin.distanceTo(Nr);l<e.near||l>e.far||t.push({distance:l,point:Nr.clone(),uv:fi.getInterpolation(Nr,Ko,Br,Jo,ef,Ql,tf,new _e),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Qo(i,e,t,n,s,r){Fs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Ur.x=r*Fs.x-s*Fs.y,Ur.y=s*Fs.x+r*Fs.y):Ur.copy(Fs),i.copy(e),i.x+=Ur.x,i.y+=Ur.y,i.applyMatrix4(Yf)}var nf=new F,sf=new gt,rf=new gt,w1=new F,of=new We,ea=new F,ec=new Sn,af=new We,tc=new ls,Pa=class extends Ge{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=id,this.bindMatrix=new We,this.bindMatrixInverse=new We,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Gt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ea),this.boundingBox.expandByPoint(ea)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Sn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ea),this.boundingSphere.expandByPoint(ea)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ec.copy(this.boundingSphere),ec.applyMatrix4(s),e.ray.intersectsSphere(ec)!==!1&&(af.copy(s).invert(),tc.copy(e.ray).applyMatrix4(af),!(this.boundingBox!==null&&tc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,tc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new gt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===id?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Jm?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;sf.fromBufferAttribute(s.attributes.skinIndex,e),rf.fromBufferAttribute(s.attributes.skinWeight,e),nf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=rf.getComponent(r);if(o!==0){let a=sf.getComponent(r);of.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(w1.copy(nf).applyMatrix4(of),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},io=class extends Rt{constructor(){super(),this.isBone=!0,this.type="Bone"}},rr=class extends en{constructor(e=null,t=1,n=1,s,r,o,a,l,c=cn,h=cn,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},lf=new We,M1=new We,La=class i{constructor(e=[],t=[]){this.uuid=Ln(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new We)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new We;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:M1;lf.multiplyMatrices(a,t[r]),lf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new rr(t,e,e,Pn,Wn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new io),this.bones.push(o),this.boneInverses.push(new We().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},ti=class extends Dt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ns=new We,cf=new We,ta=[],hf=new Gt,S1=new We,Or=new Ge,$r=new Sn,zi=class extends Ge{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ti(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,S1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Gt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ns),hf.copy(e.boundingBox).applyMatrix4(Ns),this.boundingBox.union(hf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Sn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ns),$r.copy(e.boundingSphere).applyMatrix4(Ns),this.boundingSphere.union($r)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Or.geometry=this.geometry,Or.material=this.material,Or.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$r.copy(this.boundingSphere),$r.applyMatrix4(n),e.ray.intersectsSphere($r)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ns),cf.multiplyMatrices(n,Ns),Or.matrixWorld=cf,Or.raycast(e,ta);for(let o=0,a=ta.length;o<a;o++){let l=ta[o];l.instanceId=r,l.object=this,t.push(l)}ta.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ti(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new rr(new Float32Array(s*this.count),s,this.count,$h,Wn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var yi=class extends fn{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new He(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Da=new F,ka=new F,uf=new We,zr=new ls,na=new Sn,nc=new F,df=new F,or=class extends Rt{constructor(e=new bt,t=new yi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Da.fromBufferAttribute(t,s-1),ka.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Da.distanceTo(ka);e.setAttribute("lineDistance",new xt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),na.copy(n.boundingSphere),na.applyMatrix4(s),na.radius+=r,e.ray.intersectsSphere(na)===!1)return;uf.copy(s).invert(),zr.copy(e.ray).applyMatrix4(uf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let m=f,p=g-1;m<p;m+=c){let x=h.getX(m),w=h.getX(m+1),M=ia(this,e,zr,l,x,w);M&&t.push(M)}if(this.isLineLoop){let m=h.getX(g-1),p=h.getX(f),x=ia(this,e,zr,l,m,p);x&&t.push(x)}}else{let f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let m=f,p=g-1;m<p;m+=c){let x=ia(this,e,zr,l,m,m+1);x&&t.push(x)}if(this.isLineLoop){let m=ia(this,e,zr,l,g-1,f);m&&t.push(m)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ia(i,e,t,n,s,r){let o=i.geometry.attributes.position;if(Da.fromBufferAttribute(o,s),ka.fromBufferAttribute(o,r),t.distanceSqToSegment(Da,ka,nc,df)>n)return;nc.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(nc);if(!(l<e.near||l>e.far))return{distance:l,point:df.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var ff=new F,pf=new F,Hi=class extends or{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)ff.fromBufferAttribute(t,s),pf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ff.distanceTo(pf);e.setAttribute("lineDistance",new xt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Fa=class extends or{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},so=class extends fn{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},mf=new We,ch=new ls,sa=new Sn,ra=new F,Na=class extends Rt{constructor(e=new bt,t=new so){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sa.copy(n.boundingSphere),sa.applyMatrix4(s),sa.radius+=r,e.ray.intersectsSphere(sa)===!1)return;mf.copy(s).invert(),ch.copy(e.ray).applyMatrix4(mf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let g=d,m=f;g<m;g++){let p=c.getX(g);ra.fromBufferAttribute(u,p),gf(ra,p,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let g=d,m=f;g<m;g++)ra.fromBufferAttribute(u,g),gf(ra,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function gf(i,e,t,n,s,r,o){let a=ch.distanceSqToPoint(i);if(a<t){let l=new F;ch.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ar=class extends en{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Dn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new _e:new F);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new F,s=[],r=[],o=[],a=new F,l=new We;for(let f=0;f<=e;f++){let g=f/e;s[f]=this.getTangentAt(g,new F)}r[0]=new F,o[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Qt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Qt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},ro=class extends Dn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new _e){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},hh=class extends ro{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Yh(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var oa=new F,ic=new Yh,sc=new Yh,rc=new Yh,uh=class extends Dn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(oa.subVectors(s[0],s[1]).add(s[0]),c=oa);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(oa.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=oa),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);m<1e-4&&(m=1),g<1e-4&&(g=m),p<1e-4&&(p=m),ic.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,m,p),sc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,m,p),rc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,m,p)}else this.curveType==="catmullrom"&&(ic.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),sc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),rc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(ic.calc(l),sc.calc(l),rc.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function xf(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function E1(i,e){let t=1-i;return t*t*e}function T1(i,e){return 2*(1-i)*i*e}function A1(i,e){return i*i*e}function Yr(i,e,t,n){return E1(i,e)+T1(i,t)+A1(i,n)}function R1(i,e){let t=1-i;return t*t*t*e}function C1(i,e){let t=1-i;return 3*t*t*i*e}function I1(i,e){return 3*(1-i)*i*i*e}function P1(i,e){return i*i*i*e}function jr(i,e,t,n,s){return R1(i,e)+C1(i,t)+I1(i,n)+P1(i,s)}var Ua=class extends Dn{constructor(e=new _e,t=new _e,n=new _e,s=new _e){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new _e){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(jr(e,s.x,r.x,o.x,a.x),jr(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},dh=class extends Dn{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(jr(e,s.x,r.x,o.x,a.x),jr(e,s.y,r.y,o.y,a.y),jr(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ba=class extends Dn{constructor(e=new _e,t=new _e){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new _e){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new _e){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},fh=class extends Dn{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oa=class extends Dn{constructor(e=new _e,t=new _e,n=new _e){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new _e){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Yr(e,s.x,r.x,o.x),Yr(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ph=class extends Dn{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Yr(e,s.x,r.x,o.x),Yr(e,s.y,r.y,o.y),Yr(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},$a=class extends Dn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new _e){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(xf(a,l.x,c.x,h.x,u.x),xf(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new _e().fromArray(s))}return this}},mh=Object.freeze({__proto__:null,ArcCurve:hh,CatmullRomCurve3:uh,CubicBezierCurve:Ua,CubicBezierCurve3:dh,EllipseCurve:ro,LineCurve:Ba,LineCurve3:fh,QuadraticBezierCurve:Oa,QuadraticBezierCurve3:ph,SplineCurve:$a}),gh=class extends Dn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new mh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new mh[s.type]().fromJSON(s))}return this}},za=class extends gh{constructor(e){super(),this.type="Path",this.currentPoint=new _e,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ba(this.currentPoint.clone(),new _e(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Oa(this.currentPoint.clone(),new _e(e,t),new _e(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Ua(this.currentPoint.clone(),new _e(e,t),new _e(n,s),new _e(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new $a(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,o,a,l),this}absellipse(e,t,n,s,r,o,a,l){let c=new ro(e,t,n,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var Ha=class i extends bt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new F,h=new _e;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new xt(o,3)),this.setAttribute("normal",new xt(a,3)),this.setAttribute("uv",new xt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Tn=class i extends bt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,m=[],p=n/2,x=0;w(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new xt(u,3)),this.setAttribute("normal",new xt(d,3)),this.setAttribute("uv",new xt(f,2));function w(){let v=new F,R=new F,S=0,b=(t-e)/n;for(let E=0;E<=r;E++){let _=[],y=E/r,I=y*(t-e)+e;for(let L=0;L<=s;L++){let N=L/s,P=N*l+a,O=Math.sin(P),$=Math.cos(P);R.x=I*O,R.y=-y*n+p,R.z=I*$,u.push(R.x,R.y,R.z),v.set(O,b,$).normalize(),d.push(v.x,v.y,v.z),f.push(N,1-y),_.push(g++)}m.push(_)}for(let E=0;E<s;E++)for(let _=0;_<r;_++){let y=m[_][E],I=m[_+1][E],L=m[_+1][E+1],N=m[_][E+1];(e>0||_!==0)&&(h.push(y,I,N),S+=3),(t>0||_!==r-1)&&(h.push(I,L,N),S+=3)}c.addGroup(x,S,0),x+=S}function M(v){let R=g,S=new _e,b=new F,E=0,_=v===!0?e:t,y=v===!0?1:-1;for(let L=1;L<=s;L++)u.push(0,p*y,0),d.push(0,y,0),f.push(.5,.5),g++;let I=g;for(let L=0;L<=s;L++){let P=L/s*l+a,O=Math.cos(P),$=Math.sin(P);b.x=_*$,b.y=p*y,b.z=_*O,u.push(b.x,b.y,b.z),d.push(0,y,0),S.x=O*.5+.5,S.y=$*.5*y+.5,f.push(S.x,S.y),g++}for(let L=0;L<s;L++){let N=R+L,P=I+L;v===!0?h.push(P,P+1,N):h.push(P+1,P,N),E+=3}c.addGroup(x,E,v===!0?1:2),x+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Va=class i extends Tn{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},xh=class i extends bt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new xt(r,3)),this.setAttribute("normal",new xt(r.slice(),3)),this.setAttribute("uv",new xt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(w){let M=new F,v=new F,R=new F;for(let S=0;S<t.length;S+=3)f(t[S+0],M),f(t[S+1],v),f(t[S+2],R),l(M,v,R,w)}function l(w,M,v,R){let S=R+1,b=[];for(let E=0;E<=S;E++){b[E]=[];let _=w.clone().lerp(v,E/S),y=M.clone().lerp(v,E/S),I=S-E;for(let L=0;L<=I;L++)L===0&&E===S?b[E][L]=_:b[E][L]=_.clone().lerp(y,L/I)}for(let E=0;E<S;E++)for(let _=0;_<2*(S-E)-1;_++){let y=Math.floor(_/2);_%2===0?(d(b[E][y+1]),d(b[E+1][y]),d(b[E][y])):(d(b[E][y+1]),d(b[E+1][y+1]),d(b[E+1][y]))}}function c(w){let M=new F;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(w),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){let w=new F;for(let M=0;M<r.length;M+=3){w.x=r[M+0],w.y=r[M+1],w.z=r[M+2];let v=p(w)/2/Math.PI+.5,R=x(w)/Math.PI+.5;o.push(v,1-R)}g(),u()}function u(){for(let w=0;w<o.length;w+=6){let M=o[w+0],v=o[w+2],R=o[w+4],S=Math.max(M,v,R),b=Math.min(M,v,R);S>.9&&b<.1&&(M<.2&&(o[w+0]+=1),v<.2&&(o[w+2]+=1),R<.2&&(o[w+4]+=1))}}function d(w){r.push(w.x,w.y,w.z)}function f(w,M){let v=w*3;M.x=e[v+0],M.y=e[v+1],M.z=e[v+2]}function g(){let w=new F,M=new F,v=new F,R=new F,S=new _e,b=new _e,E=new _e;for(let _=0,y=0;_<r.length;_+=9,y+=6){w.set(r[_+0],r[_+1],r[_+2]),M.set(r[_+3],r[_+4],r[_+5]),v.set(r[_+6],r[_+7],r[_+8]),S.set(o[y+0],o[y+1]),b.set(o[y+2],o[y+3]),E.set(o[y+4],o[y+5]),R.copy(w).add(M).add(v).divideScalar(3);let I=p(R);m(S,y+0,w,I),m(b,y+2,M,I),m(E,y+4,v,I)}}function m(w,M,v,R){R<0&&w.x===1&&(o[M]=w.x-1),v.x===0&&v.z===0&&(o[M]=R/2/Math.PI+.5)}function p(w){return Math.atan2(w.z,-w.x)}function x(w){return Math.atan2(-w.y,Math.sqrt(w.x*w.x+w.z*w.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var aa=new F,la=new F,oc=new F,ca=new fi,oo=class extends bt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(Hs*t),o=e.getIndex(),a=e.getAttribute("position"),l=o?o.count:a.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let g=0;g<l;g+=3){o?(c[0]=o.getX(g),c[1]=o.getX(g+1),c[2]=o.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);let{a:m,b:p,c:x}=ca;if(m.fromBufferAttribute(a,c[0]),p.fromBufferAttribute(a,c[1]),x.fromBufferAttribute(a,c[2]),ca.getNormal(oc),u[0]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[1]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,u[2]=`${Math.round(x.x*s)},${Math.round(x.y*s)},${Math.round(x.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let w=0;w<3;w++){let M=(w+1)%3,v=u[w],R=u[M],S=ca[h[w]],b=ca[h[M]],E=`${v}_${R}`,_=`${R}_${v}`;_ in d&&d[_]?(oc.dot(d[_].normal)<=r&&(f.push(S.x,S.y,S.z),f.push(b.x,b.y,b.z)),d[_]=null):E in d||(d[E]={index0:c[w],index1:c[M],normal:oc.clone()})}}for(let g in d)if(d[g]){let{index0:m,index1:p}=d[g];aa.fromBufferAttribute(a,m),la.fromBufferAttribute(a,p),f.push(aa.x,aa.y,aa.z),f.push(la.x,la.y,la.z)}this.setAttribute("position",new xt(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},ao=class extends za{constructor(e){super(e),this.uuid=Ln(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new za().fromJSON(s))}return this}},L1={triangulate:function(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=jf(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c,h,u,d,f;if(n&&(r=U1(i,e,r,t)),i.length>80*t){a=c=i[0],l=h=i[1];for(let g=t;g<s;g+=t)u=i[g],d=i[g+1],u<a&&(a=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-a,h-l),f=f!==0?32767/f:0}return lo(r,o,t,a,l,f,0),o}};function jf(i,e,t,n,s){let r,o;if(s===Y1(i,e,t,n)>0)for(r=e;r<t;r+=n)o=yf(r,i[r],i[r+1],o);else for(r=t-n;r>=e;r-=n)o=yf(r,i[r],i[r+1],o);return o&&al(o,o.next)&&(ho(o),o=o.next),o}function hs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(al(t,t.next)||zt(t.prev,t,t.next)===0)){if(ho(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function lo(i,e,t,n,s,r,o){if(!i)return;!o&&r&&H1(i,n,s,r);let a=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?k1(i,n,s,r):D1(i)){e.push(l.i/t|0),e.push(i.i/t|0),e.push(c.i/t|0),ho(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=F1(hs(i),e,t),lo(i,e,t,n,s,r,2)):o===2&&N1(i,e,t,n,s,r):lo(hs(i),e,t,n,s,r,1);break}}}function D1(i){let e=i.prev,t=i,n=i.next;if(zt(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=s<r?s<o?s:o:r<o?r:o,u=a<l?a<c?a:c:l<c?l:c,d=s>r?s>o?s:o:r>o?r:o,f=a>l?a>c?a:c:l>c?l:c,g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Os(s,a,r,l,o,c,g.x,g.y)&&zt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function k1(i,e,t,n){let s=i.prev,r=i,o=i.next;if(zt(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=a<l?a<c?a:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,m=a>l?a>c?a:c:l>c?l:c,p=h>u?h>d?h:d:u>d?u:d,x=yh(f,g,e,t,n),w=yh(m,p,e,t,n),M=i.prevZ,v=i.nextZ;for(;M&&M.z>=x&&v&&v.z<=w;){if(M.x>=f&&M.x<=m&&M.y>=g&&M.y<=p&&M!==s&&M!==o&&Os(a,h,l,u,c,d,M.x,M.y)&&zt(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=f&&v.x<=m&&v.y>=g&&v.y<=p&&v!==s&&v!==o&&Os(a,h,l,u,c,d,v.x,v.y)&&zt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=x;){if(M.x>=f&&M.x<=m&&M.y>=g&&M.y<=p&&M!==s&&M!==o&&Os(a,h,l,u,c,d,M.x,M.y)&&zt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=w;){if(v.x>=f&&v.x<=m&&v.y>=g&&v.y<=p&&v!==s&&v!==o&&Os(a,h,l,u,c,d,v.x,v.y)&&zt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function F1(i,e,t){let n=i;do{let s=n.prev,r=n.next.next;!al(s,r)&&Zf(s,n,n.next,r)&&co(s,r)&&co(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),ho(n),ho(n.next),n=i=r),n=n.next}while(n!==i);return hs(n)}function N1(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&W1(o,a)){let l=Kf(o,a);o=hs(o,o.next),l=hs(l,l.next),lo(o,e,t,n,s,r,0),lo(l,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function U1(i,e,t,n){let s=[],r,o,a,l,c;for(r=0,o=e.length;r<o;r++)a=e[r]*n,l=r<o-1?e[r+1]*n:i.length,c=jf(i,a,l,n,!1),c===c.next&&(c.steiner=!0),s.push(G1(c));for(s.sort(B1),r=0;r<s.length;r++)t=O1(s[r],t);return t}function B1(i,e){return i.x-e.x}function O1(i,e){let t=$1(i,e);if(!t)return e;let n=Kf(t,i);return hs(n,n.next),hs(t,t.next)}function $1(i,e){let t=e,n=-1/0,s,r=i.x,o=i.y;do{if(o<=t.y&&o>=t.next.y&&t.next.y!==t.y){let d=t.x+(o-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,s=t.x<t.next.x?t:t.next,d===r))return s}t=t.next}while(t!==e);if(!s)return null;let a=s,l=s.x,c=s.y,h=1/0,u;t=s;do r>=t.x&&t.x>=l&&r!==t.x&&Os(o<c?r:n,o,l,c,o<c?n:r,o,t.x,t.y)&&(u=Math.abs(o-t.y)/(r-t.x),co(t,i)&&(u<h||u===h&&(t.x>s.x||t.x===s.x&&z1(s,t)))&&(s=t,h=u)),t=t.next;while(t!==a);return s}function z1(i,e){return zt(i.prev,i,e.prev)<0&&zt(e.next,i,i.next)<0}function H1(i,e,t,n){let s=i;do s.z===0&&(s.z=yh(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,V1(s)}function V1(i){let e,t,n,s,r,o,a,l,c=1;do{for(t=i,i=null,r=null,o=0;t;){for(o++,n=t,a=0,e=0;e<c&&(a++,n=n.nextZ,!!n);e++);for(l=c;a>0||l>0&&n;)a!==0&&(l===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,a--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,c*=2}while(o>1);return i}function yh(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function G1(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Os(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function W1(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!q1(i,e)&&(co(i,e)&&co(e,i)&&X1(i,e)&&(zt(i.prev,i,e.prev)||zt(i,e.prev,e))||al(i,e)&&zt(i.prev,i,i.next)>0&&zt(e.prev,e,e.next)>0)}function zt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function al(i,e){return i.x===e.x&&i.y===e.y}function Zf(i,e,t,n){let s=ua(zt(i,e,t)),r=ua(zt(i,e,n)),o=ua(zt(t,n,i)),a=ua(zt(t,n,e));return!!(s!==r&&o!==a||s===0&&ha(i,t,e)||r===0&&ha(i,n,e)||o===0&&ha(t,i,n)||a===0&&ha(t,e,n))}function ha(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function ua(i){return i>0?1:i<0?-1:0}function q1(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Zf(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function co(i,e){return zt(i.prev,i,i.next)<0?zt(i,e,i.next)>=0&&zt(i,i.prev,e)>=0:zt(i,e,i.prev)<0||zt(i,i.next,e)<0}function X1(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Kf(i,e){let t=new vh(i.i,i.x,i.y),n=new vh(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function yf(i,e,t,n){let s=new vh(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ho(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function vh(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Y1(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Zr=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];vf(e),_f(n,e);let o=e.length;t.forEach(vf);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,_f(n,t[l]);let a=L1.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function vf(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function _f(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Ga=class i extends bt{constructor(e=new ao([new _e(.5,.5),new _e(-.5,.5),new _e(-.5,-.5),new _e(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let a=0,l=e.length;a<l;a++){let c=e[a];o(c)}this.setAttribute("position",new xt(s,3)),this.setAttribute("uv",new xt(r,2)),this.computeVertexNormals();function o(a){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,m=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,x=t.extrudePath,w=t.UVGenerator!==void 0?t.UVGenerator:j1,M,v=!1,R,S,b,E;x&&(M=x.getSpacedPoints(h),v=!0,d=!1,R=x.computeFrenetFrames(h,!1),S=new F,b=new F,E=new F),d||(p=0,f=0,g=0,m=0);let _=a.extractPoints(c),y=_.shape,I=_.holes;if(!Zr.isClockWise(y)){y=y.reverse();for(let re=0,ue=I.length;re<ue;re++){let k=I[re];Zr.isClockWise(k)&&(I[re]=k.reverse())}}let N=Zr.triangulateShape(y,I),P=y;for(let re=0,ue=I.length;re<ue;re++){let k=I[re];y=y.concat(k)}function O(re,ue,k){return ue||console.error("THREE.ExtrudeGeometry: vec does not exist"),re.clone().addScaledVector(ue,k)}let $=y.length,H=N.length;function D(re,ue,k){let Be,me,ke,he=re.x-ue.x,B=re.y-ue.y,W=k.x-re.x,A=k.y-re.y,T=he*he+B*B,z=he*A-B*W;if(Math.abs(z)>Number.EPSILON){let Z=Math.sqrt(T),te=Math.sqrt(W*W+A*A),J=ue.x-B/Z,be=ue.y+he/Z,ve=k.x-A/te,Pe=k.y+W/te,nt=((ve-J)*A-(Pe-be)*W)/(he*A-B*W);Be=J+he*nt-re.x,me=be+B*nt-re.y;let ce=Be*Be+me*me;if(ce<=2)return new _e(Be,me);ke=Math.sqrt(ce/2)}else{let Z=!1;he>Number.EPSILON?W>Number.EPSILON&&(Z=!0):he<-Number.EPSILON?W<-Number.EPSILON&&(Z=!0):Math.sign(B)===Math.sign(A)&&(Z=!0),Z?(Be=-B,me=he,ke=Math.sqrt(T)):(Be=he,me=B,ke=Math.sqrt(T/2))}return new _e(Be/ke,me/ke)}let j=[];for(let re=0,ue=P.length,k=ue-1,Be=re+1;re<ue;re++,k++,Be++)k===ue&&(k=0),Be===ue&&(Be=0),j[re]=D(P[re],P[k],P[Be]);let K=[],U,se=j.concat();for(let re=0,ue=I.length;re<ue;re++){let k=I[re];U=[];for(let Be=0,me=k.length,ke=me-1,he=Be+1;Be<me;Be++,ke++,he++)ke===me&&(ke=0),he===me&&(he=0),U[Be]=D(k[Be],k[ke],k[he]);K.push(U),se=se.concat(U)}for(let re=0;re<p;re++){let ue=re/p,k=f*Math.cos(ue*Math.PI/2),Be=g*Math.sin(ue*Math.PI/2)+m;for(let me=0,ke=P.length;me<ke;me++){let he=O(P[me],j[me],Be);fe(he.x,he.y,-k)}for(let me=0,ke=I.length;me<ke;me++){let he=I[me];U=K[me];for(let B=0,W=he.length;B<W;B++){let A=O(he[B],U[B],Be);fe(A.x,A.y,-k)}}}let ge=g+m;for(let re=0;re<$;re++){let ue=d?O(y[re],se[re],ge):y[re];v?(b.copy(R.normals[0]).multiplyScalar(ue.x),S.copy(R.binormals[0]).multiplyScalar(ue.y),E.copy(M[0]).add(b).add(S),fe(E.x,E.y,E.z)):fe(ue.x,ue.y,0)}for(let re=1;re<=h;re++)for(let ue=0;ue<$;ue++){let k=d?O(y[ue],se[ue],ge):y[ue];v?(b.copy(R.normals[re]).multiplyScalar(k.x),S.copy(R.binormals[re]).multiplyScalar(k.y),E.copy(M[re]).add(b).add(S),fe(E.x,E.y,E.z)):fe(k.x,k.y,u/h*re)}for(let re=p-1;re>=0;re--){let ue=re/p,k=f*Math.cos(ue*Math.PI/2),Be=g*Math.sin(ue*Math.PI/2)+m;for(let me=0,ke=P.length;me<ke;me++){let he=O(P[me],j[me],Be);fe(he.x,he.y,u+k)}for(let me=0,ke=I.length;me<ke;me++){let he=I[me];U=K[me];for(let B=0,W=he.length;B<W;B++){let A=O(he[B],U[B],Be);v?fe(A.x,A.y+M[h-1].y,M[h-1].x+k):fe(A.x,A.y,u+k)}}}X(),Y();function X(){let re=s.length/3;if(d){let ue=0,k=$*ue;for(let Be=0;Be<H;Be++){let me=N[Be];le(me[2]+k,me[1]+k,me[0]+k)}ue=h+p*2,k=$*ue;for(let Be=0;Be<H;Be++){let me=N[Be];le(me[0]+k,me[1]+k,me[2]+k)}}else{for(let ue=0;ue<H;ue++){let k=N[ue];le(k[2],k[1],k[0])}for(let ue=0;ue<H;ue++){let k=N[ue];le(k[0]+$*h,k[1]+$*h,k[2]+$*h)}}n.addGroup(re,s.length/3-re,0)}function Y(){let re=s.length/3,ue=0;de(P,ue),ue+=P.length;for(let k=0,Be=I.length;k<Be;k++){let me=I[k];de(me,ue),ue+=me.length}n.addGroup(re,s.length/3-re,1)}function de(re,ue){let k=re.length;for(;--k>=0;){let Be=k,me=k-1;me<0&&(me=re.length-1);for(let ke=0,he=h+p*2;ke<he;ke++){let B=$*ke,W=$*(ke+1),A=ue+Be+B,T=ue+me+B,z=ue+me+W,Z=ue+Be+W;Ae(A,T,z,Z)}}}function fe(re,ue,k){l.push(re),l.push(ue),l.push(k)}function le(re,ue,k){Re(re),Re(ue),Re(k);let Be=s.length/3,me=w.generateTopUV(n,s,Be-3,Be-2,Be-1);Ne(me[0]),Ne(me[1]),Ne(me[2])}function Ae(re,ue,k,Be){Re(re),Re(ue),Re(Be),Re(ue),Re(k),Re(Be);let me=s.length/3,ke=w.generateSideWallUV(n,s,me-6,me-3,me-2,me-1);Ne(ke[0]),Ne(ke[1]),Ne(ke[3]),Ne(ke[1]),Ne(ke[2]),Ne(ke[3])}function Re(re){s.push(l[re*3+0]),s.push(l[re*3+1]),s.push(l[re*3+2])}function Ne(re){r.push(re.x),r.push(re.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Z1(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new mh[s.type]().fromJSON(s)),new i(n,e.options)}},j1={generateTopUV:function(i,e,t,n,s){let r=e[t*3],o=e[t*3+1],a=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new _e(r,o),new _e(a,l),new _e(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],g=e[s*3+2],m=e[r*3],p=e[r*3+1],x=e[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new _e(o,1-l),new _e(c,1-u),new _e(d,1-g),new _e(m,1-x)]:[new _e(a,1-l),new _e(h,1-u),new _e(f,1-g),new _e(p,1-x)]}};function Z1(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Wa=class i extends xh{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var uo=class i extends bt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new F,d=new F,f=[],g=[],m=[],p=[];for(let x=0;x<=n;x++){let w=[],M=x/n,v=0;x===0&&o===0?v=.5/t:x===n&&l===Math.PI&&(v=-.5/t);for(let R=0;R<=t;R++){let S=R/t;u.x=-e*Math.cos(s+S*r)*Math.sin(o+M*a),u.y=e*Math.cos(o+M*a),u.z=e*Math.sin(s+S*r)*Math.sin(o+M*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),p.push(S+v,1-M),w.push(c++)}h.push(w)}for(let x=0;x<n;x++)for(let w=0;w<t;w++){let M=h[x][w+1],v=h[x][w],R=h[x+1][w],S=h[x+1][w+1];(x!==0||o>0)&&f.push(M,v,S),(x!==n-1||l<Math.PI)&&f.push(v,R,S)}this.setIndex(f),this.setAttribute("position",new xt(g,3)),this.setAttribute("normal",new xt(m,3)),this.setAttribute("uv",new xt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Vi=class extends fn{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gh,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},An=class extends Vi{static get type(){return"MeshPhysicalMaterial"}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new _e(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Qt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new He(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new He(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new He(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var ni=class extends fn{static get type(){return"MeshLambertMaterial"}constructor(e){super(),this.isMeshLambertMaterial=!0,this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gh,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function da(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function K1(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function J1(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function bf(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function Jf(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push.apply(t,o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Gi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},_h=class extends Gi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sd,endingEnd:sd}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case rd:r=e,a=2*t-n;break;case od:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case rd:o=e,l=2*n-t;break;case od:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),m=g*g,p=m*g,x=-d*p+2*d*m-d*g,w=(1+d)*p+(-1.5-2*d)*m+(-.5+d)*g+1,M=(-1-f)*p+(1.5+f)*m+.5*g,v=f*p-f*m;for(let R=0;R!==a;++R)r[R]=x*o[h+R]+w*o[c+R]+M*o[l+R]+v*o[u+R];return r}},bh=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},wh=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},kn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=da(t,this.TimeBufferType),this.values=da(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:da(e.times,Array),values:da(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new wh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new bh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _h(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Zs:t=this.InterpolantFactoryMethodDiscrete;break;case Ks:t=this.InterpolantFactoryMethodLinear;break;case Tl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Zs;case this.InterpolantFactoryMethodLinear:return Ks;case this.InterpolantFactoryMethodSmooth:return Tl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&K1(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Tl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let m=t[u+g];if(m!==t[d+g]||m!==t[f+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};kn.prototype.TimeBufferType=Float32Array;kn.prototype.ValueBufferType=Float32Array;kn.prototype.DefaultInterpolation=Ks;var Wi=class extends kn{constructor(e,t,n){super(e,t,n)}};Wi.prototype.ValueTypeName="bool";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Zs;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var qa=class extends kn{};qa.prototype.ValueTypeName="color";var vi=class extends kn{};vi.prototype.ValueTypeName="number";var Mh=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Mn.slerpFlat(r,0,o,c-a,o,c,l);return r}},_i=class extends kn{InterpolantFactoryMethodLinear(e){return new Mh(this.times,this.values,this.getValueSize(),e)}};_i.prototype.ValueTypeName="quaternion";_i.prototype.InterpolantFactoryMethodSmooth=void 0;var qi=class extends kn{constructor(e,t,n){super(e,t,n)}};qi.prototype.ValueTypeName="string";qi.prototype.ValueBufferType=Array;qi.prototype.DefaultInterpolation=Zs;qi.prototype.InterpolantFactoryMethodLinear=void 0;qi.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends kn{};bi.prototype.ValueTypeName="vector";var Xa=class{constructor(e="",t=-1,n=[],s=Qm){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Ln(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(e_(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,o=n.length;r!==o;++r)t.push(kn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=J1(l);l=bf(l,1,h),c=bf(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new vi(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,f,g,m){if(f.length!==0){let p=[],x=[];Jf(f,p,x,g),p.length!==0&&m.push(new u(d,p,x))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},g;for(g=0;g<d.length;g++)if(d[g].morphTargets)for(let m=0;m<d[g].morphTargets.length;m++)f[d[g].morphTargets[m]]=-1;for(let m in f){let p=[],x=[];for(let w=0;w!==d[g].morphTargets.length;++w){let M=d[g];p.push(M.time),x.push(M.morphTarget===m?1:0)}s.push(new vi(".morphTargetInfluence["+m+"]",p,x))}l=f.length*o}else{let f=".bones["+t[u].name+"]";n(bi,f+".position",d,"pos",s),n(_i,f+".quaternion",d,"rot",s),n(bi,f+".scale",d,"scl",s)}}return s.length===0?null:new this(r,l,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Q1(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return vi;case"vector":case"vector2":case"vector3":case"vector4":return bi;case"color":return qa;case"quaternion":return _i;case"bool":case"boolean":return Wi;case"string":return qi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function e_(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Q1(i.type);if(i.times===void 0){let t=[],n=[];Jf(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Bi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Sh=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},t_=new Sh,Xn=class{constructor(e){this.manager=e!==void 0?e:t_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Xn.DEFAULT_MATERIAL_NAME="__DEFAULT";var ui={},Eh=class extends Error{constructor(e,t){super(e),this.response=t}},Yn=class extends Xn{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Bi.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(ui[e]!==void 0){ui[e].push({onLoad:t,onProgress:n,onError:s});return}ui[e]=[],ui[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=ui[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,g=f!==0,m=0,p=new ReadableStream({start(x){w();function w(){u.read().then(({done:M,value:v})=>{if(M)x.close();else{m+=v.byteLength;let R=new ProgressEvent("progress",{lengthComputable:g,loaded:m,total:f});for(let S=0,b=h.length;S<b;S++){let E=h[S];E.onProgress&&E.onProgress(R)}x.enqueue(v),w()}},M=>{x.error(M)})}}});return new Response(p)}else throw new Eh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a===void 0)return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{Bi.add(e,c);let h=ui[e];delete ui[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=ui[e];if(h===void 0)throw this.manager.itemError(e),c;delete ui[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Th=class extends Xn{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Bi.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=Qr("img");function l(){h(),Bi.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var Ya=class extends Xn{constructor(e){super(e)}load(e,t,n,s){let r=new en,o=new Th(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},lr=class extends Rt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},fo=class extends lr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ac=new We,wf=new F,Mf=new F,po=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new _e(512,512),this.map=null,this.mapPass=null,this.matrix=new We,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new to,this._frameExtents=new _e(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;wf.setFromMatrixPosition(e.matrixWorld),t.position.copy(wf),Mf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Mf),t.updateMatrixWorld(),ac.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ac),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ac)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ah=class extends po{constructor(){super(new jt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Js*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},ja=class extends lr{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Ah}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Sf=new We,Hr=new F,lc=new F,Rh=class extends po{constructor(){super(new jt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new _e(4,2),this._viewportCount=6,this._viewports=[new gt(2,1,1,1),new gt(0,1,1,1),new gt(3,1,1,1),new gt(1,1,1,1),new gt(3,0,1,1),new gt(1,0,1,1)],this._cubeDirections=[new F(1,0,0),new F(-1,0,0),new F(0,0,1),new F(0,0,-1),new F(0,1,0),new F(0,-1,0)],this._cubeUps=[new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,0,1),new F(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Hr.setFromMatrixPosition(e.matrixWorld),n.position.copy(Hr),lc.copy(n.position),lc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(lc),n.updateMatrixWorld(),s.makeTranslation(-Hr.x,-Hr.y,-Hr.z),Sf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Sf)}},cr=class extends lr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Rh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Ch=class extends po{constructor(){super(new tr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},us=class extends lr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.shadow=new Ch}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Xi=class{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},Za=class extends bt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var Ka=class extends Xn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Bi.get(e);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{s&&s(c)});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Bi.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Bi.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Bi.add(e,l),r.manager.itemStart(e)}};var Ja=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Ef(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=Ef();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function Ef(){return performance.now()}var jh="\\[\\]\\.:\\/",n_=new RegExp("["+jh+"]","g"),Zh="[^"+jh+"]",i_="[^"+jh.replace("\\.","")+"]",s_=/((?:WC+[\/:])*)/.source.replace("WC",Zh),r_=/(WCOD+)?/.source.replace("WCOD",i_),o_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zh),a_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zh),l_=new RegExp("^"+s_+r_+o_+a_+"$"),c_=["material","materials","bones","map"],Ih=class{constructor(e,t,n){let s=n||Lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Lt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(n_,"")}static parseTrackName(e){let t=l_.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);c_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Lt.Composite=Ih;Lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Lt.prototype.GetterByBindingType=[Lt.prototype._getValue_direct,Lt.prototype._getValue_array,Lt.prototype._getValue_arrayElement,Lt.prototype._getValue_toArray];Lt.prototype.SetterByBindingTypeAndVersioning=[[Lt.prototype._setValue_direct,Lt.prototype._setValue_direct_setNeedsUpdate,Lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_array,Lt.prototype._setValue_array_setNeedsUpdate,Lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_arrayElement,Lt.prototype._setValue_arrayElement_setNeedsUpdate,Lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_fromArray,Lt.prototype._setValue_fromArray_setNeedsUpdate,Lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Hb=new Float32Array(1);var Tf=new We,Qa=class{constructor(e,t,n=0,s=1/0){this.ray=new ls(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new eo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Tf.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Tf),this}intersectObject(e,t=!0,n=[]){return Ph(e,this,n,t),n.sort(Af),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Ph(e[s],this,n,t);return n.sort(Af),n}};function Af(i,e){return i.distance-e.distance}function Ph(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Ph(r[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Lh}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Lh);function ep(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new bt,c=0;for(let h=0;h<i.length;++h){let u=i[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Qf(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let m=0;m<o[h].length;++m)f.push(o[h][m][d]);let g=Qf(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Qf(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Dt(o,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let g=0;g<t;g++){let m=h.getComponent(d,g);a.setComponent(d+u,g,m)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function Kh(i,e){if(e===Bf)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===go||e===nl){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===go)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var dr=class extends Xn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new su(t)}),this.register(function(t){return new ru(t)}),this.register(function(t){return new pu(t)}),this.register(function(t){return new mu(t)}),this.register(function(t){return new gu(t)}),this.register(function(t){return new au(t)}),this.register(function(t){return new lu(t)}),this.register(function(t){return new cu(t)}),this.register(function(t){return new hu(t)}),this.register(function(t){return new iu(t)}),this.register(function(t){return new uu(t)}),this.register(function(t){return new ou(t)}),this.register(function(t){return new fu(t)}),this.register(function(t){return new du(t)}),this.register(function(t){return new tu(t)}),this.register(function(t){return new xu(t)}),this.register(function(t){return new yu(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Xi.extractUrlBase(e);o=Xi.resolveURL(c,this.path)}else o=Xi.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Yn(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===rp){try{o[ft.KHR_BINARY_GLTF]=new vu(e)}catch(u){s&&s(u);return}r=JSON.parse(o[ft.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Tu(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case ft.KHR_MATERIALS_UNLIT:o[u]=new nu;break;case ft.KHR_DRACO_MESH_COMPRESSION:o[u]=new _u(r,this.dracoLoader);break;case ft.KHR_TEXTURE_TRANSFORM:o[u]=new bu;break;case ft.KHR_MESH_QUANTIZATION:o[u]=new wu;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function h_(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var ft={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},tu=class{constructor(e){this.parser=e,this.name=ft.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new He(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],tn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new us(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new cr(h),c.distance=u;break;case"spot":c=new ja(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,wi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},nu=class{constructor(){this.name=ft.KHR_MATERIALS_UNLIT}getMaterialType(){return Bt}extendParams(e,t,n){let s=[];e.color=new He(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],tn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,St))}return Promise.all(s)}},iu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},su=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new _e(a,a)}return Promise.all(r)}},ru=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},ou=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},au=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new He(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],tn)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,St)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},lu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},cu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new He().setRGB(a[0],a[1],a[2],tn),Promise.all(r)}},hu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},uu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new He().setRGB(a[0],a[1],a[2],tn),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,St)),Promise.all(r)}},du=class{constructor(e){this.parser=e,this.name=ft.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},fu=class{constructor(e){this.parser=e,this.name=ft.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:An}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},pu=class{constructor(e){this.parser=e,this.name=ft.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},mu=class{constructor(e){this.parser=e,this.name=ft.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,o.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},gu=class{constructor(e){this.parser=e,this.name=ft.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,o.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},xu=class{constructor(e){this.name=ft.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},yu=class{constructor(e){this.name=ft.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==Fn.TRIANGLES&&c.mode!==Fn.TRIANGLE_STRIP&&c.mode!==Fn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let g of u){let m=new We,p=new F,x=new Mn,w=new F(1,1,1),M=new zi(g.geometry,g.material,d);for(let v=0;v<d;v++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,v),l.ROTATION&&x.fromBufferAttribute(l.ROTATION,v),l.SCALE&&w.fromBufferAttribute(l.SCALE,v),M.setMatrixAt(v,m.compose(p,x,w));for(let v in l)if(v==="_COLOR_0"){let R=l[v];M.instanceColor=new ti(R.array,R.itemSize,R.normalized)}else v!=="TRANSLATION"&&v!=="ROTATION"&&v!=="SCALE"&&g.geometry.setAttribute(v,l[v]);Rt.prototype.copy.call(M,g),this.parser.assignFinalMaterial(M),f.push(M)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},rp="glTF",xo=12,tp={JSON:1313821514,BIN:5130562},vu=class{constructor(e){this.name=ft.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,xo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==rp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-xo,r=new DataView(e,xo),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===tp.JSON){let c=new Uint8Array(e,xo+o,a);this.content=n.decode(c)}else if(l===tp.BIN){let c=xo+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},_u=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ft.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Su[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Su[h]||h.toLowerCase();if(o[h]!==void 0){let d=n.accessors[e.attributes[h]],f=ur[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let g in f.attributes){let m=f.attributes[g],p=l[g];p!==void 0&&(m.normalized=p)}u(f)},a,c,tn,d)})})}},bu=class{constructor(){this.name=ft.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},wu=class{constructor(){this.name=ft.KHR_MESH_QUANTIZATION}},ll=class extends Gi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,g=e*c,m=g-c,p=-2*f+3*d,x=f-d,w=1-p,M=x-d+u;for(let v=0;v!==a;v++){let R=o[m+v+a],S=o[m+v+l]*h,b=o[g+v+a],E=o[g+v]*h;r[v]=w*R+M*S+p*b+x*E}return r}},u_=new Mn,Mu=class extends ll{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return u_.fromArray(r).normalize().toArray(r),r}},Fn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ur={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},np={9728:cn,9729:yn,9984:Nh,9985:Wr,9986:Us,9987:Jn},ip={33071:pi,33648:Kr,10497:os},Jh={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Su={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ji={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},d_={CUBICSPLINE:void 0,LINEAR:Ks,STEP:Zs},Qh={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function f_(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Vi({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ei})),i.DefaultMaterial}function ds(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function wi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function p_(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function m_(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function g_(i){let e,t=i.extensions&&i.extensions[ft.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+eu(t.attributes):e=i.indices+":"+eu(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+eu(i.targets[n]);return e}function eu(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Eu(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function x_(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var y_=new We,Tu=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new h_,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new Ya(this.options.manager):this.textureLoader=new Ka(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Yn(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return ds(r,a,s),wi(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ft.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Xi.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Jh[s.type],a=ur[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new Dt(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=Jh[s.type],c=ur[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,m,p;if(f&&f!==u){let x=Math.floor(d/f),w="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+x+":"+s.count,M=t.cache.get(w);M||(m=new c(a,x*f,s.count*f/h),M=new sr(m,f/h),t.cache.add(w,M)),p=new cs(M,l,d%f/h,g)}else a===null?m=new c(s.count*l):m=new c(a,d,s.count*l),p=new Dt(m,l,g);if(s.sparse!==void 0){let x=Jh.SCALAR,w=ur[s.sparse.indices.componentType],M=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,R=new w(o[1],M,s.sparse.count*x),S=new c(o[2],v,s.sparse.count*l);a!==null&&(p=new Dt(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let b=0,E=R.length;b<E;b++){let _=R[b];if(p.setX(_,S[b*l]),l>=2&&p.setY(_,S[b*l+1]),l>=3&&p.setZ(_,S[b*l+2]),l>=4&&p.setW(_,S[b*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=g}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return h.magFilter=np[d.magFilter]||yn,h.minFilter=np[d.minFilter]||Jn,h.wrapS=ip[d.wrapS]||os,h.wrapT=ip[d.wrapT]||os,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==cn&&h.minFilter!==yn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(d,f){let g=d;t.isImageBitmapLoader===!0&&(g=function(m){let p=new en(m);p.needsUpdate=!0,d(p)}),t.load(Xi.resolveURL(u,r.path),g,void 0,f)})}).then(function(u){return c===!0&&a.revokeObjectURL(l),wi(u,o),u.userData.mimeType=o.mimeType||x_(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[ft.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[ft.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[ft.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new so,fn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new yi,fn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Vi}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[ft.KHR_MATERIALS_UNLIT]){let u=s[ft.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new He(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],tn),a.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,St)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Vt);let h=r.alphaMode||Qh.OPAQUE;if(h===Qh.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Qh.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Bt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new _e(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Bt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Bt){let u=r.emissiveFactor;a.emissive=new He().setRGB(u[0],u[1],u[2],tn)}return r.emissiveTexture!==void 0&&o!==Bt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,St)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),wi(u,r),t.associations.set(u,{materials:e}),r.extensions&&ds(s,u,r),u})}createUniqueName(e){let t=Lt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[ft.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return sp(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=g_(c),u=s[h];if(u)o.push(u.promise);else{let d;c.extensions&&c.extensions[ft.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=sp(new bt,c,t),s[h]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?f_(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,g=h.length;f<g;f++){let m=h[f],p=o[f],x,w=c[f];if(p.mode===Fn.TRIANGLES||p.mode===Fn.TRIANGLE_STRIP||p.mode===Fn.TRIANGLE_FAN||p.mode===void 0)x=r.isSkinnedMesh===!0?new Pa(m,w):new Ge(m,w),x.isSkinnedMesh===!0&&x.normalizeSkinWeights(),p.mode===Fn.TRIANGLE_STRIP?x.geometry=Kh(x.geometry,nl):p.mode===Fn.TRIANGLE_FAN&&(x.geometry=Kh(x.geometry,go));else if(p.mode===Fn.LINES)x=new Hi(m,w);else if(p.mode===Fn.LINE_STRIP)x=new or(m,w);else if(p.mode===Fn.LINE_LOOP)x=new Fa(m,w);else if(p.mode===Fn.POINTS)x=new Na(m,w);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(x.geometry.morphAttributes).length>0&&m_(x,r),x.name=t.createUniqueName(r.name||"mesh_"+e),wi(x,r),p.extensions&&ds(s,x,p),t.assignFinalMaterial(x),u.push(x)}for(let f=0,g=u.length;f<g;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&ds(s,u[0],r),u[0];let d=new Nt;r.extensions&&ds(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,g=u.length;f<g;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new jt(sl.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new tr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),wi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let d=new We;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new La(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],g=s.samplers[f.sampler],m=f.target,p=m.node,x=s.parameters!==void 0?s.parameters[g.input]:g.input,w=s.parameters!==void 0?s.parameters[g.output]:g.output;m.node!==void 0&&(o.push(this.getDependency("node",p)),a.push(this.getDependency("accessor",x)),l.push(this.getDependency("accessor",w)),c.push(g),h.push(m))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],g=u[2],m=u[3],p=u[4],x=[];for(let w=0,M=d.length;w<M;w++){let v=d[w],R=f[w],S=g[w],b=m[w],E=p[w];if(v===void 0)continue;v.updateMatrix&&v.updateMatrix();let _=n._createAnimationTracks(v,R,S,b,E);if(_)for(let y=0;y<_.length;y++)x.push(_[y])}return new Xa(r,void 0,x)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,y_)});for(let f=0,g=u.length;f<g;f++)h.add(u[f]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new io:c.length>1?h=new Nt:c.length===1?h=c[0]:h=new Rt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),wi(h,r),r.extensions&&ds(n,h,r),r.matrix!==void 0){let u=new We;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Nt;n.name&&(r.name=s.createUniqueName(n.name)),wi(r,n),n.extensions&&ds(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++)r.add(l[h]);let c=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof fn||d instanceof en)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];ji[r.path]===ji.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(ji[r.path]){case ji.weights:c=vi;break;case ji.rotation:c=_i;break;case ji.position:case ji.scale:c=bi;break;default:switch(n.itemSize){case 1:c=vi;break;case 2:case 3:default:c=bi;break}break}let h=s.interpolation!==void 0?d_[s.interpolation]:Ks,u=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){let g=new c(l[d]+"."+ji[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Eu(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof _i?Mu:ll;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function v_(i,e,t){let n=e.attributes,s=new Gt;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),a.normalized){let h=Eu(ur[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new F,l=new F;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,g=d.max;if(f!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),d.normalized){let m=Eu(ur[d.componentType]);l.multiplyScalar(m)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Sn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function sp(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=Su[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return ut.workingColorSpace!==tn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ut.workingColorSpace}" not supported.`),wi(i,e),v_(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?p_(i,e.targets,t):i})}var Au=new WeakMap,fr=class extends Xn{constructor(e){super(e),this.decoderPath="",this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL="",this.defaultAttributeIDs={position:"POSITION",normal:"NORMAL",color:"COLOR",uv:"TEX_COORD"},this.defaultAttributeTypes={position:"Float32Array",normal:"Float32Array",color:"Float32Array",uv:"Float32Array"}}setDecoderPath(e){return this.decoderPath=e,this}setDecoderConfig(e){return this.decoderConfig=e,this}setWorkerLimit(e){return this.workerLimit=e,this}load(e,t,n,s){let r=new Yn(this.manager);r.setPath(this.path),r.setResponseType("arraybuffer"),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials),r.load(e,o=>{this.parse(o,t,s)},n,s)}parse(e,t,n=()=>{}){this.decodeDracoFile(e,t,null,null,St,n).catch(n)}decodeDracoFile(e,t,n,s,r=tn,o=()=>{}){let a={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:s||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:r};return this.decodeGeometry(e,a).then(t).catch(o)}decodeGeometry(e,t){let n=JSON.stringify(t);if(Au.has(e)){let l=Au.get(e);if(l.key===n)return l.promise;if(e.byteLength===0)throw new Error("THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.")}let s,r=this.workerNextTaskID++,o=e.byteLength,a=this._getWorker(r,o).then(l=>(s=l,new Promise((c,h)=>{s._callbacks[r]={resolve:c,reject:h},s.postMessage({type:"decode",id:r,taskConfig:t,buffer:e},[e])}))).then(l=>this._createGeometry(l.geometry));return a.catch(()=>!0).then(()=>{s&&r&&this._releaseTask(s,r)}),Au.set(e,{key:n,promise:a}),a}_createGeometry(e){let t=new bt;e.index&&t.setIndex(new Dt(e.index.array,1));for(let n=0;n<e.attributes.length;n++){let s=e.attributes[n],r=s.name,o=s.array,a=s.itemSize,l=new Dt(o,a);r==="color"&&(this._assignVertexColorSpace(l,s.vertexColorSpace),l.normalized=!(o instanceof Float32Array)),t.setAttribute(r,l)}return t}_assignVertexColorSpace(e,t){if(t!==St)return;let n=new He;for(let s=0,r=e.count;s<r;s++)n.fromBufferAttribute(e,s),ut.toWorkingColorSpace(n,St),e.setXYZ(s,n.r,n.g,n.b)}_loadLibrary(e,t){let n=new Yn(this.manager);return n.setPath(this.decoderPath),n.setResponseType(t),n.setWithCredentials(this.withCredentials),new Promise((s,r)=>{n.load(e,s,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let e=typeof WebAssembly!="object"||this.decoderConfig.type==="js",t=[];return e?t.push(this._loadLibrary("draco_decoder.js","text")):(t.push(this._loadLibrary("draco_wasm_wrapper.js","text")),t.push(this._loadLibrary("draco_decoder.wasm","arraybuffer"))),this.decoderPending=Promise.all(t).then(n=>{let s=n[0];e||(this.decoderConfig.wasmBinary=n[1]);let r=__.toString(),o=["/* draco decoder */",s,"","/* worker */",r.substring(r.indexOf("{")+1,r.lastIndexOf("}"))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([o]))}),this.decoderPending}_getWorker(e,t){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let s=new Worker(this.workerSourceURL);s._callbacks={},s._taskCosts={},s._taskLoad=0,s.postMessage({type:"init",decoderConfig:this.decoderConfig}),s.onmessage=function(r){let o=r.data;switch(o.type){case"decode":s._callbacks[o.id].resolve(o);break;case"error":s._callbacks[o.id].reject(o);break;default:console.error('THREE.DRACOLoader: Unexpected message, "'+o.type+'"')}},this.workerPool.push(s)}else this.workerPool.sort(function(s,r){return s._taskLoad>r._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[e]=t,n._taskLoad+=t,n})}_releaseTask(e,t){e._taskLoad-=e._taskCosts[t],delete e._callbacks[t],delete e._taskCosts[t]}debug(){console.log("Task load: ",this.workerPool.map(e=>e._taskLoad))}dispose(){for(let e=0;e<this.workerPool.length;++e)this.workerPool[e].terminate();return this.workerPool.length=0,this.workerSourceURL!==""&&URL.revokeObjectURL(this.workerSourceURL),this}};function __(){let i,e;onmessage=function(o){let a=o.data;switch(a.type){case"init":i=a.decoderConfig,e=new Promise(function(h){i.onModuleLoaded=function(u){h({draco:u})},DracoDecoderModule(i)});break;case"decode":let l=a.buffer,c=a.taskConfig;e.then(h=>{let u=h.draco,d=new u.Decoder;try{let f=t(u,d,new Int8Array(l),c),g=f.attributes.map(m=>m.array.buffer);f.index&&g.push(f.index.array.buffer),self.postMessage({type:"decode",id:a.id,geometry:f},g)}catch(f){console.error(f),self.postMessage({type:"error",id:a.id,error:f.message})}finally{u.destroy(d)}});break}};function t(o,a,l,c){let h=c.attributeIDs,u=c.attributeTypes,d,f,g=a.GetEncodedGeometryType(l);if(g===o.TRIANGULAR_MESH)d=new o.Mesh,f=a.DecodeArrayToMesh(l,l.byteLength,d);else if(g===o.POINT_CLOUD)d=new o.PointCloud,f=a.DecodeArrayToPointCloud(l,l.byteLength,d);else throw new Error("THREE.DRACOLoader: Unexpected geometry type.");if(!f.ok()||d.ptr===0)throw new Error("THREE.DRACOLoader: Decoding failed: "+f.error_msg());let m={index:null,attributes:[]};for(let p in h){let x=self[u[p]],w,M;if(c.useUniqueIDs)M=h[p],w=a.GetAttributeByUniqueId(d,M);else{if(M=a.GetAttributeId(d,o[h[p]]),M===-1)continue;w=a.GetAttribute(d,M)}let v=s(o,a,d,p,x,w);p==="color"&&(v.vertexColorSpace=c.vertexColorSpace),m.attributes.push(v)}return g===o.TRIANGULAR_MESH&&(m.index=n(o,a,d)),o.destroy(d),m}function n(o,a,l){let h=l.num_faces()*3,u=h*4,d=o._malloc(u);a.GetTrianglesUInt32Array(l,u,d);let f=new Uint32Array(o.HEAPF32.buffer,d,h).slice();return o._free(d),{array:f,itemSize:1}}function s(o,a,l,c,h,u){let d=u.num_components(),g=l.num_points()*d,m=g*h.BYTES_PER_ELEMENT,p=r(o,h),x=o._malloc(m);a.GetAttributeDataArrayForAllPoints(l,u,p,m,x);let w=new h(o.HEAPF32.buffer,x,g).slice();return o._free(x),{name:c,array:w,itemSize:d}}function r(o,a){switch(a){case Float32Array:return o.DT_FLOAT32;case Int8Array:return o.DT_INT8;case Int16Array:return o.DT_INT16;case Int32Array:return o.DT_INT32;case Uint8Array:return o.DT_UINT8;case Uint16Array:return o.DT_UINT16;case Uint32Array:return o.DT_UINT32}}}var b_=new F(0,0,0),ap=new We().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1),w_=ap.clone().transpose();var M_={door_L:.85,door_R:.85,window_L:1.1,window_R:1.1,baggage_door:.85,oil_door:1.4,cowl_lift:.42,glovebox:1.4,fuel_cap_L:1.1,fuel_cap_R:1.1,dipstick:.9,sun_visor_L:1.4,sun_visor_R:1.4,vent_L:2,vent_R:2,seatback_pilot:.9,seatback_copilot:.9,seat_pilot:.45,seat_copilot:.45,parking_brake:3,fuel_shutoff:3,master:9,avionics:9,fuel_pump:9,beacon:9,landing_light:9,taxi_light:9,nav_lights:9,strobe:9,pitot_heat:9,yoke_pitch:3.5,yoke_roll:3.5,rudder:3.5,trim:2.5,throttle:2.5,mixture:2.5,flaps:4.5,airspeed:70,altitude:2500,vspeed:2500,heading:120,bank:40,pitch:20,turn_rate:2,slip:2,cdi1:2,gs1:2,cdi2:2,obs1:120,obs2:120,fuel_L:20,fuel_R:20},S_=new Set(["ignition","fuel_selector"]),cl={Beacon_Light:"#FF2414",Strobe_Light_L:"#FFFFFF",Strobe_Light_R:"#FFFFFF",Nav_Light_L:"#FF2414",Nav_Light_R:"#2CFF5A",Tail_Position_Light:"#FFFFFF",Landing_Light_Lens:"#FFF3DC"},op=["NavCom_1_Screen","NavCom_2_Screen","GPS_Receiver_Screen","Transponder_Screen"];function E_(i){let e=document.createElement("canvas");e.width=e.height=64;let t=e.getContext("2d"),n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.18,i),n.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=n,t.fillRect(0,0,64,64);let s=new ar(e);s.colorSpace=St;let r=new Ia(new no({map:s,blending:ya,depthWrite:!1,transparent:!0,opacity:0,fog:!0}));return r.renderOrder=5,r}async function lp({base:i="models/",keep:e=[]}={}){let t=new fr().setDecoderPath(i+"draco/"),n=new dr().setDRACOLoader(t),[s,r]=await Promise.all([n.loadAsync(i+"c172s.glb"),fetch(i+"c172s-rig.json").then(B=>{if(!B.ok)throw new Error("rig "+B.status);return B.json()})]);t.dispose();let o=s.scene,a=B=>o.getObjectByName(B);o.updateMatrixWorld(!0);for(let B of["Control_Wheel_L","Control_Wheel_R"]){let W=a(B),A=W?.isMesh&&W.geometry.attributes.position;if(!A)continue;let T=W.getWorldPosition(new F),z=new F,Z=0;for(let te=0;te<A.count;te++)z.fromBufferAttribute(A,te),z.length()>.6&&(z.add(T),A.setXYZ(te,z.x,z.y,z.z),Z++);Z&&(A.needsUpdate=!0,W.geometry.computeBoundingBox(),W.geometry.computeBoundingSphere())}let l={},c={},h={};for(let B of r.props)l[B.name]=c[B.name]=B.default,h[B.name]=B;let u=[],d=new Set;for(let B of r.driven){let W=a(B.name);if(!W){console.warn("Aviationary model: missing part",B.name);continue}u.push({node:W,rest:W.matrix.clone(),pi:new We().set(...B.pi),loc:B.loc,rot:B.rot,scale:B.scale,fns:B.drivers.map(A=>({path:A.path,i:A.i,f:new Function("p","return "+A.js)}))})}let f=new We,g=new We,m=new We,p=new We,x=new En,w=[0,0,0],M=[0,0,0];function v(){for(let B of u){w[0]=B.loc[0],w[1]=B.loc[1],w[2]=B.loc[2],M[0]=B.rot[0],M[1]=B.rot[1],M[2]=B.rot[2];for(let W of B.fns)(W.path==="location"?w:M)[W.i]=W.f(l);f.makeTranslation(w[0],w[1],w[2]),g.makeRotationFromEuler(x.set(M[0],M[1],M[2],"ZYX")),m.makeScale(B.scale[0],B.scale[1],B.scale[2]),p.copy(ap).multiply(B.pi).multiply(f).multiply(g).multiply(m).multiply(w_),p.decompose(B.node.position,B.node.quaternion,B.node.scale)}}v();let R=0;for(let B of u){B.node.updateMatrix();for(let W=0;W<16;W++)R=Math.max(R,Math.abs(B.node.matrix.elements[W]-B.rest.elements[W]))}let S={},b=[];o.traverse(B=>{if(!B.isMesh)return;B.castShadow=!0,B.receiveShadow=!0;let W=A=>(A.userData.fixed||(A.userData.fixed=!0,/Glass|^Light_/.test(A.name)?(A.transparent=!0,A.depthWrite=!1,B.castShadow=!1,A.name==="Glass"&&(A.side=Vt,A.envMapIntensity=1.4)):A.name==="Skin_Decals"?(A.transparent=!0,A.depthWrite=!1,A.polygonOffset=!0,A.polygonOffsetFactor=-2,A.polygonOffsetUnits=-4,A.map&&(A.map.anisotropy=8),B.castShadow=!1):A.name==="Livery_Magenta"?A.color.set("#ff5a14"):/^TX_/.test(A.name)&&!/^TX_scr/.test(A.name)&&(A.transparent=!1,A.alphaTest=.5)),A);B.material=Array.isArray(B.material)?B.material.map(W):W(B.material)});let E=(B,W)=>{for(let A=B;A;A=A.parent)if(W.includes(A.name))return A.name;return null};o.traverse(B=>{if(B.isMesh){if(E(B,Object.keys(cl))&&/^Light_/.test(B.material.name)){let W=E(B,Object.keys(cl));B.material=B.material.clone(),B.material.emissive=new He(cl[W]),B.material.emissiveIntensity=0,(S[W]||(S[W]=[])).push(B.material)}E(B,op)&&(B.material=B.material.clone(),b.push({m:B.material,base:B.material.emissiveIntensity||1})),(/^Livery_/.test(B.name)||/^Livery_/.test(B.parent?.name||""))&&(B.material=B.material.clone(),Object.assign(B.material,{polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))}});let _=new Nt;_.name="Aviationary_C172S",_.position.copy(b_),_.rotation.y=Math.PI/2,_.add(o),_.updateMatrixWorld(!0);for(let B of u)B.node.traverse(W=>d.add(W));let y=e.filter(B=>B instanceof RegExp),I=e.filter(B=>typeof B=="string");for(let B of[...Object.keys(cl),...op,...I])a(B)?.traverse(W=>d.add(W));y.length&&o.traverse(B=>{B.name&&y.some(W=>W.test(B.name))&&B.traverse(W=>d.add(W))});let L=new Map,N=[],P=new We().copy(o.matrixWorld).invert(),O=B=>B.parent&&B.parent.type==="Group"&&B.parent!==o?B.parent.name:B.name;o.traverse(B=>{B.isMesh&&(B.userData.part=O(B))}),o.traverse(B=>{if(!B.isMesh||d.has(B)||Array.isArray(B.material))return;let W=B.geometry,A=B.material.uuid+"|"+Object.keys(W.attributes).sort().join(",")+"|"+!!W.index,T=W.clone().applyMatrix4(p.multiplyMatrices(P,B.matrixWorld));for(let z of Object.keys(T.morphAttributes))delete T.morphAttributes[z];L.has(A)||L.set(A,{m:B.material,geos:[],names:[]}),L.get(A).geos.push(T),L.get(A).names.push(B.userData.part),N.push(B)});for(let B of N){if(B.children.length){let W=new Rt;for(W.name=B.name,W.position.copy(B.position),W.quaternion.copy(B.quaternion),W.scale.copy(B.scale),B.parent.add(W);B.children.length;)W.add(B.children[0])}B.parent.remove(B),B.geometry.dispose()}let $=new Nt;$.name="static",o.add($);for(let{m:B,geos:W,names:A}of L.values()){let T=[],z=0;for(let J=0;J<W.length;J++){let be=(W[J].index?W[J].index.count:W[J].attributes.position.count)/3;T.push({start:z,count:be,name:A[J]}),z+=be}let Z=W.length>1?ep(W,!1):W[0];if(!Z)continue;Z.computeBoundingSphere();let te=new Ge(Z,B);te.castShadow=!B.transparent,te.receiveShadow=!0,te.userData.parts=T,$.add(te)}o.traverse(B=>{B.isMesh&&!Array.isArray(B.material)&&/^TX_/.test(B.material.name)&&!/^TX_scr/.test(B.material.name)&&(B.renderOrder=1)});let H=new Bt({colorWrite:!1,depthWrite:!1}),D=null,j=B=>{for(let W=B;W&&W!==_;W=W.parent)if(!W.visible)return!1;return!0};function K(B,W=14){for(let A of B.intersectObject(_,!0)){if(A.distance>W)break;let T=A.object,z=T.material;if(!T.isMesh||!z||z.transparent||z.visible===!1||z===H||!j(T))continue;if(!T.userData.parts)return{name:T.userData.part,obj:T,distance:A.distance};let Z=T.userData.parts,te=0,J=Z.length-1;for(;te<J;){let ve=te+J+1>>1;Z[ve].start<=A.faceIndex?te=ve:J=ve-1}let be=Z[te];if(!D||D.src!==T||D.pt!==be){D&&(D.mesh.parent.remove(D.mesh),D.mesh.geometry.dispose());let ve=new bt;ve.setIndex(T.geometry.index);for(let nt in T.geometry.attributes)ve.setAttribute(nt,T.geometry.attributes[nt]);ve.setDrawRange(be.start*3,be.count*3),ve.boundingSphere=T.geometry.boundingSphere;let Pe=new Ge(ve,H);Pe.raycast=()=>{},T.parent.add(Pe),D={src:T,pt:be,mesh:Pe}}return{name:be.name,obj:D.mesh,distance:A.distance}}return null}let U=new Bt({visible:!1});function se(B,W=.03){B.updateWorldMatrix(!0,!0);let A=new Gt().setFromObject(B);if(A.isEmpty())return;A.expandByScalar(W);let T=new Ge(new Ut(A.max.x-A.min.x,A.max.y-A.min.y,A.max.z-A.min.z),U);A.getCenter(T.position),T.layers.set(1),T.userData.proxy=!0,T.updateMatrixWorld(!0),B.attach(T)}let ge={},X=(B,W,A,T,z=0)=>{let Z=a(W);if(!Z)return;let te=E_(A),J=new Gt().setFromObject(Z).getCenter(new F);J.x+=z,te.position.copy(_.worldToLocal(J)),te.scale.setScalar(T),_.add(te),te.userData.node=Z,te.userData.offset=te.position.clone().sub(_.worldToLocal(Z.getWorldPosition(new F))),ge[B]=te};X("beacon","Beacon_Light","rgba(255,40,20,.7)",.9),X("strobeL","Strobe_Light_L","rgba(255,255,255,.8)",1.1),X("strobeR","Strobe_Light_R","rgba(255,255,255,.8)",1.1),X("navL","Nav_Light_L","rgba(255,40,20,.6)",.5),X("navR","Nav_Light_R","rgba(40,255,90,.6)",.5),X("tail","Tail_Position_Light","rgba(255,255,255,.6)",.45),X("landing","Landing_Light_Lens","rgba(255,240,215,.75)",1,.05),X("taxi","Landing_Light_Lens","rgba(255,240,215,.75)",.8,-.05);let Y={running:!1,crank:0,starter:0};function de(){let B=Math.round(l.fuel_selector);return B===3||c.fuel_shutoff>.5?!1:B===1?l.fuel_L>.2:B===2?l.fuel_R>.2:l.fuel_L+l.fuel_R>.2}function fe(B){let W=Math.round(c.ignition),A=W>=1,T=W===4&&c.master>.5;T?(Y.starter+=B,!Y.running&&de()&&l.mixture>.15&&Y.starter>1.1&&(Y.running=!0),(Y.running||Y.starter>4)&&(c.ignition=l.ignition=3,Y.starter=0)):Y.starter=0,Y.running&&(!A||!de()||l.mixture<.08)&&(Y.running=!1);let z=0;if(Y.running?(z=1e3+l.throttle*1350,l.mixture<.35&&(z*=Math.max(.55,l.mixture/.35)),(W===1||W===2)&&(z-=75)):T&&(z=260),l.rpm+=(z-l.rpm)*Math.min(1,B/(z>l.rpm?.9:1.6)),l.rpm<1&&(l.rpm=0),l.prop_angle=(l.prop_angle+l.rpm*6*B)%360,Y.running){let Z=(l.throttle*9+2)/3600*B,te=Math.round(l.fuel_selector);te===1?l.fuel_L=c.fuel_L=Math.max(0,l.fuel_L-Z):te===2?l.fuel_R=c.fuel_R=Math.max(0,l.fuel_R-Z):(l.fuel_L=c.fuel_L=Math.max(0,l.fuel_L-Z/2),l.fuel_R=c.fuel_R=Math.max(0,l.fuel_R-Z/2))}}let le=!0;function Ae(B,W){for(let ce in c){if(ce==="rpm"||ce==="prop_angle")continue;let Ee=c[ce]-l[ce];if(Ee===0)continue;if(S_.has(ce)){l[ce]=c[ce],le=!0;continue}let Je=(M_[ce]??2)*B,Ze=Ee*Math.min(1,B*7);Math.abs(Ze)>Je&&(Ze=Math.sign(Ee)*Je),l[ce]=Math.abs(Ee)<1e-4*Math.max(1,(h[ce]?.max??1)-(h[ce]?.min??0))?c[ce]:l[ce]+Ze,le=!0}let A=l.rpm;Y.ext?Y.ext(B):fe(B),(l.rpm!==A||l.rpm>0)&&(le=!0),le&&(v(),le=!1);let T=c.master>.5,z=ce=>T&&c[ce]>.5,Z=z("beacon")?Math.max(0,Math.sin(W*5.7))**6:0,te=W*1.1%1,J=z("strobe")&&(te<.04||te>.12&&te<.16)?1:0,be=z("nav_lights")?1:0,ve={Beacon_Light:Z*6,Strobe_Light_L:J*9,Strobe_Light_R:J*9,Nav_Light_L:be*3,Nav_Light_R:be*3,Tail_Position_Light:be*3,Landing_Light_Lens:z("landing_light")||z("taxi_light")?4:0};for(let ce in S)for(let Ee of S[ce])Ee.emissiveIntensity=ve[ce];let Pe={beacon:Z,strobeL:J,strobeR:J,navL:be*.8,navR:be*.8,tail:be*.7,landing:z("landing_light")?1:0,taxi:z("taxi_light")?1:0};for(let ce in ge){let Ee=ge[ce];Ee.material.opacity+=(Pe[ce]-Ee.material.opacity)*Math.min(1,B*30),Ee.visible=Ee.material.opacity>.01,Ee.visible&&Ee.position.copy(_.worldToLocal(Ee.userData.node.getWorldPosition(new F))).add(Ee.userData.offset)}let nt=T&&c.avionics>.5;for(let ce of b)ce.m.emissiveIntensity=nt?ce.base:.04}let Re=(B,W)=>{let A=h[B];A&&(c[B]=Math.min(A.max,Math.max(A.min,W)),B==="ignition"&&c[B]===4&&(Y.starter=0))},Ne=new F;function re(B){let W=[];for(let A of $.children)for(let T of A.userData.parts||[])T.name===B&&W.push({mesh:A,pt:T});return W}function ue(B){let W=new Gt;_.updateMatrixWorld(!0);for(let A of[].concat(B)){for(let{mesh:z,pt:Z}of re(A)){let te=z.geometry.attributes.position,J=z.geometry.index;for(let be=Z.start*3;be<(Z.start+Z.count)*3;be++)W.expandByPoint(Ne.fromBufferAttribute(te,J?J.getX(be):be).applyMatrix4(z.matrixWorld))}let T=a(A);T&&T.traverse(z=>{z.isMesh&&z.material!==U&&!z.userData.proxy&&W.union(new Gt().setFromObject(z,!0))})}return W}function k(B){let W=[];for(let A of[].concat(B)){for(let{mesh:z,pt:Z}of re(A)){let te=new bt;te.setIndex(z.geometry.index);for(let be in z.geometry.attributes)te.setAttribute(be,z.geometry.attributes[be]);te.setDrawRange(Z.start*3,Z.count*3),te.boundingSphere=z.geometry.boundingSphere;let J=new Ge(te,H);J.raycast=()=>{},J.userData.shapeOf=A,z.parent.add(J),W.push(J)}let T=a(A);T&&T.getObjectsByProperty("isMesh",!0).some(z=>!z.userData.proxy)&&W.push(T)}return W}let Be=B=>{for(let W of B)W.userData.shapeOf&&(W.parent.remove(W),W.geometry.dispose())},me=()=>{let B=new Set;for(let W of $.children)for(let A of W.userData.parts||[])B.add(A.name);return o.traverse(W=>{W.isMesh&&B.add(W.userData.part)}),B};function ke(B,W){let A=u.find(T=>T.node.name===B);return A?(A.fns=W.map(T=>({path:T.path||"rotation_euler",i:T.i,f:T.f})),le=!0,!0):!1}return{override:ke,driverOf:B=>u.find(W=>W.node.name===B)?.fns.map(W=>({path:W.path,i:W.i,f:W.f}))||null,group:_,root:o,byName:a,P:l,T:c,meta:h,set:Re,step:Ae,eng:Y,rigError:R,partCount:u.length,merged:$,partAt:K,addProxy:se,partBox:ue,partShapes:k,dropShapes:Be,allParts:me,wake:()=>{le=!0}}}var yo=new He("#C7D6E2"),cp=new He("#2C65B4"),hp=new He("#7FA9D8"),up=new F(.42,.72,-.55).normalize();var fp=20*Math.PI/180,tw=Math.cos(fp),nw=Math.sin(fp);var pr=1664525,dp=1013904223;function T_(i,e){return i=Math.imul(i,pr)+dp>>>0,e=Math.imul(e,pr)+dp>>>0,i=i+Math.imul(e,pr)>>>0,e=e+Math.imul(i,pr)>>>0,i=(i^i>>>16)>>>0,e=(e^e>>>16)>>>0,i=i+Math.imul(e,pr)>>>0,e=e+Math.imul(i,pr)>>>0,i=(i^i>>>16)>>>0,e=(e^e>>>16)>>>0,(i^e)>>>0}var fs=(i,e,t)=>(T_(i+1e5+t*7919>>>0,e+1e5+t*104729>>>0)>>>8)/16777216,pp=`
  uint hu(uvec2 v){ v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
    v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v.x ^ v.y; }
  float hi(ivec2 c, int salt){ return float(hu(uvec2(c + ivec2(100000 + salt * 7919, 100000 + salt * 104729))) >> 8u) / 16777216.0; }
`;function vo(i){let e=i|0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var mr=(i,e,t)=>Math.max(e,Math.min(t,i)),mp=(i,e,t)=>i+(e-i)*t,sw=Math.PI/180;var dl=48e3,A_=dl/2,Mi=2*Math.PI/dl,ii=up.clone(),Ru=[-ii.x/ii.y,-ii.z/ii.y],Zi={half:1350,hw:22.5,name:["18","36"]};var Ht=i=>Number.isInteger(i)?i.toFixed(1):String(+i.toFixed(4)),Nn=(i,e)=>`vec2(${Ht(i)}, ${Ht(e)})`,_o=new F(0,1,0),R_=i=>2500+420*Math.sin(Mi*5*i+.8)+160*Math.sin(Mi*13*i+2.1)+70*Math.sin(Mi*29*i+4),C_=i=>-1700+260*Math.sin(Mi*3*i+.6)+120*Math.sin(Mi*7*i+2),I_=i=>2650+300*Math.sin(Mi*4*i+1)+100*Math.sin(Mi*10*i+.3);var P_=i=>4350+280*Math.sin(Mi*5*i+3)+110*Math.sin(Mi*12*i+.5),yp=[-3400,R_(-3400)],Cu=2650,Iu=4350;for(let i=0;i<30;i++)Cu=I_(Iu),Iu=P_(Cu);var L_=[Cu,Iu],vp=-185,D_=C_(vp),_p=[{x:-455,z:-326,hx:20,hz:17,h:9.5,kind:"hangar",roof:[.62,.65,.68]},{x:-398,z:-322,hx:15,hz:13,h:7.5,kind:"hangar",roof:[.55,.6,.66]},{x:-356,z:-322,hx:15,hz:13,h:7.5,kind:"hangar",roof:[.66,.66,.64]},{x:-262,z:-324,hx:30,hz:10,h:6.5,kind:"terminal",roof:[.5,.5,.5]},{x:-212,z:-340,hx:4,hz:4,h:21,kind:"tower",roof:[.74,.75,.76]},{x:-120,z:-318,hx:46,hz:7,h:4.6,kind:"tee",roof:[.68,.69,.7]},{x:-120,z:-346,hx:46,hz:7,h:4.6,kind:"tee",roof:[.68,.69,.7]},{x:60,z:-330,hx:27,hz:23,h:11.5,kind:"hangar",roof:[.58,.62,.66]},{x:150,z:-322,hx:15,hz:13,h:7.5,kind:"hangar",roof:[.64,.6,.55]}],Pu=[[216,-326],[233,-326]],Lu=[-60,-72],hl=[-1320,-450,380,1320],Du=[[-1900,1900,235,335,.5],[-760,520,-570,-440,.45],[1520,1980,-330,-160,.4],[-2e3,-1560,140,330,.4]],jn=16;function k_(i,e){let t=i*jn-4096,n=e*jn-4096,s=0;for(let[r,o,a,l,c]of Du)t>=r&&t<o&&n>=a&&n<l&&(s=c);return!s||fs(Math.floor(i/6),Math.floor(e/6),102)<.28||fs(i,e,101)>s?null:{x:t+(.5+(fs(i,e,103)-.5)*.7)*jn,z:n+(.5+(fs(i,e,104)-.5)*.7)*jn,r:3+2.4*fs(i,e,105),h:7+6*fs(i,e,106)}}var bp=`
  const float L = ${Ht(dl)}; const float HALF = ${Ht(A_)}; const float K = ${(2*Math.PI/dl).toExponential(8)};
  ${pp}
  float sat(float x){ return clamp(x, 0.0, 1.0); }
  float wrapd(float d){ return mod(d + HALF, L) - HALF; }
  vec2 wrap2(vec2 p){ return mod(p + HALF, L) - HALF; }
  float riverZ(float x){ return 2500.0 + 420.0 * sin(K * 5.0 * x + 0.8) + 160.0 * sin(K * 13.0 * x + 2.1) + 70.0 * sin(K * 29.0 * x + 4.0); }
  float footMask(vec2 p){ float c = cos(K * (p.y - 15000.0)); return c > 0.0 ? c * c * c : 0.0; }
  // height of the land above the airport, metres: gentle rolls, a flatter river valley, foothills in the west,
  // level ground around the airport and at the lake
  float terrainH(vec2 p){
    float roll = 22.0 * sin(K * (7.0 * p.x + 3.0 * p.y) + 1.3) + 16.0 * sin(K * (4.0 * p.x - 9.0 * p.y) + 4.1) + 12.0 * sin(K * (13.0 * p.x + 6.0 * p.y) + 0.4) + 9.0 * sin(K * (-11.0 * p.x + 14.0 * p.y) + 2.2);
    float dr = abs(wrapd(p.y - riverZ(p.x)));
    roll *= 1.0 - 0.75 * exp(-dr * dr / 1210000.0);
    float foot = footMask(p) * (300.0 + 130.0 * sin(K * 5.0 * p.x + 1.0) + 80.0 * sin(K * (11.0 * p.x + 4.0 * p.y) + 2.0) + 45.0 * sin(K * (23.0 * p.x - 9.0 * p.y) + 0.7));
    float h = roll + foot;
    vec2 q = wrap2(p);
    float da = length(vec2(max(abs(q.x) - 1500.0, 0.0), max(abs(q.y + 150.0) - 300.0, 0.0)));
    h *= smoothstep(700.0, 3600.0, da);
    float dl = length((q - ${Nn(...yp)}) / vec2(1.0, 0.62));
    return mix(-4.0, h, smoothstep(650.0, 1500.0, dl));
  }
`,F_=`
  uniform vec2 uSnap;
  varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vFogDepth;
  ${bp}
  void main(){
    vec2 w = position.xz + uSnap;
    float fade = 1.0 - smoothstep(24000.0, 29800.0, max(abs(position.x), abs(position.z)));     // level where the land meets its outer skirt
    float h = terrainH(w) * fade, e = 60.0;
    float hx = terrainH(w + vec2(e, 0.0)) * fade, hz = terrainH(w + vec2(0.0, e)) * fade;
    vN = normalize(vec3(h - hx, e, h - hz));
    vW = vec3(w.x, h, w.y);
    vec4 sp = modelMatrix * vec4(position.x, h, position.z, 1.0); vS = sp.xyz;
    vec4 mv = viewMatrix * sp; vFogDepth = -mv.z; gl_Position = projectionMatrix * mv;
  }
`,gp=i=>_p.map(i).join(`
          `),N_=`
  uniform vec3 uSunW; uniform vec3 uCamW; uniform float uTime;
  uniform vec4 uSh[16];
  uniform sampler2D uShMap; uniform mat4 uShMat; uniform vec2 uShOn;      // the airplane's shadow: strength, blur (texels)
  uniform vec4 uJet;                                                    // a second airplane's shadow: world x, z, height, strength
  uniform vec3 fogColor; uniform float fogDensity;
  varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vFogDepth;
  ${bp}
  const vec2 SH = ${Nn(...Ru)};
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
  // value noise with the land's period: "cell" must divide 48,000 m
  float hp(vec2 c, float n, int salt){ return hi(ivec2(mod(c, n)), salt); }
  float vnp(vec2 p, float cell, int salt){ float n = L / cell; vec2 q = p / cell, i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hp(i, n, salt), hp(i + vec2(1.0, 0.0), n, salt), f.x), mix(hp(i + vec2(0.0, 1.0), n, salt), hp(i + vec2(1.0, 1.0), n, salt), f.x), f.y); }
  // how much of a pixel a shape covers: a band |d| < hw, an interval [a, b], a box, a disc; fw = metres per pixel
  float band(float d, float hw, float fw){ fw = max(fw, 1e-4); return sat((hw - abs(d)) / fw + 0.5) * min(1.0, 2.0 * hw / fw + 0.25); }
  float seg(float x, float a, float b, float fw){ fw = max(fw, 1e-4); return sat(min(x - a, b - x) / fw + 0.5) * min(1.0, (b - a) / fw + 0.25); }
  float box(vec2 p, vec2 lo, vec2 hi, vec2 fw){ return seg(p.x, lo.x, hi.x, fw.x) * seg(p.y, lo.y, hi.y, fw.y); }
  float disc(vec2 p, vec2 c, float r, float fw){ return sat((r - length(p - c)) / max(fw, 1e-4) + 0.5); }
  // the shadow of a box-shaped building: its footprint swept away from the sun by its height
  float bsh(vec2 q, vec2 c, vec2 e, float h, vec2 fw){ float s = 0.0; for (int i = 1; i <= 5; i++) s = max(s, box(q - SH * h * (float(i) / 5.0), c - e, c + e, fw * 1.5 + 0.3 * float(i))); return s; }
  float hwyZ(float x){ return -1700.0 + 260.0 * sin(K * 3.0 * x + 0.6) + 120.0 * sin(K * 7.0 * x + 2.0); }
  float c1X(float z){ return 2650.0 + 300.0 * sin(K * 4.0 * z + 1.0) + 100.0 * sin(K * 10.0 * z + 0.3); }
  float c2X(float z){ return -4100.0 + 350.0 * sin(K * 3.0 * z + 2.5) + 90.0 * sin(K * 11.0 * z + 1.1); }
  float r3Z(float x){ return 4350.0 + 280.0 * sin(K * 5.0 * x + 3.0) + 110.0 * sin(K * 12.0 * x + 0.5); }
  vec3 crop(float k){
    vec3 c = vec3(0.36, 0.47, 0.24);                       // alfalfa and corn, mid green
    c = mix(c, vec3(0.49, 0.56, 0.31), step(0.22, k));     // young crop, light green
    c = mix(c, vec3(0.71, 0.65, 0.44), step(0.40, k));     // ripening wheat, tan
    c = mix(c, vec3(0.54, 0.46, 0.35), step(0.55, k));     // fallow, brown
    c = mix(c, vec3(0.40, 0.46, 0.27), step(0.68, k));     // pasture
    c = mix(c, vec3(0.62, 0.60, 0.44), step(0.87, k));     // dry grass
    return c; }
  vec3 roofCol(float k){ vec3 c = vec3(0.32, 0.32, 0.34); c = mix(c, vec3(0.42, 0.31, 0.24), step(0.3, k)); c = mix(c, vec3(0.58, 0.58, 0.57), step(0.55, k)); c = mix(c, vec3(0.50, 0.26, 0.21), step(0.75, k)); c = mix(c, vec3(0.22, 0.23, 0.25), step(0.9, k)); return c; }
  // one block-letter runway numeral in a 6.1 m by 18.3 m box: d.x across (to the pilot's right), d.y along the runway
  float bar(vec2 d, vec2 lo, vec2 hi, vec2 fw){ return seg(d.x, lo.x, hi.x, fw.y) * seg(d.y, lo.y, hi.y, fw.x); }
  float digit(vec2 d, int n, vec2 fw){
    const float T = 1.5, W = 6.1, H = 18.3; float c = 0.0;
    if (n == 1) return bar(d, vec2(2.3, 0.0), vec2(3.8, H), fw);
    c = max(c, bar(d, vec2(0.0, H - T), vec2(W, H), fw)); c = max(c, bar(d, vec2(0.0, H * 0.5 - T * 0.5), vec2(W, H * 0.5 + T * 0.5), fw)); c = max(c, bar(d, vec2(0.0, 0.0), vec2(W, T), fw));
    if (n == 6 || n == 8) { c = max(c, bar(d, vec2(0.0, H * 0.5), vec2(T, H), fw)); c = max(c, bar(d, vec2(0.0, 0.0), vec2(T, H * 0.5), fw)); }
    if (n == 3 || n == 8) c = max(c, bar(d, vec2(W - T, H * 0.5), vec2(W, H), fw));
    c = max(c, bar(d, vec2(W - T, 0.0), vec2(W, H * 0.5), fw));
    return c; }

  void main(){
    vec2 p = vW.xz, q = wrap2(p);                 // q: metres from the middle of the runway, in the nearest copy of the land
    vec2 fq = fwidth(p); float fw = length(fq);   // metres per pixel, along x and z and overall
    float near1 = 1.0 - smoothstep(0.35, 1.5, fw), near4 = 1.0 - smoothstep(1.5, 6.0, fw);
    float shadow = 0.0, glint = 0.0, flatLit = 0.0;

    // ---- irregular fields: every point belongs to the nearest of a set of scattered field centres ----
    vec2 g = p / 375.0, ig = floor(g), fg = fract(g); float d1 = 9.0, d2 = 9.0; ivec2 cid = ivec2(0); vec2 rv = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 o = vec2(float(i), float(j)); ivec2 ci = ivec2(mod(ig + o, 128.0));
      vec2 r = o + 0.1 + 0.8 * vec2(hi(ci, 41), hi(ci, 42)) - fg; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; cid = ci; rv = -r * 375.0; } else if (d < d2) d2 = d;
    }
    float border = (sqrt(d2) - sqrt(d1)) * 187.5;                    // about the distance to the field's edge, metres
    float k = hi(cid, 43), ang = hi(cid, 44) * 3.14159; vec2 rd = vec2(cos(ang), sin(ang));
    float rowc = dot(rv, rd), acr = dot(rv, vec2(-rd.y, rd.x));
    vec3 col = crop(k) * (0.90 + 0.18 * hi(cid, 46));
    col *= 0.88 + 0.2 * vnp(p, 187.5, 47) + 0.08 * vnp(p, 46.875, 48);                              // soil and moisture
    col *= 1.0 + 0.055 * sin(rowc * 1.05) * (1.0 - smoothstep(0.5, 1.9, fw)) * step(k, 0.55);        // crop rows, close up
    col *= 1.0 + (step(0.5, fract(rowc / 24.0)) - 0.5) * 0.07 * near4 * step(0.40, k) * step(k, 0.55);   // harvest swaths
    col *= 1.0 + ((vn(vec2(acr / 3.5, rowc / 70.0) + vec2(cid) * 0.37) - 0.5) * 0.12) * near4;           // streaks along the rows
    // centre-pivot irrigation in a few fields: a green circle, the dry corners left over
    float piv = step(0.9, hi(cid, 49)), rp = length(rv);
    vec3 pc = vec3(0.37, 0.50, 0.26) * (0.92 + 0.16 * vnp(p, 93.75, 50)); pc *= 1.0 - 0.07 * band(abs(fract(rp / 44.0) - 0.5) * 44.0, 1.0, fw) * near4;
    col = mix(col, pc, piv * sat((150.0 - rp) / max(fw, 0.5) + 0.5) * smoothstep(0.0, 6.0, border));
    // field margins, and hedgerows on some of them
    col = mix(col, vec3(0.31, 0.39, 0.21), band(border, 2.4, fw) * 0.7);
    float hedge = step(0.5, hi(cid, 51));
    col *= 1.0 - 0.28 * hedge * band(border - 7.0, 5.0, fw);                                           // the hedge's shade on the field
    col = mix(col, vec3(0.17, 0.26, 0.13) * (0.8 + 0.4 * vnp(p, 6.0, 52)), hedge * band(border, 3.6, fw));
    // higher ground is range land, not ploughed
    float high = smoothstep(45.0, 150.0, vW.y);
    vec3 range = mix(vec3(0.50, 0.49, 0.33), vec3(0.40, 0.44, 0.28), vnp(p, 375.0, 53)) * (0.86 + 0.24 * vnp(p, 46.875, 54));
    col = mix(col, range, high);

    // ---- farmsteads in some fields: a yard, a house, a barn, a shed, grain bins, a clump of trees ----
    if (hi(cid, 55) > 0.84 && high < 0.5 && max(abs(rv.x), abs(rv.y)) < 70.0) {
      vec2 e = hi(cid, 56) > 0.5 ? rv : rv.yx; vec2 o = hi(cid, 56) > 0.5 ? SH : SH.yx; vec2 ff = vec2(fw);
      col = mix(col, vec3(0.42, 0.49, 0.28) * (0.9 + 0.2 * vnp(p, 12.0, 57)), box(e, vec2(-42.0, -34.0), vec2(42.0, 34.0), ff));
      col = mix(col, vec3(0.62, 0.59, 0.52), box(e, vec2(-20.0, -10.0), vec2(26.0, 8.0), ff) * 0.85);
      float bs = max(bsh(e, vec2(-28.0, 18.0), vec2(6.0, 4.5), 6.0, ff), max(bsh(e, vec2(8.0, 20.0), vec2(10.0, 6.0), 9.0, ff), bsh(e, vec2(24.0, -22.0), vec2(8.0, 5.0), 5.0, ff)));
      for (int b = 0; b < 2; b++) bs = max(bs, disc(e - o * 7.0, vec2(-12.0 + 9.0 * float(b), -22.0), 3.6, fw * 1.5));
      for (int t = 0; t < 4; t++) { vec2 tp = vec2(-36.0 + 3.0 * float(t), -26.0 + 17.0 * float(t)); bs = max(bs, disc(e - o * 8.0, tp, 6.0, fw * 1.5) * 0.9); }
      col *= 1.0 - 0.45 * bs;
      col = mix(col, roofCol(hi(cid, 58) * 0.55), box(e, vec2(-34.0, 13.5), vec2(-22.0, 22.5), ff));
      col = mix(col, hi(cid, 59) > 0.45 ? vec3(0.45, 0.18, 0.14) : vec3(0.66, 0.68, 0.70), box(e, vec2(-2.0, 14.0), vec2(18.0, 26.0), ff));
      col = mix(col, vec3(0.70, 0.72, 0.74), box(e, vec2(16.0, -27.0), vec2(32.0, -17.0), ff));
      for (int b = 0; b < 2; b++) col = mix(col, vec3(0.78, 0.80, 0.82), disc(e, vec2(-12.0 + 9.0 * float(b), -22.0), 3.6, fw));
      for (int t = 0; t < 4; t++) { vec2 tp = vec2(-36.0 + 3.0 * float(t), -26.0 + 17.0 * float(t)); col = mix(col, vec3(0.15, 0.25, 0.12) * (0.8 + 0.4 * vnp(p, 3.0, 60)), disc(e, tp, 6.0, fw)); }
    }

    // ---- woods: patches on the plain, more of them on the hills and along the river ----
    float dr = abs(wrapd(p.y - riverZ(p.x)));
    float dAir = length(vec2(max(abs(q.x) - 1700.0, 0.0), max(abs(q.y + 150.0) - 350.0, 0.0)));
    float W = 0.55 * vnp(p, 1500.0, 61) + 0.30 * vnp(p, 500.0, 62) + 0.15 * vnp(p, 187.5, 63);
    W += 0.30 * smoothstep(60.0, 260.0, vW.y) + 0.26 * exp(-dr * dr / 28900.0) - 0.5 * (1.0 - smoothstep(300.0, 1500.0, dAir));
    float wood = smoothstep(0.60, 0.635, W + 0.03 * (vnp(p, 23.4375, 64) - 0.5));
    vec3 canopy = mix(vec3(0.12, 0.21, 0.10), vec3(0.23, 0.33, 0.15), vnp(p, 12.0, 65)) * (0.84 + 0.3 * vnp(p, 46.875, 66));
    canopy *= 1.0 + 0.25 * (vnp(p, 4.0, 67) - 0.5) * near4;
    col = mix(col, canopy, wood);

    // ---- the river and the lake ----
    float hwR = 13.0 + 6.0 * sin(K * 37.0 * p.x);
    float dl = length((q - ${Nn(...yp)}) / vec2(1.0, 0.62)) - 600.0 * (1.0 + 0.16 * (vnp(p, 375.0, 68) - 0.5) + 0.06 * (vnp(p, 93.75, 69) - 0.5));
    float water = max(band(dr, hwR, fw), sat(-dl / max(fw, 1e-3) + 0.5));
    float shore = max(band(dr, hwR + 5.0, fw), sat((9.0 - dl) / max(fw, 1e-3) + 0.5));
    col = mix(col, vec3(0.60, 0.56, 0.43), shore * 0.55);
    vec3 V = normalize(uCamW - vW);
    vec3 wcol = mix(vec3(0.06, 0.16, 0.22), vec3(0.42, 0.56, 0.70), 0.22 + 0.78 * pow(1.0 - sat(V.y), 4.0));
    wcol *= 0.96 + 0.08 * vn(p * 0.12 + uTime * 0.25);
    col = mix(col, wcol, water); flatLit = water;
    vec3 hv = normalize(V + uSunW); glint = water * pow(sat(hv.y + (vn(p * 0.4 + vec2(uTime * 0.9, uTime * 0.6)) - 0.5) * 0.05), 500.0) * 2.5;

    // ---- roads: a highway east of the airport, two cross-country roads, a gravel road up the valley ----
    float dH = abs(wrapd(p.y - hwyZ(p.x))), dC1 = abs(wrapd(p.x - c1X(p.y))), dC2 = abs(wrapd(p.x - c2X(p.y))), dR3 = abs(wrapd(p.y - r3Z(p.x)));
    float dAcc = abs(q.x - ${Ht(vp)}); float accOn = seg(q.y, ${Ht(D_)}, -388.0, fq.y);
    float verge = max(max(band(dH, 17.0, fw), band(dC1, 10.0, fw)), max(max(band(dC2, 10.0, fw), band(dR3, 8.0, fw)), band(dAcc, 9.0, fq.x) * accOn));
    col = mix(col, vec3(0.37, 0.45, 0.25) * (0.92 + 0.14 * vnp(p, 23.4375, 70)), verge * 0.8 * (1.0 - water));
    vec3 asph = vec3(0.30, 0.30, 0.31) * (0.93 + 0.1 * vnp(p, 12.0, 71));
    float road = band(dH, 5.6, fw);
    col = mix(col, asph, road);
    col = mix(col, vec3(0.80, 0.79, 0.72), band(dH - 4.9, 0.14, fw) * near1);
    col = mix(col, vec3(0.80, 0.66, 0.20), band(dH, 0.14, fw) * step(0.5, fract(p.x / 12.0)) * near1);
    float rc = max(band(dC1, 3.3, fw), max(band(dC2, 3.3, fw), band(dAcc, 3.3, fq.x) * accOn));
    col = mix(col, asph * 1.12, rc);
    col = mix(col, vec3(0.80, 0.66, 0.20), max(band(dC1, 0.1, fw), band(dC2, 0.1, fw)) * near1);
    float rg = band(dR3, 2.8, fw);
    col = mix(col, vec3(0.66, 0.61, 0.50) * (0.92 + 0.12 * vnp(p, 6.0, 72)), rg);
    road = max(road, max(rc, rg));

    // ---- the town where the south road meets the valley road ----
    vec2 tl = q - ${Nn(...L_)};
    if (max(abs(tl.x), abs(tl.y)) < 900.0) {
      vec2 tg = vec2(0.978 * tl.x - 0.208 * tl.y, 0.208 * tl.x + 0.978 * tl.y), o = vec2(0.978 * SH.x - 0.208 * SH.y, 0.208 * SH.x + 0.978 * SH.y), ff = vec2(fw);
      vec2 ib = floor((tg + 800.0) / 100.0), bl = tg + 800.0 - ib * 100.0; ivec2 ibi = ivec2(ib);
      bool present = ib.x >= 0.0 && ib.y >= 0.0 && ib.x < 16.0 && ib.y < 16.0 && length((ib - 7.5) / vec2(6.2, 5.2)) + 0.3 * hi(ibi, 81) < 1.0;
      if (present) {
        float street = 1.0 - box(bl, vec2(5.0), vec2(95.0), ff);
        bool downtown = abs(ib.x - 7.5) < 1.1 && abs(ib.y - 7.5) < 1.1, park = ibi == ivec2(5, 9), school = ibi == ivec2(10, 5);
        vec3 tc = mix(vec3(0.34, 0.46, 0.25), vec3(0.42, 0.50, 0.29), vnp(p, 12.0, 82));
        if (downtown) {
          tc = vec3(0.50, 0.50, 0.48);
          for (int n = 0; n < 2; n++) { vec2 c = vec2(30.0 + 40.0 * float(n), 46.0 + 8.0 * hi(ibi + n, 83)), e = vec2(14.0, 26.0 + 8.0 * hi(ibi + n, 84));
            tc *= 1.0 - 0.42 * bsh(bl, c, e, 9.0, ff); }
          for (int n = 0; n < 2; n++) { vec2 c = vec2(30.0 + 40.0 * float(n), 46.0 + 8.0 * hi(ibi + n, 83)), e = vec2(14.0, 26.0 + 8.0 * hi(ibi + n, 84));
            tc = mix(tc, mix(vec3(0.44, 0.40, 0.36), vec3(0.60, 0.58, 0.54), hi(ibi + n, 85)), box(bl, c - e, c + e, ff)); }
        } else if (park) {
          tc = vec3(0.33, 0.47, 0.25) * (0.9 + 0.2 * vnp(p, 23.4375, 86));
          tc = mix(tc, vec3(0.20, 0.36, 0.44), disc(bl, vec2(60.0, 40.0), 16.0, fw));
          for (int n = 0; n < 5; n++) tc = mix(tc, vec3(0.15, 0.26, 0.12), disc(bl, vec2(18.0 + 15.0 * float(n), 72.0 + 9.0 * hi(ibi + n, 87)), 6.0, fw));
        } else if (school) {
          tc = vec3(0.38, 0.50, 0.27);
          vec2 tr = bl - vec2(60.0, 50.0); float oval = length(vec2(max(abs(tr.y) - 16.0, 0.0), tr.x)) - 17.0;       // a running track
          tc = mix(tc, vec3(0.62, 0.33, 0.25), band(oval, 3.0, fw));
          tc *= 1.0 - 0.42 * bsh(bl, vec2(22.0, 50.0), vec2(11.0, 30.0), 8.0, ff);
          tc = mix(tc, vec3(0.56, 0.55, 0.52), box(bl, vec2(11.0, 20.0), vec2(33.0, 80.0), ff));
        } else {
          float lx = clamp(floor((bl.x - 5.0) / 18.0), 0.0, 4.0), ly = step(50.0, bl.y);
          ivec2 lid = ibi * 16 + ivec2(int(lx), int(ly));
          vec2 hc = vec2(5.0 + 18.0 * (lx + 0.5), ly < 0.5 ? 22.0 : 78.0), he = vec2(4.5 + 2.0 * hi(lid, 88), 4.0 + 1.5 * hi(lid, 89));
          float has = step(0.14, hi(lid, 90)), tre = step(0.35, hi(lid, 91));
          vec2 tp = vec2(hc.x + (hi(lid, 92) - 0.5) * 8.0, ly < 0.5 ? 41.0 : 59.0); float trr = 3.2 + 2.2 * hi(lid, 93);
          tc *= 1.0 - 0.42 * max(has * bsh(bl, hc, he, 6.0, ff), tre * disc(bl - o * 7.0, tp, trr, fw * 1.5) * 0.9);
          tc = mix(tc, vec3(0.60, 0.60, 0.58), has * band(bl.x - hc.x - he.x + 1.5, 1.5, fw) * step(abs(bl.y - (ly < 0.5 ? 11.0 : 89.0)), 7.0));
          tc = mix(tc, roofCol(hi(lid, 94)), has * box(bl, hc - he, hc + he, ff));
          tc = mix(tc, vec3(0.16, 0.26, 0.12) * (0.85 + 0.3 * vnp(p, 3.0, 95)), tre * disc(bl, tp, trr, fw));
        }
        col = mix(tc, vec3(0.39, 0.39, 0.39), street * (1.0 - 0.0)); flatLit = 0.0; water = 0.0; glint = 0.0;
      }
      // the water tower at the edge of town: its tank's shadow falls well away from its legs
      vec2 wt = tg - vec2(-330.0, 210.0);
      col *= 1.0 - 0.45 * disc(wt - o * 32.0, vec2(0.0), 6.0, fw * 1.5);
      col = mix(col, vec3(0.80, 0.83, 0.86), disc(wt, vec2(0.0), 6.0, fw));
    }

    // ---- the airport ----
    if (abs(q.x) < 2100.0 && q.y > -640.0 && q.y < 420.0) {
      float ax = abs(q.x), az = abs(q.y), u = ${Ht(Zi.half)} - ax, sgn = q.x < 0.0 ? 1.0 : -1.0, v = q.y * sgn;   // u: metres in from the nearer threshold; v: to the right of a pilot landing at that end
      // mown grass, striped by the mower along the runway
      vec3 grass = vec3(0.35, 0.45, 0.235) * (0.90 + 0.12 * vnp(p, 46.875, 96) + 0.08 * vnp(p, 12.0, 97));
      grass *= 1.0 + 0.07 * (step(0.5, fract(q.y / 18.0)) - 0.5) * (1.0 - smoothstep(2.0, 9.0, fw));
      grass *= 1.0 + 0.16 * (vnp(p, 0.75, 98) - 0.5) * (1.0 - smoothstep(0.04, 0.6, fw)) + 0.10 * (vnp(p, 3.0, 99) - 0.5) * near1;
      float inField = box(q, vec2(-1760.0, -470.0), vec2(1760.0, 190.0), vec2(40.0));
      col = mix(col, grass, inField);
      vec3 pave = vec3(0.50, 0.505, 0.51) * (0.92 + 0.10 * vnp(p, 23.4375, 100) + 0.07 * (vnp(p, 3.0, 111) - 0.5) * near1 + 0.05 * (vnp(p, 0.375, 112) - 0.5) * (1.0 - smoothstep(0.03, 0.4, fw)));
      // shoulders and blast pads, then the runway itself
      float shd = box(q, vec2(-1410.0, -29.5), vec2(1410.0, 29.5), fq);
      vec3 sc = pave * 0.82;
      sc = mix(sc, vec3(0.80, 0.68, 0.16), band(abs(fract((az + u) / 15.0 + 0.5) - 0.5) * 10.6, 0.45, fw) * seg(u, -58.0, -1.0, fq.x) * seg(az, 0.0, 22.5, fq.y) * 0.9);      // chevrons on the blast pads
      col = mix(col, sc, shd);
      float rw = box(q, vec2(-1350.0, -22.5), vec2(1350.0, 22.5), fq);
      vec3 rcol = pave * (1.0 + 0.05 * (1.0 - smoothstep(4.0, 13.0, az)));
      rcol *= 1.0 - 0.22 * band(abs(fract(q.y / 3.75 + 0.5) - 0.5) * 3.75, 0.05, fq.y) * near1;                 // paving lanes
      rcol *= 1.0 - 0.14 * band(abs(fract(q.x / 30.0 + 0.5) - 0.5) * 30.0, 0.06, fq.x) * near1;                 // cross joints
      float rub = smoothstep(90.0, 230.0, u) * (1.0 - smoothstep(520.0, 840.0, u)) * (1.0 - smoothstep(2.5, 10.0, az)) * (0.5 + 0.5 * vn(vec2(q.y * 1.4, q.x * 0.02)));
      rcol *= 1.0 - 0.45 * rub;                                                                               // rubber left by landings
      float m = band(az - 21.9, 0.45, fq.y);                                                                  // side stripes
      { float t = az - 1.75, n = floor(t / 3.5); m = max(m, seg(t - n * 3.5, 0.0, 1.75, fq.y) * step(0.0, t) * step(n, 5.5) * seg(u, 6.0, 51.7, fq.x)); }     // threshold stripes
      if (u > 58.0 && u < 88.0 && az < 9.5) { bool n18 = q.x < 0.0; m = max(m, digit(vec2(v + 8.4, u - 63.7), n18 ? 1 : 3, fq)); m = max(m, digit(vec2(v - 2.3, u - 63.7), n18 ? 8 : 6, fq)); }
      { float u18 = q.x + ${Ht(Zi.half)}; m = max(m, band(q.y, 0.45, fq.y) * seg(mod(u18 - 94.0, 61.0), 0.0, 36.6, fq.x) * seg(u18, 94.0, ${Ht(2*Zi.half-94)}, fq.x)); }         // centreline
      m = max(m, seg(u, 311.0, 356.7, fq.x) * seg(az, 11.0, 20.1, fq.y));                                      // aiming point
      { const float TU[5] = float[5](152.4, 457.2, 609.6, 762.0, 914.4); const float TN[5] = float[5](3.0, 2.0, 2.0, 1.0, 1.0);          // touchdown zone bars
        for (int i = 0; i < 5; i++) { float su = seg(u, TU[i], TU[i] + 22.9, fq.x); if (su > 0.0) { float t = az - 11.0, n = floor(t / 3.3); m = max(m, su * seg(t - n * 3.3, 0.0, 1.8, fq.y) * step(0.0, t) * step(n, TN[i] - 0.5)); } } }
      rcol = mix(rcol, vec3(0.86, 0.86, 0.84) * (0.92 + 0.08 * vnp(p, 3.0, 113)) * (1.0 - 0.35 * rub), m * 0.93);
      col = mix(col, rcol, rw);
      // the parallel taxiway, its connectors and the apron
      vec3 tax = vec3(0.45, 0.455, 0.46) * (0.93 + 0.1 * vnp(p, 23.4375, 114) + 0.06 * (vnp(p, 3.0, 115) - 0.5) * near1);
      float cdx = min(min(abs(q.x - ${Ht(hl[0])}), abs(q.x - ${Ht(hl[1])})), min(abs(q.x - ${Ht(hl[2])}), abs(q.x - ${Ht(hl[3])})));
      float inConn = seg(q.y, -130.0, -29.5, fq.y);
      float twy = max(box(q, vec2(-1329.0, -139.0), vec2(1329.0, -121.0), fq), band(cdx, 9.0, fq.x) * inConn);
      col = mix(col, tax, twy);
      float apr = box(q, vec2(-520.0, -302.0), vec2(262.0, -139.0), fq);
      vec3 conc = vec3(0.56, 0.55, 0.52) * (0.94 + 0.08 * vnp(p, 23.4375, 116));
      conc *= 1.0 - 0.18 * max(band(abs(fract(q.x / 7.5 + 0.5) - 0.5) * 7.5, 0.05, fq.x), band(abs(fract(q.y / 7.5 + 0.5) - 0.5) * 7.5, 0.05, fq.y)) * near1;
      conc *= 1.0 - 0.25 * smoothstep(0.62, 0.8, vnp(p, 6.0, 117)) * near4;                                    // stains
      col = mix(col, conc, apr);
      vec3 yel = vec3(0.84, 0.69, 0.13);
      float yl = max(band(q.y + 130.0, 0.2, fq.y) * seg(q.x, -1320.0, 1320.0, fq.x), band(cdx, 0.2, fq.x) * seg(q.y, -130.0, -24.0, fq.y));
      yl = max(yl, band(q.y + 178.0, 0.2, fq.y) * seg(q.x, -500.0, 245.0, fq.x));                               // apron taxilane
      // hold lines across each connector, 75 m from the runway centreline: two solid lines, then two dashed ones
      yl = max(yl, step(cdx, 9.0) * max(max(band(q.y + 76.5, 0.15, fq.y), band(q.y + 75.9, 0.15, fq.y)), max(band(q.y + 75.3, 0.15, fq.y), band(q.y + 74.7, 0.15, fq.y)) * step(0.5, fract(q.x / 1.8))));
      // tie-down marks in two rows
      { float xx = mod(q.x + 520.0, 15.0) - 7.5, on = seg(q.x, -500.0, 240.0, fq.x);
        for (int r = 0; r < 2; r++) { float z0 = -218.0 - 42.0 * float(r); yl = max(yl, on * max(seg(xx, -4.5, 4.5, fq.x) * band(q.y - z0, 0.12, fq.y), band(xx, 0.12, fq.x) * seg(q.y, z0 - 6.5, z0, fq.y))); } }
      col = mix(col, yel, yl * 0.92 * max(twy, apr));
      // the car park and its cars
      float lot = box(q, vec2(-255.0, -412.0), vec2(-115.0, -366.0), fq);
      vec3 lc = pave * 1.15;
      { float sx = (q.x + 255.0) / 2.7, row = q.y < -389.0 ? 0.0 : 1.0; vec2 cell = vec2(floor(sx), row);
        lc = mix(lc, vec3(0.82), band(abs(fract(sx + 0.5) - 0.5), 0.03, fq.x / 2.7) * (seg(q.y, -410.0, -404.5, fq.y) + seg(q.y, -373.5, -368.0, fq.y)) * near1);
        float car = step(0.45, hp(cell, 4096.0, 118)); vec2 cc = vec2((cell.x + 0.5) * 2.7 - 255.0, row < 0.5 ? -407.3 : -370.7);
        vec3 paint = mix(mix(vec3(0.75, 0.76, 0.78), vec3(0.12, 0.13, 0.15), step(0.4, hp(cell, 4096.0, 119))), mix(vec3(0.55, 0.12, 0.10), vec3(0.16, 0.26, 0.45), step(0.5, hp(cell, 4096.0, 120))), step(0.7, hp(cell, 4096.0, 119)));
        lc *= 1.0 - 0.4 * car * box(q - SH * 1.4, cc - vec2(0.95, 2.2), cc + vec2(0.95, 2.2), fq * 1.5);
        lc = mix(lc, paint, car * box(q, cc - vec2(0.9, 2.15), cc + vec2(0.9, 2.15), fq)); }
      col = mix(col, lc, lot);
      // the segmented circle around the wind sock
      { vec2 sc2 = q - ${Nn(...Lu)}; float a = atan(sc2.y, sc2.x); col = mix(col, vec3(0.86), band(length(sc2) - 9.0, 0.55, fw) * step(0.3, fract(a * 1.9099)) * inField); }
      // buildings: shadows first, then roofs (the 3D buildings stand on these same rectangles)
      if (q.x > -520.0 && q.x < 280.0 && q.y > -390.0 && q.y < -250.0) {
        float bs = 0.0;
        ${gp(i=>`bs = max(bs, bsh(q, ${Nn(i.x,i.z)}, ${Nn(i.hx,i.hz)}, ${Ht(i.h)}, fq));`)}
        ${Pu.map(([i,e])=>`bs = max(bs, disc(q - SH * 3.0, ${Nn(i,e)}, 5.0, fw * 1.5)); bs = max(bs, disc(q - SH * 6.0, ${Nn(i,e)}, 5.0, fw * 1.5));`).join(" ")}
        shadow = max(shadow, bs * 0.85);
        ${gp(i=>`col = mix(col, vec3(${i.roof.map(Ht).join(", ")}), box(q, ${Nn(i.x-i.hx,i.z-i.hz)}, ${Nn(i.x+i.hx,i.z+i.hz)}, fq));`)}
        ${Pu.map(([i,e])=>`col = mix(col, vec3(0.82, 0.83, 0.84), disc(q, ${Nn(i,e)}, 5.0, fw));`).join(" ")}
      }
      // trees near the airport: the shade under each one and its shadow (the trees themselves are 3D)
      if ((q.y > 215.0 && q.y < 370.0) || (q.y < -420.0 && q.y > -600.0) || (q.x > 1480.0 && q.y < -140.0 && q.y > -360.0) || (q.x < -1540.0 && q.y > 120.0)) {
        ivec2 tc0 = ivec2(floor((q + 4096.0) / ${Ht(jn)})); float ts = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          ivec2 c = tc0 + ivec2(i, j); vec2 c0 = vec2(c) * ${Ht(jn)} - 4096.0; float dens = 0.0;
          ${Du.map(([i,e,t,n,s])=>`if (c0.x >= ${Ht(i)} && c0.x < ${Ht(e)} && c0.y >= ${Ht(t)} && c0.y < ${Ht(n)}) dens = ${Ht(s)};`).join(" ")}
          if (dens == 0.0 || hi(ivec2(c.x / 6, c.y / 6), 102) < 0.28 || hi(c, 101) > dens) continue;
          vec2 tp = c0 + (0.5 + (vec2(hi(c, 103), hi(c, 104)) - 0.5) * 0.7) * ${Ht(jn)}; float r = 3.0 + 2.4 * hi(c, 105), h = 7.0 + 6.0 * hi(c, 106);
          ts = max(ts, max(disc(q, tp, r * 0.85, fw * 1.5), max(disc(q - SH * h * 0.55, tp, r, fw * 1.5 + 0.6), disc(q - SH * h * 0.9, tp, r * 0.8, fw * 1.5 + 1.0))));
        }
        shadow = max(shadow, ts * 0.8);
      }
    }

    // ---- light: the sun on the slope of the land, cloud shadows, the airplanes' shadows ----
    float sh = 0.0;
    for (int i = 0; i < 16; i++) { vec4 c = uSh[i]; if (c.w <= 0.0) continue; float d = length((p - c.xy) / vec2(1.0, 0.82)); sh = max(sh, c.w * (1.0 - smoothstep(c.z * 0.4, c.z, d))); }
    shadow = max(shadow, sh * 0.62);
    if (uShOn.x > 0.0) {
      vec4 sc = uShMat * vec4(vS, 1.0); vec2 uv = sc.xy / sc.w;
      if (uv.x > 0.01 && uv.x < 0.99 && uv.y > 0.01 && uv.y < 0.99) {
        float a = 0.0, b = uShOn.y / 2048.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 t = texture2D(uShMap, uv + vec2(float(i), float(j)) * b); a += step(t.r, 0.992); }      // the map is cleared to white (nothing there); anything drawn in it is the airplane
        shadow = max(shadow, uShOn.x * a / 9.0);
      }
    }
    if (uJet.w > 0.0) { vec2 j = p - uJet.xy - SH * uJet.z; float soft = 1.0 + uJet.z * 0.05; shadow = max(shadow, uJet.w * max(box(j, vec2(-19.0, -2.0), vec2(19.0, 2.0), vec2(fw + soft)), max(box(j, vec2(-6.0, -17.0), vec2(1.0, 17.0), vec2(fw + soft)), box(j, vec2(-19.0, -6.0), vec2(-14.0, 6.0), vec2(fw + soft))))); }
    vec3 lin = pow(max(col, 0.0), vec3(2.2));
    float ndl = max(dot(normalize(vN), uSunW), 0.0);
    float relief = mix(clamp(1.0 + 2.4 * (ndl - uSunW.y) / uSunW.y, 0.4, 1.6), 1.0, flatLit);
    lin *= 0.30 + 0.56 * relief * (1.0 - 0.8 * shadow);
    lin += vec3(1.0, 0.96, 0.88) * glint * (1.0 - shadow);
    gl_FragColor = vec4(lin, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float fogF = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogF);
  }
`;function wp(){let i=new pn({side:sn,depthWrite:!1,fog:!1,uniforms:{uHaze:{value:yo.clone()},uMid:{value:hp.clone()},uZen:{value:cp.clone()},uSun:{value:ii.clone()},uRot:{value:new st}},vertexShader:"varying vec3 vDir; void main(){ vDir = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }",fragmentShader:`uniform vec3 uHaze, uMid, uZen, uSun; uniform mat3 uRot; varying vec3 vDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      // noise around the compass: n lobes in a full turn, so it joins up with itself
      float ring(float a, float n, float s){ float x = a / 6.2831853 * n, i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h21(vec2(mod(i, n), s)), h21(vec2(mod(i + 1.0, n), s)), f); }
      void main(){
        vec3 d = normalize(uRot * normalize(vDir)); float y = max(d.y, 0.0);
        vec3 c = mix(uHaze, uMid, smoothstep(0.0, 0.2, y));
        c = mix(c, uZen, pow(smoothstep(0.06, 0.95, y), 0.75));
        float s = max(dot(d, uSun), 0.0);
        c = mix(c, uHaze * 1.06, pow(s, 6.0) * 0.35 * (1.0 - y * 0.5));
        float az = atan(d.z, d.x), el = asin(clamp(d.y, -1.0, 1.0)), fe = max(fwidth(el), 1e-5);
        // high cirrus
        if (d.y > 0.02) {
          vec2 q = d.xz / (d.y + 0.08), r = vec2(q.x * 0.82 - q.y * 0.57, q.x * 0.57 + q.y * 0.82);
          float n = vn(vec2(r.x * 1.1, r.y * 7.0)) * 0.6 + vn(vec2(r.x * 2.6, r.y * 15.0)) * 0.3 + vn(vec2(r.x * 6.0, r.y * 30.0)) * 0.1;
          float ci = smoothstep(0.52, 0.8, n) * smoothstep(0.35, 0.75, vn(r * 0.35 + 3.0)) * smoothstep(0.02, 0.25, d.y) * (1.0 - smoothstep(0.75, 1.0, d.y));
          c = mix(c, vec3(0.97, 0.98, 1.0) * (1.0 + 0.25 * pow(s, 8.0)), ci * 0.45);
        }
        // distant cumulus low on the horizon, all the way round: bright tops, grey-blue bases, paler with distance
        { float base = 0.012 + 0.006 * ring(az, 24.0, 3.0), top = base + (0.012 + 0.05 * pow(ring(az, 40.0, 5.0), 2.0) + 0.02 * ring(az, 150.0, 7.0)) * smoothstep(0.38, 0.62, ring(az, 16.0, 9.0));
          float cu = smoothstep(base - fe, base + fe, el) * (1.0 - smoothstep(top - 0.004 - fe, top + fe, el));
          vec3 cc = mix(vec3(0.74, 0.79, 0.86), vec3(0.98, 0.98, 0.97), smoothstep(base, top, el));
          c = mix(c, mix(uHaze, cc, 0.62), cu * 0.85); }
        // the far range in the west and lower hills round the rest of the horizon, in two layers
        { float west = pow(max(cos(az - 1.5708), 0.0), 1.5);
          float far = (0.004 + 0.036 * west) * (0.45 + 0.4 * ring(az, 46.0, 11.0) + 0.25 * ring(az, 120.0, 13.0) + 0.1 * ring(az, 330.0, 15.0));
          float mf = 1.0 - smoothstep(far - fe, far + fe, el);
          vec3 mc = mix(vec3(0.50, 0.58, 0.70), vec3(0.86, 0.89, 0.94), 0.85 * smoothstep(0.034, 0.05, el) * step(0.6, west + 0.2 * ring(az, 200.0, 17.0)));   // snow on the highest ground
          c = mix(c, mix(uHaze, mc, 0.42), mf * step(0.0, d.y));
          float nearh = (0.003 + 0.016 * west) * (0.4 + 0.6 * ring(az, 70.0, 19.0) + 0.2 * ring(az, 240.0, 21.0));
          float mn = 1.0 - smoothstep(nearh - fe, nearh + fe, el);
          c = mix(c, mix(uHaze, vec3(0.36, 0.45, 0.50), 0.5), mn * step(0.0, d.y)); }
        c += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.12);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`}),e=new Ge(new uo(1,64,32),i);return e.scale.setScalar(8e4),e.frustumCulled=!1,e.renderOrder=-10,e}function U_(){let i=document.createElement("canvas");i.width=i.height=256;let e=i.getContext("2d"),t=vo(7),n=(r,o,a,l)=>{let c=e.createRadialGradient(r,o,0,r,o,a);c.addColorStop(0,`rgba(255,255,255,${l})`),c.addColorStop(.62,`rgba(255,255,255,${l*.85})`),c.addColorStop(.86,`rgba(255,255,255,${l*.3})`),c.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=c,e.beginPath(),e.arc(r,o,a,0,7),e.fill()};n(128,128,92,.75);for(let r=0;r<26;r++){let o=t()*Math.PI*2,a=40+t()*46;n(128+Math.cos(o)*a,128+Math.sin(o)*a*.9,18+t()*26,.55+t()*.35)}let s=new ar(i);return s.colorSpace=St,s}var gr=4e4,ul=[1900,2400],xp=40;function B_(){let i=vo(2172),e=[],t=[];for(let g=0;g<30;g++){let m=420+i()*900,p=m*(.36+i()*.2),x=Math.min(46,16+Math.floor(m/34));for(let w=0;w<x;w++){let M=m*(.09+i()*.12),v=i()*Math.PI*2,R=Math.sqrt(i()),S=Math.cos(v)*R*m*.45,b=Math.sin(v)*R*m*.32,E=M*.55+i()*Math.max(1,p-M)*(1-R*.65),_=Math.hypot(S,E-p*.4,b)||1,y=(S*ii.x+(E-p*.4)*ii.y+b*ii.z)/_;t.push({ci:g,x:S,y:E,z:b,size:M*2.4,h:Math.min(1,E/p+.05),rot:i()*6.28,lum:.84+.14*(y*.5+.5)+i()*.05})}for(let w=0;w<4;w++)t.push({ci:g,x:(i()-.5)*m*.6,y:m*.05,z:(i()-.5)*m*.3,size:m*.5,h:0,rot:0,lum:.95,flat:.32});e.push({bx:(i()-.5)*gr,bz:(i()-.5)*gr,y:ul[0]+i()*(ul[1]-ul[0]),width:m,pos:new F,o:1})}let n=t.length,s=new Za;s.setAttribute("position",new xt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),s.setAttribute("uv",new xt([0,0,1,0,1,1,0,1],2)),s.setIndex([0,1,2,0,2,3]);let r=new ti(new Float32Array(n*4),4),o=new ti(new Float32Array(n*4),4);r.setUsage(Wh),o.setUsage(Wh),s.setAttribute("iPuff",r),s.setAttribute("iData",o),s.instanceCount=n;let a=Array.from({length:xp},()=>new gt),l=new pn({transparent:!0,depthWrite:!1,fog:!0,uniforms:{...rl.clone(Ce.fog),map:{value:U_()},uClouds:{value:a},uSun:{value:new F}},vertexShader:`
      attribute vec4 iPuff; attribute vec4 iData; uniform vec4 uClouds[${xp}];
      varying vec2 vUv; varying vec2 vQ; varying vec3 vTo; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_vertex>
      void main(){
        vec4 cl = uClouds[int(iData.x)];
        vec4 wp = modelMatrix * vec4(cl.xyz + iPuff.xyz, 1.0); vTo = wp.xyz - cameraPosition;
        vec4 mvPosition = viewMatrix * wp;
        float c = cos(iData.z), s = sin(iData.z);
        vec2 q = position.xy * vec2(1.0, iData.w < 0.0 ? -iData.w : 1.0);
        mvPosition.xy += (mat2(c, s, -s, c) * q) * iPuff.w * 0.5;
        gl_Position = projectionMatrix * mvPosition;
        vUv = uv; vQ = mat2(c, s, -s, c) * position.xy; vH = fract(iData.y); vLum = floor(iData.y) / 100.0; vO = cl.w; vFlat = iData.w < 0.0 ? 1.0 : 0.0;
        #include <fog_vertex>
      }`,fragmentShader:`
      uniform sampler2D map; uniform vec3 uSun;
      varying vec2 vUv; varying vec2 vQ; varying vec3 vTo; varying float vH; varying float vO; varying float vLum; varying float vFlat;
      #include <fog_pars_fragment>
      void main(){
        float a = texture2D(map, vUv).a * vO; if (a < 0.004) discard;
        vec2 q = vQ * 0.85; float q2 = min(dot(q, q), 1.0);
        vec3 n = transpose(mat3(viewMatrix)) * normalize(vec3(q, sqrt(1.0 - q2)));
        n = normalize(mix(n, vec3(0.0, -1.0, 0.0), vFlat * 0.7));
        float lit = clamp(dot(n, uSun) * 0.8 + 0.38, 0.0, 1.0);
        vec3 col = mix(vec3(0.50, 0.56, 0.67), vec3(1.0, 0.98, 0.95) * 1.38, lit);
        col = mix(vec3(0.40, 0.45, 0.56), col, smoothstep(0.02, 0.6, vH));
        col += vec3(0.10, 0.13, 0.18) * (n.y * 0.5 + 0.5);
        float back = pow(max(dot(normalize(vTo), uSun), 0.0), 3.0), edge = smoothstep(0.35, 0.95, q2);
        col += vec3(1.0, 0.96, 0.88) * back * edge * 0.9;
        gl_FragColor = vec4(col * vLum, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`}),c=new Ge(s,l);c.frustumCulled=!1,c.renderOrder=2;let h=t.map((g,m)=>m),u=new Float32Array(n),d=0;function f(g,m,p,x,w){for(let v=0;v<e.length;v++){let R=e[v];R.bx+=4*g,R.bz+=2.5*g;let S=R.bx+gr*Math.round((m.x-R.bx)/gr),b=R.bz+gr*Math.round((m.z-R.bz)/gr),E=Math.max(Math.abs(S-m.x),Math.abs(b-m.z));R.pos.set(S,R.y,b),R.o=1-sl.smoothstep(E,15e3,19400),a[v].set(S,R.y,b,R.o)}if((d=(d+1)%2)===0||g===0){for(let v=0;v<n;v++){let R=t[v],S=e[R.ci].pos;u[v]=(S.x+R.x-p.x)**2+(S.y+R.y-p.y)**2+(S.z+R.z-p.z)**2}h.sort((v,R)=>u[R]-u[v]);for(let v=0;v<n;v++){let R=t[h[v]];r.setXYZW(v,R.x,R.y,R.z,R.size),o.setXYZW(v,R.ci,Math.floor(R.lum*100)+R.h*.999,R.rot,R.flat?-R.flat:1)}r.needsUpdate=o.needsUpdate=!0}l.uniforms.uSun.value.copy(x);let M=e.filter(v=>v.o>0).sort((v,R)=>(v.pos.x-m.x)**2+(v.pos.z-m.z)**2-(R.pos.x-m.x)**2-(R.pos.z-m.z)**2).slice(0,16);for(let v=0;v<16;v++){let R=M[v];if(!R){w[v].set(0,0,0,0);continue}let S=R.y+R.width*.2;w[v].set(R.pos.x+Ru[0]*S,R.pos.z+Ru[1]*S,R.width*.62,.9*R.o)}}return{mesh:c,step:f,list:e,minBase:ul[0]}}function O_(){let i=new Nt;i.name="airport";let e=(E,_={})=>new ni({color:E,..._}),t=e("#C9CED2"),n=e("#B7C3CC"),s=e("#8C979F"),r=e("#AEB6BC"),o=e("#2E3E4C"),a=e("#EEF0F1"),l=e("#3B4248"),c=e("#CFC6B4"),h=(E,_,y,I)=>(E.position.set(_,y,I),i.add(E),E);for(let E of _p){let _=E.hx*2,y=E.hz*2,I=new He(...E.roof).convertSRGBToLinear();if(E.kind==="hangar"){let L=E.h*.78;h(new Ge(new Ut(_,L,y),E.h>9?n:t),E.x,L/2,E.z);let N=new ao;N.moveTo(-E.hx-.4,0),N.lineTo(0,E.h-L),N.lineTo(E.hx+.4,0),N.closePath();let P=new Ge(new Ga(N,{depth:y+.8,bevelEnabled:!1}),new ni({color:I}));h(P,E.x,L,E.z-E.hz-.4),h(new Ge(new Ut(_*.78,L*.86,.3),s),E.x,L*.43,E.z+E.hz+.1)}else if(E.kind==="terminal")h(new Ge(new Ut(_,E.h,y),c),E.x,E.h/2,E.z),h(new Ge(new Ut(_*.94,E.h*.42,.3),o),E.x,E.h*.5,E.z+E.hz+.1),h(new Ge(new Ut(_+1.2,.5,y+1.2),l),E.x,E.h+.25,E.z);else if(E.kind==="tower")h(new Ge(new Ut(_*.7,E.h-4,y*.7),a),E.x,(E.h-4)/2,E.z),h(new Ge(new Tn(5.2,4.2,3.2,8),o),E.x,E.h-2.4,E.z),h(new Ge(new Tn(5.6,5.6,.5,8),a),E.x,E.h-.55,E.z);else{h(new Ge(new Ut(_,E.h,y),t),E.x,E.h/2,E.z),h(new Ge(new Ut(_+.6,.35,y+.6),r),E.x,E.h+.17,E.z);for(let L=0;L<8;L++)h(new Ge(new Ut(_/8-1.2,E.h*.8,.25),s),E.x-E.hx+(L+.5)*(_/8),E.h*.4,E.z+(E.z>-330?E.hz:-E.hz)*1.01)}}for(let[E,_]of Pu)h(new Ge(new Tn(5,5,6,20),a),E,3,_);h(new Ge(new Tn(.25,.4,17,6),l),-300,8.5,-352),h(new Ge(new Ut(1.4,1.1,1.4),a),-300,17.5,-352);let u=new Nt;u.position.set(Lu[0],0,Lu[1]),i.add(u),u.add(new Ge(new Tn(.09,.12,6.5,8),a).translateY(3.25));let d=new Nt;d.position.y=6.3,u.add(d);let f=new Ge(new Tn(.22,.5,3.6,12,1,!0),new ni({color:"#E8641B",side:Vt}));f.rotation.z=Math.PI/2,f.position.x=1.8,d.add(f);let g=[],m=22.5+3;for(let E=-Zi.half;E<=Zi.half+1;E+=60)g.push([E,m,"#F4F1E4"],[E,-m,"#F4F1E4"]);for(let E=-21;E<=21;E+=3)g.push([-Zi.half-2,E,"#3DDC6A"],[Zi.half+2,E,"#E8352A"]);for(let E=-1320;E<=1320;E+=60)g.push([E,-119,"#3A6FE0"],[E,-141,"#3A6FE0"]);let p=new zi(new Ut(.34,.62,.34),new Bt({color:"#FFFFFF",fog:!0}),g.length),x=new Rt,w=new He;g.forEach(([E,_,y],I)=>{x.position.set(E,.31,_),x.updateMatrix(),p.setMatrixAt(I,x.matrix),p.setColorAt(I,w.set(y))}),p.frustumCulled=!1,i.add(p),[0,1,2,3].forEach(E=>h(new Ge(new Ut(.7,.5,.9),new Bt({color:E<2?"#FFFFFF":"#E8352A"})),-Zi.half+330,.45,-(22.5+15+E*9)));let M=vo(31);for(let E=0;E<2;E++)for(let _=0;_<49;_++){if(M()>.2)continue;let y=-520+7.5+_*15,I=-218-42*E-2.2,L=new Nt,N=e(["#F2F3F4","#E9E4D6","#DDE6EE"][Math.floor(M()*3)]),P=e(["#B3261E","#1D5FA8","#2F6B3F","#3A444B"][Math.floor(M()*4)]);L.add(new Ge(new Ut(1.15,1.25,5.6),N).translateY(1.45).translateZ(-.4)),L.add(new Ge(new Ut(10.6,.16,1.5),N).translateY(2.15).translateZ(.5)),L.add(new Ge(new Ut(3.3,.1,.9),N).translateY(1.6).translateZ(-3.4)),L.add(new Ge(new Ut(.12,1.5,1.1),P).translateY(2.3).translateZ(-3.4)),L.add(new Ge(new Ut(1.2,.3,1.2),P).translateY(1.5).translateZ(2.4)),L.position.set(y,0,I),i.add(L)}let v=[];for(let[E,_,y,I]of Du)for(let L=Math.floor((E+4096)/jn);L<=Math.floor((_+4096)/jn);L++)for(let N=Math.floor((y+4096)/jn);N<=Math.floor((I+4096)/jn);N++){let P=k_(L,N);P&&v.push(P)}let R=new zi(new Wa(1,1),new ni({color:"#FFFFFF",flatShading:!0}),v.length),S=new zi(new Tn(.25,.35,1,5),e("#5A4A3A"),v.length),b=vo(77);return v.forEach((E,_)=>{x.position.set(E.x,E.h*.62,E.z),x.scale.set(E.r,E.h*.42,E.r),x.rotation.set(0,b()*6.28,0),x.updateMatrix(),R.setMatrixAt(_,x.matrix),R.setColorAt(_,w.setRGB(.1+b()*.06,.2+b()*.1,.07+b()*.04)),x.position.set(E.x,E.h*.2,E.z),x.scale.set(1,E.h*.4,1),x.rotation.set(0,0,0),x.updateMatrix(),S.setMatrixAt(_,x.matrix)}),x.scale.set(1,1,1),R.frustumCulled=S.frustumCulled=!1,i.add(R,S),{group:i,sleeve:d,trees:v.length}}function Mp(){let i=new Nt;i.name="world";let e=[];for(let R=-150;R<=150;R++)e.push(R*200);let t=[400,900,1900,4e3,9e3,2e4,45e3],n=[...t.map(R=>-3e4-R).reverse(),...e,...t.map(R=>3e4+R)],s=n.length,r=new Float32Array(s*s*3),o=new Uint32Array((s-1)*(s-1)*6);for(let R=0;R<s;R++)for(let S=0;S<s;S++){let b=(R*s+S)*3;r[b]=n[S],r[b+1]=0,r[b+2]=n[R]}for(let R=0,S=0;R<s-1;R++)for(let b=0;b<s-1;b++){let E=R*s+b,_=E+1,y=E+s,I=y+1;o[S++]=E,o[S++]=y,o[S++]=_,o[S++]=_,o[S++]=y,o[S++]=I}let a=new bt;a.setAttribute("position",new Dt(r,3)),a.setIndex(new Dt(o,1));let l=new rr(new Uint8Array([255,255,255,255]),1,1);l.needsUpdate=!0;let c={...rl.clone(Ce.fog),uSnap:{value:new _e},uSunW:{value:ii.clone()},uCamW:{value:new F},uTime:{value:0},uSh:{value:Array.from({length:16},()=>new gt)},uShMap:{value:l},uShMat:{value:new We},uShOn:{value:new _e(0,1)},uJet:{value:new gt(0,0,0,0)}},h=new Ge(a,new pn({uniforms:c,vertexShader:F_,fragmentShader:N_,fog:!0}));h.frustumCulled=!1,h.name="land",i.add(h);let u=O_();i.add(u.group);let d=B_();i.add(d.mesh);let f=wp(),g=new F,m=new F,p=new F,x=new We,w={x:0,z:0,alt:900,hdg:0};function M(R,S,b,E){Object.assign(w,S),i.rotation.y=S.hdg,m.set(S.x,S.alt,S.z),i.position.copy(m).applyAxisAngle(_o,S.hdg).negate();let _=Math.round(S.x/200)*200,y=Math.round(S.z/200)*200;h.position.set(_,0,y),c.uSnap.value.set(_,y),g.copy(ii).applyAxisAngle(_o,S.hdg),p.copy(b).applyAxisAngle(_o,-S.hdg).add(m),c.uCamW.value.copy(p),c.uTime.value=E,d.step(R,m,p,g,c.uSh.value),f.position.copy(b),f.material.uniforms.uRot.value.setFromMatrix4(x.makeRotationY(-S.hdg)),i.updateMatrixWorld(!0)}function v(R,S){u.sleeve.rotation.y=-(R+Math.PI),u.sleeve.rotation.z=-Math.max(.08,1.25-S*.11)}return v(Math.PI*.5,4),{group:i,sky:f,land:h,uniforms:c,clouds:d,airport:u,update:M,wind:v,sunScene:g,state:w,toWorld:R=>R.clone().applyAxisAngle(_o,-w.hdg).add(m),toScene:R=>R.clone().sub(m).applyAxisAngle(_o,w.hdg)}}function Sp(){return wp()}var $_=3e4,z_="aa-retry3d",Oe={state:"loading",reason:null,showing:!1,stub:!1,opts:null,el:null,loads:new Map,lastProgress:0,bytes:0,total:0,errors:[],retries:0,stallMs:typeof window<"u"&&window.__fb3dStallMs||$_};typeof window<"u"&&(window.__fb3d=Oe);function Ip(){try{let i=document.createElement("canvas"),e=i.getContext("webgl2");return e?(e.getExtension("WEBGL_lose_context")?.loseContext(),!0):!1}catch{return!1}}function Pp(i={}){if(!Oe.forceStub&&Ip())try{let e=new Aa(i);return H_(e.domElement),e}catch(e){Oe.errors.push(String(e?.message||e))}return Oe.stub=!0,pl("gl"),V_(i)}function H_(i){let e=0;i.addEventListener("webglcontextlost",()=>{clearTimeout(e),e=setTimeout(()=>pl("lost"),4e3)}),i.addEventListener("webglcontextrestored",()=>{clearTimeout(e)})}var Qe=()=>{};function V_(i){let e=i.canvas||document.createElement("canvas");e.classList.add("fb3d-stub");let t={w:300,h:150},n=new He(0,0,0),s=1,r=1,o=null,a=null,l=0,c={isStub:!0,isWebGLRenderer:!0,domElement:e,shadowMap:{enabled:!1,autoUpdate:!0,needsUpdate:!1,type:el},info:{autoReset:!0,memory:{geometries:0,textures:0},render:{frame:0,calls:0,triangles:0,points:0,lines:0},programs:[],reset:Qe},capabilities:{isWebGL2:!0,precision:"highp",logarithmicDepthBuffer:!1,maxTextureSize:4096,maxSamples:0,maxAnisotropy:1,getMaxAnisotropy:()=>1,getMaxPrecision:()=>"highp"},extensions:{has:()=>!1,get:()=>null,init:Qe},properties:{get:()=>({}),remove:Qe,update:Qe},state:{buffers:{color:{setMask:Qe,setLocked:Qe,setClear:Qe,reset:Qe},depth:{setTest:Qe,setMask:Qe,setFunc:Qe,setLocked:Qe,setClear:Qe,reset:Qe},stencil:{setTest:Qe,setMask:Qe,setFunc:Qe,setOp:Qe,setLocked:Qe,setClear:Qe,reset:Qe}},reset:Qe},xr:{enabled:!1,isPresenting:!1,addEventListener:Qe,removeEventListener:Qe,setAnimationLoop:Qe,getSession:()=>null,dispose:Qe},autoClear:!0,autoClearColor:!0,autoClearDepth:!0,autoClearStencil:!0,sortObjects:!0,clippingPlanes:[],localClippingEnabled:!1,outputColorSpace:St,toneMapping:Qn,toneMappingExposure:1,coordinateSystem:qn,getContext:()=>null,getContextAttributes:()=>({}),forceContextLoss:Qe,forceContextRestore:Qe,getPixelRatio:()=>s,setPixelRatio:h=>{s=h||1},getSize:h=>h.set(t.w,t.h),setSize:(h,u,d=!0)=>{t.w=h,t.h=u,d!==!1&&(e.style.width=h+"px",e.style.height=u+"px")},getDrawingBufferSize:h=>h.set(t.w*s,t.h*s).floor(),setDrawingBufferSize:Qe,getCurrentViewport:h=>h.set(0,0,t.w*s,t.h*s),getViewport:h=>h.set(0,0,t.w,t.h),setViewport:Qe,getScissor:h=>h.set(0,0,t.w,t.h),setScissor:Qe,getScissorTest:()=>!1,setScissorTest:Qe,setOpaqueSort:Qe,setTransparentSort:Qe,getClearColor:h=>h.copy(n),setClearColor:(h,u=1)=>{n.set(h),r=u},getClearAlpha:()=>r,setClearAlpha:h=>{r=h},clear:Qe,clearColor:Qe,clearDepth:Qe,clearStencil:Qe,dispose:Qe,render:Qe,compile:()=>new Set,compileAsync:()=>Promise.resolve(),setAnimationLoop:h=>{if(a=h,cancelAnimationFrame(l),!h)return;let u=d=>{l=requestAnimationFrame(u);try{a(d)}catch(f){console.warn("[3D off] frame",f)}};l=requestAnimationFrame(u)},getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,getRenderTarget:()=>o,setRenderTarget:h=>{o=h},readRenderTargetPixels:Qe,readRenderTargetPixelsAsync:()=>Promise.resolve(),copyFramebufferToTexture:Qe,copyTextureToTexture:Qe,copyTextureToTexture3D:Qe,initRenderTarget:Qe,initTexture:Qe,resetState:Qe};return new Proxy(c,{get:(h,u)=>u in h?h[u]:typeof u=="symbol"||u==="then"?void 0:Qe})}var Ep=!1,fl=0;function Lp(){if(Ep)return;Ep=!0,Oe.lastProgress=performance.now(),Tp();let i=Yn.prototype.load;Yn.prototype.load=function(e,t,n,s){let r=String(e),o=/\.(glb|gltf|bin|wasm)(\?|$)|draco/i.test(r);return o&&Oe.loads.set(r,{loaded:0,total:0,at:performance.now()}),Oe.lastProgress=performance.now(),Tp(),i.call(this,e,a=>{Oe.loads.delete(r),Oe.lastProgress=performance.now(),Ap(),t?.(a)},a=>{let l=Oe.loads.get(r);l&&(l.loaded=a.loaded,l.total=a.lengthComputable?a.total:0,l.at=performance.now()),Oe.lastProgress=performance.now(),Ap(),n?.(a)},a=>{Oe.loads.delete(r),Oe.errors.push(`${r}: ${a?.message||a}`),o&&pl("model"),s?.(a)})}}function Tp(){fl||(fl=setInterval(()=>{if(Oe.state!=="loading"){clearInterval(fl),fl=0;return}let i=performance.now()-Oe.lastProgress;(Oe.loads.size&&i>Oe.stallMs||!Oe.loads.size&&i>Oe.stallMs*2)&&pl("stall")},1e3))}var ku=i=>(i/1048576).toFixed(1);function Ap(){let i=Oe.opts?.loading;if(!i||Oe.state!=="loading")return;let e=0,t=0,n=!0;for(let r of Oe.loads.values())e+=r.loaded,r.total?t+=r.total:n=!1;Oe.bytes=e,Oe.total=t;let s=i.querySelector(".fb3d-prog");s||(s=document.createElement("small"),s.className="fb3d-prog",s.setAttribute("aria-live","polite"),(i.firstElementChild||i).appendChild(s)),s.textContent=Oe.loads.size&&e>0?n&&t?`${ku(e)} of ${ku(t)} MB`:`${ku(e)} MB so far`:""}function Dp(){if(Oe.state==="ready")return;let i=Oe.showing&&Oe.reason==="stall";Oe.stub||Oe.state==="failed"&&Oe.reason!=="stall"||(Oe.state="ready",i&&(kp("The 3D view has finished loading.","Show 3D"),Oe.readyLate=!0))}function pl(i){Oe.state==="failed"&&Oe.reason==="gl"||Oe.state==="ready"&&i!=="lost"||(Oe.state="failed",Oe.reason=i,Oe.opts?Cp():queueMicrotask(()=>Oe.opts&&Cp()))}var Rp={gl:"The 3D view couldn\u2019t start in this browser.",lost:"The 3D view stopped working in this browser.",model:"The 3D view couldn\u2019t load the airplane.",stall:"The 3D view is taking too long to load."};function Cp(){let i=Oe.opts;if(i){Oe.el||q_(),Oe.showing=!0,document.documentElement.classList.add("fb3d-on"),i.loading&&(i.loading.classList.add("done"),i.loading.hidden=!0),Oe.el.hidden=!1,kp(Rp[Oe.reason]||Rp.gl),W_();try{i.onShow?.(Oe.reason)}catch(e){console.error(e)}}}function G_(){Oe.showing=!1,document.documentElement.classList.remove("fb3d-on"),Oe.el&&(Oe.el.hidden=!0);try{Oe.opts.onHide?.()}catch(i){console.error(i)}}function W_(){let i=Oe.el.querySelector(".fb3d-alt");try{Oe.opts.alt?.(i,Oe.reason)}catch(e){console.error(e),i.textContent=""}}function kp(i,e="Retry 3D"){let t=Oe.opts;Oe.el.querySelector(".fb3d-why").textContent=i,Oe.el.querySelector(".fb3d-what").textContent=Oe.readyLate?"":`You can continue with ${t.what||"the diagram"}.`,Oe.el.querySelector(".fb3d-retry").textContent=e}function q_(){let i=Oe.opts;j_();let e=document.createElement("section");e.id="fb3d",e.className="fb3d "+(i.cls||""),e.setAttribute("aria-label","3D view unavailable"),e.hidden=!0,e.innerHTML=`<div class="fb3d-bar" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.5v5M12 17v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <p><b class="fb3d-why"></b> <span class="fb3d-what"></span></p><button type="button" class="fb3d-retry">Retry 3D</button></div>
    <p class="fb3d-note" role="status" hidden></p><div class="fb3d-alt"></div>`,(i.host||i.stage?.parentElement||document.body).appendChild(e),Oe.el=e,e.querySelector(".fb3d-retry").addEventListener("click",X_)}function X_(){let i=Oe.el.querySelector(".fb3d-note");if(Oe.retries++,Oe.readyLate)return Oe.readyLate=!1,G_();if((Oe.reason==="gl"||Oe.reason==="lost")&&!Ip()){i.hidden=!1,i.textContent=`Tried again${Oe.retries>1?` (${Oe.retries} times)`:""}: this browser still can\u2019t start 3D graphics (WebGL). Everything below keeps working. Turning on hardware acceleration in the browser\u2019s settings, or another browser, may help.`;return}i.hidden=!1,i.textContent="Starting the 3D view again\u2026",Y_(),setTimeout(()=>location.reload(),60)}function Y_(){let i=[];document.querySelectorAll("input[id], textarea[id], select[id]").forEach(e=>{e.type==="password"||e.type==="file"||e.closest("#fb3d")||(e.type==="checkbox"||e.type==="radio"?i.push({id:e.id,checked:e.checked}):e.value!==e.defaultValue&&i.push({id:e.id,value:e.value}))});try{sessionStorage.setItem(z_,JSON.stringify({page:Oe.opts?.page,href:location.href,at:Date.now(),inputs:i,focus:document.activeElement?.id||null}))}catch{}}function j_(){if(document.getElementById("fb3d-css"))return;let i=document.createElement("style");i.id="fb3d-css",i.textContent=`
.fb3d-on canvas.fb3d-stub{display:none!important}
.fb3d{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;gap:10px;padding:14px;box-sizing:border-box;overflow:auto;background:#EEF1F3;color:#18232B;font-family:Archivo,"Segoe UI",system-ui,sans-serif}
.fb3d[hidden]{display:none}
.fb3d-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid #D5DBDE;border-left:5px solid #FF5E1A;border-radius:10px;padding:10px 12px;box-shadow:0 2px 10px rgba(16,32,44,.08)}
.fb3d-bar svg{width:22px;height:22px;color:#D94A0C;flex:none}
.fb3d-bar p{margin:0;flex:1 1 240px;font-size:.95rem;line-height:1.4}
.fb3d-bar b{font-weight:700}
.fb3d-retry{font:inherit;font-weight:700;font-size:.92rem;background:#18232B;color:#fff;border:0;border-radius:8px;padding:9px 14px;cursor:pointer;min-height:40px}
.fb3d-retry:hover{background:#2A3A46}.fb3d-retry:focus-visible{outline:3px solid #1D5FA8;outline-offset:2px}
.fb3d-note{margin:0;font-size:.88rem;color:#52626A;background:#fff;border-radius:8px;padding:8px 12px}
.fb3d-alt{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:10px}
.fb3d-alt .fb-card{background:#fff;border:1px solid #D5DBDE;border-radius:10px;padding:12px 14px}
.fb3d-alt h3{margin:0 0 6px;font-size:1rem}
.fb3d-alt p{margin:0 0 6px;line-height:1.45;font-size:.93rem}
.fb3d-alt .fb-need{border-left:4px solid #8A6400;background:#FFF8E1}
.fb3d-alt button.fb-go{font:inherit;font-weight:700;background:#FF5E1A;color:#14181B;border:0;border-radius:8px;padding:8px 13px;cursor:pointer;min-height:38px}
.fb3d-alt button.fb-go.ghost{background:#fff;color:#18232B;border:1px solid #D5DBDE}
.fb3d-alt figure{margin:0}
.fb3d-alt figcaption{font-size:.85rem;color:#52626A;margin-top:4px}
@media (max-width:760px){.fb3d{padding:10px;gap:8px}.fb3d-bar{padding:8px 10px}.fb3d-bar p{font-size:.9rem}}
`,document.head.appendChild(i)}var ps=i=>document.querySelector(i),Un=(i=0,e=0,t=0)=>new F(i,e,t),bo=Math.PI/180,ml=window.__AA_MODELS||"../walkaround/models/",Fp=matchMedia("(prefers-reduced-motion: reduce)").matches,wo=1.552,Mo=.0254,xr=i=>-(wo+i*Mo);function Np({onPick:i,onReady:e,onError:t,bounds:n,antialias:s=!0,keepExtra:r=[]}={}){Lp();let o=Pp({antialias:s,powerPreference:"high-performance",preserveDrawingBuffer:!0});o.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),o.toneMapping=Fh,o.toneMappingExposure=.95,o.outputColorSpace=St,o.autoClear=!1,o.localClippingEnabled=!0,o.shadowMap.enabled=!0,o.shadowMap.type=Dh,ps("#stage").appendChild(o.domElement);let a=new ir,l=new ir;a.fog=new Ra(yo,55e-6),l.fog=new Ca(yo,600,5200);let c=new jt(35,1,1.5,9e4),h=new jt(35,1,.05,6e3),u=Mp();a.add(u.group,u.sky),a.add(new fo("#CFE3FF","#7C8A5A",.9));let d=new us("#FFF1DC",2.4);a.add(d);let f=new ir;f.add(Sp());let g=new Ge(new Ha(3e3,32),new Bt({color:"#7F8A5E"}));g.rotation.x=-Math.PI/2,g.position.y=-60,f.add(g);{let Q=new nr(o);l.environment=Q.fromScene(f,.02).texture,Q.dispose()}l.add(new fo("#E2E8EE","#8E9A7A",.95));let m=new us("#FFF1DC",3);m.castShadow=!0,m.shadow.mapSize.set(2048,2048),m.shadow.bias=-3e-4,m.shadow.normalBias=.02,Object.assign(m.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:5,far:70}),l.add(m,m.target);let p=new cr("#FFF6EA",0,9,1.2);l.add(p);let x=new Nt;l.add(x);let w=Un(-2.75,1.45,0),M={x:-137.5,z:-214,h:1.45,hdg:Math.PI/2},v=null,R=null,S=null,b={},E={},_={},y=new Map,I=(Q,oe,xe)=>R?R.localToWorld(Un(Q,oe,xe)):Un(Q,oe,xe),L=(Q,oe=1,xe=0)=>I(xe,oe,xr(Q));async function N(){S=await fetch(ml+"c172s-loading.json").then(ie=>{if(!ie.ok)throw new Error("manifest "+ie.status);return ie.json()});let Q=[...S.cutaway.hide_nodes,...S.cutaway.hide_nodes_only_in_published_model,"Seat_Pilot","Seat_Copilot","Seat_Pilot_Back","Seat_Copilot_Back","Seat_Rear_Bench","Seat_Rear_Bench_Back","Cabin_Liner_R",/^Livery_Name_/,...r],[oe,xe]=await Promise.all([lp({base:ml,keep:Q}),(async()=>{let ie=new fr().setDecoderPath(ml+"draco/"),Me=await new dr().setDRACOLoader(ie).loadAsync(ml+"c172s-loading.glb");return ie.dispose(),Me})()]);v=oe,x.add(v.group),v.group.position.copy(w).negate(),R=v.byName("C172S");for(let[ie,Me]of Object.entries(S.rig_for_seated_people))ie!=="why"&&(v.P[ie]=v.T[ie]=Me);v.wake(),v.step(1e-4,0),x.updateMatrixWorld(!0);let Ve=xe.scene;Ve.traverse(ie=>{ie.name&&(b[ie.name]=ie);for(let Me of ie.isMesh?[].concat(ie.material):[])Me.name==="Livery_Magenta"&&Me.color.set("#ff5a14")}),R.add(Ve),Ve.updateMatrixWorld(!0);for(let ie of S.anchors){let Me=b[ie.node];if(!Me)continue;(ie.attach_to==="C172S"?R:v.byName(ie.attach_to)||R).add(Me),Me.position.fromArray(ie.local_position),Me.quaternion.fromArray(ie.local_quaternion),Me.scale.set(1,1,1),E[ie.id]=Me,Me.userData.anchor=ie}for(let ie of S.zones){let Me=b[ie.node];if(!Me||!ie.attach_to||!ie.local_matrix_identity)continue;let De=v.byName(ie.attach_to);De&&(De.add(Me),Me.position.set(0,0,0),Me.quaternion.identity(),Me.scale.set(1,1,1))}for(let ie of S.loads){let Me=b[ie.node];Me&&(_[ie.id]=Me,Me.userData.load=ie)}for(let ie of Object.values(_))ie.traverse(Me=>{for(let De of Me.isMesh?[].concat(Me.material):[])De.name==="WB_Bag_Hero"&&De.color.set("#1d6fd0")});Ve.traverse(ie=>{if(!ie.isMesh)return;ie.castShadow=!/^WB_(Zone|Boundary|Cut)/.test(P(ie)),ie.receiveShadow=!0;let Me=P(ie);if(/^WB_(Zone|Boundary)/.test(Me)){let De=new Bt({color:O(Me),transparent:!0,opacity:0,depthWrite:!1,side:Vt,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,toneMapped:!1});ie.material=De,y.set(ie,De),ie.renderOrder=6}});for(let ie of["L","R"]){let Me=b["WB_Fuel_Tank_"+ie];if(!Me)continue;let De=Me.isMesh?Me:Me.getObjectsByProperty("isMesh",!0)[0];if(!De)continue;let ct=new Vn(Un(0,-1,0),0);$.push(ct);let ht=new Vi({color:"#2F8FD8",transparent:!0,opacity:.85,roughness:.35,clippingPlanes:[ct],depthWrite:!0}),tt=new Bt({color:"#2F8FD8",transparent:!0,opacity:.14,depthWrite:!1,toneMapped:!1});De.material=ht,De.castShadow=!1;let pt=new Ge(De.geometry,tt);pt.raycast=()=>{},pt.renderOrder=7,De.add(pt);let Ot=new Hi(new oo(De.geometry,30),new yi({color:"#1D5FA8",transparent:!0,opacity:.55}));Ot.raycast=()=>{},De.add(Ot),H.push({mesh:De,plane:ct,box:null})}for(let ie of S.cutaway.show_nodes)b[ie.node]&&(b[ie.node].visible=!1);K(),U(),x.updateMatrixWorld(!0);for(let ie of H)ie.mesh.geometry.computeBoundingBox();W("exterior",{instant:!0}),o.compile(a,c),o.compile(l,h),It=!0,e?.()}let P=Q=>{for(let oe=Q;oe;oe=oe.parent)if(oe.name&&/^WB_/.test(oe.name))return oe.name;return Q.name||""};function O(Q){return/Baggage_1/.test(Q)?"#0E9F6E":/Baggage_2|Boundary/.test(Q)?"#C25E0C":/Rear/.test(Q)?"#7A4DB3":"#1D5FA8"}let $=[],H=[],D=null,j=null;function K(){let Q=new Nt,oe=[],xe=.62,Ve=.55;oe.push(xe,Ve,xr(-10),xe,Ve,xr(150));for(let De=-10;De<=150;De+=10)oe.push(xe,Ve,xr(De),xe,Ve+(De%50===0?.07:.04),xr(De));let ie=new bt;ie.setAttribute("position",new xt(oe,3));let Me=new Hi(ie,new yi({color:"#18232B",depthTest:!1,transparent:!0,opacity:.85}));Me.renderOrder=20,Q.add(Me),Q.visible=!1,R.add(Q),D=Q}function U(){let Q=new Ge(new er(1.5,1.5),new Bt({color:"#FF5E1A",transparent:!0,opacity:.18,depthWrite:!1,side:Vt,toneMapped:!1}));Q.rotation.y=Math.PI/2,Q.rotation.y=0,Q.position.set(0,1.05,xr(0)),Q.renderOrder=8,Q.visible=!1,R.add(Q),j=Q;let oe=new Hi(new oo(Q.geometry),new yi({color:"#FF5E1A"}));Q.add(oe)}let se={pilot:"pilot",front:"front_passenger",rearL:"rear_passenger_l",rearR:"rear_passenger_r"},ge={b1:"baggage_1",b2:"baggage_2"},X=["ramp_1","ramp_2","ramp_3"],Y=null;function de(Q){if(!v){Y=Q;return}Y=Q;for(let[ie,Me]of Object.entries(se)){let De=_[Me];De&&(De.visible=(Q.seats[ie]||0)>0)}let oe={b1:[],b2:[],ramp:[]};for(let ie of Q.bags){let Me="bag_"+ie.id,De=_[Me];if(De){if(ie.at==="ramp"&&!(ie.lb>0)){De.visible=!1;continue}De.visible=!0,oe[ie.at in oe?ie.at:"ramp"].push(De)}}for(let ie of["b1","b2"]){let Me=oe[ie],De=E[ge[ie]];if(!De)continue;let ct=Me.map(pt=>{pt.position.set(0,0,0);let Ot=new Gt().setFromObject(pt);return Math.max(.2,Ot.max.x-Ot.min.x)}),tt=-ct.reduce((pt,Ot)=>pt+Ot+.04,-.04)/2;Me.forEach((pt,Ot)=>{De.add(pt),pt.position.set(tt+ct[Ot]/2,0,0),pt.quaternion.identity(),tt+=ct[Ot]+.04})}oe.ramp.forEach((ie,Me)=>{let De=E[X[Me%3]];De&&(De.add(ie),ie.position.set(0,0,0),ie.quaternion.identity())});let xe=Q.showFuelGal!=null?Q.showFuelGal:Q.fuelGal,Ve=mr(xe/53,0,1);x.updateMatrixWorld(!0);for(let ie of H){let Me=ie.mesh.geometry.boundingBox.clone().applyMatrix4(ie.mesh.matrixWorld),De=Me.min.y+(Me.max.y-Me.min.y)*(Ve<=0?-.01:.04+.96*Ve);ie.plane.constant=De,ie.mesh.visible=fe}ze=!0}let fe=!0,le={front:["WB_Zone_Pilot_Seat","WB_Zone_Pilot_Seat_Back","WB_Zone_Front_Passenger_Seat","WB_Zone_Front_Passenger_Seat_Back"],rear:["WB_Zone_Rear_Seat","WB_Zone_Rear_Seat_Back"],b1:["WB_Zone_Baggage_1_Floor","WB_Zone_Baggage_1_Wall"],b2:["WB_Zone_Baggage_2_Floor","WB_Zone_Baggage_2_Wall","WB_Boundary_Station_108"],fuel:[]},Ae=null,Re=[],Ne=!0;function re(Q,{soft:oe=[],still:xe=!1}={}){Ae=Q,Re=oe,Ne=!xe,ze=!0}function ue(Q){let oe=Fp||!Ne?.5:.36+.18*Math.sin(Q*4);for(let[xe,Ve]of Object.entries(le)){let ie=xe===Ae,Me=Re.includes(xe);for(let De of Ve){let ct=b[De];ct&&ct.traverse(ht=>{let tt=y.get(ht);tt&&(tt.opacity=ie?oe:Me?.22:0)})}}for(let xe of H)xe.mesh.material.emissive?.setHex(Ae==="fuel"?670314:0)}let k=!1,Be=new Bt({visible:!1}),me=new Map;function ke(Q){if(!v||k===Q)return;k=Q;let oe=xe=>{let Ve=xe.isMesh?[xe]:xe.children.filter(ie=>ie.isMesh&&ie.userData.part===xe.name);for(let ie of Ve)Q?(me.has(ie)||me.set(ie,ie.material),ie.material=Be):me.has(ie)&&(ie.material=me.get(ie),me.delete(ie))};for(let xe of[...S.cutaway.hide_nodes,...S.cutaway.hide_nodes_only_in_published_model]){let Ve=v.byName(xe);Ve&&oe(Ve)}for(let xe of S.cutaway.show_nodes)b[xe.node]&&(b[xe.node].visible=Q)}let he={spec:null,name:"",tw:null,orbit:{yaw:0,pitch:0}};function B(Q){if(!S)return null;let oe=S.views.find(xe=>xe.node==={exterior:"WB_View_Exterior_Loading",cabin:"WB_View_Cabin",baggage:"WB_View_Baggage",side:"WB_View_Side_Cutaway"}[Q]);return Q==="profile"?{pos:[12,1.25,-2.75],target:[0,1.25,-2.75],fov:20,ortho:7.8,cutaway:!0,fuel:!0,rig:{}}:Q==="hero"?{pos:[4.6,2.1,-8.2],target:[0,1,-3],fov:38,cutaway:!1,fuel:!0,rig:{door_L:1,baggage_door:1}}:oe?{pos:oe.position,target:oe.target,fov:oe.fov_vertical_deg,ortho:oe.ortho_width_m,cutaway:oe.cutaway,fuel:oe.show_fuel,rig:oe.rig_props}:null}function W(Q,{instant:oe=!1}={}){let xe=B(Q);if(!xe)return;let Ve=he.spec;he.spec=xe,he.name=Q,he.orbit.yaw=he.orbit.pitch=0,ke(!!xe.cutaway),fe=xe.fuel!==!1;for(let ie of H)ie.mesh.visible=fe;for(let ie of["door_L","baggage_door"])v.set(ie,xe.rig?.[ie]?1:0);if(D.visible=(Q==="side"||Q==="profile")&&A,ze=!0,!Ve||oe||Fp){he.tw=null;return}he.tw={t:0,T:.7,from:Ve}}let A=!0,T={x:0,y:0,w:1,h:1};function z(){if(n){let tt=n();if(tt&&tt.w>40&&tt.h>40){Object.assign(T,tt);return}}let Q=innerWidth,oe=innerHeight,xe=Q<=760,Ve=0,ie=0,Me=Q,De=oe;for(let tt of[ps("#panel"),ps("#start"),ps("#book")]){if(!tt||tt.hidden)continue;let pt=tt.getBoundingClientRect();pt.width<2||(!xe&&pt.left>Q*.4?Me=Math.min(Me,pt.left-8):xe&&(De=Math.min(De,pt.top-4)))}let ct=ps("#dock");if(ct&&!ct.hidden&&!xe){let tt=ct.getBoundingClientRect();tt.height>2&&(De=Math.min(De,tt.top-6))}let ht=ps("#title")?.getBoundingClientRect();ht&&(ie=Math.max(ie,ht.bottom+4)),Me-Ve<160&&(Ve=0,Me=Q),De-ie<110&&(De=Math.max(De,ie+110)),Object.assign(T,{x:Ve,y:ie,w:Me-Ve,h:De-ie})}function Z(Q,oe=T){let xe=I(...Q.pos),Ve=I(...Q.target),ie=he.orbit;if(ie.yaw||ie.pitch){let ht=xe.clone().sub(Ve);ht.applyAxisAngle(Un(0,1,0),ie.yaw);let tt=Un().crossVectors(Un(0,1,0),ht).normalize();ht.applyAxisAngle(tt,ie.pitch),xe.copy(Ve).add(ht)}let Me=Math.max(.3,oe.w/oe.h);if(Q.ortho){let ht=xe.clone().sub(Ve).normalize(),tt=40,pt=Ve.clone().addScaledVector(ht,tt),Ot=Q.ortho/2,nn=Math.max(Ot/Me,.95);return{eye:pt,at:Ve,fov:2*Math.atan(nn/tt)/bo}}let De=2*Math.atan(Math.tan(Q.fov*bo/2)*(16/9)),ct=2*Math.atan(Math.tan(De/2)/Me)/bo;return{eye:xe,at:Ve,fov:mr(Math.max(Q.fov,ct),10,80)}}let te=Q=>Q<.5?4*Q*Q*Q:1-Math.pow(-2*Q+2,3)/2;function J(Q){if(!he.spec)return;let oe=Z(he.spec);if(he.tw){he.tw.t=Math.min(he.tw.T,he.tw.t+Q);let C=te(he.tw.t/he.tw.T),G=Z(he.tw.from);oe={eye:G.eye.lerp(oe.eye,C),at:G.at.lerp(oe.at,C),fov:mp(G.fov,oe.fov,C)},he.tw.t>=he.tw.T&&(he.tw=null)}let xe=he.orbit;ve||(xe.yaw*=Math.exp(-Q*.7),xe.pitch*=Math.exp(-Q*.7),Math.abs(xe.yaw)<1e-4&&(xe.yaw=0),Math.abs(xe.pitch)<1e-4&&(xe.pitch=0));let Ve=innerWidth,ie=innerHeight,Me=T,De=Me.x+Me.w/2,ct=Me.y+Me.h/2,ht=2*Math.max(De,Ve-De),tt=2*Math.max(ct,ie-ct),pt=ht/2-De,Ot=tt/2-ct,nn=Me.h/2/Math.tan(oe.fov/2*bo),Ai=mr(2*Math.atan(tt/2/nn)/bo,.5,120);for(let C of[c,h])C.position.copy(oe.eye),C.up.set(0,1,0),C.lookAt(oe.at),C.fov=Ai,C.aspect=ht/tt,C.setViewOffset(ht,tt,pt,Ot,Ve,ie),C.updateProjectionMatrix(),C.updateMatrixWorld();h.near=he.spec.ortho?30:.05,h.far=he.spec.ortho?60:6e3,h.updateProjectionMatrix(),p.position.copy(oe.eye),p.intensity=he.spec.cutaway?1.6:0,p.distance=he.spec.ortho?60:9}let be=o.domElement,ve=null;be.addEventListener("pointerdown",Q=>{ve={x:Q.clientX,y:Q.clientY,x0:Q.clientX,y0:Q.clientY},be.setPointerCapture(Q.pointerId)}),be.addEventListener("pointermove",Q=>{if(!ve){Ee(Q);return}if(he.spec?.ortho)return;let oe=he.orbit;oe.yaw=mr(oe.yaw-(Q.clientX-ve.x)*.005,-.8,.8),oe.pitch=mr(oe.pitch+(Q.clientY-ve.y)*.004,-.35,.45),ve.x=Q.clientX,ve.y=Q.clientY});let Pe=Q=>{let oe=ve;if(ve=null,!oe||Q.type!=="pointerup"||Math.hypot(Q.clientX-oe.x0,Q.clientY-oe.y0)>7)return;let xe=ce(Q.clientX,Q.clientY);xe&&i?.(xe)};be.addEventListener("pointerup",Pe),be.addEventListener("pointercancel",Pe);let nt=new Qa;function ce(Q,oe){if(!v)return null;let xe=new _e(Q/innerWidth*2-1,-(oe/innerHeight)*2+1);nt.setFromCamera(xe,h);let Ve=[];for(let ie of Object.values(_))ie.visible&&Ve.push(ie);for(let ie of Object.values(le))for(let Me of ie)b[Me]&&Ve.push(b[Me]);for(let ie of H)ie.mesh.visible&&Ve.push(ie.mesh);for(let ie of["Seat_Pilot","Seat_Copilot","Seat_Rear_Bench"]){let Me=v.byName(ie);Me&&Ve.push(Me)}for(let ie of nt.intersectObjects(Ve,!0)){let Me=P(ie.object),De=ie.object.userData.part||"",ct=null;for(let ht=ie.object;ht&&!ct;ht=ht.parent)ct=ht.userData.load||null;if(ct){if(ct.id.startsWith("bag_"))return{kind:"bag",id:ct.id.slice(4)};let ht=Object.keys(se).find(tt=>se[tt]===ct.id);if(ht)return{kind:"seat",id:ht}}if(/Fuel_Tank/.test(Me))return{kind:"station",id:"fuel"};for(let[ht,tt]of Object.entries(le))if(tt.includes(Me))return{kind:"station",id:ht,point:ie.point.clone()};if(/Seat_Pilot/.test(De))return{kind:"seat",id:"pilot"};if(/Seat_Copilot/.test(De))return{kind:"seat",id:"front"};if(/Seat_Rear/.test(De))return{kind:"seat",id:R.worldToLocal(ie.point.clone()).x>0?"rearL":"rearR"}}return null}function Ee(Q){if(Q.pointerType==="touch")return;let oe=ce(Q.clientX,Q.clientY);be.style.cursor=oe?"pointer":""}let Je=ps("#labels"),Ze=new Map,ze=!0;function dt(Q,oe){let xe=Ze.get(Q);if(!oe){xe&&(xe.el.remove(),Ze.delete(Q));return}if(!xe){let Ve=document.createElement(oe.button?"button":"div");oe.button&&(Ve.type="button"),Ve.className="lbl",Je.appendChild(Ve),xe={el:Ve},Ze.set(Q,xe),oe.button&&Ve.addEventListener("click",()=>xe.onClick?.())}xe.html!==oe.html&&(xe.el.innerHTML=oe.html,xe.html=oe.html),xe.el.className="lbl "+(oe.cls||""),xe.at=oe.at,xe.side=oe.side||"up",xe.onClick=oe.onClick,xe.dy=oe.dy||0,oe.label&&xe.el.setAttribute("aria-label",oe.label)}let rt=Q=>{for(let oe of[...Ze.keys()])(!Q||oe.startsWith(Q))&&dt(oe,null)},mt=Un();function V(){let Q=[];for(let oe of Ze.values()){let xe=typeof oe.at=="function"?oe.at():oe.at;if(!xe){oe.el.hidden=!0;continue}mt.copy(xe).project(h);let Ve=(mt.x*.5+.5)*innerWidth,ie=(-mt.y*.5+.5)*innerHeight+oe.dy,Me=mt.z<1&&Ve>T.x-10&&Ve<T.x+T.w+10&&ie>T.y-6&&ie<T.y+T.h+6;if(oe.el.hidden=!Me,!Me)continue;(!oe.w||oe.sized!==oe.html)&&(oe.w=oe.el.offsetWidth,oe.h=oe.el.offsetHeight,oe.sized=oe.html);let De=oe.w,ct=oe.h,ht=oe.side==="down"?1:-1,tt=Ve-De/2,pt=oe.side==="down"?ie+8:oe.side==="center"?ie-ct/2:ie-ct-8,Ot=!1;for(let nn=0;nn<5&&Q.some(Ai=>tt<Ai.r+3&&tt+De>Ai.l-3&&pt<Ai.b+2&&pt+ct>Ai.t-2);nn++)pt+=ht*(ct+4),Ot=!0;Q.push({l:tt,r:tt+De,t:pt,b:pt+ct}),oe.el.style.transform=`translate(${Math.round(tt)}px, ${Math.round(pt)}px)`,oe.el.dataset.side=oe.side,oe.el.classList.toggle("nudged",Ot)}}function Le(Q,oe=0){let xe=E[Q];return xe?xe.getWorldPosition(Un()).add(Un(0,oe,0)):null}function ae(Q,oe=0){let xe=_[Q];if(!xe||!xe.visible)return null;let Ve=new Gt().setFromObject(xe);if(Ve.isEmpty())return null;let ie=Ve.getCenter(Un());return ie.y=Ve.max.y+oe,ie}function pe(Q){if(!v)return null;let oe=v.partBox(Q);return oe.isEmpty()?null:oe.getCenter(Un())}let Fe=new Ja,Ie=0,et=0,It=!1,Xt=!1;function vt(){if(requestAnimationFrame(vt),Xt){Fe.getDelta();return}let Q=Math.min(Fe.getDelta(),.1);Ie+=Q,v&&(v.step(Q,Ie),ue(Ie)),z(),J(Q),u.update(Q,{x:M.x,z:M.z,alt:M.h,hdg:M.hdg},c.position,Ie),m.position.copy(x.position).addScaledVector(u.sunScene,30),m.target.position.copy(x.position),d.position.copy(u.sunScene).multiplyScalar(1e3),l.environmentRotation.y=M.hdg;let oe=u.uniforms,xe=m.shadow.map;xe&&(oe.uShMap.value=xe.texture,oe.uShMat.value.copy(m.shadow.matrix)),oe.uShOn.value.set(xe?.85:0,1+M.h*.75),oe.uJet.value.w=0,o.clear(),o.render(a,c),o.clearDepth(),o.render(l,h),V(),et++,It&&et>1&&!gn&&(gn=!0,Dp())}let gn=!1;function Rn(){o.setSize(innerWidth,innerHeight,!1)}return addEventListener("resize",Rn),Rn(),vt(),N().catch(Q=>{console.error(Q),t?.(Q)}),{get ready(){return It},get frames(){return et},get viewName(){return he.name},get moving(){return!!he.tw},get cutaway(){return k},get np(){return v},nodes:b,anchors:E,loads:_,fuelTanks:H,free:T,renderer:o,nearCam:h,setLoading:de,highlight:re,view:W,setLabel:dt,clearLabels:rt,anchorPos:Le,loadPos:ae,partPoint:pe,atStation:L,M:I,ruler(Q){A=Q,D&&(D.visible=Q&&(he.name==="side"||he.name==="profile"))},datum(Q){j&&(j.visible=!!Q)},finishCamera(){he.tw&&(he.tw.t=he.tw.T,J(0))},project(Q){return mt.copy(Q).project(h),{x:(mt.x*.5+.5)*innerWidth,y:(-mt.y*.5+.5)*innerHeight,on:mt.z<1}},pickAt:ce,get time(){return Ie},pause(Q){Xt=!!Q},get paused(){return Xt},video:{craft:x,sim:M,world:u,sun:m,nodes:b,anchors:E,loads:_,setCutaway:ke,highlight:re,draw({dt:Q=0,t:oe=0,eye:xe,at:Ve,fov:ie=35,w:Me=1920,h:De=1080,fillLight:ct=0,farNear:ht=1.5}){let tt=o.getSize(new _e);(tt.x!==Me||tt.y!==De)&&o.setSize(Me,De,!1),v&&(v.step(Q,oe),ue(oe)),c.near=ht;for(let nn of[c,h])nn.position.copy(xe),nn.up.set(0,1,0),nn.lookAt(Ve),nn.fov=ie,nn.aspect=Me/De,nn.clearViewOffset(),nn.updateProjectionMatrix(),nn.updateMatrixWorld();h.near=.05,h.far=6e3,h.updateProjectionMatrix(),p.position.copy(xe),p.intensity=ct,p.distance=9,u.update(Q,{x:M.x,z:M.z,alt:M.h,hdg:M.hdg},c.position,oe),m.position.copy(x.position).addScaledVector(u.sunScene,30),m.target.position.copy(x.position),d.position.copy(u.sunScene).multiplyScalar(1e3),l.environmentRotation.y=M.hdg;let pt=u.uniforms,Ot=m.shadow.map;Ot&&(pt.uShMap.value=Ot.texture,pt.uShMat.value.copy(m.shadow.matrix)),pt.uShOn.value.set(Ot?.85:0,1+M.h*.75),pt.uJet.value.w=0,o.clear(),o.render(a,c),o.clearDepth(),o.render(l,h)}}}}var Up=i=>Math.max(0,Math.min(1,i)),ye=(i,e,t)=>t<=e?i>=e?1:0:Up((i-e)/(t-e)),we=i=>i<=0?0:i>=1?1:i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,Fu=i=>i<=0?0:i>=1?1:1-Math.pow(1-i,3),yt=(i,e,t)=>i+(e-i)*t;var Si=null,gl=null,hn=(i=0,e=0,t=0)=>new F(i,e,t);function ms(){return gl||(gl=new Promise((i,e)=>{Si=Np({antialias:!/[?&]noaa\b/.test(location.search),keepExtra:[/^Livery_Registration/],bounds:()=>({x:0,y:0,w:1920,h:1080}),onReady:()=>{Si.pause(!0),Si.ruler(!1),Si.datum(!1),Si.np.root.traverse(n=>{/^Livery_Registration/.test(n.name)&&(n.visible=!1)}),i(Si)},onError:e}),Si.pause(!0),Si.renderer.domElement.classList.add("dm-3d")}),gl)}function So(i){let e=Si.renderer.domElement;return i.prepend(e),e}function gs(i,e){i&&(i.visible=e>.002,i.traverse(t=>{t.isMesh&&(t.userData.ownMat||(t.material=t.material.clone(),t.userData.ownMat=!0),t.material.transparent=e<.999,t.material.opacity=e,t.material.depthWrite=e>.5,t.castShadow=e>.5)}))}function si(i,e,t){let n=i.np;!n||!(e in n.P)||(n.P[e]=n.T[e]=t,n.wake())}function yr(i,e){let t=i.np.byName("C172S");t.updateMatrixWorld(!0),e.updateMatrixWorld(!0);let n=new We().copy(t.matrixWorld).invert().multiply(e.matrixWorld),s=hn(),r=new Mn,o=hn();return n.decompose(s,r,o),{p:s,q:r}}var Z_={pilot:0,front:0,rearL:0,rearR:0};function K_(i,e,t){return{eye:i.M(...e),at:i.M(...t)}}var Bp=(i,e,t)=>i.map((n,s)=>n+(e[s]-n)*t),Op={id:"ramp-load",title:"SCENE: loading on the ramp (3D)",duration:6.6,kind:"3d",async setup(i,e){let t=await ms();i.innerHTML='<div class="dm dm3"></div>',So(i);let n=t.video,r=e.scenario.fixIt.challenges.find(u=>u.id==="fx-tail").bags.map(u=>u.id);t.setLoading({seats:Z_,bags:r.map(u=>({id:u,lb:1,at:"ramp"})),fuelGal:20});let o=Object.fromEntries(r.map(u=>[u,yr(t,n.loads["bag_"+u])]));t.setLoading({seats:{pilot:1,front:0,rearL:1,rearR:1},bags:r.map(u=>({id:u,lb:1,at:"b1"})),fuelGal:20});let a=Object.fromEntries(r.map(u=>[u,yr(t,n.loads["bag_"+u])])),l=t.np.byName("C172S");for(let u of r){let d=n.loads["bag_"+u];l.add(d)}si(t,"door_L",1),si(t,"baggage_door",1),si(t,"prop_angle",32);let c={rearL:n.loads.rear_passenger_l,rearR:n.loads.rear_passenger_r,pilot:n.loads.pilot},h={rearL:[.7,1.5],rearR:[1.4,2.2],bag:[[2.2,3.3],[3.3,4.4],[4.4,5.5]]};return this.seek=u=>{gs(c.pilot,1),gs(c.rearL,we(ye(u,...h.rearL))),gs(c.rearR,we(ye(u,...h.rearR))),r.forEach((g,m)=>{let p=n.loads["bag_"+g],x=we(ye(u,...h.bag[m])),w=o[g],M=a[g];p.position.copy(w.p).lerp(M.p,x),p.position.y+=Math.sin(Math.PI*x)*.55,p.quaternion.copy(w.q).slerp(M.q,x)});let d=we(u/this.duration),f=K_(t,Bp([6.4,2.3,-10.6],[3.9,1.85,-6.6],d),Bp([.3,1,-3.1],[.15,1.08,-3.35],d));n.draw({dt:1/30,t:u,...f,fov:36+4*d})},this}},$p={id:"liftoff",title:"SCENE: liftoff (3D)",duration:5.9,kind:"3d",async setup(i){let e=await ms();i.innerHTML='<div class="dm dm3"></div>',So(i);let t=e.video;e.setLoading({seats:{pilot:1,front:0,rearL:0,rearR:0},bags:[],fuelGal:30});for(let d of["bag_duffel","bag_carryon","bag_backpack"])t.loads[d]&&(t.loads[d].visible=!1);gs(t.loads.pilot,1),si(e,"door_L",0),si(e,"baggage_door",0);let n=-1180,s=24,r=2.2,o=1.3,a=1.8,l=d=>n+s*d+.5*r*d*d,c=d=>7.5*Math.PI/180*we(ye(d,o,o+1.2)),h=d=>d<=a?0:1.9*Math.pow(d-a,1.55),u=hn(-1072,2.4,-31);return this.seek=d=>{let f=l(d),g=1.45+h(d),m=c(d);Object.assign(t.sim,{x:f,z:0,h:g,hdg:0}),t.craft.rotation.set(0,0,m),t.craft.position.set(0,(d<=a,Math.sin(m)*.9),0),si(e,"prop_angle",d*30*37%360);let p=u.clone().sub(hn(f,g,0)),x=hn(2.5+3*Fu(ye(d,0,5.9)),.3,0);t.draw({dt:1/30,t:d,eye:p,at:x,fov:31})},this}};var vr={x:70,y:128,w:1780,h:730},J_="Training only. Not for actual flight planning or navigation.",zp={id:"tour",title:"TEACH: a tour of the real page",duration:10,kind:"2d",async setup(i,e,t){this.duration=t.duration||this.duration,t.store&&localStorage.setItem("aviation-academy-planning-v1",JSON.stringify(t.store));let n=t.vw||1600,s=t.vh||900,r=1920/n;i.innerHTML=`<div class="dm tour"><div class="tv"><iframe title="page" src="../${t.page||"#/1"}" style="width:${n}px;height:${s}px"></iframe></div>
      <div class="veil"><i></i><i></i><i></i><i></i><b class="ring"></b></div><p class="dm-train">${J_}</p></div>`;let o=i.querySelector("iframe"),a=i.querySelector(".tv"),l=i.querySelector(".veil"),c=[...l.querySelectorAll("i")],h=l.querySelector(".ring"),u=i.querySelector(".dm-train");await new Promise(D=>o.addEventListener("load",D,{once:!0}));let d=o.contentWindow,f=o.contentDocument;for(let D=0;D<200&&!d.__plan?.ready;D++)await new Promise(j=>setTimeout(j,50));await d.document.fonts?.ready,await new Promise(D=>setTimeout(D,400));let g=f.createElement("style");g.textContent="*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}.vids{display:none!important}"+(t.css||""),f.head.appendChild(g);let m=f.getElementById("view")||f.scrollingElement,p=(t.keys||[]).slice().sort((D,j)=>D.t-j.t),x=D=>D?f.querySelector(D):null,w=()=>({scroll:m.scrollTop,s:r,x:0,y:0});function M(D){if(!D)return{scroll:m.scrollTop,s:r,x:0,y:0};let j=x(D.sel);if(!j)throw new Error("tour: no element "+D.sel);let K=D.pad??20,U=j.getBoundingClientRect(),se=m.getBoundingClientRect(),ge=m.scrollTop+(U.top-se.top)-(D.top??24),X=m.scrollHeight-m.clientHeight,Y=Math.max(0,Math.min(X,ge)),de=m.scrollTop;m.scrollTop=Y;let fe=j.getBoundingClientRect();m.scrollTop=de;let le=fe.width+2*K,Ae=fe.height+2*K,Re=Math.min(vr.w/le,vr.h/Ae,D.max??2.2),Ne=vr.x+vr.w/2,re=vr.y+vr.h/2;return{scroll:Y,s:Re,x:Ne-Re*(fe.left+fe.width/2),y:re-Re*(fe.top+fe.height/2)}}let v=null,R=null,S=w(),b=S,E=S,_=-1,y=0,I=1.2,L=null,N=null,P=-9,O=new Set,$=new Map;function H(D,j,K){if(D.type==="chart"){let se=d.__plan?.route?.cv;if(!se)throw new Error("tour: no route chart on this page");if(!$.has(D)){let de={...se.v};se.fit(D.box,D.pad??.02),$.set(D,[de,{...se.v}]),Object.assign(se.v,de)}let[ge,X]=$.get(D),Y=we(ye(j,K.t,K.t+(D.dur||1.5)));return se.v.k=Math.exp(Math.log(ge.k)+(Math.log(X.k)-Math.log(ge.k))*Y),se.v.cx=ge.cx+(X.cx-ge.cx)*Y,se.v.cy=ge.cy+(X.cy-ge.cy)*Y,se.apply(),Y>=1}let U=x(D.sel);if(!U)throw new Error("tour: no element "+D.sel);if(D.type==="value"){let se=D.typing?Math.round(String(D.value).length*Math.min(1,(j-K.t)/D.typing)):String(D.value).length,ge=String(D.value).slice(0,se);return U.value!==ge&&(U.value=ge,U.dispatchEvent(new d.Event("input",{bubbles:!0}))),se>=String(D.value).length}if(D.type==="slide"){let se=we(ye(j,K.t,K.t+(D.dur||1))),ge=Math.round(D.from+(D.to-D.from)*se);return+U.value!==ge&&(U.value=String(ge),U.dispatchEvent(new d.Event("input",{bubbles:!0}))),j>=K.t+(D.dur||1)}return D.type==="click"?(U.click(),!0):D.type==="class"?(U.classList.toggle(D.cls,D.on!==!1),!0):D.type==="change"?(U.dispatchEvent(new d.Event("change",{bubbles:!0})),!0):(D.type==="focus"&&U.dispatchEvent(new d.FocusEvent("focus")),!0)}return this.seek=D=>{p.forEach((le,Ae)=>{le.t>D||((le.do||[]).forEach((Re,Ne)=>{let re=Ae+":"+Ne;O.has(re)||H(Re,D,le)&&O.add(re)}),Ae>_&&(_=Ae,"view"in le&&(b=S,E=M(le.view),y=le.t,I=le.move??1.2),"spot"in le&&(N=L,v=R,L=le.spot,P=le.t)))});let j=we(ye(D,y,y+I)),K=Math.exp(Math.log(b.s)+(Math.log(E.s)-Math.log(b.s))*j);S={scroll:b.scroll+(E.scroll-b.scroll)*j,s:K,x:b.x+(E.x-b.x)*j,y:b.y+(E.y-b.y)*j},m.scrollTop=S.scroll,a.style.transform=`translate(${S.x.toFixed(2)}px, ${S.y.toFixed(2)}px) scale(${S.s.toFixed(5)})`;let U=ye(D,y,y+I),se=U>0&&U<1&&I>.2?9*Math.pow(Math.sin(Math.PI*U),.6):0;a.style.filter=se>.05?`blur(${se.toFixed(2)}px)`:"";let ge=ye(D,P,P+.4),X=L?x(L):null;if(X){let le=X.getBoundingClientRect(),Ae=10,Re=S.x+S.s*le.left-Ae,Ne=S.y+S.s*le.top-Ae,re=S.x+S.s*le.right+Ae,ue=S.y+S.s*le.bottom+Ae;if(N&&v){let Be=we(ye(D,P,P+.6));[Re,Ne,re,ue]=[yt(v[0],Re,Be),yt(v[1],Ne,Be),yt(v[2],re,Be),yt(v[3],ue,Be)]}else v=null;(!N||ye(D,P,P+.6)>=1)&&(R=[Re,Ne,re,ue]);let k=N||P<=0?1:ge;c[0].style.cssText=`left:0;top:0;width:1920px;height:${Math.max(0,Ne)}px`,c[1].style.cssText=`left:0;top:${ue}px;width:1920px;height:${Math.max(0,1080-ue)}px`,c[2].style.cssText=`left:0;top:${Ne}px;width:${Math.max(0,Re)}px;height:${ue-Ne}px`,c[3].style.cssText=`left:${re}px;top:${Ne}px;width:${Math.max(0,1920-re)}px;height:${ue-Ne}px`,h.style.cssText=`left:${Re}px;top:${Ne}px;width:${re-Re}px;height:${ue-Ne}px`,l.style.opacity=k.toFixed(3)}else l.style.opacity=N?(1-ge).toFixed(3):"0",ge>=1&&(N=null);let Y=f.getElementById("notice"),de=Y?.getBoundingClientRect(),fe=de&&S.y+S.s*de.top>=0&&S.y+S.s*de.bottom<=1080&&S.s*de.width>900;u.style.opacity=fe?"0":"1"},this}};var Q_="Training only. Not for actual flight planning or navigation.",Ei=i=>String(i??"").replace(/[&<>]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[e]),Hp={id:"board",title:"TEACH: term cards and lists",duration:10,kind:"2d",async setup(i,e,t={}){this.duration=t.duration||this.duration;let n=(t.items||[]).map((u,d)=>({page:0,...u,i:d})).sort((u,d)=>u.t-d.t),s=[...new Set(n.map(u=>u.page))].sort((u,d)=>u-d),r=t.layout||"grid",o=t.cols||2;i.innerHTML=`<div class="dm board ${r}">
      <header class="dm-head"><p class="dm-kick">${Ei(t.kicker)}</p><h2 class="dm-title">${Ei(t.title)}</h2>${t.sub?`<p class="dm-sub">${Ei(t.sub)}</p>`:""}</header>
      ${s.map(u=>`<ol class="bd-page" data-page="${u}" style="--cols:${o}">${n.filter(d=>d.page===u).map(d=>`
        <li class="bd-card ${d.tone||""}" data-i="${d.i}">${d.big?`<span class="bd-big">${Ei(d.big)}</span>`:""}
          <div class="bd-txt"><b>${Ei(d.head)}</b>${d.body?`<p>${Ei(d.body)}</p>`:""}${d.num?`<p class="bd-num">${Ei(d.num)}</p>`:""}${d.tag?`<small>${Ei(d.tag)}</small>`:""}</div></li>`).join("")}</ol>`).join("")}
      <p class="dm-train">${Ei(t.train||Q_)}</p></div>`;let a=new Map([...i.querySelectorAll(".bd-card")].map(u=>[+u.dataset.i,u])),l=[...i.querySelectorAll(".bd-page")],c=s.map(u=>Math.min(...n.filter(d=>d.page===u).map(d=>d.t))),h=i.querySelector(".dm-head");return this.seek=u=>{h.style.opacity=we(ye(u,0,.5)).toFixed(3);let d=0;c.forEach((g,m)=>{u>=g-.2&&(d=m)}),l.forEach((g,m)=>{let p=m===0?1:we(ye(u,c[m]-.2,c[m]+.2)),x=m+1<c.length?1-we(ye(u,c[m+1]-.4,c[m+1]-.05)):1;g.style.opacity=Math.max(0,Math.min(p,x)).toFixed(3),g.style.visibility=m===d||m===d-1&&x>0?"visible":"hidden"});let f=null;for(let g of n)u>=g.t&&(f=g);t.out!=null&&u>=t.out&&(f=null);for(let g of n){let m=a.get(g.i),p=we(ye(u,g.t-.05,g.t+.35));m.style.opacity=p.toFixed(3),m.style.transform=`translateY(${((1-p)*18).toFixed(1)}px)`,m.classList.toggle("now",f===g),m.classList.toggle("seen",u>=g.t&&f!==g);let x=m.querySelector(".bd-num");x&&(x.style.opacity=we(ye(u,g.tn??g.t,(g.tn??g.t)+.3)).toFixed(3))}},this}};var _r=i=>Array.isArray(i)?i:[i.x||0,i.y??1,-(wo+Mo*i.st)],Nu=["duffel","carryon","backpack"],eb={pilot:"pilot",front:"front_passenger",rearL:"rear_passenger_l",rearR:"rear_passenger_r"},Uu=(i,e,t)=>i.map((n,s)=>n+(e[s]-n)*t);function Vp(i,e,t){if(!i.length)return null;let n=0;for(;n<i.length-1&&i[n+1].t<=e;)n++;let s=i[n],r=i[n+1];if(!r||e<=s.t)return t(s,s,0);let o=ye(e,s.t,r.t),a=r.ease==="linear"?o:we(o);return t(s,r,a)}var xl={id:"plane3d",title:"3D: the site's own Cessna, set by a settings file",duration:6,kind:"3d",async setup(i,e,t={}){this.duration=t.duration||this.duration;let n=await ms();i.innerHTML='<div class="dm dm3"><div class="p3-labels"></div>'+(t.rewind?'<div class="p3-rw" aria-hidden="true"><i></i><i></i></div>':"")+(t.phone?'<div class="p3-phone" aria-hidden="true"><div class="ph-body"><div class="ph-scr"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="dot"></i></div></div><span class="ph-buzz l"></span><span class="ph-buzz r"></span></div>':"")+"</div>";let s=So(i);s.style.filter=t.grade||"";let r=n.video,o=i.querySelector(".p3-labels"),a=t.load||{seats:{pilot:1,front:0,rearL:0,rearR:0},bags:[],fuelGal:30},l=t.moves||[],c={},h={};if(l.length){let _=Object.fromEntries((a.bags||[]).map(L=>[L.id,L.at])),y=Nu.map(L=>({id:L,lb:1,at:_[L]||"ramp"}));n.setLoading({...a,bags:y});for(let L of l)c[L.bag]=yr(n,r.loads["bag_"+L.bag]);n.setLoading({...a,bags:Nu.map(L=>({id:L,lb:1,at:(l.find(N=>N.bag===L)||{}).to||_[L]||"ramp"}))});for(let L of l)h[L.bag]=yr(n,r.loads["bag_"+L.bag]);let I=n.np.byName("C172S");for(let L of l)I.add(r.loads["bag_"+L.bag])}if(n.setLoading({...a,bags:(a.bags||[]).map(_=>({lb:1,..._}))}),l.length)for(let _ of l)r.loads["bag_"+_.bag].visible=!0;let u=new Set([...(a.bags||[]).map(_=>_.id),...l.map(_=>_.bag)]);for(let _ of Nu)r.loads["bag_"+_]&&(r.loads["bag_"+_].visible=u.has(_));let d={pilot:0,front:0,rearL:0,rearR:0,...a.seats||{}},f=Array.isArray(t.rig)?t.rig:Object.entries(t.rig||{}).map(([_,y])=>({k:_,t:[0,0],to:y})),g={door_L:0,baggage_door:0},m=Array.isArray(t.cutaway)?t.cutaway:[{t:0,on:!!t.cutaway}],p=t.zones||[],x={x:-137.5,z:-214,h:1.45,hdg:Math.PI/2,...t.place||{}},w=t.fly,M=(t.cam||[{t:0,pos:[4.6,2.1,-8.2],at:[0,1,-3],fov:38}]).slice().sort((_,y)=>_.t-y.t),v=(t.labels||[]).map(_=>{let y=document.createElement("div");return y.className="p3-label "+(_.kind||""),y.innerHTML=_.kind==="pivot"?`<i></i><span>${_.text}</span>`:`<span>${_.text}</span>`,o.appendChild(y),{..._,el:y}}),R=i.querySelector(".p3-rw"),S=i.querySelector(".p3-phone"),b=(t.parts||[]).map(_=>{let y=new Bt({color:_.color||"#FFB21E",transparent:!0,opacity:0,depthWrite:!1,depthTest:!_.through,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,toneMapped:!1,side:Vt}),I=[];if(_.ring){let L=n.np.byName("C172S");L.updateMatrixWorld(!0);let N=n.np.partBox(_.names),P=new We().copy(L.matrixWorld).invert(),O=new Gt;for(let U=0;U<8;U++)O.expandByPoint(hn(U&1?N.max.x:N.min.x,U&2?N.max.y:N.min.y,U&4?N.max.z:N.min.z).applyMatrix4(P));let $=O.getSize(hn()),H=O.getCenter(hn()),D=hn(H.x,H.y,_.face==="fwd"?O.max.z:O.min.z),j={radius:Math.max($.x,$.y)/2},K=document.createElement("div");return K.className="p3-ring",K.style.cssText="position:absolute;left:0;top:0;border-radius:50%;border:6px solid #FFB21E;box-shadow:0 0 18px rgba(255,178,30,.75),inset 0 0 12px rgba(255,178,30,.45);opacity:0;pointer-events:none",o.before(K),{..._,mat:y,layers:I,el:K,c:[D.x,D.y,D.z],r:j.radius*(_.pad||1.15)}}for(let L of n.np.partShapes(_.names)){if(L.userData.shapeOf){L.material=y,L.renderOrder=8,L.visible=!1,I.push(L);continue}let N=[];L.traverse(P=>{P.isMesh&&!P.userData.proxy&&!P.userData.litLayer&&N.push(P)});for(let P of N){let O=new Ge(P.geometry,y);O.userData.litLayer=!0,O.raycast=()=>{},O.renderOrder=8,O.visible=!1,P.add(O),I.push(O)}}return{..._,mat:y,layers:I}});if(t.remap)for(let _=0;_<t.remap.length;_++)t.remap[_][1]==null&&(t.remap[_][1]=_?t.remap[_-1][1]+(t.remap[_][0]-t.remap[_-1][0]):t.remap[_][0]);let E=_=>{let y=t.remap;if(!y||!y.length)return _;if(_<=y[0][0])return y[0][1]+(_-y[0][0]);for(let L=0;L<y.length-1;L++)if(_<=y[L+1][0])return y[L][1]+(y[L+1][1]-y[L][1])*(_-y[L][0])/Math.max(1e-6,y[L+1][0]-y[L][0]);let I=y[y.length-1];return I[1]+(_-I[0])};return this.seek=_=>{let y=E(_);if(R){let U=Math.min(ye(_,t.rewind[0],t.rewind[0]+.3),1-ye(_,t.rewind[1]-.3,t.rewind[1]));R.style.opacity=U.toFixed(3),s.style.filter=(t.grade||"")+(U>0?` saturate(${(1-.45*U).toFixed(3)}) hue-rotate(${(-12*U).toFixed(2)}deg) brightness(${(1-.06*U).toFixed(3)})`:"")}if(S){let U=(t.phone||[]).some(de=>_>=de.t[0]&&_<de.t[1]),se=t.phone.length?t.phone[0].t[0]:0,ge=we(ye(_,se-.6,se));S.style.opacity=ge.toFixed(3),S.classList.toggle("on",U);let X=U?Math.sin(_*2*Math.PI*17)*5:0,Y=U?Math.sin(_*2*Math.PI*13)*2.2:0;S.querySelector(".ph-body").style.transform=`translateX(${X.toFixed(2)}px) rotate(${Y.toFixed(2)}deg)`}if(w){let U=Math.max(0,y-(w.start||0)),se=w.turn||0,ge=w.v||0,X=x.hdg,Y=X+se*U,de=ge*U+.5*(w.acc||0)*U*U,fe=w.lift,le=x.h+(w.climb||0)*U+(fe&&y>fe.t?(fe.rate||2)*Math.pow(y-fe.t,fe.pow||1.5):0),Ae=Math.abs(se)<1e-6?Math.cos(X)*de:ge/se*(Math.sin(Y)-Math.sin(X)),Re=Math.abs(se)<1e-6?Math.sin(X)*de:ge/se*(Math.cos(X)-Math.cos(Y)),Ne=w.drift||[0,0];Object.assign(r.sim,{x:x.x+Ae+Ne[0]*U,z:x.z+Re+Ne[1]*U,h:le,hdg:Y});let re=(w.pitch||0)+(w.rot?w.rot.deg*Math.PI/180*we(ye(y,w.rot.t[0],w.rot.t[1])):0);r.craft.rotation.set(w.bank||0,0,re),r.craft.position.set(0,w.rot?Math.sin(re)*.9:0,0)}else{Object.assign(r.sim,x);let U=t.att&&t.att.length?Vp(t.att,y,(se,ge,X)=>["roll","pitch","yaw"].map(Y=>((se[Y]||0)+((ge[Y]||0)-(se[Y]||0))*X)*Math.PI/180)):[0,0,0];r.craft.rotation.set(U[0],-U[2],U[1]),r.craft.position.set(0,0,0)}r.craft.updateMatrixWorld(!0);let I={...d};for(let U of t.fades||[]){let se=we(ye(y,U.t[0],U.t[1])),ge=U.from??(U.to?0:1);y>=U.t[0]&&(I[U.who]=ge+(U.to-ge)*se)}for(let[U,se]of Object.entries(eb))gs(r.loads[se],I[U]);for(let U of l){let se=r.loads["bag_"+U.bag],ge=we(ye(y,U.t[0],U.t[1])),X=c[U.bag],Y=h[U.bag];se.position.copy(X.p).lerp(Y.p,ge),se.position.y+=Math.sin(Math.PI*ge)*(U.arc??.55),se.quaternion.copy(X.q).slerp(Y.q,ge)}let L={...g};for(let U of f){if(y<U.t[0])continue;let se=U.from??L[U.k]??0;L[U.k]=se+(U.to-se)*we(ye(y,U.t[0],U.t[1]||U.t[0]+1e-6))}for(let[U,se]of Object.entries(L))si(n,U,se);si(n,"prop_angle",t.prop?(Math.max(0,y-(t.propStart||0))*t.prop+32)%360:32);let N=!1;for(let U of m)y>=U.t&&(N=U.on);r.setCutaway(N);let P=null;for(let U of p)y>=U.t&&(P=U);r.highlight(P?P.st:null,{soft:P?.soft||[],still:!0});let O=!1;for(let U of t.datum||[])y>=U.t&&(O=U.on);n.datum(O);for(let U of b){let se=Math.min(we(ye(_,U.t[0],U.t[0]+.4)),1-we(ye(_,U.t[1]-.4,U.t[1])));U.mat.opacity=se>0?se*(.46+.1*Math.sin(2*Math.PI*(_-U.t[0])/1.8)):0;for(let ge of U.layers)ge.visible=se>.001}let $=Vp(M,_,(U,se,ge)=>({pos:Uu(_r(U.pos),_r(se.pos),ge),at:U.at==="plane"?null:Uu(_r(U.at),_r(se.at),ge),fov:(U.fov??38)+((se.fov??38)-(U.fov??38))*ge,fit:U.fit?U.fit+((se.fit??U.fit)-U.fit)*ge:0})),H=U=>t.world?hn(U[0]-r.sim.x,U[1]-r.sim.h,U[2]-r.sim.z).applyAxisAngle(hn(0,1,0),r.sim.hdg):n.M(...U),D=H($.pos),j=$.at?H($.at):n.M(0,1,-3);$.fit&&($.fov=Math.min(50,Math.max(4,2*Math.atan(11/($.fit*2*(16/9)*D.distanceTo(j)))*180/Math.PI)));let K=t.scale||1;r.draw({dt:1/30,t:y,eye:D,at:j,fov:$.fov,fillLight:N?1.6:0,w:Math.round(1920*K),h:Math.round(1080*K),farNear:t.farNear||1.5});for(let U of b){if(!U.el)continue;let se=Math.min(we(ye(_,U.t[0],U.t[0]+.4)),1-we(ye(_,U.t[1]-.4,U.t[1])));if(se<=0){U.el.style.opacity="0";continue}let ge=n.M(...U.c),X=ge.clone().project(n.nearCam),Y=n.nearCam.position.distanceTo(ge),de=U.r/(Y*Math.tan(n.nearCam.fov*Math.PI/360))*540;U.el.style.opacity=se.toFixed(3),U.el.style.width=U.el.style.height=(2*de).toFixed(1)+"px",U.el.style.transform=`translate(${((X.x*.5+.5)*1920-de).toFixed(1)}px, ${((-X.y*.5+.5)*1080-de).toFixed(1)}px)`}for(let U of v){let se=Math.min(ye(_,U.t[0],U.t[0]+.35),1-ye(_,U.t[1]-.35,U.t[1]));if(se<=0){U.el.style.opacity="0";continue}let ge=_r(U.at),X=U.to?Uu(ge,_r(U.to),we(ye(_,U.mt[0],U.mt[1]))):ge,Y=n.M(...X).project(n.nearCam);U.el.style.opacity=se.toFixed(3),U.el.style.transform=`translate(${((Y.x*.5+.5)*1920+(U.dx||0)).toFixed(1)}px, ${((-Y.y*.5+.5)*1080+(U.dy||0)).toFixed(1)}px)`}},this}};var tb="Training only. Not for actual flight planning or navigation.",nb=i=>Math.round(i).toLocaleString("en-US"),Gp={id:"seesaw",title:"TEACH: the seesaw (weight x arm = moment)",duration:10,kind:"2d",async setup(i,e,t={}){this.duration=t.duration||this.duration;let n=(t.items||[]).map((m,p)=>({i:p,...m})),s=t.px||6.2,r=960,o=640,a=(t.half||120)*s;i.innerHTML=`<div class="dm seesaw">
      <header class="dm-head"><p class="dm-kick">${t.kicker||""}</p><h2 class="dm-title">${t.title||""}</h2></header>
      <svg class="ss" viewBox="0 0 1920 1080" width="1920" height="1080" aria-hidden="true">
        <polygon class="ss-ful" points="${r},${o+8} ${r-62},${o+120} ${r+62},${o+120}"/>
        <line class="ss-ground" x1="${r-520}" y1="${o+120}" x2="${r+520}" y2="${o+120}"/>
        <g class="ss-board"><rect x="${r-a-30}" y="${o-14}" width="${2*a+60}" height="22" rx="11"/>
          <line class="ss-datum" x1="${r}" y1="${o-230}" x2="${r}" y2="${o-14}"/>
          <text class="ss-dt" x="${r}" y="${o-246}" text-anchor="middle">Datum</text>
          ${n.map(m=>`<g class="ss-kid" data-i="${m.i}" transform="translate(${r+m.arm*s},${o-14})">
            <line class="ss-arm" x1="${-m.arm*s}" y1="34" x2="0" y2="34"/><text class="ss-in" x="${-m.arm*s/2}" y="70" text-anchor="middle">${m.arm<0?-m.arm:m.arm} in</text>
            <rect class="ss-body ${m.tone||""}" x="-${22+m.lb/10}" y="-${70+m.lb*.9}" width="${44+m.lb/5}" height="${70+m.lb*.9}" rx="${20+m.lb/12}"/>
            <circle class="ss-head ${m.tone||""}" cx="0" cy="-${96+m.lb*.9}" r="${24+m.lb/14}"/>
            <text class="ss-lb" x="0" y="-${96+m.lb*.9+24+m.lb/14+22}" text-anchor="middle">${m.lb} lb</text></g>`).join("")}
        </g>
      </svg>
      <ol class="ss-moms">${n.map(m=>`<li data-i="${m.i}" class="${m.tone||""}"><b>${m.name||""}</b> ${m.lb} lb \xD7 ${Math.abs(m.arm)} in = <em>${nb(m.lb*Math.abs(m.arm))} lb-in</em></li>`).join("")}</ol>
      <div class="ss-notes">${(t.notes||[]).map((m,p)=>`<p data-n="${p}" class="${m.tone||""}">${m.text}</p>`).join("")}</div>
      <p class="dm-train">${tb}</p></div>`;let l=i.querySelector(".ss-board"),c=[...i.querySelectorAll(".ss-kid")],h=[...i.querySelectorAll(".ss-moms li")],u=[...i.querySelectorAll(".ss-notes p")],d=[...new Set([0,...n.map(m=>m.t+.3)])].sort((m,p)=>m-p),f=m=>{let p=n.filter(x=>m>=x.t+.3).reduce((x,w)=>x+w.lb*w.arm,0);return Math.max(-9,Math.min(9,p/900))},g=m=>{let p=0;for(let x of d){if(m<x)break;let w=f(x);p=p+(w-p)*we(ye(m,x,x+.9))}return p};return this.seek=m=>{l.setAttribute("transform",`rotate(${g(m).toFixed(3)} ${r} ${o})`),n.forEach((p,x)=>{let w=we(ye(m,p.t,p.t+.35));c[x].style.opacity=w.toFixed(3),c[x].querySelector(".ss-body").parentNode.style.transform="",c[x].setAttribute("transform",`translate(${r+p.arm*s},${o-14-(1-w)*60})`);let M=p.mom!=null?we(ye(m,p.mom,p.mom+.35)):0;h[x].style.opacity=M.toFixed(3)}),(t.notes||[]).forEach((p,x)=>{u[x].style.opacity=we(ye(m,p.t,p.t+.4)).toFixed(3),u[x].style.display=m>=p.t-.01&&(p.until==null||m<p.until)?"":"none"})},this}};var ib="Training only. Not for actual flight planning or navigation.",Eo=i=>String(i??"").replace(/[&<>]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[e]);function Wp(i,e){let t=i.aircraft,n=t.stations,s={pilot:n.front.arm,front:n.front.arm,rearL:n.rear.arm,rearR:n.rear.arm,baggage:n.baggage.arm},r=[{weight:t.empty.weight,moment:t.empty.moment}];if(e==="planned"){let a=i.scenario.load;for(let[l,c]of Object.entries(a.seats))r.push({weight:c.weight,arm:s[l]});for(let l of a.bags)r.push({weight:l.weight,arm:n.baggage.arm});a.fuel.mainGal&&r.push({weight:Ii(a.fuel.mainGal,t.lbPerGal),arm:n.fuelMain.arm}),a.fuel.auxGal&&r.push({weight:Ii(a.fuel.auxGal,t.lbPerGal),arm:n.fuelAux.arm})}else{let a=i.scenario.fixIt.challenges.find(l=>l.id===e);if(!a)throw new Error("envelope: no loading "+e);for(let l of a.people)r.push({weight:l.weight,arm:s[a.start.seat[l.id]]});for(let l of a.bags)r.push({weight:l.weight,arm:s[a.start.bag[l.id]]});a.start.fuel.mainGal&&r.push({weight:Ii(a.start.fuel.mainGal,t.lbPerGal),arm:n.fuelMain.arm}),a.start.fuel.auxGal&&r.push({weight:Ii(a.start.fuel.auxGal,t.lbPerGal),arm:n.fuelAux.arm})}let o=Rr(r);return{...o,...Ir(t.envelope,o.weight,o.cg)}}var qp={id:"envelope",title:"TEACH: the CG envelope with worked points",duration:10,kind:"2d",async setup(i,e,t={}){this.duration=t.duration||this.duration;let n=e.aircraft,s=(t.points||[]).map(c=>({...c,...Wp(e,c.from)})),r=(t.items||[]).map((c,h)=>({i:h,...c}));i.innerHTML=`<div class="dm envdemo">
      <header class="dm-head"><p class="dm-kick">${Eo(t.kicker)}</p><h2 class="dm-title">${Eo(t.title)}</h2></header>
      <div class="ev-env"></div>
      <ol class="ev-cards">${r.map(c=>`<li class="bd-card ${c.tone||""}" data-i="${c.i}"><div class="bd-txt"><b>${Eo(c.head)}</b>${c.body?`<p>${Eo(c.body)}</p>`:""}${c.num?`<p class="bd-num">${Eo(c.num)}</p>`:""}</div></li>`).join("")}</ol>
      <p class="dm-train">${ib}</p></div>`;let o=i.querySelector(".ev-env"),a=[...i.querySelectorAll(".ev-cards li")],l="";return this.info=()=>({points:s.map(c=>({from:c.from,weight:c.weight,cg:+c.cg.toFixed(2),ok:c.ok}))}),this.seek=c=>{let h=s.filter(f=>c>=f.t),u=t.band&&c>=t.band.t?Wp(e,t.band.from).weight:null,d=h.length+":"+u;d!==l&&(l=d,o.innerHTML=Io(n,{w:760,h:560,id:"evx",title:"CG envelope",numbers:t.numbers!==!1,band:u,pts:h.map(f=>({key:f.from,weight:f.weight,cg:f.cg,ok:f.ok,label:f.label}))}));for(let f of r){let g=a[f.i],m=we(ye(c,f.t-.05,f.t+.35));g.style.opacity=m.toFixed(3);let p=g.querySelector(".bd-num");p&&(p.style.opacity=we(ye(c,f.tn??f.t,(f.tn??f.t)+.3)).toFixed(3))}},this}};var $e={maxTakeoff:2550,maxLanding:2550,maxRamp:2558,fuelLbPerGal:6,fuelUsable:53,fuelTotal:56,taxiLb:8,taxiMoment:-.4,oilArm:-13.1,oilQt:8,bag1Max:120,bag2Max:50,bagMax:120,aft:47.3,fwdLow:35,fwdLowW:1950,fwdHigh:41,chartMinW:1500,chartMaxW:2600,chartMinCG:34,chartMaxCG:48},_l=[{id:"front",name:"Pilot and front passenger",short:"Front seats",arm:37,range:[34,46],src:"ws",srcRange:"tcds",why:"The front seats slide: the TCDS gives station 34 to 46. 37.0 is the arm the handbook\u2019s worksheet uses for an average occupant (the Section 6 sample: 340 lb, moment 12.6, which is 37.1)."},{id:"rear",name:"Rear passengers",short:"Rear seats",arm:73,range:[73,73],src:"tcds",srcRange:"tcds",why:"TCDS: two rear seats at station 73."},{id:"b1",name:"Baggage Area 1",short:"Area 1",arm:95,range:[82,108],max:120,src:"ws",srcRange:"tcds",why:'TCDS: 120 lb at station 82 to 108. Arm 95 is the middle of the area ("arm measured to the center of the compartments").'},{id:"b2",name:"Baggage Area 2",short:"Area 2",arm:123,range:[108,142],max:50,src:"ws",srcRange:"tcds",why:"TCDS: 50 lb at station 108 to 142; Areas 1 and 2 together 120 lb. Arm 123 is the worksheet\u2019s arm for the area."},{id:"fuel",name:"Fuel",short:"Fuel",arm:48,range:[48,48],src:"tcds",srcRange:"tcds",why:"TCDS: two 28 gal tanks at station 48.0 (53 gal usable)."}],rn=Object.fromEntries(_l.map(i=>[i.id,i])),Xp={course:{id:"course",name:"Course airplane (fictional training record)",w:1705,arm:40,src:"course",note:"Basic empty weight, including unusable fuel and full oil, as on a weight and balance record. Made up for this course: always use your own airplane\u2019s current record."},sample:{id:"sample",name:"Handbook sample airplane (172S Section 6, Figure 6-5)",w:1642,moment:62.6,src:"s6",note:"The sample problem\u2019s basic empty weight: 1,642 lb, moment 62.6 (lb-in/1000). It includes unusable fuel and full oil."}},Yp=i=>i.moment!=null?i.moment*1e3:i.w*i.arm;var Mr=i=>i<=$e.fwdLowW?$e.fwdLow:$e.fwdLow+(i-$e.fwdLowW)*($e.fwdHigh-$e.fwdLow)/($e.maxTakeoff-$e.fwdLowW),sb=[[$e.fwdLow,$e.chartMinW],[$e.fwdLow,$e.fwdLowW],[$e.fwdHigh,$e.maxTakeoff],[$e.aft,$e.maxTakeoff],[$e.aft,$e.chartMinW]];function br(i,e){let t=Mr(e),n=[];e>$e.maxTakeoff+1e-9&&n.push({k:"weight",by:e-$e.maxTakeoff}),i<t-1e-9&&n.push({k:"fwd",by:t-i,limit:t}),i>$e.aft+1e-9&&n.push({k:"aft",by:i-$e.aft,limit:$e.aft});let s=Math.min(i-t,$e.aft-i);return{inside:n.length===0,out:n,fwd:t,aft:$e.aft,margin:s,near:n.length===0&&s<.25}}var Kp=[{id:"duffel",name:"Duffel bag",node:"WB_Load_Bag_Duffel",fits:["b1","b2"]},{id:"backpack",name:"Backpack",node:"WB_Load_Bag_Backpack",fits:["b1","b2"]},{id:"carryon",name:"Carry-on",node:"WB_Load_Bag_Carryon",fits:["b1","b2"]}];function rb(){return{record:"course",seats:{pilot:0,front:0,rearL:0,rearR:0},bags:Kp.map(i=>({id:i.id,lb:0,at:"ramp"})),fuelGal:0,taxi:!0,burnGal:0}}var Bu=i=>JSON.parse(JSON.stringify(i));function bl(i={}){let e=rb();i.record&&(e.record=i.record),Object.assign(e.seats,i.seats||{});for(let t of i.bags||[]){let n=e.bags.find(s=>s.id===t.id);n&&Object.assign(n,t)}for(let t of["fuelGal","taxi","burnGal"])i[t]!=null&&(e[t]=i[t]);return e}function To(i){let e=Xp[i.record]||Xp.course,t=i.seats.pilot+i.seats.front,n=i.seats.rearL+i.seats.rearR,s=w=>i.bags.filter(M=>M.at===w&&M.lb>0).reduce((M,v)=>M+v.lb,0),r=i.fuelGal*$e.fuelLbPerGal,o=[{id:"empty",name:e.id==="course"?"Empty weight (course record)":"Empty weight (handbook sample)",w:e.w,arm:Yp(e)/e.w,m:Yp(e),src:e.src,given:!0},{id:"front",name:rn.front.name,w:t,arm:rn.front.arm,items:[["Pilot",i.seats.pilot],["Front passenger",i.seats.front]]},{id:"rear",name:rn.rear.name,w:n,arm:rn.rear.arm,items:[["Rear left",i.seats.rearL],["Rear right",i.seats.rearR]]},{id:"b1",name:rn.b1.name,w:s("b1"),arm:rn.b1.arm,max:rn.b1.max,items:i.bags.filter(w=>w.at==="b1"&&w.lb>0).map(w=>[Zp(w.id),w.lb])},{id:"b2",name:rn.b2.name,w:s("b2"),arm:rn.b2.arm,max:rn.b2.max,items:i.bags.filter(w=>w.at==="b2"&&w.lb>0).map(w=>[Zp(w.id),w.lb])},{id:"fuel",name:`Fuel (${Te(i.fuelGal,1)} gal \xD7 6 lb/gal)`,w:r,arm:rn.fuel.arm,gal:i.fuelGal}];for(let w of o)w.m==null&&(w.m=w.w*w.arm);let l=(w=>({w:w.reduce((M,v)=>M+v.w,0),m:w.reduce((M,v)=>M+v.m,0)}))(o);l.cg=l.w?l.m/l.w:0;let c=i.taxi?{w:-$e.taxiLb,m:-$e.taxiLb*rn.fuel.arm}:{w:0,m:0},h={w:l.w+c.w,m:l.m+c.m};h.cg=h.m/h.w;let u=Math.min(i.burnGal,Math.max(0,i.fuelGal-(i.taxi?$e.taxiLb/$e.fuelLbPerGal:0)))*$e.fuelLbPerGal,d={w:-u,m:-u*rn.fuel.arm,gal:u/$e.fuelLbPerGal},f={w:h.w+d.w,m:h.m+d.m};f.cg=f.m/f.w;let g=o[3].w,m=o[4].w,p=[{id:"weight",name:"Takeoff weight",ok:h.w<=$e.maxTakeoff+1e-9,val:h.w,limit:$e.maxTakeoff,ev:"row:takeoff",say:`${Te(h.w,0)} lb against ${Te($e.maxTakeoff,0)} lb maximum`},{id:"ramp",name:"Ramp weight",ok:l.w<=$e.maxRamp+1e-9,val:l.w,limit:$e.maxRamp,ev:"row:ramp",say:`${Te(l.w,0)} lb against ${Te($e.maxRamp,0)} lb maximum ramp weight`},{id:"cg",name:"Takeoff CG in the envelope",ok:br(h.cg,Math.min(h.w,$e.maxTakeoff)).out.filter(w=>w.k!=="weight").length===0,val:h.cg,ev:"point:takeoff",say:jp(h)},{id:"bag1",name:"Baggage Area 1",ok:g<=$e.bag1Max,val:g,limit:$e.bag1Max,ev:"row:b1",say:`${Te(g,0)} lb against ${$e.bag1Max} lb`},{id:"bag2",name:"Baggage Area 2",ok:m<=$e.bag2Max,val:m,limit:$e.bag2Max,ev:"row:b2",say:`${Te(m,0)} lb against ${$e.bag2Max} lb`},{id:"bags",name:"Areas 1 and 2 together",ok:g+m<=$e.bagMax,val:g+m,limit:$e.bagMax,ev:"row:b1",say:`${Te(g+m,0)} lb against ${$e.bagMax} lb combined`},{id:"fuel",name:"Usable fuel",ok:i.fuelGal<=$e.fuelUsable+1e-9,val:i.fuelGal,limit:$e.fuelUsable,ev:"row:fuel",say:`${Te(i.fuelGal,1)} gal against ${$e.fuelUsable} gal usable`}];i.burnGal>0&&(p.push({id:"lw",name:"Landing weight",ok:f.w<=$e.maxLanding+1e-9,val:f.w,limit:$e.maxLanding,ev:"row:landing",say:`${Te(f.w,0)} lb against ${$e.maxLanding} lb`}),p.push({id:"lcg",name:"Landing CG in the envelope",ok:br(f.cg,Math.min(f.w,$e.maxLanding)).out.filter(w=>w.k!=="weight").length===0,val:f.cg,ev:"point:landing",say:jp(f)}));let x=p.filter(w=>!w.ok);return{rec:e,rows:o,ramp:l,taxi:c,takeoff:h,burn:d,landing:f,checks:p,failed:x,ok:x.length===0,b1:g,b2:m}}function jp(i){let e=br(i.cg,Math.min(i.w,$e.maxTakeoff)),t=e.out.find(n=>n.k!=="weight");return t?`${Te(i.cg,1)} in is ${Te(t.by,2)} in ${t.k==="aft"?"aft of the aft":"forward of the forward"} limit (${Te(t.limit,1)} in at this weight)`:`${Te(i.cg,1)} in is inside (limits ${Te(e.fwd,1)} to ${Te(e.aft,1)} in at this weight)`}var Zp=i=>Kp.find(e=>e.id===i)?.name||i;var Ou=(i,e)=>i+(29.92-e)*1e3,Ao=i=>15-2*i/1e3;function Sr(i,e){let r=i*.3048,o=Math.pow(1-.0065*r/288.15,5.25588),a=(e+273.15)/288.15,l=o/a;return 288.15/.0065*(1-Math.pow(l,1/(5.25588-1)))/.3048}var yl=[0,1e3,2e3,3e3,4e3,5e3,6e3,7e3,8e3],vl=[0,10,20,30,40],Bn={to2550:{id:"to2550",name:"Short field takeoff distance at 2,550 lb",kind:"takeoff",w:2550,pa:yl,t:vl,cols:["Ground roll","Total to clear 50 ft"],cond:"Flaps 10\xB0, full throttle before brake release, paved, level, dry runway, zero wind. Lift off 51 KIAS; 56 KIAS at 50 ft.",rows:[[[860,1465],[925,1575],[995,1690],[1070,1810],[1150,1945]],[[940,1600],[1010,1720],[1090,1850],[1170,1990],[1260,2135]],[[1025,1755],[1110,1890],[1195,2035],[1285,2190],[1380,2355]],[[1125,1925],[1215,2080],[1310,2240],[1410,2420],[1515,2605]],[[1235,2120],[1335,2295],[1440,2480],[1550,2685],[1660,2880]],[[1355,2345],[1465,2545],[1585,2755],[1705,2975],[1825,3205]],[[1495,2605],[1615,2830],[1745,3075],[1875,3320],[2010,3585]],[[1645,2910],[1785,3170],[1920,3440],[2065,3730],[2215,4045]],[[1820,3265],[1970,3575],[2120,3880],[2280,4225],[2450,4615]]]},to2400:{id:"to2400",name:"Short field takeoff distance at 2,400 lb",kind:"takeoff",w:2400,pa:yl,t:vl,cols:["Ground roll","Total to clear 50 ft"],cond:"Same conditions as the 2,550 lb table.",rows:[[[745,1275],[800,1370],[860,1470],[925,1570],[995,1685]],[[810,1390],[875,1495],[940,1605],[1010,1720],[1085,1845]],[[885,1520],[955,1635],[1030,1760],[1110,1890],[1190,2030]],[[970,1665],[1050,1795],[1130,1930],[1215,2080],[1305,2230]],[[1065,1830],[1150,1975],[1240,2130],[1335,2295],[1430,2455]],[[1170,2015],[1265,2180],[1360,2355],[1465,2530],[1570,2715]],[[1285,2230],[1390,2410],[1500,2610],[1610,2805],[1725,3015]],[[1415,2470],[1530,2685],[1650,2900],[1770,3125],[1900,3370]],[[1560,2755],[1690,3e3],[1815,3240],[1950,3500],[2095,3790]]]},to2200:{id:"to2200",name:"Short field takeoff distance at 2,200 lb",kind:"takeoff",w:2200,pa:yl,t:vl,cols:["Ground roll","Total to clear 50 ft"],cond:"Same conditions as the 2,550 lb table.",rows:[[[610,1055],[655,1130],[705,1205],[760,1290],[815,1380]],[[665,1145],[720,1230],[770,1315],[830,1410],[890,1505]],[[725,1250],[785,1340],[845,1435],[905,1540],[975,1650]],[[795,1365],[860,1465],[925,1570],[995,1685],[1065,1805]],[[870,1490],[940,1605],[1010,1725],[1090,1855],[1165,1975]],[[955,1635],[1030,1765],[1110,1900],[1195,2035],[1275,2175]],[[1050,1800],[1130,1940],[1220,2090],[1310,2240],[1400,2395]],[[1150,1985],[1245,2145],[1340,2305],[1435,2475],[1540,2650]],[[1270,2195],[1370,2375],[1475,2555],[1580,2745],[1695,2950]]]},ld2550:{id:"ld2550",name:"Short field landing distance at 2,550 lb",kind:"landing",w:2550,pa:yl,t:vl,cols:["Ground roll","Total to clear 50 ft"],cond:"Flaps 30\xB0, power off, maximum braking, paved, level, dry runway, zero wind. 61 KIAS at 50 ft.",rows:[[[545,1290],[565,1320],[585,1350],[605,1380],[625,1415]],[[565,1320],[585,1350],[605,1385],[625,1420],[650,1450]],[[585,1355],[610,1385],[630,1420],[650,1455],[670,1490]],[[610,1385],[630,1425],[655,1460],[675,1495],[695,1530]],[[630,1425],[655,1460],[675,1495],[700,1535],[725,1570]],[[655,1460],[680,1500],[705,1535],[725,1575],[750,1615]],[[680,1500],[705,1540],[730,1580],[755,1620],[780,1660]],[[705,1545],[730,1585],[760,1625],[785,1665],[810,1705]],[[735,1585],[760,1630],[790,1670],[815,1715],[840,1755]]]}};function ob(i,e){return i==="landing"?e<=2550?Bn.ld2550:null:e>2550?null:e>2400?Bn.to2550:e>2200?Bn.to2400:Bn.to2200}function wr(i,e,t,n){let s=i.pa,r=i.t;if(e<s[0]-1e-9)return{ok:!1,why:"pa-low",msg:`Pressure altitude ${Te(e,0)} ft is below the table\u2019s lowest row (${s[0]} ft).`};if(e>s.at(-1)+1e-9)return{ok:!1,why:"pa",msg:`Pressure altitude ${Te(e,0)} ft is above the table\u2019s highest row (${Te(s.at(-1),0)} ft).`};if(t<r[0]-1e-9)return{ok:!1,why:"oat-low",msg:`${Te(t,0)} \xB0C is colder than the table\u2019s first column (${r[0]} \xB0C).`};if(t>r.at(-1)+1e-9)return{ok:!1,why:"oat",msg:`${Te(t,0)} \xB0C is hotter than the table\u2019s last column (${r.at(-1)} \xB0C).`};let o=(m,p)=>{let x=0;for(;x<m.length-2&&p>m[x+1]+1e-9;)x++;return[x,Math.min(x+1,m.length-1)]},[a,l]=o(s,e),[c,h]=o(r,t),u=s[l]===s[a]?0:(e-s[a])/(s[l]-s[a]),d=r[h]===r[c]?0:(t-r[c])/(r[h]-r[c]),f=Math.abs(u)<1e-9||Math.abs(u-1)<1e-9,g=Math.abs(d)<1e-9||Math.abs(d-1)<1e-9;return ab(i,n,f&&u>.5?l:a,f?u>.5?l:a:l,g&&d>.5?h:c,g?d>.5?h:c:h,f?0:u,g?0:d,f,g)}function ab(i,e,t,n,s,r,o,a,l,c){let h=(g,m)=>i.rows[g][m][e],u=h(t,s)+(h(t,r)-h(t,s))*a,d=h(n,s)+(h(n,r)-h(n,s))*a;return{ok:!0,value:u+(d-u)*o,i0:t,i1:n,j0:s,j1:r,fp:o,ft:a,lo:u,hi:d,cells:[[t,s],[t,r],[n,s],[n,r]],exact:l&&c,exactP:l,exactT:c}}function $u(i,e,t,n=0,s=!1){let r=[],o=1;if(n>0&&(o=1-.1*(n/9),r.push({k:"head",f:o,say:`Headwind ${Te(n,0)} kt: 10% less for each 9 kt, \xD7${Te(o,3)}`})),n<0){let c=-n;if(c>10)return{ok:!1,why:"tail",msg:`A ${Te(c,0)} kt tailwind is more than the 10 kt the table notes cover.`};o=1+.1*(c/2),r.push({k:"tail",f:o,say:`Tailwind ${Te(c,0)} kt: 10% more for each 2 kt, \xD7${Te(o,3)}`})}let a=e*o,l=t*o;if(s){let c=i==="landing"?.45:.15,h=a*c;r.push({k:"grass",add:h,say:`Dry grass: add ${c*100}% of the ground roll (${Te(a,0)} ft) = ${Te(h,0)} ft to both`}),a+=h,l+=h}return{ok:!0,gr:a,total:l,steps:r}}var zu={name:"Maximum rate of climb at 2,550 lb",cond:"Flaps up, full throttle, mixture leaned for maximum RPM above 3,000 ft (handbook conditions as transcribed).",pa:[0,2e3,4e3,6e3,8e3,1e4,12e3],t:[-20,0,20,40],kias:[74,73,73,73,72,72,72],rows:[[855,785,710,645],[760,695,625,560],[685,620,555,495],[575,515,450,390],[465,405,345,285],[360,300,240,180],[255,195,135,null]]},Hu={name:"Time, fuel and distance to climb at 2,550 lb",cond:"Flaps up, full throttle, standard temperature, zero wind. Counted from sea level.",rows:[[0,74,730,0,0,0],[1e3,73,695,1,.4,2],[2e3,73,655,3,.8,4],[3e3,73,620,4,1.2,6],[4e3,73,600,6,1.5,8],[5e3,73,550,8,1.9,10],[6e3,73,505,10,2.2,13],[7e3,73,455,12,2.6,16],[8e3,72,410,14,3,19],[9e3,72,360,17,3.4,22],[1e4,72,315,20,3.9,27],[11e3,72,265,24,4.4,32],[12e3,72,220,28,5,38]],cols:["Pressure altitude (ft)","Climb speed (KIAS)","Rate of climb (fpm)","Time (min)","Fuel (gal)","Distance (NM)"]},Vu={name:"Cruise performance at 2,550 lb, standard temperature",cond:"Recommended lean mixture, standard temperature (third-party transcription of the 172S cruise table).",rows:[[2e3,2550,77,118,10.5],[2e3,2500,73,115,9.9],[2e3,2400,64,110,9],[2e3,2300,57,104,8.1],[2e3,2200,50,97,7.3],[4e3,2600,77,120,10.4],[4e3,2500,69,115,9.5],[4e3,2400,61,109,8.5],[4e3,2300,54,102,7.7],[6e3,2650,77,122,10.4],[6e3,2600,73,119,9.9],[6e3,2500,65,114,9],[6e3,2400,57,108,8.2],[6e3,2300,51,101,7.4],[8e3,2700,77,124,10.4],[8e3,2600,68,119,9.4],[8e3,2500,61,112,8.6],[8e3,2400,54,106,7.8]],cols:["Pressure altitude (ft)","RPM","% BHP","KTAS","GPH"]};var Jp=(i,e)=>i*60/e;function Qp(){return{elev:2e3,altim:29.92,oat:15,wind:0,grass:!1,rwy:3500,obstacle:!0,margin:.5,kind:"takeoff",known:{oat:!0,altim:!0,wind:!0}}}function em(i,e){let t={P:i,weight:e,pa:Ou(i.elev,i.altim)};if(t.isa=Ao(t.pa),t.da=Sr(t.pa,i.oat),i.known&&Object.values(i.known).some(a=>!a))return t.ok=!1,t.missing=Object.entries(i.known).filter(([,a])=>!a).map(([a])=>a),t.msg=`Missing: ${t.missing.map(a=>({oat:"the temperature",altim:"the altimeter setting",wind:"the wind"})[a]).join(", ")}. The chart cannot be entered without it.`,t;let n=ob(i.kind,e);if(t.tab=n,!n)return t.ok=!1,t.msg=`${Te(e,0)} lb is above the heaviest table (2,550 lb).`,t;let s=wr(n,Math.max(0,t.pa),i.oat,0),r=wr(n,Math.max(0,t.pa),i.oat,1);if(t.paUsed=Math.max(0,t.pa),!s.ok)return t.ok=!1,t.msg=s.msg,t.why=s.why,t;t.chart={gr:s.value,total:r.value,look:s,lookT:r};let o=$u(i.kind,s.value,r.value,i.wind,i.grass);return o.ok?(t.cor=o,t.need=i.obstacle?o.total:o.gr,t.needName=i.obstacle?"total distance to clear 50 ft":"ground roll",t.withMargin=t.need*(1+i.margin),t.ok=!0,t.fits=t.withMargin<=i.rwy,t.fitsChart=t.need<=i.rwy,t):(t.ok=!1,t.msg=o.msg,t.why=o.why,t)}function Te(i,e=0){if(i==null||Number.isNaN(i))return"\u2014";let t=Math.abs(i).toFixed(e),[n,s]=t.split("."),r=n.replace(/\B(?=(\d{3})+(?!\d))/g,",");return(i<0&&Number(t)!==0?"\u2212":"")+r+(s?"."+s:"")}var Wt=(i,e,t,n=1)=>e+Math.floor(i()*(Math.floor((t-e)/n)+1))*n;var Ti=bl,Ke={core:()=>Ti({seats:{pilot:160,rearL:190,rearR:180},bags:[{id:"duffel",lb:50,at:"b2"},{id:"backpack",lb:30,at:"b1"}],fuelGal:24}),s2:()=>Ti({seats:{pilot:180,front:140,rearL:150},bags:[{id:"backpack",lb:40,at:"b1"}],fuelGal:40}),g2:()=>Ti({seats:{pilot:200,front:170},bags:[{id:"carryon",lb:60,at:"b1"},{id:"backpack",lb:20,at:"b2"}],fuelGal:50}),over:()=>Ti({seats:{pilot:190,front:180,rearL:170},bags:[{id:"backpack",lb:30,at:"b1"}],fuelGal:53}),bag:()=>Ti({seats:{pilot:170,front:150},bags:[{id:"backpack",lb:20,at:"b1"},{id:"duffel",lb:70,at:"b2"}],fuelGal:40}),fixed:()=>Ti({seats:{pilot:160,rearL:190,rearR:180},bags:[{id:"duffel",lb:50,at:"b1"},{id:"backpack",lb:30,at:"b1"}],fuelGal:24}),trip:()=>Ti({seats:{pilot:170,front:170},bags:[{id:"carryon",lb:50,at:"b1"}],fuelGal:50})},qt=["ws","env"];var Ct=(i,e=0)=>Te(i,e),Gw=[{id:"arm",n:1,g:"WB1",title:"Datum, arm and moment",mins:8,acs:"PA.I.F.K2e, PA.I.F.K2f, PA.I.F.S1",intro:"Every weight and balance number starts from one plane on the airplane and one multiplication.",steps:[{k:"see",title:"Where every arm is measured from",terms:["datum","station","arm"],setup:{S:Ke.core,view:"side",panes:qt,ruler:!0,datum:!0},body:"The orange plane is the 172S\u2019s {datum}: the lower front face of the firewall, station 0. A {station} is a distance aft of it in inches, shown on the ruler. A load\u2019s {arm} is the station of its center: the pilot rides at about 37, the rear seats at 73, Baggage Area 1 at 95 and Area 2 at 123.",task:{edit:!1,ask:"Select Baggage Area 2: click it on the airplane, or its row in the worksheet.",goal:i=>i.sel==="b2",done:"Area 2 runs from station 108 to 142; the worksheet uses its center, 123 in."}},{k:"worked",title:"The pilot\u2019s moment",terms:["moment","index"],setup:{S:Ke.core,view:"side",panes:qt,sel:"front",ruler:!0},body:"A {moment} is weight times arm. The handbook writes moments as a {index}: lb-in divided by 1,000. Tap each line to see where its number comes from.",calc:[{t:"Pilot\u2019s weight",v:"160 lb",from:"seat:pilot",small:"From the scenario (the pilot weighed in with headset and jacket)."},{t:"Front seat arm",v:"37.0 in",from:"st:front",small:"Loading arrangements: front seats, average occupant (station 34 to 46 when the seat slides)."},{t:"Moment = 160 \xD7 37.0",v:"5,920 lb-in",from:"row:front"},{t:"Moment index = 5,920 \xF7 1,000",v:"5.92",from:"row:front",res:!0}]},{k:"guided",title:"Your turn: the rear seats",setup:{S:Ke.core,view:"side",panes:qt,sel:"rear",hide:{moments:!0,totals:!0,point:!0}},ask:"The two rear passengers weigh 190 and 180 lb. What is the rear seats\u2019 moment, in lb-in?",unit:"lb-in",tol:1,ans:()=>370*73,clues:["Both rear passengers sit at the same arm, so they share one row: add them first.","The rear seat arm is 73.0 in (TCDS 3A12: two seats at station 73).","370 lb \xD7 73.0 in."],sol:()=>["190 + 180 = 370 lb","370 \xD7 73.0 = 27,010 lb-in","As a moment index: 27.01"]},{k:"solo",title:"On your own: a bag\u2019s moment",gen:i=>{let e=Wt(i,10,50,5),t=i()<.5?"b1":"b2",n=["duffel","carryon","backpack"][Wt(i,0,2)],s=rn[t].arm;return{setup:{S:()=>Ti({seats:{pilot:170},bags:[{id:n,lb:e,at:t}],fuelGal:30}),view:"side",panes:qt,sel:t,hide:{moments:!0,totals:!0,point:!0}},ask:`A ${e} lb ${n==="carryon"?"carry-on":n} goes in ${rn[t].name}. What is its moment index (lb-in \xF7 1,000)?`,unit:"lb-in \xF7 1,000",tol:.01,ans:e*s/1e3,sol:[`${rn[t].name} arm: ${s.toFixed(1)} in`,`${e} \xD7 ${s.toFixed(1)} = ${Ct(e*s)} lb-in`,`\xF7 1,000 = ${(e*s/1e3).toFixed(2)}`]}}},{k:"judge",title:"A load ahead of the datum",setup:{S:Ke.core,view:"side",panes:qt,ruler:!0,datum:!0},ask:"The engine oil sits at station \u221213.1, ahead of the firewall. What can you say about its moment?",choices:[{t:"It is negative: the arm is negative because the oil is forward of the datum.",ok:!0,why:'Weight is always positive; a negative arm makes a negative moment. In the 172S the oil is already in the basic empty weight ("includes unusable fuel and full oil").'},{t:"It is negative because oil is burned in flight.",why:"A negative moment comes from a negative arm, not from burning. Fuel burned is subtracted, but its arm is still positive."},{t:"It is positive: moments are always positive.",why:"A load forward of the datum has a negative arm, so weight \xD7 arm is negative."},{t:"It is zero: the datum is too close to matter.",why:"\u221213.1 in is not zero; the moment is about 8 qt \xD7 1.875 lb \xD7 \u221213.1."}]}]},{id:"sheet",n:2,g:"WB2",title:"The loading worksheet and the envelope",mins:12,acs:"PA.I.F.K2f, PA.I.F.R2, PA.I.F.S1",intro:"Add the rows, take off the taxi fuel, divide, and plot. Then check every limit, not just the point.",steps:[{k:"see",title:"One row per station",terms:["bew","ramp","cg","envelope"],setup:{S:Ke.s2,view:"side",panes:qt},body:"The worksheet starts with the airplane\u2019s own {bew} from its weight and balance record (this course\u2019s airplane is a made-up record). Each station adds a row. The sum is the {ramp}; the start, taxi and runup fuel (\u22128 lb) gives the takeoff weight. The {cg} is the total moment divided by the total weight, and it must sit inside the {envelope} on the graph."},{k:"worked",title:"Totals, CG and the plot",setup:{S:Ke.s2,view:"side",panes:qt},calc:[{t:"Ramp weight: add the weight column",v:"2,455 lb",from:"row:ramp"},{t:"Ramp moment: add the moment column",v:"106.31",from:"row:ramp"},{t:"Start, taxi and runup fuel",v:"\u22128 lb, \u22120.38",from:"row:taxi",small:"The handbook\u2019s allowance: 8 lb of fuel at its arm, 48.0 in (\u2212384 lb-in). Its sample rounds it to \u22120.4."},{t:"Takeoff weight and moment",v:"2,447 lb, 105.93",from:"row:takeoff"},{t:"CG = 105,926 \xF7 2,447",v:"43.29 in",from:"row:cg"},{t:"Forward limit at 2,447 lb",v:"39.97 in",from:"lim:fwd",small:"35.0 + (2,447 \u2212 1,950) \xD7 6.0 \xF7 600: the limit slopes from 35.0 in at 1,950 lb to 41.0 in at 2,550 lb."},{t:"Aft limit",v:"47.3 in",from:"lim:aft"},{t:"The point",v:"inside",from:"point:takeoff",res:!0}]},{k:"judge",title:"Is this loading acceptable?",setup:{S:Ke.s2,view:"side",panes:qt},ask:"Is this loading acceptable for takeoff, and why?",choices:[{t:"Yes: 2,447 lb is under 2,550, the CG of 43.3 in is between 40.0 and 47.3 at that weight, and both baggage areas are within their limits.",ok:!0,why:"All three kinds of check pass: weight, CG at that weight, and each area\u2019s limit."},{t:"Yes, because the takeoff weight is under 2,550 lb.",why:"Weight alone is not enough: a loading under the maximum weight can still have its CG outside the envelope."},{t:"No: the CG must be at least 41.0 in.",why:"41.0 in is the forward limit only at 2,550 lb. At 2,447 lb the forward limit is 40.0 in (the line slopes)."},{t:"No: the ramp weight 2,455 lb is over the takeoff limit.",why:"Ramp weight may be up to 2,558 lb. What must be 2,550 or less is the weight at takeoff, after the 8 lb taxi allowance."}]},{k:"guided",title:"Your turn: find the CG",setup:{S:Ke.g2,view:"side",panes:qt,hide:{totals:!0,point:!0,checks:!0}},ask:"Two front seats (200 and 170 lb), 50 gal of fuel, 60 lb in Area 1 and 20 lb in Area 2. What is the takeoff CG, in inches?",unit:"in",tol:.1,ans:i=>i.c.takeoff.cg,clues:["Total weight first: add every row, then take off the 8 lb of taxi fuel.","Total moment next: add the moments (lb-in), then take off 8 \xD7 48 = 384 lb-in.","CG = total moment \xF7 total weight, both after the taxi allowance."],sol:i=>[`Takeoff weight: ${Ct(i.c.ramp.w)} \u2212 8 = ${Ct(i.c.takeoff.w)} lb`,`Takeoff moment: ${Ct(i.c.ramp.m)} \u2212 384 = ${Ct(i.c.takeoff.m)} lb-in`,`CG = ${Ct(i.c.takeoff.m)} \xF7 ${Ct(i.c.takeoff.w)} = ${i.c.takeoff.cg.toFixed(2)} in`,`Inside: the limits at ${Ct(i.c.takeoff.w)} lb are ${Mr(i.c.takeoff.w).toFixed(2)} to 47.3 in.`]},{k:"solo",title:"On your own: a fresh loading",gen:i=>{let e=Wt(i,140,230,5),t=i()<.6?Wt(i,110,220,5):0,n=i()<.6?Wt(i,90,200,5):0,s=Wt(i,20,53,1),r=Wt(i,0,60,5),o=Wt(i,0,40,5),a=()=>Ti({seats:{pilot:e,front:t,rearL:n},bags:[{id:"carryon",lb:r,at:"b1"},{id:"backpack",lb:o,at:"b2"}],fuelGal:s}),l=To(a());return{setup:{S:a,view:"side",panes:qt,hide:{totals:!0,point:!0,checks:!0}},ask:"What is the takeoff CG of this loading, in inches?",unit:"in",tol:.1,ans:l.takeoff.cg,sol:[`Takeoff weight: ${Ct(l.ramp.w)} \u2212 8 = ${Ct(l.takeoff.w)} lb`,`Takeoff moment: ${Ct(l.ramp.m)} \u2212 384 = ${Ct(l.takeoff.m)} lb-in`,`CG = ${l.takeoff.cg.toFixed(2)} in`,l.ok?"Every check passes.":`It fails: ${l.failed.map(c=>c.name.toLowerCase()).join(", ")}.`]}}},{k:"evidence",title:"Three loadings, three checks (1 of 3)",setup:{S:Ke.over,view:"side",panes:qt,hide:{checks:!0}},ask:"This loading fails one check. Click the evidence in the worksheet or on the graph.",right:["row:takeoff","row:ramp"],why:"Takeoff weight 2,585 lb is 35 lb over the 2,550 lb maximum (and the ramp weight 2,593 lb is over 2,558). The CG, 43.3 in, would be inside the limits: a point inside the CG range does not make an overweight airplane legal."},{k:"evidence",title:"Three loadings, three checks (2 of 3)",setup:{S:Ke.core,view:"side",panes:qt,hide:{checks:!0}},ask:"This loading is under the maximum weight. What fails? Click the evidence.",right:["point:takeoff"],why:"The CG, 47.6 in, is 0.30 in aft of the 47.3 in limit: the point is outside the envelope although 2,451 lb is under 2,550."},{k:"evidence",title:"Three loadings, three checks (3 of 3)",setup:{S:Ke.bag,view:"side",panes:qt,hide:{checks:!0}},ask:"The point is inside the envelope. Something still fails. Click the evidence.",right:["row:b2"],why:"Baggage Area 2 holds 70 lb; its limit is 50 lb. The floor and the tie-downs there are rated for 50 lb, whatever the CG says."}]},{id:"shift",n:3,g:"WB3",title:"Same weight, different balance",mins:10,acs:"PA.I.F.K2e, PA.I.F.S1",intro:"Moving a load changes the balance without changing the weight. Burning fuel changes both.",steps:[{k:"predict",title:"Predict, then move the bag",terms:["shift"],setup:{S:Ke.core,view:"side",panes:qt,sel:"b2"},ask:"The CG is 0.3 in aft of the limit. You move the 50 lb duffel from Area 2 (arm 123) to Area 1 (arm 95). What happens?",choices:[{t:"Total weight stays the same; the CG moves forward.",ok:!0},{t:"Total weight drops; the CG moves forward."},{t:"Total weight stays the same; the CG moves aft."},{t:"Nothing changes: the bag is still on board."}],task:{ask:"Now move it: click the duffel, then Baggage Area 1 (or use the buttons in the panel).",goal:i=>i.S.bags.find(e=>e.id==="duffel").at==="b1",cmp:!0,done:"The weight column is unchanged (2,451 lb). The duffel\u2019s moment fell from 6.15 to 4.75, so the total moment fell 1.40 and the CG moved from 47.6 to 47.0 in: inside. The hollow point is where it was."}},{k:"worked",title:"The weight-shift shortcut",terms:[],setup:{S:Ke.fixed,view:"side",panes:qt,sel:"b1"},body:"The handbook gives a shortcut for a {shift}: weight moved \xF7 total weight = CG change \xF7 distance moved.",calc:[{t:"Weight moved",v:"50 lb",from:"row:b1"},{t:"Distance moved: 123 \u2212 95",v:"28 in",from:"st:b2"},{t:"Total weight (unchanged)",v:"2,451 lb",from:"row:takeoff"},{t:"CG change = 50 \xD7 28 \xF7 2,451",v:"0.57 in forward",from:"point:takeoff"},{t:"47.60 \u2212 0.57 (unrounded: 47.596 \u2212 0.571)",v:"47.02 in, as the worksheet says",from:"row:cg",res:!0}]},{k:"guided",title:"Your turn: the backpack the other way",setup:{S:Ke.fixed,view:"side",panes:qt,sel:"b1",hide:{point:!0,totals:!0}},ask:"From here, the 30 lb backpack moves from Area 1 to Area 2. By how many inches does the CG move?",unit:"in",tol:.02,ans:()=>30*28/2451,clues:["Total weight does not change: 2,451 lb.","Distance moved: 123 \u2212 95 = 28 in.","CG change = 30 \xD7 28 \xF7 2,451."],sol:()=>["30 \xD7 28 = 840","840 \xF7 2,451 = 0.34 in, aft","New CG: 47.025 + 0.343 = 47.37 in: just outside again, and Area 2 would hold 80 lb, over its 50 lb limit."]},{k:"solo",title:"On your own: a fresh shift",gen:i=>{let e=Wt(i,2100,2550,10),t=Wt(i,10,50,5),n=i()<.4,s=n?36:28;return{setup:{S:Ke.core,view:"side",panes:qt,hide:{point:!0}},ask:n?`A ${t} lb child swaps from a rear seat (arm 73) to the front (arm 37) in a ${Ct(e)} lb airplane. How far does the CG move, in inches?`:`A ${t} lb bag moves from Area 2 (123) to Area 1 (95) in a ${Ct(e)} lb airplane. How far does the CG move, in inches?`,unit:"in",tol:.02,ans:t*s/e,sol:[`Distance: ${n?"73 \u2212 37 = 36":"123 \u2212 95 = 28"} in`,`${t} \xD7 ${s} \xF7 ${Ct(e)} = ${(t*s/e).toFixed(2)} in, forward`]}}},{k:"see",title:"Departure and arrival",terms:[],setup:{S:Ke.trip,view:"side",panes:qt,burn:0},body:"Fuel is the one load that leaves in flight. Its arm, 48.0 in, is aft of this CG (41.7 in), so burning fuel moves the CG a little forward, and the weight comes down. Check both ends of the flight: the takeoff point and the landing point.",task:{ask:"Set the fuel used to 25.5 gal (3 hours at 8.5 gal per hour) and compare the two points.",goal:i=>Math.abs(i.S.burnGal-25.5)<.01,done:"The landing point is 153 lb lower and 0.4 in forward. Both are inside. In an airplane whose fuel sits far from the CG, the landing point can move out of the envelope even when the takeoff point is fine."}},{k:"judge",title:"Near the aft limit",setup:{S:()=>{let i=Ke.core();return i.bags.find(e=>e.id==="duffel").lb=40,i},view:"side",panes:qt},ask:"A loading is legal, but its CG is near the aft limit. What should you expect in flight?",choices:[{t:"Less stability in pitch, light elevator forces, and harder stall and spin recovery.",ok:!0,why:'PHAK p. 10-3: an aft CG has "a serious effect upon longitudinal stability", reduces the "capability to recover from stalls and spins", and gives "very light control forces".'},{t:"A heavy nose and a hard flare.",why:"That is the forward-CG side (PHAK p. 10-3)."},{t:"A higher stall speed.",why:"A forward CG raises the stall speed; an aft CG lowers it slightly but costs stability."},{t:"Nothing: inside the envelope, the airplane flies the same everywhere.",why:"Inside the envelope is legal, not identical: the handling changes across it."}]}]},{id:"air",n:4,g:"WB4",title:"Pressure and density altitude",mins:9,acs:"PA.I.F.K2a",intro:"Charts are entered with the air the airplane will fly in, not the field\u2019s elevation.",steps:[{k:"see",title:"Two altitudes the charts use",terms:["pa","isa","da"],setup:{S:Ke.fixed,P:{elev:5e3,altim:30.12,oat:30,kind:"takeoff"},view:"exterior",panes:["cond","da"]},body:"A field\u2019s elevation is not what the airplane feels. {pa} corrects the elevation for the day\u2019s pressure; {da} corrects that for temperature against the {isa}. The chart on the right is computed from the standard atmosphere: find the temperature, go up to the pressure altitude line, then across."},{k:"worked",title:"A hot afternoon at 5,000 ft",setup:{S:Ke.fixed,P:{elev:5e3,altim:30.12,oat:30,kind:"takeoff"},view:"exterior",panes:["cond","da"]},calc:[{t:"Pressure altitude = 5,000 + (29.92 \u2212 30.12) \xD7 1,000",v:"4,800 ft",from:"cond:pa",small:"A higher altimeter setting than 29.92 means denser-than-standard pressure: the pressure altitude is lower than the elevation."},{t:"Standard temperature at 4,800 ft = 15 \u2212 2 \xD7 4.8",v:"5.4 \xB0C",from:"cond:isa"},{t:"Today: 30 \xB0C",v:"24.6 \xB0C above standard",from:"cond:oat"},{t:"Density altitude, from the chart",v:"about 7,560 ft",from:"da:trace",small:"A common rule of thumb, 120 ft for each \xB0C above standard, gives 7,750 ft: close, but the chart is better.",res:!0}]},{k:"guided",title:"Your turn: pressure altitude",setup:{S:Ke.fixed,P:{elev:6200,altim:29.72,oat:20,kind:"takeoff"},view:"exterior",panes:["cond","da"],hide:{readouts:!0}},ask:"Field elevation 6,200 ft, altimeter setting 29.72. What is the pressure altitude, in feet?",unit:"ft",tol:10,ans:()=>6400,clues:["Each inch of mercury is about 1,000 ft.","29.92 \u2212 29.72 = 0.20 inHg: lower pressure than standard.","Lower pressure means a higher pressure altitude: 6,200 + 200."],sol:()=>["29.92 \u2212 29.72 = 0.20","0.20 \xD7 1,000 = 200 ft","6,200 + 200 = 6,400 ft"]},{k:"solo",title:"On your own: fresh field, fresh setting",gen:i=>{let e=Wt(i,500,7e3,100),t=Wt(i,2962,3042,1)/100,n=Ou(e,t);return{setup:{S:Ke.fixed,P:{elev:e,altim:t,oat:20,kind:"takeoff"},view:"exterior",panes:["cond","da"],hide:{readouts:!0}},ask:`Field elevation ${Ct(e)} ft, altimeter ${t.toFixed(2)}. Pressure altitude, in feet?`,unit:"ft",tol:10,ans:n,sol:[`29.92 \u2212 ${t.toFixed(2)} = ${(29.92-t).toFixed(2)}`,`\xD7 1,000 = ${Ct((29.92-t)*1e3)} ft`,`${Ct(e)} ${29.92-t>=0?"+":"\u2212"} ${Ct(Math.abs((29.92-t)*1e3))} = ${Ct(n)} ft`]}}},{k:"judge",title:"What the 172S table asks for",setup:{S:Ke.fixed,P:{elev:5e3,altim:30.12,oat:30,kind:"takeoff"},view:"exterior",panes:["table","rwy"]},ask:"Which two values do you enter the 172S takeoff table with?",choices:[{t:"Pressure altitude and outside air temperature.",ok:!0,why:"Rows are pressure altitude, columns are \xB0C. The table does the density altitude work itself: you do not convert first."},{t:"Density altitude and outside air temperature.",why:"Entering with density altitude counts the temperature twice: the table already has a column for it."},{t:"Field elevation and temperature.",why:"Elevation ignores the day\u2019s pressure; use pressure altitude."},{t:"Density altitude only.",why:"The 172S table has no density altitude axis."}]},{k:"judge",title:"Hot, high and humid",setup:{S:Ke.fixed,P:{elev:5e3,altim:29.92,oat:30,kind:"takeoff"},view:"exterior",panes:["cond","da"]},ask:"Two days with the same pressure altitude and temperature. One is humid, one is dry. Which gives the worse performance?",choices:[{t:"The humid day: moist air is less dense.",ok:!0,why:'PHAK p. 11-5: "moist air is lighter than dry air"; as water content rises, the air "becomes less dense, increasing density altitude and decreasing performance."'},{t:"The dry day: dry air is thinner.",why:"Water vapor is lighter than the air it replaces, so humid air is the thinner one."},{t:"Neither: only temperature and pressure count.",why:"Humidity counts too, though less than temperature; the charts do not include it, so allow for it."}]}]},{id:"takeoff",n:5,g:"WB5",title:"Takeoff distance",mins:14,acs:"PA.I.F.K1, PA.I.F.K2a, PA.I.F.K2d, PA.I.F.R1, PA.I.F.S2",intro:"Pick the right table, trace it, correct for the day, and compare with the runway you actually have.",steps:[{k:"see",title:"Which table, which column",terms:["gr","total"],setup:{S:Ke.fixed,P:{elev:3e3,altim:29.92,oat:20,kind:"takeoff",rwy:3200},view:"exterior",panes:["table","rwy"]},body:"The 172S has short field takeoff tables at 2,550, 2,400 and 2,200 lb. Use the one at or above your takeoff weight, never a lighter one: at 2,451 lb, the 2,550 lb table. Each cell has two numbers: the {gr} and the {total}."},{k:"worked",title:"Trace the table",setup:{S:Ke.fixed,P:{elev:3e3,altim:29.92,oat:20,kind:"takeoff",rwy:3200},view:"exterior",panes:["table","rwy"],trace:"steps",hide:{trace:!0,markers:!0}},calc:[{t:"Table: 2,451 lb rounds up to",v:"2,550 lb",from:"tab:to2550"},{t:"Row: pressure altitude",v:"3,000 ft",from:"rowp:to2550:3"},{t:"Column: temperature",v:"20 \xB0C",from:"col:to2550:2"},{t:"Ground roll",v:"1,310 ft",from:"cell:to2550:3,2,0"},{t:"Total to clear 50 ft",v:"2,240 ft",from:"cell:to2550:3,2,1"},{t:"On the runway",v:"lift-off and 50 ft",from:"rwy:total",res:!0}]},{k:"guided",title:"Your turn: between the rows",terms:["interp"],setup:{S:Ke.fixed,P:{elev:2500,altim:29.92,oat:25,kind:"takeoff",rwy:3200},view:"exterior",panes:["table","rwy"],hide:{trace:!0,markers:!0}},ask:"Pressure altitude 2,500 ft, 25 \xB0C, 2,550 lb table. What is the total distance to clear 50 ft?",unit:"ft",tol:15,ans:()=>wr(Bn.to2550,2500,25,1).value,clues:["{interp} twice: first across the temperatures, then between the altitudes.","At 2,000 ft: halfway from 2,035 (20 \xB0C) to 2,190 (30 \xB0C) = 2,112.5. At 3,000 ft: halfway from 2,240 to 2,420 = 2,330.","Halfway from 2,112.5 to 2,330."],sol:()=>["At 2,000 ft: (2,035 + 2,190) \xF7 2 = 2,112.5","At 3,000 ft: (2,240 + 2,420) \xF7 2 = 2,330","At 2,500 ft: (2,112.5 + 2,330) \xF7 2 = 2,221 ft"]},{k:"solo",title:"On your own: a fresh lookup",gen:i=>{let e=Wt(i,0,16,1)*500,t=Wt(i,0,8,1)*5,n=i()<.5?0:1,s=wr(Bn.to2550,e,t,n).value;return{setup:{S:Ke.fixed,P:{elev:e,altim:29.92,oat:t,kind:"takeoff",rwy:4e3},view:"exterior",panes:["table","rwy"],hide:{trace:!0,markers:!0}},ask:`2,550 lb, pressure altitude ${Ct(e)} ft, ${t} \xB0C. What is the ${n?"total distance to clear 50 ft":"ground roll"}?`,unit:"ft",tol:15,ans:s,col:n,sol:[`Read the ${n?"50 ft":"ground roll"} column, interpolating between rows and columns where needed.`,`Answer: ${Ct(s,0)} ft`]}}},{k:"judge",title:"Which distance answers the question?",setup:{S:Ke.fixed,P:{elev:3e3,altim:29.92,oat:20,kind:"takeoff",rwy:2600,obstacle:!0},view:"exterior",panes:["table","rwy"]},ask:"There is a line of 50 ft trees just past the end of the runway. Which distance tells you whether the takeoff works?",choices:[{t:"The total distance to clear 50 ft.",ok:!0,why:"The airplane has to be 50 ft up by the trees, not just off the ground. 2,240 ft here."},{t:"The ground roll.",why:"The ground roll ends at lift-off, at a few feet; the trees are 50 ft tall. 1,310 ft would look comfortable on a 2,600 ft runway, and it is the wrong number."},{t:"The average of the two.",why:"There is no such distance in the handbook."}]},{k:"worked",title:"Correct for wind and surface",setup:{S:Ke.fixed,P:{elev:2e3,altim:29.92,oat:10,kind:"takeoff",rwy:3e3,grass:!0},view:"exterior",panes:["table","rwy"]},body:"The table assumes a paved, level, dry runway and no wind. Its notes correct for the day. This course applies them in a fixed order: wind first, then the grass, as a share of the ground roll.",calc:[{t:"Table at 2,000 ft, 10 \xB0C",v:"1,110 and 1,890 ft",from:"cell:to2550:2,1,1"},{t:"Headwind",v:"\u221210% for each 9 kt",from:"note:takeoff",small:"Tailwind (up to 10 kt): +10% for each 2 kt."},{t:"Dry grass: 15% of the ground roll = 0.15 \xD7 1,110",v:"+167 ft to both",from:"note:takeoff"},{t:"Total: 1,890 + 167",v:"2,057 ft",from:"rwy:total",res:!0}]},{k:"judge",title:"The runway, to scale",terms:["margin"],setup:{S:Ke.fixed,P:{elev:2e3,altim:29.92,oat:10,kind:"takeoff",rwy:2800,grass:!0,margin:.5},view:"exterior",panes:["table","rwy"]},body:"The runway picture is drawn to scale: the yellow bar is the ground roll, the blue line climbs to 50 ft, and the orange line adds a {margin}.",ask:"The runway is 2,800 ft with 50 ft trees at the end. The corrected total is 2,057 ft and your personal margin is 50%. Go?",choices:[{t:"No: with the margin, about 3,085 ft is needed and only 2,800 ft is available.",ok:!0,why:"The chart distance fits, but nothing is left over for an imperfect takeoff in a used airplane. The margin is yours to set; this course uses 50%."},{t:"Yes: 2,057 ft fits on a 2,800 ft runway.",why:"It fits on paper. The handbook numbers come from a new airplane flown by a test pilot (PHAK p. 11-19); your margin is what covers the difference."},{t:"Yes: the ground roll is under half the runway.",why:"The trees make the 50 ft distance the one that counts, and then the margin."}]},{k:"predict",title:"Cool morning, hot afternoon",setup:{S:Ke.fixed,P:{elev:3e3,altim:29.92,oat:10,kind:"takeoff",rwy:3500},view:"exterior",panes:["cond","rwy"],cmp:!0},ask:"Same airplane, same runway. The temperature goes from 10 \xB0C in the morning to 35 \xB0C in the afternoon. What changes?",choices:[{t:"Only the temperature input; but the density altitude and both distances go up.",ok:!0},{t:"The pressure altitude goes up too."},{t:"Only the ground roll changes."}],task:{ask:"Set the temperature to 35 \xB0C. The changed input and results are marked; the faint markers are the cool morning.",goal:i=>i.P.oat>=34,cmp:!0,done:"One input changed. Pressure altitude did not; density altitude rose about 2,800 ft (from about 3,100 to 5,900 ft); the total distance went from 2,080 to 2,513 ft."}}]},{id:"landing",n:6,g:"WB6",title:"Landing distance",mins:8,acs:"PA.I.F.K1, PA.I.F.K2d, PA.I.F.S2",intro:"The same table work, at the other end of the flight.",steps:[{k:"worked",title:"Read the landing table",setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20,kind:"landing",rwy:2600},view:"exterior",panes:["table","rwy"]},body:"The 172S landing table is for 2,550 lb; use it at any landing weight up to that. Its notes: \u221210% for each 9 kt of headwind, +10% for each 2 kt of tailwind, and on dry grass add 45% of the ground roll.",calc:[{t:"Row 4,000 ft, column 20 \xB0C: ground roll",v:"675 ft",from:"cell:ld2550:4,2,0"},{t:"Total from 50 ft",v:"1,495 ft",from:"cell:ld2550:4,2,1"},{t:"Dry grass: 0.45 \xD7 675",v:"+304 ft",from:"note:landing"},{t:"On grass: 1,495 + 304",v:"1,799 ft",from:"rwy:total",res:!0}]},{k:"guided",title:"Your turn: a headwind",setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20,kind:"landing",rwy:2600,wind:18},view:"exterior",panes:["table","rwy"],hide:{markers:!0}},ask:"Same table, 1,495 ft total, with an 18 kt headwind. Corrected total, in feet?",unit:"ft",tol:10,ans:()=>1495*.8,clues:["10% less for each 9 kt.","18 kt is two steps of 9 kt: 20% less."],sol:()=>["18 \xF7 9 = 2 steps of 10%","1,495 \xD7 0.80 = 1,196 ft"]},{k:"solo",title:"On your own: lookup and one correction",gen:i=>{let e=Wt(i,0,8,1)*1e3,t=Wt(i,0,4),n=t*10,s=Wt(i,0,2),r=s===0?9*Wt(i,1,2):s===1?-2*Wt(i,1,3):0,o=s===2,a=e/1e3,l=Bn.ld2550.rows[a][t][0],c=Bn.ld2550.rows[a][t][1],h=$u("landing",l,c,r,o);return{setup:{S:Ke.fixed,P:{elev:e,altim:29.92,oat:n,kind:"landing",rwy:3e3,wind:r,grass:o},view:"exterior",panes:["table","rwy"],hide:{markers:!0,trace:!0}},ask:`Landing at ${Ct(e)} ft pressure altitude, ${n} \xB0C, ${r>0?`${r} kt headwind`:r<0?`${-r} kt tailwind`:"dry grass runway"}. Corrected total distance from 50 ft?`,unit:"ft",tol:10,ans:h.total,sol:[`Table: ground roll ${Ct(l)} ft, total ${Ct(c)} ft`,...h.steps.map(u=>u.say),`Answer: ${Ct(h.total,0)} ft`]}}},{k:"judge",title:"What the chart\u2019s total is",setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20,kind:"landing",rwy:2600},view:"exterior",panes:["table","rwy"]},ask:"Which describes the table\u2019s total landing distance?",choices:[{t:"From 50 ft over the threshold to a stop, flown with the handbook\u2019s technique, on a paved, level, dry runway with no wind. No margin is included.",ok:!0,why:"Conditions: flaps 30\xB0, power off, maximum braking, 61 KIAS at 50 ft. Anything else (a fast approach, a long flare) adds distance the table does not show."},{t:"From the threshold to a stop, with a safety margin already added.",why:"The table starts 50 ft up and has no margin in it; the margin is yours."},{t:"The ground roll plus 50 ft.",why:"The air distance from 50 ft to touchdown is hundreds of feet, not 50."}]},{k:"see",title:"The landing on the runway",terms:[],setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20,kind:"landing",rwy:2200,grass:!0},view:"exterior",panes:["table","rwy"]},body:"On the runway picture a landing runs the other way: over the threshold at 50 ft, the air distance to touchdown, then the ground roll. Try a grass strip and a tailwind in the conditions.",task:{ask:"Add a 4 kt tailwind (wind \u22124) and watch the stop point move.",goal:i=>i.P.wind<=-4,done:"Four knots of tailwind added 20%: on a short grass strip that is the difference between a margin and none."}}]},{id:"climb",n:7,g:"WB7",title:"Climb and cruise",mins:10,acs:"PA.I.F.K1, PA.I.F.R3, PA.I.F.S2",intro:"Rate of climb is per minute; clearing terrain is per mile. The wind connects them.",steps:[{k:"see",title:"Rate against gradient",terms:["roc","grad"],setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20},view:"exterior",panes:["climbtab","climb"],climb:[{fpm:555,gs:63,name:"Into a 10 kt headwind",cls:""},{fpm:555,gs:83,name:"With a 10 kt tailwind",cls:"b"}],ridge:{nm:3,ft:1400}},body:"Both airplanes climb at 555 fpm: the dots, one minute apart, are at the same heights. Over the ground they are not: the {grad} into the wind is steeper. Whether you clear the ridge depends on the gradient, not the rate."},{k:"worked",title:"From the table to the gradient",setup:{S:Ke.fixed,P:{elev:4e3,altim:29.92,oat:20},view:"exterior",panes:["climbtab","climb"],climb:[{fpm:555,gs:63,name:"Climb",cls:""}],ridge:{nm:3,ft:1400}},calc:[{t:"Maximum rate of climb, 4,000 ft, 20 \xB0C",v:"555 fpm",from:"ctab:2,2"},{t:"Groundspeed: 73 KIAS climb into a 10 kt headwind",v:"about 63 kt",small:"Course simplification: true airspeed taken as the indicated climb speed."},{t:"Gradient = 555 \xD7 60 \xF7 63",v:"529 ft per NM",res:!0},{t:"At the ridge, 3 NM out",v:"1,586 ft: clears 1,400 ft"}]},{k:"guided",title:"Your turn: time, fuel and distance to climb",setup:{S:Ke.fixed,P:{elev:2e3},view:"exterior",panes:["tfd","climb"],climb:[{fpm:600,gs:73,name:"Climb",cls:""}]},ask:"Climb from 2,000 to 6,000 ft (standard temperature, no wind). How much fuel does the climb use, in gallons?",unit:"gal",tol:.05,ans:()=>1.4,clues:["Every row counts from sea level.","Subtract the 2,000 ft row from the 6,000 ft row.","Fuel: 2.2 \u2212 0.8."],sol:()=>["6,000 ft row: 10 min, 2.2 gal, 13 NM","2,000 ft row: 3 min, 0.8 gal, 4 NM","Climb: 7 min, 1.4 gal, 9 NM"]},{k:"solo",title:"On your own: a gradient",gen:i=>{let e=Wt(i,40,80,1)*10,t=Wt(i,55,95,1),n=Jp(e,t);return{setup:{S:Ke.fixed,view:"exterior",panes:["climbtab","climb"],climb:[{fpm:e,gs:t,name:"Climb",cls:""}],hide:{readouts:!0}},ask:`${e} fpm at a groundspeed of ${t} kt. Climb gradient, in feet per NM?`,unit:"ft/NM",tol:5,ans:n,sol:[`${e} \xD7 60 = ${Ct(e*60)} ft per hour`,`\xF7 ${t} NM per hour = ${Ct(n,0)} ft per NM`]}}},{k:"worked",title:"Cruise: fuel for a leg",setup:{S:Ke.fixed,view:"exterior",panes:["cruise","climb"],climb:[]},calc:[{t:"6,000 ft, 2,500 RPM, standard temperature",v:"114 KTAS, 9.0 gph",from:"cruise:11"},{t:"Headwind 14 kt: groundspeed",v:"100 kt"},{t:"Leg 120 NM: time",v:"1.2 h"},{t:"Fuel = 9.0 \xD7 1.2",v:"10.8 gal",res:!0}]},{k:"judge",title:"Range and endurance",terms:["range"],setup:{S:Ke.fixed,view:"exterior",panes:["cruise","climb"],climb:[]},ask:"A 20 kt headwind on the whole trip. What does it change?",choices:[{t:"Range drops; endurance does not.",ok:!0,why:"Fuel burns per hour; the hours do not care about the wind, but the miles covered in them do (PHAK p. 11-9)."},{t:"Endurance drops; range does not.",why:"Endurance is time: the same fuel flow gives the same hours."},{t:"Both drop.",why:"Only the distance over the ground changes."}]}]},{id:"decide",n:8,g:"WB8",title:"The departure decision",mins:15,acs:"PA.I.F.R1, PA.I.F.R2, PA.I.F.R3, PA.I.F.S1, PA.I.F.S2",intro:"Load and check; find the air and the chart; compare the distance with the runway and your margin; find what limits you, change one thing, and check again.",final:!0,steps:[{k:"evidence",title:"1. Load and check",setup:{S:Ke.core,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"side",panes:qt,hide:{checks:!0}},ask:"Four days of camping for three people: everything is loaded as they put it in. Click the evidence of the check that fails.",right:["point:takeoff"],why:"Takeoff CG 47.6 in, aft of the 47.3 in limit. The weight, 2,451 lb, is fine."},{k:"predict",title:"2. Would less fuel fix it?",setup:{S:Ke.core,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"side",panes:qt},ask:"Someone suggests draining 10 gallons. Would that bring the CG inside?",choices:[{t:"No: fuel\u2019s arm (48.0) is right next to the CG, so removing it barely moves the CG, and it takes away fuel you may need.",ok:!0},{t:"Yes: less weight always helps the CG."},{t:"Yes: fuel is the heaviest load."}],task:{ask:"Try it: set the fuel to 14 gal, look at the point, then press Undo.",goal:i=>i.flags.lowFuel&&i.flags.undo,cmp:!0,done:"With 10 gal less the CG is still 47.6 in: out. Removing fuel changes both the loading and the fuel you have (14 CFR 91.151: day VFR needs the trip plus 30 minutes). Moving a bag changes neither the weight nor the fuel."}},{k:"see",title:"3. Fix it, keep the weight",setup:{S:Ke.core,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"side",panes:qt},body:"A weight shift fixes a CG problem without leaving anyone or anything behind.",task:{ask:"Make every check pass without changing the total weight (2,451 lb).",goal:i=>i.c.ok&&Math.abs(i.c.takeoff.w-2451)<.5,cmp:!0,done:"Every check passes at 2,451 lb. Now the runway."}},{k:"guided",title:"4. The air",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"exterior",panes:["cond","da"],hide:{readouts:!0}},ask:"Field elevation 4,500 ft, altimeter 29.82, 30 \xB0C. What pressure altitude do you enter the table with?",unit:"ft",tol:10,ans:()=>4600,clues:["29.92 \u2212 29.82 = 0.10 inHg.","Lower than standard: add 100 ft."],sol:()=>["(29.92 \u2212 29.82) \xD7 1,000 = 100 ft","4,500 + 100 = 4,600 ft","Density altitude is about 7,300 ft: hot and high."]},{k:"guided",title:"5. The chart",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"exterior",panes:["table","rwy"],hide:{trace:!0,markers:!0}},ask:"Trees at the end of the runway. From the 2,550 lb table at 4,600 ft and 30 \xB0C, what distance do you need (before any margin)?",unit:"ft",tol:15,ans:()=>wr(Bn.to2550,4600,30,1).value,clues:["Trees: the total distance to clear 50 ft, in the 30 \xB0C column.","4,000 ft: 2,685. 5,000 ft: 2,975.","4,600 is 60% of the way: 2,685 + 0.6 \xD7 290."],sol:()=>["30 \xB0C column, 50 ft: 2,685 at 4,000 ft and 2,975 at 5,000 ft","2,685 + 0.6 \xD7 (2,975 \u2212 2,685) = 2,859 ft"]},{k:"judge",title:"6. Against the runway",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"exterior",panes:["table","rwy"]},ask:"The runway is 3,800 ft. With your 50% margin, what limits this departure now?",choices:[{t:"The takeoff distance: 2,859 \xD7 1.5 = 4,289 ft is more than 3,800 ft.",ok:!0,why:"The loading is fixed; the hot, high afternoon is now the limit."},{t:"Nothing: 2,859 ft fits on 3,800 ft.",why:"It fits without a margin. With your margin it does not."},{t:"The CG.",why:"Moving the duffel fixed the CG."},{t:"The weight.",why:"2,451 lb is under 2,550."}]},{k:"see",title:"7. Change one thing, then verify",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"exterior",panes:["cond","rwy"],cmp:!0},body:"Pick one thing you can really change: leave in the cool of the morning, or wait for a headwind down this runway.",task:{ask:"Change one condition so that the distance with your margin fits on the runway.",goal:i=>i.p.ok&&i.p.fits&&i.c.ok,cmp:!0,done:"With the change, the needed distance (margin included) fits. Verify on the day: the temperature and the wind you plan on must be the ones you get."}},{k:"judge",title:"8. When the chart has no answer",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:45,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5},view:"exterior",panes:["table","rwy"]},ask:"The next day it is 45 \xB0C at the field. What does the table tell you?",choices:[{t:"Nothing: 45 \xB0C is past the last column (40 \xB0C). Do not extrapolate; without data there is no planned takeoff.",ok:!0,why:"Past the edge of a chart nobody has measured the airplane. Wait for cooler air, or get data that covers the day."},{t:"Use the 40 \xB0C column: it is close enough.",why:"That underestimates the distance: every column to the right is longer."},{t:"Add the same step as from 30 to 40 \xB0C.",why:"That is extrapolation: a guess about performance that was never measured."}]},{k:"judge",title:"9. When a condition is missing",setup:{S:Ke.fixed,P:{elev:4500,altim:29.82,oat:30,kind:"takeoff",rwy:3800,obstacle:!0,margin:.5,known:{oat:!1,altim:!0,wind:!0}},view:"exterior",panes:["cond","rwy"]},ask:"The weather report you have gives the wind and the altimeter setting but no temperature. What can you plan?",choices:[{t:"No takeoff distance yet: the table needs the temperature. Get it (a current report, or the thermometer on the airplane) before you plan the takeoff.",ok:!0,why:"Every column of the table is a temperature. Without one you cannot enter it, and 14 CFR 91.103 asks you to know the takeoff data before the flight."},{t:"Assume a standard day (15 \xB0C less 2 \xB0C per 1,000 ft).",why:"A summer afternoon can be 20 \xB0C or more above standard: assuming standard can hide hundreds of feet of takeoff distance."},{t:"Use the coolest column: it gives a number.",why:"It gives the shortest number in the row: the least conservative guess."}]}]}];var tm=i=>String(i).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),vn=i=>Math.round(i*10)/10,Gu={x0:50,x1:404,y0:16,y1:288,W:420,H:330};function lb(i="cg"){return i==="moment"?{a:50,b:130,w0:1500,w1:2600,step:10,lab:"Loaded airplane moment \xF7 1,000 (lb-in)"}:{a:34,b:50,w0:1500,w1:2600,step:1,lab:"CG, inches aft of datum (station 0)"}}function nm(i,e,t){let n=lb(i),s=Gu,r=i==="moment"?e*t/1e3:e;return[s.x0+(r-n.a)/(n.b-n.a)*(s.x1-s.x0),s.y1-(t-n.w0)/(n.w1-n.w0)*(s.y1-s.y0)]}function im({trace:i=null,hideRead:e=!1,emph:t=null}={}){let u=m=>50+m/32*354,d=m=>278-m/400*262,f="";for(let m=0;m<=32;m+=2)f+=`<line x1="${u(m)}" y1="16" x2="${u(m)}" y2="278" class="grid${m%4===0?" maj":""}"/>${m%4===0?`<text x="${u(m)}" y="293" class="tick" text-anchor="middle">${m}</text>`:""}`;for(let m=0;m<=400;m+=25)f+=`<line x1="50" y1="${d(m)}" x2="404" y2="${d(m)}" class="grid${m%50===0?" maj":""}"/>${m%50===0?`<text x="45" y="${d(m)+4}" class="tick" text-anchor="end">${m}</text>`:""}`;let g=[["front","Pilot and front passenger",400],["rear","Rear passengers",400],["fuel","Fuel",318],["b1","Baggage Area 1",120],["b2","Baggage Area 2",50]];for(let[m,p,x]of g){let w=_l.find(E=>E.id===m),M=Math.min(x,32*1e3/w.arm),v=u(M*w.arm/1e3),R=d(M);f+=`<line x1="${u(0)}" y1="${d(0)}" x2="${vn(v)}" y2="${vn(R)}" class="sline s-${m}${t===m?" emph":""}"/>`;let S=m==="front"||v+4>344?"end":"start",b=m==="front"?v+30:S==="end"?v-4:Math.min(v+4,400);f+=`<text x="${vn(b)}" y="${vn(R+(m==="b2"?5:-5))}" class="slab s-${m}" text-anchor="${S}">${tm(p)}</text>`}if(i){let m=_l.find(M=>M.id===i.st),p=i.w*m.arm/1e3,x=u(p),w=d(i.w);f+=`<line x1="50" y1="${w}" x2="${x}" y2="${w}" class="trace"/><circle cx="${x}" cy="${w}" r="4.5" class="tdot"/>`,e||(f+=`<line x1="${x}" y1="${w}" x2="${x}" y2="278" class="trace"/><text x="${x+4}" y="272" class="tread">${Te(p,2)}</text>`)}return`<svg class="fig" viewBox="0 0 420 320" role="img" aria-label="Loading graph"><rect x="50" y="16" width="354" height="262" class="plot"/>${f}
    <text x="${454/2}" y="314" class="axl" text-anchor="middle">Load moment \xF7 1,000 (lb-in)</text>
    <text x="13" y="${294/2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${294/2})">Load weight (lb)</text></svg>`}function sm({planes:i=[],ridge:e=null,nmMax:t=6,ftMax:n=3e3,hide:s=!1,minutes:r=!0}={}){let d=m=>52+m/t*352,f=m=>222-m/n*206,g="";for(let m=0;m<=t;m+=1)g+=`<line x1="${d(m)}" y1="16" x2="${d(m)}" y2="222" class="grid maj"/><text x="${d(m)}" y="237" class="tick" text-anchor="middle">${m}</text>`;for(let m=0;m<=n;m+=500)g+=`<line x1="52" y1="${f(m)}" x2="404" y2="${f(m)}" class="grid${m%1e3===0?" maj":""}"/>${m%1e3===0?`<text x="47" y="${f(m)+4}" class="tick" text-anchor="end">${Te(m)}</text>`:""}`;e&&(g+=`<path d="M${d(e.nm-.6)} 222 L${d(e.nm)} ${f(e.ft)} L${d(e.nm+.5)} 222 Z" class="ridge"/><text x="${d(e.nm)}" y="203" class="tick" text-anchor="middle">Ridge</text><text x="${d(e.nm)}" y="215" class="tick" text-anchor="middle">${Te(e.ft)} ft</text>`);for(let m of i){let p=m.fpm*60/m.gs,x=Math.min(t,n/p),w=x*p;if(g+=`<line x1="${d(0)}" y1="${f(0)}" x2="${vn(d(x))}" y2="${vn(f(w))}" class="cpath ${m.cls||""}"/>`,r)for(let M=1;M<20;M++){let v=m.gs/60*M;if(v>x)break;g+=`<circle cx="${vn(d(v))}" cy="${vn(f(m.fpm*M))}" r="3" class="tick-dot ${m.cls||""}"/>`}s||(g+=`<text x="${vn(Math.min(d(x),400))}" y="${vn(f(w)+(m.cls==="b"?16:-6))}" class="clab ${m.cls||""}" text-anchor="end">${tm(m.name)}: ${Te(m.fpm)} fpm at ${Te(m.gs)} kt = ${Te(p,0)} ft/NM</text>`)}return`<svg class="fig" viewBox="0 0 420 260" role="img" aria-label="Climb side view"><rect x="52" y="16" width="352" height="206" class="plot"/>${g}
    <text x="${456/2}" y="254" class="axl" text-anchor="middle">Ground distance from lift-off (NM)${r?" \xB7 dots: one minute apart":""}</text>
    <text x="13" y="${238/2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${238/2})">Height gained (ft)</text></svg>`}function rm({trace:i=null,hideRead:e=!1}={}){let d=p=>52+(p- -20)/65*352,f=p=>278-(p- -2e3)/16e3*262,g="";for(let p=-20;p<=45;p+=5)g+=`<line x1="${d(p)}" y1="16" x2="${d(p)}" y2="278" class="grid${p%10===0?" maj":""}"/>${p%10===0?`<text x="${d(p)}" y="293" class="tick" text-anchor="middle">${p}</text>`:""}`;for(let p=-2e3;p<=14e3;p+=1e3)g+=`<line x1="52" y1="${f(p)}" x2="404" y2="${f(p)}" class="grid${p%2e3===0?" maj":""}"/>${p%2e3===0?`<text x="47" y="${f(p)+4}" class="tick" text-anchor="end">${Te(p)}</text>`:""}`;for(let p=0;p<=1e4;p+=1e3){let x=[];for(let v=-20;v<=45;v+=2.5){let R=Sr(p,v);R>=-2e3&&R<=14e3&&x.push(`${vn(d(v))},${vn(f(R))}`)}g+=`<polyline points="${x.join(" ")}" class="paline${p%2e3===0?" maj":""}"/>`;let w=44,M=Sr(p,w);M<=14e3&&p%2e3===0&&(g+=`<text x="${d(w)-2}" y="${f(M)-3}" class="palab" text-anchor="end">${Te(p)}</text>`)}let m=[];for(let p=0;p<=12e3;p+=500)m.push(`${vn(d(Ao(p)))},${vn(f(Sr(p,Ao(p))))}`);if(g+=`<polyline points="${m.join(" ")}" class="stdline"/><text x="${d(Ao(9e3))-4}" y="${f(9e3)}" class="palab std" text-anchor="end">Standard temperature</text>`,i){let p=Sr(i.pa,i.oat),x=d(i.oat),w=f(p);g+=`<line x1="${x}" y1="278" x2="${x}" y2="${w}" class="trace"/><circle cx="${x}" cy="${w}" r="4.5" class="tdot"/>`,e||(g+=`<line x1="${x}" y1="${w}" x2="52" y2="${w}" class="trace"/><text x="56" y="${w-4}" class="tread">${Te(p,0)} ft</text>`)}return`<svg class="fig" viewBox="0 0 420 320" role="img" aria-label="Density altitude chart"><rect x="52" y="16" width="352" height="262" class="plot"/>${g}
    <text x="${456/2}" y="314" class="axl" text-anchor="middle">Outside air temperature (\xB0C) \xB7 lines: pressure altitude (ft)</text>
    <text x="13" y="${294/2}" class="axl" text-anchor="middle" transform="rotate(-90 13 ${294/2})">Density altitude (ft)</text></svg>`}var lt=i=>String(i??"").replace(/[&<>]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[e]),am=1/0,lm=i=>{am=i},on=(i,e,t,n=.35,s=.3)=>Math.min(we(ye(i,e,e+n)),t==null||t>am-.6?1:1-we(ye(i,t-s,t))),mn=i=>Array.isArray(i)?[...i]:[i,null],om={empty:"var(--empty)",front:"var(--front)",rear:"var(--rear)",b1:"var(--b1)",b2:"var(--b2)",fuel:"var(--fuel)"};function Wu(i){if(typeof i=="string"){if(!Ke[i])throw new Error("no loading "+i);return Ke[i]()}let e=i.base?Ke[i.base]():bl({}),t=Bu(i);if(delete t.base,t.seats&&(t.seats={...e.seats,...t.seats}),t.bags){let n=Bu(e.bags);for(let s of t.bags){let r=n.findIndex(o=>o.id===s.id);r>=0?n[r]={...n[r],...s}:n.push(s)}t.bags=n}return{...e,...t}}function cm(i,e){let t=typeof e=="number"?e:To(Wu(e||"s2")).takeoff.w;return em({...Qp(),...i},t)}function Co(i,e=[]){let t=new Map;for(let o of e)for(let a of[].concat(o.k)){if(t.has(a))throw new Error("shown twice: "+a);t.set(a,o.t)}let n=[...i.querySelectorAll("[data-n]")],s=new Set(n.map(o=>o.dataset.n));for(let o of t.keys())if(!s.has(o))throw new Error("nothing called "+o+" on this card (has "+[...s].slice(0,60).join(" ")+")");let r=n.map(o=>({t:t.get(o.dataset.n),v:o.querySelector(":scope > .v")||o,pill:o.querySelector(":scope > .pill")}));return o=>{for(let a of r){let l=a.t==null?0:we(ye(o,a.t-.05,a.t+.25));a.v.style.opacity=l.toFixed(3),a.pill&&(a.pill.style.opacity=(1-l).toFixed(3))}}}function Ro(i,e=[],t="now"){let n=e.map(s=>{let r=[].concat(s.k).flatMap(o=>[...i.querySelectorAll(`[data-r="${o}"],[data-n="${o}"]`)]);if(!r.length)throw new Error("nothing to light: "+s.k);return{...s,t:mn(s.t),els:r}});return s=>{let r=new Set,o=new Set;for(let a of n)for(let l of a.els)o.add(l),s>=a.t[0]&&(a.t[1]==null||s<a.t[1])&&r.add(l);for(let a of o)a.classList.toggle(t,r.has(a))}}var wl=(i,e="",t="")=>`<td data-n="${i}" class="${t}"><i class="pill"></i><span class="v">${e}</span></td>`;function cb(i,e){let t=(Array.isArray(i.load)?i.load:[{t:-1,load:i.load}]).map(v=>({t:v.t,c:To(Wu(v.load)),S:Wu(v.load)})),n=i.cols||["w","a","m","i"],s={w:"Weight (lb)",a:"Arm (in)",m:"Moment (lb-in)",i:"Moment \xF7 1,000"},r=t[0].c,o=(v,R)=>v.rows.find(S=>S.id===R),a={ramp:"Ramp weight and moment",takeoff:"Takeoff weight and moment",landing:"Landing weight and moment",taxi:"Start, taxi and runup fuel",burn:"Fuel used in flight",cg:"Takeoff CG",lcg:"Landing CG",...i.names||{}},l=(v,R,S)=>{let b=v.c;if(R==="cg"||R==="lcg"){let _=R==="cg"?b.takeoff:b.landing;return S==="e"?`${Te(_.m,0)} \xF7 ${Te(_.w,0)} =`:`${Te(_.cg,2)} in`}if(["ramp","takeoff","landing"].includes(R)){let _=b[R];return{w:Te(_.w,0),a:Te(_.cg,2),m:Te(_.m,0),i:Te(_.m/1e3,2)}[S]}if(R==="taxi"||R==="burn"){let _=b[R];return{w:Te(_.w,0),a:"48.0",m:Te(_.m,0),i:Te(_.m/1e3,2)}[S]}let E=o(b,R);return S==="n"?R==="fuel"?`${Te(E.gal,E.gal%1?1:0)} gal \xD7 6 lb/gal`:(E.items||[]).filter(_=>_[1]>0).map(([_,y])=>`${_} ${Te(y)}`).join(" \xB7 "):{w:Te(E.w,0),a:Te(E.arm,E.given?2:1),m:Te(E.m,0),i:Te(E.m/1e3,2)}[S]},c=v=>a[v]||(v==="empty"?"Empty weight (course record)":v==="fuel"?"Fuel":o(r,v).name),h=new Set((i.show||[]).flatMap(v=>[].concat(v.k))),u=v=>h.has(v+".n"),d=i.rows||["empty","front","rear","b1","b2","fuel","ramp","taxi","takeoff","cg"];e.innerHTML=`<table class="wst"><thead><tr><th>Item</th>${n.map(v=>`<th${v==="i"?' data-n="hi"':""}><span class="v">${s[v]}</span></th>`).join("")}</tr></thead><tbody>${d.map(v=>{if(v==="cg"||v==="lcg")return`<tr class="cg" data-r="${v}"><td>${c(v)}</td><td colspan="${n.length}"><span data-n="${v}.e" class="v"></span> <span data-n="${v}.v" class="v"></span></td></tr>`;let R=["ramp","takeoff","landing"].includes(v);return`<tr class="${R?"tot":""}" data-r="${v}"><td>${om[v]?`<span class="dot" style="background:${om[v]}"></span>`:""}${lt(c(v))}${u(v)?`<small data-n="${v}.n" class="v"></small>`:""}</td>${n.map(S=>R&&S==="a"?"<td></td>":wl(v+"."+S)).join("")}</tr>`}).join("")}</tbody></table>`,n.includes("i")&&!(i.show||[]).some(v=>[].concat(v.k).includes("hi"))&&e.querySelector('[data-n="hi"]').removeAttribute("data-n");let f=[...e.querySelectorAll("[data-n]")].filter(v=>v.dataset.n.includes(".")).map(v=>{let[R,S]=v.dataset.n.split(".");return{id:R,k:S,el:v,v:v.querySelector(".v")||v}}),g=Co(e,i.show),m=[...e.querySelectorAll("tr[data-r]")],p=(i.show||[]).flatMap(v=>[].concat(v.k).map(R=>[v.t,R.split(".")[0]])).sort((v,R)=>v[0]-R[0]),x=i.hi?Ro(e,i.hi):null,w=Ro(e,i.bad,"bad"),M=-1;return v=>{let R=0;if(t.forEach((S,b)=>{v>=S.t&&(R=b)}),R!==M){for(let S of f){let b=l(t[R],S.id,S.k),E=R?l(t[R-1],S.id,S.k):b;S.v.textContent=b,S.el.classList.toggle("chg",R>0&&b!==E)}M=R}if(g(v),w(v),x)x(v);else{let S=null;for(let[b,E]of p)v>=b&&(S=E);i.nowOut!=null&&v>=i.nowOut&&(S=null);for(let b of m)b.classList.toggle("now",b.dataset.r===S)}}}function hb(i,e){let t={climb:zu,tfd:Hu,cruise:Vu}[i.tab],n=t||Bn[i.tab];if(!n)throw new Error("no table "+i.tab);let s=n.name.split(/ (?=at )/),r=(f,g)=>g||Array.from({length:f},(m,p)=>p),o,a,l=(f,g,m="",p="th")=>`<${p} data-n="${f}" class="${m}"><i class="pill"></i><span class="v">${g}</span></${p}>`;if(t)if(i.tab==="climb"){let f=r(n.t.length,i.cols),g=r(n.pa.length,i.rows);o=`<tr><th>Press. alt. (ft)</th>${f.map(m=>l("t"+m,`${n.t[m]} \xB0C`)).join("")}</tr>`,a=g.map(m=>`<tr>${l("p"+m,n.pa[m]===0?"S.L.":Te(n.pa[m]))}${f.map(p=>wl(`c${m}.${p}`,n.rows[m][p]==null?"\u2014":Te(n.rows[m][p]))).join("")}</tr>`).join("")}else{let f=r(n.cols.length,i.cols),g=r(n.rows.length,i.rows);o=`<tr>${f.map(m=>`<th>${lt(n.cols[m])}</th>`).join("")}</tr>`,a=g.map(m=>`<tr>${f.map(p=>p===0?l("p"+m,n.rows[m][0]===0?"S.L.":Te(n.rows[m][0])):wl(`c${m}.${p}`,i.tab==="tfd"&&p===4||i.tab==="cruise"&&p===4?n.rows[m][p].toFixed(1):Te(n.rows[m][p]))).join("")}</tr>`).join("")}else{let f=r(n.t.length,i.cols),g=r(n.pa.length,i.rows);o=`<tr><th rowspan="2">Press. alt. (ft)</th>${f.map(m=>`<th colspan="2" data-n="t${m}"><i class="pill"></i><span class="v">${n.t[m]} \xB0C</span></th>`).join("")}</tr><tr>${f.map(m=>`<th class="sub" data-r="g${m}">Grnd roll</th><th class="sub" data-n="${m===f[0]?"h50":"h50."+m}"><i class="pill"></i><span class="v">50 ft</span></th>`).join("")}</tr>`,a=g.map(m=>`<tr>${l("p"+m,n.pa[m]===0?"S.L.":Te(n.pa[m]))}${f.map(p=>[0,1].map(x=>wl(`c${m}.${p}.${x}`,Te(n.rows[m][p][x]))).join("")).join("")}</tr>`).join("")}e.innerHTML=`<table class="ptab"><caption>${lt(s[0])}${s[1]?` <span data-n="cap" class="v">${lt(s[1])}</span>`:""}</caption><thead>${o}</thead><tbody>${a}</tbody></table>${i.notes?`<p class="cnd">${i.notes.map((f,g)=>`<span data-n="n${g}" class="v">${f}</span>`).join("<br>")}</p>`:""}`;let c=(i.show||[]).flatMap(f=>{let g=[].concat(f.k);return[{t:f.t,k:g.includes("h50")?[...g,...[...e.querySelectorAll('[data-n^="h50."]')].map(m=>m.dataset.n)]:g}]}),h=Co(e,c),u=Ro(e,i.hi,"used"),d=Ro(e,i.hit,"hit");return f=>{h(f),u(f),d(f)}}var ub={elev:"Field elevation",altim:"Altimeter setting",pa:"Pressure altitude",oat:"Outside air temperature",isa:"Standard temperature there",da:"Density altitude",wind:"Wind along the runway",surf:"Runway surface",rwy:"Runway available",obst:"Obstacle at the end",margin:"Your planning margin",w:"Takeoff weight"};function db(i,e){let t=(Array.isArray(i.P)?i.P:[{t:-1,P:i.P}]).map(c=>({t:c.t,p:cm(c.P,c.load||i.load)})),n=(c,h)=>{let u=c.P,d=u.known||{};return{elev:`${Te(u.elev)} ft`,altim:`${u.altim.toFixed(2)} inHg`,pa:`${Te(c.pa)} ft`,oat:d.oat===!1?"not reported":`${Te(u.oat)} \xB0C`,isa:`${Te(c.isa,1)} \xB0C`,da:d.oat===!1?"unknown":`${(i.about?"about ":"")+Te(i.about?Math.round(c.da/100)*100:c.da,0)} ft`,wind:u.wind>0?`${Te(u.wind)} kt headwind`:u.wind<0?`${Te(-u.wind)} kt tailwind`:"calm",surf:u.grass?"dry grass":"paved, dry",rwy:`${Te(u.rwy)} ft`,obst:u.obstacle?"50 ft trees":"none",margin:`${Te(u.margin*100)}%`,w:`${Te(c.weight,0)} lb`}[h]};e.innerHTML=`<div class="cgrid ${i.two?"two":""}">${i.items.map(c=>`<div class="ci ${["pa","isa","da"].includes(c)?"comp":""}" data-r="${c}"><span class="n">${ub[c]}</span><b data-n="${c}"><i class="pill"></i><span class="v"></span></b></div>`).join("")}</div>`;let s=Co(e,i.show),r=[...e.querySelectorAll(".ci")],o=(i.show||[]).flatMap(c=>[].concat(c.k).map(h=>[c.t,h])).sort((c,h)=>c[0]-h[0]),a=i.hi?Ro(e,i.hi):null,l=-1;return c=>{let h=0;if(t.forEach((u,d)=>{c>=u.t&&(h=d)}),h!==l){for(let u of r)u.querySelector(".v").textContent=n(t[h].p,u.dataset.r);l=h}if(s(c),a)a(c);else{let u=null;for(let[d,f]of o)c>=d&&(u=f);i.nowOut!=null&&c>=i.nowOut&&(u=null);for(let d of r)d.classList.toggle("now",d.dataset.r===u)}}}function fb(i,e){let t=i.mode||"cg",n=Gu,s=(S,b)=>nm(t,S,b),r=S=>Math.round(S*100)/100,o="";if(t==="cg")for(let S=34;S<=50;S++){let b=s(S,2e3)[0];o+=`<line x1="${b}" y1="${n.y0}" x2="${b}" y2="${n.y1}" class="grid${S%2?"":" maj"}"/>`}else for(let S=50;S<=130;S+=10){let b=n.x0+(S-50)/80*(n.x1-n.x0);o+=`<line x1="${b}" y1="${n.y0}" x2="${b}" y2="${n.y1}" class="grid${S%20?"":" maj"}"/>`}for(let S=1500;S<=2600;S+=100){let b=s(40,S)[1];o+=`<line x1="${n.x0}" y1="${b}" x2="${n.x1}" y2="${b}" class="grid${S%200?"":" maj"}"/>`}let a=[];for(let S=1500;S<=$e.maxTakeoff;S+=25)a.push(s(Mr(S),S).map(r).join(","));let l=s($e.aft,1500),c=s($e.aft,$e.maxTakeoff),h=s($e.fwdHigh,$e.maxTakeoff),u=s($e.fwdLow,1500),d=s($e.fwdLow,$e.fwdLowW),f=[...a,c.map(r).join(","),l.map(r).join(",")].join(" "),g=(S,b,E,_,y,I="start",L="")=>`<text x="${r(E)}" y="${r(_)}" class="${S}" text-anchor="${I}"${b?` data-n="${b}"`:""}${L}>${y}</text>`,m={aft:`<rect x="${c[0]}" y="${n.y0}" width="${n.x1-c[0]}" height="${n.y1-n.y0}" class="bad"/>`,fwd:`<polygon points="${n.x0},${n.y1} ${a.join(" ")} ${r(h[0])},${n.y0} ${n.x0},${n.y0}" class="bad"/>`,over:`<rect x="${n.x0}" y="${n.y0}" width="${n.x1-n.x0}" height="${h[1]-n.y0}" class="bad"/>`},p={aft:[(c[0]+n.x1)/2,170,"middle"],fwd:[n.x0+8,40,"start"],over:[n.x0+8,27,"start"]},x=t==="cg"?[s(37.2,2170),-50]:[s(37.6,2200),-57];e.innerHTML=`<svg class="fig" viewBox="22 -4 388 318"><rect x="${n.x0}" y="${n.y0}" width="${n.x1-n.x0}" height="${n.y1-n.y0}" class="plot"/>${o}
    ${(i.shade||[]).map((S,b)=>`<g data-sh="${b}">${m[S.k]}${S.text?g("badlab","",p[S.k][0],p[S.k][1],"",p[S.k][2]).replace("></text>",">"+S.text.split("|").map((E,_)=>`<tspan x="${r(p[S.k][0])}" dy="${_?14:0}">${lt(E)}</tspan>`).join("")+"</text>"):""}</g>`).join("")}
    <polygon points="${f}" class="env"/>
    <polyline points="${a.join(" ")}" class="lim" data-lim="fwd"/><line x1="${l[0]}" y1="${l[1]}" x2="${c[0]}" y2="${c[1]}" class="lim" data-lim="aft"/><line x1="${h[0]}" y1="${h[1]}" x2="${c[0]}" y2="${c[1]}" class="lim" data-lim="top"/>
    ${i.bareLimits?"":g("limlab","",l[0]-5,l[1]-8,"Aft limit","end",' data-liml="aft"')+g("limlab","",(h[0]+c[0])/2-22,n.y0-5,"Maximum weight","middle",' data-liml="top"')+g("limlab","",x[0][0]-7,x[0][1]-5,"Forward limit","middle",` transform="rotate(${x[1]} ${r(x[0][0]-7)} ${r(x[0][1]-5)})" data-liml="fwd"`)}
    ${g("num","aft",l[0]+5,l[1]-8,"47.3")}${g("num","fwd0",u[0]+5,u[1]-8,"35.0")}${g("num","fwd1",h[0]+5,h[1]+15,"41.0")}
    ${g("num","w0",d[0]+6,d[1]+15,t==="cg"?"1,950 lb":"1,950")}${g("num","w1",c[0]+4,n.y0-5,"2,550 lb")}
    <g class="dyn"></g>
    <text x="${(n.x0+n.x1)/2}" y="${n.y1+20}" class="axl" text-anchor="middle">${t==="moment"?"Moment \xF7 1,000 (lb-in)":"CG, inches aft of the datum"}</text>
    <text x="32" y="${(n.y0+n.y1)/2}" class="axl" text-anchor="middle" transform="rotate(-90 32 ${(n.y0+n.y1)/2})">Airplane weight (lb)</text></svg>`;let w=Co(e,i.show),M=e.querySelector(".dyn"),v=[...e.querySelectorAll("[data-sh]")],R=["fwd","aft","top"].map(S=>[S,[...e.querySelectorAll(`[data-lim="${S}"],[data-liml="${S}"]`)]]);return S=>{w(S),v.forEach((_,y)=>{let I=mn(i.shade[y].t);_.style.opacity=(S<I[0]?0:on(S,I[0],I[1])).toFixed(3)});let b=new Set;for(let _ of i.lim||[]){let y=mn(_.t);if(S>=y[0]&&(y[1]==null||S<y[1]))for(let I of[].concat(_.k))b.add(I)}for(let[_,y]of R)y.forEach(I=>I.classList.toggle("emph",b.has(_)));let E="";for(let _ of i.pts||[]){let[y,I]=mn(_.t);if(S<y)continue;let L=on(S,y,I);if(L<=0)continue;let N=_.cg,P=_.w,O=[N,P];for(let Y of _.path||[]){let de=we(ye(S,Y.t[0],Y.t[1]));S>=Y.t[0]&&(N=yt(N,Y.cg??N,de),P=yt(P,Y.w??P,de))}let[$,H]=s(N,P),D=br(N,Math.min(P,1e9)),j="";if(_.trail&&Math.hypot(N-O[0],(P-O[1])/100)>.01){let[Y,de]=s(...O);j+=`<line x1="${r(Y)}" y1="${r(de)}" x2="${r($)}" y2="${r(H)}" class="trailp"/><circle cx="${r(Y)}" cy="${r(de)}" r="5" fill="#fff" stroke="#8A949B" stroke-width="2"/>`}if(_.plot){let Y=we(ye(S,y,y+.9));j+=`<line x1="${n.x0}" y1="${r(H)}" x2="${r(yt(n.x0,$,Y))}" y2="${r(H)}" class="guide"/><line x1="${r($)}" y1="${n.y1}" x2="${r($)}" y2="${r(yt(n.y1,H,Y))}" class="guide"/>`}if(D.inside)j+=`<g class="pin"><circle cx="${r($)}" cy="${r(H)}" r="7.5"/><path d="M${r($-3.4)} ${r(H+.2)} l2.4 2.6 l4.6 -5.2"/></g>`;else{let Y=D.out.find(de=>de.k!=="weight");if(Y){let de=s(Y.limit,P)[0];j+=`<line x1="${r($)}" y1="${r(H)}" x2="${r(de)}" y2="${r(H)}" class="gap"/>`}else{let de=s(N,$e.maxTakeoff)[1];j+=`<line x1="${r($)}" y1="${r(H)}" x2="${r($)}" y2="${r(de)}" class="gap"/>`}j+=`<g class="pout"><path class="d" d="M${r($)} ${r(H-9)} l9 9 l-9 9 l-9 -9 z"/><path class="x" d="M${r($-3.4)} ${r(H-3.4)} l6.8 6.8 M${r($+3.4)} ${r(H-3.4)} l-6.8 6.8"/></g>`}let[K,U]=_.keep?s(...O):[$,H],se=K+(_.dx??13),ge=U+(_.dy??-8),X=_.an||((_.dx??13)<0?"end":"start");_.name&&(j+=`<text x="${r(se)}" y="${r(ge)}" class="plb" text-anchor="${X}">${lt(_.name)}</text>`);for(let[Y,de]of(_.nums||[]).entries())j+=`<text x="${r(se)}" y="${r(ge+14*(Y+1))}" class="plb n" text-anchor="${X}" opacity="${on(S,de.t,de.out??null).toFixed(3)}">${lt(de.s)}</text>`;E+=`<g opacity="${L.toFixed(3)}">${j}</g>`}M.innerHTML=E}}function pb(i,e){let t={lg:im,da:rm,climb:sm},n=i.states.map(a=>{let l=document.createElement("div");return l.style.cssText="position:absolute;inset:0",l.innerHTML=t[a.name](a.args||{}),e.appendChild(l),{...a,el:l}});e.style.position="relative";let s=n[0].el.querySelector("svg").viewBox.baseVal;e.style.aspectRatio=`${s.width} / ${s.height}`;let r=[],o=new Set;for(let a of n)for(let l of a.el.querySelectorAll("text")){let c=l.textContent,h=(i.show||[]).filter(u=>[].concat(u.m).some(d=>u.exact?c.trim()===d:c.includes(d)));h.forEach(u=>o.add(u)),(/\d/.test(c)||h.length)&&r.push({tx:l,t:h.length?Math.min(...h.map(u=>u.t)):null,txt:c})}for(let a of i.show||[])if(!o.has(a))throw new Error("no label with "+a.m);for(let a of i.rename||[])for(let l of n)for(let c of l.el.querySelectorAll("text"))if(c.textContent.includes(a[0])){c.textContent=c.textContent.replace(a[0],a[1]);let h=r.find(u=>u.tx===c);h&&!/\d/.test(c.textContent)&&(h.t=-1)}return a=>{let l=0;n.forEach((c,h)=>{a>=c.t&&(l=h)}),n.forEach((c,h)=>{c.el.style.opacity=(h===l?we(ye(a,h?c.t:-1,h?c.t+.35:0)):h===l-1?1-we(ye(a,n[l].t+.1,n[l].t+.35)):0).toFixed(3)});for(let c of r)c.tx.style.opacity=c.t==null?0:we(ye(a,c.t-.05,c.t+.25)).toFixed(3)}}var hm=(i,e,t)=>`<g transform="translate(${i.toFixed(1)} ${e.toFixed(1)}) rotate(${t.toFixed(1)})" class="pl"><path d="M-46 -10 L-40 -34 L-30 -34 L-22 -14 L26 -13 Q40 -11 44 -4 Q38 4 22 5 L-20 4 Z"/><rect x="-10" y="-27" width="34" height="6" rx="3"/><path d="M2 -21 L6 -13 M16 -21 L18 -12" stroke="#14181B" stroke-width="3"/><circle cx="-4" cy="10" r="6"/><circle cx="30" cy="10" r="5"/></g>`;function mb(i,e){let n=i.runs.map(b=>({...b,p:cm({...i.P||{},...b.P||{}},b.load||i.load)})),s=n[0].p.P,r=s.kind==="landing";for(let b of n)if(!b.p.ok)throw new Error("run: "+b.p.msg);let o=Math.max(i.rwy||0,i.treesAt||0,...n.map(b=>Math.max(b.p.cor.total,i.margin?b.p.withMargin:0)))*1.06,a=b=>30+b/o*(1540-(i.trees&&!i.runs.some(E=>(E.P||i.P)?.kind==="landing")?60:0)),l=104,c=62,h=386,u=1.6,d=i.rwy||i.treesAt?a(i.rwy||i.treesAt):1590,f=`<rect x="${a(0)}" y="${l}" width="${d-a(0)}" height="${c}" class="rw ${s.grass?"grass":""}"/>`;for(let b=80;b<(i.rwy||o)-200;b+=260)f+=`<line x1="${a(b)}" y1="${l+c/2}" x2="${a(b+130)}" y2="${l+c/2}" class="cl"/>`;f+=`<line x1="10" y1="${h}" x2="1590" y2="${h}" class="gnd"/>`;let g=n.some(b=>b.faint!=null)&&!r,m=i.top??(i.rwy||(i.show||[]).some(b=>[].concat(b.k).some(E=>/^marn/.test(E)))?0:g?8:74),p=(b,E,_)=>`<path class="tree" d="M${b} ${E} l${_*.3} ${-_} l${_*.3} ${_} z"/>`,x=r?a(0)-34:i.treesAt?a(i.treesAt):d;i.trees&&(f+=p(x+2,l+c,60)+p(x+22,l+c,74)+p(x+4,h,50*u)+p(x+26,h,44*u));let w=(b,E,_,y,I,L="")=>`<g class="mk ${L}"><line x1="${b}" y1="${E[0]}" x2="${b}" y2="${E[1]}"/>`;e.innerHTML=`<svg class="fig run" viewBox="0 ${m} 1600 ${(i.h||400)-m}">${f}<g class="dyn"></g>
    ${i.rwy?`<text x="${d-6}" y="${l-16}" text-anchor="end">Runway end <tspan data-n="end" class="nb" style="font-weight:850;fill:#BF3E00">${Te(i.rwy)} ft</tspan></text>`:""}</svg>`;let M=e.querySelector(".rw"),v=e.querySelector(".dyn"),R=new Map((i.show||[]).filter(b=>![].concat(b.k).includes("end")).flatMap(b=>[].concat(b.k).map(E=>[E,b.t]))),S=Co(e,(i.show||[]).filter(b=>[].concat(b.k).includes("end")));return b=>{S(b);let E="";M.classList.toggle("grass",!!s.grass),n.forEach((_,y)=>{let[I,L]=_.t,N=_.out!=null?on(b,I,_.out):b>=I-.4?we(ye(b,I-.4,I)):0;if(N<=0)return;_.P&&"grass"in _.P&&N>.5&&M.classList.toggle("grass",!!_.P.grass);let{gr:P,total:O}=_.p.cor,$=_.faint!=null&&b>=_.faint,H=$?" faint":"",D=le=>y?le+y:le,j=le=>R.has(D(le))?we(ye(b,R.get(D(le))-.05,R.get(D(le))+.25)):0,K=g&&!y?l-58:l+c+50,U=g&&!y?l-24:l+c+86,se=g&&!y?l-86:l-6,ge=g&&!y?l+c+6:l+c+22,X="",Y,de,fe=0;if(r){let le=O-P,Ae=ye(b,I,L),Re=2*0+le/(le+2*P),Ne=Ae<Re?le*Ae/Re:le+P*(1-(1-(Ae-Re)/(1-Re))**2),re=Ne<le?50*(1-Ne/le):0;X+=`<path d="M${a(0)} ${h-4-50*u} L${a(Math.min(Ne,le)).toFixed(1)} ${(h-4-re*u).toFixed(1)}" class="path${H}"/>`,Ne>le&&(X+=`<rect x="${a(le).toFixed(1)}" y="${l+20}" width="${(a(Ne)-a(le)).toFixed(1)}" height="${c-40}" class="roll${H}"/>`),Y=a(Ne),de=h-14-re*u,fe=Ne<le?4:0,Ne>=le&&(X+=`<g class="mk" opacity="${we(ye(Ne,le,le+P*.2)).toFixed(3)}"><line x1="${a(le)}" y1="${l-6}" x2="${a(le)}" y2="${l+c+22}"/><text x="${a(le)}" y="${l+c+50}" text-anchor="end" class="nm">Touchdown</text></g>`),Ae>=1&&(X+=`<g class="mk" opacity="${we(ye(b,L,L+.3)).toFixed(3)}"><line x1="${a(O)}" y1="${l-14}" x2="${a(O)}" y2="${h}"/><text x="${a(O)+14}" y="${l+c+50}" class="nm">Stops</text><text x="${a(O)+14}" y="${l+c+86}" class="nb" opacity="${j("tot").toFixed(3)}">${Te(O,0)} ft total</text><text x="${(a(le)+a(O))/2}" y="${l+c+86}" text-anchor="middle" class="nb" opacity="${j("gr").toFixed(3)}">${Te(P,0)} ft roll</text></g>`)}else{let le=a(O)-14-320<a(P)+90,Ae=le?"end":"middle",Re=a(P)+(le?12:0),Ne=ye(b,I,L),re=2*P/(P+O),ue=Ne<re?P*(Ne/re)**2:P+(O-P)*(Ne-re)/(1-re),k=ue<=P?0:50*((ue-P)/(O-P))**1.35;if(X+=`<rect x="${a(0)}" y="${l+20}" width="${(a(Math.min(ue,P))-a(0)).toFixed(1)}" height="${c-40}" class="roll${H}"/>`,ue>P){let Be=`M${a(P).toFixed(1)} ${h-4}`;for(let me=1;me<=16;me++){let ke=P+(ue-P)*me/16;Be+=` L${a(ke).toFixed(1)} ${(h-4-50*u*((ke-P)/(O-P))**1.35).toFixed(1)}`}X+=`<path d="${Be}" class="path${H}"/>`}Y=a(ue),de=h-14-k*u,fe=ue<=P?0:-7,ue>=P-1&&(X+=`<g class="mk ${$?"faintmk":""}" opacity="${we(ye(ue,P-1,P+(O-P)*.12)).toFixed(3)}"><line x1="${a(P)}" y1="${g&&!y?l-18:se}" x2="${a(P)}" y2="${ge}"/><text x="${Re}" y="${g&&!y?l-28:K}" text-anchor="${Ae}" class="nm">Ground roll</text><text x="${Re}" y="${U}" text-anchor="${Ae}" class="nb" opacity="${j("gr").toFixed(3)}">${Te(P,0)} ft</text></g>`),Ne>=1&&(X+=`<g class="mk ${$?"faintmk":""} ${i.rwy&&O>i.rwy?"bad":""}" opacity="${we(ye(b,L,L+.3)).toFixed(3)}"><line x1="${a(O)}" y1="${g&&!y?se:l-4}" x2="${a(O)}" y2="${h}"/><text x="${a(O)-14}" y="${K}" text-anchor="end" class="nm">Total to clear the trees</text><text x="${a(O)-14}" y="${U}" text-anchor="end" class="nb" opacity="${j("tot").toFixed(3)}">${Te(O,0)} ft</text></g>`)}if(i.margin&&R.has(D("mar"))&&b>=R.get(D("mar"))-.05){let le=we(ye(b,R.get(D("mar"))-.05,R.get(D("mar"))+.7)),Ae=a(_.p.need),Re=yt(Ae,a(_.p.withMargin),le);X+=`<rect x="${Ae}" y="${l+12}" width="${(Re-Ae).toFixed(1)}" height="${c-24}" class="mar"/>`+(R.has(D("marn"))?`<g class="mk ${_.p.fits?"":"bad"}"><text x="${Re-6}" y="${l-56}" text-anchor="end" class="nb" opacity="${j("marn").toFixed(3)}">With the margin: ${Te(_.p.withMargin,0)} ft</text></g>`:"")}R.has(D("left"))&&i.rwy>O&&(X+=`<g class="mk" opacity="${j("left").toFixed(3)}"><text x="${a(O)+14}" y="${l+c+50}" class="nm">Left over</text><text x="${a(O)+14}" y="${l+c+86}" class="nb">${Te(i.rwy-O,0)} ft</text></g>`),$||(X+=hm(Y,de,fe)),E+=`<g opacity="${N.toFixed(3)}">${X}</g>`}),v.innerHTML=E}}function gb(i,e){let n=i.h||620,s=46,r=1160,o=n-74,a=g=>s+g/i.xMax*(r-s),l=g=>o-g/i.yMax*(o-40),c=i.ridge,h=i.trees,u="";if(c&&(u+=`<path class="rdg" d="M${a(c.x-c.l)} ${o} L${a(c.x-c.l*.42)} ${l(c.y*.6)} L${a(c.x)} ${l(c.y)} L${a(c.x+c.r*.45)} ${l(c.y*.62)} L${a(c.x+c.r)} ${o} Z"/><text x="${a(c.x)}" y="${o-62}" text-anchor="middle" class="in">Ridge</text>`),h)for(let[g,m]of[[-.16,.8],[0,1],[.17,.86]])u+=`<path class="tree" d="M${a(h.x+g)-26} ${o} L${a(h.x+g)} ${l(h.h*m)} L${a(h.x+g)+26} ${o} Z"/>`;e.innerHTML=`<svg class="fig run pth" viewBox="0 0 1200 ${n}">${u}<line x1="14" y1="${o}" x2="1186" y2="${o}" class="gnd"/><text x="${s}" y="${n-22}" class="ax">Distance over the ground</text>${i.note?`<text x="${r}" y="${n-22}" text-anchor="end" class="ax">${lt(i.note)}</text>`:""}<g class="dyn"></g></svg>`;let d=e.querySelector(".dyn"),f=(g,m)=>we(ye(g,m-.05,m+.3)).toFixed(3);return g=>{let m="";i.along&&g>=i.along.t-.05&&(m+=`<g opacity="${f(g,i.along.t)}" class="mk"><line x1="${a(0)}" y1="${o+18}" x2="${a(i.along.x)}" y2="${o+18}" class="dim"/><text x="${a(i.along.x)-8}" y="${n-22}" text-anchor="end" class="nb">${lt(i.along.s)}</text></g>`),c?.num&&g>=c.num.t-.05&&(m+=`<text x="${a(c.x)}" y="${o-24}" text-anchor="middle" class="in nbi" opacity="${f(g,c.num.t)}">${lt(c.num.s)}</text>`),i.lines.forEach((p,x)=>{if(g<p.t[0]-.3)return;let w=we(ye(g,p.t[0]-.3,p.t[0])),M=p.x*(.02+.98*ye(g,p.t[0],p.t[1])),v=Math.atan2(l(0)-l(p.k),a(1)-a(0))*180/Math.PI,R=a(M),S=l(p.k*M);if(m+=`<g opacity="${w.toFixed(3)}"><line x1="${a(0)}" y1="${l(0)}" x2="${R.toFixed(1)}" y2="${S.toFixed(1)}" class="path ${p.tone||""}"/>`,p.name){let b=a(p.nx),E=l(p.k*p.nx),_=we(ye(M,p.nx*1.18,p.nx*1.18+p.x*.06));m+=`<text transform="translate(${b.toFixed(1)} ${(E+(p.below?40:-22)).toFixed(1)}) rotate(${(-v).toFixed(1)})" text-anchor="middle" class="pn ${p.tone||""}" opacity="${_.toFixed(3)}">${lt(p.name)}</text>`}if(p.num&&g>=p.num.t-.05){let b=a(p.num.x),E=l(p.k*p.num.x);m+=`<g opacity="${f(g,p.num.t)}"><circle cx="${b}" cy="${E}" r="9" class="dot ${p.tone||""}"/><text x="${b+(p.num.dx??0)}" y="${E+(p.num.dy??-24)}" text-anchor="${p.num.an||"end"}" class="nb ${p.hit!=null?"no":""}">${lt(p.num.s)}</text></g>`}i.level!=null&&g>=i.level&&(m+=`<line x1="${R}" y1="${S}" x2="${r}" y2="${S}" class="lv ${p.tone||""}" opacity="${f(g,i.level)}"/>`),p.hit!=null&&g>=p.hit?m+=`<g transform="translate(${R.toFixed(1)} ${S.toFixed(1)})" opacity="${f(g,p.hit)}"><circle r="34" class="xr"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" class="xx"/></g>`:m+=`<g transform="translate(${R.toFixed(1)} ${(S-6).toFixed(1)}) scale(1.35)">${hm(0,-8,-v)}</g>`,m+="</g>"}),d.innerHTML=m}}function xb(i,e){e.className+=" calc",e.innerHTML=i.lines.map((n,s)=>`<p class="${(i.sm||[]).includes(s)?"sm":""}">${n.map(r=>`<span class="${r[2]||""}">${lt(r[1])}</span>`).join("")}</p>`).join("");let t=[...e.querySelectorAll("p")].map(n=>[...n.children]);return n=>i.lines.forEach((s,r)=>s.forEach((o,a)=>{let l=we(ye(n,o[0]-.05,o[0]+.22));t[r][a].style.opacity=l.toFixed(3)}))}function yb(i,e){e.className+=" tms"+(i.solo?" solo":""),e.innerHTML=i.items.map(n=>`<div class="tm"><b>${lt(n.head)}</b>${n.body?`<p>${lt(n.body)}</p>`:""}${n.num?`<p class="num">${lt(n.num)}</p>`:""}</div>`).join("");let t=[...e.children];return n=>{let s=-1;i.items.forEach((r,o)=>{n>=r.t&&(s=o)}),i.items.forEach((r,o)=>{let a=i.solo?on(n,r.t,i.items[o+1]?i.items[o+1].t:null,.35,.2):on(n,r.t,null);t[o].style.opacity=(n<r.t?0:a).toFixed(3),t[o].style.transform=`translateY(${((1-we(ye(n,r.t,r.t+.35)))*14).toFixed(1)}px)`,t[o].classList.toggle("seen",!i.solo&&o!==s);let l=t[o].querySelector(".num");l&&(l.style.opacity=we(ye(n,r.tn??r.t,(r.tn??r.t)+.3)).toFixed(3))})}}function vb(i,e){e.className+=" cks",e.innerHTML=i.items.map(n=>`<div class="ck"><span class="m"></span><div><b>${lt(n.name)}</b>${n.body?`<p>${lt(n.body)}</p>`:""}${n.val?`<p class="val">${lt(n.val)}</p>`:""}</div></div>`).join("");let t=[...e.children];return n=>i.items.forEach((s,r)=>{t[r].style.opacity=we(ye(n,s.t,s.t+.35)).toFixed(3);let o=s.vt!=null&&n>=s.vt;t[r].classList.toggle("ok",o&&s.ok!==!1),t[r].classList.toggle("no",o&&s.ok===!1),t[r].querySelector(".m").textContent=o?s.ok===!1?"\u2715":"\u2713":"";let a=t[r].querySelector(".val");a&&(a.style.opacity=we(ye(n,s.valt??s.vt,(s.valt??s.vt)+.3)).toFixed(3))})}function _b(i,e){let t=i.bw||560,n=i.bh||420,s=i.gap??40;e.style.cssText=`display:flex;gap:${s}px`;let r=i.boxes.map((a,l)=>{let c=document.createElement("div");c.style.cssText="flex:1 1 0;min-width:0",c.innerHTML=`<canvas width="${t}" height="${n}" style="display:block;width:100%;box-sizing:border-box;border-radius:14px;border:4px solid #14181B;background:#EAF5FC"></canvas><p style="margin:.5em 0 0;font-weight:750;text-align:center">${lt(a.label||"")}</p>`,e.appendChild(c);let h=9176+l*77,u=()=>(h=h*1103515245+12345&2147483647,h/2147483647),d=Math.max(a.n,...(a.to||[]).map(g=>g.n)),f=Array.from({length:d},()=>{let g=u()*6.283,m=.75+u()*.5;return[u()*(t-30),u()*(n-30),Math.cos(g)*m,Math.sin(g)*m]});return{...a,ps:f,el:c,lab:c.querySelector("p"),g:c.querySelector("canvas").getContext("2d")}}),o=(a,l)=>{let c=(a%(2*l)+2*l)%(2*l);return c>l?2*l-c:c};return a=>r.forEach(l=>{l.t!=null&&(l.el.style.opacity=we(ye(a,l.t,l.t+.35)).toFixed(3)),l.lt!=null&&(l.lab.style.opacity=we(ye(a,l.lt,l.lt+.3)).toFixed(3));let c=l.n,h=l.hot||0;for(let g of l.to||[])if(a>=g.t[0]){let m=we(ye(a,g.t[0],g.t[1]));c=yt(c,g.n,m),h=yt(h,g.hot??h,m)}let u=l.g,d=55+h*95;u.clearRect(0,0,t,n);let f=[yt(226,255,h),yt(241,232,h),yt(251,214,h)].map(Math.round);u.fillStyle=`rgb(${f})`,u.fillRect(0,0,t,n),u.fillStyle=h>.5?"#D9480F":"#1D5FA8",l.ps.forEach((g,m)=>{let p=Math.max(0,Math.min(1,c-m));p<=0||(u.globalAlpha=p,u.beginPath(),u.arc(15+o(g[0]+g[2]*d*a,t-30),15+o(g[1]+g[3]*d*a,n-30),8,0,6.283),u.fill())}),u.globalAlpha=1})}function bb(i,e){let n=i.h||560,s=750,r=n-170,o=i.px||5.4,a=i.loads.map((d,f)=>({i:f,...d}));e.innerHTML=`<svg class="fig" viewBox="0 0 1500 ${n}"><polygon points="${s},${r+10} ${s-62},${r+116} ${s+62},${r+116}" fill="#14181B"/><line x1="90" y1="${r+116}" x2="1410" y2="${r+116}" stroke="#46525B" stroke-width="5"/>
    <g class="bd"><rect x="${s-670}" y="${r-16}" width="1340" height="26" rx="13" fill="#FF8244" stroke="#14181B" stroke-width="4"/>${a.map(d=>{let f=s+d.arm*o,g=44+d.lb*.42;return`<g data-k="${d.i}"><rect x="${f-g}" y="${r-16-g*1.5}" width="${2*g}" height="${g*1.5}" rx="12" fill="${d.tone||"#1D5FA8"}" stroke="#14181B" stroke-width="4"/><text x="${f}" y="${r-16-g*.75+14}" text-anchor="middle" style="font:850 42px Archivo;fill:#fff" data-w="1">${d.lb} lb</text>
      <line x1="${s}" y1="${r+46}" x2="${f}" y2="${r+46}" stroke="#14181B" stroke-width="4" data-a="1"/><circle cx="${f}" cy="${r+46}" r="9" fill="#14181B" data-a="1"/><text x="${(s+f)/2+(d.arm<0?-30:30)}" y="${r+94}" text-anchor="middle" style="font:800 40px Archivo;fill:#BF3E00" data-a="1">${Math.abs(d.arm)} in</text></g>`}).join("")}</g></svg>`;let l=e.querySelector(".bd"),c=[...e.querySelectorAll("[data-k]")],h=[0,...a.map(d=>d.t+.25)].sort((d,f)=>d-f),u=d=>Math.max(-7,Math.min(7,a.filter(f=>d>=f.t+.25).reduce((f,g)=>f+g.lb*g.arm,0)/700));return d=>{let f=0;for(let g of h){if(d<g)break;f=yt(f,u(g),we(ye(d,g,g+1)))}l.setAttribute("transform",`rotate(${f.toFixed(3)} ${s} ${r})`),a.forEach((g,m)=>{let p=we(ye(d,g.t,g.t+.35));c[m].style.opacity=p.toFixed(3),c[m].setAttribute("transform",`translate(0 ${(-(1-p)*60).toFixed(1)})`);for(let x of c[m].querySelectorAll("[data-w]"))x.style.opacity=we(ye(d,g.wt??g.t,(g.wt??g.t)+.25)).toFixed(3);for(let x of c[m].querySelectorAll("[data-a]"))x.style.opacity=we(ye(d,g.at??g.t,(g.at??g.t)+.25)).toFixed(3)})}}function wb(i,e){let n=i.h||800,s=i.max||9e3,r=h=>n-60-h/s*(n-130),o={ink:"#14181B",blue:"#1565A8",hot:"#BF3E00"},a=r(i.field),l=(h,u,d)=>`<g transform="translate(${h} ${u.toFixed(1)}) scale(2.1)" opacity="${d}"><path d="M-46 -10 L-40 -34 L-30 -34 L-22 -14 L26 -13 Q40 -11 44 -4 Q38 4 22 5 L-20 4 Z" fill="#fff" stroke="#14181B" stroke-width="3"/><rect x="-10" y="-27" width="34" height="6" rx="3" fill="#FF5E1A" stroke="#14181B" stroke-width="2"/><path d="M2 -21 L6 -13 M16 -21 L18 -12" stroke="#14181B" stroke-width="3"/><circle cx="-4" cy="10" r="6" fill="#14181B"/><circle cx="30" cy="10" r="5" fill="#14181B"/></g>`;e.innerHTML=`<svg class="fig" viewBox="0 0 1000 ${n}"><rect x="0" y="0" width="1000" height="${n}" rx="14" fill="#DDF0FB"/><path d="M0 ${n} L0 ${a+70} L60 ${a+34} L110 ${a} L390 ${a} L450 ${a+60} L540 ${(a+n)/2+20} L640 ${n-44} L1000 ${n-44} L1000 ${n} Z" fill="#7C9A5B" stroke="#14181B" stroke-width="4" stroke-linejoin="round"/><rect x="120" y="${a-3}" width="260" height="12" fill="#46525B"/><text x="984" y="${n-14}" text-anchor="end" style="font:750 30px Archivo;fill:#14181B">Sea level</text><g class="dyn"></g></svg>`;let c=e.querySelector(".dyn");return h=>{let u="";for(let d of i.marks){if(h<d.t)continue;let f=d.ft,g=d.dy||0;for(let v of d.to||[]){let R=we(ye(h,v.t[0],v.t[1]));f=yt(f,v.ft,R),g=yt(g,v.dy??g,R)}let m=we(ye(h,d.t,d.t+.4)),p=r(f),x=o[d.tone||"ink"],w=p+g,M=yt(400,560,m);u+=`<g opacity="${m.toFixed(3)}"><line x1="110" y1="${p.toFixed(1)}" x2="${M.toFixed(1)}" y2="${p.toFixed(1)}" stroke="${x}" stroke-width="6" stroke-dasharray="${d.ghost?"18 12":"none"}"/><line x1="${M.toFixed(1)}" y1="${p.toFixed(1)}" x2="600" y2="${(w-8).toFixed(1)}" stroke="${x}" stroke-width="6"/>
        <text x="614" y="${w.toFixed(1)}" style="font:800 38px Archivo;fill:${x}">${lt(d.name)}</text>${d.num?`<text x="614" y="${(w+46).toFixed(1)}" style="font:850 46px Archivo;fill:${x}" opacity="${we(ye(h,d.nt??d.t,(d.nt??d.t)+.3)).toFixed(3)}">${lt(d.num)}</text>`:""}
        ${d.ghost?l(250,p-34,(.62*m).toFixed(2))+(a-p>190?`<path d="M250 ${a-100} L250 ${(p+34).toFixed(1)} M232 ${(p+58).toFixed(1)} L250 ${(p+34).toFixed(1)} L268 ${(p+58).toFixed(1)}" fill="none" stroke="${x}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`:""):""}</g>`}c.innerHTML=l(250,a-34,1)+u}}var qu={alt:wb,ws:cb,table:hb,cond:db,env:fb,fig:pb,run:mb,paths:gb,calc:xb,terms:yb,checks:vb,air:_b,lever:bb};var um=`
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
`;var Mb=i=>Array.isArray(i)?i:[i.x||0,i.y??1,-(wo+Mo*i.st)],Xu=()=>{if(!document.getElementById("wbf-css")){let i=document.createElement("style");i.id="wbf-css",i.textContent=um,document.head.appendChild(i)}},Er=(i,e)=>{let t=document.createElement("div");t.innerHTML=i.trim();let n=t.firstElementChild;return e.appendChild(n),n};function Sb(i){let e=[],t=(r,o)=>e.push([r-.05,o+.05]),n=(r,o)=>JSON.stringify(r)===JSON.stringify(o),s=(r,o)=>{for(let a=0;a+1<(r||[]).length;a++)n(o(r[a]),o(r[a+1]))||t(r[a].t,r[a+1].t)};s((i.cam||[]).slice().sort((r,o)=>r.t-o.t),r=>[r.pos,r.at,r.fov,r.fit]),s(i.att,r=>[r.roll,r.pitch,r.yaw]);for(let r of[...i.fades||[],...i.moves||[],...Array.isArray(i.rig)?i.rig:[],...i.parts||[]])t(...r.t);for(let r of[...i.zones||[],...Array.isArray(i.cutaway)?i.cutaway:[],...i.datum||[]])t(r.t,r.t);return i.fly&&t(i.fly.start||0,1e9),i.prop&&t(i.propStart||0,1e9),i.remap&&t(0,1e9),r=>e.some(([o,a])=>r>=o&&r<=a)}var dm=i=>new ni({color:i,flatShading:!0});function Eb(i){let e=new Nt,t=4211,n=()=>(t=t*1103515245+12345&2147483647,t/2147483647),s=["#4A7F45","#568C4B","#3F7340"].map(dm),r=dm("#5A4A3A"),o=i.n||26,a=i.w||120,l=new Va(1,1,7),c=new Tn(.3,.4,1,6);for(let h=0;h<o;h++){let u=15.24*(h%5===0?1:.72+n()*.27),d=new Nt,f=s[h%3];d.position.set((i.x||0)+(n()-.5)*(i.d||16),0,(i.z||0)+((h+.5)/o-.5)*a+(n()-.5)*2);let g=new Ge(c,r);g.scale.set(1,u*.2,1),g.position.y=u*.1,d.add(g);for(let[m,p,x]of[[.12,.46,.21],[.36,.4,.165],[.6,.4,.115]]){let w=new Ge(l,f);w.scale.set(u*x,u*p,u*x),w.position.y=u*(m+p/2),w.rotation.y=n()*6,d.add(w)}e.add(d)}return e}function Tb(i){let e=i.l||9e3,t=i.d||1500,n=70,s=14,r=[],o=[],a=h=>.72+.28*Math.sin(h*2.1+1)*Math.cos(h*.77)+.06*Math.sin(h*9.3);for(let h=0;h<=n;h++)for(let u=0;u<=s;u++){let d=u/s*2-1,f=Math.pow(1-Math.abs(d),1.25),g=Math.sin(h*12.9898+u*78.233)*43758.5453,m=g-Math.floor(g),p=Math.exp(-(((h/n-.5)/.09)**2));r.push(d*t,f*i.h*Math.max(p,a(h/n*14)*.93)*(1-.1*m*(f<.98?1:0)),(h/n-.5)*e)}for(let h=0;h<n;h++)for(let u=0;u<s;u++){let d=h*(s+1)+u,f=d+1,g=d+s+1,m=g+1;o.push(d,f,g,f,m,g)}let l=new bt;l.setAttribute("position",new xt(r,3)),l.setIndex(o),l.computeVertexNormals();let c=new Ge(l,new ni({color:i.color||"#6E7F55",flatShading:!0,side:Vt}));return c.position.set(i.x||0,-4,i.z||0),c.frustumCulled=!1,c}var fm={id:"wbf",title:"Section 5: the Cessna with Study's own worksheet, tables and graphs",duration:6,kind:"3d",async setup(i,e,t={}){Xu(),this.duration=t.duration||this.duration,lm(this.duration);let n=t.scene;i.innerHTML=`<div class="wbf ${t.flat?"flat-"+t.flat:""}"><div class="wf-cam"><div class="wf-3d"></div><div class="wf-dim"></div><div class="wf-ov"><svg width="1920" height="1080" viewBox="0 0 1920 1080"></svg></div></div><div class="wf-cards"></div>${t.train===!1?"":'<p class="wf-train">Training only</p>'}</div>`;let s=y=>i.querySelector(y),r=s(".wf-cam"),o=s(".wf-ov"),a=s(".wf-ov svg"),l=s(".wf-cards"),c=s(".wf-dim"),h=null,u=null,d=()=>!1,f=!1;if(n){u=await ms();let y=u.video.world;if(this.extra)for(let I of this.extra)y.group.remove(I);this.extra=[],y.group.traverse(I=>{I.children.length===5&&I.children[1].geometry?.parameters?.width===10.6&&(I.visible=!1)}),t.wind&&y.wind(t.wind.from*Math.PI/180,t.wind.kt);for(let I of[].concat(t.trees||[]))this.extra.push(Eb(I));t.ridge&&this.extra.push(Tb(t.ridge));for(let I of this.extra)y.group.add(I);h=Object.create(xl),await h.setup(s(".wf-3d"),e,{scale:.75,...n,duration:this.duration}),s(".wf-3d").style.cssText="",d=Sb(n);for(let I of n.moves||[])u.np.byName("C172S").add(u.video.loads["bag_"+I.bag])}let g=hn(0,1,0),m=y=>{let I=u.video.sim,N=(y.world?hn(y.world[0]-I.x,y.world[1]-I.h,y.world[2]-I.z).applyAxisAngle(g,I.hdg):u.M(...Mb(y))).project(u.nearCam);return[(N.x*.5+.5)*1920,(-N.y*.5+.5)*1080]},p=(t.words||[]).map(y=>({...y,el:Er(`<div class="wl ${y.kind||""}"><b>${lt(y.text)}</b>${y.num?`<i>${lt(y.num)}</i>`:""}</div>`,o)})),x=(t.say||[]).map(y=>({...y,el:Er(`<p class="wt ${y.kind||""}" style="left:${y.box[0]}px;top:${y.box[1]}px;${y.fs?`font-size:${y.fs}px;`:""}${y.box[2]?`width:${y.box[2]}px;white-space:normal;`:""}">${lt(y.text)}</p>`,l)})),w=(t.cards||[]).map(y=>{let[I,L,N]=y.box,P=Er(`<section class="wc wc-${y.type} ${y.bare?"bare":""}" style="left:${I}px;top:${L}px;width:${N}px;font-size:${y.fs||32}px">${y.title?`<h3>${lt(y.title)}</h3>`:""}<div class="wc-b"></div></section>`,l);if(!qu[y.type])throw new Error("no card type "+y.type);let O=y.title?null:y.type==="calc"?Math.min(...y.lines.flat().map(H=>H[0])):["terms","checks"].includes(y.type)?Math.min(...y.items.map(H=>H.t)):null,$=mn(y.t);return O!=null&&($[0]=Math.max($[0],O-.2)),{c:y,e:P,t:$,up:qu[y.type](y,P.querySelector(".wc-b"))}}),M=t.ruler,v=(M?.marks||[]).map(y=>({...y,el:Er(`<div class="wl st k-${y.kind||""}"><b>${lt(y.name)}</b>${y.num?`<i>${lt(y.num)}</i>`:""}</div>`,o)})),R=(t.arms||[]).map(y=>({...y,el:Er(`<div class="wl hot"><b>${lt(y.text)}</b>${y.num?`<i>${lt(y.num)}</i>`:""}</div>`,o)})),S=(t.arrows||[]).map(y=>({...y,el:y.text?Er(`<div class="wl ${y.lab||""}"><b>${lt(y.text)}</b></div>`,o):null})),b=(y,I,L,N,P=.5,O=.5)=>{y.style.opacity=N.toFixed(3),y.style.transform=`translate(${I.toFixed(1)}px,${L.toFixed(1)}px) translate(${-P*100}%,${-O*100}%)`},E=(y,I,L)=>{let N=y.querySelector("i");if(N){let P=we(ye(I,L,L+.25));N.style.opacity=P.toFixed(3),N.style.display=P>0?"":"none"}},_={front:"#1D5FA8",rear:"#7A4DB3",b1:"#0E7F5C",b2:"#C25E0C",fuel:"#2F8FD8",empty:"#6F7A82",hot:"#FF5E1A",ok:"#1E7A46",no:"#B3261E",ink:"#14181B",blue:"#1D5FA8",white:"#FFFFFF"};return this.seek=y=>{h&&(!f||d(y))&&(h.seek(y),f=!0);let I=t.push;if(I){let P=ye(y,0,this.duration),O=yt(I.from??1,I.to??1.05,P);r.style.transformOrigin=`${I.x??50}% ${I.y??50}%`,r.style.transform=`scale(${O.toFixed(5)})`}let L=0;for(let P of t.dim||[]){let O=mn(P.t);y>=O[0]&&(L=Math.max(L,on(y,O[0],O[1],.6,.5)*(P.k??.5)))}c.style.opacity=L.toFixed(3);let N="";if(M){let P=mn(M.t),O=y<P[0]?0:on(y,P[0],P[1],.5),$=H=>m({st:H,y:M.y,x:M.x||0});if(O>0){let H=$(M.from??-20),D=$(M.to??145),j=we(ye(y,P[0],P[0]+.9)),K=[yt(H[0],D[0],j),yt(H[1],D[1],j)],U=`<line x1="${H[0]}" y1="${H[1]}" x2="${K[0]}" y2="${K[1]}" stroke="#fff" stroke-width="34" stroke-linecap="round"/><line x1="${H[0]}" y1="${H[1]}" x2="${K[0]}" y2="${K[1]}" stroke="#14181B" stroke-width="3"/>`;if(M.band){let se=mn(M.band.t),ge=y<se[0]?0:on(y,se[0],se[1]);if(ge>0){let X=$(M.band.from),Y=$(M.band.to);U+=`<line x1="${X[0]}" y1="${X[1]}" x2="${Y[0]}" y2="${Y[1]}" stroke="#1E9A55" stroke-width="34" opacity="${ge.toFixed(3)}"/>`}}for(let se=Math.ceil((M.from??-20)/10)*10;se<=(M.to??145);se+=10){let ge=$(se);ye(ge[0],H[0],D[0])>j+1e-6||(U+=`<line x1="${ge[0]}" y1="${ge[1]-(se%50?9:16)}" x2="${ge[0]}" y2="${ge[1]+(se%50?9:16)}" stroke="#14181B" stroke-width="${se===0?7:3}"/>`)}N+=`<g opacity="${O.toFixed(3)}">${U}</g>`}for(let H of v){let D=mn(H.t),j=Math.min(O,y<D[0]?0:on(y,D[0],D[1])),K=$(H.st);if(E(H.el,y,H.nt??D[0]),b(H.el,K[0]+(H.dx||0),K[1]+(H.dy??62),j),j<=0)continue;let U=_[H.kind]||"#14181B",se=H.top!=null?m({st:H.st,y:H.top,x:M.x||0})[1]:K[1]-20;N+=`<g opacity="${j.toFixed(3)}"><line x1="${K[0]}" y1="${se}" x2="${K[0]}" y2="${K[1]+(H.dy??62)*.6}" stroke="${U}" stroke-width="5" ${H.top!=null?'stroke-dasharray="14 9"':""}/><circle cx="${K[0]}" cy="${K[1]}" r="13" fill="${U}" stroke="#fff" stroke-width="4"/>${H.top!=null?`<circle cx="${K[0]}" cy="${se}" r="9" fill="${U}" stroke="#fff" stroke-width="3"/>`:""}</g>`}}for(let P of R){let O=mn(P.t),$=y<O[0]?0:on(y,O[0],O[1]),H=$>0?m({st:0,y:P.y,x:P.x||0}):[0,0],D=$>0?m({st:P.st,y:P.y,x:P.x||0}):[0,0],j=we(ye(y,O[0],O[0]+.8)),K=[yt(H[0],D[0],j),yt(H[1],D[1],j)],U=Math.sign(D[0]-H[0])||1;E(P.el,y,P.nt??O[0]),b(P.el,(H[0]+D[0])/2+(P.dx||0),(H[1]+D[1])/2+(P.dy??-46),$*we(ye(y,O[0]+.35,O[0]+.7))),!($<=0)&&(N+=`<g opacity="${$.toFixed(3)}"><line x1="${H[0]}" y1="${H[1]-34}" x2="${H[0]}" y2="${H[1]+34}" stroke="#fff" stroke-width="13"/><line x1="${H[0]}" y1="${H[1]}" x2="${K[0]-U*22}" y2="${K[1]}" stroke="#fff" stroke-width="18"/><polygon points="${K[0]+U*6},${K[1]} ${K[0]-U*36},${K[1]-25} ${K[0]-U*36},${K[1]+25}" fill="#fff"/>
          <line x1="${H[0]}" y1="${H[1]-30}" x2="${H[0]}" y2="${H[1]+30}" stroke="#FF5E1A" stroke-width="7"/><line x1="${H[0]}" y1="${H[1]}" x2="${K[0]-U*24}" y2="${K[1]}" stroke="#FF5E1A" stroke-width="10"/><polygon points="${K[0]},${K[1]} ${K[0]-U*32},${K[1]-18} ${K[0]-U*32},${K[1]+18}" fill="#FF5E1A"/></g>`)}for(let P of S){let O=mn(P.t),$=y<O[0]?0:on(y,O[0],O[1]);if($<=0){P.el&&(P.el.style.opacity=0);continue}let H=P.len||200,D=P.at.st;for(let le of P.grow||[])if(y>=le.t[0]){let Ae=we(ye(y,le.t[0],le.t[1]));H=yt(H,le.len??H,Ae),le.st!=null&&(D=yt(D,le.st,Ae))}H*=we(ye(y,O[0],O[0]+.6));let j=m({...P.at,st:D}),K=P.dir!=="down"?-1:1,U=_[P.kind]||"#14181B",se=P.w||17,ge=Math.min(62,H*.5),X=j[1],Y=j[1]+K*H,de=se+20,fe=`${j[0]-se},${X} ${j[0]-se},${Y-K*ge} ${j[0]-de},${Y-K*ge} ${j[0]},${Y} ${j[0]+de},${Y-K*ge} ${j[0]+se},${Y-K*ge} ${j[0]+se},${X}`;N+=`<polygon points="${fe}" fill="${U}" stroke="#fff" stroke-width="6" stroke-linejoin="round" opacity="${$.toFixed(3)}"/>`,P.el&&b(P.el,j[0]+(P.dx??0),Y+(P.dy??K*44),$*we(ye(y,O[0]+.3,O[0]+.6)))}for(let P of t.cg||[]){let O=mn(P.t),$=y<O[0]?0:on(y,O[0],O[1]);if($<=0)continue;let H=P.st;for(let K of P.to||[])y>=K.t[0]&&(H=yt(H,K.st,we(ye(y,K.t[0],K.t[1]))));let D=m({st:H,y:P.y??1.1,x:P.x||0}),j=(P.r||34)*yt(1.5,1,we(ye(y,O[0],O[0]+.45)));N+=`<g opacity="${$.toFixed(3)}" transform="translate(${D[0].toFixed(1)} ${D[1].toFixed(1)})"><circle r="${j+5}" fill="#fff"/><circle r="${j}" fill="#14181B"/><path d="M0 0 L0 ${-j} A${j} ${j} 0 0 1 ${j} 0 Z M0 0 L0 ${j} A${j} ${j} 0 0 1 ${-j} 0 Z" fill="#FFD23F"/><circle r="${j}" fill="none" stroke="#14181B" stroke-width="4"/></g>`}for(let P of p){let O=mn(P.t),$=y<O[0]?0:on(y,O[0],O[1]);if($<=0){P.el.style.opacity=0;continue}let H=P.world?{world:P.world}:P.at,D=P.xy?P.xy:m(H);if(P.to){let U=we(ye(y,P.mt[0],P.mt[1])),se=m(P.to);D=[yt(D[0],se[0],U),yt(D[1],se[1],U)]}E(P.el,y,P.nt??O[0]);let j=D[0]+(P.dx||0),K=D[1]+(P.dy??-90);b(P.el,j,K,$),!P.xy&&Math.hypot(P.dx||0,P.dy??-90)>30&&(N+=`<g opacity="${$.toFixed(3)}"><line x1="${D[0]}" y1="${D[1]}" x2="${j}" y2="${K}" stroke="#fff" stroke-width="9"/><line x1="${D[0]}" y1="${D[1]}" x2="${j}" y2="${K}" stroke="#14181B" stroke-width="4"/><circle cx="${D[0]}" cy="${D[1]}" r="10" fill="#FF5E1A" stroke="#fff" stroke-width="4"/></g>`)}a.innerHTML=N;for(let P of x){let O=mn(P.t),$=y<O[0]?0:on(y,O[0],O[1]);P.el.style.opacity=$.toFixed(3),P.el.style.transform=`translateY(${((1-we(ye(y,O[0],O[0]+.45)))*26).toFixed(1)}px)`}for(let P of w){let O=y<P.t[0]?0:on(y,P.t[0],P.t[1]);P.e.style.opacity=O.toFixed(3),P.e.style.visibility=O>0?"visible":"hidden",O>0&&(P.e.style.transform=`translateY(${((1-we(ye(y,P.t[0],P.t[0]+.4)))*26).toFixed(1)}px)`,P.up(y))}},this}},pm={id:"wboard",title:"Section 5: term cards and lists",duration:10,kind:"2d",setup(i,e,t={}){Xu(),this.duration=t.duration||this.duration;let n=(t.items||[]).map((l,c)=>({page:0,...l,i:c})),s=[...new Set(n.map(l=>l.page))].sort((l,c)=>l-c);i.innerHTML=`<div class="wbf flat-${t.flat||"sky"}"><header class="bh">${t.kicker?`<p>${lt(t.kicker)}</p>`:""}<h2>${lt(t.title)}</h2></header>${s.map(l=>`<ol class="bp ${n.filter(c=>c.page===l).length<4?"few":n.filter(c=>c.page===l).length<7?"mid":""}" style="--cols:${t.cols||2}">${n.filter(c=>c.page===l).map(c=>`<li class="bc ${c.tone||""}" data-i="${c.i}">${c.big?`<span class="big">${lt(c.big)}</span>`:""}<div><b>${lt(c.head)}</b>${c.body?`<p>${lt(c.body)}</p>`:""}${c.num?`<p class="num">${lt(c.num)}</p>`:""}</div></li>`).join("")}</ol>`).join("")}<p class="wf-train">Training only</p></div>`;let r=new Map([...i.querySelectorAll(".bc")].map(l=>[+l.dataset.i,l])),o=[...i.querySelectorAll(".bp")],a=s.map(l=>Math.min(...n.filter(c=>c.page===l).map(c=>c.t)));return this.seek=l=>{let c=0;a.forEach((u,d)=>{l>=u-.2&&(c=d)}),o.forEach((u,d)=>{u.style.opacity=(d+1<s.length?1-we(ye(l,a[d+1]-.4,a[d+1]-.05)):1).toFixed(3),u.style.visibility=d===c||d===c-1&&l<a[c]?"visible":"hidden"});let h=null;for(let u of n)l>=u.t&&(h=u);t.out!=null&&l>=t.out&&(h=null);for(let u of n){let d=r.get(u.i),f=we(ye(l,u.t-.05,u.t+.35));d.style.opacity=f.toFixed(3),d.style.transform=`translateY(${((1-f)*22).toFixed(1)}px)`,d.classList.toggle("now",u===h);let g=d.querySelector(".num");g&&(g.style.opacity=we(ye(l,u.tn??u.t,(u.tn??u.t)+.3)).toFixed(3))}},this}},mm={id:"wend",title:"End card, clear-day colors",duration:2.25,kind:"2d",setup(i,e,t={}){Xu(),i.innerHTML=`<div class="wbf flat-sec"><div class="ecw"><svg viewBox="0 0 60 40" aria-hidden="true"><path fill="none" stroke="#14181B" stroke-width="4" stroke-linecap="round" d="M4 3v35"/><path fill="#14181B" d="M7 4l13 1.7v15.6L7 23zM33 7.4l12 1.6v9L33 19.6z"/><path fill="#fff" d="M20 5.7l13 1.7v12.2l-13 1.7zM45 9l11 1.4v5.8L45 18z"/></svg><p class="nm">Aviationary</p><p class="sb">${lt(t.sub||"Weight, Balance and Performance")}</p></div></div>`;let n=i.querySelector(".ecw"),s=i.querySelector(".sb"),r=o=>1-Math.pow(1-Math.min(1,Math.max(0,o)),3);return this.seek=o=>{n.style.transform=`scale(${(.97+.03*r(o/1.2)).toFixed(4)})`,s.style.opacity=String(Math.min(1,Math.max(0,(o-.25)/.6)))},this}};var gm=Object.fromEntries([Ju,Qu,Op,$p,zp,Hp,xl,Gp,qp,fm,pm,mm].map(i=>[i.id,i])),Yu=i=>fetch("../data/"+i,{cache:"no-cache"}).then(e=>{if(!e.ok)throw new Error(i+" "+e.status);return e.json()});async function Ab(){let i=new URLSearchParams(location.search),e=i.get("demo")||"cg-tail",t=i.has("rec"),n=gm[e],s=document.getElementById("stage"),r=document.getElementById("list");if(!n){r.hidden=!1,r.innerHTML=`<h1>Demo modes</h1><ul>${Object.values(gm).map(f=>`<li><a href="?demo=${f.id}">${f.title}</a></li>`).join("")}</ul>`;return}let o=window.__demoCfg||(i.get("cfg")?await fetch(i.get("cfg"),{cache:"no-cache"}).then(f=>f.json()):{}),a=await Yu("scenarios/practice-tqe-sux.json"),l=await Yu("aircraft/"+a.aircraft+".json");if(await document.fonts.ready,await n.setup(s,{scenario:a,aircraft:l,get:Yu},o),n.seek(0),document.documentElement.classList.toggle("rec",t),window.__demo={id:e,duration:n.duration,seek:f=>n.seek(f),info:()=>({firstOut:n.firstOut??null,states:n.states??null,...n.info?n.info():{}})},t){window.__demoReady=!0;return}let c=()=>{let f=Math.min(innerWidth/1920,(innerHeight-56)/1080);s.style.transform=`scale(${f})`,s.parentElement.style.height=1080*f+"px",s.parentElement.style.width=1920*f+"px"};addEventListener("resize",c),c();let h=matchMedia("(prefers-reduced-motion: reduce)").matches,u=performance.now(),d=f=>{let g=(f-u)/1e3;n.seek(h?n.duration:Math.min(g,n.duration)),g<n.duration+1.5&&requestAnimationFrame(d)};document.getElementById("replay").addEventListener("click",()=>{u=performance.now(),requestAnimationFrame(d)}),requestAnimationFrame(d),window.__demoReady=!0}Ab().catch(i=>{document.body.insertAdjacentHTML("beforeend",`<p class="err">Demo failed: ${String(i.message||i)}</p>`),window.__demoError=String(i)});
