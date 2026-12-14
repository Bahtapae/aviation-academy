// Step 1, Mission briefing: the scenario card, the whole route drawn faintly on the FAA sectional excerpt, the three
// airports, and NWKRAFT (14 CFR 91.103's items) with the step that covers each. Nothing is graded here: it sets the
// stage, as the brief says.
import { esc, fmt, lesson, fact, verifyNote, kindTag } from '../ui.js';
import * as C from '../calc.js';

const ICON = {
  person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4" fill="currentColor"/><path d="M4 21c.6-4.6 3.8-7.2 8-7.2s7.4 2.6 8 7.2z" fill="currentColor"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5" fill="currentColor"/><path d="M8.5 7.5V5.2c0-1 .8-1.7 1.7-1.7h3.6c1 0 1.7.8 1.7 1.7v2.3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  fuel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V5.5C5 4.1 6.1 3 7.5 3h5C13.9 3 15 4.1 15 5.5V21z" fill="currentColor"/><path d="M15 9h2.2c.9 0 1.6.7 1.6 1.6v6.2a1.6 1.6 0 0 0 3.2 0V8.5L19 5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="5.5" width="6" height="4.5" rx="1" fill="#0c1925"/></svg>',
  plane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.8a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor"/></svg>',
};

export function render(host, ctx) {
  const { D } = ctx, sc = D.scenario, ms = sc.mission, ap = sc.airports, r = sc.route, ac = D.aircraft;
  const from = ap[r.from], to = ap[r.to], alt = ap[r.alternate], cd = C.courseDistance(from, to), ca = C.courseDistance(to, alt);
  const pct = (p) => `left:${((p.x / sc.chart.w) * 100).toFixed(2)}%;top:${((p.y / sc.chart.h) * 100).toFixed(2)}%`;
  const people = ms.people.map((p) => `<li><span class="av">${ICON.person}</span><b>${esc(p.name)}</b><span>${fmt(p.weight)} lb</span></li>`).join('');
  const bags = ms.bags.map((b) => `<li><span class="av bag">${ICON.bag}</span><b>${esc(b.name)}</b><span>${fmt(b.weight)} lb</span></li>`).join('');
  const apCard = (a, role) => `<article class="apc card" id="ap-${a.id}" tabindex="-1" aria-labelledby="aph-${a.id}">
      <p class="role">${role}</p><h4 id="aph-${a.id}">${esc(a.name)} <span class="id">(${a.id})</span></h4><p class="city">${esc(a.city)}</p>
      <dl><dt>Elevation</dt><dd>${fmt(a.elev)} ft</dd>
      <dt>Runways</dt><dd>${a.runways.map((w) => `${esc(w.id)}: ${fmt(w.length)}${w.width ? ' × ' + fmt(w.width) : ''} ft${w.surface ? ', ' + esc(w.surface) : ''}${w.lights ? ', ' + esc(w.lights) : ''}`).join('<br>')}</dd>
      <dt>Pattern</dt><dd>${esc(a.pattern)}</dd>
      <dt>Airspace</dt><dd>${esc(a.airspace)}</dd>
      <dt>Frequencies</dt><dd>${a.freqs.map((f) => `${esc(f.use)} <b class="mhz">${esc(f.mhz)}</b>`).join('<br>')}</dd></dl>
      ${a.note ? `<p class="note">${esc(a.note)}</p>` : ''}${a.dateNote ? `<p class="note date">${esc(a.dateNote)}</p>` : ''}
      <p class="cite">From: ${a.facts.map((f) => { const x = D.sources.facts[f]; return `${kindTag(x.kind)} ${x.cite.map((c) => esc(D.sources.docs[c.doc].number + ', ' + c.loc)).join('; ')}`; }).join(' · ')}</p>
      ${a.verify ? verifyNote(a.verify) : ''}</article>`;
  const nwk = ctx.STEPS && (window.__plan?.NWKRAFT || []);
  host.innerHTML = `<div class="page brief">
    <p class="kicker">Step 1 of 10</p><h2 class="step">Mission briefing</h2>
    <p class="lede">Before any planning, see the whole flight: where you’re going, who and what you’re carrying, and what the regulations say you must know before you go.</p>

    ${lesson('brief-mission', `<div class="mission card">
      <div class="strip" role="img" aria-label="From ${esc(from.name)} (${from.id}) to ${esc(to.name)} (${to.id}), about ${Math.round(cd.nm)} nautical miles; alternate ${esc(alt.name)} (${alt.id})">
        <div class="apt"><b>${from.id}</b><span>${esc(from.city.split(',')[0])}</span></div>
        <div class="leg"><span class="pl">${ICON.plane}</span><i></i><small>about ${Math.round(cd.nm)} NM</small></div>
        <div class="apt"><b>${to.id}</b><span>${esc(to.city.split(',')[0])}</span></div>
        <div class="altn"><span>Alternate</span><b>${alt.id}</b><small>${esc(alt.city.split(',')[0])}, ${Math.round(ca.nm)} NM beyond</small></div>
      </div>
      <div class="facts">
        <div><span>When</span><b>${esc(ms.date)}, ${esc(ms.departLocal)}</b><small>${esc(ms.departUtc)} · ${esc(ms.dayNight)}</small></div>
        <div><span>Airplane</span><b>${esc(ac.name)}</b><small>Maximum weight ${fmt(ac.envelope.maxWeight)} lb</small></div>
        <div><span>Pilot</span><b>You</b><small>${esc(ms.pilot.replace(/^You\.\s*/, ''))}</small></div>
      </div>
      <p class="purpose"><b>The trip.</b> ${esc(ms.purpose)} <span class="press">${esc(ms.pressure)}</span></p>
      <div class="loads"><div><h4>On board</h4><ul class="who">${people}</ul></div><div><h4>Bags</h4><ul class="who">${bags}</ul></div>
        <div><h4>Fuel</h4><ul class="who"><li><span class="av fuel">${ICON.fuel}</span><b>${esc(ms.fuel)}</b></li></ul></div></div>
      <p class="small">${kindTag('scenario')} ${esc(D.sources.facts['scenario-weather'].text)} ${esc(ms.dateNote)} The airplane’s numbers are the FAA’s sample airplane, not a Cessna 172: the 3D Cessna in Step 7 is only a stage for loading.</p>
    </div>`)}

    ${lesson('brief-map', `<div class="mapwrap">
      <figure class="chart paper" style="aspect-ratio:${sc.chart.w}/${sc.chart.h}">
        <img src="${esc(sc.chart.small)}" srcset="${esc(sc.chart.small)} 900w, ${esc(sc.chart.image)} 1600w" sizes="(max-width:760px) 94vw, 560px" alt="FAA sectional chart excerpt of the Sioux City area (testing supplement Figure 78), with the planned route drawn on it" width="${sc.chart.w}" height="${sc.chart.h}" loading="lazy" decoding="async">
        <svg viewBox="0 0 ${sc.chart.w} ${sc.chart.h}" aria-hidden="true" class="over">
          <line x1="${to.chart.x}" y1="${to.chart.y}" x2="${alt.chart.x}" y2="${alt.chart.y}" class="altline"/>
          <line x1="${from.chart.x}" y1="${from.chart.y}" x2="${to.chart.x}" y2="${to.chart.y}" class="route"/>
          ${[from, to, alt].map((a) => `<circle cx="${a.chart.x}" cy="${a.chart.y}" r="46" class="ring ${a === alt ? 'alt' : ''}"/>`).join('')}
        </svg>
        ${[[from, 'Departure'], [to, 'Destination'], [alt, 'Alternate']].map(([a, role]) => `<button type="button" class="apbtn ${role === 'Alternate' ? 'alt' : ''}" style="${pct(a.chart)}" data-ap="${a.id}" aria-label="${role}: ${esc(a.name)} (${a.id}). Show its details">${a.id}<small>${role}</small></button>`).join('')}
        <span class="datelbl onchart">${esc(sc.chart.dateLabel)}</span>
      </figure>
      <div class="mapside">
        <p>The magenta line is the whole flight, ${Math.round(cd.nm)} NM almost straight north up the Missouri River valley, from Tekamah to Sioux Gateway. The dotted line runs on to the alternate, Le Mars. In Step 4 you measure the course and distance yourself.</p>
        <p class="small">${fact('fig78')}</p>
        <p class="small">${fact('fig78-iso')}</p>
        <p class="small">Tap an airport on the chart for its details.</p>
      </div>
    </div>
    <div class="aps">${apCard(from, 'Departure')}${apCard(to, 'Destination')}${apCard(alt, 'Alternate')}</div>`)}

    ${lesson('brief-nwkraft', `<div class="card">
      <p>${fact('91-103-text')}</p>
      <p class="small">${fact('nwkraft', { short: true })}</p>
      ${verifyNote(D.sources.facts.nwkraft.verify)}
      <ol class="nwk-tiles">${nwk.map((x) => `<li><span class="L">${x.L}</span><b>${esc(x.word)}</b><a href="#/${x.step}">Step ${x.step}: ${esc(ctx.STEPS[x.step - 1].title)}</a></li>`).join('')}</ol>
      <p class="small">The tracker on the left ticks each letter when you finish its step. ${fact('notams-pave', { short: true })} <span class="cite">(PHAK 2-9)</span></p>
    </div>`)}

    <div class="next"><span></span><a class="btn" href="#/2" data-done>Start planning: Step 2 ›</a></div>
  </div>`;
  host.querySelector('[data-done]').addEventListener('click', () => ctx.done());
  host.querySelectorAll('[data-ap]').forEach((b) => b.addEventListener('click', () => {
    const card = host.querySelector('#ap-' + b.dataset.ap); card.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    card.classList.add('hl'); setTimeout(() => card.classList.remove('hl'), 1800); card.focus({ preventScroll: true });
  }));
  if (!ctx.store.step(1).seen) ctx.store.setStep(1, { seen: Date.now() });
  return {};
}
