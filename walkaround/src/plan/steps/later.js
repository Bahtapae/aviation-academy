// A step that a later build stage adds: what it will teach, so the route through all ten steps already works.
import { esc } from '../ui.js';
const WHAT = {
  3: ['METAR and TAF decoder: tap any group to have it explained.', 'The cockpit view: the reported ceiling and visibility as seen from the seat.', 'VFR weather minimums drawn as cloud-clearance boxes around the airplane (14 CFR 91.155).', 'Winds and temperatures aloft for your cruise altitude, carried into the navigation log.', 'AIRMETs and SIGMETs on the route map, PIREPs as pins.', 'Graded: go or no-go, with the reason, checked against the law and your personal minimums.'],
  4: ['The FAA sectional excerpt, with pan and zoom.', 'Draw the course line and measure true course and distance with a plotter you slide and turn.', 'Pick checkpoints, with what makes a good one.', 'The airspace along the route and what each needs.', 'A side view of the terrain under your altitude, and the cruising altitude rule (14 CFR 91.159).', 'Graded: true course and distance, checkpoints, cruise altitude with a reason.'],
  5: ['A live wind triangle: drag the wind and watch the crab angle and groundspeed change.', 'The heading chain, step by step into the navigation log ("east is least, west is best").', 'A navigation log like the paper one, leg by leg, and an optional E6B.', 'Graded: every navlog cell, with carry-forward grading.'],
  6: ['A chart reader for the FAA sample performance charts: follow the lines the way you read the paper chart.', 'The same airplane on a cool sea-level day and a hot high one, side by side.', 'Takeoff and landing distance drawn on the runway, with the 50 ft obstacle.', 'Headwind and crosswind for the runway in use.', 'Graded: density altitude, distances, crosswind and the runway margin.'],
  8: ['Fuel per leg filling a tank gauge: taxi, climb and cruise.', 'The legal reserve as a red line: 30 minutes by day, 45 at night (14 CFR 91.151), and your own reserve.', 'A what-if headwind slider.', 'Graded: fuel required, reserve met, fuel stop needed.'],
  9: ['Chart Supplement decoder for the three airports.', 'The airport diagram and a 45° entry to the downwind leg.', 'Your frequency card for the kneeboard.', 'The NOTAM with this flight’s gotcha, and what to do about it.', 'Graded: frequencies, the gotcha caught, the right reaction.'],
  10: ['The VFR flight plan form, opening and closing it, and flight following.', 'Fly your plan: the airplane flies your headings through the scenario’s winds, beside a ghost flying the correct track.', 'A mid-flight diversion: heading, distance, time and fuel, quickly.', 'Graded: the flight plan form, the replay and the diversion.'],
};
export function render(host, ctx) {
  const s = ctx.step, list = WHAT[s.n] || [];
  host.innerHTML = `<div class="page"><p class="kicker">Step ${s.n} of 10</p><h2 class="step">${esc(s.title)}</h2>
    <p class="lede">This step is part of build stage ${s.stage} of 4 and is not built yet. Here is what it will do, so you can see where it fits in the plan.</p>
    <div class="card"><ul class="soon">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="next"><a class="btn ghost" href="#/${Math.max(1, s.n - 1)}">‹ Step ${Math.max(1, s.n - 1)}</a>${s.n < 10 ? `<a class="btn ghost" href="#/${s.n + 1}">Step ${s.n + 1} ›</a>` : ''}</div></div>`;
}
